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

Crucible 用来制作服务器里的自定义武器、护甲、消耗品和工具。把 YAML 文件放进 `plugins/Crucible/items/` 即可（可以自由按武器、护甲、副本建子文件夹），每个文件最顶层的名字就是这件物品的唯一 ID。

## 做出第一把武器

只需要填一个原版材质 `material`，配上名字、描述、穿戴位置和属性，一把可用的自定义武器就做好了：

```yaml
iron_greatsword:
  material: IRON_SWORD
  name: "<white>精钢重剑</white>"
  lore:
    - "<gray>厚重的双手剑身，适合大开大合的斩击。</gray>"
  slots: [main_hand]
  stats:
    attack: 14
```

保存后重载插件，用发放指令就能拿到手（见 [指令与权限大全](/guide/commands#crucible)）。`name` 和 `lore` 支持 Paper 自带的 **MiniMessage** 颜色写法，可以写渐变色、十六进制颜色、加粗和斜体。

## 改模型、堆叠上限和耐久

想给物品换上资源包里的自定义模型、设为不可破坏，或者隐藏原版自带的提示行，可以直接在顶层加这些常用项：

```yaml
sun_relic:
  material: GOLDEN_SWORD
  item_model: "rpg:weapon/sun_relic"
  name: "<gold>烈阳圣遗物</gold>"
  max_stack_size: 1
  unbreakable: true
  hide_tooltip_flags: true
```

- `item_model`：填写资源包里的自定义模型 ID，用来替换原版材质外观。
- `max_stack_size`：自定义最大堆叠数，可填 `1..99`（不填则按原版材质默认堆叠）。
- `unbreakable`：设为 `true` 后不会掉耐久。
- `hide_tooltip_flags`：隐藏原版自带的附魔、属性和「无法破坏」字样，让物品介绍更干净。

## 穿在哪个槽位生效？怎么加属性和 Buff？

只有把装备拿在或穿在 `slots` 指定的槽位里，它的属性、标签、常驻 Buff 和技能规则才会生效；一脱下来就会自动撤回，不用担心属性残留。

```yaml
shadow_dagger:
  material: IRON_SWORD
  slots: [main_hand, off_hand]
  permission: "class.assassin"
  stats:
    attack: 12
    crit_chance: { bucket: INC, value: 0.15 }
    attack_speed: { FLAT: 0.2, MORE: 0.1 }
  tags: [melee, dagger]
  buffs: [shadow_step_aura]
```

> 上例中的 `attack`、`crit_chance` 为默认 `MythAttr/stats.yml` 内置属性；若要使用 `attack_speed`，请先在 `MythAttr/stats.yml` 中注册该属性或使用 `vanilla_bridge: minecraft:attack_speed` 桥接原版攻速。

- `slots` 可选槽位：`main_hand`（主手）、`off_hand`（副手）、`head`、`chest`、`legs`、`feet`，以及在 [Custody](/plugins/custody) 中声明并开启 `equipment: true` 的扩展装备组名（如 `'demo:ring'`）。
- **接入扩展装备槽与条件判断**：安装 Custody 后，将扩展装备组名写入物品的 `slots` 即可在饰品位穿戴生效，并与原版六槽共同执行单件 UUID 去重与换装刷新。在 [Tenon 条件表达式](/plugins/tenon#共享命名条件与原版事实) 中可用 `self.item.external.is.<物品ID>`（也支持 `target.*`）判断任意扩展槽位是否正生效该物品；普通非装备保管槽不会提供属性或技能效果。
- `permission`：穿戴生效所需的权限，支持普通 Bukkit 权限、`ach:<成就ID>`（Charter 成就）与 `cap:<资格ID>`（Charter 精确资格）。无权限玩家拿到手也不会触发属性加成、战斗规则或消费效果。
- 唯一实例防复制：同一件独立实例 UUID 在本服只允许一个主动装备挂载，重复副本会被拒绝叠加属性并在 ActionBar 与 `/crucible inspect` 中提示冲突。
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
  material: DIAMOND_SWORD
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

所有触发条件（左右键、自定义快捷键、命中、击杀、受伤、吃喝消耗、穿脱装备）和动作写法都在 [Impulse 规则与表达式](/plugins/impulse-rules) 里有完整字典。

## 用自定义参数统一管理 Lore 和伤害

如果你打算让同一件装备可以强化、洗炼，或者不想在 Lore 文案和技能公式里把同一个数字抄两遍，可以用 `params` 先定好默认参数：

```yaml
frost_staff:
  material: BLAZE_ROD
  name: "<aqua>寒霜法杖</aqua>"
  params:
    spell_power: 24.5
    frost_duration: 60
  lore:
    - "<gray>法术强度：<aqua>{param.spell_power}</aqua></gray>"
    - "<gray>基础攻击：<white>{stat.attack}</white></gray>"
    - "<gray>当前形态：<yellow>{state}</yellow></gray>"
```

名称和 Lore 里可以直接使用的内置占位符如下：

| 占位符 | 显示内容 | 说明 |
| --- | --- | --- |
| `{param.<名称>}` | 物品参数值 | 如果这件物品被单独强化/改过数值，优先显示改后的值 |
| `{stat.<属性ID>}` | 物品声明的属性值 | 显示该物品配置里的属性数值 |
| `{state}` | 当前形态名 | 多形态武器专用，显示当前切到的形态 |
| `{frame}` | 当前帧号 | 序列帧武器专用，显示当前停在第几帧（从 `0` 开始） |
| `{version}` | 物品版本号 | 方便核对这件老装备是否已升级到最新配置 |

在技能公式里直接写 `item.spell_power` 就能读到这里的 `params`，强化后技能伤害和 Lore 显示会自动同步变高。

## 背包满溢出、离线发放与自定义标记

- **背包满与离线暂存**：背包放不下时，Crucible **不会将余量直接掉落在地上**；未安装接收插件时超额部分不予交付，指令会分别反馈入包与未交付数量。安装 [Parcel](/plugins/parcel) 后会自动接管溢出与离线投递，玩家后续领取时完整保留单件实例 UUID、强化参数与自定义属性。
- **附加自定义标记（`metadata`）**：如果你想给物品贴上品质、所属副本等辅助标签，方便自己的脚本或其它插件读取，可以写在 `metadata` 下（不影响战斗本身）：

```yaml
ancient_key:
  material: TRIPWIRE_HOOK
  metadata:
    tier: "epic"
    dungeon: "frost_citadel"
```
