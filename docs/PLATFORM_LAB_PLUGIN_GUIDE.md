# 添加本地 Lab 的指南（不是远程插件系统）

本轮只注册Physics、CS、Math。Computer Systems/AI/Language/Humanities属于type-only预留，不代表已开发，不显示在导航，也不启动IELTS/M4.2。

## 当前可执行接入方式

1. 先在领域自己的目录实现并审查课程/模型/UI。复用知识/lesson/concept ID；需要新身份时显式更新其权威类型/目录与验证，不复用旧ID改变含义。
2. 扩展LabId及registry的闭集校验，添加一个受审LabDefinition：本地化title/description、真实topic references、最小capabilities、implemented/disabled和字面量本地dynamic import。不能从服务端JSON或用户输入加载JavaScript。
3. 常规工作区必须导出React function/class component，loader返回{default:Component}。导航自动来自availableLabs，不编辑其他Lab engines；未完成功能保持disabled且无学生入口。
4. 若需仿真，薄适配器实现必须方法，按真实支持情况声明可选方法；在明确的loader分支接入受审模块，不强迫旧算法服从时间步。当前Math示例见adapters/mathSimulation.ts，旧UI不必重写。
5. 若需评估，参考adapters/localAssessment.ts：检索原题、领域确定性correctness、原store记录和证据关联分开。不要把LLM文字当Math答案或可信判题，也不把浏览器练习升级为官方Submit。
6. 资源继续通过现有curated目录/规范URL；未来网络发现仅有类型，必须先单独批准来源、费用、隐私和安全，不得借Lab capability静默开启。
7. 拥有自己的versioned bounded storage，默认不写原未知版本。复用read-only inspection；迁移只由owner明确实现并测试，禁止统一大对象或自动清所有localStorage。
8. 写contract tests：IDs/refs/unsupported caps、loader失败、真实模型快照/警告/重置、未知存储/配额、语言/导航/深链/数据保留、权限拒绝。再跑现有三浏览器与科学回归，报告实际skip。

## 边界

本指南不是新增Lab批准，也没有远程市场、自动发现、外部代码/沙箱授权或云部署。capability元数据说明可用功能，不是运行权限；官方Judge由真实后端readiness/isolation/result_unverified控制。AI响应没有执行器，不能授予新权限。

新UI可独立实现并通过registry挂载，不应修改无关Math/Physics/CS引擎。增加新身份仍需更改共享闭集类型和引用校验，这是有意的人工review入口，不承诺“零代码插件接入”。
