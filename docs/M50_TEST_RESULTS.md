# M5.0实际验证记录

开发日期2026-11-05（America/New_York）。最后全量浏览器结束：2026-11-06 04:58:53 UTC。基线8886cd4，测试为冻结本地worktree；不是隔离commit测试。59个source/test/shared文件的SHA256在回归前后相同，见 `M50_VERIFICATION_RESULTS.json`。

| 检查 | 命令／范围 | Passed | Failed | Skipped |
|---|---|---:|---:|---:|
| TypeScript | frontend/node_modules/.bin/tsc --noEmit -p frontend/tsconfig.json | 1命令 | 0 | 0 |
| Vitest | frontend: ./node_modules/.bin/vitest run | 1264（88文件） | 0 | 0 |
| Pytest | 安全副本backend: python -B -m pytest -q -rs -p no:cacheprovider | 1071 | 0 | 27 |
| Chromium | 全套Playwright，真实本地HTTP Mock启用 | 245 | 0 | 3 |
| Firefox | 同一冻结源码 | 234 | 0 | 14 |
| WebKit | 同一冻结源码 | 234 | 0 | 14 |
| Browser合计 | 744案例 | 713 | 0 | 31 |
| Science references | python -B scripts/validate_science.py --output /tmp/m50-science.json | 704 | 0 | 0 |
| Production build | frontend: npm run build | 1命令 | 0 | 0 |
| 静态release／Judge cloud检查、diff／秘密模式／保留文件核对 | 本地、无运行时激活 | 通过 | 0 | — |

安全副本排除.env、依赖目录与缓存，复用现有Python3.13虚拟环境；app/tests/shared字节与冻结源一致。补齐静态deploy/aws-judge-m23b用于离线测试；GIT_DIR/GIT_WORK_TREE只供.gitignore只读断言指向原仓库。PATH显式包含已有Homebrew PostgreSQL CLI，临时测试DB只使用临时目录与Unix socket，不连接现有DB。没有安装依赖。

Playwright命令：`LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18089 M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m50-safe/backend M42B1A_PYTHON=<原有backend虚拟环境>/bin/python ./node_modules/.bin/playwright test`。744个case在2workers下运行约9.7分钟。Mock服务是真实FastAPI HTTP边界，外部生成不是Mock成功的同义词。

## 跳过／未执行

- Pytest27：24个真实Judge/worker场景没有隔离运行时与单独授权；3个Redis原子集成没有专用Redis服务（本机CLI未发现）。不启用生产Judge或安装Redis。
- Browser31：6个真实Judge、3个外部持续播放，以及22个原先仅Chromium执行的browser-Python/旅程场景。Firefox/WebKit的Python练习隔离兼容性不由本轮跳过项认证；新增Math/ML和Twin专项均跨3浏览器执行。
- Gemini：获批后首次真实网关请求失败502/MODEL_UNAVAILABLE，0个成功生成，其余7预备案例未执行。预算calls=1、reserved=$0.001024，已kill/停服；实际费用未知。
- 人工学科／语言／屏幕阅读器、真实手机、学习者实验、公开部署和GitHub CI均未执行。

## 新增验证与原权威

新增40个Vitest案例包括课程映射3、ML数值／边界18、Math解析8、参考题／教学／资源5、Twin2、四Lab离线rubric4。新后端21案例覆盖8ML profile、旧namespace保留、4Math profile、teaching owner/compat和7组Python独立参考。54个新增跨浏览器案例：curriculum3、Math12、ML27、teaching/Twin12。原科学／算法测试及容差未改。

数学以有限差分、谱残差／trace／det、计数Bayes和KKT可行性核验；ML用独立标量softmax/attention、FFN/LN、CNN patch、固定token/embedding/Brier等参考。模型自评分和学习增益不在这些计数内。

## 中间检查的失败与处理（不计入最终通过总数）

- 初版ML默认值与新边界不一致：embedding unused向量及CNN输入上界，修复默认／边界一致性。
- 新浏览器helper曾把故意错误答案也当correct；改为明确负例检查，未放宽产品评分。
- hover说明曾移动点击目标，标签开关原checkbox不稳定；固定说明区并提供键盘切换按钮。GPU遮挡和CPU预设裁切经实际截图修正；Bayes无关点图改为概率条。
- 本地化后英文tokenization用例错误引用中文accessible name，修正测试语言后27 ML专项通过。
- 第一隔离Pytest因未复制静态部署文件／无Git只读元数据出现19失败；修复隔离环境，没有改业务或断言。第一PATH遗漏已安装PG导致55跳过，补齐后最终为27真实阻断跳过。
- 最终冻结全量之后未改source/test/shared。中间与最终次数不相加；工作树验证不冒充隔离commit验证。

构建仍提示>500kB块（Monaco等），保留真实告警；未调高阈值隐藏。最终分块大小、内存原始采样、科学误差界、源hash和保护检查收录Verification JSON。没有真实CI、部署或公开性能承诺。

源码本地提交：`ef46f8dbfefae497bbc99c95fe4dc7009cea635e`，提交前暂存的59文件逐字节匹配冻结测试hash。提交后在专用5181／18097入口完成四Lab中文问题的实际HTTP Mock preview→grant→answer smoke，4项通过、外部请求0；不混入713浏览器suite。默认start_local_mvp只启用确定性模式，首次额外smoke的Mock-session 503属预期禁用；切换本轮自建服务至独立mock_dev后验证通过。后续清理只涉及本轮自建服务，原用户服务保留。文档提交于2026-11-06。
