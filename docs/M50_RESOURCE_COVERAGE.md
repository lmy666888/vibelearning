# 学习资源覆盖与出处

原12个视频记录／官方embedding规则不改；新增10个**阅读资料**，由同一CuratedResourceProvider的recommendReadings提供有限匹配。阅读不是视频，不传VideoArea、不声称播放核验。点击链接才访问外部站点，无外部搜索。

`shared/pro-readings.json`固定ID、canonical HTTPS URL、同语言活动绑定、2026-11-05一手页面元数据核验。人工教学适配审核pending，无院校背书。CN请求默认不推荐英文，只有当前活动／语言／检查目标范围内的显式cross-language选择才包含英文；不自动翻译。

所有新增8ML模块有至少1个已注册阅读匹配，不能声称有8个新视频或中文覆盖。新增Math的Bayes暂无同语言阅读绑定；其他学科仍有空白，会明确显示空状态。RAG三本地摘要是自主编写概述并链接真实来源，自动检查不等于human-reviewed corpus。

来源清单如下（链接为一次公开元数据核验；后续可变动，不保证可用性或教学效果）：
- [Words and Tokens — Jurafsky & Martin](https://web.stanford.edu/~jurafsky/slp3/2.pdf) · `pro-tokens` · ml-tokenization, ml-embeddings, ml-inference
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762) · `pro-attention` · ml-attention, ml-transformers, ml-embeddings, ml-inference
- [Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401) · `pro-rag` · ml-rag
- [Stanford CS231n: Convolutional Networks](https://cs231n.github.io/convolutional-networks/) · `pro-cnn` · ml-cnn
- [scikit-learn: Probability calibration](https://scikit-learn.org/stable/modules/calibration.html) · `pro-calibration` · ml-evaluation, math-probability
- [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/) · `pro-linear` · math-eigensystem, math-vectors, ml-embeddings
- [Boyd & Vandenberghe: Convex Optimization](https://web.stanford.edu/~boyd/cvxbook/) · `pro-convex` · math-curvature, math-constrained-optimization, math-surfaces, ml-gradient-descent
- [OpenStax: Defining the Derivative](https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative) · `pro-derivative` · math-derivatives, math-curvature
- [OpenStax: Electric Field](https://openstax.org/books/university-physics-volume-2/pages/5-4-electric-field) · `pro-field` · uniform-electric-field, multi-zone-em
- [Linux: Page Tables](https://docs.kernel.org/mm/page_tables.html) · `pro-pages` · virtual-memory, computer-hardware, system-call
