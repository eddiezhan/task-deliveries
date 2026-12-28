# 评分表 · 100 分，逐条二元验收

先从干净目录按 README 运行，不修改原始地图；检查项全部满足才记该项满分，否则记 0。核心 R1–R5 与 R7 任何一项失败，不视为完整合格游戏。视觉不得替代规则证据；预期值不是实际跑出的结果。

| 项 / 分值 | 可重复通过条件 | 证据 / 操作 |
|---|---|---|
| R1 / 18 | 三张固定可玩地图；第2关最短19步，禁等待无解，低潮桥常开18步；第3关禁任一潮桥无解且需要等待。 | solution/tests/rules.test.mjs；独立 Python BFS；evidence/verify.txt |
| R2 / 18 | 四向一格、等待原地一拍，成功动作潮位与步数恰各变一次，检查行动前潮位；撞墙、闭桥连续拒绝不动，站桥上可等待，不因翻潮被弹出。 | npm test；真实键盘第2关第7/8/9拍；evidence/desktop-closed-bridge.png 与 desktop-open-bridge.png |
| R3 / 12 | A B 独立持久点亮，缺任一拒绝进港，双灯进港获胜，获胜后不再走动，进港计步。 | npm test；evidence/replay.json；playtest.md |
| R4 / 12 | 撤销同步恢复位置、潮位、灯、步数与 won；无效动作不入历史；重开仅当前关，下一关无旧历史，上一关统计不丢。 | npm test；测试真实按键 Z、R；evidence/browser.txt |
| R5 / 12 | 第一关达成后才能进下一关；三关都可完整回放，参考路径13/19/20步、末关52合计；可再玩一次归零。 | npm test、browser.mjs；evidence/desktop-finale.png |
| R6 / 18 | Phaser 实际渲染；当前潮位及下一拍、2灯状态、步数和关卡可见；闭桥和拒绝有明确文字/符号；地图与控件无页面横向溢出；390×844实际触摸、1440×900键盘可完成。 | 两视口实际浏览器，evidence/mobile-first-390x844.png、mobile-wait.png、mobile-finale.png；浏览器结果 |
| R7 / 10 | 两个工程固定版本/锁文件、分别能 npm ci 与 build、起始工程非答案、参考无外部请求；规则测试、试玩 rubric、许可与源码齐备。 | evidence/starter.txt、solution.txt；两个 README 与 SOURCES.md；evidence/browser.txt |

## 细节矩阵（实现者黑盒验收）

第2关零基坐标，初始 (1,1), 低潮, mask=0, 步数0。向左撞墙两次后完全不变。输入 RDDLRRD：到 (3,4), 高潮, A亮, 步数7。右移两次均拒绝；等待后 (3,4), 低潮, A亮, 步数8；右移后 (4,4), 高潮, 步数9。撤销恢复第8拍；再右移后，继续 RURRLLUURR，可达 (7,1), 两灯亮, 步数19。删掉等待不得赢关。桥上翻潮后可以留在桥上。完整三关逐拍 JSON 在 evidence/replay.json。

扣分例：按一次键出现两个动作、用行动后潮位判桥、显示灯亮但未实际更新、撤销只还原坐标、将重开全关错误重置总统计、无灯进港、参考答案混入 starter、外部请求或未授权素材、移动端控制不可点。不同有效解法不扣分；参考回放与测试可复现，但不要求游客最短路线才胜利。
