---
title: Mastery · 熟练度与成长
prev:
  text: CraftRite · 原版合成扩展
  link: /plugins/craftrite-vanilla
next:
  text: Custody · 保管与装备槽
  link: /plugins/custody
---

# Mastery · 熟练度与成长

[服主接入示例](/guide/workflow#setup) · [无指令玩家指南](/player/start#start)

让玩家挖矿提升攻击力，达到 2 级后再选择偏向生存还是输出。经验和选择跟随玩家，更换装备不会重置进度。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、支持永久资源贡献事务的 [MythAttr](/plugins/mythattr) 和 Mastery。下例还需安装支持原版行为订阅的 [Charter](/plugins/charter)。首次启动后，状态中显示 `skills=0` 属于正常情况。

## 独立示例 · 按破坏事件成长

以下示例只看破坏事件，包含玩家放置的矿石。需要天然来源及有效掉落请使用[采集示例](/guide/workflow#setup)，两者使用相同技能 ID，请勿同时安装。

将以下内容保存为 `plugins/Mastery/definitions/mining.yml`。示例使用 MythAttr 的 `attack` 和 `max_hp` 属性。

```yaml
skills:
  mining:
    thresholds: [20, 60, 140]
    sources:
      iron:
        event: vanilla:block_break
        subjects: [minecraft:iron_ore, minecraft:deepslate_iron_ore]
        rate: 2
    per-level:
      stats: {attack: 0.25}

nodes:
  miner_guard:
    skill: mining
    level: 2
    group: mining_path
    stats: {max_hp: 4}
  miner_power:
    skill: mining
    level: 2
    group: mining_path
    stats: {attack@flat: 2}
```

加载完成后从零经验开始，在成长页核对每一步。

| 累计挖掘 | 累计经验 | 等级 | 生效变化 |
| --- | --- | --- | --- |
| 10 块 | 20 | 1 | 攻击增加 0.25 |
| 30 块 | 60 | 2 | 攻击累计增加 0.5，可以选择路线 |
| 70 块 | 140 | 3 | 攻击累计增加 0.75，保留之前的选择 |

在成长页预览并确认 `miner_guard` 增加 4 点生命上限。改选 `miner_power` 时，旧加成撤下，新路线额外提供 2 点攻击。两个节点共用 `mining_path`，同一时间只能选一个。要恢复到仅有等级加成的状态，预览并确认撤销 `miner_power`。

::: tip 控制反复放矿的收益
原版破坏事件无法辨别方块是否天然生成。可在 `iron` 下与 `rate` 同级加入 `window: {millis: 60000, cap: 80}`，限制该来源每个 60 秒窗口的经验收益。需要按有效伤害成长时可参考[霜月圣殿示例](/guide/workflow#growth)。
:::

## 让玩家在天赋树中分配点数 {#tree}

这是一份独立的配置示例。已安装 Mastery 的 `examples/tree` 时，请只保留一套 `demo` 定义。沉星湖测试服仍按自己的水下行走规则成长。

将以下内容保存到 `plugins/Mastery/definitions/tree.yml`。示例需要 Charter 提供水下步行统计，累计 100 厘米得 1 级，累计 200 厘米得 2 级。游泳不计。

```yaml
skills:
  demo:
    thresholds: [100, 200, 300, 400, 500]
    points-per-level: 1
    sources:
      step: {event: vanilla:walk_under_water_cm}

nodes:
  origin:
    skill: demo
    level: 1
    title: 潮汐之源
    icon: minecraft:heart_of_the_sea
    description: 达到一级时自动生效
  north:
    skill: demo
    level: 1
    title: 破浪锋刃
    icon: minecraft:iron_sword
    description: 与珊瑚庇护互斥
    group: branch
    cost: 1
    requires: {all: [origin]}
    stats: {attack: 1}
  south:
    skill: demo
    level: 1
    title: 珊瑚庇护
    icon: minecraft:nautilus_shell
    description: 与破浪锋刃互斥
    group: branch
    cost: 1
    requires: {all: [origin]}
    stats: {max_hp: 1}
  finish:
    skill: demo
    level: 2
    title: 星海回响
    icon: minecraft:nether_star
    description: 任一分支生效后可选
    cost: 1
    requires: {any: [north, south]}
    stats: {max_hp: 2}
  frost:
    skill: demo
    level: 2
    title: 霜潮
    icon: minecraft:prismarine_crystals
    description: 破浪锋刃生效时可学，改选另一条路线后会暂停生效，直到恢复前置或主动退还此节点。
    cost: 1
    requires: {all: [north]}
    stats: {attack: 1}
  light:
    skill: demo
    level: 2
    title: 明珠
    icon: minecraft:ender_pearl
    description: 珊瑚庇护生效时可学
    cost: 1
    requires: {all: [south]}
    stats: {max_hp: 1}
  abyss:
    skill: demo
    level: 3
    title: 深渊之眼
    icon: minecraft:ender_eye
    description: 星海回响生效时可学
    cost: 1
    requires: {all: [finish]}
    stats: {max_hp: 2}
```

1. 在 `plugins/Mastery/config.yml` 根级设置 `tree-nodes: [origin, north, south, finish, frost, light, abyss]` 和 `menu-page: talents`。执行 `/mastery reload`，等待 `Mastery ready`。只有列出的节点会提供给编辑器。
2. 在 [Studio 绑定动态对象](/plugins/parallax-workbenches#business-pages)，选择 `mastery.nodes` 的 `north`。让卡片读取 `name`、`desc`、`icon`、`stateLabel` 和 `benefit`，布局和连线留在页面里。切换为 `south` 后应显示珊瑚庇护和鹦鹉螺壳。定义改动后重载，在线页面会收到刷新通知，离线预览需重新导入最新目录。
3. 将学习按钮绑定为玩家指令 `/mastery choose {row.key}`，撤销按钮使用 `/mastery revoke {row.key}`。两条指令都直接提交，按返回结果提示，再读取实际点数 `points` 和当前状态。需要预览确认时，用 `/mastery book` 打开原版菜单。
4. 页面发布为 `screen:talents`。玩家执行 `/mastery open`，没有配套客户端或页面时打开原版菜单。若使用自定义页面，只需同步修改 `menu-page`。留空可关闭通用页。
5. 在水下踩地走 1 格，潮汐之源自动生效。学习破浪锋刃后，继续走到累计 2 格，再学习星海回响。撤销破浪锋刃，星海回响应保持已选（`selected`）并暂停生效（`active` 为假），仍占用 1 点。改学珊瑚庇护后，星海回响重新生效。

## 消耗物品永久强化

确认 [Crucible](/plugins/crucible) 已定义 `mastery_heart` 后，将下列内容另存为 `plugins/Mastery/definitions/heart.yml`。每次成功强化增加 2 点生命上限，每人最多 3 次。

```yaml
permanent:
  heart:
    item: mastery_heart
    limit: 3
    stats: {max_hp: 2}
```

`config.yml` 中的 `allow-low-value-use` 默认关闭。只在低价值场景开启，重载后由玩家手持物品在成长页预览并确认消耗。背包与成长数据分别保存，**请勿用于高价值物品**。遇到未确认操作，请先核对操作号与背包记录，避免二次扣物。

## 在侧栏显示进度

在 [Visor](/plugins/visor) 中选取集合 `mastery.skills` 的 `mining` 行。等级文字读 `level`，累计经验读 `xp`，进度条读 `progress`（0 到 1）。升级后 `level_up` 为真，持续 40 个服务端 tick。

## 诊断与管理

- 执行 `/mastery reload`，等待 `Mastery ready`。用 `/mastery show` 核对经验，核对页面中的 `mining` 行是否同步更新。消耗未确认时执行 `/mastery inspect 玩家名` 核对。

- `definitions/` 递归读取 YAML。同类 ID 跨文件唯一，校验失败时保留原定义。更改曲线按累计经验重算等级，不会重复发放已领取的节点奖励。
- 等级或资格不足时节点收益暂停，条件恢复后原选择重新生效。管理员可用 `/mastery set 玩家名 mining 60` 测试 2 级。该命令直接设置总经验，可能触发首次奖励。
- 普通经验默认每 2 秒合并写入，异常停服可能丢失最近一批。存储参数调整需要重启。涉及 [Fortune](/plugins/fortune) 的待审核奖励先核对原单，再按[管理指令](/guide/commands#mastery)处理。
