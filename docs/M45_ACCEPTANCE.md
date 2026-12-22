# M4.5 Acceptance — Public Demo Candidate

2026-11-03（America/New_York）。范围：本地产品打磨、no-op统计、测试与文档、授权本地提交。无公开发布或下一里程碑启动。

## A. Git baseline

初始branch `feat/release-hardening-scientific-qa`、HEAD `e6d6f354d413245204d1274a8185e754d80c1ff1`，index空，21 tracked modified /33 M44 new /14既有未追踪截图。核对M44验收、测试、覆盖、内容、资源、registry、portable/security及architecture文档，清单与实际一致。重新通过868unit、389E2E+31skip、903pytest+27skip+1另测metadata、179安全子集、6实验704sample、type/build后，用明确54文件allowlist创建：

`7a676f7b2ca4c02e44f5d5dc884c5d10f6bae21d` — `feat: consolidate learning platform and content governance`

14截图均不暂存，哈希核对保留。M45独立提交仅在最终全部相关检查通过后创建，不push/merge/reset/rebase/amend。自身commit hash无法无自引用写入自身文件，由最终交付和`git log -1`核验。

## B. Actual product

- 双语实验性首页、单一Start Learning导数CTA、Math/Physics/CS次要入口、能力与隐私披露、可选本地反馈。
- 用户明确选择的精确入口resume；显式首页、legacy/deep links、语言、Back/Forward保持；原学习持久化无更改。
- 导数图像/参数/原课程快捷路径和320–430px scoped布局、focus/skip、44px控制、原SVG计算与手势权限保持。
- 14 typed统计事件、原目录ID验证、敏感字段/accessor拒绝，production noop、仅DEV显式内存检查；保守30s idle/4h max活跃ledger、限额/去重/throttle/失败隔离。
- 固定三项反馈、本地保存/未发送明确，无后台receipt；原练习与合法source-linked RA使用原所有者，统计不赋权。
- 依据复现的6额外commit测量缩小loop订阅；0额外commit，相关新增/清除仍更新。没有科学引擎或评分cache。

## C. Journeys and mobile

新测试：首次首页→导数→本地概念解释→pending视频/fallback→human-only无结果→原课程全部正确→原观察和理解题→完成/下一步→刷新→本地反馈；证据无incorrect，没有伪造错误或RA。原consolidation三Lab真实错误→原2题RA→完成/刷新链继续覆盖，具体最终结果见测试报告。

新矩阵320/375/390/430/768/1024/1440×en/zh-CN×Chromium/Firefox/WebKit：42案例；另3核心案例×3浏览器=9，合计51。检查页面overflow、h=.01得到2.01/2、图像键盘/touch-action、助教、刷新。仅引擎视口仿真，不声称真实手机验收。独立390中文截图已人工查看，200%根字号width=scrollWidth=390。

隐私测试正常debug收到安全事件、不含私密问题/代码sentinel；冻结debug队列失败不阻断真实本地解释。无第三方统计请求；原显式视频网络另列，不能宣称整站零网络。

## D. Privacy / feedback / authority

无SDK、external analytics provider、自动全DOM点击、持久统计identity、IP/geolocation、prompt/code/response/raw answer字段。UTM仅allowlisted source，未知归other；原query不记录。feedback_submitted只代表local_only，不是服务端提交。activeTime≠open duration≠完成≠mastery。session为单document，刷新不累积，跨tab/设备retention不可测。

资源仍human_review_required，0人工批准；助教local_deterministic不是liveAI。Judge/Gemini均保持disabled。safe for local testing；外部受控研究仅候选，公开部署未ready。

## E. Verification / performance / limitations

详见 [精确命令、计数、失败和样本](M45_TEST_RESULTS.md)。最终全量结果在通过后追加。未验证真实手机/辅助技术/大陆网络/CI/生产host、教育人工审核、liveAI/真Judge。bundle初始仍大，新增请求分组使transfer略增；36往返GC heap存在增长，不能宣称无泄漏或给手机性能保证。未为性能重写引擎。

安全文本/产物常见secret扫描、diff/whitespace、截图hash、protected路径与disabled capabilities已检查；不读真实env、不声称全历史安全。部署选型/成本均设计估算，见 [部署readiness](M45_DEPLOYMENT_READINESS.md)，无资源创建。

## F. Deliverables

