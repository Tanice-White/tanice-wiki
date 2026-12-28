---
title: 属性与派生
prev:
  text: Strata · 预验收、激活与扩展
  link: /plugins/strata-deploy
next:
  text: 资源与动态流
  link: /plugins/mythattr-resources
---

# 属性与派生

MythAttr 用来给服务器添加自定义 RPG 属性（如攻击力、暴击率、法术强度、冰霜抗性），并决定这些属性之间如何联动、哪些属性需要同步到原版血量和移速上。属性配置都在 `plugins/MythAttr/stats.yml` 中完成。

## 在自定义页面查看个人属性

在 `config.yml` 的 `integrations.catalog` 选择公开字段，通过 [Tenon 数据目录](/plugins/tenon#catalog)读取 `mythattr.hud`。玩家需要 `mythattr.hud.self`，默认开放。修改后执行 `/mythattr reload`，用 `/mythattr lint` 检查注册状态。

## 添加属性、原版桥接与派生联动

在 `stats:` 下可直接写简写基础值，或展开配置 `base`、`min`、`max`、`vanilla_bridge` 以及 `derivations`：

```yaml
stats:
  attack: 10
  defense: 0
  damage_reduction: 0
  protection: 0
  projectile_protection: 0
  blast_protection: 0
  fall_protection: 0
  magic_resist: 0
  crit_chance: { base: 0.05, min: 0.0, max: 1.0 }
  max_hp: { vanilla_bridge: minecraft:max_health }
  move_speed: { vanilla_bridge: minecraft:movement_speed }
  strength:
    base: 5
    min: 0
    max: 100000
    derivations:
      - { to: attack, source: FINAL, bucket: FLAT, factor: 2.0 }
      - { to: max_hp, source: FINAL, bucket: FLAT, factor: 5.0 }
```

- 默认内置 `attack`、`defense`、`damage_reduction`、`protection`、`projectile_protection`、`blast_protection`、`fall_protection`、`magic_resist`、`fire_resist` 等常用战斗属性，并可在 `vanilla.yml` 中把原版药水、原版装备和附魔直接映射到这些统一属性上（详见 [伤害与原版接管](/plugins/mythattr-damage#让药水-装备和附魔提供属性-mythattr-vanilla-yml)）。
- `vanilla_bridge`：直接绑定原版属性键（如 `minecraft:max_health`、`minecraft:movement_speed`、`minecraft:armor`），玩家穿戴装备或获得 Buff 时会自动同步生效。每个原版键只绑定一次，无需再写固定基值。
- `derivations`：让源属性自动带动其他属性（如每点力量加 2 点攻击与 5 点生命上限）；`source: FINAL` 表示按结算后的最终值派生，`bucket` 决定加到目标属性的哪一档，`factor` 为换算系数。若配置成环，重载时会报错拦下。

## 四种加成是怎么叠算的？

当玩家同时穿着多件装备、身上又挂着多个 Buff 时，同一属性的加成按以下顺序合算，并最终限制在 `[min, max]` 范围内：

```text
最终面板 = ((基础值 + 所有 FLAT) × (1 + 所有 INC) × 各个 (1 + MORE) 连乘) + 所有 FINAL_FLAT
```

| 修饰类型 | 怎么算 | 平时用来配什么 |
| --- | --- | --- |
| `FLAT` | 直接加在基础值上 | 武器白字攻击、护甲基础防御 |
| `INC` | 所有百分比先相加，再一起乘 | 装备词条 `+15% 攻击`、普通增伤 Buff |
| `MORE` | 每个独立相乘（总增） | 狂暴姿态 `最终数值 ×1.25`、稀有词条 |
| `FINAL_FLAT` | 算完百分比后最后再加的固定值 | 不受百分比放大或缩小的固定加成 |

调试某位玩家的具体加成来源与派生链路，可使用 `/mythattr stat explain <目标> <属性ID>`（见 [指令与权限大全](/guide/commands#mythattr)）。

::: tip 修改数值定义后的联动重载顺序
在 `Crucible/items/` 与 `Habitat/actors/` 中引用了这里的属性时，修改 `stats.yml` 后先执行 `/mythattr reload` 并等待成功，联动插件会自动同步最新属性定义；如果同时改过装备或生物文件，再分别执行对应插件的校验与重载即可。
:::
