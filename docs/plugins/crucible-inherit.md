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

服务器里的装备一多，几十把巨剑往往有一样的槽位、一样的挥砍手感和一样的左键平砍技能。你可以用**模板继承与精准剔除**省掉重复配置，用**版本迁移**让玩家背包里的老装备自动刷新，用**跨模板升级**把旧装备无缝进阶成新模板。

## 让同系列装备共用一个父模板

先写一个带 `template: true` 的基础模板，再让具体武器用 `extends` 继承它。标了 `template: true` 的模板只用来给别的物品继承或充当套装/形态效果模板，不能直接发给玩家。

```yaml
base_greatsword:
  template: true
  material: diamond_sword
  slots: [main_hand]
  unbreakable: true
  tags: [weapon, greatsword, sample]
  stats:
    attack: { FLAT: 12, INC: 0.1 }
  counters:
    charge: { min: 0, max: 10, value: 4 }
  components:
    clear_vanilla_attributes: true
    swing_animation: { type: WHACK, duration: 14 }
  rules:
    - id: primary_swing
      trigger: left
      cast: greatsword_cleave

frost_greatsword:
  extends: base_greatsword
  remove:
    stats: [{ id: attack, bucket: INC }]
    tags: [sample]
  name: "<aqua>凛冬巨剑</aqua>"
  stats:
    attack: 22
  rules:
    - id: primary_swing
      trigger: left
      cast: frost_cleave
    - trigger: right
      cast: frost_quake
```

支持最多 **16 层**单父继承（如 `基础武器` → `基础巨剑` → `凛冬巨剑`）。若超过深度上限或写成循环继承，重载时会直接报错拒绝加载。

## 子物品和父模板怎么合并？

| 配置项 | 合并方式 | 说明 |
| --- | --- | --- |
| 材质、名字、`lore`、`slots`、模型等单项字段 | 子物品覆盖父模板 | 子物品写了就整体替换，没写就沿用父模板 |
| `stats` | 按 `(属性ID, bucket)` 覆盖 | 同 ID 同桶替换，不同桶保留 |
| `params`、`metadata`、`counters` | 按键覆盖 | 父模板键保留，同名键按子物品配置覆盖 |
| `tags`、`buffs` | 并集 / 按 Buff ID 覆盖 | `tags` 取并集，`buffs` 按 Buff ID 覆盖 |
| `components` | 按字段覆盖 | 组件逐项合并，但同名 `states` 形态整体替换 |
| `rules`（技能与触发规则） | 同 `id` 原位替换，匿名追加 | 内联规则可声明独立 `id` 用于子模板精准替换（规则 ID 仅在继承阶段有效）；设 `inherit_rules: false` 放弃全部父规则 |

### 用 `remove:` 精准剔除继承项

子物品使用了 `extends` 时，可以在 `remove:` 中按字段移除不想要的父级条目（**优先于子物品自身新增项执行**；如果找不到要移除的继承目标，校验会直接报错）：

- 支持剔除的键：`slots`、`tags`、`params`、`metadata`、`counters`、`buffs`、`rules`（填规则 `id`）与 `stats`。
- 在 `remove.stats` 中，直接写属性 ID 字符串会移除该属性的全部桶；写 `{ id: attack, bucket: INC }` 则只移除指定的加成桶。

如果某把特殊武器完全不需要父模板自带的技能规则，也可以直接加 `inherit_rules: false` 重写：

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
    attack: 26
  params:
    frost_bonus: 15
```

当玩家重新进服、拾取或穿戴这件装备，或者管理员执行 `/crucible item refresh [player]` 时，Crucible 会校验物品 ID、实例数据、版本与数量，并将合法的老装备刷新到最新版本：

- **会自动更新的内容**：新的名称、Lore、模型、原版组件、默认属性、技能规则，以及模板中新增但老物品缺失的计数器。
- **不会丢失的内容**：单件 UUID、参数覆盖、具名修饰器来源（含品质与词条）、已有计数器的当前值与上下限、物品署名、自定义数据、当前形态与序列帧进度，以及原有的耐久损耗。
- **异常保护与开关边界**：遇到缺失 UUID、编码损坏、未来版本或不合法堆叠的独立物品时，保留原始数据并跳过挂载；请勿直接把可堆叠模板改为单件模板并指望自动拆分。若在 `config.yml` 中关闭了 `features.instance-edits`，系统仍会在内存中按最新模板读取装备属性，但不会向背包物品写回迁移结果，且 `/crucible item refresh` 与 `/crucible item upgrade` 均不可用（跨模板升级同时受 `counter-edits` 与 `visual-edits` 约束）。

::: tip 什么时候需要把 `version` 加 1？
如果只是调了属性数值、标签、Buff 或技能触发规则，直接重载就会对在线玩家生效，不用改版本号；但只要改了**会印在物品本身上的东西**（名字、Lore、模型、`components`），就记得把 `version` 加 1，这样老装备才会同步刷新外观。
:::

## 将一件物品跨模板升级（`/crc item upgrade`）

要把玩家手里的一件装备直接升级为另一个模板（例如从「训练剑」进阶为「练习剑」），先做好数据备份，再执行 `/crc item upgrade <targetItemId> [player] [slot]`（仅支持原版槽位，外部扩展槽物品需先取回再升级；目标玩家须同时满足原模板与目标模板的 `permission` 资格）：

- **默认保留项**：单件 UUID、参数覆盖、具名修饰器来源（品质/词条/自定义来源）、计数器、署名、当前形态与序列帧进度、其他自定义实例数据，以及原版兼容附魔与存储附魔、已损耗耐久点数、修复费用、玩家自定义改名和其他插件的 PDC。
- **安全拒绝条件**：目标模板无法容纳当前堆叠数量或已损耐久、附魔冲突、容器含内容物或弩已装弹等情况会拒绝重建，原物品不受影响。
- 该命令直接更换模板，不包含配方、耗材或等级判定，请勿授予普通玩家。
