# M6.5 学习闭环

一个最小但真实的闭环：

学习事实（事件 v3）→ outbox → Bronze → Silver → Gold → 可解释的学习者模型 → 复习队列（每一项都有理由）→ 学习者练习 → 新的学习事实。

代码位置：
- 后端：`backend/app/learning_loop/`
- 前端：`frontend/src/review/`
- 共享契约：`shared/learning-loop-v3.json`，包括事件类型、上限、模型参数和测试向量。

## 1. 事件 v3

| 类型 | 字段（都有上限） | 来源 |
|---|---|---|
| `step_completed` | `contentId`、`step`（0–49） | Lesson Player 前进一步 |
| `prediction_made` | `contentId`、`correct`、`attempts`（1–20） | 课程的预测题；旧工作区的预测 |
| `answer_submitted` | `contentId`、`correct`、`attempts`、`hintUsed` | 课程的练习题；数字逻辑每次跑测试向量；旧工作区的练习 |
| `experiment_check_passed` | `contentId`、`check`（受限的标识符 token） | Lab Bench 的全部检查在本次操作中变为通过 |
| `time_segment` | `segmentId`、`day`、`contentId`、`subjectId`、`kind`、`startedAt`、`activeMs`（≤30 分钟） | M6.2 的学习时长分段 |

- **只记录有界的结构化字段**：不存自由文本、答案内容或鼠标轨迹。`contentId` 必须是目录里可用的内容。前端和后端用同一套规则校验，后端使用严格的 pydantic 模型（`extra='forbid'`）。
- **概念**：一个可用的目录内容就是一个概念。旧工作区上报自己的 `activityId`，它与内容 id 相同。
- **未登录**：事件只写入本浏览器（`vibelearning.learning-evidence.v1:anonymous`），**从不自动上传，登录也不会触发迁移**。M7.0 起，已登录的用户可以在“我的学习”里主动导入（`review/importLocal.ts`）：
  - 先按内容列出要导入的记录，可逐项取消；勾选“这些记录是我的”后才能点导入。
  - 幂等：作答事件沿用原 id；学习时长的 id 由（账号、原 id）推导，重复导入或中断后继续都不会重复计算。
  - 只读取本机记录，不修改也不删除。
  - 超过 59 天的记录不能导入（服务器只接受 60 天内的事件）。
  - 不导入答案内容、代码、草稿、实验记录和旧课程的进度位置。
- **已登录**：同一条事件还会进入账号自己的 outbox，由 `upload.ts` 上传：
  - 至少一次投递，靠 id 实现幂等。服务器在回执中列出某条事件后，才把它从 outbox 移除。
  - 410（数据已删除）、409、422 不重试，直接丢弃这一批。
  - 其他错误保留在 outbox，稍后重试。
- **账号检查的竞争**：页面加载时 `/auth/me` 是异步的。在它返回之前记录的事实会先暂存，等确定了账号再归属，所以不会被误记为匿名。离开页面时，暂存内容通过 sessionStorage 带到下一页。

## 2. 存储：migration 004（只做加法；001–003 没有改动）

| 层 | 表 | 写入者 | API 角色能看到什么 |
|---|---|---|---|
| learning | `event_outbox` | API（RLS，只能写本人的行） | 本人的行 |
| bronze | `raw_events`（只追加，有触发器禁止 UPDATE）、`watermarks`、`etl_runs` | ETL | 无 |
| silver | `attempts`、`time_segments`、`sessions` | ETL | 无 |
| gold | `user_concept_features`、`concept_mastery`、`daily_activity`、`ml_shadow_predictions` | ETL | 本人的行（RLS FORCE） |

**Schema head 的准入规则**：
- M5.2 的账号功能接受 `003` 和 `004`。
- 闭环接口要求 head 正好是 `004`，否则返回 503 `migration_required`。
- `005` 不被接受。

