# M5.1 实测性能与生命周期

## 受控组件对照

在项目外临时目录复制当前公开源码，仅将Surface3D替换为1110cb0版本作为对照，复用相同依赖；未修改Git历史或安装依赖。相同Chromium、同一当前外围UI、相同5次Surface x更新。不是完整M5.0产品A/B，也不是生产基准。

|指标|旧Surface组件|新组件|
|---|---:|---:|
|五次更新canvas added|5|0|
|五次更新canvas removed|5|0|
|开发首次可用ms|1432.3|1256.6|
|五次操作总ms（含人为等待/自动化）|1453.5|1372.7|

可支持的结论是参数变化不再重建renderer/context；上述时间含60ms等待、模块冷/热缓存及调度，不能宣传百分比提速。

## 页面与会话

当前实现12次数学课内切换保留同一document=True；导航耗时中位数40.2ms，最大371.0ms。终点为非canvas向量课，canvas数0。GC后JS used heap从10750412到21468456字节，DOM nodes=924，documents=1。包含首次加载新模块的缓存增长，既不证明泄漏，也不证明长会话安全；需更长平台内存分析。

物理/逻辑保留已加载renderer而非反复创建，代价是在同一课例访问两视图后保留最多两份场景资源；隐藏组件按原可见性/on-demand策略停止绘制，卸载时dispose。

## 真实生产build前后

- 主index JS：357.19→322.04kB；gzip101.59→98.67kB。chunk归属变化，不能只按此声称总包变小。
- 新instruction chunk73.31kB/gzip20.00kB；共享3D chunk从OrbitControls562.65/gzip138.95变为Scene573.16/gzip143.59kB。
- Monaco仍2718.70kB/gzip699.37；i18n仍429.40/gzip140.67kB。两者没有被本轮抹去。原lazy import与本地资产加载继续保留。
- Vite报告构建392→412ms，仅单次开发机结果。TypeScript/build均通过，>500kB警告仍存在，未调阈值。

基线与最终日志见TEST_RESULTS；JSON原始结果保存于M51_VERIFICATION_RESULTS.json。未做真实设备GPU memory、小时级浏览器会话或公网加载测量。
