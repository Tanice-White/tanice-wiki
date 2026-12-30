---
title: Tenon · 存档与条件
prev:
  text: Lineage · 阵营与友伤
  link: /plugins/lineage
next:
  text: Visor · 2D 界面与按键
  link: /plugins/visor
---

# Tenon · 存档与条件

Tenon 是全套插件的公共基础前置。每台服务器只需安装一份 `Tenon.jar`（已包含调度、共享条件、统一运行配置初始化与可选的数据服务）。空安装启动时会自动创建 `plugins/Tenon/`、`plugins/Tenon/conditions/` 目录以及带中文注释的 `plugins/Tenon/config.yml`，**不会自动生成 `data.yml`、空存档或备用数据库**。

## 公开数据与可选命令回执 {#catalog}

管理员执行 `/tenon catalog export` 后，会先收到已受理提示，等待完成消息即可使用导出的 `plugins/Tenon/public-sources.json`（再次导出会覆盖同名文件），再导入 [Parallax Studio](/plugins/parallax-workbenches#business-pages) 用于界面排版。导出文件仅包含各插件声明的公开字段与静态样例，不查询玩家存档；增删配置中的公开对象后重新导出即可，分发前请核对样例。

当成就、天赋或权限状态发生变化时，相关插件会自动通知依赖方实时复核该玩家的生效资格（例如撤销天赋后，Custody 会立即复查已装备戒指是否仍可生效），无需重新打开菜单。对于支持业务回执的指令，Visor 按钮可配置[等待结果](/plugins/visor#receipts)，区分仅确认已派发、成功、失败、部分完成与结果未知。出现超时或插件停用导致的未知结果时，请先核对业务原单，不要盲目重试。命令回执仅在当前服务器进程内关联，跨服幂等与查单由各业务插件的持久化记录负责。

服主使用[动态按钮](/plugins/visor#receipts)时不需要为每个页面单独配置数据库。Tenon 提供当前服务器内的只读目录视图，由各业务插件按查看者实时鉴权，玩家不能读取他人的私有记录；目录不会自动推送到其他子服，也不会替代服务端条件判定与原始账本。

| 数据源 | 页面用途 | 需要注意 |
| --- | --- | --- |
| [`mastery.nodes`](/plugins/mastery#tree) / `mastery.skills` | 天赋节点、费用、前置关系与技能进度 | 只包含公开节点，已选与生效分开 |
| [`charter.achievements`](/plugins/charter) | 成就列表 | 只发布玩家可见项 |
| [`custody.slots`](/plugins/custody) | 个人物品保管 | 交换用所见版本，最多 512 行 |
| [`parcel.inbox`](/plugins/parcel) | 收件箱 | 使用投递 ID，领取前核对修订 |
| [`fortune.draws`](/plugins/fortune) | 奖池列表 | 有使用资格才可查看 |
| [`mythattr.hud`](/plugins/mythattr) | 个人属性 | 仅公开管理员选定的字段 |
| [`habitat.scenes`](/plugins/habitat) | 场景进度 | 仅当前观众可见 |

## 单服存档与群组同步（`data.yml`）

未创建 `plugins/Tenon/data.yml` 时，数据服务处于 `UNCONFIGURED` 状态，调度与共享条件仍可独立运行，但依赖持久化的插件功能不可用。按需创建并修改 `plugins/Tenon/data.yml` 即可在本地文件、单服 SQLite 或群组 MySQL + Redis 之间选择存储方式，其他插件无需修改配置（变更存储设置后需重启生效）：

::: code-group
```yaml [单服 SQLite（推荐）]
server-id: server-1
storage:
  type: sqlite
  table-prefix: "tenon_"
  sqlite:
    file: state.db
    max-pool-size: 4
    borrow-timeout-ms: 5000
sync:
  type: local
```

```yaml [群组 MySQL + Redis]
server-id: survival-a
storage:
  type: mysql
  table-prefix: "tenon_"
  mysql:
    host: 127.0.0.1
    port: 3306
    database: tanice_rpg
    username: rpg
    password: "your-password"
    max-pool-size: 8
    borrow-timeout-ms: 5000
sync:
  type: redis
  channel-prefix: "tenon:"
  redis:
    host: 127.0.0.1
    port: 6379
    username: ""
    password: ""
    database: 0
    timeout-ms: 3000
```

```yaml [本地文件（轻量测试）]
server-id: server-1
storage:
  type: local-file
sync:
  type: local
```
:::

启动后请执行 `/tenon data`，待状态显示 `READY` 后再使用依赖存档的功能；`STARTING` 表示正在打开，`FAILED` 表示配置或驱动校验失败，`STOPPING` 与 `CLOSED` 不接收新请求。使用群组通知时可用 `/tenon sync` 检查连接、积压与重同步情况。

| 存储与同步选项 | 适用场景与关键约束 |
| --- | --- |
| `storage.type: local-file` | 单服独占 `plugins/Tenon/state/`，不接受额外子配置节。识别到不支持的目录布局会拒绝打开；主文件缺失或记录损坏时保留原件供核查，不自动回滚备份。 |
| `storage.type: sqlite` | 单服推荐。`storage.sqlite.file` 默认 `state.db`，须为 `plugins/Tenon/` 下的简单文件名并以 `.db`、`.sqlite` 或 `.sqlite3` 结尾。采用单写模式，`max-pool-size` 范围 `1` 至 `4`（默认 `4`）。 |
| `storage.type: mysql` | 群组共享。各服须共用同一数据库与 `table-prefix`（默认 `tenon_`），并显式填写互不相同且稳定的 `server-id`；`host`、`database`、`username` 必填，`port` 默认 `3306`，`max-pool-size` 范围 `1` 至 `64`（默认 `8`），可选 `params` 附加连接参数（不可覆写连接超时或自动重连项）。要求 InnoDB 与键列 `utf8mb4_bin`。 |
| `sync.type: redis` | 仅可搭配 `mysql` 使用，用于群组变更通知。`sync.redis.host` 必填，各服须填写相同的 `sync.channel-prefix`（默认 `tenon:`）。权威状态与切服租约仍由共享 MySQL 统一检查，单机默认 `local` 仅通知本进程。 |

::: warning 严格校验、备份与切服边界
- `data.yml` 顶层只接受 `server-id`、`storage` 与 `sync`，任意拼写错误或未知字段都会导致数据服务启动失败，绝不会退回默认存储或新建空库。
- 若目录中已存在 `state/` 或 `state.db` 但缺少 `data.yml`，Tenon 会主动禁用存储；请先恢复原配置并核对后端、库名、表前缀、文件名与 `server-id` 再启动。
- 仅修改 `storage.type` **不会自动搬运旧数据**。已有存档的服务器切换存储前，务必停服完整备份；数据库备份时请同时保留状态表、租约表、删除版本表与共享事实表（`<table-prefix>facts`，默认 `tenon_facts`）。
- 若启动日志提示缺少 SQLite 或 MySQL JDBC 驱动，请将对应驱动 JAR 放入 `plugins/Tenon/drivers/` 后重启。
:::

### 各插件数据命名空间

所有插件的持久化数据按独立命名空间分开保存，备份或排查数据库时可直接对应：

| 命名空间 | 对应插件 | 存了什么数据 |
| --- | --- | --- |
| `charter` / `charter_progress` / `charter_first` / `charter_first_pending` | Charter | 玩家成就进度、解锁状态、直接资格、离线结算回执与全服首次登记（备份还原须按同一时间点成套保留） |
| `mythattr` | MythAttr | 玩家基础属性、资源余额、持久化 Buff 与标签 |
| `lineage` | Lineage | 持久化的阵营归属与个体外交声明 |
| `visor` | Visor | 玩家的 HUD 开关偏好和界面样式选择 |
| `craftrite` | CraftRite | 合成进度记录、工坊暂存与待领取物品 |
| `mastery` | Mastery | 玩家熟练度经验、已选天赋与永久强化次数 |
| `custody` | Custody | 独立仓库模式下的玩家保管槽物品与未决核对记录 |
| `fortune` | Fortune | 个人奖池保底计数、抽取记录与事件结算订单 |
| `parcel` | Parcel | 玩家待领暂存订单与领取结案记录 |
| `habitat` | Habitat | 地点事件阶段、轮次与持久进度 |

## 共享命名条件与原版事实 {#共享命名条件与原版事实}

你可以在 `plugins/Tenon/conditions/` 下任意建子目录放 `.yml` / `.yaml`，定义跨插件复用的命名条件（重启时递归加载；空目录合法；包括常量在内的表达式字符串均须加引号）：

```yaml
night: "world.time >= 23000 || world.time <= 500"
available: "conditions.night && !world.thundering"
```

写好后，在 **MythAttr 资源流**、**Impulse 规则**、**CraftRite 配方** 以及 **Habitat 地点/事件** 里都可以直接写 `conditions.available` 引用。条件名在整个 `conditions/` 目录下必须唯一，子目录与文件名不构成命名空间。重复键、循环或缺失引用、错误类型、非 UTF-8 文件或符号链接会使整组命名条件不可用（不使用命名引用的独立表达式不受影响）。

命名条件受安全上限约束：目录最多 32 层、4096 个文件、单文件 1 MiB、总计 8 MiB、最多 4096 条定义；引用最多嵌套 24 层，单条展开后最多 4096 字符。执行 `/tenon conditions` 可查看加载状态与错误，执行 `/tenon conditions info <id>` 可核对指定条件的展开表达式。

### 全生态通用的原版状态事实

| 字段 | 适用对象与含义 |
| --- | --- |
| `self.submerged`、`self.in_water`、`self.sneaking` | 实体处于水下、接触水、潜行（布尔） |
| `self.sprinting`、`self.level` | 玩家疾跑（布尔）、原版经验等级（数值） |
| `target.*` | 与 `self.*` 相同，读取本次判断的目标实体 |
| `world.time`、`world.raining`、`world.thundering` | 游戏内世界时间（`0..23999` tick，独立于现实时间）与世界级下雨 / 雷暴状态（不按群系推断局部降水） |
| `world.biome.<id>` / `world.biome.minecraft.<id>` | 所在位置的生物群系（优先取地点坐标，否则取同世界 `self` 位置；仅读取已加载区块） |
| `world.dimension.<id>` / `world.dimension.minecraft.<id>` | 按世界资源键判断（如 `world.dimension.overworld`，也支持 `normal` / `nether` / `the_end` 等环境小写名） |

维度与生物群系的短名默认匹配 `minecraft` 命名空间。需要忽略命名空间时可写 `any_namespace.<path>`；键名含特殊字符时可使用 `encoded.x<hex>`（将完整 `namespace:path` 按 UTF-8 编为小写十六进制）或 `any_namespace.encoded.x<hex>`（仅编码路径）。

其他已安装插件会自动补充各自的通用条件字段：
- **MythAttr**：`self.stat.<id>`、`self.resource.<id>`（及 `.max` / `.ratio` / `.contribution`）、`self.buff.<id>`、`self.tag.<id>`（同时支持 `target.*`）
- **Charter**：`self.permission.<node>`、`self.capability.<node>`、`self.achievement.<id>`（同时支持 `target.*`）
- **Lineage**：`relation.self`、`relation.ally`、`relation.neutral`、`relation.enemy`（按 `self → target` 方向读取全局静态关系）
- **Crucible**：`self.item.<slot>.active`、`self.item.<slot>.is.<id>`、`self.item.external.is.<id>`（同时支持 `target.*`）
- **Mastery**：`self.mastery.level.<skill>`、`self.mastery.active.<node>`（同时支持 `target.*`）

### 跨服读取玩家的公开状态 {#共享事实}

业务插件（例如配置了 [Charter 进度导出](/plugins/charter#exports) 的主服）可在提交玩家存档时，将公开的布尔或数值字段与原存档在同一个数据库事务中原子保存至共享事实表（`<table-prefix>facts`，本地文件模式下自动存入带独立校验的记录前缀），其他子服（如主城服、登录服）只需安装 Tenon 与消费条件的插件（例如 [Parallax 条件摆放](/plugins/parallax#条件摆放)）即可只读订阅，无需在读取服安装发布插件。多服须共用同一 MySQL 数据库与 `storage.table-prefix`，搭配 `sync.type: redis` 可提前触发刷新（Redis 断连时本服提交仍即时通知本地订阅者，远端服通过定时刷新与重连补同步恢复）。

在 `plugins/Tenon/conditions/*.yml` 中使用以下字段读取（仅支持 `self.shared.*`，不支持 `target.shared.*`）：

| 字段写法 | 类型与说明 |
| --- | --- |
| `self.shared.flag.<来源>.<字段名>` | 布尔只读公开状态，可直接判断或配合 `!` 取反 |
| `self.shared.number.<来源>.<字段名>` | 有限数值只读公开状态，可用于大小比较与公式运算 |

```yaml
# plugins/Tenon/conditions/gate.yml
eligible: "self.shared.flag.charter.returned && self.shared.number.charter.visit_count >= 2"
```

- **命名与上限**：`<来源>` 为发布插件的数据命名空间（小写字母开头，1–64 字符 `[a-z][a-z0-9_]{0,63}`）；`<字段名>` 支持点分段（`[a-z][a-z0-9_]*(?:\.[a-z_][a-z0-9_]*)*`，最长 96 字符）；完整字段名最长 128 字符；每名玩家单次最多发布 128 个字段。
- **按玩家订阅与刷新周期**：仅对已建立条件订阅的在线玩家读取存储，同 `(玩家, 来源)` 的多个字段合并为一次只读查询；每 **15 秒**定时刷新一次，缓存最长有效 **30 秒**（均自发起读取起算；单次读取超时 3 秒、失败后 1 秒重试）。
- **不可用与安全边界**：未订阅、存储非 `READY`、玩家离线、首次读取未完成、被变更通知置失效、缓存超过 30 秒、字段未发布/已撤回/记录已删或类型不匹配时，均按不可用处理（`!` 取反也不会放行）；显式发布的 `false` 与 `0` 属于有效值。因通知丢失可能存在短暂陈旧，涉及扣费、发奖等权威写入仍须由发布插件自行复核。排查使用 `/tenon conditions info <id>`、`/tenon data` 与 `/tenon sync`。

::: warning 缺失数据默认不通过
条件求值区分通过、不通过与不可用三种结果，只有明确通过时才放行。实体离线、区块未加载、缺少目标、依赖过期或撤销、或对应插件未安装时，缺失字段会被视为不可用，**即使加了 `!` 取反也不会放行**。
:::

## 公式语法 {#公式语法}

全生态的数值公式和条件表达式共用同一套基础运算符与函数写法：

### 运算与比较符号

| 用途 | 写法 | 说明 |
| --- | --- | --- |
| 加减乘除取余 | `+` `-` `*` `/` `%` | 支持小数；除以 0 按表达式引擎安全规则处理，避免崩溃 |
| 大小比较 | `==` `!=` `<` `<=` `>` `>=` | 判断相等或大小关系 |
| 且 / 或 / 非 | `&&` `\|\|` `!` | 组合多个条件（**不能写** `and` / `or`） |
| 条件分支 | `条件 ? 成立值 : 不成立值` | 供支持三元表达式的数值公式使用，如 `self.sneaking ? 8.0 : 4.0` |

### 常用数学函数

| 函数 | 作用 | 示例 |
| --- | --- | --- |
| `min(a, b)` / `max(a, b)` | 取较小值 / 较大值 | `max(4, 20 / action.rate)` |
| `clamp(x, lo, hi)` | 将数值限制在区间内 | `clamp(self.stat.armor, 0, 500)` |
| `abs(x)` / `sqrt(x)` | 取绝对值 / 平方根 | `abs(x - y)`、`sqrt(self.level)` |
| `floor(x)` / `ceil(x)` / `round(x)` | 向下取整 / 向上取整 / 四舍五入 | `floor(self.stat.strength / 5)` |

查看 Tenon 运行、宿主队列、数据库与同步状态的完整指令见 [指令与权限大全](/guide/commands#tenon)。

## 并发、主线程时间与运行配置初始化（`config.yml`）

首次启动时，Tenon 会自动生成带中文注释的 `plugins/Tenon/config.yml`（未知字段会阻止启动；省略参数采用默认值；所有主机与连接池参数均在重启后生效）。生态内所有插件共用 Tenon 提供的运行配置初始化机制：

- **保护手写配置**：不带首行 `# Tenon runtime <sha256>` 标记的手写文件或超过 `256 KiB` 的文件绝不改写。
- **版本升级仅补缺项**：保留首行标记且采用 2 空格简单标量映射的 YAML（或顶格 `key=value` 的 `.properties`）在模板新增字段时，仅自动追加缺失项并保留既有值、注释与换行符；一旦改写成含列表或复杂结构的配置，将停止自动合并，由管理员手动维护。
- **诊断与重载只读**：各插件的 `lint` / `validate` / `reload` 路径均不生成也不改写运行配置，文件被删除后仅在下一次启动时按模板重建。

执行 `/tenon status`、`/tenon host list`、`/tenon host info <host>` 与 `/tenon data` 可定位排队发生在调度队列、获取连接、执行 SQL 还是主线程回调阶段。修改吞吐参数不会改变玩家资格或同一请求的去重规则。

| 文件 | 参数 | 默认行为 |
| --- | --- | --- |
| `config.yml` | `io-workers` | 默认 `0`（自动按 JVM 可用处理器数取 `4` 至 `16`）；手动范围 `2` 至 `64`。 |
| `config.yml` | `io-workers-per-plugin` | 默认 `0`（自动取总数一半向下取整，最多 `8`）；手动至少 `1` 且小于 `io-workers`。 |
| `config.yml` | `spare-drain-micros` | 所有宿主合计的刻尾额外回调借时上限，默认 `16000` 微秒（范围 `0` 至 `16000`）；设为 `0` 仅用常规额度。 |
| `config.yml` | `idle-commit-wakeup` | 默认 `true`，允许在刻尾剩余时间内唤醒就绪回调；服务端环境不支持时自动回退按刻派发。 |
| `data.yml` | `storage.sqlite.max-pool-size` | SQLite 范围 `1` 至 `4`（默认 `4`）。读可并行，写入先排队取得写权限。 |
| `data.yml` | `storage.mysql.max-pool-size` | MySQL 范围 `1` 至 `64`（默认 `8`）。 |
| `data.yml` | `storage.sqlite.borrow-timeout-ms`、`storage.mysql.borrow-timeout-ms` | 默认 `5000` 毫秒（范围 `500` 至 `300000`）。SQLite 写入排队与获取连接共用这段等待时间。 |

内置配额上限为最多 64 个宿主、每宿主最多 64 个子队列（共享 64 个在途任务、256 MiB 预留与 2 个 CPU 执行位），全局预留上限 1 GiB。数据会话按后端容量独立准入，数据库排队不会挤占普通文件读取线程。

例如 JVM 报告 16 个可用处理器时，自动配置为 16 个 I/O 工作线程，每插件最多 8 个。每名玩家同时只允许一笔 Custody 交换，不同玩家可并行，连接池容量不会让 SQLite 同时提交多笔写入。主线程每刻常规共享 1 ms 预算，单次回调执行中不能抢占；若 `host info` 显示回调峰值过高，应拆分耗时逻辑留在后台执行。
