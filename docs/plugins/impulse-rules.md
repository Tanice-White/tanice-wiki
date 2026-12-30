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

无论是「按左键放技能」「暴击时 50% 概率炸开冰环」「成功格挡后回复体力」「喝完药水回 30 滴血」还是「水下攻击额外消耗氧气」，全服都用同一套 `rules:` 写法。它可以写在三个地方：Crucible 物品里、Impulse 技能及其命中段里，以及全局规则目录 `plugins/Impulse/rules/*.yml` 里。

## 写全局触发规则（`plugins/Impulse/rules/*.yml`）

如果不绑在某把特定武器上，而是想做成「只要身上带某个 Buff 就生效」「吃到某个模板 ID 的物品触发」或「全服实体通用」的被动效果，就写在 `plugins/Impulse/rules/*.yml` 里；常用动作可抽成模板放进 `plugins/Impulse/extensions/*.yml` 复用。当 `impulse.yml` 设置 `execution.passive-rules: false` 时，本目录、`active-when`、`consume` 监听、原版伤害规则观测与非按键装备规则全部停用（仅保留 `left`、`right`、`visor:*` 按键触发）。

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

- `source: { buff: <id> }`：只对带有该 Buff 的实体生效；配合 `active-when` 可在条件满足时自动挂上（要求 Buff 模板为 `INDEPENDENT`、非持久且无互斥组/施加驱散）、不满足时自动撤回。
- `source: { item: <id> }`：仅支持 `trigger: consume`，按最终消费物品的模板 ID 匹配。
- `source: { entity: true }`：对所有实体的战斗事件生效，再通过 `when:` 精确过滤。
- `chance`：触发几率（`0..1` 小数或公式，默认 `1.0`）。

## 什么时候触发（`trigger:`）与作用于谁（`target:`）

默认作用于自己（`target: self`）。在接触与战斗结算事件（`contact`、`motion_contact`、`hit`、`kill`、`damaged`、`defense`）中，允许写 `target: hit` 将效果施加给对方。

| 触发时机 | 可写位置 | 支持 `target: hit` | 说明 |
| --- | --- | --- | --- |
| `left` / `right` / `visor:<key>` | 仅 Crucible 物品 | 否 | 按下鼠标左键、右键或自定义快捷键 |
| `equip` / `unequip` | 仅 Crucible 物品 | 否 | 穿上或脱下装备时 |
| `start` / `end` / `interrupt` | 技能 / Buff / 全局 | 否 | 技能刚开始、正常收招或中途被打断时 |
| `full_charge` / `release` / `launch` | 技能 / 物品 / Buff / 全局 | 否 | 蓄力首次蓄满、蓄力释放成功、每枚弹体或召唤物发射时 |
| `attack_pulse` | 技能 / 物品 / Buff / 全局 | 否 | 每次攻击判定发出前；配 `required: true` 扣费不足即跳过本轮投递 |
| `contact` | 仅技能 / 投递段内联 | 是 | `impact.operation: contact` 纯接触通过准入时 |
| `consume` | 物品 / Buff / 全局 | 否 | 玩家真正吃完或喝完消耗品后（下一 tick 复核取消与最终物品） |
| `hit` / `kill` | 通用 | 是 | 技能或原版攻击确认命中 / 确认击杀时（全额护盾吸收也算命中） |
| `damaged` | 物品 / Buff / 全局 | 是 | 自己确认受击时（`target: hit` 指向攻击者） |
| `defense` | 物品 / Buff / 全局 | 是 | 主动防御窗口产生已确认结果时（全挡只触发 `defense`，部分减免或失败还会触发 `hit`/`damaged`） |
| `combat_enter` / `combat_exit` | Buff / 全局 | 否 | 两个不同主体间产生有效生命或护盾损失时进战，超过 `combat-timeout-ticks` 后离战 |
| `motion_contact` / `motion_end` | 技能 / 物品 / Buff / 全局 | 仅 `motion_contact` | 受管位移首次接触实体、位移结束时 |
| `object_created` / `object_hit` / `object_destroyed` / `object_returned` / `object_expired` / `object_detonated` / `object_reflected` | 技能 / Buff / 全局 | 否 | 声明了 `object.group` 的战斗对象状态变化时（均以原施法者为主体） |

## 扣费成功分支、来源标记与次数限制（`then` / `limit` / `buff-change`）

需要「扣除资源或消耗指定来源的 Buff 标记成功后再执行奖励，失败时走备选招式」，或限制同一动作/脉冲/时间窗口内的触发次数时，可直接组合 `buff-change`、`consume`、`then`、`on-failure` 与 `limit`：

