---
title: 事件结算与预算
prev:
  text: 奖池、保底与掉落
  link: /plugins/fortune
next:
  text: Parcel · 暂存箱与可靠交付
  link: /plugins/parcel
---

# 事件结算与预算

除了手动抽奖和原版掉落，Fortune 还能直接承接 [Habitat 地点事件](/plugins/habitat-events) 的终局信号，结合 [Impulse 战斗统计](/plugins/impulse) 与已验证操作贡献，为所有参与者结算固定奖品、个人自选奖励与首胜/重战分级奖励，并通过 [Parcel](/plugins/parcel) 安全发放到位。

## 联动 Habitat 按贡献分配与个人自选奖励

下面示例在地点事件 `raid:encounter` 结束并发出终局信号 `raid:won` 时，为每位有有效伤害或经核实机关操作（救援、拆除机关）的玩家发放 1 份基础奖励，再提供一份「面包 / 铁锭」二选一奖励并存入 Parcel：

```yaml
# plugins/Fortune/sources/rewards.yml
rewards:
  raid:base: { provider: vanilla, item: "minecraft:emerald" }
  raid:food: { provider: vanilla, item: "minecraft:bread" }
  raid:iron: { provider: vanilla, item: "minecraft:iron_ingot" }

pools:
  raid:base: { entries: [{ reward: "raid:base" }] }
  raid:food: { entries: [{ reward: "raid:food" }] }
  raid:iron: { entries: [{ reward: "raid:iron" }] }

distributions:
  raid:clear:
    grants:
      - { id: base, mode: each, delivery: parcel, pool: "raid:base" }
      - id: extra
        mode: each
        delivery: parcel
        choice:
          options:
            - { id: food, title: 面包, pool: "raid:food" }
            - { id: iron, title: 铁锭, pool: "raid:iron" }

sources:
  raid:finish:
    provider: habitat
    event: "raid:encounter"
    emit: "raid:won"
    distribution: "raid:clear"
    metrics: [damage]
    statistics-states: [fight]
    candidates: contributors
    contribution-facts: [verified.mechanism.rescue, verified.mechanism.disarm]
```

与 Habitat 配套使用时，请核对以下配置要求：

1. **终局信号**：在 Habitat 对应事件中把终局信号（如 `raid:won`）加入 `reliable-emits`，并只在需要发奖的阶段转移上写出 `emit:`。这里的 `event` 和 `emit` 必须与 Habitat 完全一致。
2. **战斗统计阶段**：按有效伤害分配需要安装 Impulse，且每个事件只配置一条伤害统计规则。`statistics-states` 必填并列出计入伤害的战斗阶段，这些阶段都要列入 Habitat 事件的 `interrupt-states`；若填写 `start-state`，须与事件的 `initial` 一致且不能包含在 `statistics-states` 中。
3. **只按操作证明或参与时长分配**：如果不需要统计伤害，移除 `metrics` 与 `statistics-states`（规则中也不能引用 `damage`）；只按参与时长分配时可将 `score` 设为 `active_ticks`。
4. **个人自选奖励（`choice`）**：规则项使用 `choice.options` 替代 `pool`，要求 `mode: each`、`delivery: parcel`、显式规则 `id`、2 至 128 个不同选项且结果非空。结算时会先固定所有选项的抽取结果，玩家选择后才创建所选物品（若 Crucible 模板版本变化会暂停核对）。
5. **玩家选择与查询**：玩家通过 `/fortune choices` 查看待选项与当前版本，再执行 `/fortune choose <选择UUID> <选项> <版本>` 确认选择（确定后不可改选，重复提交同一选项返回原订单，断线或重启后可继续，未选项不会阻塞其他人的投递）；可通过 `/fortune settlement <结算UUID>` 查看本人在该场次各项奖励的状态与个人订单编号。

::: warning 事件进行中不支持热重载
场次正在统计伤害或结算期间，执行 `/fortune reload` 会被拒绝以保护本轮结算；等待本轮结束后再重新重载即可。修改配置前可用 `/fortune validate` 校验定义和依赖。
:::

## 同一场战斗怎样记个人进度与要求完整证据 {#progress}

将下面三项配成一组，即可按有效贡献为参与者记录个人进度（玩家离线后仍可记账，未抽中物品也可记录进度）：

1. 在 Habitat 的事件顶层同时设置 `reliable-emits: [raid:won]` 和 `consumer-progress: [raid:won]`（已有其他信号时追加到列表）。
2. 在 Fortune 的 `sources` 对应来源下，与 `emit` 同级增加 `progress-trigger: raid:participated`。
3. 在 [Charter 成就](/plugins/charter) 中设置对应条件（如 `cleared: { trigger: "raid:participated", target: 1 }`），开场前确认该触发器已注册。

