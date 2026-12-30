---
title: 创建物品
prev:
  text: 指令与权限大全
  link: /guide/commands
next:
  text: 继承与迁移
  link: /plugins/crucible-inherit
---

# 创建物品

Crucible 用来制作服务器里的自定义武器、护甲、饰品和消耗品。

首次启动时，插件会在 `plugins/Crucible/` 下创建四个空配置目录与带中文注释的 `plugins/Crucible/config.yml`，**不自动发放物品或写入示例配置**（手写 `config.yml` 保持原样；保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/crc lint` 与 `/crc reload` 保持只读，不写入文件）。四个目录均递归读取任意文件名与子目录中的 `.yml`、`.yaml`，文件顶层直接以 ID 为键（使用小写字母、数字、`_`、`-` 与分段 `.`，最长 96 字符，同一目录树内不可重复）：

| 目录 / 文件 | 配置文件内容 |
| --- | --- |
| `config.yml` | 首次启动自动生成：`features` 13 项按服运行开关（修改后需重启） |
| `items/` | 物品模板、父模板与套装/形态效果模板（只配置此目录即可起步） |
| `qualities/` | 随机生成品质与词条数量规则 |
| `affixes/` | 随机词条、属性/参数范围与互斥组 |
| `sets/` | 套装激活档位与按物品形态切换的效果组 |

## 分服运行开关（`config.yml`）

在 `plugins/Crucible/config.yml` 的 `features` 节可按子服角色分项开关物品按键、被动规则、消耗品、装备属性/标签/增益/套装、实例写回以及生成与发放（顶层只接受 `features`；修改后**必须重启服务器**，运行期执行 `/crc lint` 或 `/crc reload` 会报错并沿用启动期设置）。重启后用 `/crc features`（权限 `crucible.command.features`）核对开关与 Impulse 接入状态：

```yaml
features:
  input-bindings: true
  passive-rules: true
  consumables: true
  attributes: true
  tags: true
  buffs: true
  set-bonuses: true
  instance-edits: true
  # 以下三项注释时继承上级默认值；取消注释设为 false 可单独关闭，上级关闭时不可设为 true：
  # counter-edits: true    # 默认跟随 instance-edits
  # visual-edits: true     # 默认跟随 instance-edits
  # timed-frames: true     # 默认跟随 visual-edits
  generation: true
  delivery: true
```

| 配置项 | 默认值 | 关闭后的实际行为 |
| --- | --- | --- |
| `input-bindings` | `true` | 停止向 Impulse 发布左右键与 `visor:*` 按键触发；与 `passive-rules` 同关时不向 Impulse 注册装备槽与变更通知 |
| `passive-rules` | `true` | 停止向 Impulse 发布非按键、非 `consume` 的被动装备规则（按键施法附带的消耗扣费仍保留） |
| `consumables` | `true` | 停止接入 Impulse 消耗监听，并主动拦截带 Crucible ID 物品的食用/饮用事件（包括原版吃喝） |
| `attributes` / `tags` / `buffs` | `true` | 分别停止向 MythAttr 挂载装备属性、标签与常驻增益并跳过对应校验；三者全关时不要求 MythAttr 玩家属性控制权 |
| `set-bonuses` | `true` | 不评估套装与形态效果组，并跳过 `template: true` 定义的校验（`/crc set list` / `inspect` 仍可用） |
| `instance-edits` | `true` | 拒绝所有实例改写（升级、刷新、参数/词条/品质/修饰器/署名修改及自动迁移写回）；穿戴同步时仍在内存中按新模板读取但不写回物品；自动连带关闭以下三项 |
| `counter-edits` | 跟随 `instance-edits` | 保留计数读取，拒绝计数器修改命令与写入（`instance-edits: true` 时版本迁移仍可补缺新计数器） |
| `visual-edits` | 跟随 `instance-edits` | 禁用形态与帧号修改命令及 `crucible:set_state` / `cycle_state` / `set_frame` / `step_frame` 规则动作；自动连带关闭 `timed-frames` |
| `timed-frames` | 跟随 `visual-edits` | 停止 `interval_ticks` 自动轮播推进帧，手动切帧仍受 `visual-edits` 控制 |
| `generation` / `delivery` | `true` / `true` | 分别关闭按 ID 生成新实例与向玩家发放（`/crc item give` 需两项同开；已有物品的读取、渲染与 `use_remainder` 渲染仍保留） |

无论开关如何设置，玩家权限 / Charter 资格门禁、独立实例 UUID 防复制去重与撤销清理始终生效；受开关关闭的修改/发放命令会自动从命令树与 `/crc help` 隐藏。

## 做出第一把武器

在 `plugins/Crucible/items/weapons.yml` 中，只需填写原版材质 `material`，配上名字、描述、穿戴槽位与属性，一把可用的自定义武器就做好了：

```yaml
iron_greatsword:
  material: iron_sword
  name: "<white>精钢重剑</white>"
  lore:
    - "<gray>厚重的双手剑身，适合大开大合的斩击。</gray>"
  slots: [main_hand]
  stats:
    attack: 14
