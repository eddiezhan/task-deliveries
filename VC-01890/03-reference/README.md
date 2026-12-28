# 03 · 可运行参考答案

将本目录完整保留。直接双击 `index.html`（现代浏览器支持本地文件打开），内置原始 CSV 从 `sample.js` 载入，无需下载依赖。也可在本目录启动本地服务：

    python3 -m http.server 8080 --bind 127.0.0.1

访问 http://127.0.0.1:8080/index.html。停止服务用 Ctrl+C。页面无外部网络、账号、第三方字体或数据服务，导入文件只在浏览器内存处理，不写磁盘/上传；刷新会恢复样例。导出文件只包含当前选择的源流水与审计原因。

数据接口：`ledger.js` 提供独立 CSV 解析、整数分账务核算、月份/门店选项、源行筛选及 CSV 导出；`app.js` 负责交互；`styles.css` 负责桌面/移动响应布局。时间比较使用输入的固定北京年月，源行编号按 CSV 逻辑记录（表头序号 1，空白记录忽略）。文件上传上限 2 MiB，最多跨 120 个月跨度；非法数据拒绝，不覆盖已加载数据。年度支持 1900–9999，最后一个可支持月份不再加后一月。

以下在本目录运行，不下载任何包：

    python3 verify.py
    node --test test-ledger.cjs
    node test-browser.cjs ../04-rubric/evidence

前两条需要 Python 3（标准库 SQLite）和 Node.js 18+；浏览器测试需要 Node.js 22+、Python 3、已安装 Chrome/Chromium（macOS 默认查找 Google Chrome，其他平台设 CHROME_BIN 为浏览器可执行文件）。测试使用临时干净目录、临时浏览器配置、独立本地服务和下载目录；不访问线上服务。测试结束自动清理临时文件。真实输出与截图见 04-rubric/evidence。
