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

做技能系统少不了生命值、法力值（蓝条）、体力条、怒气槽或专注值这类会随时消耗和回复的数值条。它们都配在 `plugins/MythAttr/stats/` 目录下任意 YAML 文件的 `resources:` 下面。

## 三个原版自带的资源（不用自己新建）

以下 3 个原版数值 MythAttr 已经预先注册，在技能耗费 `costs:`、`consume:` 和混合批扣里直接写名字就能用，**不要在 `stats/` 下的 YAML 中重复定义这些资源及其上限属性 `food_max`、`saturation_max`、`air_max`**：

| 资源 ID | 适用对象与范围 | 常见玩法 |
| --- | --- | --- |
| `food` | 玩家（`0..20` 整数） | 消耗饱食度冲刺或发动重击 |
| `saturation` | 玩家（`0..20` 小数，如 `0.5`） | 与饱食度分开读写，做高级料理回复 |
| `air` | 玩家与生物（单位 tick，不可透支） | 搭配 `self.submerged` 做水下消耗氧气的技能 |

单次混合批扣支持同时扣除原版资源与自定义资源（例如一次技能同时扣饱食度、氧气和蓝量），任一项不足则整单不扣；普通生物可用氧气支付，不能支付饱食度或饱和度。

## 生命资源与自定义法力条 / 专注条

MythAttr 默认生成 `health_bar.resource: ""`（不绑定生命资源）。需要同步实体实际生命（例如接入 [Impulse](/plugins/impulse) 完整战斗系统）时，先在 `stats/` 下定义生命资源并让其 `max_stat` 绑定 `minecraft:max_health`，再在 `plugins/MythAttr/config.yml` 中配置 `health_bar.resource`（须保持 `execution.vanilla-attributes: true`；留空则关闭绑定。即便关闭 `vanilla-attributes`，内置 `food`、`saturation`、`air` 仍作为原版资源保留）。

下面新建一个生命资源 `hp` 和一个自管资源 `mana`（法力值），把 `mana` 的上限挂在 `max_mana` 属性上——穿戴加最大法力的装备时，蓝条上限也会自动变长：

```yaml
stats:
  max_hp: { vanilla_bridge: minecraft:max_health }
  max_mana: { base: 100, min: 0 }

resources:
  hp:
    max_stat: max_hp
    initial_ratio: 1.0
    max_change_policy: PROPORTIONAL
  mana:
    max_stat: max_mana
    initial_ratio: 0.5
    max_change_policy: PROPORTIONAL
    reset_on_respawn: true
```

- `max_stat`：绑定一个已在 `stats:` 定义的属性作为上限；生命资源的 `max_stat` 必须绑定 `minecraft:max_health`。
- `initial_ratio`：角色首次初始化时的初始比例（`0.0..1.0`），不会自动提供定时回复。
- `max_change_policy`：换装备导致上限突然变化时，当前余额如何调整（以当前 `40/100` 上限升到 `150` 为例）：

| 选项 | 变化后余额 | 适用场景 |
| --- | ---: | --- |
| `PROPORTIONAL` | `60` | 保持百分比不变（原 40% 仍为 40%） |
| `CLAMP` | `40` | 仅在超出新上限时截断 |
| `KEEP_DEFICIT` | `90` | 保持已消耗缺口（缺少 60 点不变） |

## 按在线状态回复或衰减（`flow:`）

使用 `flow:` 可以按固定间隔依据条件分支动态回复或衰减资源。省略 `flow:` 时不会为该资源创建定时任务；若在 `config.yml` 中关闭 `execution.resource-flows`，所有资源流暂停调度并保留存档内的延迟倒计时，待重新开启后继续：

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