```

保存后先执行 `/crucible lint` 预检，通过后执行 `/crucible reload` 热重载，再用 `/crucible item give @s iron_greatsword` 发放（完整命令见 [指令与权限大全](/guide/commands#crucible)）。`name` 和 `lore` 支持 Paper 自带的 **MiniMessage** 颜色写法，可以写渐变色、十六进制颜色、加粗和斜体；署名与单件自定义文本会按普通文字安全转义显示。

## 改模型、堆叠上限和耐久

想给物品换上资源包里的自定义模型、设为不可破坏，或者隐藏原版自带的提示行，可以直接在顶层加这些常用项：

```yaml
sun_relic:
  material: golden_sword
  item_model: "rpg:weapon/sun_relic"
  name: "<gold>烈阳圣遗物</gold>"
  max_stack_size: 1
  unbreakable: true
  hide_tooltip_flags: true
```

- `item_model`：填写资源包里的自定义模型 ID，用来替换原版材质外观。
- `max_stack_size`：自定义最大堆叠数，可填 `1..99`（不填则按原版材质默认堆叠）。有 `slots` 且未指定堆叠上限的装备，或明确设 `max_stack_size: 1` 的物品，都会分配独立单件 UUID；计数器、随机品质/词条、署名和具名修饰器命令均要求独立单件。
- `unbreakable`：设为 `true` 后不会掉耐久。
- `hide_tooltip_flags`：隐藏原版自带的附魔、属性和「无法破坏」字样，让物品介绍更干净。

## 穿在哪个槽位生效？怎么加属性和 Buff？

只有把装备拿在或穿在 `slots` 指定的槽位里，它的属性、标签、常驻 Buff 和技能规则才会生效；一脱下来就会自动撤回，不用担心属性残留。

```yaml
shadow_dagger:
  material: iron_sword
  slots: [main_hand, off_hand]
  permission: "class.assassin"
  stats:
    attack: 12
    crit_chance: { bucket: INC, value: 0.15 }
    attack_speed: { FLAT: 0.2, MORE: 0.1 }
  tags: [melee, dagger]
  buffs: [shadow_step_aura]
```

> `stats` 中填写的属性名（如 `attack`、`crit_chance`、`attack_speed`）须先在 `MythAttr/stats/` 下定义（原版攻速可使用 `vanilla_bridge: minecraft:attack_speed` 桥接）。

- `slots` 可选槽位：`main_hand`（主手）、`off_hand`（副手）、`head`、`chest`、`legs`、`feet`，以及在 [Custody](/plugins/custody) 中声明并开启 `equipment: true` 的扩展装备组名（如 `'demo:extra'`）。
- **接入扩展装备槽与条件判断**：安装 Custody 后，将扩展装备组名写入物品的 `slots` 即可在饰品位穿戴生效，并与原版六槽共同执行单件 UUID 去重与换装刷新。管理命令可直接用 `namespace:group/index` 槽位地址查看或做同模板修改（例如 `/crc item instance @s "demo:extra/0"`，跨模板升级须先取回至原版槽位）。在 [Tenon 条件表达式](/plugins/tenon#共享命名条件与原版事实) 中可用 `self.item.external.is.<物品ID>` 与 `self.item.set.<套装ID>`（均支持 `target.*`）判断扩展槽装备与套装激活状态；普通非装备保管槽不会提供属性或技能效果。
- `permission`：穿戴生效所需的权限，支持普通 Bukkit 权限、`ach:<成就ID>`（Charter 成就）与 `cap:<资格ID>`（Charter 当前世界精确资格）。无权限或 Charter 未就绪时不会触发属性加成、战斗规则或消费效果。
- 唯一实例防复制：同一件独立实例 UUID 在本服只允许一个主动装备挂载，重复副本会被拒绝叠加属性并在 `/crucible inspect` 中提示冲突。
- `stats` 支持三种写法：
  - **直接写数字**（如 `12`）：加到基础数值里（`FLAT`）。
  - **指定加成类型**（如 `{ bucket: INC, value: 0.15 }`）：写成百分比加成（`INC`）或独立乘区（`MORE`）。
  - **同时写多种加成**（如 `{ FLAT: 0.2, MORE: 0.1 }`）：同一条属性既加固定值又加独立倍率。四种加成怎么叠加见 [MythAttr 属性与派生](/plugins/mythattr)。
- **与原版武器/附魔/力量药水联动**：Crucible 换装后会自动通知 MythAttr 刷新槽位属性。在 `MythAttr/vanilla.yml` 中保留 `mappings.exclude_material_if: ['crucible:id']` 时，自定义武器只加模板自身属性、不重复叠原版底材攻击，同时符合槽位的锋利等附魔与力量药水照常计入；搭配 Impulse 默认 `player_melee` 规则时，满冷却普通攻击也会直接读取 `attack` 加成。
- `tags` 和 `buffs`：装备生效期间自动给玩家挂上对应标签和常驻 Buff，换装时自动切换、脱下自动清除。

## 给武器绑上技能和战斗效果

在物品里加一段 `rules:`，就能决定左键、右键、自定义快捷键按下去放什么技能，以及打中敌人时要不要顺便挂个灼烧或减速：

```yaml
flame_blade:
  material: diamond_sword
  slots: [main_hand]
  rules:
    - trigger: left
      cast: flame_arc
    - trigger: right
      cast: flame_dash
    - trigger: hit
      target: hit
      buff: { id: burning, stacks: 1, duration: 80 }
