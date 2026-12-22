# M4.7.1 跨Lab概念联系

## 同一目录上的增量
五个新增topic（三个Math、两个ML）使用既有LearningCatalog、objectives、concepts和activities；17个上下文活动使用同一shared policy。旧课程、资源ID和再评估关系保持原所有者。没有把知识关系自动变成先修强制条件或知识掌握评分。

`learningContext/ConceptLinks.tsx`声明7条双向教学联系：
1. Math多变量梯度↔ML梯度下降。
2. Math向量矩阵↔ML神经层。
3. Math概率↔ML分类与未校准置信度。
4. CS Twin逻辑内存/数组↔ML张量存储（明确类比）。
5. CS链表↔学习数据管线（概念联系，未实现管线模拟）。
6. 简谐恢复力↔势能导数/Math曲面。
7. 原Math导数↔ML梯度更新。

链接只用登记ActivityId推导Lab和本地URL，禁止模型生成目的链接。CS Twin加activity=computer-twin；简谐入口通过module=harmonic-motion打开原模块。正常链接保留各自兼容本地状态，返回可恢复；没有承诺原未持久化模块的所有瞬时视角均保存。

## 权限与局限
关系是教学推荐，不等价证明，不声明完成另一门课。Math矩阵只二维，ML网络只2→2→1；CS逻辑内存非实际硬件遥测。未复制课程。没有自动个性化路径、全图搜索或自动跨科评分。

## 架构
```mermaid
flowchart LR
  Nav[四Lab导航与同一SubjectRegistry] --> Math[Math既有课与扩展]
  Nav --> ML[ML两个活动]
  Nav --> CS[CS与Digital Twin]
  Nav --> Physics[Physics原引擎]
  Math & ML --> Core[共享解析曲面与优化core]
  Math & ML & CS & Physics --> Context[有界LearningContext]
  Context --> Local[确定性本地讲解]
  Context --> Mock[显式HTTP Mock]
  Context --> Dev[单独审批的loopback Gemini入口]
  Dev --> Gate[CSRF/单次grant/持久预算/kill]
  Gate -. 首个countTokens为404，生成阻塞 .-> Google[Google Gemini]
  Context --> Loop[共享LearningLoop与视频目录]
  Context --> Links[登记概念联系]
  Loop --> Records[有界本地过程与参与回顾]
```
