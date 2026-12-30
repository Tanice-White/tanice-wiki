---
title: Charter · 成就与资格
prev:
  text: MythAttr · 伤害与原版接管
  link: /plugins/mythattr-damage
next:
  text: Lineage · 阵营与友伤
  link: /plugins/lineage
---

# Charter · 成就与资格

Charter 专门负责**自定义成就、条件进度、原版进度展示、解锁提示与游戏资格（`ach:` / `cap:`）**。行政命令权限、权限组继承与通配符继续由 Bukkit 或 LuckPerms 管理——Charter 不会修改你的现有权限组配置，OP 身份也不会替玩家补齐游戏资格。存档通过 [Tenon](/plugins/tenon) 自动保存与跨服同步。

## 安装、档案版本与备份

首次启动会自动创建 `plugins/Charter/`、空的 `plugins/Charter/achievements/` 目录，以及带中文注释的 `plugins/Charter/config.yml`（**不会**自动生成 `exports.yml` 或示例成就，空目录启动显示 0 项成就、0 个共享字段属正常状态）。手写 `config.yml` 保持原样；保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/charter reload` 保持只读，不会写入文件。

::: warning 档案 v3 要求与成套备份
- 玩家档案**仅接受 v3 版本**，会拒绝 v1、v2 旧档（含旧档的玩家将无法进服）。升级或切换前请保留原存储，并使用独立的空存储或已核实的 v3 存储。
- 备份或恢复时，必须按同一时间点成套保存 `plugins/Charter/` 与 Tenon 中的 `charter`、`charter_progress`、`charter_first`、`charter_first_pending` 四个命名空间。单独回滚进度、回执或首次登记可能导致重复记账或历史不一致。
- 快速重登时可能遇到前一次切服存档尚未释放锁，请稍后重连，切勿手动删除数据库中的切服锁。
:::

## 按服控制档案与进度（`execution` 与 `persistence`）

在 `plugins/Charter/config.yml` 的 `execution` 节可按子服角色独立控制档案模式、进度触发与资格变更（顶层仅接受 `execution`、`persistence`、`display`、`harvest`，未知键会拒绝加载）。**修改 `execution` 或 `persistence` 必须重启服务器**（`/charter reload` 会拒绝 `execution` 变动并保持旧配置），启动后用 `/charter features`（权限 `charter.features.view`）核对当前生效状态：

```yaml
execution:
  profiles: authoritative        # authoritative（默认）| read-only | disabled
  # 以下布尔开关注释时默认继承上级；取消注释可单独关闭：
  # vanilla: true                # 继承 profiles == authoritative；read-only 可单独开启
  # progress: true               # 继承 profiles == authoritative
  # custom: true                 # 继承 progress
  # first-records: true          # 继承 progress
  # corrections: true            # 继承 profiles == authoritative
  # grant: true                  # 继承 profiles == authoritative
  # revoke: true                 # 继承 profiles == authoritative
  blocked-triggers: []           # 需填写规范小写完整触发器 ID，如 ["vanilla:entity_kill"]