- **候选范围与有效贡献**：默认 `candidates: participants` 只在本轮参与者中核对有效贡献；设为 `candidates: contributors` 时还允许纳入区域外造成有效伤害的玩家（锁定参战名单的场次始终受名单限制）。启用贡献筛选时，玩家必须有正的有效伤害或同一轮已核实的指定动作，**不要再额外写 `when: "damage > 0"`**，以免把纯协助者排除在外。仅站在附近或只统计时长无法满足有效贡献要求。
- **已验证操作事实（`contribution-facts`）**：需由服务端已注册的动作来源向 Habitat 提交已验证信号，仅在 YAML 中写出键名不会自动识别动作。普通进度最多声明 126 项动作。
- **整轮证据覆盖校验（`required-coverage`）**：若要求整轮结算前必须确认某类外部动作来源的证据已封存齐全，可在同一来源增加 `required-coverage: [mechanism]`（列表中的来源名须已在 `contribution-facts` 中声明）。该能力需要服务端已注册支持对应来源的权威证据覆盖服务；缺少服务时阻止开场，终局缺少封存或缺少完整伤害统计时保留记录供核查，整场不自动发奖。

进度、发奖和领取分别确认，重试沿用原场次与原订单回执。统计缺失时只保留证据供核查，避免手工重复发放。

## 首胜、重战与限领一次

如需区分首次通关与重复通关奖励，需要服务端已注册支持对应键的权威资格判定服务，并在来源处**同时配置 `progress-trigger` 与 `qualification-key`**，且在至少一条 `mode: each` 奖励规则上设置 `qualification`。缺少对应服务时该来源无法开场；启用资格服务后，进度与资格判定由同一份回执统一处理，Fortune 不再重复提交普通进度：

| `qualification` 取值 | 适用范围 |
| --- | --- |
| `any`（默认） | 满足贡献与规则条件即发放，不等待首胜判定 |
| `first` | 权威回执确认本轮为首胜 |
| `repeat` | 权威回执确认本轮为重战获胜 |
| `qualified` | 首胜与重战获胜均发放，未获资格不发放 |

判定待定时会保留受影响的奖励，出现冲突时转入核查。若希望基础奖励也仅在有效胜利时发放，将其 `qualification` 设为 `qualified`；若需另给一次性首胜奖励，可在 `grants` 中追加一条带 `qualification: first` 与 `once-key` 的规则：

```yaml
grants:
  - { id: first_win, mode: each, delivery: parcel, pool: "raid:base", qualification: first, once-key: "raid:first" }
```

- **`once-key` 限领约束**：按玩家与键名在共享存储内限领一次，仅支持 `mode: each` 且必须显式填写规则 `id`。玩家获得待选名额时即占用次数，未选择、投递待核对或中断不会自动释放；相同键名跨入口共用。`once-key` 只控制领奖次数，不能代替首胜判定。

## 四种分配模式与可用变量

`distributions` 中的 `grants` 列表支持四种发放模式，并可在 `when` 中使用 `score`（得分）、`share`（占总分比例）和 `rank`（排名，从 1 开始，同分按玩家 UUID 稳定排序）：

| `mode` | 分配规则 |
| --- | --- |
| `each` | 为每位满足 `when` 的参与者各自执行指定抽数（`choice`、`qualification`、`once-key` 仅支持此模式） |
| `split` | 按得分比例分配固定总抽数 `rolls`，并按最大余数补齐（总分为 0 时不分配） |
| `weighted` | 每次抽取按得分权重随机选中一名参与者（总分为 0 时不分配） |
| `shared` | 将奖励生成在事件提供的公共世界位置 |

## 异常订单排查与人工核对

切换插件构建前应先结清进行中的场次与待确认终局回执，并保留原始存储备份。由于玩家背包、第三方经济插件与数据库无法合并在同一事务中，若发奖期间遇到停机、超时或缺少完整统计，订单会进入待核对状态（如 `REVIEW` / `UNKNOWN` / `BUSY`），不会盲目重发或按零伤害草率结案：

1. 先执行 `/fortune inspect <订单UUID>`（权限 `fortune.inspect`）查看场次、个人订单、当前步骤 UUID、来源服与审计信息，对照玩家背包、Parcel 回执、经济记录及服务端日志核实实情，**不要重复扣费或直接另行补发**。
2. 确认原依赖插件、数据库与配置均已恢复后，优先在原服执行 `/fortune resume <订单UUID>`（权限 `fortune.resume`）继续推进原订单（传入个人子单编号时仅处理该单）。
3. 若确需人工裁决某一步骤，在独立核实后执行 `/fortune resolve <订单UUID> <步骤UUID> accepted confirm`（确认该步骤已完成并继续）或 `rejected confirm`（终止本单，不会自动撤回先前已完成步骤；权限 `fortune.resolve`）。

