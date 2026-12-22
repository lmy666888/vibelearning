# M4.1.1 开发记录

日期：2026-11-02（America/New_York）。

目标：增量搭建共享Lab/学习/仿真/评估/资源/Tutor/存储契约，保持模块化单体和原用户体验。

前置：当前工作树先实际复跑612 Vitest、typecheck、18三浏览器M41场景全部通过，再实施。本轮不是跳过M41，也不只读旧报告判断完成。

实施：三个既有Lab registry驱动菜单与lazy组件；旧深链/Legacy分支保留。共享类型引用旧ID/decoder；Math薄真实模型adapter、M41 assessment/resource薄adapter、仅测试用本地模拟Tutor及协作取消/超时；领域storage ownership与只读inspection。发现CS/Physics未知记录可能被默认autosave覆盖，补窄写保护；CS恢复失败通过writeBlocked保留旧提示与数据。不改计算/执行引擎和原存储格式。

文件：6个原文件、14新代码/测试/语言文件、6文档；清单见M411_PLATFORM_FOUNDATION_ACCEPTANCE。

验证：664 Vitest、typecheck/build通过；完整三浏览器308通过/31跳过；后端748通过/27跳过/1排除；科学6实验704样本通过；offline AI336案例和48mock contracts、252未授权尝试0执行（312待语义分类）。真实视频/Python及安全保留最终结果见验收报告，跳过不冒充通过。

失败修正：保留空字符串missing语义；修正新E2E本地化定位；增加恢复阻写状态以保留旧CS不兼容提示。原测试断言不变，不隐藏305通过/3失败的首轮回归记录。

限制：闭集本地插件接口，无远程加载/市场；只有Math示例adapter；Tutor模拟及未来发现/AI rubric类型不是学生新能力；没有全局存储、账户/同步/考试可信度。旧通用恢复文案及手工单key恢复限制明确保留。

Git HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，无任何提交/推送/合并/重写或部署。未安装、读取env/凭据、放宽CSP/权限/官方Judge边界。停止在M4.1.1，不开始M4.2或新Lab。

封存：真实视频1通过，媒体0.372089→5.394120秒（+5.022031）、帧16→166；真实Pyodide/本地比较13通过。478原文件中472未变，仅6个预期文件变化，新增20文件，常见敏感模式未命中；只清理自有测试服务。
