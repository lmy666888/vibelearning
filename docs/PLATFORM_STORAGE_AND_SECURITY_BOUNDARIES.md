# 存储所有权与安全边界

## 不合并、不迁移

|key|权威owner/版本|当前恢复/写入策略|
|---|---|---|
|vibelearning.learning-progress.v1|LearningJourney，payload v2|保留既有严格v1→v2已知迁移；未知损坏保留/禁写；原显式reset|
|vibelearning.learning-evidence.v1|Intelligence v1|120条/30天/64KiB，原decoder/真实活动hooks，未知保留，独立reset|
|vibelearning.reassessment.v1|M41 v1|20会话×6次、30天/64KiB，原证据IDs；未知锁定、写冲突保护、配额仅内存|
|vibelearning.math.workspace.v1|Math v1|原validateMath、unknown只读阻断、Math自身reset|
|vibelearning.workspace|Physics schema1|原validateSaved/暂停恢复；本轮自动保存前先校验旧数据，未知或损坏非空原值保留|
|vibelearning.cs.workspace.v1|CS schema1|原算法metadata/paused restore；本轮保存前先校验旧记录，未知损坏保留；不重复生成trace|
|vibelearning.cs.browser-practice.v1|浏览器练习草稿，既有有界map|不读取到平台上下文；原逐题load/save，损坏保留|
|vibelearning.cs.python-drafts.v1|Judge草稿schema1|原source bound/版本检查，invalid数据不被默认值覆盖|
|vibelearning.language.v1|全局偏好en/zh-CN|保留旧fallback与明确偏好写入|

平台storageContracts/inspectOwnedStorage是按需只读，不在模块加载时遍历localStorage；只返回missing/valid/invalid-preserved/unavailable，不写入、不迁移、不清除。CS编辑器代码仅有owner目录清单，不进入共享证据/Tutor/资源请求。

## 发现并修复的具体保留风险

旧Physics/CS恢复坏记录后会显示默认/paused界面，但随后的自动保存可能覆盖原未知版本。本轮在两个原write入口增加检查：完整浏览器Storage的getItem先验证旧记录，再允许保存新值，失败沿用现有错误notice而不setItem。Physics沿用validateSaved，CS抽取decodeCSSetup复用原metadata校验，不每次autosave创建trace；恢复失败时writeBlocked传给原工作区，停订阅自动保存并保留原不兼容提示。

不改变旧空字符串“无记录”语义、不更改schema/IDs/数值模型。已有setItem-only注入API保持兼容；这种自定义调用者无法检查旧数据，必须自己保证写入目标安全，实际浏览器入口都提供getItem。没有提供force-write环境变量或关闭保护。

这些保护不会自动修复旧数据。坏CS/Physics记录可以在当前页用默认值探索，但保存受阻；当前恢复notice仍是原通用错误文案。若用户要舍弃未知记录，先备份并手工清理明确的单一key，再使用该领域正常保存；本轮不新增自动覆盖/大范围reset UI。原Journey/evidence/M41/Math显式reset按原作用域，测试仍覆盖，不把它们升级为全局清除。

## 配额、损坏、重复与多标签

保留原领域decoder和测试行为：缺失不造历史、unknown不降级、版本/重复ID/大小/保留期边界分别由原owner处理。新inspection也检查UTF-8上限，但不取代主store。配额/read denied由原owner报告；新read-only层仅返回unavailable。M41/evidence支持已文档化的内存回退；CS/Physics保存失败抛出供原UI显示错误，不宣称持久成功。

不是跨标签事务系统：M41原乐观字符串冲突保护保留；其他域仍有既有多标签限制。新guard每次重读可阻止未知版本被自动覆盖，但不保证两个合法旧schema writer之间不丢更新。无账户、数据库或云同步。

## 安全

未读取/修改真实.env或凭据；后端测试副本排除敏感文件，dotenv关闭且LLM为空。无新依赖、网络AI/搜索、云、部署、CSP/iframe权限变更、官方Judge激活、CS sandbox改动或Git写历史操作。

Lab capability不是安全授权。browser-practice只代表现有本地练习，不能提升Submit/readiness。Tutor只能选固定模拟provider，最多readonly声明，没有工具执行器；危险权限/跨题资源/代码字段被拒绝。学习证据和再评估不是防篡改可信考试；不产生虚构掌握或视频因果结论。

视频沿用原canonical/ID allowlist、click-to-load、官方player/referrer/fallback；本轮没有新增iframe、SDK、权限或流下载。未来生产frame CSP仍需另行审批，当前未部署。