统计缺失的场次只保留证据供核查，重启无法补回丢失的统计，人工确认投递步骤也不会授予资格。多服共用数据库时，请在 `plugins/Tenon/data.yml` 为各子服设置唯一且稳定的 `server-id`，切勿在仍有待核对订单时切换到空数据库。

## 运行配置与分服开关（`config.yml`） {#运行配置与分服开关}

首次启动会自动生成带中文注释的 `plugins/Fortune/config.yml`（含 `features` 15 项开关、运行预算与 `extensions.enabled: false`；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/fortune validate` 与 `/fortune reload` 不会写入或改写该文件）。

### 分服功能开关（`features`，支持热重载）

`features` 下允许 15 个严格布尔键（省略时默认 `true`，未知键或非布尔值会校验失败）。与宿主预算不同，**修改 `features` 可直接经 `/fortune validate` 与 `/fortune reload` 热重载生效**（注意进行中的事件统计/结算仍会阻止重载，未确认的原版附加掉落可能在重载时取消），用 `/fortune features [功能]`（权限 `fortune.features`）核对准入状态，`/fortune sources` 亦会显示被开关关闭的来源原因（如 `features.mob=false`）：

```yaml
features:
  catalog: true       # /fortune list|preview|open、fortune.draws 目录与 fortune.page 页面
  history: true       # 玩家查询抽取历史（管理 inspect/resume/resolve 始终保留）
  receipt: true       # 玩家查询单笔回执
  settlement: true    # 玩家查询事件结算明细
  counters: true      # 玩家查询保底计数
  choices: true       # /fortune choices、fortune.choices 目录与图形页选项点击
  choose: true        # /fortune choose 提交既有待选奖励（独立于 choices 与 new-orders）
  new-orders: true    # 新订单总闸：连带控制 draw、api-submit、habitat、带 draw 的原版掉落与启动预热
  draw: true          # 玩家手动 /fortune draw（受 new-orders 连带控制；关闭 catalog 不会禁止 draw）
  api-submit: true    # 外部插件提交新订单（关闭时返回 BUSY，受 new-orders 连带控制）
  habitat: true       # 订阅 Habitat 事件结算（受 new-orders 连带控制；关闭前请先结清活跃场次）
  mob: true           # 生物掉落规则（同步 pool/replace/suppress 仅看本项；带 draw 另需 new-orders）
  block: true         # 方块掉落规则（规则同上）
  loot: true          # 战利品箱规则（规则同上）
  fishing: true       # 钓鱼掉落规则（规则同上）
```

- **不撤回既有权益**：关闭 `new-orders` 不会撤销已受理的订单、已有待选奖励或历史回执，原服继续执行订单恢复，管理员仍可执行 `inspect` / `resume` / `resolve`。
- **静默关闭监听但保持全量校验**：关闭 `mob`/`block`/`loot`/`fishing` 时会跳过对应掉落来源并保持原版掉落，但 `/fortune validate` 依然全量校验所有池、奖品、来源、费用与资格。

### 运行预算与可信扩展（修改需重启）

以下宿主容量与扩展项修改后须**重启服务器**生效：

| 配置项 | 默认值 | 说明 |
| --- | ---: | --- |
| `max-in-flight` / `per-source` / `per-player` | `256` / `128` / `8` | 全局并发、单来源并发与单玩家同时进行中的抽取上限（`1..1024`） |
| `queue-capacity` | `1024` | 待执行抽取队列容量上限（`1..8192`） |
| `callbacks-per-tick` / `budget-micros` | `24` / `750` | 每 tick 回调上限（`1..32`）与主线程软预算（`1..50000` 微秒） |
| `ui-effects-per-tick` | `4` | 每 tick 触发的界面与特效表现上限（设为 `0` 关闭抽取视觉表现，订单照常处理） |
| `recover-interval-ticks` / `recover-limit` | `200` / `32` | 恢复任务轮询间隔（`1..72000` 刻）与单批恢复订单/分配上限（`1..256`） |
| `max-expansion` | `4096` | 单次计算最大展开条目数（包含未选中的选项） |
| `vanilla-max-work` / `vanilla-max-stacks` / `vanilla-max-pending` | `64` / `16` / `128` | 原版掉落改写的每 tick 工作量（`1..1024`）、单次堆叠数（`1..128`）与待落地队列上限（`1..4096`） |
| `extensions.enabled` | `false` | 是否启用 `extensions/` 下的本地扩展（需完整 JDK 25，仅限审查过源码的可信服主使用） |

排查队列积压或发放耗时时，可执行 `/fortune stats` 查看队列长度 `queue`、最早等待时长 `oldestMs` 与回调耗时 `callbackUs`；若需细分各阶段耗时，可在启动参数 `-jar` 前临时加入 `-Dfortune.timings=true` 并重启排查，完成后移除。完整指令与权限见 [指令与权限大全](/guide/commands#fortune)。