- `interval`：结算周期（在线逻辑 tick，`20` 即每秒一次），每次执行**第一条命中的规则**并按 `per_second × interval / 20` 结算（正数按 `REGEN` 回复、负数按 `DECAY` 衰减，只有最后一条兜底规则可省略 `when`）。
- `delay`：可选延迟窗口。发生 `after` 中指定的扣减（如 `COST`）后，下次到期至少推迟 `ticks` 个在线 tick；若只想延迟回复而不延迟衰减，去掉 `delay` 并在回复分支写 `resource.ticks_since_cost >= 60`。
- `when` 直接使用 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实)，可引用 `conditions.<名称>`、`world.*` 以及以下资源流专属字段；当引用的资源或条件字段不可用时会直接跳过本次结算（不会落入兜底规则），若提供命名条件的插件重启或重新启用，执行 `/mythattr reload` 重新绑定即可：

| 可读字段 | 含义 |
| --- | --- |
| `resource.current` / `resource.max` / `resource.ratio` / `resource.contribution` | 当前资源的余额、上限、比例与贡献总量 |
| `resource.ticks_since_cost` | 距离上次扣费已经过了多少在线 tick |
| `self.resource.<ID>.current` | 读取自身其他资源（ID 含连字符时在 `flow` 下写 `resource_aliases`） |
| `self.sprinting` / `self.sneaking` | 疾跑（仅玩家）与潜行状态 |
| `self.stat.<ID>` / `self.buff.<ID>.stacks` / `self.tag.<ID>` | 属性最终值、Buff 层数与实体标签 |

要在客户端 HUD 显示自定义资源，在 `plugins/MythAttr/config.yml` 的 `integrations.visor.resources` 中增加映射即可（例如 `focus: mythattr:focus`）。用 `/mythattr resource list @s` 可实时查看当前余额、资源流命中的规则与下次到期倒计时；若自管资源存在进行中的冻结预留，列表还会一并显示冻结量（`reserved`）与可用余额（`available`）。

## 按原因缩放或拦截资源变化（`adjustments:`）

在对应资源下配置 `adjustments:`，可按变动原因对治疗、回复、扣费或衰减做倍率缩放、单次上限截断或方向拦截。可配置的原因包括 `HEAL`、`REGEN`、`COST`、`DECAY` 与 `CUSTOM`，同一原因只设一条：

```yaml
stats:
  reserve_max: 100
  gain: 1

resources:
  energy:
    max_stat: reserve_max
    adjustments:
      HEAL: { origin: SOURCED, multiplier: 1.5, limit: 20, direction: GAIN }
      REGEN: { multiplier: self.stat.gain }
      DECAY: { direction: DENY }
```

| 配置项 | 可选值与说明 |
| --- | --- |
| `direction` | `BOTH`（默认）、`GAIN`、`LOSS` 或 `DENY`；先检查方向，不符则拦截本次变化 |
| `multiplier` | 非负固定倍率，或引用 `self.stat.<ID>` 按实时属性动态缩放 |
| `limit` | 单次变化绝对值的非负上限，在乘算倍率之后生效 |
| `origin` | 默认 `ANY`；仅 `HEAL` 可设为 `SOURCED`（显式治疗来源）或 `NATIVE`（原版回血事件），缺少来源依据的写入不会命中限定规则 |

- 初始化、绝对值设置、上限校正、复活、原版同步与结算不自动套用 `adjustments`。
- 自管资源支持被持续技能或系统临时预留冻结余额，提交时再按 `COST` 扣费并重新应用调价；绑定生命与原版映射资源不支持预留。若在 `config.yml` 中设置 `execution.resource-costs: false`，所有 `COST` 变更、`charge`、`batch`、负数 `add` 与预留冻结都会被拒绝，伤害结算与自动资源流不受影响。
- 调试余额与扣费规则时，可使用 `/mythattr resource set`、`add`、`ratio`（按 0 到 1 比例设置）、`charge`（精确扣费）与 `batch`（如 `mana=5,food=2` 原子批扣，混合批扣不能耗尽绑定的生命资源）。其中 `resource set` 与 `resource add` 会输出请求量、调整量、实际变化与容量溢出明细，`resource add` 正数按 `HEAL`、负数按 `COST` 处理，不能用于直接验证 `REGEN`（完整命令见 [指令与权限大全](/guide/commands#mythattr)）。
