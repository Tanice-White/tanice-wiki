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

让玩家挖矿提升攻击力，达到 2 级后再选择偏向生存还是输出。经验和选择跟随玩家，更换装备不会重置进度。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、支持永久资源贡献事务的 [MythAttr](/plugins/mythattr) 和 Mastery。下例还需安装支持原版行为订阅的 [Charter](/plugins/charter)。首次启动后，`/mastery status` 显示 `skills=0` 属于正常情况。

## 从第一块铁矿到第一条成长路线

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

管理员执行 `/mastery reload`，等到 `Mastery ready`。从零经验开始，用 `/mastery show` 核对每一步。

| 累计挖掘 | 累计经验 | 等级 | 生效变化 |
| --- | --- | --- | --- |
| 10 块 | 20 | 1 | 攻击增加 0.25 |
| 30 块 | 60 | 2 | 攻击累计增加 0.5，可以选择路线 |
| 70 块 | 140 | 3 | 攻击累计增加 0.75，保留之前的选择 |

执行 `/mastery choose miner_guard` 增加 4 点生命上限。改选 `/mastery choose miner_power` 时，旧加成撤下，新路线额外提供 2 点攻击。两个节点共用 `mining_path`，同一时间只能选一个。要恢复到仅有等级加成的状态，执行 `/mastery revoke miner_power`。

::: tip 控制反复放矿的收益
原版破坏事件无法辨别方块是否天然生成。可在 `iron` 下与 `rate` 同级加入 `window: {millis: 60000, cap: 80}`，限制该来源每个 60 秒窗口的经验收益。需要按有效伤害成长时可参考[霜月圣殿示例](/guide/workflow#growth)。
:::

## 消耗物品永久强化

确认 [Crucible](/plugins/crucible) 已定义 `mastery_heart` 后，将下列内容另存为 `plugins/Mastery/definitions/heart.yml`。每次成功强化增加 2 点生命上限，每人最多 3 次。

```yaml
permanent:
  heart:
    item: mastery_heart
    limit: 3
    stats: {max_hp: 2}
```

`config.yml` 中的 `allow-low-value-use` 默认关闭。只在低价值场景开启，重载后由玩家手持物品执行 `/mastery use heart`。背包与成长数据分别保存，**请勿用于高价值物品**。遇到未确认操作，先由管理员执行 `/mastery inspect 玩家名` 核对操作号与背包记录，避免二次扣物。

## 在侧栏显示进度

安装 [Visor](/plugins/visor) 后，可把 `采矿等级  {mastery.mining.level}` 和 `累计经验  {mastery.mining.xp}` 加入侧栏文本。进度条绑定 `mastery.mining.progress`，取值为 0 到 1。用 `/visor binding inspect 玩家名 mastery.mining.progress` 检查订阅。

## 更新定义与排查

- `definitions/` 递归读取 YAML。同类 ID 跨文件唯一，校验失败时保留原定义。更改曲线按累计经验重算等级，不会重复发放已领取的节点奖励。
- 等级或资格不足时节点收益暂停，条件恢复后原选择重新生效。管理员可用 `/mastery set 玩家名 mining 60` 测试 2 级。该命令直接设置总经验，可能触发首次奖励。
- 普通经验默认每 2 秒合并写入，异常停服可能丢失最近一批。存储参数调整需要重启。涉及 [Fortune](/plugins/fortune) 的待审核奖励先核对原单，再按[管理指令](/guide/commands#mastery)处理。
