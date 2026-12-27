---
title: 原版合成扩展
prev:
  text: 工坊与批量队列
  link: /plugins/craftrite-stations
next:
  text: Fortune · 奖池、保底与掉落
  link: /plugins/fortune
---

# 原版合成扩展

日常的基础素材加工、压缩方块或过渡装备不需要专门搭祭坛。在 `plugins/CraftRite/recipes/` 里把 `mode` 设为原版模式，即可让 Minecraft 原版工作台、熔炉、高炉、烟熏炉、切石机与锻造台识别 `crucible:<物品ID>`、`pdc` 与权限门槛。

## 支持的原版工作站模式

| `mode` 取值 | 对应原版设施 | 说明与限制 |
| --- | --- | --- |
| `VANILLA_SHAPED` | 工作台（有序） | 支持 1×1 到 3×3 形状、`#标签` 与 `crucible:<id>` 精确校验 |
| `VANILLA_SHAPELESS` | 工作台（无序） | 材料摆在任意格子均可合成 |
| `VANILLA_FURNACE` | 普通熔炉 | 支持 `duration`（tick）与 `experience`；无玩家权限上下文 |
| `VANILLA_BLASTING` | 高炉 | 适合矿石与金属锭快速冶炼；无玩家权限上下文 |
| `VANILLA_SMOKING` | 烟熏炉 | 适合自定义食物烹饪；无玩家权限上下文 |
| `VANILLA_STONECUTTING` | 切石机 | 适合石材、符文石等单原料切分 |
| `VANILLA_SMITHING` | 锻造台 | 遵循原版基础物品组件继承，**基础槽与输出不支持 Crucible 独立实例** |

- 原版模式仅支持原版载体能兑现的每格单个输入与单一固定输出；需要多分支概率、扣金币/蓝量、复杂数量或 Crucible 独立实例锻造升级时，请改用 [工坊或仪式](/plugins/craftrite-stations)。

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

## 防冒充、权限拦截与重启生效规则

- **精确识别自定义物品**：只要原料写了 `crucible:<物品ID>`，在原版合成栏准备与提交瞬间都会校验真实 Crucible 实例指纹，普通改名物品无法冒充。
- **权限拦截**：配置了 `permission`（普通权限、`ach:` 或 `cap:`）的工作台/切石机配方，无权玩家摆齐材料时结果栏保持空白。
- **只在开服时注册**：增删或修改任何原版配方，或更改其引用的 Crucible 物品模板（含使用后剩余物）时，请先执行 `/crt lint` 确认无误，然后**重启服务器**生效；在线执行 `/crt reload` 遇到原版配方变动会提示 `restart required` 并拒绝整批，保留当前稳定运行的配置。