- [产品边界](M45_PRODUCT_SCOPE.md)
- [移动UX](M45_MOBILE_UX.md)
- [统计与未来漏斗/反馈API](M45_ANALYTICS_SPEC.md)
- [部署设计/预算/中国可达性](M45_DEPLOYMENT_READINESS.md)
- [安全隐私](M45_SECURITY_AND_PRIVACY_REVIEW.md)
- [测试与性能](M45_TEST_RESULTS.md)
- [实际日期日志](development/2026-11-03-m45-public-demo.md)

## G. Complete M4.5 file inventory

下列由当前Git diff和未追踪安全文本生成；历史14截图不属于M45。

- `docs/M45_ACCEPTANCE.md`
- `docs/M45_ANALYTICS_SPEC.md`
- `docs/M45_DEPLOYMENT_READINESS.md`
- `docs/M45_MOBILE_UX.md`
- `docs/M45_PRODUCT_SCOPE.md`
- `docs/M45_SECURITY_AND_PRIVACY_REVIEW.md`
- `docs/M45_TEST_RESULTS.md`
- `docs/architecture/CODEBASE_MAP.md`
- `docs/architecture/LAB_MODULE_GUIDE.md`
- `docs/development/2026-11-03-m45-public-demo.md`
- `frontend/e2e/collisions.spec.ts`
- `frontend/e2e/cs.spec.ts`
- `frontend/e2e/governance.spec.ts`
- `frontend/e2e/kepler.spec.ts`
- `frontend/e2e/learning.spec.ts`
- `frontend/e2e/localization.spec.ts`
- `frontend/e2e/optics.spec.ts`
- `frontend/e2e/platform.spec.ts`
- `frontend/e2e/public-demo.spec.ts`
- `frontend/e2e/release.spec.ts`
- `frontend/e2e/workspace.spec.ts`
- `frontend/src/analytics/analytics.test.ts`
- `frontend/src/analytics/client.ts`
- `frontend/src/analytics/events.ts`
- `frontend/src/analytics/index.ts`
- `frontend/src/analytics/privacy.ts`
- `frontend/src/analytics/session.ts`
- `frontend/src/app/App.tsx`
- `frontend/src/app/SubjectNavigation.tsx`
- `frontend/src/app/navigation.css`
- `frontend/src/assistant/Assistant.tsx`
- `frontend/src/assistant/assistant.css`
- `frontend/src/cs/components/CSWorkspace.tsx`
- `frontend/src/demo/DerivativePath.tsx`
- `frontend/src/demo/Feedback.tsx`
- `frontend/src/demo/Landing.tsx`
- `frontend/src/demo/demo.css`
- `frontend/src/demo/feedbackState.ts`
- `frontend/src/demo/navigation.ts`
- `frontend/src/experiments/components/PhysicsLab.tsx`
- `frontend/src/intelligence/ReassessmentArea.tsx`
- `frontend/src/intelligence/VideoArea.tsx`
- `frontend/src/learning/Journey.tsx`
- `frontend/src/learningLoop/LearningLoop.tsx`
- `frontend/src/learningLoop/rendering.test.tsx`
- `frontend/src/learningLoop/useLearningLoop.ts`
- `frontend/src/math/components/MathLab.tsx`
- `frontend/src/math/components/math.css`

## H. Final acceptance and Git status

最终TypeScript通过；Vitest891 passed/57 files；build通过（原大chunk warning）；完整三浏览器440 passed/31 skipped/0 failed，末次统计保护后三浏览器受影响专项91 passed/2 skipped/0 failed；安全副本Pytest903 passed/27 skipped+原metadata1 passed，179安全子集通过；science6实验704样本相同；官方视频另1 passed。跳过/未执行不冒充通过；各轮及早期失败在测试报告完整保留。

48个明确M45文件（27 modified /21 new）完成审查、测试和文档。最后用同一明确allowlist创建 `feat: prepare mobile learning demo and product analytics` 本地提交；交付前核验其parent为上列M44基线。提交后预期且实际核验的唯一剩余项是原14张未追踪截图，不能称整个working tree clean。无push、merge、reset、rebase、amend、部署或云资源操作。

完成当前本地候选范围，不开始M4.6。公开部署、真实统计provider、生产后台、真实AI/安全Judge、iOS与任何新课程继续等待独立审批。
