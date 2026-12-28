# 起始工程（未实现）

本工程能启动一个 Phaser 3 场景，并绘制第一关图。它不是参考答案：游戏规则、潮桥、信标、关卡推进、撤销、统计等按题面自行实现。src/levels.mjs 为三关固定图，src/rules.mjs 给出状态接口与待实现函数，src/main.js 给出初始视觉和单事件输入映射；public/assets/chart-key.svg 为原创建材教学图。

环境 Node 22、Phaser 3.90.0、Vite 6.3.5、Playwright 1.51.1。进入此目录：

    nvm use 22
    npm ci
    npm run dev
    npm test
    npm run build
    npm run preview

浏览器冒烟仅检验起始场景和 TODO，不评判游戏功能：

    npx playwright install chromium
    npm run test:e2e

可用 CHROME_BIN 指定已安装的 Chromium。首次安装依赖需联机或预设缓存，运行只需要本地静态资源。已附 dist 可用 Python 本地静态服务预览。用户操作方向键或按钮会映射至 U/D/L/R；等待是 "."；undo/reset 为控制命令。初始状态字段 x/y 为零基坐标，tide=0 低/1 高，mask 为 A=1/B=2 的位集，steps 成功行为次数，won 为胜利状态。规则函数应返回 {state,accepted,reason}。请保持规则与场景分开，让测试与手动操作走同一逻辑。
