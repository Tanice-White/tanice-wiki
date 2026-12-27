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

想做类似泰拉棱镜、背后悬浮飞剑或自动护卫浮游炮的玩法，在技能里配一段 `summon:` 就能实现。召唤出来的飞剑会自动按队形跟着玩家，发现敌人后自动俯冲出击，并且会参考 [Lineage 阵营关系](/plugins/lineage) 自动跳过队友。

<WikiShot name="swords" caption="飞剑展开时的实机画面。长剑沿背后扇形排开，剑尖朝外。下方从三把飞剑开始配置。" />

## 做出第一组悬浮飞剑

下面配一个按一下就能在身旁召出 3 把环绕飞剑、上限最多 6 把的技能：

```yaml
summon_prism:
  gate:
    cooldown: 40
    costs: { start: { mana: 25 } }
  drive: { mode: ONCE }
  summon:
    group: prism_guard
    count: 3
    max-count: 6
    mode: ADD
    interval: 18
    windup: 6
    formation:
      type: CIRCLE
      radius: 1.8
      height: 1.2
    path:
      type: dash_through
      speed: 1.8
    impact:
      formula: "attacker.spell_power * 0.9"
      tags: [damage.magic]
```

- `group`：给这批飞剑起个分组名，用来算数量上限，以及后面按快捷键召回、清空或指定集火。
- `count` / `max-count`：每次招几把，以及这一组最多同时存在几把。
- `mode`：再次释放时是继续追加（`ADD`）还是替换掉旧的。召唤物每次出手时会锁定当时的攻击者属性，途中换装只影响下一次出击。

## 排布队形（`formation:`）

飞剑平时待机时会按设定好的队形浮在玩家周围，内置 4 种排布方式：

::: code-group
```yaml [圆环 CIRCLE]
formation:
  type: CIRCLE
  radius: 2.0
  height: 1.4
```

```yaml [横列 LINE]
formation:
  type: LINE
  spacing: 0.9
  back: 1.2
  height: 1.5
```

```yaml [扇翼 FAN]
formation:
  type: FAN
  radius: 2.2
  angle: 130
  height: 1.4
```

```yaml [自定义点 POINTS]
formation:
  type: POINTS
  points:
    - { x: -1.2, y: 1.6, z: -0.8 }
    - { x: 0.0,  y: 2.1, z: -1.0 }
    - { x: 1.2,  y: 1.6, z: -0.8 }
```
:::

除了队形，还可以在 `formation:` 里微调手感：

- `follow`：飞剑跟着玩家走时的平滑速度和拉回距离。
- `recovery`：冲出去打完一轮后，飞回队形的速度和过渡效果。
- `recall`：玩家手动按召回键时的归位速度。

## 做出错峰齐射的节奏感

如果 6 把飞剑同一帧一起冲出去会显得很乱，用 `stagger` 和 `stagger-order` 让它们依次错开几 tick 出击，观感会好很多：

```yaml
summon:
  group: prism_guard
  stagger: 4
  stagger-order: center_out
  interval: 20
  windup: 5
  burst: 2
  on-loss: RETARGET
  targeting:
    range: 16.0
```

- `stagger`：每两把飞剑之间错开多少 tick 出手。
- `stagger-order`：先派哪一把出去，可选 `index`（按召唤顺序）、`nearest`（离敌人最近优先）、`random`（随机）或 `center_out`（从剑阵正中间向两侧依次飞出）。
- `interval` / `windup` / `burst`：每轮攻击间隔、出击前蓄势时间和单轮连击次数。
- `on-loss`：冲到一半目标死了或跑远了怎么办（立刻转火下一个目标，还是先回阵）。

## 三种俯冲路线（`path:`）

| 路线名 | 飞出效果 | 适合做什么 |
| --- | --- | --- |
| `dash_through` | 蓄力后直线高速穿刺并冲过目标 | 泰拉棱镜、穿心飞剑 |
| `arc_around` | 走弧线从目标侧翼划过 | 浮游镰刀、月牙飞刃 |
| `arc_return` | 弧线打中后顺势画圈折返回到身旁 | 回旋盾刃、护卫浮游炮 |

## 在战斗中手动指挥剑阵

配合 [规则与表达式](/plugins/impulse-rules)，你可以给武器绑上「平砍集火」「按 `G` 键一键召回」「潜行右键收起剑阵」：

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
- `recall`：把飞出去的剑立刻叫回身边。
- `remove` / `clear`：按最早/最新收回指定数量，或直接清空整组飞剑。
