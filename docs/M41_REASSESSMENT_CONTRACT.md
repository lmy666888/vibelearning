# M4.1 — 再评估契约与题库

## 题库

复用现有 misconception/topic/concept IDs。version=1，role=targeted/transfer；每题包含中英 prompt、三个固定选项、correct、正确/错误解释、阶段及来源映射。`review=authored_formula_checked` 表示本轮本地编写及公式/引用检查，不伪称独立人类教学审阅。两种 outcome 的解释使用同一概念推导，但 UI 明确报告本次正确/错误结果。

|误解|针对题 ID（正确答案）|迁移题 ID（正确答案）|
|---|---|---|
|translation-sign|translation-vertex-v1： (x+3)²+2 顶点 (−3,2)，b|translation-describe-v1：(x−1)²−4 右1下4，a|
|finite-secant-exact|secant-square-v1：x²,a2,h.5，割线4.5/导数4，b|secant-cube-v1：x³,a1,h1，割线7/导数3，c|
|signed-vs-geometric|area-negative-v1：−2在[0,3]，积分−6/面积6，a|area-cancellation-v1：x在[−1,1]，积分0/面积1，b|
|negative-charge-field|charge-magnitude-v1：−3nC/2mg/+400，ay−.6，c|charge-reversed-field-v1：−1nC/1mg/−300，ay+.3，b|
|successor-before-reversal|pointer-middle-v1：保存原B.next=C，b|pointer-advance-v1：改写A.next后通过savedNext=B前进，c|

新数值、函数、区间、场方向或指针操作与原课程题有实质差别。不动态生成、不 parse/eval 任意表达式、不执行学生代码。正确答案在本地源码可见，适用于自学而非可信考试。原位移题只支持符号混淆的谨慎假设；新题能够更直接比较水平与竖直位移，未伪造原始诊断能力。

## 存储

独立 key `vibelearning.reassessment.v1`，envelope `{version:1,sessions:[...]}`。原 evidence v1/progress v2/workspace 不迁移、不写入。

Session 精确字段：id(rs-UUIDv4)、misconceptionId、sourceEvidenceIds(1–2个ev-UUIDv4)、diagnosedAt、createdAt、updatedAt、status、phase、currentItemId、selection(null/a/b/c)、attempts。

Attempt 精确字段：id(at-UUIDv4)、itemId、itemVersion、answer(a/b/c)、outcome(correct/incorrect)、submittedAt。outcome 必须与固定题 correct 一致；question version 必须匹配。未知字段包括 raw code/prose 均拒绝。IDs全局去重，时间顺序与最多5分钟未来偏差校验。

题库通过既有 misconception rule 约束证据来源；每次实际评估的证据链接由 Session 的 currentItemId/attempt.itemId + sourceEvidenceIds 实例化，不在静态题目中伪造学生 event ID。来源只存 ID、不复制原错题。start 使用现有 analyzeEvidence 重新检验当前真实证据；提交重新检查该 rule 的原 source/lesson、错误 outcome、记录时间和30天保留期。若来源已清除/过期，保留旧尝试可读，但反馈变 insufficient，新选择/提交禁用。不创造合成历史或恢复已删除的原错误。

## 状态和动作

|动作|条件|结果|
|---|---|---|
|load/open|无写入意图|恢复有效记录；不开始会话|
|start|真实匹配误解、针对题存在、未锁定|active/question，selection=null，原sourceIDs绑定|
|select|active/question，来源有效|只保存选项ID，不产生attempt|
|submit|选项有效、来源有效、未到上限|追加新attempt，phase=feedback；二次提交拒绝|
|retry|active/feedback且当前题<3次、总<6次|question，清选项，原attempt不变；同题重复不算迁移|
|transfer|targeted已提交且迁移题未答过|换不同transfer item，question；不自动提交|
|exit|active|exited，保存phase/选择/尝试|
|resume|exited|active，恢复原phase；若source无效仍不能新答题|
|finish|active/feedback|completed，只结束本次复习|
|reset|明确确认|仅清session key，原证据/课程/草稿不变|

源证据失效时 UI 不提供答题/重试/迁移，底层 select/submit 也检查来源；恢复旧会话不会生成答案。最多20个会话（淘汰最早数组记录）、每会话6次、每题3次、UTF-8 65536字节、创建起30天；读取/写入均有界，过期清理。元数据本身足够小，最坏范围也有 decoder 字节保护。

## 版本、损坏、配额、多标签

未知版本、未知题版本/ID或坏结构：保留原字符串并锁定，不静默升级。未来题意改变应新建版本/ID并保留旧定义或明确迁移，不能用同 ID 重解释旧答案。版本1新增功能没有更改原证据。

每次写前重新校验存储。即使是合法同版本，只要原字符串与本实例期望值不同，标记 conflict并禁写；需刷新查看或明确重置。没有实时 storage-event 合并或跨设备同步，原 evidence store 的多标签限制仍在。

存储读取失败/容量满：本页内存继续，显示 saveError，不能称已保存；刷新可能丢失。明确reset若写失败，也只在当前内存清除并提示，旧持久记录可能在刷新后恢复。未知版本重置/冲突重置必须二次确认，但不会影响任何其他 key。