```yaml
rules:
  # 施加带显式来源的标记，单次脉冲对每个目标最多触发 1 次
  - trigger: hit
    target: hit
    buff: { id: mark, source: combo, stacks: 2, duration: 80 }
    limit: { scope: pulse, per-target: true }

  # 消耗 2 层己方 combo 来源标记，成功后回蓝并追击
  - trigger: hit
    target: hit
    buff-change: { id: mark, source: combo, consume: 2 }
    limit: { scope: action, per-target: true }
    then:
      - resource: { mana: 3 }
      - cooldown: { skill: dash, kind: ADJUST, ticks: -10 }
      - cast: follow_up

  # 扣费并按来源限频，余额不足走 on-failure
  - trigger: attack_pulse
    consume: { mana: 5, stamina: 1 }
    limit: { scope: source, count: 1, cooldown: 20 }
    then:
      - buff: { id: boost, duration: 40 }
    on-failure:
      - cast: failed_cost
```

- `buff-change`：按目标、施加者、Buff ID 与显式 `source` 定位本次运行中最近施加的己方贡献，支持四选一：`consume`（精确消耗活跃层数）、`revoke: true`（撤销该贡献）、`stacks`（精确增减层数）或 `duration`（增减独占有限计时器的剩余 tick）。
- `then` 与 `on-failure`：`then` 最多 8 项（支持 `buff`、`resource`、`cooldown` 及末尾一个 `cast`，可单独指定 `target: hit`）；`on-failure` 限一个独立 `cast`，仅在扣费或 Buff 操作失败时进入。输入规则与 `attack_pulse` 的 `required: true` 必付批次不支持 `then`、`on-failure` 与 `limit`。
- `limit`：`scope` 可选 `action`（按动作）、`pulse`（按投递段与脉冲）或 `source`（按 `cooldown` 指定的 `1..1200` tick 固定窗口），`count` 范围 `1..256`，可附加 `per-target: true` 按目标分别计数。

## 受管位移与战斗控制动作速查

```yaml
rules:
  # 基础战斗与资源
  - { trigger: damaged, when: "event.life_loss > 0", cast: counter_shield }
  - { trigger: hit, target: hit, buff: { id: frostbite, stacks: 1, duration: "item.frost_duration" } }
  - { trigger: consume, resource: { id: hp, amount: "item.heal_amount" } }
  - { trigger: attack_pulse, consume: { mana: 5, air: 1 }, required: true }
  # 动作打断、类别锁与冷却调整
  - { trigger: hit, target: hit, interrupt: { category: spell, priority: 3 } }
  - { trigger: hit, target: hit, block: { category: spell, ticks: 10 } }
  - { trigger: defense, when: "event.defended", cooldown: { skill: dash, kind: ADJUST, ticks: -10 } }
  # 受管位移（dash 前冲 / pull 牵引 / stop 急停）
  - { trigger: start, motion: { kind: dash, speed: 1.2, distance: 6, duration: 12, require-ground: true } }
  - { trigger: hit, target: hit, motion: { kind: pull, destination: point, x: 8, y: 64, z: -3 } }
  - { trigger: motion_end, when: "event.end.wall", buff: { id: stagger, duration: 6 } }
  # 战斗对象二次控制
  - { trigger: start, object: { op: detonate, group: mines, limit: 1 } }
  # Crucible 与 Charter 扩展效果
  - { trigger: "visor:stance", effect: { type: "crucible:cycle_state", states: [lunar, solar], reset_frame: true } }
  - { trigger: hit, effect: { type: "crucible:step_frame", delta: 1 } }
  - { trigger: kill, effect: { type: "charter:trigger", key: "custom:boss_kill", delta: 1 } }
  - { trigger: kill, effect: { type: "charter:complete", achievement: "citadel:slay_frost_queen" } }
  - { trigger: hit, effect: { type: "charter:grant", node: "zone.buff.frenzy", duration-ticks: 200, world-scoped: true } }
```

