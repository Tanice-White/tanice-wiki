---
title: Mastery · 熟练度与成长
prev:
  text: CraftRite · 原版合成扩展
  link: /plugins/craftrite-vanilla
next:
  text: Custody · 保管与装备槽
  link: /plugins/custody
---

# Mastery · 熟练度与成长

让玩家挖矿提升攻击力，达到 2 级后再选择偏向生存还是输出。经验和选择跟随玩家，更换装备不会重置进度。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、支持永久资源贡献事务的 [MythAttr](/plugins/mythattr) 和 Mastery。首次启动会自动创建空的 `plugins/Mastery/definitions/`、`extensions/` 目录，以及带中文注释的 `plugins/Mastery/config.yml`（**不会写入任何示例定义或扩展**，状态中显示 `skills=0` 属于正常情况；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项，`/mastery reload` 不会写入该文件）。下例按方块破坏记录经验，需安装支持原版行为订阅的 [Charter](/plugins/charter)；若只使用原版合成（`vanilla:craft_item`）或游泳（`vanilla:swim_cm`），无需额外安装 Charter。

## 配置熟练度与互斥分支

以下示例按方块破坏事件（`vanilla:block_break`）计算经验；若需要区分天然矿石与合格工具掉落，将 `event` 换为 `vanilla:block_harvest` 并配置 `require` 条件即可（见 [Charter 采集复核](/plugins/charter#harvest)）。

将以下内容保存为 `plugins/Mastery/definitions/mining.yml`（需先在 `plugins/MythAttr/stats/` 中定义 `attack` 和 `max_hp` 属性）：

```yaml
skills:
  mining:
    thresholds: [20, 60, 140]
    sources:
      iron:
        event: vanilla:block_break
        subjects: [minecraft:iron_ore, minecraft:deepslate_iron_ore]
        rate: 2
    per-level:
      stats: {attack: 0.25}

nodes:
  miner_guard:
    skill: mining
    level: 2
    group: mining_path
    stats: {max_hp: 4}
  miner_power:
    skill: mining
    level: 2
    group: mining_path
    stats: {attack@flat: 2}
```

加载完成后从零经验开始，在成长页核对每一步。

| 累计挖掘 | 累计经验 | 等级 | 生效变化 |
| --- | --- | --- | --- |
| 10 块 | 20 | 1 | 攻击增加 0.25 |
| 30 块 | 60 | 2 | 攻击累计增加 0.5，可以选择路线 |
| 70 块 | 140 | 3 | 攻击累计增加 0.75，保留之前的选择 |

在成长页预览并确认 `miner_guard` 增加 4 点生命上限。改选 `miner_power` 时，旧加成撤下，新路线额外提供 2 点攻击（命令方式下需用 `/mastery switch miner_power`，默认需 OP 或单独授予 `mastery.switch.self`）。两个节点共用 `mining_path`，同一时间只能选一个。要恢复到仅有等级加成的状态，预览并确认撤销 `miner_power`（命令方式为 `/mastery revoke miner_power`，需 `mastery.revoke.self`）。

## 经验来源、规则匹配与防刷限额

`skills.<技能>.sources.<规则>.event` 支持以下可信行为来源。每条规则可配置 `worlds`、`subjects`、`origins`、`rate`（正倍率）、`priority`、`condition` 与 `multipliers`。同一技能面对单次行为时，按 `priority` 从高到低、再按规则 ID 升序只命中**第一条**满足筛选与条件的规则（即使该条因限额归零，也不会继续触发后续规则）；不同技能之间各自独立获益。

| `event` 键 | 来源与计量说明 |
| --- | --- |
| `vanilla:craft_item` | Paper 原生合成成品确认。`subjects` 为原版成品 ID；默认 `count: produced` 按产量，也可设为 `actions` 按合成次数 |
| `vanilla:swim_cm` | Paper 原生游泳增量（厘米），登录与切世界时自动重建或结清基线 |
| `vanilla:walk_under_water_cm` | Charter 水下步行厘米增量（不含游泳与漂浮） |
| `vanilla:block_harvest` | Charter 确认采集，支持 `require`（`origin`、`game-modes`、`suitable-tool`、`outcome`、`providers`、`items`）与 `count: actions\|delivered` |
| `vanilla:block_break`、`vanilla:block_place` | Charter 破坏或放置按次计数（同一技能内不得与 `vanilla:block_harvest` 在世界与方块上重叠） |
| `vanilla:entity_kill` | Charter 击杀归属，可用 `origins` 筛选生成原因 |
| `vanilla:player_join`、`vanilla:change_world` | Charter 进服或切世界按次计数 |
| `impulse:damage`、`impulse:healing` | [Impulse](/plugins/impulse) 实际生命变化量，可用 `origins: [direct]` 或 `[owned]` 区分直接与归属来源 |
| `craftrite:completed` | [CraftRite](/plugins/craftrite) 配方显式调用结果动作 `mastery:completed`，`subjects` 为配方 ID，仅支持 `count: actions`，按订单号与批次去重 |
| `exploration:visit` | 外部地点来源的确认到访，支持 `once: instance`（按实例）、`world`（每世界同类型一次）或 `type`（跨世界同类型一次） |

`thresholds` 除逐级填写严格递增数组外，还支持分段简写 `[{levels: 3, cost: 10, growth: 2}]`（对应 `10, 30, 70`）。每项技能最多 100,000 级，全服技能合计最多 1,000,000 级。

### 固定窗口与滚动限额（防刷衰减）

每条来源规则可在 `window` 与 `limits` 之间二选一，按玩家保存：

- **固定窗口（`window`）**：如 `window: {millis: 60000, repetitions: 5, decay: 0.8, cap: 10, per-target: true}`。首次收益开启窗口，每次按 `decay` 指数递减，达到 `repetitions` 次数或 `cap` 上限即止；开启 `per-target: true` 时必须具有实体目标。
- **滚动限额与分段衰减（`limits`）**：每笔收益单独过期，适合跨来源共享防刷额度。同 `group` 名的规则必须在 `scope`、`millis`、`cap` 与 `decay` 上完全一致；同时命中多个组时取共同可用额度，每条来源至多一个组配置 `decay`：

```yaml
limits:
  - group: common
    scope: player
    millis: 60000
    cap: 20
    decay:
      - { after: 10, factor: 0.25 }
```

`scope` 支持 `player`（玩家）、`target`（实体目标）、`source`（事件键）、`site`（地点实例）与 `site-source`（地点加事件键）。如上例在空额度下一次申请 14 点经验时，前 10 点按全额发放、后 4 点按 `0.25` 发放，实得 11 点并占用 14 点衰减前额度（剩余 6 点额度）。缺少对应维度身份（如无实体目标或无地点实例）时该规则不获益。

## 配置天赋树与点数分配 {#tree}

将以下内容保存到 `plugins/Mastery/definitions/tree.yml`（同名技能 `demo` 在 `definitions/` 下保持唯一）。示例通过 Charter 订阅水下步行距离，累计 100 厘米升 1 级，累计 200 厘米升 2 级，游泳不计。

```yaml
skills:
  demo:
    thresholds: [100, 200, 300, 400, 500]
    points-per-level: 1
    sources:
      step: {event: vanilla:walk_under_water_cm}

nodes:
  origin:
    skill: demo
    level: 1
    title: 潮汐之源
    icon: minecraft:heart_of_the_sea
    description: 达到一级时自动生效
  north:
    skill: demo
    level: 1
    title: 破浪锋刃
    icon: minecraft:iron_sword
    description: 与珊瑚庇护互斥
    group: branch
    cost: 1
    requires: {all: [origin]}
    stats: {attack: 1}
  south:
    skill: demo
    level: 1
    title: 珊瑚庇护
    icon: minecraft:nautilus_shell
    description: 与破浪锋刃互斥
    group: branch
    cost: 1
    requires: {all: [origin]}
    stats: {max_hp: 1}
  finish:
    skill: demo
    level: 2
    title: 星海回响
    icon: minecraft:nether_star
    description: 任一分支生效后可选
    cost: 1
    requires: {any: [north, south]}
    stats: {max_hp: 2}
  frost:
    skill: demo
    level: 2
    title: 霜潮
    icon: minecraft:prismarine_crystals
    description: 破浪锋刃生效时可学，改选另一条路线后会暂停生效，直到恢复前置或主动退还此节点。
    cost: 1
    requires: {all: [north]}
    stats: {attack: 1}
  light:
    skill: demo
    level: 2
    title: 明珠
    icon: minecraft:ender_pearl
    description: 珊瑚庇护生效时可学
    cost: 1
    requires: {all: [south]}
    stats: {max_hp: 1}
  abyss:
    skill: demo
    level: 3
    title: 深渊之眼
    icon: minecraft:ender_eye
    description: 星海回响生效时可学
    cost: 1
    requires: {all: [finish]}
    stats: {max_hp: 2}
```

1. 在 `plugins/Mastery/config.yml` 根级设置 `tree-nodes: [origin, north, south, finish, frost, light, abyss]` 和 `menu-page: talents`。执行 `/mastery reload`，等待重载完成。只有列出的节点会提供给编辑器。
2. 在 [Studio 绑定动态对象](/plugins/parallax-workbenches#business-pages)，选择 `mastery.nodes` 的 `north`。让卡片读取 `name`、`desc`、`icon`、`stateLabel`、`benefit`、`action` 和 `preview`，布局和连线留在页面里。切换为 `south` 后应显示珊瑚庇护和鹦鹉螺壳。定义改动后重载，在线页面会收到刷新通知，离线预览需重新导入最新目录。
3. 按节点行的 `action` 字段分别绑定 `/mastery choose {row.key}`（新学或选空分支）、`/mastery switch {row.key}`（改选同组旧分支）与 `/mastery revoke {row.key}`（撤销已选节点），`action` 为空时禁用写入按钮；预览按钮按 `preview` 控制，或调用 `/mastery preview {row.key}` 试算连带影响。默认仅向玩家开放 `choose` 与 `preview`，若允许玩家自由改选或洗点，需额外授予 `mastery.switch.self`、`mastery.revoke.self`。需要分步确认界面时，用 `/mastery book` 打开原版菜单。
4. 页面发布为 `screen:talents`。玩家执行 `/mastery open`，没有配套客户端或页面时打开原版菜单。`menu-page` 默认为空 `""`（不启用通用自定义页），若使用自定义页面，在 `config.yml` 中同步填写即可。
5. 在水下踩地走 1 格，潮汐之源自动生效。学习破浪锋刃后，继续走到累计 2 格，再学习星海回响。撤销破浪锋刃，星海回响应保持已选（`selected`）并暂停生效（`active` 为假），仍占用 1 点。改学珊瑚庇护后，星海回响重新生效。

### 节点条件与首次奖励规则

- **三类节点条件**：`unlock-condition` 仅在新学习或改选入该节点时校验；`operation-condition` 约束学习、改选（同时检查旧节点与新节点）和撤销操作；`condition` 决定节点是否持续生效（不满足时暂停属性，但保留已选状态与点数占用）。节点条件不可引用 `self.mastery.*` 或 `target.*`。
- **条件查询事实**：其他插件可通过 [Tenon 条件](/plugins/tenon#共享命名条件与原版事实) 读取 `self.mastery.` / `target.mastery.` 下的 `xp.<技能>`、`level.<技能>`、`count.<强化>`、`selected.<节点>`、`active.<节点>` 与 `unlocked.<节点>`。在 `execution.profile` 为 `read-only` 或 `disabled` 时，全部 `mastery.*` 外部条件返回不可用；关闭 `execution.projection` 时，`active.<节点>` 返回不可用。
- **首次奖励（`reward` / `reward-key`）**：节点首次生效时可向 [Fortune](/plugins/fortune) 触发一次免费抽取奖励；多个互斥分支可显式填写相同的 `reward-key`，保证只按首次生效分支发放一次，撤销或改选不会重复领取。

## 消耗物品永久强化

确认 [Crucible](/plugins/crucible) 已定义 `mastery_heart` 后，将下列内容另存为 `plugins/Mastery/definitions/heart.yml`。每次成功强化增加 2 点生命上限，每人最多 3 次。

```yaml
permanent:
  heart:
    item: mastery_heart
    limit: 3
    stats: {max_hp: 2}
```

`config.yml` 中的 `allow-low-value-use` 默认关闭。只在低价值场景开启，重载后由玩家在生存或冒险模式下主手持有对应物品，通过成长页确认或执行 `/mastery use <强化>` 消耗（可加 `condition` 限制使用资格，准备和实际扣物前都会通过 Crucible 校验模板与指纹）。背包与成长数据分别保存，**请勿用于高价值物品**。遇到未确认操作或存档标记不一致导致的隔离状态，请先用 `/mastery inspect <玩家>` 核对操作号与背包记录，避免二次扣物。

## 在侧栏显示进度

在 [Visor](/plugins/visor) 中选取集合 `mastery.skills` 的 `mining` 行。等级文字读 `level`，累计经验读 `xp`，可用点数与总点数读 `points` / `totalPoints`，进度条读 `progress`（0 到 1）。升级后 `level_up` 为真，持续 40 个服务端 tick。还可在 `config.yml` 中开启 `progress-action-bar: true` 在经验增长时弹出快捷栏提示，或设置 `menu-item` 绑定手持右击空气打开成长页。

## 按服控制与全局运行配置（`config.yml`）

`plugins/Mastery/config.yml` 会在首次启动时按默认值自动生成，未知键会被直接拒绝。其中 `execution` 节用于按子服角色控制成长档案模式、经验来源、属性投影、选择操作与奖励发放，用 `/mastery features`（权限 `mastery.features.global`）核对当前实际生效状态：

```yaml
execution:
  profile: authoritative         # authoritative（默认）| read-only | disabled（修改需重启）
  sources:
    default: allow               # allow（默认）| deny
    allow: []                    # 仅列事件 ID，不可与 deny 重叠
    deny: []
  # 以下布尔项在 authoritative 下默认 true；在 read-only / disabled 下自动强制为 false：
  # projection: true
  # choose: true
  # switch: true
  # revoke: true
  # rewards: true
  # set-experience: true
```

| 配置项 | 默认值 | 生效方式与说明 |
| --- | --- | --- |
| `execution.profile` | `authoritative` | **需重启**（`/mastery reload` 会拒绝更改）。`authoritative`：持有写租约正常读写；`read-only`：每次登录只读一次已提交快照（无租约、不建空档、不投影属性、关闭写入/来源/外部条件，仍可 `open`/`book`/`preview`/`show`/`inspect`，跨服变更需重登可见）；`disabled`：不打开存储与成长菜单，仅保留全局 `help`/`features`/`status`/`reload`。 |
| `execution.sources.default` / `allow` / `deny` | `allow` / `[]` / `[]` | 支持热重载。按事件 ID 筛选允许的经验来源（`allow` 与 `deny` 不可重叠；关闭来源不会清除已有经验；`read-only`/`disabled` 下始终为空）。`/mastery status` 中将配置关闭的来源标为 `disabled`，缺少提供方的标为 `unavailable`。 |
| `execution.projection` | `true`（仅权威服） | 支持热重载。关闭时卸下并跳过 MythAttr 属性/资源投影（保留已选节点、经验与点数，`/mastery inspect` 投影状态显示 `disabled`）。 |
| `execution.choose` / `switch` / `revoke` / `set-experience` | `true`（仅权威服） | 支持热重载。分别控制新学、改选、撤销与管理员覆写经验；关闭项自动从命令树和 `/mastery help` 隐藏，图形页提示「本服未开放该操作」。 |
| `execution.rewards` | `true`（仅权威服） | 支持热重载。关闭时暂停新奖励投递与 `/mastery retry`（权威服仍会记录首次激活待发奖励并结算已受理回执，重新开启后按原单号投递）。 |
| `workers` / `max-sessions` | `2` / `1024` | 后台写入线程数与最大会话数（**需重启**） |
| `lease-millis` / `wait-millis` / `flush-millis` | `30000` / `3000` / `2000` | 跨服会话租约、切服等待上限与经验合并写入周期，单位毫秒（**需重启**） |
| `players-per-tick` / `work-micros` | `32` / `2000` | 每 tick 处理玩家上限与主线程软预算（微秒） |
| `maintenance-per-tick` / `maintenance-interval` | `64` / `20` | 维护扫描配额与间隔刻数 |
| `replay-per-turn` / `queue-per-player` / `menu-per-tick` | `8` / `256` / `8` | 奖励重放批数、单玩家事件队列上限与菜单每 tick 刷新配额 |
| `java-extensions` / `allow-low-value-use` | `false` / `false` | 是否加载 `extensions/` 中的可信扩展、是否开放低价值永久强化物品消耗（权威服始终保留 `/mastery resolve` 用于结案未决记录） |
| `menu-item` / `menu-page` | `""` / `""` | 手持右击空气打开成长页的物品键、Visor 通用成长页面 ID（留空时仅用原版菜单） |
| `progress-action-bar` / `tree-nodes` | `false` / `[]` | 经验增长时是否弹出快捷栏提示、向 Studio 公开的树节点 ID 列表 |

## 诊断与管理

- 执行 `/mastery reload`，等待重载完成。用 `/mastery features` 核对当前开关，用 `/mastery show [玩家]` 核对经验，核对页面中的 `mining` 行是否同步更新。消耗未确认时执行 `/mastery inspect <玩家>` 核对。
- 带玩家参数的命令（`show`、`inspect`、`set`、`resolve`、`retry`）支持在线玩家名或仅解析出单名在线玩家的原生选择器（如 `@p`、`@a[name=Alex,limit=1]`），服务端按解析后的实际目标分别校验 `.self` 与 `.others` 权限；控制台必须显式指定目标并使用 `.others` 权限。完整权限表见 [指令与权限大全](/guide/commands#mastery)。
- `definitions/` 递归读取 YAML。同类 ID 跨文件唯一，校验失败时保留原定义。更改曲线按累计经验重算等级，不会重复发放已领取的节点奖励。
- 等级、点数或资格不足时节点收益暂停，条件恢复后原选择重新生效。管理员可用 `/mastery set 玩家名 mining 60` 测试 2 级。该命令直接设置总经验，可能触发首次奖励。
- 普通经验默认每 2 秒合并写入，异常停服可能丢失最近一批。`execution.profile` 与存储参数（`workers`、`max-sessions`、`lease-millis`、`wait-millis`、`flush-millis`）调整需要重启；其余 `execution` 子项支持 `/mastery reload`。涉及 [Fortune](/plugins/fortune) 的待审核奖励先核对原单，再用 `/mastery retry <玩家> <奖励键>` 重新排队处理（奖励键默认为节点 ID）。