```

所有触发条件（左右键、自定义快捷键、命中、击杀、受伤、防御、吃喝消耗、穿脱装备）和动作写法都在 [Impulse 规则与表达式](/plugins/impulse-rules) 里有完整字典。

## 单件实例数据：参数、计数器、具名修饰器与署名

除基础模板外，每件独立单件还可以拥有独立的覆盖参数、计数器、按来源隔离的具名修饰器以及玩家署名：

```yaml
practice_blade:
  material: iron_sword
  slots: [main_hand]
  name: "<white>练习剑 {item.quality}</white>"
  params:
    scale: 1
  stats:
    attack: 2
  counters:
    charge: { min: 0, max: 10, value: 4 }
  lore:
    - "<gray>攻击 +{stat.attack.FLAT} 倍率 {param.scale}</gray>"
    - "<gray>充能 {counter.charge}/{counter_max.charge}</gray>"
    - "<gray>词条 {item.affixes} 署名 {item.signature}</gray>"
```

- **计数器（`counters`）**：`min`、`max`、`value` 均为必填的有符号 64 位整数，初值须落在闭区间内。可用 `/crc counter get/set/add/consume/reset` 操作单件计数器（`consume` 只接受正数，余额不足时整次拒绝）；在 Impulse 规则中可通过 `item.counter.<ID>` 读取当前模板已声明的计数器值（只读不扣费）。
- **具名修饰器来源（`modifier`）**：通过 `/crc modifier set <来源> "stat.attack.FLAT=1,param.scale=0.5,tag.demo"` 可向单件写入独立来源的属性、参数或标签（同来源再次写入整体替换，不干扰其他来源）；`quality.` 与 `affix.` 前缀留给生成引擎。每件物品最多 128 个来源、128 个计数器，扩展数据总上限 65,535 字节。
- **物品署名（`signature`）**：通过 `/crc signature set <在线玩家名或UUID>`、`get`、`clear` 读写署名（缺少展示名时显示 UUID）。署名只记录归属标记，不会自动绑定持有人或限制交易。

名称和 Lore 里可以直接使用的内置占位符如下：

| 占位符 | 显示内容 | 说明 |
| --- | --- | --- |
| `{item.id}` / `{item.version}` / `{item.permission}` | 物品 ID / 版本号 / 权限节点 | 方便核对老装备版本或模板标识 |
| `{param.<名称>}` / `{param.<名称>%}` | 有效参数值 / 百分比形式 | 合计模板、具名来源与强化覆写后的有效值 |
| `{stat.<属性ID>}` / `{stat.<属性ID>.<BUCKET>}` / `{stat.<属性ID>%}` | 物品提供的属性值 | 合计模板、实例额外属性、具名来源与当前形态的同名数值（角色最终结算查 MythAttr） |
| `{counter.<ID>}` / `{counter_min.<ID>}` / `{counter_max.<ID>}` | 计数器当前值 / 下限 / 上限 | 读取该件物品对应计数器的边界与当前值 |
| `{item.quality}` / `{item.affixes}` | 当前品质 ID / 词条列表 | 由生成引擎或管理命令写入 |
| `{item.signature}` / `{item.signature_id}` | 署名玩家名 / 署名 UUID | 未署名时显示为空 |
| `{visual.state}` / `{visual.frame}` | 当前形态名 / 当前帧号 | 多形态与序列帧武器专用（默认形态显示 `default`，帧号从 `0` 开始） |
| `{meta.<键>}` / `{data.<键>}` | 模板元数据 / 实例自定义数据 | 读取 `metadata` 或单件自定义文本 |

## 按品质生成随机词条（`qualities/` 与 `affixes/`） {#品质与词条生成}

希望发放独立装备时自动抽选品质与词条，在 `plugins/Crucible/qualities/` 和 `plugins/Crucible/affixes/` 下分别定义规则即可：

::: code-group
```yaml [qualities/practice.yml]
fine:
  items: [practice_blade]
  weight: 1
  affix_count: [1, 2]
  params: { scale: 0.25 }
