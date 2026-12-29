---
title: Charter · 成就与资格
prev:
  text: MythAttr · 伤害与原版接管
  link: /plugins/mythattr-damage
next:
  text: Lineage · 阵营与友伤
  link: /plugins/lineage
---

# Charter · 成就与资格

[服主接入示例](/guide/workflow#setup) · [无指令玩家指南](/player/start#start)

Charter 专门负责**自定义成就、条件进度、解锁展示与游戏资格（`ach:` / `cap:`）**。行政命令权限、权限组继承与通配符继续由 Bukkit 或 LuckPerms 管理——Charter 不会修改你的现有权限组配置，存档通过 [Tenon](/plugins/tenon) 自动保存与跨服同步。

## 菜单和进度

按钮可直接执行 `/charter menu`（可附带成就 ID 查看可见详情）。在[自定义列表](/plugins/visor#receipts)中使用 `data:charter.achievements`，仅显示该玩家可查看的成就。进度和隐藏规则由 Charter 判定。

若单独使用 Tenon 与 Charter（未安装 Visor），可在 `plugins/Charter/config.yml` 的 `display` 下设置 `vanilla-entry-block: "minecraft:bookshelf"`，重载后玩家潜行并用空主手右击普通书架即可打开原版成就菜单。

## 写一条自定义成就（`achievements/*.yml`）

首次启动会在 `plugins/Charter/` 下创建 `config.yml` 和空的 `achievements/` 目录（空目录不自动启用示例）。你可以按副本或章节建任意子目录存放 `.yml` / `.yaml`：

```yaml
achievements:
  "citadel:slay_guards":
    title: "破冰者"
    parents:
      - "citadel:enter_sanctum"
    criteria:
      kills:
        trigger: "impulse:skill_kill"
        match:
          skill: "frost_moon_slash"
        target: 10
    grants:
      - citadel.tier2
```

- `parents`：可选前置成就列表，前置未完成前不能解锁本成就。
- `criteria`：成就的达成条件集合，支持按触发标签精确筛选（`match`）和按触发数值过滤（`filter`）。
- `grants`：解锁后自动赋予的游戏资格 ID（**写原始 ID，不要带 `cap:` 前缀**，也禁止通配符）。

::: warning 成就配置里不接受 `rewards.commands`
Charter 不在解锁时直接跑控制台命令（写入 `rewards.commands` 会在加载时报错），解锁只负责赋予资格与弹窗提示。装备穿戴、技能施放、合成配方与后续内容门禁都直接通过 `ach:` 或 `cap:` 资格控制。
:::

## 离线进度与备份

接入[个人结算](/plugins/fortune-events#progress)后，玩家在场次结束前离线也能收到已确认的进度。同一玩家的同一张回执只处理一次，重置成就不会让旧回执再次生效。

备份或恢复时，请同时保存 Tenon 中同一时点的 `charter` 和 `charter_progress`。单独回滚回执可能造成重复记账。

## 三种门禁前缀的区别（Crucible / Impulse / CraftRite 通用）

在装备、技能或配方的 `permission:` 字段里，前缀决定了判断方式：

| 配置写法 | 判断来源 | 说明 |
| --- | --- | --- |
| `server.vip` | Bukkit / LuckPerms | 普通行政权限，OP 与通配符按权限插件规则生效 |
| `ach:citadel:slay_guards` | Charter 成就 | 玩家是否已完成指定成就（OP 无法绕过） |
| `cap:citadel.tier2` | Charter 资格 | 玩家在当前世界是否拥有该资格（支持限时与显式拒绝） |

- 直接授予的资格优先于成就派生的资格；同一来源优先匹配当前世界，其次**拒绝优先**。
- 重置某条成就时，会自动回收该成就派生的资格；撤销直接覆盖后，会恢复其余仍有效的来源。

## 支持哪些自动计数触发器？

| 来源 | 触发器 ID | 触发时机 |
| --- | --- | --- |
| 原版 | `vanilla:player_join` / `vanilla:change_world` | 进服 / 切换世界 |
| 原版 | `vanilla:entity_kill` / `vanilla:level_up` | 击杀指定实体 / 升级 |
| 采集复核 | `vanilla:block_harvest` | 按来源、工具与结果筛选 |
| 原版 | `vanilla:block_break` / `vanilla:block_place` / `vanilla:craft_item` | 破坏方块 / 放置方块 / 合成物品 |
| 原版 | `vanilla:walk_under_water_cm` | 在水下沿地面步行累计距离（厘米） |
| Impulse | `impulse:skill_cast` / `impulse:skill_hit` / `impulse:skill_kill` | 释放技能 / 技能命中 / 技能击杀 |
| CraftRite / Habitat | 自定义 `charter-trigger` 或 `emit` 键 | 完成仪式、工坊合成或 Habitat 地点事件阶段切换 |

另外，也可以在 Impulse 规则里用 `charter:trigger`、`charter:complete`、`charter:grant` 主动推进进度或发放限时资格（见 [Impulse 规则与表达式](/plugins/impulse-rules)）。

## 在条件表达式与 Visor HUD 中读取

Charter 启用后可在 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实) 中直接使用以下布尔字段（同时支持 `self.*` 和 `target.*`，后缀直接写节点或成就 ID，**不带 `cap:` 或 `ach:`**）：

| 条件字段 | 判定说明 |
| --- | --- |
| `self.permission.<node>` | 查询 Bukkit 有效权限 |
| `self.capability.<node>` | 查询 Charter 当前世界的资格 |
| `self.achievement.<id>` | 查询指定成就是否已完成 |

装了 [Visor](/plugins/visor) 时，可以把成就进度直接绑定到 HUD：`charter:completed_count`、`charter:total_count`、`charter:completion_range`、`charter:points`。玩家可通过[成就入口](/player/achievements#achievements)查看进度。完整管理命令见 [指令与权限大全](/guide/commands#charter)。

## 采集来源与结果 {#harvest}

`vanilla:block_break` 只记录破坏事件。需要可信采集时使用 `vanilla:block_harvest`。在 `match` 按需指定 `world`、`material`、`origin`（natural、placed、unknown）、`game-mode`、`suitable-tool`、`provider`、`item` 与 `outcome`。结果区分移除（removed）、掉落（dropped）和交付（delivered）。自定义交付需在 `harvest.trusted-providers` 明确信任提供方。

`harvest.generation-worlds` 默认空列表。仅在能保证外部改图与回档操作同步使区块来源记录失效的世界中启用该项；只有启用后新生成且记录连续的区块才会判定为天然来源，无法保证时保持默认空列表即可。放置记录跨玩家保留。
