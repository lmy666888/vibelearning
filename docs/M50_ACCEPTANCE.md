# M5.0本地交付验收

开始于2026-11-05，整理与本地提交于2026-11-06（America/New_York）。

**结论：主要本地实现已交付，整体按部分完成验收。** 外部Gemini模型请求失败、人工教学质量审核和真实学习效果未验证，不能称“完整研究生平台／真实AI全部可用”。

| Gate | 可审查结果 | 状态 |
|---|---|---|
| A | 原35活动逐课技术／教学审计，baseline机器清单，7初始截图 | 已完成工程审查，非人工学科认证 |
| B | Pro教育tier、Foundations reserved；50学术路线、47真实活动的模块／lesson映射；旧URL/owner/进度保留 | 已实现 |
| C | 原Math7＋Jacobian/Hessian、对称谱、Bayes、仿射约束优化4活动 | 有界模型已实现，非全研究生课程 |
| D | 原Physics7；量纲／边界／推导／独立题对 | 已实现既有模型深化 |
| E | 原CS8算法＋11系统；学术路线、参考题、canonical flow | 已实现有限场景，未建OS或执行学生程序 |
| F | 8新ML实际控制／计算／预测／练习／解释／七阶段／本地恢复／双语／阅读匹配 | 本地技术实现与数值检查通过 |
| G | versioned teaching元数据、分层提示、local vs HTTP Mock vs live分开 | 确定性／Mock通过；真实Gemini失败 |
| H | 16组件、6相机、引线／遮挡标签、7类路径、canonical同步 | 自动／截图QA通过，非工程尺寸／物理设备认证 |
| 教育与资源 | 94独立参考题、4Lab离线rubric、10一手阅读、真人协议 | 人工教学审核／学习研究pending |
| 验证 | Vitest1264；Pytest1071/27skip；browser713/31skip；science704；TS/build | 最终无失败，明确跳过 |
| 交付 | 明确allowlist本地commit；无push/merge/deploy | 提交结果另见最终回复／开发日志 |

## 本地人工复验

1. 在现有依赖环境运行 `python3 scripts/start_local_mvp.py --backend-port 18097 --frontend-port 5181`（端口须空闲）；该原启动器关闭dotenv/真实AI/官方Judge。旧已运行Python服务不会热更新，不应将旧服务的Mock schema失败归给冻结源码。
2. 打开 `http://127.0.0.1:5181/?demo=local&lab=ml&course=ml-attention`，Pro进入引导：目标→概念→预测→改变Q/K/V→记录探索→练习→总结→完成；刷新恢复。错误答案不能直接继续。
3. 按tokenization→embeddings→attention→transformer→inference→RAG链；RAG未知query应拒绝编造，CNN更改kernel看patch，evaluation看泄漏／阈值与Brier。
4. Math选择4新模型，比较解析数值与图形；Physics查看独立练习中的SI／边界推导。Foundations只显示reserved，不出现假活动。
5. CS选computer-hardware、virtual-memory、system-call、cpp-allocation、GC、cpu-gpu-transfer，步进并核对路径／时间线／memory／PC/R0／解释同step。物理视图查看CPU／GPU教学剖视、16部件、键盘列表和标签开关。软件选项不能冒充芯片。
6. Tutor明确显示local deterministic；HTTP Mock要先预览／单次批准。普通本地启动器不可激活Gemini。真实服务本轮测试已关闭，不可拿历史审批复用。
7. 总结中看本课程观察证据和阅读；中文默认无英文fallback，须主动选跨语言。前测／迁移正确不会发掌握或直接完成课程。

文档入口：BASELINE_AUDIT、PRO_CURRICULUM、ML_CURRICULUM、DIGITAL_TWIN_3、AI_EVALUATION、EDUCATIONAL_QUALITY、TEST_RESULTS、REMAINING_BLOCKERS。最终源指纹／逐浏览器数量／性能与科学结果见 `M50_VERIFICATION_RESULTS.json`。

建议M5.1先人工审4Lab代表课与题目、修复受批模型可用性再做真实教学评估、深化少量完整学术module与中文来源。不得自动开始部署或正式Judge。

源码本地提交：`ef46f8dbfefae497bbc99c95fe4dc7009cea635e`。已启动本轮专用安全验收入口 `http://127.0.0.1:5181/`，后端18097；保留原5180等用户服务。此入口用独立app.mock_dev启动器提供确定性／HTTP Mock，不会调用真实Gemini或官方Judge。默认start_local_mvp命令仍只启用确定性模式；若需要重启Mock入口，应另行运行mock_dev并将Vite的LOCAL_MVP_BACKEND_URL指向该loopback端口。

专用HTTP Mock入口的重启方式（两个终端，先确认端口空闲）：

```bash
cd /Users/mingyi/Projects/vibelearning-ai/backend
FRONTEND_ORIGINS=http://127.0.0.1:5181 PYTHON_DOTENV_DISABLED=1 .venv/bin/python -B -m app.mock_dev --port 18097
```

```bash
cd /Users/mingyi/Projects/vibelearning-ai/frontend
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18097 npm run dev -- --port 5181
```

Mock launcher清理继承的AI/Judge配置并禁用dotenv，不加载真实凭据。与真实Gemini启动器独立，不能激活外部生成。
