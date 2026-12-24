# VibeLearning

**一个先预测、再动手、马上得到反馈的交互学习网站。每个读数都由经过测试的模型实时计算，不是预制动画。**

[English](README.md)

![RC 充电：开关闭合，电流流动，示波器画出电压曲线](docs/screenshots/m6/m67-circuit.gif)

> **静态演示版**：免费的纯前端版本已经可以部署，但还没有上线，地址之后写在这里。演示版只保存本地数据；完整版（登录、同步、服务器端学习闭环）可以用 `docker compose up` 在本地运行。构建和部署方法见[静态版部署](docs/m7/04_STATIC_DEPLOY.md)。

## 运行

只需要带 Compose 的 Docker，不需要账号或密钥。

```bash
docker compose up --build
```

首次启动要下载并构建，本机约两分钟，网速慢会更久；之后只需几秒。

打开 **http://localhost:8080**（请用 `localhost`，用 `127.0.0.1` 会登录失败）。换端口：`VIBELEARNING_PORT=9000 docker compose up --build`。右上角可以切换中文。

可以先试三件事：

1. **学习**：交互学习 → 栈与堆。先预测，再逐步运行程序。
2. **实验**：实验 → 直流与 RC 电路 → RC 充电。闭合开关，从示波器读出时间常数。
3. **复习**：账号 → 用 Google 登录。本地会打开一个模拟登录页，不会联系 Google。答一道课程题，等约 15 秒，再打开“复习”。

`Ctrl+C` 停止；`docker compose down` 删除容器但保留数据，加 `-v` 会连本地数据库一起删除。

## 需要知道的限制

- 尚未部署到公网，见[部署准备](docs/m6/08_DEPLOYMENT_PREP.md)。
- 实时 AI 和正式判题都已关闭。
- 掌握度是模型估计，只用来安排练习，不是成绩；学习效果没有用真实学生验证过，课程内容也还没有经过专家审核。

架构、测试和性能数字见[英文 README](README.md)，设计文档（中文）在 [docs/m6](docs/m6)。
