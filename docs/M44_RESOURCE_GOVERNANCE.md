# M4.4 Resource Governance

2026-11-02。没有动态搜索、抓取、字幕下载或新外部API。六条来源和原URL/播放器保持原样；CSP、iframe sandbox/allow、外链 allowlist、referrer/rel均未扩权。

|资源ID|概念|Provider|Language|历史登记标题|播放机制|审查状态|难度 / 时长|
|---|---|---|---|---|---|---|---|
|`ka-shifts`|`function-translations`|youtube|en|Shifting functions introduction | Transformations of functions | Algebra 2 | Khan Academy|youtube_official|历史metadata记录；人工待审|未知 / 未验证|
|`cn-transformations`|`function-translations`|bilibili|zh-CN|直观动画+清晰讲述，帮你一次学懂函数图像变换，从此画函数图像笔下生风！|external_only|历史metadata记录；人工待审|未知 / 未验证|
|`3b1b-derivative`|`secant-derivative`|youtube|en|The paradox of the derivative | Chapter 2, Essence of calculus|youtube_official|历史metadata记录；人工待审|未知 / 未验证|
|`3b1b-integration`|`signed-area`|youtube|en|Integration and the fundamental theorem of calculus | Chapter 8, Essence of calculus|youtube_official|历史metadata记录；人工待审|未知 / 未验证|
|`ka-electric-field`|`charge-direction`|youtube|en|Electric field definition | Electric charge, field, and potential | Physics | Khan Academy|youtube_official|历史metadata记录；人工待审|未知 / 未验证|
|`neetcode-reverse`|`saved-successor`|youtube|en|Reverse Linked List - Iterative AND Recursive - Leetcode 206 - Python|youtube_official|历史metadata记录；人工待审|未知 / 未验证|

逐项学习目标直接取对应topic的原objectiveKeys，见覆盖矩阵和 coverage投影。canonicalURL 只接受原11字符YouTube ID及原BV格式的精确HTTPS URL；YouTube只在用户动作后建立已登记youtube-nocookie官方iframe，Bilibili只打开原页。回退外链仍为 _blank + noopener noreferrer、no-referrer。

## 证据强度

sourceVerification=primary_metadata_checked 和 verifiedAt=2026-10-29 是**既有历史登记**，本轮没有重新核验外部页面、标题、语种或视频教学内容，不把它们当作新发生的事实核验。相关来源URL及历史核验方法保留，不能推断字幕语言、时长、难度或人工适合性。后面四项无足够既有证据，保持 unknown/unverified/pending，不编造新元数据。

本轮 live 视频回归仅验证一条原资源的官方播放器可播放与卸载，不能自动升级任何 review字段，也不能证明其他五条、其他地区或未来时刻可播放。实际视频结果见测试报告。

## 可执行治理

- `validateResources` 复用原 topic/concept/resource关系，补充 review校验、伪造人工状态拦截、文本markup/控制字符和source URL协议/认证/主机限制。source URL只允许既有五个来源主机，不引入新导航权限。
- `isRecommendableResource` 是 Provider、LearningLoop和 reviewer inventory 共用的资格函数：原来源核验、非rejected、非unreviewed instructional metadata，且明确review状态。
- `CuratedResourceProvider` 对输入concept/misconception/topic归属作检查，跨Lab替换拒绝，不返回误导的OR匹配。
- 排序：精确概念→原目标/主题关联→语言→明确学段偏好→元数据→人工批准状态→既有误解标签；稳定ID破同分。目标关联源自已有topic membership，不推断新教育等价。难度未知，不能虚构difficulty打分；学段不等于测得的能力。
- reasons记录实际命中字段；无热门度、ML个人化、观看效果或mastery分数。
- 默认仍可显示历史metadata候选，但每条显式提示人工教学审核待完成；用户开启“Only human-reviewed”得到诚实空列表，讲解与原实践仍可用。没有把这六条当教育认可。

测试覆盖：metadata注入、恶意URL/来源、伪造review、跨Lab参数、语言稳定排序、空目录/缺人工审核、无network。见 `contentGovernance.test.ts`、原 `intelligence.test.ts`、`coordinator.test.ts`、新增 consolidation E2E。队列与审核步骤见 [内容审查](M44_CONTENT_REVIEW.md)。
