# M4.6 Video Retrieval

2026-11-03。既有 6 条资源继续由 `intelligence/resources.ts` 管理，canonical provider/ID/URL、内容审核与 `VideoArea` 官方嵌入权限不放宽。

共享流程：context activity/concept → 既有语言偏好 → 合法目录 → review eligibility → 同语言过滤 → 概念/目标/阶段/可用审核证据排序 → 最多 4 结果 → 官方播放器/原链接。`ContextResources` 为新活动提供 64-key、300 秒 TTL 本地缓存；key 含版本/活动/语言/跨语言同意。目录是编译时固定的，版本升级应失效缓存。按动作/活动查询，不按每个动画 frame 查询。

现有 provider 的语言现在是硬过滤，只有 `crossLanguageOptIn===true` 才允许其他语言。Loop 同样复检。新活动无合法对应条目时空结果；不能用函数平移的视频充当 Quick Sort 资源。

YouTube 与 Bilibili 外部 adapter 描述当前是 disabled、requests/day=0、concurrency=0，保留 timeout/retry/result limit 的准备字段；没有 live search 调用，也没有声称这些字段是分布式计费实现。没有 scraping、生成链接、额外 SDK 或 API key。

metadata/human review/实际观看分开：历史 URL/ID 核验不等于时效性可用或人工教学批准；现有人工教学批准数为 0，所有资源保持 pending。没有新增“真实口语已核实”声明、评分/热度指标或 fabricated reviewer。AI 不能生成候选 URL，输出资源 ID 必须在当前 context 允许表内。

新缓存的空结果和过期、按语言隔离测试已覆盖；现有播放器安全/回链沿原测试。授权外部 API、动态不可用状态查询、真实中国大陆网络、新课程人工审核资源仍是未解决事项。
