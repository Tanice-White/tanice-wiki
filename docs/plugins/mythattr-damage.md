---
title: 伤害与原版接管
prev:
  text: Buff 效果
  link: /plugins/mythattr-buffs
next:
  text: Charter · 成就与资格
  link: /plugins/charter
---

# 伤害与原版接管

在生态分工中，**原版药水/装备/附魔到统一属性的映射、药水接管与实体排除**由 `MythAttr` 负责（`plugins/MythAttr/config.yml` 首次启动自动生成，`vanilla.yml` 按需自行创建），而**玩家近战输入公式、分类型与混合伤害结算、主动防御窗口、原版战斗附魔与区域保护策略**统一归口在 `plugins/Impulse/damage.yml`。

## 让药水、装备和附魔提供属性（`MythAttr/vanilla.yml`） {#让药水-装备和附魔提供属性-mythattr-vanilla-yml}

在 `plugins/MythAttr/vanilla.yml` 的 `mappings:` 下，可以把原版药水、原版武器/护甲与原版附魔直接映射到 `stats/` 下注册好的统一属性（`level * 系数` 按当前药水等级或附魔等级计算，系数可为负；在 `config.yml` 中设置 `execution.vanilla-inputs: false` 时会停用本节采样）：

```yaml
mappings:
  exclude_material_if: ['crucible:id']
  potions:
    minecraft:strength: { modifiers: { attack: 'level * 3' } }
    minecraft:weakness: { modifiers: { attack: 'level * -4' } }
    minecraft:resistance: { modifiers: { damage_reduction: 'level * 0.2' } }
    minecraft:fire_resistance: { modifiers: { fire_resist: 1 } }
  equipment:
    minecraft:iron_sword: { slots: [main_hand], modifiers: { attack: 5 } }
    minecraft:diamond_chestplate: { slots: [chest], modifiers: { defense: 8 } }
  enchantments:
    minecraft:sharpness: { slots: [main_hand], modifiers: { attack: 'level * 1' } }
    minecraft:protection: { slots: [head, chest, legs, feet], modifiers: { protection: 'level * 0.04' } }
```

- `exclude_material_if: ['crucible:id']`：遇到带指定数据键的物品时跳过原版底材加成，防止 [Crucible](/plugins/crucible) 自定义武器既加模板属性又重复叠原版铁剑/钻剑攻击；符合槽位的锋利、保护等附魔以及当前药水仍正常计入。
- `equipment` 与 `enchantments` 须填 `slots`（`main_hand`、`off_hand`、`head`、`chest`、`legs`、`feet`）；多件装备自动叠加。
- 药水映射读取实体当前有效药水状态，到期或喝牛奶后自动撤销。换装或获得药水后，投射物与召唤物发射时会锁定发射瞬间的攻击者属性，飞行途中换装或效果结束不会改写已发出的那一击。

## 拦截、缩放或转译原版药水（`MythAttr/vanilla.yml`）

不想让原版力量药水或剧毒破坏 RPG 数值平衡时，可在 `plugins/MythAttr/vanilla.yml` 的 `potions.rules` 中逐个放行、禁用、缩放，或转译为 MythAttr 自定义 Buff（`buff` 填已经在 `buffs/` 下注册好的 Buff ID；本节受 `config.yml` 的 `execution.potion-rules` 控制，使用 `TRANSLATE` 且 `potion-rules: true` 时须保持 `execution.buff-applications: true`；关闭 `execution.non-players` 时仅作用于玩家）：

```yaml
potions:
  disable-all: false
  strip-denied-on-join: true
  rules:
    minecraft:strength:
      action: TRANSLATE
      buff: battle_focus
      stacks-per-level: 1
    minecraft:poison:
      action: MODIFY
      duration-multiplier: 0.5
      max-amplifier: 1
    minecraft:invisibility: DENY
```

| `action` 选项 | 效果 |
| --- | --- |
| `ALLOW` | 保持原版效果不变 |
| `DENY` | 直接拦截，饮用或溅射不生效（配合 `strip-denied-on-join: true` 进服自动清理残留） |
| `MODIFY` | 保留原版药水，但按 `duration-multiplier` 与 `max-amplifier` 缩减时长与等级上限 |
| `TRANSLATE` | 拦截原版药水，按 `stacks-per-level` 转换为指定的 MythAttr 自定义 Buff；原版药水被拦截后不再存在，不会与 `mappings.potions` 重复叠加 |

## 单一伤害与分类型混合伤害（`Impulse/damage.yml`） {#单一伤害与分类型混合伤害-impulse-damage-yml}

启用 [Impulse](/plugins/impulse) 完整战斗模式（或开启了 `targeting.search`、`settlement.damage`、`movement.external` 任意一项）前，必须先在 `MythAttr/stats/` 定义生命资源（`max_stat` 绑定 `minecraft:max_health`）并在 `MythAttr/config.yml` 将 `health_bar.resource` 设为该资源 ID；未绑定时 Impulse 会拒绝启动，单独设置 `damage.yml` 的 `default_resource` 无法代替生命绑定（仅在 `impulse.yml` 设为 `execution.preset: visual-only` 纯表现模式时免除生命绑定）。

Impulse 首次启动**不会自动生成 `damage.yml`**。省略 `damage.yml` 时默认使用 `impulse:raw`（保留原版减免，生命资源取自 MythAttr，`worldguard` 准入为 `auto`）；需要自定义公式、暴击、抗性或主动防御窗口时，自行创建 `plugins/Impulse/damage.yml`，并声明 `default_resource`、`default_rule`、`admission` 和 `enchantments`：

