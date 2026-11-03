# 2026-11-03 — M4.5 Public Demo Readiness

## Objective

把既有三Lab收敛到可发现、移动友好、隐私安全的导数学习主路径，形成后续受控试用的本地候选；不公开部署。

## Implemented / files

双语首页、推荐入口及用户选择的本地resume、导数快捷路径、移动布局/focus、固定选项本地反馈。新增analytics/events/privacy/client/session/index：默认no-op、显式DEV内存检查、闭合ID-only事件、保守active时间、上限/去重/故障隔离。真实UI语义操作接线，未改变原学习authority。具体完整清单见 M45_ACCEPTANCE。

## Architecture decisions

单document内存统计而非账户/跨设备ID；未来provider和反馈API只是设计；ordinary lesson与source-linked RA分层，后者仍要求真实来源。缩小LearningLoop当前lesson/rule的等值订阅，不缓存source validation。只把Legacy入口改lazy，主engine不动。旧根Physics测试改显式深链接，断言不削弱。

## Tests / results

本次重新确认M44 baseline：868unit、389E2E+31skip、903pytest+27skip+1单独metadata，179安全子集，6实验704sample；type/build通过。M45最终891unit、完整440 E2E+31skip、末次专项91pass+2skip、官方视频1pass，type/build与后端/科学复验通过；分轮和性能详情见 M45_TEST_RESULTS。

## Bugs fixed / limitations

初稿TS错误按类型修正；完成记录恢复不当作新完成事件；参数focus不当作参数改变；更换action枚举明确Physics Play。新增浏览器早期3次失败均保留记录，完整重新验证；无自动放宽超时。没有人工教育认可/真机/大陆网络/公开host/账号云同步/live AI/生产Judge。

## Git / priorities

原e6d6f35上M44 54文件通过后单独本地commit `7a676f7b2ca4c02e44f5d5dc884c5d10f6bae21d`。M45通过所有最终门槛后单独本地提交，最终hash由验收/交付外部引用确认（避免自引用hash）。未push/merge/rewrite，14原截图保留未追踪。

下阶段先人工内容审核、真实用户/真机可用性与公开发布/数据政策审批，再决定是否批准静态10人试用；不自动启动M4.6或外部统计。
