---
title: 播放与运行控制
prev:
  text: Visor · 2D 界面与按键
  link: /plugins/visor
next:
  text: Studio · 3D 特效与资源
  link: /plugins/parallax-studio
---

# 播放与运行控制

Parallax 负责在 Minecraft 3D 世界中播放程序化刀光、粒子、3D 网格动画、投影贴花、双端光束、镜面地表、世界空间伤害飘字、局部环境氛围与镜头后处理效果。`.paxe` 作品由服务端下发给已连接的客户端；贴图、资源索引和自定义着色器由客户端从资源包读取。

## 三步把作品放进服务器

1. 在离线桌面软件 [Parallax Studio](/plugins/parallax-studio) 中制作并导出 `.paxe` 作品与配套资源包。
2. 把导出的 `.paxe` 文件放进服务端 `plugins/Parallax/effects/`，执行 `/px reload` 后用 `/px effect list` 和 `/px lint` 核对加载状态。
3. 仅将作品依赖的渲染资源合并到玩家资源包。不要放入 `.paxe`。播放时用 `/px status <玩家名>` 查看挂载状态。

安装与画面设置见 [客户端画面与诊断](/plugins/parallax-client)，完整权限说明见 [指令与权限大全](/guide/commands#parallax)。

## 公开作品预热

在 `plugins/Parallax/config.yml` 中配置常用战斗作品，执行 `/px reload`。例如 `Slash.paxe` 和 `Hit.paxe` 可这样配置。

```yaml
transfer:
  prewarm: [Slash, Hit]
  join-delay-ticks: 40
  global-slices-per-tick: 8
```

`transfer` 可配置项如下：

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `transfer.prewarm` | `[]` | 公开预热作品名列表（不带 `.paxe` 扩展名，最多 64 项）；对所有已连接玩家开放，勿填写私有作品，高频小作品排在前面；名单外作品在玩家可见时按需加载 |
| `transfer.join-delay-ticks` | `40` | 玩家进服连接后延迟开始预热的 tick 数 |
| `transfer.global-slices-per-tick` | `8` | 全服每 tick 的作品下发并发上限 |

## 多种播放与跟随方式

用 `/px play`（`/parallax play` 简写）可以灵活控制特效的落点、跟随方式、目标终点、可见范围与生命周期。测试时优先使用 `for <tick>` 临时播放；需要重启自动保留的场景特效再使用 `save <名称>`：

| 想要的效果 | 示例指令 |
| --- | --- |
| 仅对指定玩家播放并附着实体 | `/px play Storm on Steve to Steve for 100` |
| 跟随实体位置移动并抬高 1 格 | `/px play Storm follow Steve mode position offset 0 1 0 radius 24 for 200` |
| 跟随实体水平朝向且仅本人可见 | `/px play Storm follow Steve mode yaw to Steve for 200` |
| 固定坐标播放并锁定随机种子 | `/px play Storm at ~ ~1 ~ for 100 seed 42` |
| 双端光束连接实体或世界终点 | `/px play Beam on Steve target @p target-offset 0 1 0 for 80` |
| 创建重启保留的命名持久摆放 | `/px play Gate at 20 72 -10 save spawn_gate` |

- **四种跟随模式（`follow ... mode`）**：支持 `position`（仅跟随位置）、`yaw`（跟随水平朝向）、`pose`（完整姿态）与 `motion`（随运动方向对齐），均可叠加 `offset <x> <y> <z>`。
- **动态目标终点**：支持 `target <实体> [target-offset ...]` 或 `target-at <x> <y> <z>`，并可用 `target-param <参数名>` 指向作品中声明的世界空间点参数，适合制作闪电链、引导激光与锁定追踪效果。
- **可见玩家筛选**：加 `to <玩家>` 可让演出仅对指定玩家可见（如个人剧情、独立指引或个人抽卡演出）。
- **播放天空图层作品**：沿用同一套 `/px play` 命令，可见半径决定哪些玩家收到作品，画面覆盖范围由作品内天空图层的尺寸或视角决定。测试有限平面类天空窗口时，请在锚点可见范围内从平面正面观察，避免被方块遮挡；更新作品时请同步分发 Studio 同一次导出的客户端资源包。

## 运行期热控制特效实例

正在播放或已持久摆放的特效实例（支持用 `@last` 指代刚创建的实例）可在运行期实时操控，无需重新播放：

| 控制需求 | 指令示例 | 说明 |
| --- | --- | --- |
| 查看作品公开参数与段落 | `/px effect info Storm` | 列出作品声明的公开参数、信号、段落与默认时长 |
| 热修改公开参数 | `/px instance param @last Intensity 0.75` | 实时调整粒子、网格、贴花或后处理的公开参数 |
| 发送出生事件 | `/px instance emit @last burst=1` | 向运行中的实例主动推送一次带字段的触发事件 |
| 切换时间轴段落 | `/px instance section @last jump climax` | 支持立即跳转（`jump`）或播完当前段后切换（`queue`） |
| 暂停、恢复与变速 | `/px instance speed @last 1.5` | 支持 `pause`、`resume`、`restart` 及 `(0, 16]` 倍速调节 |
| 重定向位置、跟随或目标 | `/px instance target @last at 10 70 10` | 支持 `move`、`follow`、`target` 或 `target clear` |
| 柔和收尾停止 | `/px stop @last drain` | 停止继续发射，让已有粒子和拖尾自然消散；也可用 `detach` 原地定格并排空尾段 |

## 静态常驻摆放（`placements.yml`）

除命令创建的运行时持久摆放外，还可以在 `plugins/Parallax/placements.yml` 中声明静态场景特效（如主城传送门、副本入口光柱），修改后执行 `/px reload` 生效：

```yaml
placements:
  spawn_gate:
    effect: Gate
    world: world
    at: [20.5, 72, -10.5]
    radius: 64
    seed: 0
```

- 相同配置重载时保持原实例与播放进度；修改配置自动替换，删除条目自动移除。文件声明的摆放不可被游戏内命令误覆盖或删除。
- 玩家进入 `radius` 范围内自动显示，离开范围自动停止客户端渲染。

## 局部环境氛围与世界空间飘字

- **局部环境层**：服务端可按球形或圆柱区域与优先级下发局部雾色、雾距、天空色彩、光照色调与降雪视觉，仅影响进入区域的玩家画面，不改变真实天气或生物群系（可直接在 [Habitat 阶段表现](/plugins/habitat-events#用仪式右键核心触发事件与阶段表现) 中配置使用）。
- **世界空间数字**：支持在 3D 世界中弹出伤害、暴击、治疗等空间飘字，使用独立配额管理，不与特效实例抢占上限。

## 同屏上限与配额（`config.yml`）

`plugins/Parallax/config.yml` 控制全服与单玩家的可见实例、世界飘字、插件临时作用域与局部环境上限，修改后执行 `/px reload` 生效：

| 配置项 | 默认值 | 可选范围与说明 |
| --- | ---: | --- |
| `placements.server-total` | `4096` | `1–65536`，全服所有世界活跃与常驻实例总数 |
| `placements.visible-per-viewer` | `2048` | `1–4096`，单名玩家同时可见实例上限 |
| `numbers.labels-per-viewer-per-tick` | `128` | `1–128`，单名玩家每 tick 最多接收的飘字条数 |
| `numbers.requests-per-tick` | `4096` | `1–65536`，全服每 tick 世界飘字请求上限 |
| `numbers.max-radius` | `64` | `(0, 256]`，世界飘字最大可见半径（格） |
| `scopes.placements-per-plugin` | `2048` | `1–65536`，单个联动插件的临时特效实例上限 |
| `scopes.max-radius` | `128` | `(0, 4096]`，插件临时特效最大可见半径（格） |
| `environments.server-total` / `per-plugin` | `128` / `16` | 全服局部环境层总数 / 单插件配额 |
| `environments.visible-per-viewer` / `max-radius` | `64` / `128` | 单玩家按优先级同时生效的环境层数 / 半径上限 |

## 排查「命令成功但无画面」

1. 执行 `/px lint` 与 `/px effect list`，确认 `.paxe` 已加载且无重载报错。
2. 执行 `/px instance list`，确认实例处于 `playing` 状态（临时播放到期后会自动释放）。
3. 执行 `/px status <玩家名>`，核对客户端是否完成连接、作品是否显示挂载就绪。
4. 在客户端执行 `/parallaxstats` 检查贴图、资源索引和着色器。世界飘字缺失时用 `/parallaxstats numbers` 检查接收配额。
