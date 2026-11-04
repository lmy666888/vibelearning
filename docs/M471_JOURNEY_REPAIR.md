# M4.7.1 七阶段修复

## 复现与根因
基线浏览器390×844，原课程内部Stage4 SVG数=0、全页图像=1；Stage5数值输入/提示入口=0。图像在课程下方，应用初始设置后还需外部控件改变h。按照旧已知流程设h=.5、再.01并答对原选择题，可到Stage7。因此不声称状态机、物理服务或全部后四阶段损坏。

真正问题：实验与阶段脱节、目标条件难发现、练习形式有限、反馈固定文本且没有实际会话回顾。原观察/练习/预测约束本身有效，未删除门槛。

## 修复文件与行为
- `math/components/MathLab.tsx`：同一个原workspace与Math engine图像仅在Stage4/5内部挂载一次；自由模式仍使用原控件。数字a、h及拖动a点都驱动同一Zustand状态。topic切换进入浏览器历史，监听popstate。
- `math/visualization/CartesianGraph.tsx`：可拖动a点，保留平移/缩放/键盘控制与Point a等价入口；并非仅绘制静态图片。
- `learning/Journey.tsx`：可选渲染槽，不创建新七阶段状态机。沿用原prediction/observed/practice/check/completed字段；Stage4允许所选点合法的10⁻⁷≤|h|≤.5且可显示的h，Stage5仍按明确a=1条件记录。
- `math/practice.ts`、`NumericPractice.tsx`：有限小数或数字分数，80字符、绝对值≤1e6、容差1e−6；无eval、无一般符号等价声明。提示、解析步骤、错误与重试、概念/难度/原创来源/人工审核待完成。
- `learning/activityRecords.ts`、`SessionReview.tsx`：只记录用户实际提交的预测、有效观察、数值练习和纠正；不按鼠标移动造学习证据；没有详细历史时明确缺失。
- `learningContext/ContextTutor.tsx`：Stage2/6的同一上下文助教。local确定性解释与显式HTTP Mock、显式独立开发Gemini分开标注。数值来自原引擎；先前快照回答有陈旧提示。
- `journey.css`/`math.css`：将20px样式限制在radio/checkbox，修复阶段内深色图像与浅色课程的对比，保持数值控件和窄屏宽度。

## 验收
GateB最初三浏览器30/30通过，包括三门原Math课。扩展后新增专项33/33通过，含中英完整七阶段、错误后纠正、h=0不计证据、刷新、back/forward、390px、AI禁用、实际本地Mock及旧快照提示。最终全量见TEST_RESULTS，不把标题渲染当成学习完成。

## 保留的权限与局限
原5课程及旧错因/再评估ID、epoch/ticket与来源约束保留。数值题本地练习可以满足普通课程check，但不生成旧错因诊断或授予再评估资格。兼容历史完成记录仍显示，缺失细节不补造。记录仅当前浏览器且可受本机用户篡改，不是可信考试成绩。

最后复查同时修复：过小而被数值引擎保留为undefined的差商不能生成观察证据；同步文本跟随a/h/真实斜率变化；错误纠正按事件顺序，不能用同毫秒之前的正确答案算后来纠正。
