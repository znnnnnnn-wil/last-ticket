# 最后一张票 · 海风音乐节

**只剩一个 A07 座位，两位观众为什么都拿到了票？**

在这场 3D 互动实验里，你可以重放两台售票机的每一步操作，找出它们何时读到了相同的余票数。试着移动锁的位置，再让系统跑完六种执行顺序，检查修复能否经得起不同的操作时序。

## 直接试玩

1. 点击 [下载项目 ZIP](https://github.com/znnnnnnn-wil/last-ticket/archive/refs/heads/main.zip) 并解压。
2. 用支持 WebGL 2 的桌面浏览器打开 [play/web/index.html](play/web/index.html)。使用本地文件即可游玩，无需启动 Java 服务。
3. 建议先体验第一关。可以拖动物件，也可以依次点击物件和目标位置。通关后观看原理回放，再到选课场景检验自己的判断。

## 五个实验

| 场景 | 你需要解决的问题 |
| --- | --- |
| 售票工厂 | 为什么只在出票时加锁，仍然可能超卖？ |
| 检票码头 | 怎样让多条通道同时工作，又能识别重复入场？ |
| 退票柜台 | 请求重试时，怎样避免同一笔退款执行两次？ |
| 幽灵门票 | 余票已经变化，为什么屏幕上还有旧票？ |
| 沉默的舞台 | 两边都在等对方释放资源，怎样恢复演出？ |

终章会检验三位观众的 90 种请求顺序。加演提供随机挑战，还可以尝试判断给定条件下是否存在可行方案。完成演出后可下载 PNG 纪念票根。

## 从源码运行

前端使用 Three.js 和 esbuild。建议使用 Node.js 22。在项目根目录执行以下命令。

~~~sh
npm install
npm run build
npm test
~~~

构建产物为 `play/web/index.html`。如需启动 Spring Boot 服务，另需 JDK 17 和 Maven。

~~~sh
npm run package
java -jar server/target/festival-v9.jar --server.port=18779
~~~

浏览器访问 [本机服务](http://127.0.0.1:18779/)。服务运行期间，在另一个 PowerShell 窗口中执行以下命令，可同时检查 Java 与前端模拟结果是否一致。

~~~powershell
$env:GAME = 'http://127.0.0.1:18779/'
npm test
~~~

## 代码入口

- [play/main.js](play/main.js) 负责场景入口与交互。
- [play/festival.js](play/festival.js) 管理关卡流程。
- [src/engine.js](src/engine.js) 实现售票模拟。
- [play/tide.js](play/tide.js) 实现调度挑战逻辑。
- [server](server) 包含 Java 服务、规则实现及测试。

离线页面内嵌 Three.js，并保留其 MIT 许可声明。
