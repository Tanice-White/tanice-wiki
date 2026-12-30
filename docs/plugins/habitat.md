---
title: 地点与种群
prev:
  text: Parcel · 暂存箱与可靠交付
  link: /plugins/parcel
next:
  text: 事件与容量配置
  link: /plugins/habitat-events
---

# 地点与种群

Habitat 用于组织服务器里的**世界地点、刷怪种群、自然刷怪变体增强与地点事件**。每个地点各自独立追踪名额、阶段与本轮参与者。

首次启动会自动创建 `plugins/Habitat/` 下的内容空目录（`sites/`、`actors/`、`populations/`、`events/`、`spawn-tables/`、`views/`、`environments/`）以及带中文注释的 `plugins/Habitat/config.yml`（仅含 `features` 11 项开关与运行预算，**不会写入任何示例地点、生物、种群或事件**；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项，删掉后下次启动按默认值重建；`/habitat validate` 与 `/habitat reload` 保持只读）。**空配置默认不会生成任何生物，也不会改动原版刷怪**；各目录均支持任意子文件夹递归读取 `.yml` / `.yaml`，移动文件不会改变定义 ID。除地点、生物、种群和事件外，还可通过 `uses/` 配置按周期结算的个人地点使用、`components/` 配置随阶段显隐或可交互的场地构件、`rites/` 接入 CraftRite 仪式触发事件、通过 `views/` 和 `environments/` 配置阶段 3D 特效、局部雾效与 Visor HUD（详见 [事件、分服开关与容量配置](/plugins/habitat-events)）。

## 接入场景进度

