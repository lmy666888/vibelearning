# 平台架构蓝图 — M4.1.1

日期：2026-11-02，America/New_York。模块化单体、静态受审源码注册，无微服务/远程插件运行时。

## 前置审计

先读当前M41实现、题库/反馈/存储及验收材料，再在未修改业务代码前实际执行：612 Vitest通过、typecheck通过、M41 18项三浏览器通过（/tmp/m411-prerequisite-unit.log、types.log、browser.log）。确认真错题来源、两题/误解、错→重试→迁移、冲突、语言/刷新恢复、原数据保留均有当前测试证据。M41已经满足本地验收，才继续本轮；未将旧报告直接冒充当前测试。

## 已实现真实结构

```mermaid
flowchart TD
 App[App + 原 RuntimeBoundary] --> Nav[SubjectNavigation]
 Nav --> Labs[静态 Lab registry / capabilities]
 App --> Host[稳定 identity 的 lazy LabWorkspace]
 Labs --> Host
 Host --> Math[原 MathLab]
 Host --> Physics[原 ExperimentPlatform]
 Host --> CS[原 CSWorkspace]
 App -->|保留 context=v1 兼容分支| Legacy[原 LegacyApp]
 Math --> Model[原白名单 Math core / SVG]
 Physics --> Engines[原六个 Physics 引擎]
 CS --> Algorithms[原算法轨迹 / 编辑器 / 浏览器练习]
 Math & Physics & CS --> Journey[原 LearningJourney / Intelligence / M41]
 Labs -. 按需获取 .-> Sim[薄 Math SimulationAdapter]
 Sim --> Model
 Labs -. 按需获取 .-> Assess[本地 AssessmentProvider]
 Assess --> Journey
 Resource[ResourceProvider adapter] --> Curated[原 CuratedResourceProvider / 同一目录]
 Tutor[独立 simulated Tutor contract] --> Local[仅本地校验和模拟文本，无工具执行器]
 Ownership[Storage ownership + readonly inspection] -. 既有 decoder .-> Stores[各领域原有独立 stores]
```

## 原有到当前映射

|领域|本轮结果|保留的权威来源|
|---|---|---|
|导航/工作区|App的三种普通工作区通过平台registry懒加载；菜单从相同registry读取|原URL语义、标题、顺序、layout、language store|
|Lab|physics/cs/math三个implemented入口；未来ID只有类型保留|没有未完成Lab/占位路由|
|主题/概念|接口复用与知识索引投影|knowledge.ts及其M3 Math curriculum投影|
|活动|5个现有guided lesson索引投影|原lesson ID/源码；不是新课程表|
|证据/进度/再评估|类型别名与原decoder导出|原evidence v1 / progress v2 / reassessment v1|
|仿真|一个真实Math inspection薄适配器|原validateFunction/valueAt/derivativeAt；旧UI仍用原computeMath|
|评估|可调用的local assessment薄适配器|原固定题/M41 store/feedback，不复制评分或尝试存储|
|资源|固定本地provider的标准化视图|原目录、推荐顺序、canonical和embed校验|
|Tutor|新模拟契约只用于开发/契约测试|现有学生Tutor/FastAPI请求仍按原接口，不替换|
|存储|只读共享inspection/ownership，无统一写入总库|各领域仍拥有读写/重置；两个旧写入口新增防覆盖保护|

## 依赖边界

contracts.ts主要为type-only导入；Lab registry只加载元数据，workspace import是固定编译源码路径，React.lazy身份在模块级固定，语言/父组件重渲染不会新建lazy组件。可选adapter只有显式调用loader才导入；未调用的扩展代码可被构建tree-shake，不预加载所有未来模块。

平台通过legacy adapters向领域源码依赖，未移动/重写Math/Physics/CS engines。原工作区组件不必实现新接口才能继续运行。Storage domain writer不导入平台总控或Tutor；领域owner仍是数据权威。

Topic references表示已索引的学习主题（Math3、Physics1、CS1），不声称等于所有六个Physics实验或全部CS算法/题型的完整课程映射。现有实验/算法registry保留全部内容。

## 性能及限制

当前main bundle786.36kB/gzip254.82kB，对比本轮开始M41的777.47/252.18kB，约+8.89/+2.64kB；Math/Physics/CS仍独立lazy chunks。无新增全局轮询、发现API、远程JS。>500kB提示仍存在，未做无关打包重构。

CS写保护仅解析/验证bounded setup，不每次自动保存时生成trace；Physics保护增加一次原记录校验。没有性能SLA/低端设备内存基准，现有浏览器动画与科学回归只能说明测试域内兼容。

不是完整通用插件市场：仍是闭集TS IDs和受审本地源码接入；Physics/CS尚无新generic simulation adapter，不能虚称全部引擎已迁移。新Tutor不向学生提供新AI能力。扩展需要按指南显式改源码/测试/批准安全边界。

兼容说明：LegacyApp的原Header已有15秒health检查，本轮保留，没有扩散为平台公共层轮询。
