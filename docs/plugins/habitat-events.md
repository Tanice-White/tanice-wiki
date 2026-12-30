---
title: 事件与容量配置
prev:
  text: 地点与种群
  link: /plugins/habitat
next:
  text: Strata · 维度、地形与结构
  link: /plugins/strata
---

# 事件与容量配置

事件模块让每个地点按阶段自动推进玩法。你可以只写纯环境事件（比如雷暴起止切换阶段、不刷任何生物），也可以在指定阶段启用种群、记录玩家参与，并在整批击败或超时后切到下一个阶段。

## 编写地点事件（`events/*.yml`）

下面示例让每座 `demo:arch` 遗迹在雷暴开始时各自醒来并刷出守卫 `demo:watch`；击败守卫进入 `cleared` 冷却，超时无人击败则转入 `occupied`（保留同一只存活守卫，不重置血量也不重复刷怪）：

```yaml
id: demo:storm
site: demo:arch
initial: quiet
clock: active
states:
  quiet:
    transitions:
      - signal: condition_enter
        when: "world.thundering"
        to: awake
  awake:
    populations: [demo:watch]
    transitions:
      - signal: population_defeated
        from: demo:watch
        emit: demo:arch_cleared
        to: cleared
        priority: 20
      - after: 5m
        to: occupied
        priority: 10
  occupied:
    populations: [demo:watch]
    transitions:
      - signal: population_defeated
        from: demo:watch
        emit: demo:arch_reclaimed
        to: cleared
      - after: 15m
        to: quiet
  cleared:
    transitions:
      - after: 10m
        to: quiet
```

- `initial`：初始阶段名；每个阶段可写 `populations`（本阶段启用的种群）与 `transitions`（阶段转移条件），终态可写 `done: {}`。相邻阶段共用同一个种群时，会无缝保留现有存活对象。
- `clock`：计时方式，可选 `active`（仅在地点活跃时计时，无人休眠时暂停）或 `wall`（按现实时间计算截止时刻）。
- `emit` / `reliable-emits` / `interrupt-states`：`emit` 发布本轮阶段转移结果，可对接 [Charter](/plugins/charter) 成就或 [Fortune 事件战利品结算](/plugins/fortune-events)。与 Fortune 联动按有效伤害分配奖励时，须将终局信号写入 `reliable-emits`，并将计入战斗统计的阶段列入 `interrupt-states`（初始阶段不得挂载 `populations`）。
- `attendance-states`：指定哪些阶段累计在场参与时长；设为 `[]` 可关闭时长累计，省略时公开事件默认统计全部阶段，名单战默认统计除准备阶段外的 `interrupt-states`。
- `prepare-timeout`：如果某阶段在生成目标生物前迟迟无法就绪，可用 `prepare-timeout: { timeout: 10s, to: waiting }` 在超时后安全回退到指定阶段（目标就绪后才开始计算本阶段战斗时长）。
- `natural-wait`：若某阶段挂载了带 `limit.per-site` 且 `replenish: on_entry` 的自然生成种群，可加 `natural-wait: { timeout: 30s, to: missed }`，在迟迟刷不满自然名额时平滑转往兜底阶段（不视作击败）。

## 六种转移触发方式

每条转移必须指定目标阶段 `to`，并在 `after`、`signal` 或 `request` 中选一种；同一时刻有多条满足时，按较大的 `priority` 整数优先（同类型同来源分支请写不同优先级）：

