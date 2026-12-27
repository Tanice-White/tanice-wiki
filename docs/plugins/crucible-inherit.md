---
title: 继承与迁移
prev:
  text: 创建物品
  link: /plugins/crucible
next:
  text: 原生组件
  link: /plugins/crucible-components
---

# 继承与迁移

服务器里的装备一多，几十把巨剑往往有一样的槽位、一样的挥砍手感和一样的左键平砍技能。如果每件都复制粘贴一遍，以后要统一改冷却或改手感会非常痛苦。你可以用**模板继承**省掉重复配置，用**版本迁移**让玩家背包里的老装备一键同步最新改动。

## 让同系列装备共用一个父模板

先写一个带 `template: true` 的基础模板，再让具体武器用 `extends` 继承它。标了 `template: true` 的模板只用来给别的物品继承，不会被误发给玩家。

```yaml
base_greatsword:
  template: true
  material: DIAMOND_SWORD
  slots: [main_hand]
  unbreakable: true
  components:
    clear_vanilla_attributes: true
    swing_animation: { type: WHACK, duration: 14 }
  rules:
    - trigger: left
      cast: greatsword_cleave

frost_greatsword:
  extends: base_greatsword
  name: "<aqua>凛冬巨剑</aqua>"
  stats:
    attack_damage: 22
  rules:
    - trigger: right
      cast: frost_quake
```

支持多层继承（比如 `基础武器` → `基础巨剑` → `凛冬巨剑`）。如果不小心写成互相继承的死循环，重载时控制台会直接报错提醒你。

## 子物品和父模板怎么合并？

| 配置项 | 合并方式 | 说明 |
| --- | --- | --- |
| 材质、名字、Lore、模型等单项字段 | 子物品覆盖父模板 | 子物品写了就用子物品的，没写就沿用父模板 |
| `stats`、`params`、`metadata`、`components` | 按键合并 | 父模板里的键保留，同名键按子物品的数值覆盖 |
| `tags`、`buffs`、`slots` | 合并或替换 | `tags` 和 `buffs` 自动合并去重；子物品写了 `slots` 则替换父模板槽位 |
| `rules`（技能与触发规则） | 默认追加 | 默认父模板规则在前、子物品规则接在后面 |

如果某把特殊武器不想要父模板自带的技能规则，加上 `inherit_rules: false` 就能完全重写：

```yaml
cursed_greatsword:
  extends: base_greatsword
  inherit_rules: false
  name: "<dark_purple>禁忌魔剑</dark_purple>"
  rules:
    - trigger: left
      cast: void_rend
```

## 改了配置后，怎么更新玩家背包里的老装备？

开服运营时经常会调整武器名字、Lore 文案、模型或手感。每件物品默认版本号是 `version: 1`，只要你想让玩家手里已经发出去的老装备跟着更新，把配置里的 `version` 加 1 就行：

```yaml
frost_greatsword:
  extends: base_greatsword
  version: 2
  name: "<aqua>凛冬巨剑</aqua>"
  stats:
    attack_damage: 26
  params:
    frost_bonus: 15
```

当玩家重新进服、切到这件装备，或者管理员执行迁移指令时，Crucible 会自动帮玩家把老装备刷新到最新版本：

- **会自动更新的内容**：新的名称、Lore、模型、原版组件、默认属性和技能规则。
- **不会丢失的内容**：玩家自己洗出来的强化/覆写参数、武器当前切到的形态、当前序列帧进度，以及原有的耐久损耗。

::: tip 什么时候需要把 `version` 加 1？
如果只是调了属性数值、标签、Buff 或技能触发规则，直接重载就会对在线玩家生效，不用改版本号；但只要改了**会印在物品本身上的东西**（名字、Lore、模型、`components`），就记得把 `version` 加 1，这样老装备才会同步刷新外观。
:::
