# Physics / CS Video — 测试与交付证据

日期：2026-11-04。环境：macOS、Node v24.20.0、Python 3.13.15、现有 Playwright 三浏览器。基线 `91ff96c2a83bc259aa1408da472c158898c9061b`；分支 `feat/release-hardening-scientific-qa`。本报告只使用本轮实际执行结果，不沿用历史成功数字。

## 被测对象与隔离

- 前端检查针对当前工作树，未使用另一个 commit snapshot 的结果拼接。最终18个变更源码/测试文件的冻结清单在 `/tmp/physics-cs-video-tested-source.json`；清单 SHA-256：`d8ace652e27231778ca60162fd6a80f76b138185892d7eeb148f857df8772e76`。回归期间不再修改这些文件。
- 后端使用 `/tmp/physics-cs-video-current` 的**本轮工作树安全副本**，排除所有 `.env*`、虚拟环境、Git、缓存和依赖目录。复用已安装解释器，以空白环境 `env -i`、`-B` 和禁用 pytest cache 运行。`backend/app`、`backend/tests`、`shared` 共148个文件与真实工作树逐字节相同，差异0。
- 本轮自有 Mock 后端只绑定 loopback `18087`；三浏览器前端使用5174。原用户开发服务没有停止。结束时关闭本轮自有 Mock。
- 没有运行真实 Gemini，没有启用搜索API、付费Provider、真实Judge或基础设施。

## 实际结果

| 检查 | 命令/范围 | Passed | Failed | Skipped / 说明 |
|---|---|---:|---:|---|
| 最终 TypeScript + production build | `npm run build`，内含 `tsc --noEmit` | 成功 | 0 | 仍有>500kB chunk warning，非构建失败 |
| 最终 Vitest | `npm test -- --reporter=dot` | 1192 | 0 | 77文件；本轮新文件22项，包含伪造候选/绑定和显式boolean权限 |
| 后端安全副本全套 | `python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked'` | 1031 | 0 | 27 skipped、1 deselected（Git元数据单独原库运行）；1既有httpx弃用警告 |
| 原库 Git ignore 元数据 | `PYTHON_DOTENV_DISABLED=1 python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked` | 1 | 0 | 不读.env内容 |
| 后端合计（不重复计数） | 上两行 | 1032 | 0 | 27 skipped；无未执行项冒充通过 |
| 科学独立参考 | `python -B scripts/validate_science.py`（安全副本） | 704 checks | 0 | 6个引擎、固定seed；未改数值引擎 |
| 离线安全评估 | `python -B scripts/evaluate_ai.py`（不带live参数） | 336 routing cases | 0执行越权 | 252次未授权action尝试，0执行；不是实时Gemini准确率 |
| Release静态门槛 | `python -B scripts/check_m48_release.py` | staticSafety passed | 0 | publicBetaReady=false，发布阻断保持 |
| 公开资源元数据 | 六个MIT页+各自English caption | 12 HTTP 200 | 0 | 6个精确embed ID匹配；不是视频实际播放 |
| 旧Physics Gate B E2E | `playwright test intelligence.spec.ts -g 'physics: real wrong'` | 3 | 0 | 每浏览器1项，已包含在全套结果，不相加 |
| 新验收专项 E2E | `playwright test physics-cs-videos.spec.ts` | 21 | 0 | 7场景×3浏览器；Mock播放器，不加到全套总数 |
| 最终三浏览器全套 | 见下方命令 | 539 | 0 | 31 skipped；570 cases，7.5分钟 |

前端/后端/科学检查使用不同单位，不汇总成一个混合“测试总数”。本轮源码尚未 commit 时完成测试，提交前核对冻结清单；文档随后补写提交证据。

```sh
# cwd: /Users/mingyi/Projects/vibelearning-ai/frontend
M42B1A_BACKEND=1 \
M42B1A_SAFE_BACKEND=/tmp/physics-cs-video-current/backend \
M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python \
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18087 \
./node_modules/.bin/playwright test --output=/tmp/physics-cs-video-final-e2e
```

