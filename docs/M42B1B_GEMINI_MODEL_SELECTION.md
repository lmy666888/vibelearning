# Gemini 模型选择（研究建议，未授权）

核验日期：2026-11-02；只浏览公开官方文档。给定 ai.google.dev 文档目前重定向到 aistudio.google.com/docs；没有调用模型 API。公开目录不证明本账户可生成、免费或有配额。

## 候选比较

|项目|gemini-3.5-flash-lite 主候选|gemini-3.1-flash-lite 可选备用|gemini-2.5-flash-lite 现有禁用白名单|
|---|---|---|---|
|公开定位|低延迟、低成本、翻译/轻量任务|低延迟、轻量任务/翻译|2.5系列较轻量|
|状态|稳定模型；最新更新2026-07|稳定模型；更新2026-05|未弃用，但既往使用者访问限制|
|文本及结构输出|文档支持|文档支持|文档支持|
|中文/英文教学|需双语评测，尚无本项目实测|同左|同左|
|数学/物理/CS 推理|不把通用模型定位当教学正确性；36题人工评测待批|同左|同左|
|响应延迟|仅厂商定位；p50/p95未测|同左|同左|
|标准文本输入/输出 USD每百万token|0.30 / 2.50|0.25 / 1.50|0.10 / 0.40|
|免费、配额和账户供给|价格页列免费；本项目未核实；RPM/TPM/RPD需账户检查|同左|还须核实既往访问资格|
|数据处理|由服务计费/地域与条款决定，不由模型名决定|同左|同左|

理由：选择当前稳定、官方新项目建议的轻量3.5作为受限教学实验起点；3.1仅为经另次同意的成本较低备用，不承诺质量更好。2.5不是本次首选；官方明确它未弃用，不能误写为已关闭。未选择 Preview 或自动别名。模型响应版本如与批准版本/预期不符，停止核验，不自动接受路由变化。

两个候选均未激活；运行时仍锁定旧白名单且关闭。未来需合约迁移、安全审查、明确模型审批、账户配额/条款确认后才可能测试。不存在自动 fallback 或通过3.5环境变量绕过模型 Literal 的方案。

## 官方来源

- [模型目录及2.5访问限制](https://aistudio.google.com/docs/models)
- [3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)
- [3.1 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite)
- [2.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-2.5-flash-lite)
- [价格](https://aistudio.google.com/docs/pricing)；[限流](https://aistudio.google.com/docs/rate-limits)；[弃用](https://aistudio.google.com/docs/deprecations)

上列均核验于2026-11-02。结构输出独立指南 `/docs/structured-output`、`/docs/structured-outputs` 本次浏览工具不可达；模型页支持声明及 REST 参考可达，但精确 JSON Schema 子集、thinking token 控制与 tokenizer 保守上界仍需 Live 实施前离线核实。没有实测中文能力、教学质量、延迟或评分。价格参考和限制见成本文档，法律结论见隐私文档。