```

| 配置项 | 默认值与继承规则 | 关闭或切换模式后的实际行为 |
| --- | --- | --- |
| `execution.profiles` | `authoritative` | `authoritative`：获取跨服租约并正常读写、广播目录、恢复全服首次，并按 `exports.yml` 随档案原子提交只读共享事实。<br>`read-only`：无租约只读最新已提交修订，不写回进度/授权/提示/首次记录，也不发布共享事实；收到跨服通知后立即失效旧快照并异步刷新，无通知时每 `transfer-lock-ttl-ms / 3`（默认 10 秒）轮询刷新，读取失败或快照达到 `transfer-lock-ttl-ms` 时按失败关闭拒绝陈旧资格。<br>`disabled`：不加载玩家档案与原版触发器，不发布共享事实，跳过离线与回执查询，仅保留成就定义与全服首次查询。 |
| `execution.vanilla` | 跟随 `profiles == authoritative` | 设为 `false` 时停止原版事件采样与水下步行轮询；`read-only` 模式仅允许显式开启该项，`disabled` 模式禁止开启。 |
| `execution.progress` | 跟随 `profiles == authoritative` | 设为 `false` 时停止自动推进成就与进度图收敛；`profiles != authoritative` 时禁止设为 `true`。 |
| `execution.custom` | 跟随 `progress` | 设为 `false` 时拒绝非 `vanilla:` 触发与可靠回执入账（已有回执在非 `disabled` 下仍可查）；`progress: false` 时禁止设为 `true`。 |
| `execution.first-records` | 跟随 `progress` | 设为 `false` 时不登记新的全服首次（权威服仍恢复已有待决首次）；`progress: false` 时禁止设为 `true`。 |
| `execution.corrections` | 跟随 `profiles == authoritative` | 设为 `false` 时禁用人工补完、重置与手动加进度；`profiles != authoritative` 时禁止设为 `true`。 |
| `execution.grant` / `revoke` | 跟随 `profiles == authoritative` | 分别控制直接授权/拒绝与撤销直接授权（已完成成就派生的资格继续生效）；`profiles != authoritative` 时禁止设为 `true`。 |
| `execution.blocked-triggers` | `[]` | 按规范小写完整触发器 ID 屏蔽采样、普通触发与可靠回执入账（未规范化的字符串会报错）。 |

`persistence` 节参数如下（同样**修改后需重启生效**）：

| 参数 | 默认值 | 范围 | 说明 |
| --- | --- | --- | --- |
| `persistence.debounce-ms` | `300` | `0`–`10000` | 合并写入的防抖等待时间（毫秒） |
| `persistence.transfer-lock-ttl-ms` | `30000` | `2000`–`300000` | 跨服会话租约有效期，同时决定 `read-only` 模式的快照轮询周期（`1/3`）与失效上限（毫秒） |
| `persistence.transfer-lock-wait-ms` | `3000` | `0`–`30000` | 登录时等待切服锁释放的上限（毫秒） |

## 菜单、入口与交互隔离

玩家默认拥有 `charter.menu` 权限，可执行 `/charter menu [成就]` 打开界面或查看本人可见的成就详情。安装 Visor 时默认优先打开 `screen:achievements`；若玩家未装客户端或页面不可用，自动回退到原版分页菜单。

- **原版菜单交互隔离**：打开原版分页菜单前请先放下光标上的物品，支持悬停查看条件、箭头翻页与点击书本刷新。系统只保护并锁定上半部分展示槽，玩家的个人背包操作保持原版手感（同时拦截 Shift 移入、跨区拖拽及双击吸附到上方展示区），且其他玩家无法打开或点击他人的菜单实例。
- **动态列表数据源**：在 Visor [自定义列表](/plugins/visor#receipts) 中可使用 `data:charter.achievements`（仅向在线、档案就绪且拥有 `charter.menu` 的玩家提供可见行），按钮绑定 `/charter menu {row.key}` 查看详情。可用字段包括 `name`、`desc`、`style`、`icon`、可选 `sprite`、`category`、`tier`、`points`、`progress`、`status`、`completed`、`visibility`、`missing`、`parents` 与 `links`。
- **免命令入口方块与展示选项**：在 `plugins/Charter/config.yml` 的 `display` 节按需设置以下选项，经 `/charter lint` 与 `/charter reload` 生效：

```yaml
display:
  vanilla-entry-block: "minecraft:bookshelf" # 默认留空；设置后潜行空主手右击该方块打开菜单
  visor-screen-id: "screen:achievements"     # 设为 "" 时仅使用原版分页菜单
  visor-toast: true                          # Visor 解锁弹窗提示
  vanilla-fallback: true                     # 无 Visor 时的备用原版提示
  global-announcement: true                  # 是否允许公开成就的全服播报
