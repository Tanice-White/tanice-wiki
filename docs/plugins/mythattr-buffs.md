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

MythAttr 的自定义 Buff 配在 `plugins/MythAttr/buffs.yml` 里，用来做原版药水实现不了的各种状态：加攻击力、可叠层的霜噬减速、各来源独立的流血计数、霸体标签、互斥光环等等。

## 写第一个可叠层 Buff

下面定义一个最多叠 3 层的「战意」Buff，每层加 2 点攻击并授予实体标签 `state.buff.focus`（20 TPS 下 `100` tick 约为 5 秒）：

```yaml
buffs:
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
- `persistent`：是否随玩家存档保存（临时战斗 Buff 保持 `false`）。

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
- **下线也照常倒计时的限时增益**：`clock_type: WALL_CLOCK` + `persistent: true`。
:::

## 模板职责边界提醒

`buffs.yml` 只定义状态本身的时长、叠层、修饰器、标签与互斥关系；「何时施加 Buff」以及「持有该 Buff 时触发什么技能或额外伤害」统一交给 [Crucible 物品规则](/plugins/crucible) 或 [Impulse 规则](/plugins/impulse-rules) 配置。手动测试 Buff 的指令见 [指令与权限大全](/guide/commands#mythattr)。