**删除数据**：
- outbox 跟其他账号表一起删除。
- 派生层的每一行都带 `generation`。读取时只认当前 generation，所以删除后立刻看不到；下一次 ETL 会把旧 generation 的行清掉（测试中已断言）。
- 导出数据包含 outbox（上限 2 万行）。

**需要的数据库角色**（本仓库的测试夹具会授予；生产环境需要另行审核）：
- API 角色：`USAGE ON SCHEMA gold`、对 gold 各表的 `SELECT`、对 `learning.event_outbox` 的 `SELECT, INSERT, DELETE`。
- ETL 角色：需要 `BYPASSRLS`，因为它要读所有学习者；读 learning 表，并能写 bronze、silver、gold。
- **不能用 API 角色跑 ETL**。PostgresDatabase 本来就拒绝特权角色作为 API 连接。

## 3. ETL（`etl.py`）

运行方式：手动或定时执行 `LEARNING_ETL_DSN=… uv run python -m app.learning_loop.etl [--rebuild]`。每次运行是一个事务，并用 advisory lock 串行化。

1. 先清除 generation 不是当前值的派生行（数据已被删除的学习者）。
2. **outbox → bronze**：用一条 `UPDATE … SET processed_at … RETURNING` 认领未处理的行，并在同一条语句里插入 bronze。一行要么既被处理又被标记，要么都没有发生。
3. **v2 课程事实 → bronze**：以 `received_at` 为 watermark 增量读取，每次多读 10 分钟的重叠窗口，以容忍晚提交的事务。bronze 的主键会忽略重复行。
4. 对有新数据的学习者，从 bronze **完整重建** silver 和 gold：
   - 丢弃时间戳比接收时间晚 5 分钟以上的事件（时钟偏差）。
   - 同一个 segment 取最大的 `activeMs`。
   - 同一概念相隔 30 分钟以上的活动算作新的一次学习。
   - BKT 状态写入 `gold.concept_mastery`。

**幂等性测试**：
- 第二次运行 ingested=0，gold 与上一次完全相同。
- `--rebuild` 的结果也完全相同。
- v2 的事实通过 watermark 读入，`lesson_started` 不算学习证据。

**速度层**：`/review` 读取 gold，再用同一个模型把 ETL 还没处理的 outbox 事件叠加上去。所以刚做完的练习会立刻改变队列，而 ETL 仍然是唯一的事实来源。

## 4. 学习者模型（`model.py`，前端移植为 `model.ts`）

- **BKT**：
  - 先验 0.25，学会概率 0.15，失误 0.10，猜对 0.20。
  - 看过提示后作答，猜对概率按 0.5 计；实验检查的失误按 0.05 计。
- **遗忘**：当前保持率 = 熟悉度 × ½^(距上次练习 ÷ 半衰期)。
  - 半衰期初始为 24 小时。
  - 间隔足够（≥ 半衰期的一半）的答对使半衰期 ×2；集中练习的答对 ×1.2。
  - 答错使半衰期 ×0.5；带提示答对不改变半衰期。
  - 半衰期限制在 12 小时到 60 天之间。
- **两者分开计算**：BKT 的先验是熟悉度，不做衰减；遗忘只体现在半衰期里。所以“再答对一次熟悉度反而下降”这种反直觉的情况不会出现，测试覆盖了这一点。
- **Python 和 TypeScript 两份实现**：用 `shared/learning-loop-v3.json` 里的 5 组向量互相校验，覆盖熟悉度、半衰期和完整的队列。向量由 `scripts/build_learner_vectors.py` 生成；模型一改、向量没更新，两边测试都会失败。
- **局限**：
  - 参数是文献中的常见先验，**没有用真实数据拟合**。
  - 一个内容就是一个概念，粒度较粗。
  - 不做掌握认证，所有接口返回 `masteryAuthority: false`。

## 5. 调度器

满足以下任意一条，概念就进入队列。每条都会生成一个结构化理由，界面把它翻译成带数字的文字：

