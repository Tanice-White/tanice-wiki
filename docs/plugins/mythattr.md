---
title: 属性与派生
prev:
  text: Strata · 预验收、激活与扩展
  link: /plugins/strata-deploy
next:
  text: 资源与动态流
  link: /plugins/mythattr-resources
---

# 属性与派生

MythAttr 用来给服务器添加自定义 RPG 属性（如攻击力、暴击率、法术强度、冰霜抗性），并决定这些属性之间如何联动、哪些属性需要同步到原版血量和移速上。

首次启动时，插件会在 `plugins/MythAttr/` 下自动创建空的 `stats/`、`buffs/` 目录以及带中文注释的 `plugins/MythAttr/config.yml`（仅含 `execution` 按服开关、`storage`、`control`、`lifecycle`、`init`、`health_bar` 与 `integrations` 骨架，**不写入 `vanilla.yml` 或任何示例属性/Buff**；手写 `config.yml` 保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/mythattr lint` 与 `/mythattr reload` 保持只读，删除 `config.yml` 需重启重建）。`stats/` 目录递归读取任意文件名与子目录中的 `.yml`、`.yaml`（允许的顶层分段为 `stats`、`resources`、`modifiers`）。请勿在根目录保留旧版 `stats.yml`、`buffs.yml` 或 `damage.yml`，否则校验会失败。

## 分服运行开关（`config.yml` 的 `execution`）

在 `plugins/MythAttr/config.yml` 的 `execution` 节可按子服角色独立关闭非玩家采样、原版属性/药水映射、资源流转或 Buff 计算（9 个键均为严格布尔值，默认全为 `true`；未知键、扁平写法 `execution.non-players` 或非布尔值均会校验失败）。**修改 `execution` 任意项或 `storage.enabled` 必须重启服务器**（`/mythattr reload` 会拒绝变动并保持活动设置），重启后用 `/mythattr features`（`mythattr.features.view`）与 `/mythattr features explain <feature>`（`mythattr.features.explain`）核对：

```yaml
execution:
  non-players: true
  vanilla-attributes: true
  vanilla-inputs: true
  potion-rules: true
  resource-costs: true
  resource-flows: true
  buff-applications: true
  buff-modifiers: true
  buff-periodic: true
```

| `execution.*` 配置项 | 关闭后的实际行为与冲突校验 |
| --- | --- |
| `non-players` | 不监听非玩家实体入世/离世、跳过区块扫描与非玩家药水规则（通过纯 API 创建的无实体类型 UUID 档案仍可用） |
| `vanilla-attributes` | 停止读写原版属性及同步生命/饱食消耗（属性仍按定义基础值、本地修饰器与派生计算；`food`/`saturation`/`air` 保持原版资源）。**冲突规则：关闭时必须保持 `health_bar.resource: ""`**（仅关生命同步可保持本项开启并留空 `health_bar.resource`） |
| `vanilla-inputs` | 停止监听原版装备、药水与切手事件，不采样 `vanilla.yml` 的属性映射 |
| `potion-rules` | 不注册药水规则监听与登录清理，停用 `vanilla.yml` 的药水拦截/缩放/转译 |
| `resource-costs` | 拒绝资源扣费（`charge`、`batch`、负数 `add`）、预留冻结与带 `COST` 原因的改动；不影响伤害结算、正数 `set`/`add` 与自动资源流 |
| `resource-flows` | 暂停 `flow:` 定时回复/衰减（保留玩家存档内已保存的等待延迟，后续重新开启时续接） |
| `buff-applications` | 拒绝新施加 Buff、正向增层/延长时间与暂停计时；仍保留读档恢复、减层/减时、取消暂停、撤回/移除/驱散与自然到期。**冲突规则：`potion-rules: true` 且 `vanilla.yml` 含 `action: TRANSLATE` 时不可关闭本项** |
| `buff-modifiers` | Buff 不向属性挂载任何修饰器（仍保留 `granted_entity_tags`、层数与时长供条件判断） |
| `buff-periodic` | 不调度 `period_ticks` 周期回调（`ONLINE_TIME` 与 `WALL_CLOCK` 自然到期照常生效） |

## 在自定义页面查看个人属性

首次生成的 `plugins/MythAttr/config.yml` 已预填 `integrations.catalog`（默认 `enabled: true`、四项列表为空）与 `integrations.visor.enabled: true`。在 `integrations.catalog` 下选择需要向页面公开的字段，即可通过 [Tenon 数据目录](/plugins/tenon#catalog) 读取 `mythattr.hud`（玩家默认拥有 `mythattr.hud.self` 权限，设置 `enabled: false` 可关闭）。修改后执行 `/mythattr reload`，并用 `/mythattr lint` 核对注册状态：

| 配置列表 | 行 KEY 示例 | 可读内容与默认状态 |
| --- | --- | --- |
| `resources` | `resource.hp` | 默认为空；填入资源 ID 后提供当前值 `value` 与上限 `max` |
| `stats` | `stat.move_speed` | 默认为空；填入选定属性 ID 后展示最终面板值 |
| `contributions` | `contribution.hp` | 默认为空；展示指定资源的剩余贡献总量 |
| `buffs` | `buff.bonus` | 默认为空；展示正数层数（自动跳过已隐藏 HUD 的 Buff） |

四项列表默认均为空，合计最多公开 512 项，每行均提供 `name`、`value` 与 `desc` 文本字段；在 Studio 排版前可执行 `/tenon catalog export` 导出最新样例。

## 添加属性、原版桥接与派生联动

在 `plugins/MythAttr/stats/` 下的 YAML 文件中，`stats:` 下可直接写简写基础值，或展开配置 `base`、`min`、`max`、`vanilla_bridge` 以及 `derivations`（按本服战斗公式需求自行定义所需属性）：

```yaml
stats:
  attack: 10
  defense: 0
  damage_reduction: 0
  protection: 0
  projectile_protection: 0
  blast_protection: 0
  fall_protection: 0
  magic_resist: 0
  crit_chance: { base: 0.05, min: 0.0, max: 1.0 }
  crit_damage: 1.5
  fire_resist: 0.0
  armor_pen_pct: 0.0
  armor_pen_flat: 0.0
  max_hp: { vanilla_bridge: minecraft:max_health }
  move_speed: { vanilla_bridge: minecraft:movement_speed }
  strength:
    base: 5
    min: 0
    max: 100000
    derivations:
      - { to: attack, source: FINAL, bucket: FLAT, factor: 2.0 }
      - { to: max_hp, source: FINAL, bucket: FLAT, factor: 5.0 }
