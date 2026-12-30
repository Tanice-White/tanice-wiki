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

想做「按快捷键在月相和日相之间切换」「每打中一次就充能发光、满 3 格放终结技」或者「会自己循环变色的法球」，直接在物品的 `components:` 下配置 `frames`（序列帧）和 `states`（多形态）就能实现。

## 选资源包 `.mcmeta` 还是选服务端 `frames`？

- **纯装饰动画**（比如剑身一直流动的呼吸灯、火焰闪烁）：直接用客户端资源包贴图的 `.png.mcmeta` 做动画最省流量、帧率也最顺滑。
- **跟着战斗状态变的模型**（比如打一刀充一格能量、满层换觉醒造型、切换形态同时改攻击力）：用这里的 `frames` 和 `states`，技能公式、Lore 占位符和套装/形态效果组都可以直接读取当前第几帧、处于哪个形态。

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

- **前缀自动**：适合按编号整齐命名的模型，插件会自动拼出 `rpg:charge_blade_0` 到 `_3`，并按 `cmd_float_start` 与 `cmd_float_step`（默认 `1.0`）自动递增；`count` 上限 `256`。
- **平行列表**：模型名字不连续时，把各帧的 `models`、`cmd_floats` 或 `cmd_strings` 直接列出来。
- **逐帧显式**：每一帧想单独控制 `item_model`、`custom_model_data`、`glint`、`dyed_color`、`tooltip_style`、`swing_animation` 或 `name` 时，用 `steps` 逐帧写。
- `loop`：到了最后一帧再推进时，是否回到第 `0` 帧（默认 `true`）；做充能槽时常设为 `false`，满了就停在最后一帧。
- `interval_ticks`：自动轮播间隔（`0..1200` tick）。写 `0` 表示**不会自己动**，只等你通过规则或命令手动切帧；写大于 `0` 则每隔对应 tick 自动跳下一帧（需在 `config.yml` 中保持 `features.timed-frames` 开启，否则停止自动轮播）。

## 多形态武器（`states:`）

如果切换形态不仅要换模型，还要同时**切换附带的属性、标签、手感与专属序列帧**（比如月相加暴击、日相加攻击），直接在 `components.states` 下以**形态名作为键**声明（不要套 `entries:` 包装；未指定形态时默认激活 `default` 或第一个形态）：

```yaml
eclipse_blade:
  material: netherite_sword
  name: "<aqua>日月双相刃 <gray>[{visual.state} #{visual.frame}]</gray></aqua>"
  unbreakable: true
  slots: [main_hand]
  components:
    clear_vanilla_attributes: true
    rarity: EPIC
    damage_resistant: "#minecraft:is_fire"
    states:
      lunar:
        name: "<aqua>日月双相刃 <gray>[月相 #{visual.frame}]</gray></aqua>"
        swing_animation: { type: WHACK, duration: 7 }
        attack_range: 4.0
        stats:
          crit_chance: { bucket: FLAT, value: 0.15 }
        tags: [stance.lunar]
        frames: { count: 4, model_prefix: "rpg:eclipse_lunar_", cmd_float_start: 100, loop: true }
      solar:
        name: "<gold>日月双相刃 <red>[日相 #{visual.frame}]</red></gold>"
        glint: true
        swing_animation: { type: STAB, duration: 5 }
        attack_range: 5.0
        stats:
          attack: { bucket: FLAT, value: 25 }
        tags: [stance.solar]
        frames: { count: 4, model_prefix: "rpg:eclipse_solar_", cmd_float_start: 200, loop: false }
```

每个形态下支持配置 `item_model`、`name`、`lore`、`glint`、`dyed_color`、`tooltip_style`、`custom_model_data`、`swing_animation`、`attack_range`、`equippable`、`frames`、`stats` 与 `tags`。切态时插件会自动撤回旧形态的属性和标签、挂上新形态的加成，并同步刷新名称和 Lore 中的 `{visual.state}`、`{visual.frame}` 与 `{stat.*}`。

如需在特定形态下挂载更复杂的常驻 Buff 或内联规则（甚至在资格不足时回退到其他效果），可以搭配 `plugins/Crucible/sets/` 的形态效果组（见 [创建物品 · 套装与形态效果](/plugins/crucible#套装与形态效果)）。

## 用按键、命中事件或管理命令切换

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

测试和调试阶段，管理员也可以直接用 `/crc item state <state> [player] [slot]` 与 `/crc item frame <frame|next|prev> [player] [slot]` 切换原版槽或扩展槽内物品的形态和帧号（切态仍受目标玩家对该物品的 `permission` 资格限制）。当 `config.yml` 中 `features.visual-edits: false` 时，上述 4 个规则动作与 `item state` / `item frame` 命令均被禁用。

## 在技能条件与伤害公式里读取当前形态

切完形态或充完能后，你可以在条件 `when:` 和伤害公式里直接判断武器当前的状态，做出「日相满 3 层充能才能放的大招」：

```yaml
rules:
  - trigger: left
    when: "item.state.solar == 1 && item.visual_frame >= 3"
    cast: zenith
  - trigger: left
    when: "item.state.solar == 1"
    cast: terra_blade
  - trigger: left
    cast: slash
```

- `item.state.<形态名>`：当前正在这个形态时为 `1`，否则为 `0`。
- `item.visual_frame`：当前停在第几帧（从 `0` 开始）。
- `item.visual_stage`：当前形态序号（未配置多形态时为 `-1`）。
