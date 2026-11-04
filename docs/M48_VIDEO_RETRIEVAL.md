# M4.8 — Video retrieval governance

2026-11-04。保留6个已登记资源；没有新增URL、评分、播放证据或人工批准，没有发实时search。

## 现有实际软件

intelligence/resources.ts 为唯一catalog owner：provider/videoId/canonicalURL严格匹配，HTTPS白名单、metadata字段/课程引用/复核状态校验。CuratedResourceProvider 按concept/topic/language/stage/verified/review状态排序，最多4。zh-CN严格中文、en严格英文；仅明确crossLanguageOptIn允许另一语言，没有默认fallback英文。language来自登记元数据，不能仅凭title推断。

learningContext/resources.ts 在activity/locale/crossLanguageOptIn/版本键上缓存，≤64键/300s TTL，按provider:videoId去重。loop层复查语言和引用；新7个context活动没有已登记视频时返回空，不捏造覆盖。

YouTube仅官方youtube-nocookie iframe、用户动作后嵌入；Bilibili保持外链。blocked playback提供原canonical外链，不抓字幕/下载/替代重播。不把旧一次播放观察当作本次live验证。externalVideoAdapters无fetch/key/endpoint、enabled=false。

## 发布资格

现有catalog是metadata_topic_match/待人工审核，非human endorsement；M48复用ContentReview authority，publicationEligibility区分 labeled local demo 与 public-beta，后者必须存在真实已登记人工批准。当前0人工批准，全部资源不得按“已审核Beta视频”发布。界面整体实验性内容标签已加，原细粒度review disclosure仍在。

## 设计而非已实现

YouTube未来只用官方Data API/ToS支持的metadata与官方player，限制query/results/cache/费用，人工核实语言和适龄/教学内容再入catalog；中国provider仅官方授权接口或人工登记外链。Bilibili未配置合法search contract，不能反向工程私有API或把官网可打开等同授权嵌入。服务端不得抓任意用户URL（SSRF），不得把视频metadata当prompt指令/可执行HTML。真正外部search预算、故障隔离与法务/网络实测需要另行批准。
