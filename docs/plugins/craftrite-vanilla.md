---
title: 原版合成扩展
prev:
  text: 工坊与批量队列
  link: /plugins/craftrite-stations
next:
  text: Mastery · 熟练度与成长
  link: /plugins/mastery
---

# 原版合成扩展

日常的基础素材加工、压缩方块或过渡装备不需要专门搭祭坛。在 `plugins/CraftRite/recipes/` 里把 `mode` 设为原版模式，即可让 Minecraft 原版工作台、熔炉、高炉、烟熏炉、切石机与锻造台识别 `crucible:<物品ID>`、`pdc` 与权限门槛。

## 支持的原版工作站模式

| `mode` 取值 | 对应原版设施 | 说明与限制 |
| --- | --- | --- |
| `VANILLA_SHAPED` | 工作台（有序） | 支持 1×1 到 3×3 形状、`#标签`、`any-of` 与 `crucible:<id>` 精确校验；独立实例成品限每次 1 件 |
| `VANILLA_SHAPELESS` | 工作台（无序） | 材料摆在任意格子均可合成（1 至 9 格）；独立实例成品限每次 1 件 |
| `VANILLA_FURNACE` | 普通熔炉 | 单格输入，支持 `duration`（tick）与 `experience`；无玩家权限上下文；独立实例成品需空结果槽 |
| `VANILLA_BLASTING` | 高炉 | 适合矿石与金属锭快速冶炼；无玩家权限上下文；独立实例成品需空结果槽 |
| `VANILLA_SMOKING` | 烟熏炉 | 适合自定义食物烹饪；无玩家权限上下文；独立实例成品需空结果槽 |
| `VANILLA_STONECUTTING` | 切石机 | 单原料切分，**仅支持静态成品**（不可签发独立实例） |
| `VANILLA_SMITHING` | 锻造台 | 按 `template`、`base`、`addition` 指定输入，遵循原版基础物品组件继承，**仅支持静态成品，且基础槽与输出均不支持 Crucible 独立实例** |

- **输入与功能边界**：
  - 原版模式均为每格单个输入（`amount: 1`）与单一固定输出；不支持工坊费用（`costs`）、`batch`、`expression`、`world`、`priority`、`processing-cue`、`input.container`、`use: KEEP`、`outputs.from`、`changes` 以及命令、世界改写、触发器、特效等额外动作。
  - 原版载体允许用 `any-of` 指定同格候选，但候选项仅支持普通原版材料（`minecraft:`）与原版物品标签（`#minecraft:`），不能附带 `params`/`pdc`/`state`/`tags` 谓词。
  - 单独的动态 Crucible 实例输入需要 **Paper 26.2** 的谓词支持；在 **Paper 26.1.2** 上仅支持可精确匹配的静态模板。
  - 需要多分支概率、扣金币/蓝量、复杂数量或 Crucible 独立实例改造升级时，请改用 [工坊或仪式](/plugins/craftrite-stations)。

## 示例：原版工作台与熔炉配方

::: code-group
```yaml [工作台有序]
compact_obsidian:
  mode: VANILLA_SHAPED
  permission: "cap:recipe.compact_obsidian"
  input:
    layout:
      - "OOO"
      - "OCO"
      - "OOO"
    ingredients:
      O: { item: minecraft:obsidian, amount: 1 }
      C: { item: "crucible:frost_shard", amount: 1 }
  results:
    - id: crying_obsidian
      weight: 1
      outputs:
        - { item: "crucible:frost_core", amount: 1 }
```

```yaml [原版熔炉]
quick_charcoal:
  mode: VANILLA_FURNACE
  duration: 60
  experience: 0.35
  input:
    ingredients:
      src: { item: "#minecraft:logs", amount: 1 }
  results:
    - id: charcoal
      weight: 1
      outputs:
        - { item: minecraft:charcoal, amount: 2 }
```
:::

## 防冒充、独立成品交付与重启生效规则

- **精确识别自定义物品**：只要原料写了 `crucible:<物品ID>`，在原版合成栏准备与提交瞬间都会校验真实 Crucible 实例指纹，普通改名物品无法冒充。
- **独立实例成品连续制作保护**：在原版工作台制作 Crucible 独立实例成品时，Shift 连续合成会逐件核验实际扣料、背包空位与余料并签发独立实例；为避免绕过校验，独立实例成品不支持 `Ctrl+Q` 整组连续丢弃。熔炉类设施产出独立实例时要求结果槽为空。
- **权限拦截**：配置了 `permission`（普通权限、`ach:` 或 `cap:`）的工作台/切石机/锻造台配方，无权玩家摆齐材料时结果栏保持空白（熔炉、高炉、烟熏炉不支持 `permission`）。
- **只在开服时注册与独立开关**：增删或修改任何原版配方、更改其引用的 Crucible 物品模板（含使用后剩余物）或引用的原版物品标签成员，或在 `config.yml` 中切换 `features.vanilla-recipes`（默认 `true`，独立于 `new-orders`；设为 `false` 时完全跳过本插件原版配方的注册与事件监听）时，请先执行 `/crt lint` 确认无误，然后**重启服务器**生效；在线执行 `/crt reload` 遇到原版配方或 `features` 变动会提示需要重启并拒绝整批，保留当前稳定运行的配置。
