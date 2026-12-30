---
title: 召唤与剑阵
prev:
  text: 攻击形态与模板
  link: /plugins/impulse-delivery
next:
  text: 规则与表达式
  link: /plugins/impulse-rules
---

# 召唤与剑阵

想做类似泰拉棱镜、背后悬浮飞剑或自动护卫浮游炮的玩法，在技能里配一段 `summon:` 就能实现。召唤出来的飞剑会自动按队形跟着玩家，发现敌人后自动俯冲出击，并且会参考 [Lineage 阵营关系](/plugins/lineage) 自动跳过队友。召唤功能受 `impulse.yml` 的 `execution.summons`（须以 `targeting.collision: true` 为前提）控制；关闭后施放召唤技能仅在 `presentation.effects: true` 时播放一次待机特效预览，不创建实际召唤物、AI 或命中。

<WikiShot name="swords" caption="飞剑展开时的实机画面。长剑沿背后扇形排开，剑尖朝外。下方从三把飞剑开始配置。" />

## 做出第一组悬浮飞剑

先在 `plugins/Impulse/attacks/escort.yml` 定义召唤物使用的攻击模板，再在 `plugins/Impulse/skills/escort.yml` 中配置召唤技能（每次召出 2 把、同组上限 6 把）：

```yaml
# plugins/Impulse/attacks/escort.yml
escort_dash:
  type: projectile
  range: 18
  radius: 0.35
  max-targets: 3
  step:
    path:
      type: DASH_THROUGH
      duration: 6
      tracking: TRACK
      lock-ticks: 4
      overshoot: 1
      curve: { type: bowed, side: 0.5, up: 0.2 }
    contact: { once-per-target: true, accepted-only: true }
    impact: { formula: "attacker.spell_power * 0.9", tags: [damage.magic] }
```

```yaml
# plugins/Impulse/skills/escort.yml
escort:
  gate:
    cooldown: 40
    costs: { start: { mana: 25 } }
  drive: { mode: ONCE }
  summon:
    group: prism_guard
    mode: APPEND
    count: 2
    max-count: 6
    interval: 18
    windup: 6
    formation:
      frame: OWNER
      distribution:
        type: CIRCLE
        radius: 1.8
        up: 1.2
    attacks: [escort_dash]
```

- `group`：给这批飞剑起个分组名（不同主人可用同名组），用来算数量上限，以及后面按快捷键召回、驻守、移除、清空或指定集火。
- `count` / `max-count`：每次招几把，以及这一组最多同时存在几把（`max-count: 0` 表示不另设组上限，受全服 `policy.instances.max-per-world` 与 `work-per-world` 约束）。
- `mode`：可选 `TOGGLE`（默认，已有成员时免费清空）、`SPAWN`（已有成员时拒绝重复创建）或 `APPEND`（同技能追加成员，已有成员保留节奏与命中记录）。召唤物每次出手时会锁定当时的攻击者属性，途中换装只影响下一次出击。

## 排布队形（`formation:`）

飞剑平时待机时会按 `formation.distribution` 排布在玩家周围，内置 4 种排布方式（均写在 `formation.distribution` 下，使用局部坐标 `side`、`up`、`forward`）：

::: code-group
```yaml [圆环 CIRCLE]
formation:
  frame: OWNER
  distribution:
    type: CIRCLE
    radius: 2.0
    up: 1.4
    degrees-per-tick: 5
```

```yaml [横列 LINE]
formation:
  frame: OWNER
  distribution:
    type: LINE
    spacing: 0.9
    forward: -1.2
    up: 1.5
```

```yaml [扇翼 FAN]
formation:
  frame: OWNER
  distribution:
    type: FAN
    radius: 2.2
    angle: 130
    up: 1.4
    layers: 2
    layer-spacing: 0.8
    layer-rise: 0.5
```

```yaml [自定义点 POINTS]
formation:
  frame: OWNER
  distribution:
    type: POINTS
    points:
      - { side: -1.2, up: 1.6, forward: -0.8 }
      - { side: 0.0,  up: 2.1, forward: -1.0 }
      - { side: 1.2,  up: 1.6, forward: -0.8 }
```
:::

除了队形，还可以在 `formation:` 里微调参考系与运动手感：