```yaml
default_resource: hp
default_rule: impulse:configured

admission:
  worldguard: auto
  require_admission: false

enchantments:
  disable-all-combat: false
  rules: {}

player_melee: 'attacker.attack * (0.2 + 0.8 * cooldown * cooldown)'

damage_types:
  physical:
    formula: 'damage * 100 / (100 + max(0, target.defense * (1 - clamp(attacker.armor_pen_pct, 0, 1)) - attacker.armor_pen_flat))'
  fire:
    formula: 'damage'
    resistance: 'damage * (1 - clamp(target.fire_resist, 0, 1))'
    crit: false
  holy:
    formula: 'damage + attacker.attack'
    crit: false
  true_damage:
    formula: 'damage'
    crit: false
    apply_final: false

mixtures:
  flame_blade:
    physical: 'damage * 0.6'
    fire: 'damage * 0.4'

final_formula: 'damage * (1 - clamp(target.damage_reduction, 0, 1)) * (1 - clamp(target.protection, 0, 0.8))'
```

- **玩家普攻接管（`player_melee`）**：玩家直接近战攻击时，按攻击冷却进度 `cooldown`（`0..1`）和攻击者属性计算输入（满冷却默认读取 `attacker.attack`，仅在 `impulse:configured` 下可用）；原版跳劈触发时使用一次配置暴击倍率。若希望退回原版数值减免，可移除 `player_melee` 并改设 `default_rule: impulse:raw`，或直接删除 `damage.yml` 后重载。
- **分类型伤害（`damage_types`）**：按需配置 `physical`、`fire`、`magic`、`true_damage` 及兜底项 `default` 等类型。标签按点号分段选取最具体匹配（例如 `damage.physical.melee` 匹配 `physical`）；多个无从属关系的类型会拒绝请求，混合伤害须通过 `mixtures` 定义。
- **混合伤害（`mixtures`）**：将一击按自定义比例或公式拆成 2–32 种分量（如 `flame_blade` 60% 物理 + 40% 火焰），分别通过各自的防御与抗性后合并，**全击只结算一次暴击判定、护盾吸收、扣血与命中事件**。技能 `impact.tags` 填 `[damage.flame_blade]` 即可调用，并用 `/impulse damage sim me 100 tags damage.flame_blade` 随时试算。
- **公共末段减伤（`final_formula`）**：对参与合并的各分量之和执行一次；设 `apply_final: false` 的类型（如 `true_damage`）跳过公共减伤，仍检查免疫与护盾吸收。
- **战斗准入（`admission`）与主动防御（`defenses`）**：`admission.worldguard` 支持 `auto`、`required` 与 `'off'`，`require_admission: true` 要求至少一个可用保护适配或第三方提供者，`required_providers` 可强制指定保护提供者与策略名。`defenses:` 下可声明格挡、招架、闪避等主动防御窗口，供技能绑定（详见 [Impulse 技能与按键](/plugins/impulse#主动防御窗口)）。
- 仅接触不造成伤害或击杀的效果，可在 Impulse 技能投递段设置 `impact.operation: contact`。

## 排除展示 NPC 与选择存档字段（`MythAttr/config.yml`）

首次启动会自动生成 `plugins/MythAttr/config.yml`，用来控制分服执行开关（见 [属性与派生 · 分服运行开关](/plugins/mythattr#分服运行开关-config-yml-的-execution)）、生命绑定、实体排除、角色存档与 Visor 映射：

```yaml
health_bar:
  resource: hp

control:
  exclude-tags: [display_npc]
  velocity: false

storage:
  enabled: true
  interval_ticks: 1200
  base_stats: [strength]
  resources: [mana]
```

- `health_bar.resource`：**默认留空（不绑定生命）**。接入战斗系统或需要同步原版生命时填入已在 `stats/` 定义且 `max_stat` 绑定 `minecraft:max_health` 的资源 ID（如 `hp`，且须保持 `execution.vanilla-attributes: true`）。`integrations.visor.enabled` 默认 `true`，省略 `resources` / `contributions` / `buffs` 键时保留内置绑定（显式写 `resources: {}`、`contributions: {}` 或 `buffs: ""` 可单项关闭），`surface` 默认留空不自动挂载面板。
- `control.exclude-tags`：给展示型 NPC 生物打上对应计分板标签，即可让 MythAttr 与 Impulse 跳过它（盔甲架默认已排除）。
- `storage`：**默认关闭（`enabled: false`，不读写任何玩家快照，也不从共享库加载只读快照）**，仅保存玩家自己的基础属性、自定义资源以及显式持久化 Buff/标签；**不要把生命资源、`food`、`saturation` 或 `air` 写进 `storage.resources`**，这些由原版存档负责。装备与饰品属性由 Crucible 在玩家进服就绪后自动重新生效。
- **增量落盘与安全恢复**：本地 JSON 模式下，每位玩家仅保留最新一份待写入快照，发生磁盘错误时退避重试并在停服时冲刷；主档路径受阻但目录可写时会写入 `.recovery` 停服恢复文件，重启后自动择新恢复。接入 Tenon 统一数据服务时按租约与修订号校验所有权并在停服时统一冲刷，可通过 `/mythattr lint` 核对恢复中、待写入与失败计数。

::: warning 修改 `execution` 或 `storage.enabled` 必须重启，切换存储不会自动迁档
- 调整 `execution.*` 或 `storage.enabled` 后须重启服务端，`/mythattr reload` 会拒绝切换并沿用运行中策略。
- 未接入 Tenon 数据服务时存档落在 `plugins/MythAttr/players/` 本地 JSON；接入 Tenon 统一存档后读写 `mythattr` 命名空间，**不会自动导入已有本地 JSON**（无记录的玩家会按新角色初始化），切换前请停服备份并在隔离环境核对。
:::
