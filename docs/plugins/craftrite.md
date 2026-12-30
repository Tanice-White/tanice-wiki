---
title: 多方块与仪式
prev:
  text: Impulse · 规则与表达式
  link: /plugins/impulse-rules
next:
  text: 工坊与批量队列
  link: /plugins/craftrite-stations
---

# 多方块与仪式

CraftRite 用来做服务器里的**多方块/实体祭坛仪式**、**自定义矩阵工坊**以及**原版工作站自定义配方**。首次启动会在 `plugins/CraftRite/` 下自动创建空的 `structures/`、`stations/`、`recipes/` 目录，以及带中文注释的 `plugins/CraftRite/config.yml`（含 `features` 开关、`parcel-overflow: false` 与 `budgets` 预算，**不写入任何示例结构、工坊或配方**；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项）。三个目录均支持任意子文件夹递归加载 `.yml` / `.yaml`。

<WikiShot name="altar" caption="星辉祭坛的 Studio 预览。四角高柱用紫水晶封顶，沿地面金色斜线向内就能找到附魔台核心。" />

## 搭出并采集第一座祭坛结构

你可以直接在游戏里搭好建筑后，对准核心方块执行 `/crt structure capture <结构ID> [半径]`（半径 `1..8`，不会覆盖已有结构）快速采集蓝图，或者在 [Parallax Studio 的 CraftRite 工作台](/plugins/parallax-workbenches#craftrite-仪式与配方工作台) 里用 3D 原版方块视口搭建并导出，也可以手写 `structures/*.yml`。玩家不管朝东西南北哪个方向搭建，插件都会自动识别四向旋转：

```yaml
sculk_pedestal:
  trigger:
    action: RIGHT_CLICK
    item:
      item: minecraft:nether_star
      amount: 1
  core:
    kind: BLOCK
    target: minecraft:sculk_shrieker
  nodes:
    base:
      offset: "0, -1, 0"
      kind: BLOCK
      target: minecraft:crying_obsidian
    flame_1:
      offset: "1, -1, 1"
      kind: BLOCK
      target: minecraft:soul_campfire
      properties:
        lit: "true"
```

- `core`：玩家交互触发的核心节点（固定位于 `0, 0, 0`），支持方块（`BLOCK`）或实体（`ENTITY`）。结构识别只检查已加载的节点。
- `trigger`：触发动作（`RIGHT_CLICK`、`LEFT_CLICK`、`ANY_CLICK`）与手持物品（支持原版物品、`crucible:<物品ID>` 或自定义物品数据 `pdc:` 匹配，也支持 `any-of` 候选列表）。绑定独立实例时会同时核对实例标识；仪式**不会消耗**触发手上的物品或工具耐久，因此 `trigger.item` 不能填写 `use: KEEP`。
- `properties`：可直接校验方块状态、容器槽位或实体属性：

| 节点类型 | 可直接校验的 `properties` 键 | 示例 |
| --- | --- | --- |
| 方块状态 | `power`、`powered`、`lit`、`level`、`open`、`waterlogged`、`facing` | `lit: "true"`、`power: ">0"` |
| 容器方块 | `first_item`、`slot_<格号>` | `first_item: "crucible:frost_core"` |
| 实体节点 | `invisible`、`item`（展示框 / ItemDisplay）、`tag` | `item: "minecraft:nether_star"` |

## 编写祭坛仪式配方与复用结构变种

在 `plugins/CraftRite/recipes/` 中编写 `mode: RITE` 配方，并在 `structure.nodes` 下按需追加额外节点条件，无需复制整份结构文件：

```yaml
sculk_transmute:
  mode: RITE
  structure:
    id: sculk_pedestal
    nodes:
      flame_1:
        lit: "true"
  duration: 40
  world:
    time: "13000-500"
    biomes: ["minecraft:plains"]
  expression: "conditions.ready_to_craft"
  processing-cue: "citadel:ritual_channel"
  results:
    - id: crystal_success
      weight: 80
      cue: "citadel:ritual_burst"
      outputs:
        - { item: minecraft:diamond, amount: 4 }
      world:
        - "0, 0, 0 = minecraft:diamond_block"
      charter-trigger:
        key: "craftrite:ritual_done"
        delta: 1
      commands:
        - "say @player_name 在 @core 完成了星辉仪式！"
    - id: crystal_residue
      weight: 20
      outputs:
        - { item: minecraft:amethyst_shard, amount: 8 }
```

- `world.time`：按游戏时刻判断（含两端且支持跨午夜，如 `"13000-500"`）；还可限制 `dimension` 与 `biomes`。
- `expression`：直接复用 [Tenon 共享条件与公式](/plugins/tenon#共享命名条件与原版事实)，支持 `conditions.<名称>`、`self.*`（玩家）、`target.*`（实体核心存在时）以及原有 `player.level` / `player.sneaking` / `player.sprinting`。依赖缺失、字段无效或目标不存在时不会通过，取反也不会放行。
- `world:`（结果内）：按相对核心坐标替换方块，自动随祭坛朝向旋转。
- 指令变量支持 `@player_name`、`@player`、`@core` 及 `@<节点名>`（自动按朝向换算真实坐标）。
- 调试与快捷触发：管理员可用 `/crt rite inspect [player]` 核查目标视线内的核心、朝向、主手与节点状态；拥有 `craftrite.rite.trigger.self`（默认开放）的玩家可执行 `/crt rite trigger`，以主手尝试触发 5 格内的右击仪式（不会代开工坊）。
- 如需让仪式或工坊完成计入 [Mastery](/plugins/mastery) 熟练度，可在结果的 `mutations` 中添加动作 `mastery:completed`（同一订单的同一批只计一次）。

## 用仪式右键核心触发 Habitat 地点事件

安装配套 [Habitat](/plugins/habitat-events#用仪式右键核心触发事件与阶段表现) 后，可以写一条只读仪式配方，让玩家右键已定义的结构核心直接向当前地点发出事件启动请求：

```yaml
linked_start:
  mode: RITE
  structure: linked_core
  results:
    - id: begin
      mutations:
        - { target: action, action: 'habitat:request' }
```

在 `plugins/Habitat/rites/` 中用 `recipe: linked_start` 与 `result: begin` 映射到目标地点和事件即可生效。这类只读请求配方只能包含单一结果与单一动作，不能批量执行、收费、消耗材料、发放物品、修改世界或执行命令；在 WorldGuard 区域内仅需允许玩家对核心位置进行 `interact` 与 `use`，无需开放拆放方块。

## 断电保护、Parcel 暂存与重载说明

- **防丢料与订单恢复**：读条期间若祭坛节点被破坏，未消耗材料会自动安全退还；如果玩家离线或背包满，产物会暂存进个人待领箱，玩家清出背包后执行 `/crt claim` 即可领取。退还工作站余料时会在玩家数据中暂存带来源服标识的回执，若退料期间断线，请让玩家回到来源服完成自动核销。异常中断导致状态为 `UNKNOWN` 的订单不会自动重放，管理员应先用 `/crt order inspect <uuid>` 核对背包、费用与日志，完成人工补偿后再凭 `craftrite.order.resolve.global` 执行 `/crt order resolve <uuid> <rev> confirm-compensated <reason>` 结案。
- **可选接入 Parcel**：安装 [Parcel](/plugins/parcel) 后，在 `plugins/CraftRite/config.yml` 顶层开启 `parcel-overflow: true`（各顶层节相互独立，无需再强制补写 `budgets: {}`）并执行 `/crt reload`，即可在玩家离线或背包满时将退还余料、退料和独立仪式产物逐组转交至 Parcel 暂存箱，保留物品原始数据（工坊成品仍留在工坊成品槽内；未发现 Parcel 或单组超过 2 MiB 时沿用原订单待领流程）。已进入 Parcel 投递流程的订单只会按原投递编号重试确认，不会改为直接入包。
- **按服控制与配置重载**：在 `plugins/CraftRite/config.yml` 的 `features` 节可独立开关 `recipe-query`、`work-preview`、`personal-stations`、`physical-stations`、`rituals`、`vanilla-recipes` 与 `new-orders`（详见 [工坊与运行配置](/plugins/craftrite-stations#运行配置与分服开关)）。**修改 `features` 须重启服务器**（`/crt lint` 可在重启前预检，但 `/crt reload` 会拒绝 `features` 变更），重启后用 `/crt features` 核对；关闭 `new-orders` 后仍完整保留已有订单结算、退料、恢复与 `/crt claim`。结构、工坊、非原版配方、`parcel-overflow` 与 `budgets` 支持先 `/crt lint` 再 `/crt reload` 生效。完整管理命令见 [指令与权限大全](/guide/commands#craftrite)。
