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

Parallax 负责在 Minecraft 3D 世界中播放程序化刀光、粒子、3D 网格动画、投影贴花、双端光束、镜面地表、世界空间伤害飘字、局部环境氛围与镜头后处理效果。把 Studio 导出的 `.paxe` 放在服务端即可，客户端会按需请求获准播放的作品，Paper 校验观看资格后加密分片下发；自包含作品无需额外资源包，使用外部贴图、网格或自定义着色器的作品仍由客户端从资源包读取，插件不会发送外部素材。

## 三步把作品放进服务器

首次启动会自动创建 `plugins/Parallax/`、子目录 `effects/` 与 `world-placements/`，以及带中文注释的 `plugins/Parallax/config.yml`（含默认传输/同屏预算及空的 `transfer.prewarm: []`），**不会自动写入 `placements.yml`、示例 `.paxe` 或服务器凭据**；空目录可直接启动。

1. 在离线桌面软件 [Parallax Studio](/plugins/parallax-studio) 中制作并导出 `.paxe` 作品（单个文件最大 `32 MiB`）与配套资源包。
2. 把导出的 `.paxe` 文件放进服务端 `plugins/Parallax/effects/`，执行 `/px reload` 后用 `/px effect list` 和 `/px lint` 核对加载状态。
3. 若作品引用外部贴图、资源索引或 GLSL 着色器，请让玩家启用配套资源包并保留路径与大小写（无需放入 `.paxe`）；只修改时间轴、发射参数或动画而外部素材未变时，替换服务端同名 `.paxe` 并 `/px reload` 即可，玩家无需换包。播放时用 `/px status <玩家名>` 查看挂载状态。

