# M3 — Math Lab MVP 验收报告

日期：2026-10-29。范围：零新增费用、本地数学实验室，不部署、不扩展学生代码执行面。

## A. 实现模块与课程

Math 已作为主导航第三个目的地，含 Functions & Graphs、Limits & Derivatives、Integrals & Area。三条完整七阶段课程分别为函数变换、割线到切线、黎曼和；引导和自由探索可切换，错误预测和缺少活动证据时不能前进。

提供常数、一次、二次、三次、sin/cos、exp、ln、绝对值、倒数、可去间断和sign跳跃共12个白名单模型。支持平移、缩放、翻折、定义域、点值、可见零点/纵截距；割线与解析切线、有限差商、左右/双侧函数极限、导函数；左/右/中点矩形与梯形、方向、几何面积、解析参考和收敛误差图。

没有任意表达式解释器、CAS、在线模型、Fourier、线性代数、云同步或课程能力评分。学段是可选描述，不是访问限制。

## B–D. 数学、可视化与复用

核心为纯TypeScript，输入严格有限/有界。导数用解析链式法则；极限用已知模型单侧规则；积分使用有界分割、补偿求和和白名单原函数参考，不跨未定义区间。SVG renderer 只消费几何Scene，支持高DPI、响应式轴与刻度、指针/键盘、有界pan/zoom和显式动画清理。

复用App导航、React/TypeScript、Zustand、i18next、既有设计色彩及M2.5七阶段UI；不复用不可信CS执行器计算数学。topic/model/visualization/lesson通过类型与静态注册连接，详见架构文档。

## E. 修改文件

既有文件仅5个：

- `frontend/src/app/App.tsx`：Math懒加载入口。
- `frontend/src/app/SubjectNavigation.tsx`：第三个Lab导航，保留demo和其他URL参数。
- `frontend/src/i18n/index.ts`：注册完整双语math命名空间。
- `frontend/src/learning/Journey.tsx`：复用七阶段，支持数学课程内容、练习设置与三课进度。
- `frontend/src/learning/progress.ts`：严格v1→v2迁移，保留旧两课并添加三条数学课程。

新增 `frontend/src/math/` 13个文件（core、curriculum、models、state、visualization、components），双语`math.json`、`frontend/e2e/math.spec.ts`和本里程碑5份文档，共26个本次变更文件。没有修改M2.5既有工作台/练习组件、Physics/CS引擎、后端、Judge、CSP/Worker、依赖或锁文件。

## F. 实际验证结果与覆盖

环境：现有macOS ARM64开发机、Python3.13 venv、Node/npm、Chromium/Firefox/WebKit。没有安装依赖。未采集行/分支覆盖率百分比，覆盖按实际数学与交互行为记录。后端使用项目外不含环境文件的源代码副本与最小环境，临时仅监听127.0.0.1:8001；Vite仅本地回环地址。没有读取原`.env`。

| 检查 | 本次实际结果 |
|---|---|
| `npm run typecheck` | 通过 |
| `npm test -- --reporter=dot` | 493 passed / 33文件；新增132项数学/状态/迁移/几何测试 |
| 外部副本Pytest | 748 passed / 27 skipped / 1 deselected |
| `.env` Git元数据专项 | 原项目单独检查被忽略且未跟踪，不读取文件内容 |
| 三浏览器全量Playwright | 263 passed / 28 skipped（冻结源码后完整复跑） |
| Math最终聚焦Playwright | 21 passed（最后视图/说明修订后复跑），真实浏览器/数学模型/SVG；health提示使用Mock，不Mock数学结果 |
| Chromium真实CS组合 | 13 passed，真实Pyodide和真实本地比较；故意注入的CSP缺失/比较中断单独标为Mock |
| Firefox区域物理流程独立复查 | 1 passed |
| `npm run build -- --outDir /tmp/m3-production` | 通过，保留大chunk警告 |
| 既有科学验证 | 6实验、704项确定性数值检查通过 |
| AI离线评估 | 336案例；48个Mock输出契约通过；252未授权动作尝试、0执行；312仍需语义判别，不是Gemini准确率 |
| 差异/秘密模式 | `git diff --check`及仅本次变更文件的常见密钥格式扫描通过；未读取环境/凭据文件 |

复现命令（frontend目录）：

```sh
npm run typecheck
npm test -- --reporter=dot
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test --output=/tmp/m3-e2e-final
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test e2e/math.spec.ts --output=/tmp/m3-math-delivery
M24_REAL_COMPARISON=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test e2e/practice.spec.ts e2e/journey.spec.ts --project=chromium --output=/tmp/m3-cs-real
npm run build -- --outDir /tmp/m3-production
```

后端在无环境文件的外部副本，使用原venv执行 `python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=…`，然后运行既有 `scripts/validate_science.py` 和 `scripts/evaluate_ai.py --junit=…`，不带`--live`。Git专项不能在不含Git元数据的副本运行，在原项目仅以`git check-ignore`与`git ls-files --error-unmatch`补验。

13项真实CS组合包含10组实际Pyodide执行（9组旧练习加CS完整课程）、Physics课程、进度恢复和故意模拟CSP缺失各1组；比较中断测试特意Mock故障。日志确认 `REAL_PYODIDE comparator=REAL_BACKEND`，Python3.13.2，一次含加载墙钟668ms，不是基准。重复测试计数不能相加当作独立功能总数。

Pytest与E2E跳过包含未获批真实服务器Judge，以及尚未验收隔离的Firefox/WebKit浏览器练习路径，未报告为成功。未执行真实Gemini、云端或外部运行时测试。