- `frame`：可选 `OWNER`（随主人水平朝向）、`WORLD`（固定世界朝向）或 `INERTIAL`（按水平位移限速转向）。
- `follow`：飞剑跟随移动的 `rate`、`max-speed`、`acceleration`、`deceleration` 与 `turn-degrees`（或写 `rigid: true` 直接到位）。
- `recovery`：两招之间的位置锚点 `anchor`（`OWNER` 回槽、`TARGET` 保持距目标 `distance`、`HOLD` 原地停留）以及出招前 `pullback` 后撤蓄势。
- `recall`：失去目标或手动召回时的无伤归位方式（`path: LINEAR` / `ARC` / `TELEPORT` 与 `ticks`）。

## 做出错峰齐射与条件选招

如果多把飞剑同一帧一起冲出去会显得很乱，用 `stagger` 和 `stagger-order` 错开出手；同时可通过 `targeting` 控制感知与反击威胁，通过 `controller` 让飞剑按距离或血量切换招式：

```yaml
summon:
  group: prism_guard
  stagger: 4
  stagger-order: center_out
  interval: 20
  windup: 5
  burst: { count: 2, interval: 8 }
  on-loss: CANCEL
  targeting:
    origin: OWNER
    priority: RETALIATE
    memory-ticks: 60
    retaliate-on-neutral: true
    range: 16.0
    chase-range: 20.0
  attacks: [escort_dash, escort_arc]
  controller:
    type: distance
    within: 4
    near: escort_arc
    far: escort_dash
```

- `stagger` / `stagger-order`：相邻出发名次间隔的 tick 数（按攻击间隔取模保持均匀分布），次序可选 `index`、`nearest`、`random` 或 `center_out`。
- `interval` / `windup` / `burst`：每轮攻击间隔、出击前蓄势时间和单轮连击配置（`burst.count` 1–16，连击间隔 `burst.interval` 须容纳最长招式耗时）。
- `on-loss`：攻击途中目标失效时选 `CANCEL`（立即中断）或 `COAST`（沿原轨迹走完，接触仍复核关系与保护）。
- **威胁与反击判定（`targeting`）**：内置优先级 `priority` 可选 `FOCUS`（默认，优先主人集火）、`THREAT`（仅查候选对主人的主动敌意，主人对候选的敌意不会反向计入）、`RETALIATE`（优先近期对主人造成有效生命或护盾损失的攻击者，默认 `memory-ticks: 60`）与 `NEAREST`。开启 `retaliate-on-neutral: true` 后允许对向主人产生有效威胁的中立生物反击，停战与友方保护仍严格生效；`THREAT`、`RETALIATE` 与 `retaliate-on-neutral` 均需开启 `execution.threat`（以 `targeting.search: true` 为前提）。也可用 `filter`、`score`、`allocation` 与 `max-per-target` 自定义目标打分与分散锁定。
- **按条件选招（`controller`）**：支持 `type: distance` 简写或 `type: rules` 规则链（可读取 `distance`、`launches`、`threat`、`recent`、`target_health_ratio`、`target_buff`、`owner_resource`），省略则按 `attacks` 列表轮转。

## 常见召唤轨迹（`step.path:`）

| 路线名 | 飞出效果 | 适合做什么 |
| --- | --- | --- |
| `DASH_THROUGH` | 蓄力后直线或微弯（`curve: { type: bowed, ... }`）穿刺冲过目标 | 泰拉棱镜、穿心飞剑 |
| `ARC_AROUND` | 无伤切入后沿指定 `angle` 与 `planes` 倾角绕目标横扫 | 浮游镰刀、月牙飞刃 |

（回旋折返轨迹 `ARC_RETURN` 用于普通单次/引导投射技能，见 [攻击形态与模板](/plugins/impulse-delivery#3-飞行弹道-projectile)。）

## 在战斗中手动指挥剑阵

配合 [规则与表达式](/plugins/impulse-rules)，你可以给武器绑上「平砍集火」「按 `G` 键一键召回」「潜行左键收起剑阵」或「驻守原地」：

```yaml
rules:
  - trigger: hit
    focus: { duration: 120, group: prism_guard }
  - trigger: "visor:recall"
    recall: prism_guard
  - trigger: right
    when: "self.input.sneaking"
    clear: prism_guard
```

- `focus`：你平砍打中谁，剑阵就在接下来的 `duration` tick 里优先集火谁。
- `recall`：把飞出去的剑立刻叫回身边（驻守状态也会借此恢复跟随）。
- `remove` / `clear`：按最早/最新收回指定数量（`{ group: ..., count: 1, order: newest }`），或直接清空整组飞剑。
- `object: { op: guard, group: prism_guard }`：在技能规则中调用，可将剑阵的阵型与索敌中心固定在发令时的脚下与朝向，实现定点哨戒驻守。