安装与画面设置见 [客户端画面与诊断](/plugins/parallax-client)，完整细粒度权限说明见 [指令与权限大全](/guide/commands#parallax)。

## 公开作品预热

编辑 `plugins/Parallax/config.yml` 中已有的 `transfer` 字段（避免重复书写 `transfer` 块），配置常用公开战斗作品后先执行 `/px lint` 检查，再执行 `/px reload` 生效。例如 `Slash.paxe` 和 `Hit.paxe` 可这样配置：

```yaml
transfer:
  prewarm: [Slash, Hit]
  join-delay-ticks: 40
  global-slices-per-tick: 8
```

`transfer` 可配置项如下：

| 配置项 | 默认值 | 范围与说明 |
| --- | ---: | --- |
| `transfer.prewarm` | `[]` | 最多 64 个不重复的已加载作品名（省略 `.paxe`），按名单顺序通告；对所有已握手玩家开放下载，**严禁填入被 `placements.yml` 条件摆放或互斥分支引用的作品版本**（勿加入私有作品，高频小作品排在前面）；名单外作品仅在收到可见播放时按需授权 |
| `transfer.join-delay-ticks` | `40` | `1–1200`，建立连接后延迟开始发送预热分片的 tick 数；正在播放的作品优先下发，不受此延迟限制 |
| `transfer.global-slices-per-tick` | `8` | `1–64`，全服每 tick 最多发送的成品分片数（每片最多 24 KiB 成品数据） |

离开可见范围、条件不再满足或撤销预热后，失去全部授权的连接会被逐连接立即取消待发分片并拒绝后续拉取（已交付内容无法撤回）。删除、改名作品或将其改作条件摆放时，请同步更新 `transfer.prewarm` 再先 `/px lint` 后 `/px reload`。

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

- **四种跟随模式（`follow ... mode`）**：支持 `position`（仅跟随位置）、`yaw`（默认，跟随水平朝向）、`pose`（完整姿态）与 `motion`（随运动方向对齐），均可叠加 `offset <x> <y> <z>`。玩家省略起点时，临时播放位于视线前方，保存摆放使用当前位置；控制台播放需显式指定 `at`、`on` 或 `follow`。
- **动态目标终点**：支持 `target <实体> [target-offset ...]` 或 `target-at <x> <y> <z>`，并可用 `target-param <参数名>` 指向作品中声明的世界空间点参数（默认 `Target`），起终点须在同一世界，适合制作闪电链、引导激光与锁定追踪效果。
- **可见玩家筛选与时长**：加 `to <玩家>` 可让演出仅对指定玩家可见（支持单个在线玩家名、逗号分隔的多个名字或一个原生选择器，使用选择器另需 `minecraft.command.selector`）；`for` 支持 `<tick数>`、`infinite` 或 `forever`（省略时使用作品推荐时长），也可用 `rev <正整数>` 指定修订号。指定 `to` 后默认不限同世界距离，私播建议显式指定 `radius`。
- **播放天空图层作品**：沿用同一套 `/px play` 命令，可见半径决定哪些玩家收到作品，画面覆盖范围由作品内天空图层的尺寸或视角决定。测试有限平面类天空窗口时，请在锚点可见范围内从平面正面观察，避免被方块遮挡；仅在新增或更改外部贴图与着色器时才需同步分发新的客户端资源包。

## 运行期热控制特效实例

正在播放或已持久摆放的特效实例（支持完整 UUID、唯一前缀、持久名称或用 `@last` 指代刚创建的实例）可在运行期实时操控，无需重新播放：

| 控制需求 | 指令示例 | 说明 |
| --- | --- | --- |
| 查看作品公开参数与段落 | `/px effect info Storm` | 列出作品声明的公开参数、信号、段落与默认时长 |
| 查看实例状态与字段 | `/px instance info @last` | 查看运行进度、公开参数与事件字段 |
| 热修改公开参数 | `/px instance param @last Intensity 0.75` | 实时调整粒子、网格、贴花或后处理的公开参数 |
| 发送出生事件 | `/px instance emit @last burst=1` | 向运行中的实例主动推送一次带字段的触发事件 |
| 切换时间轴段落 | `/px instance section @last jump climax` | 支持立即跳转（`jump`）或播完当前段后切换（`queue`） |
| 暂停、恢复、重启与变速 | `/px instance speed @last 1.5` | 支持 `pause`、`resume`、`restart` 及 `0.0001–16` 倍速调节 |
| 重定向位置、跟随或目标 | `/px instance target @last at 10 70 10` | 支持 `move`、`follow`、`target` 或 `target clear` |
| 实时更换临时实例观众 | `/px instance audience @last to Steve,Alex` | 支持 `world`、`none` 或 `to <玩家>`，保留播放进度（不适用于持久摆放与插件作用域实例） |
| 柔和收尾或定格排空 | `/px stop @last drain` | 停止继续发射并播完尾段；也可用 `/px instance detach @last` 原地定格并排空尾段 |
| 永久删除持久摆放 | `/px instance delete spawn_gate` | 停止已保存的运行时摆放会保留记录（可用 `restart` 重启），彻底移除请用 `delete` |

临时观众名单中的玩家离线、切换世界、死亡或进入旁观模式后会被自动移出，重新加入后需重新授权。

## 静态常驻摆放（`placements.yml`）

除命令创建的运行时持久摆放（写入 `world-placements/` 并在重启后自动恢复）外，还可以在 `plugins/Parallax/placements.yml` 中声明静态场景特效（如主城传送门、副本入口光柱），修改后执行 `/px reload` 生效：

```yaml
placements:
  spawn_gate:
    effect: Gate
    world: world
    at: [20.5, 72, -10.5]
    radius: 64
    seed: 0
```

- 名称长 1–48 位，以小写字母或数字开头，可含小写字母、数字、下划线和连字符；与运行时保存的摆放不能重名。半径默认 `64` 格，种子默认 `0`。
- 同类型摆放（普通↔普通，或同名且同 `id` 的条件摆放）重载时保持原实例 UUID 与播放进度；在普通摆放与条件摆放之间切换时，会先撤销旧实例再创建新实例。文件声明的摆放不可被游戏内命令误覆盖或删除；清空全部文件摆放可写 `placements: {}` 或移走文件后重载。
- 玩家进入 `radius` 范围内自动显示，离开范围自动停止客户端渲染。

### 按玩家条件显示与互斥分支 {#条件摆放}

需要让不同玩家在同一地标看到不同阶段的常驻特效（例如按 [Charter 跨服共享进度](/plugins/charter#exports) 区分传送门未开启与已开启态）时，可在 `plugins/Parallax/placements.yml` 的条目中配置 `audience` 或 `variants`，引用在 `plugins/Tenon/conditions/*.yml` 定义的命名条件（修改 Tenon 命名条件文件后须重启 Tenon 所在服务器）：

::: code-group
```yaml [plugins/Tenon/conditions/gate.yml]
gate_visible: "world.dimension.overworld"
gate_open: "self.shared.flag.charter.returned"
gate_closed: "!self.shared.flag.charter.returned"
```

```yaml [plugins/Parallax/placements.yml]
placements:
  common_sky: { effect: Sky, world: world, at: [20.5, 72, -10.5] }
  spawn_gate:
    world: world
    at: [20.5, 72, -10.5]
    audience: conditions.gate_visible
    variants:
      - { id: open, when: conditions.gate_open, effect: GateOpen }
      - { id: closed, when: conditions.gate_closed, effect: GateClosed }
```
:::

- **字段与校验规则**：
  - 每条摆放必须且只能声明 `effect` 或 `variants` 之一（不可同时写，也不可都省略）。单个条件特效可直接写 `effect` + `audience: conditions.<名称>`；互斥分支写 `variants` 列表（非空），每项仅允许且必填 `id`（同组内唯一，1–48 位 `[a-z0-9][a-z0-9_-]*`）、`when` 与 `effect`。
  - `audience` 与 `when` 均须写成完整命名条件引用 `conditions.<名称>`（支持点分段，最长 128 字符）。调整 `variants` 顺序不会改变各分支的稳定实例 UUID；每个分支独立占用 1 个 `placements.server-total` 配额。
  - **作品版本严格隔离**：被任意条件摆放或 `variants` 引用的 `.paxe` 成品版本（按精确发布版本而非文件名别名识别），不得同时出现在 `transfer.prewarm`、普通公开摆放、活跃临时播放、持久摆放或插件作用域中，否则 `/px lint`、`reload` 或播放请求会直接拒绝。
- **求值顺序与逐连接撤权**：
  - 若配置了 `audience`，须先求值为 `PASS` 才继续；随后严格按 `variants` 列表顺序判定，**首个 `PASS` 命中**（每组同一玩家至多显示 1 个分支）；全部 `FAIL` 则不显示；任意分支返回 `UNKNOWN`（如首次读库未就绪、读库失败、条件提供方暂缺或字段未发布）时**立即中止并返回不显示，绝不回退到后续分支**（例如上例中字段未知时 `open` 与 `closed` 均不显示，仅公共层 `common_sky` 可见）。命中条件仅授予观众资格，实际显示仍受所在世界与 `radius` 约束。
  - 条件按事件驱动在主线程重算（连接握手确认、切世界、Tenon 事实/绑定变更通知、`/px reload` 与 `/px audience refresh <玩家>`），不逐 tick 轮询持续变化的量。条件翻转或重载失去授权时，服务端会先立即向该连接发送旧层停播指令并取消/拒绝对应未完成分片，再下发新层。
  - 管理员可用 `/px audience list`、`inspect`、`explain`、`refresh` 与 `stats` 诊断或主动刷新（与针对临时实例的 `/px instance audience` 区分）；条件摆放的挂载记录按私有处理，`/px status <他人>` 不会泄露他人的条件挂载状态。

## 局部环境氛围、世界飘字与视觉命令

除了在 [Habitat 阶段表现](/plugins/habitat-events#用仪式右键核心触发事件与阶段表现) 或业务插件中调用外，管理员也可以直接通过命令测试或触发世界空间飘字、球形局部环境与镜头后处理（无需指定 `.paxe` 作品，所有颜色均为不带 `#` 的 6 位十六进制 `RRGGBB`）：

```text
/px number show to Steve at ~ ~2 ~ radius 24 for 30 36.5 FFCC44 1.2 1
/px environment start to Steve at ~ ~ ~ radius 16 for 100 fog=8899AA start=4 end=32
/px post start to Steve at ~ ~ ~ radius 16 for 60 vignette=0.2 vignette-color=223344
```

| 视觉命令 | 语法与可调字段 |
| --- | --- |
| 世界飘字 | `/px number show <world\|to 玩家> at <x y z> radius <格数> for <tick数> <数值> <颜色> <缩放> <小数位>`（半径 `(0, 256]`、时长 `1–1200` tick、缩放 `(0, 16]`、小数位 `0–6`，使用独立配额） |
| 球形局部环境 | `/px environment start <world\|to 玩家> at <x y z> radius <格数> for <tick数> <字段=值 ...>`（半径 `(0, 4096]` 且受 `environments.max-radius` 限制、时长 `1–72000` tick；字段：`fog`、`start`、`end`、`sky`、`light`、`snow` 0–1，至少填一项，雾起点非负且终点大于起点） |
| 镜头后处理 | `/px post start <world\|to 玩家> at <x y z> radius <格数> for <tick数> <字段=值 ...>`（半径 `(0, 4096]`、时长 `1–72000` tick；字段：`flash`、`vignette`、`chromatic`、`blur`、`bloom` 强度 `0–1` 且至少一项大于 `0`，可选 `flash-color` 与 `vignette-color`） |
| 实例更新、改观众与清理 | `/px <environment\|post> update <UUID> <字段=值 ...>`（整体替换视觉字段，未写字段恢复默认）、`audience <UUID> <world\|none\|to 玩家>`（仅修改本人实例观众）、`stop <UUID>`、`clear`（清空该类型下所有执行者创建的命令实例） |

`start` 返回完整 UUID 供后续控制；以上命令仅管理自身创建的同类实例，不影响业务插件托管的环境层，且局部环境与后处理只改变进入区域玩家的客户端画面，不影响真实天气或生物群系。

## 同屏上限与配额（`config.yml`）

`plugins/Parallax/config.yml` 会在插件启用时按默认配额自动生成（手写文件即使有错也绝不覆盖；保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项）。`/px lint`、`/px reload` 与播放路径均保持只读，不会新建或改写 `config.yml`；运行期省略某项或在运行时删掉文件后重载，均回退使用下表的内存默认值。`config.yml` 与 `placements.yml` 各限 256 KiB（UTF-8）。修改后建议先运行 `/px lint` 检查磁盘文件，再执行 `/px reload` 生效（首次启动配置错误会阻止插件启用或就绪，运行期重载失败则保留旧配置继续生效）：

| 配置项 | 默认值 | 可选范围与说明 |
| --- | ---: | --- |
| `placements.server-total` | `4096` | `1–65536`，全服所有世界活跃与待存实例总数（`placements.yml` 中每个 `variants` 分支各占 1 额） |
| `placements.visible-per-viewer` | `2048` | `1–4096`，单名玩家同时可见实例上限 |
| `numbers.labels-per-viewer-per-tick` | `128` | `1–128`，单名玩家每 tick 最多接收的飘字条数 |
| `numbers.requests-per-tick` | `4096` | `1–65536`，全服每 tick 世界飘字请求上限 |
| `numbers.max-radius` | `64` | `(0, 256]`，世界飘字最大可见半径（格） |
| `scopes.placements-per-plugin` | `2048` | `1–65536`，单个联动插件的临时特效实例上限 |
| `scopes.max-radius` | `128` | `(0, 4096]`，插件临时特效最大可见半径（格） |
| `environments.server-total` / `per-plugin` | `128` / `16` | `1–1024`，全服局部环境层总数 / 单插件配额 |
| `environments.visible-per-viewer` / `max-radius` | `64` / `128` | `1–64`（单玩家同时生效层数）/ `(0, 4096]`（球形或圆柱半径及半高上限） |

## 排查「命令成功但无画面」

1. 执行 `/px lint` 与 `/px effect list`，确认 `.paxe` 已加载且无重载报错。
2. 执行 `/px instance list`，确认实例仍在播放，并核对所在世界、可见半径、实体可见性与观众名单（临时播放到期后会自动释放）。
3. 执行 `/px status <玩家名>`，核对客户端是否完成连接及作品挂载状态：长时间加载或 `failed` 时，检查玩家是否仍在观看范围、连接是否中断及客户端日志；`missing` 或画面缺贴图时检查资源包中的外部素材（服务器资源包响应与作品挂载会分别显示）。
4. 在客户端执行 `/parallaxstats` 检查资源状态，世界飘字缺失时用 `/parallaxstats numbers` 检查接收配额；更新资源包后按 **F3 + T** 重载（短时播放若已到期需重新触发）。
5. 排查条件摆放或互斥分支不显示时，依次执行 `/px audience list`、`/px audience inspect <摆放名> <玩家>`（确认是否 `selected=none`）与 `/px audience explain <摆放名> <玩家>`（只读查看各条件 `PASS`/`FAIL`/`UNKNOWN` 原因与最终判定，不改动选中态），需要时用 `/px audience refresh <玩家>` 主动重算；若提示无观众会话，请确认已配置条件摆放并核对 `/px status <玩家>`、所在世界与 `radius`。
