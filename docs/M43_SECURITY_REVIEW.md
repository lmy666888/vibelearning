# M4.3 security / privacy review

2026-11-02。仅本地领域数据和Web薄接线。安全基线保存在/tmp/m43-baseline.json；无真实.env、API key、cookie或账户读取。

- Gemini/legacy provider、ExternalPolicy零预算、ConsentStore、Mock Gateway、Judge/result_unverified和CSP相关源保持原SHA；新代码不导入HTTP/SDK，不执行网络或代码。
- 元数据registration不是权限授予；interaction renderer是固定token不是URL/函数。future能力planned，无生产UI入口；共享schema也不自动注册API。
- JSON对象额外字段拒绝，ID有界、graph references/环/归属检查；只读registry深冻结并不暴露Map。不能用concept标题相同伪造知识等价。
- rubric/AI信息不能通过authority、trustedExam、masteryAuthority或额外outcome字段冒充确定性评估。v1不接受verified-mastery；真正权威仍原M41路径。schema和metadata不是加密认证。
- 只读进度适配复用原validateSession/sourceEvidence/RETENTION_MS，不写evidence或progress；不读浏览器其他store/CS源代码，不收集原始答案/问题/参与者数据。
- Web注册不请求provider/模型列表/动态搜索，不自动打开资源。视频网络仍原明确用户动作；无新CSP origin、iframe权限、tracking或identity SDK。
- future fixtures不导入production，构建JS检查无Trolley/Stroop/夹具activity标识；没有把unreviewed内容变成公开课程。

实际服务能力确认见验收：externalEnabled=false，真实请求/日/月/并发0，Judge execution=false。原后端903测试及47项Prep tripwire涵盖禁用adapter不读环境/文件/HTTP、旧出口封禁等；本轮新增注册/序列化fetch spy为0和新浏览器旅程无POST/第三方。

威胁限制：本地存储/同源代码可被用户修改，不提供考试级防篡改；生成JSON的来源声明需服务器实际核验后才可能变为官方证据。没有整机抓包或历史key审计，结论只限本阶段路径与文件。未读真实secret，常见模式扫描不是完整secret认证。

本轮没有依赖安装、锁文件修改、云/部署、用户账户/同步、iOS、完整Philosophy/Psychology、IELTS或Git历史/远程写操作。保留原所有未提交工作，不能以HEAD diff归因。
