# M4.6 Language Routing

2026-11-03。唯一语言偏好为 `stores/languageStore.ts`，支持 en/zh-CN。组件用既有 `useLocale`，不按 IP、问题文字或默认地区覆盖用户选择。

修复点：`CuratedResourceProvider.recommend` 不再只按语言排序；默认过滤掉其他语言。`learningLoop/coordinator::rankResources` 二次过滤；`useLearningLoop` 在语言或显式 opt-in 改变时查询相应候选，取消旧的异步结果写入。新通用活动使用同一 curated provider 与独立有界缓存，不发外部搜索。

预期：

|场景|默认结果|主动跨语言后|
|---|---|---|
|zh-CN / 函数变换|cn-transformations|可额外出现 ka-shifts，标 cross-language|
|en / 函数变换|ka-shifts|可额外出现原中文条目|
|zh-CN / 导数、电场、链表|空结果，继续本地解释/练习|原英文资源，明确语言|
|新增 QuickSort/单位圆/简谐运动|两种语言均无新合法视频|仍为空，不捏造来源|

旧测试中“必然至少一个视频”的假设仅对有同语言条目的情形成立。已有 normalization/stage 测试通过显式 opt-in 保留原跨语言比较；新增单测及 browser 验收证明中文导数默认没有英文卡，主动勾选后出现原卡。原课程/评分/嵌入权限断言不放宽。

当前资源 language 为历史元数据标注，不能等同新的 spoken-language 人工批准。严格路由修复跨语言推荐，但不使待审核资源自动获得教学质量或地区可达性保证。
