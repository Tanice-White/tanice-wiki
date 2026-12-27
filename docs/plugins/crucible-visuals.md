---
title: 多形态与序列帧
prev:
  text: 原生组件
  link: /plugins/crucible-components
next:
  text: Impulse · 技能与按键
  link: /plugins/impulse
---

# 多形态与序列帧

想做「按 `R` 键在单手剑和巨剑之间切换」「每打中一次就充能发光、满 3 格放终结技」或者「会自己循环变色的法球」，直接在物品的 `components:` 下配置 `frames`（序列帧）和 `states`（多形态）就能实现。

## 选资源包 `.mcmeta` 还是选服务端 `frames`？

- **纯装饰动画**（比如剑身一直流动的呼吸灯、火焰闪烁）：直接用客户端资源包贴图的 `.png.mcmeta` 做动画最省流量、帧率也最顺滑。
- **跟着战斗状态变的模型**（比如打一刀充一格能量、满层换觉醒造型、切换形态同时改攻击力）：用这里的 `frames` 和 `states`，技能公式可以直接读到当前第几帧、处于哪个形态。

## 序列帧（`frames:`）的三种写法

按你的资源包模型命名习惯，下面三种写法任选一种即可：

::: code-group
```yaml [前缀自动]
components:
  frames:
    count: 4
    model_prefix: "rpg:charge_blade_"
    cmd_float_start: 100
    loop: true
    interval_ticks: 0
```

```yaml [平行列表]
components:
  frames:
    models:
      - "rpg:blade_idle"
      - "rpg:blade_warm"
      - "rpg:blade_hot"
    cmd_floats: [10, 11, 12]
    loop: false
```

```yaml [逐帧显式]
components:
  frames:
    loop: true
    interval_ticks: 6
    steps:
      - item_model: "rpg:orb_0"
        glint: false
      - item_model: "rpg:orb_1"
        glint: true
```
:::

三种写法怎么选：

- **前缀自动**：适合按编号整齐命名的模型，插件会自动拼出 `rpg:charge_blade_0` 到 `_3`，并自动递增 `cmd_float_start`。
- **平行列表**：模型名字不连续时，把各帧的模型名或 CMD 数值直接列出来。
- **逐帧显式**：每一帧想单独控制是否发光、换不同组件时，用 `steps` 逐帧写。
- `loop`：到了最后一帧再推进时，是否回到第 `0` 帧（默认 `true`）；做充能槽时常设为 `false`，满了就停在最后一帧。
- `interval_ticks`：自动轮播间隔（`0..1200` tick）。写 `0` 表示**不会自己动**，只等你通过规则手动切帧；写大于 `0` 则每隔对应 tick 自动跳下一帧。

## 多形态武器（`states:`）

如果切换形态不仅要换模型，还要同时**切换附带的属性和标签**（比如月相堆冰伤、日相堆暴击），就用 `states:`。切换时插件会自动把旧形态的属性卸掉、把新形态的属性加上，并立即刷新手里武器的外观：

```yaml
eclipse_blade:
  material: DIAMOND_SWORD
  name: "<white>蚀日双刃</white>"
  slots: [main_hand]
  stats:
    attack_damage: 14
  components:
    states:
      default: lunar
      entries:
        lunar:
          item_model: "rpg:eclipse_lunar"
          stats:
            frost_power: 20
          tags: [stance_lunar]
        solar:
          item_model: "rpg:eclipse_solar"
          glint: true
          stats:
            attack_damage: 6
            crit_chance: { bucket: INC, value: 0.2 }
          tags: [stance_solar]
```

你还可以给每个形态各自配一套独立的 `frames:`，让月相和日相分别拥有自己的充能动画。

## 用按键或命中事件来切换

在物品的 `rules:` 中调用下面 4 个内置动作，就能把玩家按键、普攻命中和形态/帧号串起来：

```yaml
rules:
  - trigger: "visor:stance"
    effect:
      type: "crucible:cycle_state"
      states: [lunar, solar]
      reset_frame: true

  - trigger: hit
    effect:
      type: "crucible:step_frame"
      delta: 1
```

| 动作名 | 常用参数 | 效果 |
| --- | --- | --- |
| `crucible:set_state` | `state`、`reset_frame`（可选） | 直接切到指定形态 |
| `crucible:cycle_state` | `states`（形态列表）、`reset_frame`（可选） | 在给定形态里按顺序轮换 |
| `crucible:set_frame` | `frame`（目标帧号） | 直接跳到指定那一帧 |
| `crucible:step_frame` | `delta`（步长，正数前进负数后退） | 向前或向后推进帧号 |

## 在技能条件与伤害公式里读取当前形态

切完形态或充完能后，你可以在条件 `when:` 和伤害公式里直接判断武器当前的状态，做出「日相满 3 层充能才能放的大招」：

```yaml
rules:
  - trigger: right
    when: "item.state.solar == 1 && item.visual_frame >= 3"
    cast: solar_supernova
```

- `item.state.<形态名>`：当前正在这个形态时为 `1`，否则为 `0`。
- `item.visual_frame`：当前停在第几帧（从 `0` 开始）。
- `item.visual_stage`：当前形态是 `entries` 里的第几个（没配多形态时为 `-1`）。
