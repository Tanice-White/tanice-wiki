---
title: 技能与按键
prev:
  text: Crucible · 多形态与序列帧
  link: /plugins/crucible-visuals
next:
  text: 攻击形态与模板
  link: /plugins/impulse-delivery
---

# 技能与按键

Impulse 负责主动技能、伤害规则（`damage.yml`）、空间投递、悬浮剑阵、生物行为配置（`behaviors/`）以及战斗触发规则。

首次启动时，插件会在 `plugins/Impulse/` 下自动创建五个空内容目录（`skills/`、`attacks/`、`rules/`、`behaviors/`、`extensions/`）与带中文注释的 `plugins/Impulse/impulse.yml`（含 `execution`、`policy` 与 `statistics` 默认设置，**不写入 `damage.yml` 或任何示例技能/规则**；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/impulse lint` 与 `/impulse reload` 保持只读）。缺少 `damage.yml` 时自动使用 `impulse:raw` 原版减免。

启用完整战斗模式（默认 `execution.preset: full`，或单独开启了 `targeting.search`、`settlement.damage`、`movement.external` 任意一项）前，必须先在 `MythAttr/stats/` 定义生命资源（其 `max_stat` 绑定 `minecraft:max_health`）并在 `MythAttr/config.yml` 将 `health_bar.resource` 设为该资源 ID；**主城等纯表现子服可在首次启动前预先写入 `plugins/Impulse/impulse.yml` 的 `execution: { preset: visual-only }`，免除生命绑定要求**（所需前置插件仍须安装）。

Impulse 里的技能是**通用招式库**，本身不写死绑定某一件武器；具体哪把武器按什么键放哪个技能，统一在 [Crucible 物品规则](/plugins/crucible#给武器绑上技能和战斗效果) 中配置。

## 分服执行策略与纯表现模式（`impulse.yml` 的 `execution`）

在 `plugins/Impulse/impulse.yml` 的 `execution` 节可按子服角色选择完整战斗或纯表现预览，并细粒度控制原版伤害、表现、索敌碰撞、结算、位移与运行组件（未知键或非布尔值会校验失败）。**修改 `execution` 任意设置必须重启服务器**（`/impulse lint` 与 `/impulse reload` 检测到变更会报错并沿用当前配置；`policy`、`statistics`、`visor`、`damage.yml` 与内容目录仍支持热重载），重启后用 `/impulse features`（权限 `impulse.command.features`）核对：

```yaml
execution:
  preset: full                      # full（默认，全开）| visual-only（仅保留动作、特效、弹道与原版伤害放行）
  vanilla-damage: true              # false 直接取消所有生物的 EntityDamageEvent（DENY）
  # 以下子项注释时按预设与前提自动继承；取消注释可单覆盖（注意连同所属分组键一起取消注释）：
  # vanilla-damage-processing: true # 需 settlement.damage: true；false 时放行原版伤害（PASSTHROUGH）
  # presentation: { animation: true, effects: true, trajectories: true, block-clipping: true }
  # targeting:    { search: true, collision: true }
  # settlement:   { damage: true, defense: true, healing: true, costs: true, buffs: true }
  # movement:     { self: true, external: true }
  # summons: true
  # behaviors: true
  # threat: true
  # passive-rules: true
  # statistics: true
