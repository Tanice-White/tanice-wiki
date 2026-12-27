---
title: 规则与表达式
prev:
  text: 召唤与剑阵
  link: /plugins/impulse-summon
next:
  text: CraftRite · 多方块与仪式
  link: /plugins/craftrite
---

# 规则与表达式

无论是「按左键放技能」「暴击时 50% 概率炸开冰环」「喝完药水回 30 滴血」还是「水下攻击额外消耗氧气」，全服都用同一套 `rules:` 写法。它可以写在三个地方：Crucible 物品里、Impulse 技能的命中段里，以及全局规则目录 `plugins/Impulse/rules/*.yml` 里。

## 写全局触发规则（`plugins/Impulse/rules/*.yml`）

如果不绑在某把特定武器上，而是想做成「只要身上带某个 Buff 就生效」或「全服实体通用」的被动效果，就写在 `plugins/Impulse/rules/*.yml` 里；常用动作可抽成模板放进 `plugins/Impulse/extensions/*.yml` 复用。

::: code-group
```yaml [跟着 Buff 生效]
diving_cost:
  source: { buff: diving }
  active-when: self.submerged
  rules:
    - trigger: attack_pulse
      consume: { air: 1 }
      required: true
```

```yaml [全服实体生效]
eclipse_crit_shatter:
  source: { entity: true }
  rules:
    - trigger: hit
      when: "self.buff.aura_eclipse.stacks >= 1 && event.critical && target.alive"
      chance: 0.5
      cast: frost_nova_zone
```

```yaml [复用效果模板]
# plugins/Impulse/extensions/recovery.yml
kind: effect
id: rpg:heal_small
type: impulse:resource
params: { id: hp, amount: 15 }
```
:::

- `source: { buff: <id> }`：只对带有该 Buff 的实体生效；配合 `active-when` 可在条件满足时自动挂上、不满足时自动撤回。
- `source: { entity: true }`：对所有实体的战斗事件生效，再通过 `when:` 精确过滤。
- `chance`：触发几率（`0..1` 小数或公式，默认 `1.0`）。

## 什么时候触发（`trigger:`）与作用于谁（`target:`）

默认作用于自己（`target: self`）。只有在战斗结算事件（`hit`、`kill`、`damaged`）中，才允许写 `target: hit` 将效果施加给对方。

| 触发时机 | 可写位置 | 支持 `target: hit` | 说明 |
| --- | --- | --- | --- |
| `left` / `right` / `visor:<key>` | 仅 Crucible 物品 | 否 | 按下鼠标左键、右键或自定义快捷键 |
| `equip` / `unequip` | 仅 Crucible 物品 | 否 | 穿上或脱下装备时 |
| `start` / `end` / `interrupt` | 通用 | 否 | 技能刚开始、正常收招或中途被打断时 |
| `attack_pulse` | 通用 | 否 | 每次攻击判定发出前；配 `required: true` 扣费不足即取消出刀 |
| `consume` | 通用 | 否 | 玩家真正吃完或喝完消耗品后 |
| `hit` | 通用 | 是 | 攻击命中敌人时（哪怕伤害全被护盾吸收也算命中） |
| `kill` | 通用 | 是 | 这一击击杀目标时（优先于 `hit` 执行） |
| `damaged` | 通用 | 是 | 自己受到伤害时（`target: hit` 指向攻击者） |

## 触发后可执行动作速查

```yaml
rules:
  - { trigger: damaged, when: "event.life_loss > 0", cast: counter_shield }
  - { trigger: hit, target: hit, buff: { id: frostbite, stacks: 1, duration: "item.frost_duration" } }
  - { trigger: consume, resource: { id: hp, amount: "item.heal_amount" } }
  - { trigger: attack_pulse, consume: { mana: 5, air: 1 }, required: true }
  - { trigger: "visor:stance", effect: { type: "crucible:cycle_state", states: [lunar, solar], reset_frame: true } }
  - { trigger: hit, effect: { type: "crucible:step_frame", delta: 1 } }
  - { trigger: kill, effect: { type: "charter:trigger", key: "custom:boss_kill", delta: 1 } }
  - { trigger: kill, effect: { type: "charter:complete", achievement: "citadel:slay_frost_queen" } }
  - { trigger: hit, effect: { type: "charter:grant", node: "zone.buff.frenzy", duration-ticks: 200, world-scoped: true } }
```

- `charter:grant` 中的 `node` 填不带 `cap:` 前缀的资格名，不会写入 Bukkit 权限，且禁止通配符。
- 规则支持多层派生技能联动，内置防死循环保护，避免互相触发卡服。

## 表达式变量字典

加减乘除与逻辑运算符见 [Tenon 公式语法](/plugins/tenon#公式语法)。含冒号或连字符的成就/资源 ID 可在规则同级写 `aliases: { example: "path:example" }` 后引用。

### 通用与跨插件共享事实（Tenon 条件）

| 变量名 | 类型 | 含义 |
| --- | --- | --- |
| `conditions.<名称>` | `boolean` | 引用 `plugins/Tenon/conditions/` 中定义的共享命名条件 |
| `world.time` / `world.raining` / `world.thundering` | `number` / `boolean` | 世界时间（`0..23999`）与下雨/雷暴状态 |
| `world.biome.<id>` / `world.dimension.<id>` | `boolean` | 所在生物群系或世界维度 |
| `self.sneaking` / `self.sprinting` / `self.submerged` / `self.level` | `boolean` / `number` | 潜行、疾跑、水下状态与经验等级（亦支持 `target.*`） |
| `self.stat.<属性ID>` / `self.resource.<资源ID>.current` | `number` | MythAttr 属性最终值与资源余额 |
| `self.buff.<BuffID>.stacks` / `self.tag.<标签名>` | `number` / `boolean` | MythAttr Buff 层数与实体标签 |
| `self.permission.<节点>` / `self.capability.<资格>` / `self.achievement.<成就>` | `boolean` | Bukkit 权限、Charter 资格与成就完成状态 |
| `self.progress.<成就>.<条件>` | `number` | Charter 指定成就条件的当前进度值 |
| `self.item.<槽位>.active` / `self.item.<槽位>.is.<物品ID>` | `boolean` | Crucible 指定槽位（`main_hand` 等）是否穿戴生效或为指定物品 |
| `relation.self` / `relation.ally` / `relation.neutral` / `relation.enemy` | `boolean` | Lineage 按 `self → target` 方向判定的关系 |

### 手中装备与战斗事件变量

| 变量名 | 类型 | 适用时机与含义 |
| --- | --- | --- |
| `item.<参数名>` | `number` | 装备规则与技能中：单件有效参数值（优先取强化覆写值） |
| `item.state.<形态名>` | `0 \| 1` | 当前处在该形态时为 `1`，否则为 `0` |
| `item.visual_frame` / `item.visual_stage` | `number` | 当前序列帧编号 / 多形态序号 |
| `action.rate` | `number` | 动作事件中：当前蓄力比例或攻速倍率 |
| `target.alive` | `boolean` | 命中/受击事件中：目标是否存活 |
| `event.life_loss` / `event.resource_loss` / `event.absorbed` | `number` | 本次实际扣血、资源损失与护盾吸收量 |
| `event.critical` / `event.killed` | `boolean` | 本次是否暴击 / 是否完成击杀 |
