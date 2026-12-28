# 参考成品 · 潮汐巡灯员

环境：Node 22.x（.nvmrc）、npm、Phaser 3.90.0、Vite 6.3.5、Playwright 1.51.1。所有依赖锁定、无额外账号，现代 Chromium/浏览器。

从干净目录运行：

    nvm use 22
    npm ci
    npm run dev

打开终端打印的本地地址。方向键四向移动、空格等一拍，Z 撤销、R 重开；手机点击屏幕按钮。两灯点亮再回港。UI 同时显示当拍与下一拍，三关均走同一状态机。胜利后点击下一航段（Enter 可在非按钮焦点时激活；聚焦按钮时原生 Enter/Space）。最后显示每关步数与合计，可重新开始。

测试/构建：

    npm test
    python3 tests/verify.py
    node tests/replay.mjs
    npm run build
    npm run preview

另行执行自动浏览器测试（首次需 Chromium 安装）：

    npx playwright install chromium
    npm run test:e2e

已有 Chromium 时，设置 CHROME_BIN 为本机浏览器实际可执行文件可避免下载；脚本自动启动并关闭独立 loopback 预览，默认把证据写入 ../evidence，可用 EVIDENCE_DIR 改路径。测试明确检查两种视口、实际键盘和触屏操作、关键状态与外网请求，不评估真实 iPhone Safari。

离线预览已附的 dist：进入本工程目录，`python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`，打开 http://127.0.0.1:8080/。静态服务无需 npm 安装，无互联网请求；直接 file:// 不保证 ES module 支持。源码重建需要 npm 的锁文件依赖缓存或联网。

结构：src/levels.mjs 地图；rules.mjs 纯转移、可撤销航程和确定性 BFS；main.js 为 Phaser Scene/DOM 交互，style.css 布局；public/assets 为原创建材及 Phaser 许可证。每一拍以状态快照驱动地图、HUD 和测试；没有随机或在线服务，也未加入音乐/音效素材。