- **受管位移（`motion:`）**：`dash` 移动自身（默认 `destination: forward`，可选 `follow-pitch: true` 或 `point`），`pull` 牵引 `target: hit`（默认拉向施法者起步位置），`stop` 急停当前路径；支持 `speed`（`(0, 3.9]`）、`distance`（`(0, 256]`）、`duration`（`1..200`）、`priority`、`stop-on-entity`、`radius`、`max-targets`、`require-ground` 与 `landing-ticks`。单实体同时仅运行一条路径，位移经由正常速度仲裁，不豁免反作弊（纯表现关闭碰撞时拒绝 `stop-on-entity: true`）。
- **分服动作开关边界**：在 `impulse.yml` `execution` 中关闭对应项时会按动作类型拦截——`buff` / `buff-change` / `active-when` 受 `settlement.buffs` 控制，`resource` 受 `settlement.healing` 控制，`consume` 受 `settlement.costs` 控制，自身 `motion` 受 `movement.self` 控制，对他人 `motion` / `interrupt` / `block` 受 `movement.external` 控制，`object` 需开启 `targeting.search` 与 `collision`，`focus` / `recall` / `remove` / `clear` 受 `summons` 控制。
- **冷却调整（`cooldown:`）**：`kind` 可选 `ADJUST`（修改下次恢复 `ticks`）、`RESTORE`（恢复 `count` 次充能）、`RESET`（重置充能池）、`PAUSE` 与 `RESUME`，不影响独立的 `shared-cooldown`。
- `charter:grant` 中的 `node` 填不带 `cap:` 前缀的资格名，不会写入 Bukkit 权限，且禁止通配符。
- 规则支持多层派生技能联动（深度上限 4，同一根操作共享 32 次派生额度），内置防死循环保护。

## 表达式变量字典

加减乘除与逻辑运算符见 [Tenon 公式语法](/plugins/tenon#公式语法)。含冒号或连字符的成就/资源/技能 ID 可在规则同级写 `aliases: { example: "path:example" }` 后引用。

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
| `self.item.<槽位>.active` / `self.item.<槽位>.is.<物品ID>` | `boolean` | Crucible 指定原版槽位（`main_hand` 等）是否穿戴生效或为指定物品（支持 `target.*`） |
| `self.item.external.is.<物品ID>` / `self.item.set.<套装ID>` | `boolean` | Crucible 扩展装备槽是否生效指定物品 / 指定套装是否激活（支持 `target.*`） |
| `relation.self` / `relation.ally` / `relation.neutral` / `relation.enemy` | `boolean` | Lineage 按 `self → target` 方向判定的关系 |

### 手中装备与战斗事件变量

| 变量名 | 类型 | 适用时机与含义 |
| --- | --- | --- |
| `item.<参数名>` | `number` | 装备规则与技能中：单件有效参数值（叠加具名来源与强化覆写） |
| `item.counter.<计数器ID>` | `number` | 装备规则中：读取当前模板已声明的 Crucible 计数器余额（只读不扣费） |
| `item.state.<形态名>` | `0 \| 1` | 当前处在该形态时为 `1`，否则为 `0` |
| `item.visual_frame` / `item.visual_stage` | `number` | 当前序列帧编号 / 多形态序号 |
| `action.rate` | `number` | 动作事件中：当前蓄力比例或攻速倍率（原版攻击为 `1`） |
| `target.alive` | `boolean` | 接触/命中/受击事件中：目标是否存活 |
| `event.skill` / `event.vanilla` / `event.summon` / `event.projectile` | `boolean` | 动作与结算事件来源类型；按具体 ID 过滤用 `event.skill.<id>`、`event.source.<id>` |
| `event.root` / `event.derived` / `event.depth` | `boolean` / `number` | 是否原始操作、是否规则派生及派生层数 |
| `event.delivery.<id>` / `event.activation` / `event.pulse` / `event.charge` / `event.sequence` | `boolean` / `number` | 攻击段标识、激活序号、脉冲序号、蓄力比例与序列索引 |
| `event.life_loss` / `event.resource_loss` / `event.absorbed` | `number` | 结算事件：本次实际扣血、资源损失与护盾吸收量 |
| `event.critical` / `event.killed` / `event.shield_broken` / `event.tag.<id>` | `boolean` | 结算事件：是否暴击、击杀、耗尽至少一层护盾贡献、是否携带伤害标签 |
| `event.distance` / `event.angle` / `event.front` / `event.back` / `event.direction_known` | `number` / `boolean` | 结算事件：三维直线距离、相对受击者朝向水平夹角（`0..180°`）、前后判定与方向是否已知 |
| `event.defense` / `event.defended` / `event.defense_failed` / `event.prevented` | `boolean` / `number` | 主动防御事件：是否进入防御、是否成功、是否失败及扣盾前减免量；细分用 `event.defense.<结果>`、`event.defense_id.<窗口>`、`event.defense_failure.<原因>` |
| `event.end.<原因>` | `boolean` | 仅 `motion_end`：位移结束原因（`arrived`、`distance`、`landed`、`timeout`、`wall`、`entity`、`unsafe`、`stopped`、`replaced`、`blocked`、`invalid`、`cancelled`、`teleport`、`unloaded`） |