| 写法 | 触发时机与说明 |
| --- | --- |
| `after: 10s` | 停留本阶段达到指定正数时长（可附带 `when` 附加条件） |
| `signal: condition_enter` | 必填 `when`；需在本阶段**先为假、再变为真**才触发，防止重启或反复进出重复触发 |
| `signal: condition_level` | 必填 `when`；只要当前条件为真即可触发（禁止仅靠此类转移构成循环） |
| `signal: population_defeated` | 必填 `from`，指向本阶段的 `on_entry` 种群；仅当整批确认击败才成立（取消生成、卸载或清场均不算击败） |
| `signal: population_alive` / `population_ready` | 必填 `from`；`population_alive` 要求本批全部目标当前存活，`population_ready` 允许开战前已确认击败的名额同样计为就绪 |
| `signal: target_acquired` | 必填 `from`；受管生物通过 [Impulse 行为配置](/plugins/impulse#生物感知-追击与返回) 发现并锁定有效目标时触发（目标被取消时不触发） |
| `signal: <命名空间:事件名>` | 接收外部扩展发送的自定义信号（可选 `from` 筛选来源） |
| `request: <请求ID>` + `source: 'craftrite:result'` | 接收经 `rites/` 路由过来的 CraftRite 仪式触发请求；也可使用 `source: 'habitat:player'`（玩家执行 `/habitat event start` 直接发起）或 `source: 'habitat:enrollment'`（独立报名入口发起） |

## 用仪式右键核心触发事件与阶段表现

借助 `rites/`、`views/` 和 `environments/` 三个目录，可以让玩家右键 [CraftRite 祭坛核心](/plugins/craftrite#用仪式右键核心触发-habitat-地点事件) 启动一场试炼，并在战斗阶段自动开启局部迷雾、播放 3D 出场特效或挂载 Visor HUD：

::: code-group
```yaml [rites/linked.yml]
linked_route:
  source: craftrite:result
  recipe: linked_start
  result: begin
  site: linked:court
  anchor: site
  event: linked:trial
  state: waiting
  request: linked:start
```

```yaml [events/linked.yml]
id: linked:trial
site: linked:court
initial: waiting
clock: active
reliable-emits: [linked:won]
interrupt-states: [fight]
states:
  waiting:
    transitions:
      - { request: linked:start, source: 'craftrite:result', to: fight }
  fight:
    populations: [linked:target]
    prepare-timeout: { timeout: 10s, to: waiting }
    transitions:
      - { signal: population_defeated, from: linked:target, to: done, emit: linked:won, priority: 10 }
      - { after: 90s, to: waiting }
  done:
    transitions:
      - { after: 5s, to: waiting }
```

```yaml [environments/linked.yml]
linked:mist:
  radius: 10
  inner-radius: 5
  half-height: 4
  fog-color: '#365769'
  fog-end: 32
  priority: 10
```

```yaml [views/linked.yml]
linked_fight:
  event: linked:trial
  state: fight
  enter:
    - { effect: 'linked:arrival', anchor: site }
  active:
    - { environment: 'linked:mist', anchor: site, audience: present }
    - { hud: linked_status, audience: present, priority: 10 }
```
:::

- `views/` 中的 `enter` 仅在进入该阶段时触发一次（适合出场 3D 特效），`active` 持续作用于本阶段内符合受众规则的玩家（适合局部雾与阶段 HUD）。
- `audience` 可选值：`present`（默认；名单战下仅过滤为活跃成员）、`nearby`（外围观察区及场内）、`members`（全体已确认成员）、`active-members`（当前活跃成员）、`initiator`（发起者）、`public`（公开视野）与 `danger`（危险预警视野）。每条表现另可选填 `eligibility`（`open` / `ach:<成就>` / `cap:<资格>`）与 `range`（`0..4096`，不得超出地点激活范围）；`public` 与 `danger` 禁止额外收紧 `eligibility` 或缩小 `range`。
- 局部雾需要配套的 [Parallax](/plugins/parallax) 客户端；阶段 HUD 需先在 [Visor](/plugins/visor) 中定义对应界面并启用配套资源包。若两个激活地点同时匹配同一个结构核心，请求会被拒绝。

## 表达式可用的本地事实

`when` 直接使用 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实)，可引用 `world.*` 和 `conditions.<名称>`，同时额外提供以下 Habitat 本地事实（缺失或无效字段默认不通过，取反也不会放行）：

| 本地事实 | 类型与含义 |
| --- | --- |
| `habitat.players` | 当前地点边界内的玩家数量 |
| `habitat.observers` | 当前外围观察区及地点边界内的总玩家数量（包含 `habitat.players`） |
| `habitat.participants` | 当前事件本轮已记录的参与者数量 |
| `habitat.population` | 当前控制器下存活的受管生物数量 |
| `habitat.state.<阶段名>` | 当前是否处于指定阶段（仅可用于本事件转移及该事件持有的种群） |

## 外围观察与提前刷怪

如果想让玩家靠近遗迹外围时就能看到巡逻生物，走进场地、生物发现目标或远程打出第一击后才正式开始倒计时，可按三步配置：

1. 在 `sites/*.yml` 中设置 `activate: { nearby: 12, idle-after: 30s }`（从地点边界向外扩展 12 格，含上下距离；所有人离开外围 30 秒后地点休眠）。
2. 在 `events/*.yml` 中，用 `habitat.observers > 0` 进入巡逻阶段（如 `roaming`），再用 `habitat.players > 0` 或 `target_acquired` 进入正式战斗阶段（如 `fight`）。
3. 让 `roaming` 与 `fight` 共用同一个种群，并将两个阶段都列入 `interrupt-states`；若与 [Fortune](/plugins/fortune-events) 联动且希望计入外围先手伤害，将两个阶段一并写入 Fortune 的 `statistics-states` 并设置 `candidates: contributors`。

## 祭坛报名、准入与难度档位

需要多名玩家先在祭坛召集报名、定向邀请同行者或按队伍成就决定挑战难度再确认开战时，可在事件顶层配置 `participation` 与 `difficulty`（玩家默认拥有 `/habitat enrollment` 系列的本人及邀请/撤邀/移除权限，见 [指令与权限大全](/guide/commands#habitat)）：

- **三种参与模式（`participation.mode`）**：
  - `public`（省略 `participation` 时的默认值）：公开遭遇，路人无需报名即可进入参与。
  - `confirmed`：公开召集并确认名单。发起人右击核心或执行命令发起召集，其余玩家加入或退出，最后由发起人确认开战或取消。
  - `invited`：定向邀请名单战。仅发起人点名邀请并经本人接受的玩家可进入名单，未受邀路人无法自助加入；可通过 `invitation` 单独限制邀请有效期（默认等于 `draft`，不得超过 `draft`）。
- **资格、凭证与会话参数**：
  - `start-eligibility`（默认 `open`）与 `eligibility`（默认 `open`）：分别约束发起人与成员准入，均支持 `open`、`ach:<成就ID>` 或 `cap:<资格节点>`。限制 `start-eligibility` 时，初始阶段仅允许通过请求类转移启动。
  - `credential`：可选填写一件 [Crucible](/plugins/crucible) 物品 ID；发起召集与最终确认开战时会校验发起人主手持有该凭证（仅核验，不自动消耗）。
  - 常用默认值：`minimum: 1`、`draft: 60s`、`leave-grace: 15s`（离场宽限）、`empty-grace: 30s`（全员离场中断宽限）、`deny-friendly-fire: true`、`allow-environment: false`、`cooperate: false`。
- **动态难度（`difficulty.qualifications`）**：将 Charter 成就 ID 映射到难度档位，开战时取全队最高有效档位，再按实际人数从该档的 `actors` 列表中选取对应属性方案（首项对应最少人数，末项对应最多人数）；仅替换本轮目标的属性配置，模型、行为与阵营沿用原种群定义。

## 周期性个人地点使用（`uses/*.yml`）

如果想让每个成熟地点按固定周期向每位合格玩家各自提供一次可领取或采集的使用机会（互不抢占他人名额），可在 `plugins/Habitat/uses/` 下按每文件一条定义：

```yaml
id: demo:mineral_sample
site: demo:ridge
period-seconds: 1200
offset-seconds: 0
open-seconds: 600
requirement: "cap:world.sense"
event: demo:ridge_watch
states: [mature]
emit: demo:sample_taken
```

- `id`、`site`、`period-seconds`（正整数，按 Unix 纪元对齐）必填；`offset-seconds`（默认 `0`，须小于周期）与 `open-seconds`（默认整周期开放）可选。
- `requirement` 支持 `open`、`ach:<成就ID>` 或 `cap:<资格节点>`；可额外绑定同地点的 `event` 与非空 `states` 列表限制仅在指定阶段开放，领取确认后发布 `emit` 信号。
- 每处地点实例、每个周期内每位玩家至多成功记录一次；配置重载不会偏移已发布的周期边界。单地点用途的活动与待交接记录上限为 `8192` 条。关闭 `features.uses` 后拒绝新的周期领取，仍保留按原请求号查询历史回执与待投递确认。

## 阶段场地构件（`components/*.yml`）

可在 `plugins/Habitat/components/` 中按带命名空间的顶层 ID 定义随事件阶段生效的逻辑或临时方块构件（坐标 `x`、`y`、`z` 为相对地点范围的整数偏移，须落在地点边界内）：

```yaml
demo:pillar_trigger:
  event: demo:trial
  state: fight
  x: 4
  y: 1
  z: 0
  mode: physical
  block: minecraft:glass
  protection: true
  interact: true
```

- `mode` 默认为 `logical`（纯逻辑点位）；设为 `physical` 时须指定 `block`（目前仅支持 `minecraft:glass` 或 `minecraft:tinted_glass`）及 `protection`，仅替换普通空气方块并在场次结束或恢复时自动还原（单轮最多 `8` 次写入，全服恢复记录上限 `512` 条）。关闭 `features.components` 会停用所有新构件；仅关闭 `features.physical-blocks` 时仍允许逻辑构件加载，且两种情况下既有临时方块的恢复记录都会继续结清。
- `interact: true` 允许玩家在 4 格内交互切换构件状态；另可选配 `contact` 响应接触判定。

### 把个人进度交给结算方

在事件顶层用 `consumer-progress` 指定由结算方处理个人进度的终局信号。它必须是 `reliable-emits` 的子集。对应的结果会交给可靠消费者，避免同时按在场名单触发成就。参见[按有效贡献结算的完整配置](/plugins/fortune-events#progress)。

## 分服功能开关与容量配置（`config.yml`）

首次启动会自动生成带中文注释的 `plugins/Habitat/config.yml`，用于按子服控制功能模块与全服运行预算（与内容配置里的 `limit.per-site` 相互独立）。

### 按服功能开关（`features`，修改需重启）

11 项布尔开关默认均为 `true`（未知键会校验失败）。**修改 `features` 必须重启服务器**（调整前请先结清活跃事件、核查待处理结果与临时构件；`/habitat validate` 可在重启前预检并在变动时提示 `(features require restart)`，`/habitat reload` 会拒绝 `features` 变更并保持活动配置不变）。启动后执行 `/habitat features [filter]`（权限 `habitat.features`）核对配置值、实际生效值及被排除事件。

上级开关关闭时自动连带关闭全部下级项：

| `features.*` 配置项 | 生效前提 | 关闭后的实际行为 |
| --- | --- | --- |
| `index` | 无 | 停用地点空间索引，清空已加载地点并连带关闭全部下级能力 |
| `presence` | `index` | 不注册玩家移动/传送/进退监听，仅保留静态索引与管理 `/habitat inspect`，连带关闭全部动态下级能力 |
| `presentation` | `presence` | 停用 Parallax 特效与局部环境、Visor HUD 与 `habitat.scenes` 目录 |
| `natural` / `managed` | `presence` | 分别禁用自然变体增强或主动种群；**任何引用被禁用种群的事件会整条排除**（连带其独占种群、表现、仪式、构件与事件期用途；`natural: false` 不影响开服已选定的 `spawn-tables/`） |
| `events` | `presence` | 停用事件执行与外部信号订阅（无程序主机省略存储与工作线程池）；不清除已存检查点，待决可靠结果仍可交给原消费方 |
| `enrollment` | `events` | 整条排除配置了报名/邀请名单准入的事件 |
| `behaviors` | `presence` 且 (`managed` 或 `natural`) | 停用 Impulse 行为挂载与恢复（不改动原版生物 AI） |
| `uses` | `presence` | 拒绝新周期领取，保留历史回执查询与待投递确认 |
| `components` | `events` | 停用逻辑与物理新构件创建；既有物理构件恢复记录照常结清 |
| `physical-blocks` | `events` + `components` + 独占保护 | 跳过 `mode: physical` 构件加载与保护依赖（保留逻辑构件与既有物理方块恢复） |

### 容量与运行限制（支持 `/habitat reload`）

以下运行预算与内容目录均支持先 `/habitat validate` 再 `/habitat reload` 热重载（调大前建议先用 `/habitat stats` 观察服内负载）：

```yaml
workers: 2
queue-capacity: 1024
max-spawns-per-tick: 4
max-natural-claims-per-tick: 16
max-natural-on-add-per-tick: 0
natural-queue-capacity: 1024
max-natural-age: 20t
budget-micros: 1000
view-budget-micros: 200
max-request-age-ticks: 100
max-active-sites: 1024
max-participants: 1024
checkpoint: 200t
```

| 参数 | 作用与范围 |
| --- | --- |
| `workers` / `queue-capacity` | 后台工作线程数（`1..64`）与队列容量（`1..1000000`） |
| `max-spawns-per-tick` | 每 tick 最多提交的主动生成数量（`1..65536`） |
| `max-natural-claims-per-tick` / `natural-queue-capacity` / `max-natural-age` | 自然刷怪变体增强的每 tick 速率（`1..65536`）、队列上限与最长等待时间（`>= 1t`，默认 `20t` 即 1 秒） |
| `max-natural-on-add-per-tick` | 默认 `0`（排队处理）；调大至不超过 `max-natural-claims-per-tick` 时，允许符合条件的简单无名额自然变体在生物入世时提前生效（占用当刻自然额度，建议从小额起步） |
| `budget-micros` / `view-budget-micros` | 主线程调度软上限（`1..50000` 微秒）与阶段表现更新软上限（默认 `200` 微秒） |
| `max-request-age-ticks` | 待处理外部或玩家请求的最大存活刻数（`1..6000`，默认 `100` 刻） |
| `max-active-sites` / `max-participants` | 同时驻留的活跃地点上限与单轮参与者上限（`1..1000000`） |
| `checkpoint` | 活跃进度保存间隔（`>= 1t`，默认 `200t` 即 10 秒） |

修改内容配置或预算后，先执行 `/habitat validate` 检查无误，再执行 `/habitat reload` 生效；若有进行中的活跃条目阻止了配置切换，可用 `/habitat pending` 查看原因，完整指令见 [指令与权限大全](/guide/commands#habitat)。
