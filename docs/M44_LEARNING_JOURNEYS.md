# M4.4 Learning Journeys

2026-11-02。完整产品链路的语义是 Explore → Ask → Understand → Watch（可选）→ Practice → Reassess → Next Step。理解/观看都不是可以由UI自动认证的事实，Completed指原再评估流程完成，不是长期掌握。

## 三条实际验收链

新增 `e2e/consolidation.spec.ts` 各在Chromium/Firefox/WebKit运行；原 learning-loop、assistant、journey、math、reassessment tests保留。资源导航到原页在此测试用route mock，只核验用户动作/URL/返回，不称视频实际播放。官方真实播放是独立opt-in。

|阶段|Math derivatives|Uniform electric field|CS saved successor|
|---|---|---|---|
|Explore|原x²模型，a=1、h=.01，2.01有限割线 vs 导数2|q=-2nC、m=1mg、Ey=200，原引擎读数与SI说明|原list trace Next step，稳定节点/步骤；独立编辑器草稿|
|Ask / Understand|Use selected concept / 本地别名；固定双语讲解与原当前快照|负电荷方向、qE/m、匀强/无其他力限制|保存后继、已反转前缀、不含编辑器源码|
|Review disclosure|自动示例核验、人工教学待审|同左|同左|
|Resource / Watch|登记3b1b derivative，原链接显式新页|登记Khan electric-field，原链接显式新页|登记NeetCode，原链接显式新页|
|Return|h=.01保持、原模型不重置|q=-2保持，不将视频动作变成物理证据|本地草稿sentinel保留；原参考trace在既有回归中核验|
|Practice|真实原课程prediction→setup→观察→practice h=.01与原comprehension错误|原预测产生负电荷方向错误来源；完整物理观察/加倍实践由原journey测试核验|原预测错误来源与课程入口；真实浏览器Python完整实践仍由原Chromium journey/practice测试核验|
|Reassess|原targeted(4.5,4)及transfer(7,3)|原-.6与+.3两道题|原保存C与savedNext=B两道题|
|Next step|两项不同原题答对→原反馈→显式Finish，loop Completed|同左|同左|
|Reload|原两次attempts保留，显式重新打开再评估恢复，不增加attempt或发送问题|同左|同左|

新测试同时验证 `data-session-schema=1` / `reassessment-completed` 对接真实只读契约投影；POST为0。原课程最终完成与再评估流程完成是两个不同条件，不能相互覆盖。原实际Python仅在批准的浏览器练习环境；不是正式Accepted，server Judge依旧disabled。

## 状态一致性与回退

|情况|当前实际行为与证据|仍有限制|
|---|---|---|
|Back/Forward / Lab切换|新E2E中文Math→CS→back保留h=.02→forward；原切换取消请求/播放/快照测试|URL中的跨topic参数沿原兼容规则处理，不是新全局Router|
|语言切换|原snapshot语言重算，概念/phase保留；新中文提问显示审核提示，原资源语言重排|问句/讲解不自动持久化，无无限自然语言理解|
|Page reload|原Math/Physics/CS设置/草稿和原学习数据恢复；新两次RA尝试保持原JSON|弹层、临时请求、焦点、loop phase不存；需显式再打开。未知版本保持、写入受阻|
|视频open/return|官方iframe显式load、collapse/错误卸载；原页新标签安全属性保留；返回不重置实验|iframe load不确认播放，打开不确认理解，不生成观看或掌握证据|
|缺human-approved资源|筛选后诚实空列表，本地解释/原课程可继续|0/6人工认可；不能把空列表用生成URL填补|
|未知问题或无topic映射|unsupported/clarification、有限主题提示，保留当前实验|其余Physics/CS内容没有本地概念映射，不能当通用Tutor|
|Backend unavailable|新增outage E2E允许原health/capability GET失败，local解释、资源metadata和原课程入口可用|Practice compare等需要原backend的活动仍可能不可用，提示错误，不伪造正确|
|会话中断 / source删除|原退出恢复、epoch/版本保护保留；新portable decoder拒绝stale/forged refs|无账号/云同步、多设备断点，localStorage不是可信成绩|

本轮没有为了“全流程”新增题目或取消诊断门槛。没有先前特定错误时，明确提示先完成原课程；提问、视频和practice一般失败都不会自动制造诊断。Math functions/integrals的完整原课程、诊断/资源/再评估分项仍被原测试覆盖，本轮新两题闭环并未对它们逐条重做，覆盖矩阵如实记录。

## 可见改进

助教、分析资源卡和闭环资源卡使用同一review提示；资源排序/资格可追溯，缺人工资源时保留可行下一步。没有新进度store，输入、动画、数据来源与原评分所有者均保留。阶段文字保持原兼容，未把自动核验叫作专家审定。