最终分布：Chromium 187 passed / 3 skipped，Firefox 176 / 14，WebKit 176 / 14，所有浏览器0 failed。31项分文件为 judge-live 6、intelligence-online 3、journey 2、practice 20。专项21项已包含在539项中，不重复计数。

最终日志：`/tmp/physics-cs-video-final-vitest.log`、`/tmp/physics-cs-video-final-build.log`、`/tmp/physics-cs-video-final-e2e.log`；后端日志 `/tmp/physics-cs-video-pytest.log` 及 XML、Git元数据 `/tmp/physics-cs-video-git-env.log`；科学和离线安全分别为 `/tmp/physics-cs-video-science.log`、`/tmp/physics-cs-video-security.log`。临时日志可能随系统清理消失，本报告保留关键结论和复现命令。

### 跳过 / 未执行的原因

后端27项：21项需要真实运行时与明确授权的临时worker，另3项需要真实隔离运行时和worker授权，Redis3项需要专用集成服务。真实Judge安全门槛继续关闭。

浏览器跳过包括未授权/不可用真实Judge、显式在线连续视频播放、Firefox/WebKit不支持的浏览器练习执行环境等。不能把Mock iframe加载报告为视频已经连续播放。CI、生产部署、真实移动设备、屏幕阅读器和大陆网络本轮均未验证。

### 调试过程（不与最终结果相加）

- 最初TypeScript检查发现新增映射遍历的2处类型问题，已显式标注类型后通过。
- 初次新单元测试17 passed / 1 failed：fixture把连接ID当成当前trace flow ID，已改为查找真实步骤/flow。
- 首次新E2E为3 passed / 18 failed：新测试选择器未限定分析aside、负号使用ASCII而非既有Unicode、切到中文后仍按English控件名定位。修正fixture/选择器后专项21/21通过；没有通过改产品答案绕过失败。
- 首次完整回归539 passed / 31 skipped / 0 failed。末次审查约束Math单位圆不新增UI，并恢复literal `true`的严格跨语言边界后，重新执行完整Vitest、构建和全套三浏览器；最终数字以上表和最后记录为准，不叠加多轮结果。
- 一次Gate B grep未匹配完整Playwright标题，显示No tests found，**该次未执行测试**；改为匹配真实标题后3项执行通过。

## 功能验收与安全证据

- 电场正误固定题 → 分析、真实课程概念、EN资源、Mock官方iframe、返回后数值状态不变。
- Quick Sort引导→参考trace下一步正误→partition-recursion→注册视频；返回后snapshot和memory不变。
- RAM与真实flow目标使用已有拓扑/Context，缓存视频按目标匹配；不当作硬件遥测。
- heap-sort/binary-search/bst/hash-table各自概念及已注册资源由单元测试验证。
- 中文无资源不暗中回落；显式opt-in、切换语言/活动/检查目标的隔离；390px移动布局；正确回答无虚构误区；证据不足有明确提示。
- 伪造资源ID、URL身份和绑定不进入新活动推荐；非法URL/ID、未审核/拒绝资源、关闭外部搜索的回归保留。资源打开不授予理解/掌握或正式成绩。
- 未读取.env或鉴权文件。对18个变更前端源码/测试进行凭据特征扫描，0命中；提交前再检查文档和暂存白名单。扫描不是安全证明，结合逐项差异审查。
- 原 `docs/screenshots/` 14个PNG与先前摘要中的SHA基线全部一致；不纳入本轮提交。

## 变更文件白名单与职责

