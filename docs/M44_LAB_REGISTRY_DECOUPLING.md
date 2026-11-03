# M4.4 Lab Registry Decoupling

2026-11-02。真实分层改动，非目录大搬迁。

## 前后依赖

```mermaid
flowchart LR
  subgraph Before
    T[Tutor lookup / subject projection] --> L[labs.ts metadata + lazy bindings]
    L -->|lazy| U[three Lab UI]
    U --> A[Assistant / LearningLoop]
    A --> T
  end
  subgraph After
    M[labMetadata.ts single pure source] --> C[knowledge + curriculum + pure lesson IDs]
    P[Tutor lookup / subject projection / navigation] --> M
    W[webWorkspaces.ts allowlisted bindings] --> M
    W -->|lazy| UI[Math / Physics / CS]
    UI --> P
    F[labs.ts compatibility facade] --> W
  end
```

`labContracts.ts` 持有 LabId / Capability / LabMetadata / 原错误类；`labMetadata.ts` 是唯一手写metadata登记，topic IDs仍从knowledge派生。`webWorkspaces.ts` 只按三ID绑定固定的仓库内lazy imports，并从metadata映射生成Web definitions，不是第二份手写目录。旧 labs.ts 仅兼容重导出；requireCapability在兼容层仍返回带loader的Web definition，纯查询消费者改用metadata层。

为了使metadata传递依赖也无Zustand，将既有LESSONS常量/type原样移到 learning/contracts.ts，progress.ts 保留兼容导出和所有写入逻辑；knowledge只读纯常量。没有改ID、存储version/key、迁移/epoch、评分或课程状态。

## 依赖分析证据

同一保守相对 from/import() 扫描，排除test，区分type-only：基线152模块、410静态边、128type边、14lazy边；静态环0，计lazy后1个13模块强连通组。本轮最终初测163模块、439静态、140type、15lazy；静态环0、计lazy环0。不是完整AST/运行时形式证明；当前固定TypeScript7包没有JS compiler API，本轮未安装替代分析器。

`labMetadata.test.ts` 用import traps阻止React、Zustand和三个UI模块，实际JSON round trip / 查询 / capability检查通过；若纯元数据再间接拉入渲染器会直接失败。原workspace集成测试仅将Mock目标改到新的Web binding边界，原状态保留/加载一次/错误边界断言未削弱。

## 浏览器与产物

新增冷Math路由、中文、Back/Forward、跨Lab和未知Lab回退；原所有直达与switch测试保留。独立生产preview冷加载分别打开Math/Physics/CS：只加载所选workspace chunk，无其他两个workspace chunk、无Monaco。助教依旧随选中Lab挂载后加载，而不是首次点击才下载；这是保留行为，不声称已实现按点击延迟。

生产chunk重新分组，不能只看index文件判定首载增加。详细请求和压缩口径见 [测试结果](M44_TEST_RESULTS.md)。外部输入依旧不能指定模块路径；无远程module加载器、service locator、统一engine或新依赖。
