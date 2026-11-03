# M4.2A — Context and Privacy Contract

日期：2026-11-02。

## 快照

version=1，内存保存、不自动持久化。`request` 复用平台 TutorQuestion：显式问题、en/zh-CN、Lab ID、当前 topic ID、原 topic 的 concept IDs、空 evidence/resource IDs、仅 readonly permission 声明。声明本身不会触发工具。

`parameters` 只复制对象自身的数据属性；跳过 getter、对象、数组、非有限数、超界数和未知字段。字符串最多80字符，数值绝对值最多1e9，布尔允许。仅以下键：

|Lab|字段|
|---|---|
|Math|family, amplitude, scale, shift, offset, a, h, lower, upper, subdivisions, probe|
|Physics|charge, mass, fieldX, fieldY|
|CS|algorithmId, stepIndex, nodeCount|

总 JSON UTF-8 最大8192字节；问题非空且最多2000 UTF-16 code units；原 Tutor 验证 Lab/topic/concept 归属。深拷贝后递归冻结，输入对象后续变化不影响快照。数值有效性与域仍交给原引擎；无效当前参数不生成假数值。

没有自动汇总学习证据（此字段是可选能力，本轮选择不采集）；已有再评估在用户显式打开后读取其原来拥有的 evidence，助手不复制这些证据到问题。

## 不采集

无编辑器代码、用户输入数组内容、完整 localStorage、历史记录、环境变量、私有 Judge 配置或凭据。CS 只传节点数、步骤索引与算法 ID；不扫描 Monaco 或 textarea。用户自行在问题里输入的信息属于显式输入，不会发往服务端，也不会自动保存。

没有新增 storage key、schema、conversation archive、埋点或 fetch。关闭清空输入/回答，卸载丢弃内存；取消只撤销当前工作。显式打开再评估保留其旧有存储/配额错误提示；助手本身不涉及 storage quota。

## 网络与渲染

问答和资源推荐不联网。VideoArea 仍需用户两步操作才加载现有官方播放器；用户点击原站链接会去外站。官方播放器保留既有隐私提示、权限、referrer policy、teardown，外站自身行为不受本地零联网声明覆盖。

问题和讲解仅 React 文本渲染，无 dangerouslySetInnerHTML、eval、代码执行或学生脚本插入。资源 URL 来自原校验目录，不来自问题。无新 CSP、iframe sandbox 或 CS sandbox 权限。

取消/超时不显示 provider 原始异常；避免把潜在敏感错误拼到 UI。测试报告只含合成问题与模拟数据，不读取真实 `.env`。