```

| 分组与键 | `visual-only` 默认 | 依赖前提与关闭后行为 |
| --- | :---: | --- |
| `vanilla-damage` / `vanilla-damage-processing` | `true` / `false` | `vanilla-damage: false` 拦截全部生物原版/环境伤害（`DENY`，不影响技能伤害）；`true + false` 放行游戏原版处理（`PASSTHROUGH`）；`true + true` 走 Impulse 伤害管线（`PROCESS`，需 `settlement.damage: true`） |
| `presentation.animation` / `effects` / `trajectories` / `block-clipping` | `true` / `true` / `true` / `false` | 分别控制挥手/拉弓动画、PX 特效与飘字、弹道轨迹渲染、纯表现射线/连线的方块遮挡裁切（均不改变战斗判定） |
| `targeting.search` / `collision` | `false` / `false` | `collision` 须以 `search: true` 为前提；任一关闭时无实体接触、无 `object` 对象、无区域脉冲，弹道/区域/连线切入纯表现预览，`/impulse lint` 会提示缺少独立动画/特效表现的技能 |
| `settlement.damage` / `defense` / `healing` / `costs` / `buffs` | 全 `false` | 关闭 `damage` 会隐藏 `/impulse damage` 且命中退化为纯接触；`defense` 须以 `damage: true` 为前提；关闭 `costs` 剥离全部费用/预留/周期扣费；`healing` 与 `buffs` 分别拦截规则资源回复与 Buff 动作 |
| `movement.self` / `external` | `false` / `false` | 分别控制自身受管位移与对他人施加的牵引/击退/打断/类别锁 |
| `summons` / `behaviors` / `threat` | 全 `false` | `summons` 需 `targeting.collision: true`（关闭后仅播放一次待机预览特效）；`behaviors` 与 `threat` 需 `targeting.search: true` |
| `passive-rules` / `statistics` | `false` / `false` | 关闭 `passive-rules` 停用 `rules/*.yml`、`active-when`、`consume` 与非按键装备规则（仅保留 `left`/`right`/`visor:*`）；关闭 `statistics` 停用统计引擎与 `{impulse.*}` 占位符 |

## 让玩家从菜单使用技能

Visor 为可选依赖；未安装 Visor 时，原版左右键仍可触发已装备的单次技能，蓄力松手与滚轮调节需要配套 Visor 客户端（安装或移除 Visor 后请重启服务器）。按需授予默认关闭的 `impulse.input`，菜单按钮执行 `/impulseinput left` 或 `/impulseinput right`，请求本人当前装备的单次技能；客户端握手成功后还可使用 `/impulseinput visor:按键名`。消耗、冷却与按键上下文由 Impulse 复核，指令被接收不保证技能已结算，不要把管理指令作为普通玩家入口。

## 写出第一个技能

在 `plugins/Impulse/skills/slash.yml` 中新建一个扇形挥砍：冷却 8 tick、前摇 2 tick、后摇 5 tick，向前方 4 格 100° 扇形最多 5 个敌对目标造成 `1 + attack × 0.5` 点近战伤害并附带击退和微挑空：

```yaml
slash:
  consume-block: false
  gate: { cooldown: 8, buffer: 3, cancel-from: 5, cancel-until: 7 }
  drive: { mode: ONCE, windup: 2, recovery: 5 }
  delivery: { shape: SECTOR, relation: ENEMY, range: 4, angle: 100, max-targets: 5 }
  impact:
    formula: '1 + attacker.attack * 0.5'
    tags: [damage.physical.melee]
    knockback: 0.35
    lift: 0.1
```

保存后先用 `/impulse lint` 预检，再执行 `/impulse reload` 热重载（会自动通知 Crucible 重编译装备规则；若同时改了物品文件，仍需重载 Crucible），也可以用 `/impulse skill cast slash` 试放（完整命令见 [指令与权限大全](/guide/commands#impulse)）。

## 给技能写伤害公式（`impact.formula`）

技能、攻击模板与召唤招式的伤害输入统一写在 `impact.formula`（固定数值可直接写 `formula: 8`），支持读取攻击方与受击方的 [MythAttr](/plugins/mythattr) 属性及条件分支：

```yaml
impact:
  formula: '1 + attacker.attack * 0.5 + if(target.defense >= 20, 2, 0)'
  tags: [damage.physical.melee]
```

- **公式语法**：支持 `attacker.<属性>`、`target.<属性>`（属性名含连字符时写 `attacker[wand-power]`）、四则运算、括号、`pow`、`min`、`max`、`clamp` 以及 `if(条件, 成立值, 否则值)`（支持 `>`、`>=`、`<`、`<=`、`==`、`!=`）。
- **蓄力倍率控制**：蓄力技能默认乘全局蓄力曲线；若在公式里显式使用 `0..1` 的 `charge`（如 `formula: 'attacker.attack * (1 + pow(charge, 2))'`），则完全由公式决定蓄力增伤。
- **发射瞬间锁定属性**：投射物和路径攻击在出手时锁定攻击者属性（包含装备、附魔与力量等药水加成），召唤物每次出手也会重新采样，命中时逐个读取目标防御与抗性；途中换武器或药水到期不会改写已发出的那一击。持续区域则在每次脉冲时重新采样。修改伤害规则前建议等已发射的攻击结束，以免旧攻击因缺少新规则所需字段而被拒绝。
- **两段分工明确**：技能 `impact.formula` 负责计算初始伤害输入，随后由 `damage.yml` 按 `tags` 统一处理暴击、护甲、抗性或分类型混合伤害（见 [伤害与原版接管](/plugins/mythattr-damage#单一伤害与分类型混合伤害-impulse-damage-yml)），请勿在两边重复减伤。只需要纯接触触发规则时写 `operation: contact` 并省略 `formula` 和 `tags`。

## 绑定额外快捷键与冷却 HUD（`R` / `V` / `G` 等）

在 `plugins/Impulse/impulse.yml` 里可以注册任意额外技能快捷键，装了 Visor 客户端 Mod 的玩家可在按键设置中自由改键：

```yaml
visor:
  stance: key.keyboard.r
  ultimate: key.keyboard.v
  recall: key.keyboard.g
```

- 注册后在 Crucible 武器规则里写 `trigger: "visor:stance"` 即可响应 `R` 键。
- **不要**把自定义键命名为 `left` 或 `right`，也不要把同一个默认键同时分给两个快捷键。
- **每按键冷却 HUD 绑定**：Impulse 会自动向 [Visor](/plugins/visor) 同步每个输入槽的技能状态与冷却进度，样式模板可直接绑定 `impulse:slot.<key>` 和 `impulse:cd.<key>`（例如 `impulse:cd.recall`、`impulse:cd.left`）。

## 冷却、充能、预留扣费与门禁（`gate:` 与 `cue:`）

```yaml
frost_burst:
  gate:
    cooldown: "24 / max(0.5, action.rate)"
    cooldown-start: RELEASE
    cooldown-group: dash
    charges: 2
    recovery: SERIAL
    shared-cooldown: { group: combat, ticks: 4 }
    buffer: 4
    cancel-from: 10
    cancel-until: 16
    permission: "cap:skill.frost_burst"
    costs:
      start:
        stamina: 5
      reserve:
        amounts: { mana: 15 }
        commit: RELEASE
        timeout: 100
        on-interrupt: RELEASE
  cue:
    start: "citadel:frost_burst"
    item-cooldown: ALWAYS
```

- **充能与冷却池**：`cooldown` 支持整数或公式（起手时求值并向上取整，单位 tick）；`charges`（`1..64`，默认 `1`）配置充能次数，`recovery` 可选 `SERIAL`（排队逐层恢复）或 `PARALLEL`（各层独立计时）；同一 `cooldown-group` 下的技能共享充能池，容量与恢复方式须一致。
- **冷却起算点与公共冷却**：`cooldown-start` 默认 `START`，也可设为 `RELEASE`（进入生效期）、`HIT`（首次有效接触；在关闭接触或伤害的纯表现模式下自动退回 `RELEASE`）或 `END`（自然完成），延后计时时起手先占位，未达成指定阶段则自动归还；`shared-cooldown` 声明独立的公共冷却组，始终从起手计算。管理员与规则可通过 `/impulse skill cooldown`、`/impulse skill charges` 或规则 `cooldown:` 动作动态调整、暂停、恢复或重置冷却与充能。
- **三段式付费（`costs`）**：（当 `execution.settlement.costs: false` 时，以下费用、预留与周期扣费全部跳过）
  - `start`：起手一次性扣除（任一项不足则整单不扣，每项最多 16 种资源）。
  - `reserve`：起手先冻结 MythAttr 自管资源（不支持映射生命与原版平台资源），在 `commit: RELEASE` 或 `HIT` 时整批提交一次（当 `settlement.costs: true` 但关闭了接触或伤害时，`commit: HIT` 会校验失败）；`timeout` 默认 `1200` tick，被打断时默认 `on-interrupt: RELEASE` 释放预留（设为 `COMMIT` 则在打断时尝试扣费）。
  - `periodic`：仅限 `CHANNEL` 引导模式，写 `{ interval: 20, amounts: { mana: 2 }, on-failure: SKIP }`；余额不足时默认 `END` 结束引导，设 `SKIP` 则跳过本期投递、下期重试。
- `buffer` / `cancel-from` / `cancel-until`：预输入缓冲与普通连招取消窗口。
- `cue.item-cooldown`：控制是否同步显示原版物品冷却遮罩与 ActionBar 冷却提示（可设 `ALWAYS`、`NEVER` 或留空采用默认策略）。
- `gate.permission` 支持三种门禁前缀（施放准入、回调返回与后续持续动作推进前均会复查，玩家以外的实体无法通过）：

| `gate.permission` 示例 | 判断来源 |
| --- | --- |
| `impulse.skill.example` | Bukkit / LuckPerms 权限 |
| `cap:access.example` | [Charter](/plugins/charter) 当前世界的资格 |
| `ach:path:example` | [Charter](/plugins/charter) 已完成成就 |

## 点按、蓄力与持续引导（`drive:`）

::: code-group
```yaml [点按 ONCE]
drive:
  mode: ONCE
```

```yaml [蓄力 CHARGE]
drive:
  mode: CHARGE
  max-charge: 8
  hold: true
```

```yaml [引导 CHANNEL]
drive:
  mode: CHANNEL
  active: 60
  interval: 10
```
:::

- **ONCE**：点按即发。
- **CHARGE**：按住蓄力，松手或蓄满释放，伤害公式可用 `charge` 或 `action.rate` 读取蓄力比例。若希望满蓄后持续保持姿态、等玩家松手才发射，设置 `hold: true` 并通过物品 `right` 或已注册的 `visor:` 按键触发（需配套客户端传回松手动作；命中、装备等自动触发不带松手动作）。
- **CHANNEL**：按住期间持续 `active` tick（设为 `0` 表示无期限引导，需主动释放或打断），每 `interval` tick 触发一次判定。

## 动作控制与条件连招（`action:`） {#动作控制与连招}

在技能下配置 `action:`，可细粒度控制动作类别、打断/取消阶段、打断后硬直以及基于命中或落空结果的分支连招：

```yaml
first:
  attack: ray
  drive: { windup: 1, active: 1, recovery: 3 }
  action:
    category: spell
    priority: 2
    interruptible: [WINDUP, RECOVERY]
    cancellable: [RECOVERY]
    interrupt-recovery: 2
    projectiles: KEEP
    branches:
      - { input: left, outcome: HIT, from: 2, until: 8, skill: follow }
      - { input: left, outcome: MISS, from: 5, until: 8, skill: retry }
  rules:
    - { trigger: hit, target: hit, interrupt: { category: spell, priority: 3 } }
    - { trigger: hit, target: hit, block: { category: spell, ticks: 10 } }
```

- **类别与打断规则**：`category` 默认 `default`；规则 `block` 在 `1..1200` tick 内禁用该类别的新施放（单实体最多同时禁用 64 类），`interrupt` 按优先级（`0..1000000`）与 `interruptible` 阶段打断目标动作；主动取消与技能衔接看 `cancellable`。两份阶段列表默认均含 `WINDUP`、`CHARGING`、`ACTIVE`、`RECOVERY`，留空则禁止。
- **硬直与已发弹体**：外部打断或主动取消后，`interrupt-recovery`（`0..1200` tick）阻止该实体发起新动作；`projectiles` 默认 `KEEP`（已发弹体继续飞行），设 `CANCEL` 则一并撤销。
- **结果分支连招（`branches`）**：最多 16 条，按顺序选首个匹配项；窗口 `from`（默认 `0`）至 `until`（上限 `1200`）从上个动作启动时计。`outcome` 可选 `ANY`（默认）、`HIT`（已确认命中）、`MISS`（自然结束且未命中）、`COMPLETE`（自然结束）或 `INTERRUPTED`（被打断或取消）。分支窗口替代普通 `gate.cancel-from` / `cancel-until`，目标技能独立检查权限、资源与冷却。

## 主动防御窗口（`defenses:` 与 `defense:`） {#主动防御窗口}

先在 `plugins/Impulse/damage.yml` 的 `defenses:` 下声明格挡、招架或闪避窗口，再在技能顶层写 `defense: <窗口ID>` 绑定即可（带防御窗口的技能不能搭配 `costs.reserve`、`cooldown-start: HIT`、`summon` 或 `behavior`）：

```yaml
# plugins/Impulse/damage.yml
defenses:
  guard:
    mode: reduce
    outcome: block
    reduction: 0.6
    delay_ticks: 1
    duration_ticks: 8
    max_hits: 1
    priority: 10
    source: other
    match: { all: [damage.physical], none: [damage.unblockable] }
    direction: front
    angle: 120
```

```yaml
# plugins/Impulse/skills/guard.yml
raise_guard:
  defense: guard
  gate:
    cooldown: 20
    costs:
      start: { stamina: 4 }
```

- `mode` 可选 `accept`（保留原伤并标记成功）、`reduce`（按 `reduction ∈ (0, 1)` 减伤）、`negate`（全额抵消）与 `deflect`（抵消并默认输出偏转结果）；`outcome` 默认取模式名，可自定义为 `block`、`dodge`、`parry` 等。
- `channel` 可选 `any`、`active`、`vanilla`；`source` 可选 `any`、`other`、`self`、`direct`、`indirect`、`environment`；`angle`（默认 `360`）缩小扇形角度时，通过 `direction`（`front` / `right` / `back` / `left`）限定来袭方向。
- 仅对指向生命资源且公式结果大于零的伤害生效，按 `priority` 从高到低匹配首个窗口；在受击者的 `trigger: defense` 规则中可用 `event.defended`、`event.defense.<结果>`、`event.prevented` 或 `event.defense_failed` 触发反击与回复（详见 [规则与表达式](/plugins/impulse-rules)）。防御窗口需在 `impulse.yml` 中保持 `execution.settlement.defense` 与 `settlement.damage` 同时开启。

## 生物按条件持续选招与状态机（`behaviors/*.yml`）

除了固定时间轴外，还可以用 `type: impulse:decision` 让生物根据自身血量、目标距离、技能冷却与会话状态持续选招，并在 [Habitat 生物配置](/plugins/habitat#装配生物-actors-yml) 中通过 `behavior: example_phases` 挂载：

```yaml
# plugins/Impulse/behaviors/phases.yml
example_phases:
  type: impulse:decision
  interval: 5
  retry: 5
  states: [idle, charging, counter]
  counters: { hits: 2 }
  timers: { pause: 20 }
  events:
    damaged: { add: { hits: 1 } }
  perception:
    radius: 12
    interval: 10
    line-of-sight: true
    relation: ENEMY
    priority: recent_attacker
    memory-ticks: 100
    preempt: true
    hold-ticks: 20
  pursuit: { distance: 20, forget-after: 60 }
  movement: { anchor: origin, radius: 16, speed: 1, return-distance: 1 }
  rules:
    - when: "local.state.idle && target.present && self.health_ratio < 0.5"
      once: true
      change: { state: charging, set: { hits: 0 } }
      wait: 1
    - when: "local.state.charging && target.present"
      skill: example_held
      max-ticks: 12
      on-timeout: release
      interrupt-when: "local.count.hits >= 2"
      on-result:
        natural: { state: idle, restart: pause }
        interrupted: { state: counter }
        denied: { state: counter }
    - when: "local.state.counter && target.distance <= 4"
      skill: example_near
      on-result:
        natural: { state: idle, restart: pause }
```

- **会话状态机**：可在决策中声明 `states`（首项为初始状态，可读 `local.state.<名>` 与 `local.elapsed`）、`counters`（上限 `1..1000000`，可读 `local.count.<名>`）与 `timers`（时长 `1..1200` tick，可读 `local.timer.<名>`），三类合计最多 32 项。规则支持 `once: true`、`change` 状态迁移、`interrupt-when` 运行中打断以及 `on-result`（`natural` / `denied` / `interrupted` 及细分的 `cancelled` / `invalid` / `cost` / `rebind`）与 `events`（`hit` / `kill` / `damaged`）。
- **感知、优先级、追击与返回**：`perception.priority` 支持 `nearest`（默认）、`farthest` 与 `recent_attacker`（配合 `memory-ticks` 优先近期造成有效生命或护盾损失的攻击者）；开启 `preempt: true` 并设 `hold-ticks` 允许生物按周期改选严格更优的目标。`pursuit` 与 `movement`（`anchor` 可选 `origin`、`position`、`target`）控制追击与回程范围；生物不主动攻击玩家时，优先核对 [Lineage](/plugins/lineage) 的敌对关系、视线阻挡与区域保护。
- 持续决策仅挂载于生物，不能填入技能自身的 `behavior` 字段（受 `impulse.yml` 中 `execution.behaviors` 控制，需 `targeting.search: true`）。对 `hold: true` 的蓄力或无期限引导，必须声明正数 `max-ticks` 与 `on-timeout`（`release` 或 `interrupt`）。同屏生物较多时可保留默认错峰检查，并用 `/impulse status` 观察 `decisions` 与 `sensing` 队列状态。

## 在 Visor 显示个人战斗统计与按需统计

启用 [Visor](/plugins/visor) 侧栏后，可直接在 `plugins/Visor/hud.yml` 的 `lines` 中加入以下占位符（自动包含归属于该玩家的召唤物贡献）：

```yaml
panels:
  sidebar:
    enabled: true
    lines:
      - '每秒伤害  {impulse.dps}'
      - '累计伤害  {impulse.damage}'
      - '有效治疗  {impulse.healing}'
```

- **有效统计口径**：伤害按实际扣除的生命计算（目标剩 6 血时打出 20 伤最多记 6）；治疗只统计明确标记施加者的有效回复（自然回复、回蓝和上限变化不计入）。
- **按需累计**：累计值在玩家打开首个引用统计键的界面时开始计算，多个面板共用计数，最后一个相关界面关闭后自动清零。除 Visor 侧栏外，外部插件还可按需订阅单场战斗的扩展统计（包含溢出治疗、护盾吸收、主动格挡减免、打断次数、投射物拦截、去重控场时长以及按技能统计的施放/命中/目标数）；未订阅时不保留战斗历史，无需额外 YAML 配置。
- 可在 `plugins/Impulse/impulse.yml` 中调整统计窗口与刷新频率（受 `execution.statistics` 控制，`visual-only` 下默认关闭；修改以下数值后 `/impulse reload` 生效）：

```yaml
statistics:
  dps-window-ticks: 200   # 范围 1–6000（默认 10 秒），修改后会重新开始统计
  refresh-ticks: 10       # 范围 1–1200，修改时保留累计值
```

## 控场拦截、脱战计时与运行预算（`policy:`）

首次生成的 `plugins/Impulse/impulse.yml` 已预填 `policy.instances`、`policy.timelines` 与 `policy.decisions` 的默认运行预算（支持热重载），同时可在 `policy:` 下补充控场拦截标签（如 `deny-actor-tags` 眩晕/沉默、`deny-target-tags` 无敌、`deny-dash-tags` 定身、`deny-external-tags` 霸体）与脱战超时 `combat-timeout-ticks`（默认 `100`，范围 `1..1200`）。若服务器安装了常见反作弊插件（如 `GrimAC`），拉弓姿态告警会自动按需豁免，冲刺与击退仍正常受检，用 `/impulse status` 可核对对接计数。
