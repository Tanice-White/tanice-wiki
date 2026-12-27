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

CraftRite 用来做服务器里的**多方块/实体祭坛仪式**、**自定义矩阵工坊**以及**原版工作站自定义配方**。配置文件分别放入 `plugins/CraftRite/` 的 `structures/`、`stations/`、`recipes/` 目录（均支持任意子文件夹递归加载 `.yml` / `.yaml`）。**首次启动空目录默认不启用示例玩法**，可按需从 Studio 导出或从默认模板目录挑选参考。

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

- `core`：玩家交互触发的核心节点（固定位于 `0, 0, 0`），支持方块（`BLOCK`）或实体（`ENTITY`）。
- `trigger`：触发动作（`RIGHT_CLICK`、`LEFT_CLICK`、`ANY_CLICK`）与手持物品（支持原版物品、`crucible:<物品ID>` 或自定义物品数据 `pdc:` 匹配）。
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
- `expression`：直接复用 [Tenon 共享条件与公式](/plugins/tenon#共享命名条件与原版事实)，支持 `conditions.<名称>`、`self.*`（玩家）、`target.*`（实体核心存在时）以及原有 `player.level` / `player.sneaking` / `player.sprinting`。
- `world:`（结果内）：按相对核心坐标替换方块，自动随祭坛朝向旋转。
- 指令变量支持 `@player_name`、`@player`、`@core` 及 `@<节点名>`（自动按朝向换算真实坐标）。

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

- **防丢料保护**：读条期间若祭坛节点被破坏，未消耗材料会自动安全退还；如果玩家离线或背包满，产物会暂存进个人待领箱，玩家清出背包后执行 `/crt claim` 即可领取。
- **可选接入 Parcel**：安装 [Parcel](/plugins/parcel) 后，在 `plugins/CraftRite/config.yml` 顶层开启 `parcel-overflow: true` 并执行 `/crt reload`，即可在玩家离线或背包满时将退还余料、退料和独立仪式产物安全转交至 Parcel 暂存箱（工坊成品仍留在工坊成品槽内）。
- **配置热重载**：改完结构、工坊或非原版配方后先执行 `/crt lint` 检查，再运行 `/crt reload` 生效。管理与排查指令见 [指令与权限大全](/guide/commands#craftrite)。
