---
title: 资源与动态流
prev:
  text: 属性与派生
  link: /plugins/mythattr
next:
  text: Buff 效果
  link: /plugins/mythattr-buffs
---

# 资源与动态流

做技能系统少不了法力值（蓝条）、体力条、怒气槽或专注值这类会随时消耗和回复的数值条。它们都配在 `plugins/MythAttr/stats.yml` 的 `resources:` 下面。

## 三个原版自带的资源（不用自己新建）

以下 3 个原版数值 MythAttr 已经预先注册，在技能耗费 `costs:`、`consume:` 和混合批扣里直接写名字就能用，**不要在 `stats.yml` 中重复定义**：

| 资源 ID | 适用对象与范围 | 常见玩法 |
| --- | --- | --- |
| `food` | 玩家（`0..20` 整数） | 消耗饱食度冲刺或发动重击 |
| `saturation` | 玩家（`0..20` 小数，如 `0.5`） | 与饱食度分开读写，做高级料理回复 |
| `air` | 玩家与生物（单位 tick，不可透支） | 搭配 `self.submerged` 做水下消耗氧气的技能 |

单次混合批扣支持同时扣除原版资源与自定义资源（例如一次技能同时扣饱食度、氧气和蓝量），任一项不足则整单不扣。

## 新建自定义法力条 / 专注条

下面新建一个 `mana`（法力值），把它的上限挂在 `max_mana` 属性上——这样穿戴加最大法力的装备时，蓝条上限也会自动变长：

```yaml
stats:
  max_mana: { base: 100, min: 0 }

resources:
  mana:
    max_stat: max_mana
    initial_ratio: 0.5
    max_change_policy: PROPORTIONAL
    reset_on_respawn: true
```

- `max_stat`：绑定一个已在 `stats:` 定义的属性作为上限。
- `initial_ratio`：角色首次初始化时的初始比例（`0.0..1.0`）。
- `max_change_policy`：换装备导致上限突然变化时，当前余额如何调整（以当前 `40/100` 上限升到 `150` 为例）：

| 选项 | 变化后余额 | 适用场景 |
| --- | ---: | --- |
| `PROPORTIONAL` | `60` | 保持百分比不变（原 40% 仍为 40%） |
| `CLAMP` | `40` | 仅在超出新上限时截断 |
| `KEEP_DEFICIT` | `90` | 保持已消耗缺口（缺少 60 点不变） |

## 按在线状态回复或衰减（`flow:`）

使用 `flow:` 可以按固定间隔依据条件分支动态回复或衰减资源。省略 `flow:` 时不会为该资源创建定时任务：

```yaml
stats:
  focus_max: 100
  focus_rate: 4

resources:
  focus:
    max_stat: focus_max
    initial_ratio: 1.0
    max_change_policy: PROPORTIONAL
    flow:
      interval: 20
      delay: { after: [COST], ticks: 60 }
      rules:
        - when: "self.sprinting"
          per_second: -2
        - when: "self.sneaking"
          per_second: "self.stat.focus_rate * 2"
        - when: "conditions.night && resource.current > 0"
          per_second: -4
        - per_second: "self.stat.focus_rate"
```

- `interval`：结算周期（在线逻辑 tick，`20` 即每秒一次），每次执行**第一条命中的规则**并按 `per_second × interval / 20` 结算（正数回复、负数衰减，只有最后一条兜底规则可省略 `when`）。
- `delay`：可选延迟窗口。发生 `after` 中指定的扣减（如 `COST`）后，下次到期至少推迟 `ticks` 个在线 tick；若只想延迟回复而不延迟衰减，去掉 `delay` 并在回复分支写 `resource.ticks_since_cost >= 60`。
- `when` 直接使用 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实)，可引用 `conditions.<名称>`、`world.*` 以及以下资源流专属字段：

| 可读字段 | 含义 |
| --- | --- |
| `resource.current` / `resource.max` / `resource.ratio` / `resource.contribution` | 当前资源的余额、上限、比例与贡献总量 |
| `resource.ticks_since_cost` | 距离上次扣费已经过了多少在线 tick |
| `self.resource.<ID>.current` | 读取自身其他资源（ID 含连字符时在 `flow` 下写 `resource_aliases`） |
| `self.sprinting` / `self.sneaking` | 疾跑（仅玩家）与潜行状态 |
| `self.stat.<ID>` / `self.buff.<ID>.stacks` / `self.tag.<ID>` | 属性最终值、Buff 层数与实体标签 |

要在客户端 HUD 显示自定义资源，在 `plugins/MythAttr/config.yml` 的 `integrations.visor.resources` 中增加映射即可（例如 `focus: mythattr:focus`）。用 `/mythattr resource list @s` 可实时试算当前命中的规则与下次到期倒计时。
