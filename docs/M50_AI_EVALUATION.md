# AI评估：离线／Mock与真实请求分开

日期2026-11-05。`teaching/evaluation.test.ts` 提供四Lab可复现自动评估案例，分别核对对称谱、负电荷、内核缓冲区、attention。每例检查当前快照、有限参考事实、中英路径、注入越界拒绝、资源ID、拒绝额外mastery字段和分层提示。它不使用模型自评分。

后端M50数值参考测试另核对attention mask、Transformer复算不信任result、CNN、Bayes/KKT/谱、稳定logits、embedding、evaluation。既有开发Gemini MockTransport测试覆盖401/403/404/429/5xx、超时、工具／HTML／截断、token／费用超量、kill、并发、取消、过期、重放。Mock通过不证明真实模型质量。

## 本轮获批真实测试

用户明确批准最多10个合成请求及对应countTokens、并发1、8192输入／512输出、$0.02预留上限、一小时。独立loopback18096启动，沿session→preview→grant→explain调用。

第一次 math-eigensystem：preview成功，生成网关返回HTTP502、MODEL_UNAVAILABLE（适配器将Google404映射为此错误）。**无成功生成**。当前错误结构未记录countTokens／generateContent阶段，不能断言哪一个子请求返回404。停止后续调用，不自动换模型。持久账本calls=1、reservedMicroUsd=1024、active=false、killed=true；预留不是实际账单。仅停止本次自建服务，未停止用户原服务。

其余7个预备合成场景没有调用：Bayes、负电荷、VA、系统调用、attention、CNN、Transformer。真实中文负电荷准确性与四Lab真实教学评估均Not Executed。不能将离线正确性代作Gemini成功。

## 待人工评价

至少选四Lab各2例，中英各有代表，评分事实／数学、上下文、误解相关性、提示帮助度、语言、幻觉、无掌握断言和资源来源。记录reviewer、时间、依据、分歧与返工；未招募、未评分、未生成学习增益。恢复真实测试先核对受批模型和账户端点，若改模型／预算需新审批。
