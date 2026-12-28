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
    thresholds: [100, 200, 300]
    points-per-level: 1
    sources:
      steps:
        event: vanilla:walk_under_water_cm
nodes:
  origin:
    skill: demo
    title: 起点
    level: 1
  north:
    skill: demo
    title: 分支甲
    description: 与分支乙互斥
    level: 1
    requires: {all: [origin]}
    group: branch
    cost: 1
    stats: {attack: 1}
  south:
    skill: demo
    title: 分支乙
    level: 1
    requires: {all: [origin]}
    group: branch
    cost: 1
    stats: {max_hp: 1}
  finish:
    skill: demo
    title: 汇合
    level: 2
    requires: {any: [north, south]}
    cost: 1
    stats: {max_hp: 2}
```

1. 在 `plugins/Mastery/config.yml` 根级设置 `tree-nodes: [origin, north, south, finish]`。服主执行 `/mastery reload`，等加载成功。玩家执行 `/mastery open` 打开成长页。自定义页面可在 [Studio 绑定动态对象](/plugins/parallax-workbenches#business-pages)，数据源填 `mastery.nodes`，KEY 选已公开节点。`selected` 表示已选，`active` 表示当前生效。
2. 升至一级，`origin` 自动生效。点 `north` 查看详情，预览后确认花 1 点。要实际开放戒指位，继续配置 [Custody 的单格条件](/plugins/custody#unlock-slot)。改选同组的 `south` 会退回 `north` 的 1 点再支付新选择，原来的戒指位随之锁定。
3. 升至二级，两个分支任一生效即可再花 1 点激活 `finish`。撤销分支后 `finish` 暂停生效，仍占 1 点。想退回这 1 点就再撤销 `finish`。

`points-per-level` 按技能单独计算，`cost` 是选择节点的花费，均默认 0。无组且零花费的节点满足条件自动生效。`requires.all` 要求列出的节点全部生效，`requires.any` 要求至少一个生效。两者可以同时写，不能循环引用。前置失效、降级后点数超支时，先检查已选但未生效的节点，再决定撤销或恢复资格。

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

安装 [Visor](/plugins/visor) 后，可把 `采矿等级  {mastery.mining.level}` 和 `累计经验  {mastery.mining.xp}` 加入侧栏文本。进度条绑定 `mastery.mining.progress`，取值为 0 到 1。

## 诊断与管理

- 执行 `/mastery reload`，等待 `Mastery ready`。用 `/mastery show` 核对经验，用 `/visor binding inspect 玩家名 mastery.mining.progress` 检查订阅。消耗未确认时执行 `/mastery inspect 玩家名` 核对。

- `definitions/` 递归读取 YAML。同类 ID 跨文件唯一，校验失败时保留原定义。更改曲线按累计经验重算等级，不会重复发放已领取的节点奖励。
- 等级或资格不足时节点收益暂停，条件恢复后原选择重新生效。管理员可用 `/mastery set 玩家名 mining 60` 测试 2 级。该命令直接设置总经验，可能触发首次奖励。
- 普通经验默认每 2 秒合并写入，异常停服可能丢失最近一批。存储参数调整需要重启。涉及 [Fortune](/plugins/fortune) 的待审核奖励先核对原单，再按[管理指令](/guide/commands#mastery)处理。
