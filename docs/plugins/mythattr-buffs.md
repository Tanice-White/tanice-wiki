---
title: Buff 效果
prev:
  text: 资源与动态流
  link: /plugins/mythattr-resources
next:
  text: 伤害与原版接管
  link: /plugins/mythattr-damage
---

# Buff 效果

MythAttr 的自定义 Buff 配在 `plugins/MythAttr/buffs/` 目录下（支持任意子目录与 `.yml`、`.yaml` 文件名），用来做原版药水实现不了的各种状态：加攻击力、可叠层的霜噬减速、各来源独立的流血计数、霸体标签、互斥光环等等。

**每个文件的顶层键直接写 Buff ID，不要加 `buffs:` 外层包装**；同目录树内 Buff ID 不可重复，根目录存在旧版 `buffs.yml` 或文件内使用 `buffs:` 包装都会导致校验失败。

## 写第一个可叠层 Buff

在 `plugins/MythAttr/buffs/combat.yml` 中定义一个最多叠 3 层的「战意」Buff，每层加 2 点攻击并授予实体标签 `state.buff.focus`（20 TPS 下 `100` tick 约为 5 秒）：

```yaml
battle_focus:
  duration_ticks: 100
  clock_type: ONLINE_TIME
  stacking:
    ownership: PER_SOURCE
    mode: STACK_UP_TO_MAX
    max_stacks: 3
    refresh: REFRESH
  modifiers:
    - { stat: attack, bucket: FLAT, value: 2, scale_by_stacks: true }
  granted_entity_tags: [state.buff.focus]
  persistent: false
```

- `modifiers`：支持 `FLAT`、`INC`、`MORE`、`FINAL_FLAT` 四档加成；百分比 `+10%` 填 `0.10`，`scale_by_stacks: true` 表示效果随当前层数倍增。
- `granted_entity_tags`：Buff 生效期间给目标贴上的标签，可直接配合 [Impulse](/plugins/impulse) 控场拦截（如 `unstoppable` 霸体、`stunned` 眩晕）或在条件中用 `self.tag.<标签>` 判断。
- `persistent`：是否随玩家存档保存（临时战斗 Buff 保持 `false`；设为 `true` 时须在 `config.yml` 中开启 `storage.enabled: true` 才会跨重启保留，多服推进持久 `ONLINE_TIME` Buff 须在对应子服同步开启匹配存储）。
- **分服开关约束**：`config.yml` 的 `execution.buff-applications: false` 会阻止新施加、增层/延时与暂停计时（仍保留读档恢复、减层/减时、移除/驱散与到期；`vanilla.yml` 含 `TRANSLATE` 规则且 `potion-rules: true` 时不可关闭）；`execution.buff-modifiers: false` 跳过属性修饰器挂载但保留标签与层数；`execution.buff-periodic: false` 停止 `period_ticks` 周期触发。
- **快速测试**：重载后执行 `/mythattr buff apply @s battle_focus 3 600`（临时给 600 tick 方便观察），再配合 `/mythattr buff list @s` 与 `/mythattr stat explain @s attack` 核对加成。按来源精确撤销可用 `/mythattr buff withdraw @s <buff> <source>`（来源 UUID 从 `buff list` 查看，无来源贡献填 `none`），按 Buff 自身标签批量驱散可用 `/mythattr buff dispel @s <tag>`（自动匹配子标签，如 `curse` 会一并驱散 `curse.frost`）。

## 常用进阶字段速查

简单 Buff 也支持简写形式（直接写 `duration`、`tags` 与 `modifiers: { move_speed: 0.03 }`）；需要免疫抑制、互斥组或周期效果时，可在 `buffs/` 下的 YAML 中使用以下进阶字段：

| 字段 | 说明 |
| --- | --- |
| `stacking.expire` | 到期策略，可设为 `DECAY_ONE_STACK` 逐层衰减，而非一次清空全部层数 |
| `buff_tags` | Buff 自身分类标签（如 `debuff.elemental.fire`），供驱散或规则检索 |
| `immunity` / `suppress_on_immunity` | 按实体标签声明免疫条件；开启抑制后免疫期间暂时挂起而非直接删除 |
| `mutex` | 声明 `group` 与 `priority`，同组互斥时高优先级覆盖低优先级 |
| `dispel_on_apply` | 施加成功时按 `buff_tags` 自动驱散指定类别的其他 Buff |
| `period_ticks` / `snapshot_stats` | 周期回调间隔（tick）与施加瞬间锁定的施法者属性列表 |
| `clear_on_death` | 实体死亡时是否自动清除（默认 `true`） |

## 叠加规则与计时方式（`stacking:` 与 `clock_type:`）

| 选项 | 可选值 | 说明 |
| --- | --- | --- |
| `stacking.ownership` | `SHARED_ON_TARGET` / `PER_SOURCE` | 目标身上所有人共享一个槽位，还是每个施法者各算各的 |
| `stacking.mode` | `NONE` / `STACK_UP_TO_MAX` / `INDEPENDENT` / `REPLACE` | 不叠加 / 叠层到上限 / 每次各算各的时间 / 新的直接替换旧的 |
| `stacking.refresh` | `REFRESH` / `KEEP` | 再次施加时把时长刷满，还是保留原有剩余时间 |
| `clock_type` | `ONLINE_TIME` / `WALL_CLOCK` | 仅在线计时（下线暂停），或按现实时间流逝（离线也会到期） |

::: tip 常见配法速套
- **团队共享叠层减益**（如破甲、霜噬减速）：`SHARED_ON_TARGET` + `STACK_UP_TO_MAX` + `REFRESH`。
- **多人不互相顶掉的状态**（如各自触发的流血/印记）：`PER_SOURCE` + `INDEPENDENT`。
- **下线也照常倒计时的限时增益**：`clock_type: WALL_CLOCK` + `persistent: true`（须同时开启 `config.yml` 中的 `storage.enabled: true`）。
:::

## 模板职责边界提醒

`buffs/` 下的配置文件只定义状态本身的时长、叠层、修饰器、标签与互斥关系；「何时施加 Buff」以及「持有该 Buff 时触发什么技能或额外伤害」统一交给 [Crucible 物品规则](/plugins/crucible) 或 [Impulse 规则](/plugins/impulse-rules) 配置。

联动插件还支持按施法来源精确增减层数、精确消耗指定层数、微调剩余时长或暂停与恢复计时：计时暂停期间属性与标签保持生效，到期和周期回调同步冻结；多来源共享同一时钟时不允许单方暂停或调时。手动测试 Buff 的指令见 [指令与权限大全](/guide/commands#mythattr)。
