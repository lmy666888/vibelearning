# 2026-11-02 — M4.2C.0 Unified Local Learning Loop

## Objective

在5个现有概念内实现Explore→Ask→Understand→可选资源→原实践→原再评估→证据建议；不启用Gemini、发现搜索、Judge或部署。

## Implemented / files

新增learningLoop共享协调器、状态转移/资源排序、原课程UI事件端口及测试；修改Assistant、VideoArea、ReassessmentArea和Journey共4个既有文件。新增6代码/测试文件和8文档，共18文件；完整列表在[验收报告](../M42C0_TEST_AND_ACCEPTANCE.md)。不将历史dirty文件计成本阶段修改。

## Architecture decisions

不新建全局store、知识库、判题或模拟引擎。复用core白名单/原aliases、现有6资源、原课程记录、原reassessment/learningFeedback。只显式点击加载视频/原链接；观看完成unknown。语言切换保留概念和阶段，练习最小化不卸载实验；完成状态不能替代原证据。

## Actual tests so far

TypeScript/build通过；Vitest763 passed（47 files，新增15）。后端903 passed、27 skipped、1 deselected，Git元数据另1 passed；科学6实验704样本passed。第一轮完整三浏览器368 passed、31 skipped、0 failed；最后补足边界转移后，最终完整回归与视频opt-in结果见验收封存记录，不沿用历史结果。

## Discovered / fixed

嵌套lazy延迟原再评估按钮，改为与既有lazy Assistant共同加载保留旧断言。测试工作目录和原i18n名称问题修正；CS步骤只在reference显示，按实际UI验证。原App health GET不是问题外发，后端不可用专项明确允许失败的原健康GET，不容许POST或AI。第一次全量后补齐资源阶段直接实践/再评估及完成后资源转移，新增边界单测并重跑全量。

## Known limitations / next priorities

Math3/3、Physics1/6、CS1/3有闭环；6资源全部教学人工审核pending，metadata已核验不等于教师审核。无原错误来源时不能start诊断再评估；跨刷新只沿用原存储，不保存问题/新闭环暂态。Assistant模块随Lab挂载加载，主index外拆包不等于点击才下载；总产物有小幅增长，详见验收。

建议下一阶段审批现有资源人工教学审核和新用户首次评估入口，不能自动扩大覆盖、改评分或进入Gemini Live。

## Git / safety

原HEAD f63a0e647a8d74239a5264b2e47b5f7d8cad2a78。无commit/push/merge/reset/clean/stash。511个既有文件哈希中预期4变、507不变；backend/shared/旧测试/依赖和CSP配置保留。没有.env/密钥读取或依赖安装。实际自有服务capabilities证实externalEnabled=false、预算/请求/并发0，Judge disabled。

## Final sealed results

最终稳定业务源码完整三浏览器回归368 passed、31 skipped、0 failed，共399；额外显式Physics电荷+2→−2及返回保留的三浏览器6旅程复核18 passed，未当额外独立案例。真实官方视频1 passed（9.8s），无trace，未伪造观看/掌握证据。最终typecheck通过，763 Vitest与生产构建通过，后端903+另1 Git元数据、科学6/704通过。507原文件不变、4预期修改、14新增、无删除；common secret pattern及相对文档链接检查通过，非全仓完整密钥审计。停止前仅关闭自有18046服务，用户服务不动；没有进入下一阶段。