## 失败、复查与视觉审查

首轮全量E2E为261 passed / 2 failed / 28 skipped：CS切换语言后练习面板不可见；Firefox区域模拟位置未前进。该轮期间共享前端源文件仍在修改，存在Vite热重载干扰，不能据此断言物理或Pyodide算法错误。停止源码编辑后，真实CS组合13通过，区域物理独立复查1通过，再完整复跑；保留首轮记录，不修改原测试或引擎来掩盖失败。

其中一次复查被重复启动，两个进程共用临时output，导致端口占用与trace清理ENOENT；该次不是有效产品断言结果。改为串行、独立输出目录后，Firefox复查通过。部分早期npm调用工作目录错误而未执行；表中只计成功实际执行的检查。

截图审查修正：数学标题继承旧header横排导致手机换行拥挤；固定大viewBox缩小了轴文字；跨轴梯形错误地用单一颜色。最终限定Math标题样式、按实际容器尺寸生成SVG坐标、将跨轴梯形在零点分色。负数输入允许中间编辑状态，保留上个有效数学模型。课程测试覆盖移动端、键盘Space/Enter、语言切换、恢复、平移/缩放/拖动与动画暂停/导航清理。

完整复跑后，最终仅调整数学课程的预设视图，让[0,1]区域更易读，并为无效割线端点补充说明；随后再执行数学专项、类型检查与构建。检查过桌面与390px移动截图及单独图像。新控件有label，题目有fieldset/legend，步骤有aria-current与标题焦点，错误/反馈有文本。未进行完整WCAG认证或全站屏幕阅读器实测；极接近的割线点标签可能重叠，数值面板提供可读替代。

## G. 数学与产品限制

仅支持预定义族（多项式0–3次），不是任意函数绘图器；数学/渲染均有明确边界。图像是采样，极小h、极端浮点与截断绘图有局限；解析参考是浮点运算，不是形式证明或精确符号服务。不跨奇点/洞/跳跃做积分，不求反常积分或主值。详细域、容差和独立参考见数学验证文档。

课程完成只记录活动，不证明学习效果、算法能力或数学掌握。本地数据可修改，无账号/跨设备同步/多标签页冲突合并。学段不代表能力；没有小学或研究生完整课程。

CS浏览器练习仍非生产级沙箱、无硬RAM上限，当前仅Chromium完整验收。正式Judge仍无获批验证运行时。保留大bundle警告；低端移动设备与辅助技术需进一步实测。

## H. 性能与包体

构建Math懒加载JS约29.10KB（gzip9.46KB）、CSS约2.78KB；主JS约754.46KB（gzip244.03KB）。对比M2.5记录主JS约727.85KB，增长约26.61KB，主要包含双语课程资源与共享入口变化；这是同机已有构建记录对比，不是可复现压缩研究。Monaco仍是原有懒加载约2.72MB，不计作本次新增依赖。

主图约600采样区间、周期零点候选≤128、积分n≤256、最多512个跨轴分色区域、刻度≤24。只在状态变化时绘图，动画开启后至多20次UI更新/秒，退出取消RAF与ResizeObserver。

本地纯模型/scene/analysis 120次运行观察：均值约0.096ms、最大约1.15ms（最终执行记录）。没有包括React/SVG布局、网络、低端设备或浏览器帧率，不能当作产品延迟SLA。最终构建若内容哈希改变，尺寸取约数；没有将性能观测当成跨设备保证。

## I. 安全、费用与保留

M3前421个非依赖、非秘密文件指纹，最终仅5个既有共享前端文件改变，其余416个基线文件保持原字节，包括用户原有未提交Lorentz修改、全部后端/CS/Physics引擎、Judge0/readiness、Pyodide执行面与依赖锁文件。

真实本地`GET /api/v2/cs/capabilities`：HTTP200、executionEnabled=false、ready=false；`result_extraction_verified=False`及`result_unverified`门槛未改，Official Submit禁用。

没有读取/修改真实环境文件、安装依赖、调用Gemini/付费API、创建云资源、启用试用、购买域名、修改防火墙/网络、执行宿主学生Python或公开监听。没有新增货币费用来源；未登录云账号进行账单核验，也不声称做了此类核验。

分支保持`feat/release-hardening-scientific-qa`，HEAD保持`f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`；没有commit、push、merge、reset、clean、stash或部署。本次自建测试服务完成后停止，不影响用户已有服务。

## J. M3.4前的剩余工作（不执行）

下一阶段若批准线性代数：先明确向量/矩阵输入与坐标约定、独立数学模型和不变量；添加矩阵变换几何适配、双语内容、课程证据与必要进度迁移；建立数值条件/奇异矩阵、可访问性与真实用户测试。当前只有可复用Scene向量箭头等原语，不存在矩阵课程占位。

Fourier未来扩展流程在架构文档中仅以接口伪代码说明；任何新依赖、计算Provider、费用或执行权限仍需单独审批。M3结束后停止，不启动M3.4、M2.6/M2.7或云部署。

## 临时验证记录

本机日志为 `/tmp/m3-vitest.log`、`/tmp/m3-backend.log`、`/tmp/m3-e2e-full.log`（首轮）、`/tmp/m3-e2e-final.log`（最终全量）、`/tmp/m3-math-delivery.log`、`/tmp/m3-cs-real.log`、`/tmp/m3-firefox-isolated.log`、`/tmp/m3-build.log`。截图为 `/tmp/m3-*.png`。这些是可被系统清理的临时产物，长期复核需按文中命令重现。
