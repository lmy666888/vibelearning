# M4.7.1 学习回顾与证据

## 保存的真实事件
`vibelearning.activity-process.v1`仅保存显式预测、有效观察、数值练习和本地参与回顾。每项含UUID、activity会话ID、时间、类型/结果、有限答案、题目ID及经validateContext的快照。最多80项/64KiB/32活动会话；裁剪后明确truncated。未知/损坏版本不覆盖，存储失败提示。旧进度和其他Lab storage独立保留。

普通课程由原Journey前进；新模型调用同一ActivityLearningLoop transition。新增“完成本地活动回顾”只在本活动有观察与正确本地练习时可用，保存participation，不使用旧Reassessing→Completed冒充已再评估。原来源关联错因与checkpoint未改变。

## 展示与建议
SessionReview展示原目标、实际预测/正确次数、有效观察次数、练习/正确次数、错误与后续同题纠正，最多四个已记录参数快照；未纠正错误仍提示复习，推荐登记的下一活动。历史原课程无细节时明确缺失，不补造预测/错误。

回顾使用同一language-aware ContextResources与VideoArea。默认只选当前语言，明确选择后才跨语言；ML或中文导数暂无匹配则显示空结果与搜索关闭，不能凭空生成视频URL。已有metadata条目不等于人工教学批准或真实播放验收。

ContextTutor只附加本活动最近12个过程类别/结果/步骤，不上传整个storage、代码或历史问题。客户端记录仍是不可信教学数据，后端不会将其认证为官方成绩。生成解释与本地数值权威分开；旧快照或改问题后回答须重新询问。

## 范围
仅浏览器本地，不自动同步到M48多用户PG，不新增账号或会话记忆服务，不根据点击/播放推断mastery，不把AI评价转成评分。后续真实账户/持久学习分析需显式迁移和服务端证据设计。