场景 HUD 可使用 [Tenon 数据目录](/plugins/tenon#catalog)中的 `habitat.scenes`。页面只读取当前玩家正在观看的场景，玩家离场后对应数据会撤下（关闭 `features.presentation` 或其上级开关时停用场景目录与表现推送）。

## 定义地点（`sites/*.yml`）

地点决定「哪里算一个独立区域」以及「什么时候激活或休眠」。下面是按自然结构起点和按群系网格划分的两个常见写法：

::: code-group
```yaml [按自然结构起点]
id: demo:arch
select:
  dimension: minecraft:overworld
  structure: highland:arch
instance: structure_start
bounds:
  expand: 24
activate:
  nearby: 64
  idle-after: 30s
```

```yaml [按群系网格]
id: demo:forest
select:
  dimension: minecraft:overworld
  biome: minecraft:forest
instance: grid
grid-size: 128
activate:
  idle-after: 20s
```
:::

`select.dimension` 必填（写实际世界键），还可选配 `select.biome` 和 `when` 条件表达式。不同 `instance` 决定地点的划分方式：

| `instance` 类型 | 必填配套字段 | 实例范围 |
| --- | --- | --- |
| `fixed` | `bounds.min`、`bounds.max` | 固定坐标盒（两个 `[x, y, z]` 端点均包含） |
| `structure_start` | `select.structure` | 每个已生成的结构算一处（支持原版、Strata 或 Terralith） |
| `grid` | 顶层 `grid-size`（`16..4096`） | 玩家所在的网格单元 |
| `dimension` | 无 | 整个世界作为一个单一实例 |
| `region` | `select.region` | 绑定 WorldGuard 区域名（按世界隔离） |
| `provider` | `select.provider` | 由已注册的扩展地点源提供范围 |

- `bounds.expand` 适用于 `fixed` 和 `structure_start`，用于向四周扩充判定范围。
- `activate.nearby`（默认 `0`，最大 `4096` 格）适用于 `fixed`、`structure_start`、`provider`；其他类型只能为 `0`。
- `activate.idle-after` 控制无人时等待多久进入休眠（时间单位支持 `t` 刻、`s` 秒、`m` 分、`h` 时、`d` 天）。

## 装配生物（`actors/*.yml`）

`actors/` 声明一种实体的原版类型，并按需把其他生态插件的属性、阵营、行为或模型拼装上去（未安装对应插件时不要填占位 ID）：

::: code-group
```yaml [联动多插件配置]
id: demo:keeper
entity: minecraft:iron_golem
attributes: demo:keeper_stats
faction: demo:ruins
behavior: demo:watch
```

```yaml [内联 MythAttr 标签与修饰器]
id: demo:strong_zombie
entity: minecraft:zombie
attributes: habitat:inline
params:
  "modifier.minecraft:attack_damage.flat": "2"
  tags: "demo.strong"
```
:::

| 字段 | 联动插件 | 作用与写法 |
| --- | --- | --- |
| `entity` | 原版（必填） | 实体类型键，如 `minecraft:iron_golem` |
| `attributes` | [MythAttr](/plugins/mythattr) | 已注册的实体属性模板 ID，或 `habitat:inline` |
| `faction` | [Lineage](/plugins/lineage) | 已注册阵营 ID |
| `behavior` | [Impulse](/plugins/impulse) | 已注册行为程序 ID，随实体存活自动生效（受 `features.behaviors` 控制，不改动原版 AI） |
| `model` | 自定义模型适配 | 已注册的模型适配器 ID |
| `vanilla-drops` | 原版掉落开关 | 默认 `true`；设为 `false` 可关闭该受管生物的原版死亡掉落（便于完全交由 Fortune 结算） |
| `params` | 内联属性 / 模型参数 | 扁平字符串映射，**数字也必须加引号**（如 `"1.5"`） |

内联属性 `habitat:inline` 支持在 `params` 里写 `tags`（逗号分隔）以及 `modifier.<属性ID>.<类型>`（类型支持 `flat`、`inc`、`more`、`final_flat`）。注意：修改原版近战攻击请写 `"modifier.minecraft:attack_damage.flat"`（带冒号须加引号），而 `modifier.attack.flat` 修改的是 MythAttr 自定义属性 `attack`，仅影响读取该属性的技能公式，不会直接改原版普攻伤害。

修改 `MythAttr` 属性定义并重载后，Habitat 会自动同步更新生效中的属性模板（若同时改了 `actors/` 文件，仍需执行 `/habitat validate` 与 `/habitat reload`）；已生成的个体保留原有加成，不会重新抽取变体。

## 主动种群与自然刷怪增强（`populations/*.yml`）

种群支持两种模式：**主动刷出**（`source: managed`）和**自然生成增强**（`source: natural_match`）。未被事件引用的种群独立运行；被事件引用的种群归该事件统一调度：

::: code-group
```yaml [主动刷出（managed）]
id: demo:watch
site: demo:arch
actor: demo:keeper
source: managed
placement:
  anchor: structure_center
  radius: 12
  surface: walkable
limit:
  per-site: 1
replenish: on_entry
exit: remove_owned
when: "habitat.players >= 1"
```

```yaml [自然生成变体增强（natural_match）]
id: demo:silver_zombies
site: demo:forest
actor: demo:tagged_pig
source: natural_match
unchanged-weight: 80
priority: 10
```
:::

| 字段 | 可选值与说明 |
| --- | --- |
| `source` | `managed`（由 Habitat 主动生成）或 `natural_match`（只对自然出生的匹配生物附加属性、阵营或行为） |
| `placement` | 仅 `managed` 使用：`anchor` 支持 `center` / `structure_center`；`radius` 为水平半径；`surface` 可选 `walkable`（寻可站立地面）或 `exact` |
| `limit.per-site` | 每个地点的数量名额（`natural_match` 省略 `limit` 时表示不限名额、按权重持续增强） |
| `unchanged-weight` | 仅 `natural_match` 使用：保留原版不增强的抽签权重（设 `0` 表示全部尝试增强；如原版权重 `80` 配单候选权重 `20` 即约 20% 概率变体） |
| `replenish` | `on_entry`（每次进入启用状态只建这一批，配合事件判定击败）或 `interval`（配正数 `interval` 定时补充） |
| `exit` | `managed` 使用 `remove_owned`（退出时清理自身生成的生物）；`natural_match` 使用 `retain`（仅撤销附加效果，保留原生物） |
| `priority` | `natural_match` 多条规则重叠时较大整数优先（默认 `0`） |

所有主动生成均遵守 WorldGuard 区域保护规则；重启后进度自动保留，不会因重启或自然消失把目标误判为已击败。

## 静态物种替换表（`spawn-tables/*.yml`）

如果想直接改变 [Strata](/plugins/strata) 自建群系或遗迹结构里的原版刷怪物种权重，可以单独在 `plugins/Habitat/spawn-tables/` 中配置静态物种表（使用 `target` 与 `replace`，无需 `id`；只作用于 Strata 自有群系与结构）。启用时需在 `plugins/Strata/config.yml` 显式声明 `namespace` 并设置 `habitat-spawns: true`，重新编译数据包并重启生效；动态变体规则仍可独立热重载（关闭 `features.natural` 不会改写开服已选定的静态物种表）：

- 每条物种项填写 `entity`、正整数 `weight` 与 `group: [最小值, 最大值]`；显式写空列表可清空对应类别的原版刷怪。
- 结构物种表须指定 `scope: piece`（按结构部件范围）或 `scope: full`（按整座结构包围盒）。
- 执行 `/habitat stats` 可查看当前静态物种表是否处于 `ACTIVE` 生效状态（或 `PENDING_RESTART` 待重启状态）。
