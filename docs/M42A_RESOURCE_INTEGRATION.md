# M4.2A — Resource Integration

日期：2026-11-02。

助手调用现有 `createCuratedPlatformProvider()`，其下仍是 `CuratedResourceProvider`。传入当前 topic、唯一匹配 concept、语言；不假设学习者已有 misconception，misconceptionIds 为空。原排序、canonical provider/ID 校验、来源元数据、语言降级保留；最多展示4项。

资源沿用6条现有目录：ka-shifts、cn-transformations、3b1b-derivative、3b1b-integration、ka-electric-field、neetcode-reverse。没有新增或猜测视频 ID。中文问题在无中文资源时明确提示跨语言；元数据核验不等于教学全文人审或当前播放可用，原 humanReview=pending 没有改成 reviewed。

VideoArea 原组件负责：展开→隐私说明→明确点击官方播放器；原站 fallback；收起/unmount/切换语言 teardown。没有复制 embed 实现，没有 CSP 或 iframe 属性变化。

失败时保留文字讲解，显示资源加载失败；无合适资源时显示真实空态；unsupported/clarification 不调用资源推荐，不返回虚构视频。

自动化 journey A 使用受控 MOCK HTML 验证加载/卸载生命周期，不能当作真实视频播放证据。独立原 M4.0.1 opt-in 测试要求官方实际媒体时间持续前进、decoded frames 与单次 iframe navigation。执行结果见 ACCEPTANCE，二者区分记录。

未来搜索候选必须保持 unverified/not-approved、独立来源校验、人审和成本/隐私审批，不能由发现 Provider 自行授权 embed。