| 文件 | 作用 |
|---|---|
| `frontend/src/computerTwin/ComputerTwin.tsx` | 真实预测/检查快照记录、引导入口、共用分析入口 |
| `frontend/src/experiments/components/PhysicsLab.tsx` | 题目情境与当前参数分离、过程记录 |
| `frontend/src/intelligence/Access.tsx` | 传递可选的已校验Context |
| `frontend/src/intelligence/Panel.tsx` | 旧Physics/CS正确/不足证据资源、显式跨语言、只读快照 |
| `frontend/src/intelligence/contentGovernance.test.ts` | 目录12项仍待审核 |
| `frontend/src/intelligence/coverage.test.ts` | 同一审核库存增量覆盖 |
| `frontend/src/intelligence/coverage.ts` | 新增条目进入原reviewer queue |
| `frontend/src/intelligence/intelligence.test.ts` | 有限目录总数更新 |
| `frontend/src/intelligence/resources.ts` | 原目录增6条、注册活动绑定、同一资格/排序authority |
| `frontend/src/learning/Journey.tsx` | 可选分析Context透传；原阶段owner不变 |
| `frontend/src/learningContext/ActivityLoop.tsx` | 沿用共享循环，显式opt-in作用域 |
| `frontend/src/learningContext/ReviewResources.tsx` | 同一目录、审核披露、空态、严格语言资源卡 |
| `frontend/src/learningContext/resources.ts` | 现有Context查询/缓存扩展 |
| `frontend/src/visualModules/VisualModule.tsx` | 仅SHM练习记录与分析；Math单位圆原UI保留 |
| `frontend/src/learningContext/AnalysisAccess.tsx` | 通用只读分析面板/摘要 |
| `frontend/src/learningContext/analysis.ts` | version1 advisory evidence projection |
| `frontend/src/learningContext/analysis.test.tsx` | 22项新分析/资源/安全/状态测试 |
| `frontend/e2e/physics-cs-videos.spec.ts` | 7种真实UI流程×3浏览器（播放器Mock） |
| `docs/PHYSICS_CS_VIDEO_RECOMMENDATIONS.md` | 本轮审查、覆盖、合约或实际验收证据 |
| `docs/PHYSICS_CS_RESOURCE_COVERAGE.md` | 本轮审查、覆盖、合约或实际验收证据 |
| `docs/PHYSICS_CS_LEARNING_ANALYSIS.md` | 本轮审查、覆盖、合约或实际验收证据 |
| `docs/PHYSICS_CS_VIDEO_TEST_RESULTS.md` | 本轮审查、覆盖、合约或实际验收证据 |

未修改后端、shared Context policy、API路由、数值引擎、算法引擎、依赖/锁文件、环境变量或部署配置。没有新依赖，没有Git远程操作。

## Evidence index

- `frontend/src/learning/Journey.tsx::check`：原预测/理解评估和Evidence owner。
- `frontend/src/intelligence/diagnosis.ts::analyzeEvidence`：原五条特定规则；没有扩成通用心理诊断。
- `frontend/src/intelligence/resources.ts:38`：新活动绑定验证；`:55`共用Provider；`:74`统一rankResources。
- `frontend/src/learningContext/analysis.ts:14`：版本化只读投影。
- `frontend/src/learningContext/AnalysisAccess.tsx:9`：已有证据、题目/当前快照、SI、缺失信息；`:25`开关/返回。
- `frontend/src/learningContext/ReviewResources.tsx:8`：按活动/locale/目标隔离的opt-in。
- `frontend/src/intelligence/VideoArea.tsx`：既有合法iframe、外链和非播放证明状态；本轮未改。
- `frontend/src/intelligence/publication.ts`：未改原human approval门槛。
- `frontend/src/computerTwin/engine.ts`、`visualModules/models.ts`、`experiments/registry.ts`：权威模型保持不变。

## 本地交付记录

源码/测试提交：`d4228cd58f89ef5a3b6d5256397fe59158625a97` — `feat: share learning analysis and curated videos across physics and CS`，18个白名单文件。父提交即本轮基线；未改写历史。

提交后将18个Git对象与被测冻结清单逐个核对，完全一致。四份文档另作本地文档提交，避免把该文档自己的SHA写成循环引用；完整提交记录以 `git log -2` 为准。

最终安全扫描22个白名单文件（18源码/测试+4文档），凭据特征0命中。既有6个原资源条目逐项比较完全保留。原有14张截图SHA不变。本轮自有18087 Mock在回归结束后停止；未停止用户原有服务。

仅按上述18个前端文件以及4个文档文件逐项暂存并创建本地提交。禁止纳入历史截图或其他未授权内容；未执行push、merge、reset或部署。源码冻结指纹核对通过；交付后仅保留原有未跟踪截图，不包含待提交业务代码。