```

- 在 `stats/` 注册好 `attack`、`defense`、`damage_reduction`、`protection`、`fire_resist` 等战斗属性后，即可在 `vanilla.yml` 中把原版药水、原版装备和附魔映射到这些统一属性上（详见 [伤害与原版接管](/plugins/mythattr-damage#让药水-装备和附魔提供属性-mythattr-vanilla-yml)），并供 `Impulse/damage.yml` 调用。
- `vanilla_bridge`：直接绑定原版属性键（如 `minecraft:max_health`、`minecraft:movement_speed`、`minecraft:armor`），玩家穿戴装备或获得 Buff 时会自动同步生效。每个原版键只绑定一次，**严禁同时配置 `base`、`default_base`、`min`、`max` 或非恒等 `scale`/`offset`**，否则重载会被拒绝。
- `derivations`：让源属性自动带动其他属性（如每点力量加 2 点攻击与 5 点生命上限）；`source: FINAL` 表示按结算后的最终值派生，`bucket` 决定加到目标属性的哪一档，`factor` 为换算系数。若配置成环，重载时会报错拦下。

## 公式派生与条件修饰器

除了固定倍率 `factor`，`stats/` 下的 YAML 还支持多属性公式派生以及按实体状态动态开关的顶层条件修饰器（以下示例可直接合并到 `stats/` 的任意配置文件中，`modifiers:` 与 `stats:`、`resources:` 同级）：

```yaml
stats:
  reserve_max: 100
  aptitude:
    base: 4
    derivations:
      - to: extra
        bucket: FLAT
        expression: 'sqrt(stat.aptitude * stat.focus)'
        when: 'stat.aptitude >= 1'
  focus: 9
  extra: 0
  gain: 1

resources:
  reserve:
    max_stat: reserve_max

modifiers:
  - stat: gain
    bucket: FLAT
    value: 'self.stat.extra / 10'
    when: 'self.resource.reserve.ratio < 0.5'
```

- **公式派生（`expression` / `when`）**：需要组合多个属性或做非线性换算时，在 `derivations` 中用 `expression` 与可选 `when` 替代 `factor` 和 `source`（两者不可混写，且表达式或条件必须引用当前所属属性）。表达式支持 `stat.<ID>`（最终值）、`base.<ID>`（基础值）、`bonus.<ID>`（额外值），原版属性使用声明的别名；可用四则运算、`min`、`max`、`sqrt`、`clamp`，以及最外层 `log(expr)` 取正数自然对数。
- **顶层条件修饰器（`modifiers:`）**：依据实体自身状态动态挂载或撤销修饰器，支持填写 `stat`、`bucket`、`value` 与可选 `when`（省略 `when` 时始终生效，条件为假或动态值不可用时自动撤销）。`value` 和 `when` 可读取 `self.stat.<ID>`、`self.resource.<ID>.current / max / ratio`、`self.tag.<标签>` 与 `self.buff.<ID>.stacks`。
- **校验、触发与配额**：属性、资源上限与条件修饰器之间成环会拒绝加载；所有 `stats/` 文件汇总后最多配置 64 条顶层 `modifiers`，单条表达式成本上限为 32、整份上限为 256；仅在实体就绪与收到变更通知时重算（不轮询绕过服务写入的外部变更），每 tick 默认最多更新 1024 个待处理实体，超出部分排队。删除仍被条件规则修饰的目标属性前，须先移除对应规则并成功重载。

## 四种加成是怎么叠算的？

当玩家同时穿着多件装备、身上又挂着多个 Buff 时，同一属性的加成按以下顺序合算，并最终限制在 `[min, max]` 范围内：

```text
最终面板 = ((基础值 + 所有 FLAT) × (1 + 所有 INC) × 各个 (1 + MORE) 连乘) + 所有 FINAL_FLAT
```

| 修饰类型 | 怎么算 | 平时用来配什么 |
| --- | --- | --- |
| `FLAT` | 直接加在基础值上 | 武器白字攻击、护甲基础防御 |
| `INC` | 所有百分比先相加，再一起乘 | 装备词条 `+15% 攻击`、普通增伤 Buff |
| `MORE` | 每个独立相乘（总增） | 狂暴姿态 `最终数值 ×1.25`、稀有词条 |
| `FINAL_FLAT` | 算完百分比后最后再加的固定值 | 不受百分比放大或缩小的固定加成 |

调试某位玩家的具体加成来源与派生链路，可使用 `/mythattr stat explain <目标> <属性ID>`（见 [指令与权限大全](/guide/commands#mythattr)）。

::: tip 修改数值定义后的联动重载顺序
在 `Crucible/items/` 与 `Habitat/actors/` 中引用了这里的属性时，修改 `stats/` 下的 YAML 后先执行 `/mythattr reload` 并等待成功，联动插件会自动同步最新属性定义；如果同时改过装备或生物文件，再分别执行对应插件的校验与重载即可。
:::
