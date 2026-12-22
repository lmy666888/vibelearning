# M4.4 Future Subject Gaps

2026-11-02。只读检查原 `shared/fixtures/m43-subject-probes.json`。两probe public=false、syntheticOnly=true、reviewedCourse=false；subjects、activities和clients均planned；available registry为空。它们在既有domain测试中仍通过，不能变成公开路由或正式课程。

|方向|已有表示基础|缺口/后续工作（未实现）|
|---|---|---|
|Philosophy：伦理困境|trolley topic、scenario-decision、stable subject/concept/objective/activity|真实经过教学审核的情境、适龄内容与出处；当前Web无renderer|
|论证结构与不同框架|原requirements列consequentialist/deontological框架；argument-mapping interaction planned|论证节点/边/反例/框架对照的数据模型、界面与人类rubric，不是数学正确/错误|
|引导反思 / formative rubric|原advisory rubric provenance、humanReviewRequired、not-calibrated|多轮内容和反馈版本、人工审阅流程、不可把道德立场自动判定普遍正确|
|Psychology：认知实验|stroop topic、scientific-experiment、cognitive-interference，仅metadata探针|真正测量时间、设备校准/误差、实验设计、知情同意、参与者隐私；当前measured=false/participantData=false|
|行为观察与研究方法|limitations sidecar、source/provenance/authority可区分|观测协议、测量单位、设备/重复条件、实验限制和研究内容审核|
|统计推理|现有模型可承载教学目标/活动/反馈引用|统计计算/不确定性/样本局限、受审题目、反例/教学情境；没有测得群体数据|

现有纯domain可表达组织/主题/目标、受支持/不可用interaction和advisory反馈，但并未提供完整argument graph、心理测量协议、统计引擎或课程。Web的LabId/知识/后端白名单仍闭合三Lab，增加课程需显式评审，不因为domain string ID可扩展就自动获得运行权限。

本轮直接改善当前平台的共用基础：纯metadata与Web binding分离、review traceability、ID-only resource references、只读versioned session/progress与stale rejection。没有为未来课目加专用运行代码或新公共入口；fixture不进入production bundle，相关标识的产物检查见测试记录。

未来首要工作是人工内容/伦理与隐私边界、非确定性论证rubric、观测/统计语义及真正可访问的interaction。心理学练习不得当作诊断或人格结论，哲学反馈不得伪装道德正确率。Generative grading、动态资源、身份、测量数据和部署必须独立审批；IELTS本轮无开发。
