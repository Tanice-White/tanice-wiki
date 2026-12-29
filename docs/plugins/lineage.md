---
title: Lineage · 阵营与友伤
prev:
  text: Charter · 成就与资格
  link: /plugins/charter
next:
  text: Tenon · 存档与条件
  link: /plugins/tenon
---

# Lineage · 阵营与友伤

Lineage 专门维护实体的**归属关系**（例如箭矢或飞剑属于哪位玩家）以及**有向阵营外交**（谁把谁视为友方、中立还是敌对）。Impulse 的范围技能、召唤剑阵与 Habitat 装配的生物都会参考这里的判定结果。**注意：修改阵营本身不会改写原版生物 AI，也不会在缺少战斗插件时自动关闭原版伤害。**

## 原版默认阵营分类（`config.yml`）

在 `plugins/Lineage/config.yml` 中可以调整原版默认阵营分类与基础选项：

```yaml
# 以下 neutral-entity-types 为局部节选，默认含狼、蜜蜂、铁傀儡、末影人、猪灵等 14 种中立生物，编辑时请保留其余条目
vanilla-seed:
  enabled: true
  player-self-attitude: NEUTRAL
  neutral-entity-types: [WOLF, BEE, IRON_GOLEM]

ownership:
  max-depth: 16

persistence:
  debounce-ms: 300
```

- `vanilla-seed.enabled: true`：自动将玩家归入 `vanilla:player`，其余生物先匹配 `neutral-entity-types`，再分别归入 `vanilla:hostile` 或 `vanilla:passive`（默认玩家与敌对生物互为 `ENEMY`）。
- `player-self-attitude`：设为 `ALLY` 可让陌生玩家默认互认友军；保持 `NEUTRAL` 则默认中立。
- `ownership.max-depth` 与 `persistence.debounce-ms` 仅在开服时读取，修改后需重启。

## 配置阵营、外交关系与固定绑定（`factions.yml`）

在 `plugins/Lineage/factions.yml` 中定义自定义阵营、`diplomacy` 外交表以及按 UUID 声明的固定成员：

```yaml
factions:
  "town:guard":
    parent: "vanilla:neutral"
    opaque: false
    self-attitude: ALLY
    default-out: NEUTRAL
  "wild:bandit":
    self-attitude: ALLY

diplomacy:
  - { from: "town:guard", to: "wild:bandit", relation: ENEMY }
  - { from: "wild:bandit", to: "town:guard", relation: ENEMY }
  - { from: "town:guard", to: "vanilla:player", relation: ALLY }

bindings:
  "83668d5d-8caf-47a7-b2fd-4adfd90dcc1b": "town:guard"
```

- **外交是有方向的**：每条 `diplomacy` 只描述 `from` 如何看待 `to`（可选 `ALLY`、`NEUTRAL`、`ENEMY`）。需要双向友好或双向停战时，必须写齐正反两条。
- **字段说明**：`self-attitude` 控制同阵营互看态度；`parent` 建立上级阵营；`default-out` / `default-in` 分别表示无具体外交边时本阵营看别人 / 别人看本阵营的默认态度；`opaque` 仅在需要屏蔽低层规则时设为 `true`。
- **给刷出的生物绑定阵营**：除 `bindings` 按 UUID 绑定外，也可在实体自定义数据中写入 `lineage:base_faction`（如 `town:guard`），或直接在 [Habitat](/plugins/habitat) 的 `actors/` 中填写 `faction:`。

## 临时反击与召唤物清理

- **临时反击**：当中立生物主动锁定某名玩家时，该玩家可对其临时反击而不影响其他玩家；仇恨解除后自动恢复中立。
- **单场临时协作**：活动或副本插件可为单场遭遇创建临时成员与有向关系，仅在当场战斗生效，不写入长期友方关系；活动结束后自动解除。
- **召唤物清理模式**：挂载召唤物归属时可选 `CASCADE`（默认，主人死亡、离线或换世界时一并清理名下召唤物）或 `DETACH_KEEP_ROOT`（解除归属链，保留实体与原有阵营）。

## 在条件表达式中读取关系

Lineage 启用后可在 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实) 中使用 4 个互斥布尔字段，按 `self → target` 方向读取关系：

| 字段 | 为真条件 |
| --- | --- |
| `relation.self` | `self` 与 `target` 是同一个实体 |
| `relation.ally` | `self` 将 `target` 判定为友方 |
| `relation.neutral` | `self` 将 `target` 判定为中立 |
| `relation.enemy` | `self` 将 `target` 判定为敌对 |

排查实体关系命中规则与归属树的指令（`/lineage explain`、`/lineage tree` 等）见 [指令与权限大全](/guide/commands#lineage)。