```

```yaml [affixes/practice.yml]
sharp:
  items: [practice_blade]
  qualities: [fine]
  group: edge
  weight: 2
  stats: { attack: { bucket: FLAT, value: [1, 3] } }
precise:
  items: [practice_blade]
  qualities: [fine]
  group: edge
  weight: 1
  params: { scale: 0.5 }
```
:::

- `items` 指定可发放物品 ID，`item_tags` 匹配基础模板标签，至少填写一项（命中任一即参与抽选）；`tags` 为抽中后额外附加的标签，`weight` 为正数权重（默认 `1`）。
- 参数与属性支持固定值或范围 `[下限, 上限]`；`affix_count` 默认 `0`，可填 `0..127` 整数或闭区间 `[最小, 最大]`。
- 词条可用 `qualities` 限定品质，同一 `group` 互斥组最多抽中一条，候选组数少于最大抽取数时校验会失败；没有匹配品质时不会自动抽词条。
- 重载、换装与刷新均保留已抽结果；管理命令支持 `/crc quality set/clear` 与 `/crc affix add/remove/reroll`（`affix reroll` 只重抽词条并保留当前品质数值）。

## 组合套装与形态效果组（`sets/`） {#套装与形态效果}

先在 `items/` 下定义 `template: true` 的效果模板（支持属性、Buff 与内联规则），再在 `plugins/Crucible/sets/` 下声明套装或形态联动规则：

```yaml
# items/practice.yml 末尾追加效果模板
pair_bonus: { template: true, stats: { attack: 1 } }
charged_bonus: { template: true, stats: { attack: 2 } }
```

```yaml
# sets/practice.yml
practice_pair:
  all: [{ tags: [practice], slots: [main_hand, off_hand], count: 2 }]
  grant: pair_bonus

charged_effect:
  item: practice_blade
  states: [charged]
  grant: charged_bonus
```

- **套装规则**：用 `all`（全部满足）、`any`（至少满足一项）与 `exclude`（命中即排除）筛选已生效的物理装备（包含扩展槽以及形态/实例标签；套装自身效果不会递归凑件）。单个条件内 `items`、`slots` 各自任选其一，`tags` 须全部拥有，`count` 默认 `1`。可用 `/crc set list` 与 `/crc set inspect` 排查激活状态。
- **形态效果组**：写 `item` 与可选 `states`；当该物品已装备但形态不符，或主效果 `grant` 权限不足时，可通过 `fallback` 回退到另一个效果模板（套装同样支持 `fallback`）。形态效果组不计入 `/crc set list`。
- **优先级与互斥**：多条规则按整数 `priority` 降序、同分按 ID 升序结算；同一 `exclusive` 互斥组或同一 `source` 来源（默认取主效果模板 ID）只生效一次。

## 背包满溢出、离线发放与自定义标记

- **背包满与离线暂存**：背包放不下时，Crucible **不会将余量直接掉落在地上**；未安装接收插件时超额部分不予交付，指令会分别反馈入包、托管、拒收、等待、未知与未尝试数量。安装 [Parcel](/plugins/parcel) 后会自动接管溢出与离线投递，玩家后续领取时完整保留单件实例 UUID、品质词条、计数器、署名与强化参数。
- **附加自定义标记（`metadata`）**：如果你想给物品贴上所属副本等辅助标签，方便脚本或 Lore `{meta.<键>}` 读取，可以写在 `metadata` 下（不影响战斗本身）：

```yaml
ancient_key:
  material: tripwire_hook
  metadata:
    tier: "epic"
    dungeon: "frost_citadel"
```