| 条件 | 理由（中文示例） |
|---|---|
| 上次答错 | 上次没答对，趁热再练一次更容易记住 |
| 当前保持率 < 80%，**且**记忆确实已经衰减（保持率 < 90%） | 3 天没练，预计记忆保持率 55% |
| 熟悉度 < 70% | 熟悉度估计 58%（目标 70%） |
| 设置了考试日期，21 天内考试，且到考试那天的保持率 < 80% | 距考试 5 天，届时预计保持率约 16% |

- **排序**：按分数排序，分数由缺口大小、最近是否答错、考试紧迫程度累加得到。
- **展示**：“今日复习”取前 3 项；“换一个”换上下一项候选。
- **入口**：课程类的复习项用 `?review=1` 打开，直接进入第一道练习题，并清空上一次的作答，做一次检索练习。

## 6. ML shadow mode

- **做法**：原有的失败预测模型（`backend/app/ml_lab`）在 ETL 中以影子模式运行：
  - 每个概念按训练时的 6 个行为特征计算，并截断到训练数据的范围。
  - 只记录 `*_behavior` 模型的输出，与 BKT 的“下次答错概率”并列存入 `gold.ml_shadow_predictions`。
  - **不影响复习队列**，测试中断言了这一点。
- **查看**：`/me` → “开发者视图”。
- **本机现状**：没有安装原始学术解释器和经过校验的模型文件（`VIBELEARNING_ML_ROOT` 未设置），所以 ETL 记录 `shadow='model_unavailable'`，页面也如实这样显示。
  - 测试用一个明确标注为 synthetic 的替身来验证记录逻辑。
  - **这些测试不代表真实模型的效果。**

## 7. 界面

- **`/review`**：
  - 今日 3 项。每项有理由、当前保持率条（显示与上次查看相比的 +x%）、“现在练习”和“换一个”。
  - 下面是所有练过内容的表格，以及“这些数字怎么来的”说明。
  - 已登录时数据来自服务器；未登录或服务器不可用时在本地计算，页面会写明来源。
- **已登录首页**：第一张卡片固定是“今日复习”。“继续学习”在还没有计时分段时，回退到最近一次作答的内容。
- **未登录回访**：首页显示“继续上次”和“值得快速复习的内容”。离开 3 天以上时标题是“欢迎回来，从 5 分钟开始。”，不出现惩罚性文案（E2E 中有断言）。
- **`/settings`**：考试日期会影响复习队列的排序。

## 8. 测试

| 层 | 文件 | 内容 |
|---|---|---|
| 模型（Python） | `backend/tests/test_m65_model.py` | 共享向量；答对不会降低熟悉度；每过一个半衰期保持率减半；间隔练习的效果；理由的结构；考试日期的作用 |
| 闭环（临时 PostgreSQL） | `backend/tests/test_m65_loop.py` | 契约拒绝越界数据；幂等；速度层；ETL 幂等和重建；silver/gold 的数值；bronze 只追加；考试日期；v2 watermark；用户隔离；删除和清理；head 准入；shadow 记录且不改变队列 |
| 前端 | `src/review/*.test.ts` | TypeScript 模型与向量一致；evidence 的校验和上限；上传的回执、重试和丢弃；segment 上报；解析服务器响应；理由文字；`?review=1`；账号检查竞争 |
| P5 E2E | `e2e/m6-review.spec.ts` | 假时钟推进 7 天：出现“欢迎回来”、继续上次、带理由的复习项；没有惩罚性文案；练习后保持率上升（三个浏览器） |
| P2 E2E | `backend/tests/test_m65_browser.py` 驱动 `e2e/m65-review.spec.ts` | 临时 PostgreSQL + mock OIDC：设置考试日期 → 首页第一张卡是今日复习，3 项都有理由 → 做 3 个练习 → 上传、速度层、ETL → 每个概念的作答次数和保持率都上升 → `/me` 今日时长 > 0 → time_segment 到达服务器 |
