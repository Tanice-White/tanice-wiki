---
title: 原生组件
prev:
  text: 继承与迁移
  link: /plugins/crucible-inherit
next:
  text: 多形态与序列帧
  link: /plugins/crucible-visuals
---

# 原生组件

Paper 26.2 原生支持大量新物品特性——比如自定义攻击距离、长枪突刺动作、用任意物品当盾牌格挡、把铁锭改成能戴在头上的装备、自定义喝药时间等等。Crucible 把这些能力全部接进了 `components:` 下，直接写 YAML 就能用。

## 隐藏原版绿字、稀有度与自定义模型数据

制作 RPG 装备最常配的一组选项：先清掉原版材质自带的「+7 攻击伤害」绿字，再定稀有度颜色、流光和提示框皮肤：

```yaml
royal_blade:
  material: iron_sword
  components:
    clear_vanilla_attributes: true
    rarity: EPIC
    glint: true
    tooltip_style: "rpg:royal"
    hide_tooltip: false
    custom_model_data:
      floats: [1001]
      strings: ["royal_v1"]
```

- `clear_vanilla_attributes`：清空原版绿字属性，避免和你的自定义 RPG 属性面板冲突。
- `rarity`：物品名称颜色稀有度，可选 `COMMON`（白）、`UNCOMMON`（黄）、`RARE`（青）、`EPIC`（紫）。
- `glint`：强制开启或关闭附魔流光特效。
- `tooltip_style`：使用资源包里的自定义提示框边框贴图。
- `custom_model_data`：支持直接写单个数字，或 1.21.4+/26.2 的四段模型数据格式：`floats`、`flags`、`strings`、`colors`。

皮革护甲、头颅和药水还能直接改染色、护甲纹饰和皮肤材质：

```yaml
knight_helm:
  material: leather_helmet
  components:
    dyed_color: "#2C3E50"
    armor_trim:
      pattern: "minecraft:silence"
      material: "minecraft:diamond"
```

```yaml
boss_trophy:
  material: player_head
  components:
    profile:
      name: "FrostQueen"
      texture: "eyJ0ZXh0dXJlcyI6eyJTS0lOIjp7InVybCI6Imh0dHA6Ly90ZXh0dXJlcy5taW5lY3JhZnQubmV0L3RleHR1cmUv..."
```

药水材质还可以加 `potion_color: "#38BDF8"` 改液体颜色。

## 调整武器挥砍动作与攻击距离

不同武器想要做出差异化手感——比如长枪捅得更远、巨剑挥得更慢、必须蓄满冷却才能挥刀——都在这里配：

```yaml
halberd:
  material: iron_sword
  components:
    swing_animation:
      type: STAB
      duration: 12
    attack_range:
      min_reach: 1.0
      max_reach: 4.5
      hitbox_margin: 0.3
    minimum_attack_charge: 0.5
```

- `swing_animation`：`type` 可选 `WHACK`（挥砍）、`STAB`（突刺）、`NONE`（无动作）；`duration` 控制挥动时长（`1..200` tick）。
- `attack_range`：可直接写单个数字（如 `attack_range: 4.5`），或展开配置 `min_reach`、`max_reach`、`min_creative_reach`、`max_creative_reach`、`hitbox_margin` 与 `mob_factor`。
- `minimum_attack_charge`：范围 `0..1`，限制冷却进度低于这个比例时挥不出攻击。

### 让任意武器能右键格挡

```yaml
tower_shield_sword:
  material: iron_sword
  components:
    blocks_attacks:
      block_delay_seconds: 0.1
      disable_cooldown_scale: 1.0
      angle: 90.0
      base: 0.0
      factor: 1.0
```

`blocks_attacks` 也可简写为 `true`，或按需指定 `block_sound`、`disable_sound`。此外还支持原版 `piercing_weapon`（穿透突刺武器，可简写为 `true` 或配置 `deals_knockback`、`dismounts`、`sound`、`hit_sound`）与 `kinetic_weapon`（动能冲刺武器，支持 `contact_cooldown_ticks`、`delay_ticks`、`forward_movement`、`damage_multiplier` 及 `damage_condition` / `knockback_condition` / `dismount_condition`）。

