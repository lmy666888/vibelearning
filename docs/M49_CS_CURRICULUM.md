# M4.9 CS curriculum

八门原有确定性模型接入共享 CourseDefinition / UnifiedJourney：reverse-linked-list、binary-tree-traversal、min-heap、quick-sort、heap-sort、binary-search、bst、hash-table。所有参考引擎保持原实现。课程 URL 使用 `lab=cs&course=<id>`；旧路由、Python 编辑器、浏览器练习和禁用的正式 Judge 保留。

## 课程事实与判定

|模型|预测|练习|探索|
|---|---|---|---|
|链表反转|最终首值|最终末值|实际轨迹下一步|
|二叉树遍历|指定顺序首值|末值|调用栈／访问轨迹|
|最小堆|建堆根|最后单元父索引|原下沉步骤|
|快速排序|末元素基准|首次分区基准索引|分区、递归、内存模型|
|堆排序|最大堆根|排序首值|原最大堆／提取步骤|
|二分查找|首次中点索引|真实查找结果|边界缩小|
|BST|插入根|目标存在性|节点与搜索路径|
|哈希表|规范化取模初始槽|实际碰撞步骤数|17槽线性探测|

空输入采用显式数量题，不虚构根节点；快速排序零／单元素改问输入数量与实际零次分区，空堆排序问输出数量；缺失搜索结果为−1。数字孪生的缓存与地址是教学模型，不是遥测。新增形成性证据不会写入原五主题正式重评契约，不会执行用户代码，不会启用 Judge。

## 目录与所有权

`learning/courses/catalog.ts` 为课程声明；`platform/labMetadata.ts` / `subjects.ts` 将实际可用声明投影到已有领域目录，保留历史 topic/lesson ID。原 Math 三课仍委托原 Journey。新 CS 课程调用同一个共享七阶段控制器，模型保持挂载、后台暂停、按课程保存进度。重置仅删除当前课程形成性记录，不删除代码草稿、其他课进度或模型设置。

主要证据：`learning/courses/CSSnapshot.tsx`、`cs/components/CSWorkspace.tsx`、`computerTwin/ComputerTwin.tsx`、`e2e/m49-cs.spec.ts`。最终浏览器结果见 M49_TEST_RESULTS，未运行结果不作为通过。

## 新增系统课程

在八门原算法之外，现已实现11门独立有限模型课程，总CS课程19门。Computer architecture：computer-hardware；Operating systems：system-call、virtual-memory、process-threads、boot-sequence；Language runtimes：cpp-call、cpp-allocation、java-method、java-allocation、garbage-collection；Systems integration：cpu-gpu-transfer。所有课程通过同一个CourseWorkspace／UnifiedJourney接线，模型、时间线与问题见M49_OS_AND_MEMORY_MODELS。它们不是系统级运行时或代码执行服务。Gate F八门原算法三浏览器24 passed；Gate H/I11门课程及分支三浏览器36 passed；最终全量结果另列，不叠加重复计数。
