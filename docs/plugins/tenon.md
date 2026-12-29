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

Tenon 是全套插件的公共基础前置。对服主和配置作者而言，平时最常打交道的是三件事：**切换单服或群组数据库存档**、在 `conditions/` 写**全生态复用的共享命名条件**，以及查阅通用的**公式语法**。

## 公开数据与可选命令回执 {#catalog}

管理员执行 `/tenon catalog export`，可将当前已加载插件公开的字段定义与静态样例导出为 `plugins/Tenon/public-sources.json`，再导入 [Parallax Studio](/plugins/parallax-workbenches#business-pages) 用于界面排版。导出文件不含在线玩家的真实隐私记录；增删配置中的公开对象后重新导出即可，玩家日常数据变动无需重新导出。

当成就、天赋或权限状态发生变化时，相关插件会自动通知依赖方实时复核该玩家的生效资格（例如撤销天赋后，Custody 会立即复查已装备戒指是否仍可生效），无需重新打开菜单。对于支持业务回执的指令，Visor 按钮可配置[等待结果](/plugins/visor#receipts)，确保上一笔业务明确完成后再继续后续步骤；未提供回执的普通指令仅确认已派发。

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

服务端只需安装一份 `Tenon.jar`（存档与条件能力已包含在内）。只需要修改 `plugins/Tenon/data.yml` 这一个文件，即可在单服、群组或本地文件存档之间切换，其他插件的配置无需改动（修改存储后需重启生效）：

::: code-group
```yaml [单服 SQLite（推荐）]
storage:
  type: sqlite
  sqlite:
    file: state.db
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
    pool-size: 12
sync:
  type: redis
  redis:
    host: 127.0.0.1
    port: 6379
    password: ""
    channel-prefix: "tanice:"
```

```yaml [本地文件（轻量测试）]
storage:
  type: local-file
  local-file:
    directory: plugins/Tenon/store
sync:
  type: local
```
:::

::: warning 群组服 `server-id` 与切换存储提醒
- 多服共用同一个 MySQL 数据库与 `table-prefix` 时，每个子服都必须填写互不相同的 `server-id`（如 `survival-a`、`survival-b`），上线后不要随意改名，否则会切换实体分区数据。
- 若启动日志提示缺少 SQLite 或 MySQL JDBC 驱动，请将对应的驱动 JAR 放入 `plugins/Tenon/drivers/` 后重启。
- 仅修改 `storage.type` **不会自动搬运旧数据**；已有存档的服务器切换数据库前，请先停服完整备份并确认数据迁移。
:::

### 各插件数据命名空间

所有插件的持久化数据按独立命名空间分开保存，备份或排查数据库时可直接对应：

| 命名空间 | 对应插件 | 存了什么数据 |
| --- | --- | --- |
| `charter` / `charter_progress` | Charter | 玩家成就进度、解锁状态、直接资格与离线结算去重记录（备份还原须一并保留） |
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

你可以在 `plugins/Tenon/conditions/` 下任意建子目录放 `.yml` / `.yaml`，定义跨插件复用的命名条件（开服加载，修改后重启生效；表达式字符串需要加引号）：

```yaml
night: "world.time >= 23000 || world.time <= 500"
available: "conditions.night && !world.thundering"
```

写好后，在 **MythAttr 资源流**、**Impulse 规则**、**CraftRite 配方** 以及 **Habitat 地点/事件** 里都可以直接写 `conditions.available` 引用。条件名在整个 `conditions/` 目录下必须唯一，子目录不构成命名空间。

### 全生态通用的原版状态事实

| 字段 | 适用对象与含义 |
| --- | --- |
| `self.submerged`、`self.in_water`、`self.sneaking` | 实体处于水下、接触水、潜行（布尔） |
| `self.sprinting`、`self.level` | 玩家疾跑（布尔）、原版经验等级（数值） |
| `target.*` | 与 `self.*` 相同，读取本次判断的目标实体 |
| `world.time`、`world.raining`、`world.thundering` | 游戏内时间（`0..23999` tick）与世界级下雨 / 雷暴状态 |
| `world.biome.<id>` / `world.biome.minecraft.<id>` | 所在位置的生物群系（优先取地点坐标，否则取 `self` 位置） |
| `world.dimension.<id>` | 按世界资源键判断（如 `world.dimension.overworld`，也支持 `normal`/`nether`/`the_end`） |

其他已安装插件会自动补充各自的通用条件字段：
- **MythAttr**：`self.stat.<id>`、`self.resource.<id>`（及 `.max`/`.ratio`/`.contribution`）、`self.buff.<id>`、`self.tag.<id>`（同时支持 `target.*`）
- **Charter**：`self.permission.<node>`、`self.capability.<node>`、`self.achievement.<id>`（同时支持 `target.*`）
- **Lineage**：`relation.self`、`relation.ally`、`relation.neutral`、`relation.enemy`（按 `self → target` 方向）
- **Crucible**：`self.item.<slot>.active`、`self.item.<slot>.is.<id>`、`self.item.external.is.<id>`（同时支持 `target.*`）
- **Mastery**：`self.mastery.level.<skill>`、`self.mastery.active.<node>`（同时支持 `target.*`）

::: warning 缺失数据默认不通过
实体离线、区块未加载、缺少目标或对应插件未安装时，缺失字段会被视为不可用并使整条判断不通过，**即使加了 `!` 取反也不会放行**。
:::

## 公式语法 {#公式语法}

全生态的数值公式和条件表达式共用同一套公式语法：

### 运算与比较符号

| 用途 | 写法 | 说明 |
| --- | --- | --- |
| 加减乘除取余 | `+` `-` `*` `/` `%` | 支持小数；除以 0 自动按 `0` 处理，不会报错 |
| 大小比较 | `==` `!=` `<` `<=` `>` `>=` | 判断相等或大小关系 |
| 且 / 或 / 非 | `&&` `\|\|` `!` | 组合多个条件（**不能写** `and` / `or`） |
| 条件分支 | `条件 ? 成立值 : 不成立值` | 例如 `self.sneaking ? 8.0 : 4.0` |

### 常用数学函数

| 函数 | 作用 | 示例 |
| --- | --- | --- |
| `min(a, b)` / `max(a, b)` | 取较小值 / 较大值 | `max(4, 20 / action.rate)` |
| `clamp(x, lo, hi)` | 将数值限制在区间内 | `clamp(self.stat.armor, 0, 500)` |
| `abs(x)` | 取绝对值 | `abs(x - y)` |
| `floor(x)` / `ceil(x)` / `round(x)` | 向下取整 / 向上取整 / 四舍五入 | `floor(self.stat.strength / 5)` |

查看 Tenon 运行与数据库状态的指令见 [指令与权限大全](/guide/commands#tenon)。

## 并发和主线程时间

主机参数在重启后生效。用 `/tenon status` 看有效线程数、每插件上限和 JDBC 池占用，再看数据库等待与回调等待发生在哪一段。修改吞吐参数不会改变玩家资格或同一请求的去重规则。

| 文件 | 参数 | 默认行为 |
|---|---|---|
| `config.yml` | `io-workers` | 0 为自动，按 JVM 可用处理器数取 4 至 16。手动设为 2 至 64。 |
| `config.yml` | `io-workers-per-plugin` | 0 为自动，取总数一半向下取整，最多 8。手动值至少 1 且小于总数。 |
| `data.yml` | `storage.sqlite.max-pool-size` | SQLite 默认最多 4 个连接，按需创建。读可并行，写入先排队取得写权限。 |
| `data.yml` | `storage.mysql.max-pool-size` | MySQL 默认最多 8 个连接，范围 1 至 64。 |
| `data.yml` | `storage.sqlite.borrow-timeout-ms`、`storage.mysql.borrow-timeout-ms` | 默认 5000 毫秒。SQLite 写入排队与获取连接共用这段等待时间。 |

例如 JVM 报告 16 个可用处理器时，自动配置为 16 个 I/O 工作线程，每插件最多 8 个。每名玩家同时只允许一笔 Custody 交换。不同玩家可并行，连接池容量不会让 SQLite 同时提交多笔写入。排查时按顺序检查任务排队、获取连接、执行 SQL 和等待主线程回调。

`config.yml` 的 `spare-drain-micros` 是就绪回调共享的额外时间上限，默认 16000 微秒，设为 0 时只用常规额度。启用 `idle-commit-wakeup` 可在主线程空闲时接收后台完成信号。只在本刻仍有时间时继续处理，避免将所有结果留到下一刻。单次回调执行中不能抢占，耗时操作仍应留在后台。