```

## 写一条自定义成就（`achievements/*.yml`）

成就文件放在 `plugins/Charter/achievements/` 下，支持任意子目录，所有 `.yml` / `.yaml` 一并加载。每个文件使用单个 `achievements` 根键，成就 ID 全局唯一（1–128 个英文字母、数字或 `: . _ -`，统一转小写）。未知字段、重复键、前置环或不存在的原版进度引用均会导致校验失败。修改后请先执行 `/charter lint`，等待校验通过后再执行 `/charter reload` 并等待最终完成消息（异步命令返回“已受理”不代表已经切换生效）。

```yaml
achievements:
  "citadel:enter_sanctum":
    title: "踏入圣殿"
    criteria:
      visit:
        trigger: "vanilla:change_world"
        match:
          world: "citadel"
  "citadel:slay_guards":
    title: "破冰者"
    tier: RARE
    parents:
      - "citadel:enter_sanctum"
    accumulate-early: true
    reveal-after-parents: true
    hint: "在圣殿中用冰刃击倒守卫。"
    criteria:
      kills:
        trigger: "impulse:skill_kill"
        match:
          skill: "frost_moon_slash"
        target: 10
    grants:
      - { node: "citadel.tier2", world: "citadel", ttl: "7d" }
  "citadel:chapter_clear":
    title: "霜月篇章"
    aggregate: all
    parents:
      - "citadel:enter_sanctum"
      - "citadel:slay_guards"
    links:
      - "citadel:slay_guards"
```

- **前置、提前累计与聚合成就**：
  - `parents`：要求全部前置完成后才可解锁。默认等前置齐全才开始累计条件；添加 `accumulate-early: true` 后可先累计进度，待前置补齐时自动判定解锁。已完成的普通后继不会因前置被重置而撤销。
  - `aggregate: all`：聚合成就，无需自身 `criteria`（且不可与 `accumulate-early` 同用），全部 `parents` 达成时自动完成。重置任一前置会自动撤销依赖它的聚合成就及其派生资格，重新补齐后恢复。
  - `links`：仅用于界面展示连线，不构成解锁前置。
- **条件、匹配与事实过滤（`criteria`）**：
  - 每个条件默认 `target: 1`，进度累计上限为 `target`。
  - `match` 按触发标签精确筛选；`filter` 使用表达式过滤本次事件数值或布尔事实（`delta` 为本次增量，布尔值以 `0` / `1` 参与计算）。自定义事实需先在 `facts` 中声明为 `number` 或 `boolean`（区分大小写且必须在 `filter` 中使用）。
- **展示、揭示与线索**：
  - `category` 默认 `general`；`tier` 可选 `COMMON`、`RARE`、`EPIC`、`LEGENDARY`（对应默认积分 10、25、50、100），也可用 `points` 覆盖为非负整数；`icon` 默认 `minecraft:nether_star`，可选 `sprite` 引用客户端贴图。
  - `hidden: true` 在完成前完全隐藏；`reveal-after-parents: true` 需全部前置完成才显示；`reveal-condition` 使用 Tenon 条件（可额外读取本成就的 `progress.<条件ID>`）。同时设置多项揭示条件时须全部满足；已完成的成就始终显示。
  - `hint` 仅可用于设置了揭示条件且未设 `hidden: true` 的成就，未揭示前展示匿名线索；玩家可通过 `/charter hints @s off|on` 开关线索显示。
  - `announce-global: true` 仅可用于公开成就，在线解锁时向全服播报（离线解锁不补播）。
- **派生资格（`grants`）**：
  - 填写原始资格 ID（**禁止带 `cap:` / `ach:` 前缀，禁止通配符**）。支持简写字符串（如 `citadel.tier2`、拒绝 `-citadel.tier2` / `!citadel.tier2`、限定世界 `citadel.tier2@citadel`）或对象写法 `{ node, world, allow, ttl }`。
  - 省略 `world` 表示全局生效；`allow` 默认 `true`；省略 `ttl` 或填 `0` 表示永久，限时支持正整数秒或 `30s`、`5m`、`1h`、`7d`。派生有效期从实际完成时刻起算，重登与重载不重置计时。

::: warning 成就配置不接受 `rewards.commands`
Charter 不在解锁时直接执行控制台命令（写入 `rewards.commands` 会在加载时报错）。装备穿戴、技能施放、合成配方与后续内容门禁统一通过 `ach:` 或 `cap:` 资格控制。
:::

## 原版进度追踪（`advancement`）

可通过 `advancement` 字段引用 Paper 中已注册的原版进度资源键，将其并入 Charter 展示与列表：

```yaml
achievements:
  "story:iron":
    title: "原版冶炼进度"
    advancement: "minecraft:story/smelt_iron"
```

- 玩家进服、获得原版进度条件、完成进度或资源重载后，Charter 会同步刷新展示。
- 玩家或管理员可用 `/charter advancement progress <玩家> <成就>` 查看原版条件组完成数、已获得与剩余条件；原版进度被手动撤销后，可执行 `/charter advancement refresh <玩家>` 立即复核。
- 原版进度引用为**只读**（积分固定为 0），不能作为其他成就的前置，也不能配置自身的 `parents`、`criteria`、`grants` 或 `first-record`。玩家离线或对应进度键失效时状态视为未知，不会误判为零进度、已完成或授予依据。

## 离线进度、可靠回执与全服首次

接入[个人结算](/plugins/fortune-events#progress)等可信结算方后，玩家在场次结束前离线也能收到已确认的进度。

- **可靠结算限定（`reliable-only: true`）**：开启后只接受可信结算触发，不允许配置 `vanilla:` 条件；管理员手工修正仍受对应命令权限独立控制。
- **回执幂等与核对**：同一玩家的同一张回执只处理一次，重放返回原结果，重置成就不会让旧回执再次计入。管理员可用 `/charter receipt lookup <玩家> <回执>` 或 `/charter receipt lookup uuid <UUID> <回执>` 核查结算状态：
  - `APPLIED`：已保存进度变化（部分进度亦返回此结果）。
  - `NO_MATCH`：已记录本次无新增进度，勿更换回执重发。
  - `PENDING` / `UNKNOWN`：仍在处理或结果不明，保留原回执核查后再决定是否以相同内容与 ID 重试。
  - `REJECTED`：参数无效或无对应订阅条件。
  - `CONFLICT`：同一回执对应不同内容，立即停止重试并核对原战报。
- **个人首次与全服首次（`first-record`）**：
  - 个人首次完成按玩家与成就保留；手工补完、加进度或重置不会改写个人首次。
  - 需要登记全服首位完成者时，同时设置 `reliable-only: true` 与 `first-record: { enabled: true, period: "season_1" }`（省略 `period` 默认 `permanent`），且不可开启 `accumulate-early`。多人并发以首次成功登记为准，离线回放不会按战斗时间覆写胜者；管理员可用 `/charter first get <成就> [周期]` 查询。更换 `period` 仅改变登记周期，不会清空已有完成状态。

## 三种门禁前缀与有效期授权

在 Crucible、Impulse、CraftRite 等插件的 `permission:` 字段中，前缀决定判定来源：

| 配置写法 | 判断来源 | 说明 |
| --- | --- | --- |
| `server.vip` | Bukkit / LuckPerms | 普通行政权限，OP 与通配符按权限插件规则生效 |
| `ach:citadel:slay_guards` | Charter 成就 | 玩家是否已完成指定成就（OP 无法绕过） |
| `cap:citadel.tier2` | Charter 资格 | 玩家在当前世界是否拥有该资格（支持限时与显式拒绝） |

管理员可通过 `/charter user grant|deny <玩家> <资格> [期限] [世界]` 授予或拒绝直接资格（从执行时起算有效期；指定世界且永久生效时，期限填 `0`），并通过 `/charter user revoke <玩家> <资格> [世界]` 仅撤销对应作用域的直接授权（省略世界只撤销全局直接授权）。

- **判定优先级**：直接授权优先于成就派生；同一来源内，指定世界优先于全局；同一来源与作用域内，**拒绝优先**。仅明确允许时放行，拒绝或未设置均不放行。
- **重置与撤销**：重置成就时自动回收该成就派生的资格；撤销直接覆盖后，若仍有未过期的派生或其他有效来源会自动恢复。随时可用 `/charter explain <玩家> <资格> [世界]` 查看当前生效来源与到期时间。

## 支持哪些自动计数触发器？

| 来源 | 触发器 ID | 触发时机 |
| --- | --- | --- |
| 原版 | `vanilla:player_join` / `vanilla:change_world` | 进服 / 切换世界 |
| 原版 | `vanilla:entity_kill` / `vanilla:level_up` | 击杀指定实体（仅原版击杀者）/ 升级 |
| 采集复核 | `vanilla:block_harvest` | 按来源、工具与确认产出筛选 |
| 原版 | `vanilla:block_break` / `vanilla:block_place` / `vanilla:craft_item` | 破坏方块 / 放置方块 / 合成物品 |
| 原版 | `vanilla:walk_under_water_cm` | 在水下沿地面步行累计距离（厘米） |
| Impulse | `impulse:skill_cast` / `impulse:skill_hit` / `impulse:skill_kill` | 释放技能 / 技能命中 / 技能击杀 |
| CraftRite / Habitat | 自定义 `charter-trigger` 或 `emit` 键 | 完成仪式、工坊合成或 Habitat 地点事件阶段切换 |

另外，也可以在 Impulse 规则里用 `charter:trigger`、`charter:complete`、`charter:grant` 主动推进进度或发放限时资格（见 [Impulse 规则与表达式](/plugins/impulse-rules)）。

## 在条件表达式与 Visor HUD 中读取

Charter 启用后可在 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实) 中直接使用以下布尔字段（同时支持 `self.*` 和 `target.*`，后缀直接写节点或成就 ID，**不带 `cap:` 或 `ach:`**）：

| 条件字段 | 判定说明 |
| --- | --- |
| `self.permission.<node>` | 查询 Bukkit 有效权限 |
| `self.capability.<node>` | 查询 Charter 当前世界的资格 |
| `self.achievement.<id>` | 查询指定成就是否已完成 |

条件查询不会主动加载离线档案或触发成就。若玩家不在线、资格无明确决定、成就未定义或指向原版进度引用，对应字段视为不可用，取反同样不会放行。上述 `self.achievement.<id>` 仅读取本服已加载的档案；需要跨服只读查询玩家已保存的成就与计数时，请在权威服配置下文的 `exports.yml`，并在读取服使用 `self.shared.flag.charter.<字段名>` 与 `self.shared.number.charter.<字段名>`。

装了 [Visor](/plugins/visor) 时，可以把成就进度直接绑定到 HUD：`charter:completed_count`、`charter:total_count`、`charter:completion_range`、`charter:points`（仅统计当前玩家可见项）。完整管理命令与细粒度权限见 [指令与权限大全](/guide/commands#charter)。

## 向其他服共享已保存的进度（`exports.yml`） {#exports}

按需手动创建可选文件 `plugins/Charter/exports.yml`（首次启动不自动生成；空文件会报错，若不导出任何字段请删除该文件或写 `{}`），即可在 `execution.profiles: authoritative` 权威服随 v3 档案原子提交指定的只读公开状态，供同库其他子服经 [Tenon 跨服共享事实](/plugins/tenon#共享事实) 读取（`read-only` 与 `disabled` 不发布共享字段；多台权威服写入同一库时须保持 `exports.yml`、成就定义与 Tenon 存储/同步配置一致）：

```yaml
flag:
  returned: "visit:return"
number:
  visit_count:
    achievement: "visit:return"
    criterion: visits
```

- **允许字段与输出映射**：顶层仅接受 `flag` 与 `number`（其余顶层键报错）。
  - `flag.<字段名>: "<成就ID>"`：导出该成就是否已完成（布尔），读取服写作 `self.shared.flag.charter.<字段名>`。
  - `number.<字段名>: { achievement: "<成就ID>", criterion: "<条件ID>" }`：导出该条件的当前计数（数值，未记录时为 `0`），读取服写作 `self.shared.number.charter.<字段名>`。
- **校验与上限**：字段名须满足 `[a-z][a-z0-9_]*(?:\.[a-z_][a-z0-9_]*)*`（最长 96 字符），在 `flag` 与 `number` 之间全局唯一，合计最多 **128** 个；目标必须为已定义的 Charter 成就（禁止引用原版 `advancement`，`number` 须引用该成就已声明的 `criterion`，聚合成就仅可用于 `flag`）。资格授权、有效期、回执、个人/全服首次记录与原始触发事实均不会导出。
- **热重载与同步时机**：`exports.yml` 支持 `/charter lint`（会一并校验并输出 `共享字段` 数量）与 `/charter reload` 热重载，无需重启。
  - 正常游玩、管理修正或重载变更导出配置时，共享字段随常规防抖异步存盘（或离线可靠回执入账）与玩家档案原子提交，并在提交成功后发布变更通知；存盘前读取服仍见上一已提交修订。
  - 权威服加载或远端重读档案时，若发现存档内的导出指纹与当前 `exports.yml` 不一致，会自动标记待写回以补全或撤回导出字段。
  - 重置成就（含连带撤销依赖它的 `aggregate: all` 聚合成就）后，下一次存盘会将对应 `flag` 更新为 `false`、`number` 更新为 `0`，保留的个人首次完成证明不会重新点亮 `flag`。
  - 删除或清空 `exports.yml` 并重载后，在线玩家会在下次存盘时撤回全部共享字段；离线玩家保留上次已提交快照，直到下次权威服登录存盘或离线回执提交。停用某个旧字段前，请先在读取服停用对应条件，切勿将旧字段名改作其他含义。

## 采集来源与结果 {#harvest}

`vanilla:block_break` 只记录未取消的破坏事件；需要确认来源、游戏模式、合格工具或实际产出时，请使用 `vanilla:block_harvest`（两者分别计数，不要叠加）。

- 在 `match` 中可按需指定 `world`、`material`、`origin`（`natural`、`placed`、`unknown`）、`game-mode`（`survival`、`creative`、`adventure`、`spectator`）、`suitable-tool`（`"true"` / `"false"`）、`provider`、`item` 与 `outcome`。
- `outcome` 区分移除（`removed`）、掉落（`dropped`）与可信交付（`delivered`）；省略 `outcome` 时三者均可计数。`filter` 可使用 `delta`、`x`、`y`、`z`，仅在 `match.outcome: delivered` 时允许使用 `count` 筛选实际交付量。
- 在 `plugins/Charter/config.yml` 的 `harvest` 节中可配置以下选项（支持随 `/charter reload` 更新）：
  - `trusted-providers`：默认空列表；填写已审查的自定义采集插件名，规则中以小写插件名匹配 `provider`。
  - `generation-worlds`：默认空列表；仅在能够保证外部改图、批量编辑与回档都会同步失效受影响区块的世界中启用。只有启用后新生成且记录连续的区块才会被判定为 `natural`，重启、重载或采集订阅变动会重置天然信任；已记录的 `placed` 放置标记跨玩家长期保留。
  - 预算上限（可省略）：`reviews-per-tick`（默认 `128`）、`pending-per-player`（默认 `32`）、`max-pending`（默认 `2048`）、`max-age-ticks`（默认 `4`）、`tracked-chunks`（默认 `65536`）。无订阅时自动关闭采集监听。
