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

服主使用[动态按钮](/plugins/visor#receipts)时不需要为每个页面配置数据库。Tenon 提供当前服务器内的只读目录。数据源由业务插件按查看者授权，玩家不能指定另一名玩家来读私有数据。目录不自动推送到其他服务器，也不会替代条件判定和原始账本。

| 数据源 | 页面用途 | 需要注意 |
| --- | --- | --- |
| [`mastery.nodes`](/plugins/mastery#tree) | 天赋、费用、前置关系 | 只包含公开节点，已选与生效分开 |
| [`charter.achievements`](/plugins/charter) | 成就列表 | 只发布玩家可见项 |
| [`custody.slots`](/plugins/custody) | 个人物品保管 | 交换用所见版本，最多 512 行 |
| [`parcel.inbox`](/plugins/parcel) | 收件箱 | 使用投递 ID，领取前核对修订 |
| [`fortune.draws`](/plugins/fortune) | 奖池列表 | 有使用资格才可查看 |
| [`mythattr.hud`](/plugins/mythattr) | 个人属性 | 仅公开管理员选定的字段 |
| [`habitat.scenes`](/plugins/habitat) | 场景进度 | 仅当前观众可见 |

### 插件作者接入

在 Paper 主线程从 `ServicesManager` 获取 `io.tanice.tenon.api.data.DataCatalog`。`register(source, provider)` 注册按玩家读取的内存快照，返回的句柄在停用时关闭。每行由稳定且唯一的 KEY 和只读字符串字段组成，KEY 可包含冒号和斜杠。`invalidate(source, viewer)` 通知该玩家重读，公共定义变更时 viewer 传 `null`。消费者用 `watch` 登记失效通知，离开页面要关闭订阅。只取可见数据，控制行数。不得在快照读取时查库。数字和布尔条件仍由 `ConditionService` 计算。

普通玩家命令可直接派发。要让调用方等到真实业务结果，命令处理器在入口用 `CommandReceipts.claim(actor, label, args)` 领取当前调用的可选句柄。异步写入结束后完成一次，成功报 `SUCCESS`，确定拒绝报 `FAILURE`，部分完成报 `PARTIAL`，无法确认报 `UNKNOWN`。没有领取时派发成功只表示 `SENT`。聊天直接执行命令也要正常处理。任务调度成功和聊天提示都不能证明业务已经提交。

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
| `charter` | Charter | 玩家成就进度、解锁状态与直接游戏资格 |
| `mythattr` | MythAttr | 玩家基础属性、资源余额、持久化 Buff 与标签 |
| `lineage` | Lineage | 持久化的阵营归属与个体外交声明 |
| `visor` | Visor | 玩家的 HUD 开关偏好和界面样式选择 |
| `craftrite` | CraftRite | 合成进度记录、工坊暂存与待领取物品 |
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
- **Crucible**：`self.item.<slot>.active`、`self.item.<slot>.is.<id>`（同时支持 `target.*`）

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