## 把普通物品改成穿戴装备或滑翔翼

通过 `equippable`，羽毛、宝石或自定义模型物品都能直接穿到盔甲槽上；再加上 `glider: true` 还能像鞘翅一样滑翔：

```yaml
frost_wings:
  material: feather
  components:
    equippable:
      slot: CHEST
      swappable: true
      damage_on_hurt: false
      asset_id: "rpg:frost_wings"
    glider: true
    max_damage: 600
    damage_resistant: "#minecraft:is_fire"
    break_sound: "minecraft:entity.item.break"
```

- `equippable` 还支持 `equip_sound`、`camera_overlay`、`dispensable` 与 `equip_on_interact`。
- `damage_resistant`：填入伤害标签（带 `#` 前缀，如 `#minecraft:is_fire`），让掉落在地上的物品不怕火烧岩浆。
- `max_damage`：自定义最大耐久值。

## 制作药水、食物与复活道具

加了 `consumable` 后，任何材质都能右键吃喝；再配合物品 `rules:` 里的 `trigger: consume`，就能做到喝完立刻回血、挂 Buff 或放技能：

```yaml
crimson_elixir:
  material: potion
  components:
    potion_color: "#EF4444"
    consumable:
      seconds: 1.2
      animation: DRINK
      particles: false
    food:
      nutrition: 2
      saturation: 1.5
      can_always_eat: true
    use_cooldown:
      seconds: 6.0
      group: "rpg:healing_potion"
    use_remainder: "crucible:empty_crystal_vial"
```

- `consumable`：支持直接写秒数，或展开填写 `seconds`、`animation`、`sound`、`particles`；`animation` 支持 12 种动作：`NONE`、`EAT`、`DRINK`、`BLOCK`、`BOW`、`SPEAR`、`CROSSBOW`、`SPYGLASS`、`TOOT_HORN`、`BRUSH`、`BUNDLE`、`TRIDENT`。
- `use_cooldown`：支持直接写秒数，或展开填写 `seconds` 与冷却分组 `group`。
- `use_remainder`：用完后退回的空瓶或剩余物品，可以写原版材质（如 `glass_bottle`），也可以写 `crucible:<物品ID>` 退回另一件自定义物品（可堆叠物品不能内嵌唯一单件 UUID 物品作为余物；关闭 `features.generation` 时，已有物品的余物仍可正常渲染）。
- `death_protection`：设为 `true` 让物品拥有类似不死图腾的免死效果。
- 若在 `config.yml` 中设置 `features.consumables: false`，所有带 Crucible ID 的物品都会被拦截吃喝事件（含原版食用），并关闭 `consume` 触发规则。

## 自定义挖掘工具

给自定义镐子、斧头配置基础挖掘速度与耐久损耗：

```yaml
mithril_pickaxe:
  material: diamond_pickaxe
  components:
    tool:
      default_mining_speed: 6.0
      damage_per_block: 1
      can_destroy_in_creative: true
```

## 可用组件总表

| 类别 | 支持的配置键 |
| --- | --- |
| 外观与提示栏 | `clear_vanilla_attributes`、`rarity`、`glint`、`tooltip_style`、`hide_tooltip`、`dyed_color`、`potion_color`、`custom_model_data`、`armor_trim`、`profile` |
| 穿戴、耐久与抗性 | `equippable`、`glider`、`max_damage`、`damage_resistant`、`break_sound` |
| 武器手感与格挡 | `swing_animation`、`attack_range`、`minimum_attack_charge`、`blocks_attacks`、`piercing_weapon`、`kinetic_weapon` |
| 消耗品与工具 | `consumable`、`food`、`use_cooldown`、`use_remainder`、`death_protection`、`tool` |
| 切换外观与多形态 | `frames`、`states`（见下一篇 [多形态与序列帧](/plugins/crucible-visuals)） |
