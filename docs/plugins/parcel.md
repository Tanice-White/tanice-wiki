---
title: Parcel · 暂存箱与可靠交付
prev:
  text: Fortune · 事件结算与预算
  link: /plugins/fortune-events
next:
  text: Habitat · 地点与种群
  link: /plugins/habitat
---

# Parcel · 暂存箱与可靠交付

Parcel 是全生态通用的**玩家暂存收件箱与防丢交付系统**。无论是 [Fortune](/plugins/fortune) 奖池与事件战利品、[CraftRite](/plugins/craftrite) 仪式产物与退款，还是 [Crucible](/plugins/crucible) 背包满时的溢出装备，都可以统一投递到 Parcel，让玩家离线收件并在上线后单领、指定数量领或批量领取。

- 依赖 [Tenon](/plugins/tenon) 进行持久化。首次启用会自动创建 `plugins/Parcel/` 数据目录与带中文注释的 `plugins/Parcel/config.yml`（含功能开关、容量、满包策略、调度预算与界面设置；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；**不生成示例订单、来源或 Visor 界面模板**）。单服支持 SQLite；多服在 `plugins/Tenon/data.yml` 共用同一 MySQL 库与表前缀，为每服配置唯一且稳定的 `server-id`，并保持容量、物品定义和满包策略一致（Redis 仅用于同步界面变动提示，订单与回执以数据库为准）。
- **版本与格式一致性**：多服或升级部署须使用同一版本与同一数据格式，程序会拒绝读取不匹配的旧格式记录。切换版本前请先核对待领、核对中领取与上游未确认订单，并同步备份数据库、玩家存档与投递方记录。
- **满包默认保留余量与数量守恒**：默认策略为 `overflow: retain`，只扣除实际放进背包的数量，装不下的留在原单；默认策略下，已接收总量恒等于「入包量 + 未结余量 + 已确认退回量」（未决领取与冻结余量仍计入未结）。单件装备实例在跨服与重试领取时保持唯一不重发。显式配置 `overflow: drop` 时会单列已生成掉落数，落地后可能被他人捡走或消失。
- 原版 `/give` 与其他插件的背包直发照常运行，互不干扰。

## 玩家如何查看与分次领取

玩家默认拥有 `parcel.help` 与 `parcel.use`（授予七项本人常用权限，包含独立计数 `/parcel count`），可点击到件通知里的「查看待领」，或通过服主配置的导航入口及 `/parcel` 打开收件箱（每页 6 单；需开启 `features.inbox`，关闭时直接输入 `/parcel` 仅显示帮助；关闭 `features.claim` 时收件箱进入只读预览模式）。

- **Visor 皮肤、原生容器与文字列表**：服务端与客户端安装了匹配的 [Visor](/plugins/visor) 且配置了 `parcel:inbox` 容器模板时自动应用皮肤；未配置皮肤时使用原生容器界面；无法打开容器时可使用 `/parcel list` 查看文字列表。
- **容器内快捷操作与明细**：在列表中保持光标空置时，左键或 `Shift + 左键` 领取当前项全部，右键领取 1 件，**`Shift + 右键` 打开该单明细**。明细每页展示 4 项，第一页可调整领取数量以及按来源或分组筛选。
- **顺序领取与自由翻页**：领取始终从当前项开始，取完自动推进下一项，后续项只供查看。领取期间可正常翻页或查看其他订单，页面变化或显示「核对中」时先刷新并保留消息中的领取 ID。
- **满包举例**：在默认的 `retain` 模式下，领取 9 件但背包只放得下 3 件时，入包 3 件、剩余 6 件留在原单，可通过 `/parcel status <投递ID>` 与 `/parcel receipt <领取ID>` 核对进度。
- **筛选与批量领取**：命令筛选参数按 `[页码] [分组] [来源]` 顺序提供，`*` 表示不限，例如：
  - `/parcel open 1 * fortune`：查看 Fortune 暂存的奖品。
  - `/parcel list 1 INVENTORY_FULL crucible`：查看 Crucible 因背包满而暂存的装备（离线投递分组为 `PLAYER_OFFLINE`）。
  - `/parcel batch [页码] [分组] [来源]`：按页内顺序轮流尝试领取当前页各单首项（最多尝试 64 项；期间新到的订单不加入，某项未取完时跳过该单保留余量）。

## 让玩家从导航打开收件箱

在 `plugins/Visor/config.yml` 的 `navigation.entries` 列表中追加一项，保留其他入口。`id` 只需在本菜单内唯一：

```yaml
- id: inbox
  label: 收件箱
  command: "/parcel open"
  permission: parcel.open.self
  help:
    - 错过通知后可从这里重新查看待领物品。
```

将 `navigation.target` 设为 `/visor menu`。需要背包侧栏直达时，在附件按钮写 `"on":{"left":"/parcel open"}`。重启后用普通玩家测试，关闭通知、重新登录，确认可以打开本人订单；撤销权限后应无法打开或领取。

自绘列表可绑定 `data:parcel.inbox`。推荐绑定 `/parcel take {row.key} {row.revision}` 并核对玩家所见版本；聊天中可用 `/parcel claim <投递ID> [数量]`，不要用行号代替投递 ID。可为领取步骤开启[等待业务结果](/plugins/visor#receipts)。部分领取或结果不明时，先核对余量与背包，禁止自动重复派发。`/parcel inbox` 仅供当前 Visor 窗口的回执按钮调用，直接手动输入不会发放物品。

## 配置 Visor 收件箱皮肤与自定义来源名称

Parcel 不再随包内置 Visor 示例模板。如需启用图形收件箱皮肤，请在 [Visor](/plugins/visor) 中定义 `parcel:inbox` 容器模板（需映射 `parcel:slot_0` 至 `parcel:slot_5` 及玩家背包，材质由客户端资源包提供）并执行 `/visor reload`。

如需调整到件通知开关、界面 ID 或中文来源显示名，直接编辑自动生成的 `plugins/Parcel/config.yml` 中的 `ui` 节点（`ui.surface` 在模板中默认注释，省略时回退 `parcel:inbox`），重启服务器后生效（命令筛选仍使用原始来源 ID）：

```yaml
ui:
  visor-enabled: true
  surface: parcel:inbox
  notify-confirmed: true
  source-names:
    fortune: 奖池
    craftrite: 工坊
    crucible: 物品溢出
```

- `notify-confirmed`：本服确认新投递时，向在线玩家发送带「查看待领」快捷点击链接的聊天提醒；设为 `false` 可关闭提示。当 `features.submit: false` 时该提醒自动关闭；当 `features.inbox: false` 但仍允许投递时，退回纯文本「有新的物品入箱。」（不附点击链接）。

## 接入生态中的三大上游插件

| 上游插件 | 开启方式与行为说明 |
| --- | --- |
| [Fortune](/plugins/fortune) | 在抽取入口或事件分配规则中设置 `delivery: parcel` 后 `/fortune reload` |
| [CraftRite](/plugins/craftrite) | 在 `plugins/CraftRite/config.yml` 顶层设置 `parcel-overflow: true` 后 `/crt reload`；玩家离线或背包满时自动转交退料与独立仪式产物（工坊成品仍留在成品槽内） |
| [Crucible](/plugins/crucible) | 同时安装 Parcel 与 Crucible 且开启 `features.submit: true` 时自动接管背包满溢出与离线投递；关闭 `features.submit` 后停止接管溢出，仍保留物品编解码用于查看或领取已有记录 |

## 分服功能开关与运行配置（`config.yml`）

`plugins/Parcel/config.yml` 会在首次启动时自动生成，Parcel 无热重载命令，**修改全部配置均须重启服务器生效**（多服环境下保持各服 `capacity-per-player` 与 `overflow` 一致），启动后用 `/parcel features`（权限 `parcel.features`）核对开关：

```yaml
features:
  count: true
  inbox: true
  submit: true
  claim: true
  audit-on-join: true
```

| 配置项 | 默认值 | 说明与范围 |
| --- | ---: | --- |
| `features.count` | `true` | 控制独立计数指令 `/parcel count`（`parcel.count.self`）与 `ParcelService.count`（开启 `inbox` 时列表页仍带筛选总数） |
| `features.inbox` | `true` | 控制收件箱界面、`open`/`list`/`inspect`/`batch`、`parcel.inbox` 数据源与入箱链接；关闭时不注册收件箱命令与服务 |
| `features.submit` | `true` | 控制新投递入箱与 Crucible 溢出接管；关闭后新提交仅转查既有状态、不新建记录，并自动关闭 `ui.notify-confirmed` |
| `features.claim` | `true` | 控制 `/parcel claim`、`/parcel take`（按投递 ID 领取不依赖 `inbox`）、`/parcel batch`（同时需 `inbox`）与界面领取；关闭后收件箱显示「本服仅供预览」 |
| `features.audit-on-join` | `true` | 控制登录与启动时的领取回执标记审计。**硬性约束：`features.claim: true` 时必须保持 `audit-on-join: true`**（否则阻止启动）；曾开放过领取的子服建议持续保持开启 |
| `overflow` | `retain` | 领取时背包满的处理方式：`retain` 保留余量在原单，显式改为 `drop` 才允许落地 |
| `max-drop-stacks` | `64` | 每次领取每项最多生成的掉落物堆数（`1..256`，超额部分保留在原单） |
| `capacity-per-player` | `256` | 每位玩家的活动待领订单上限（`1..8192`，超限后新投递明确拒收） |
| `max-requests` | `128` | 新请求准入并发队列上限（`1..512`） |
| `callbacks-per-tick` / `budget-micros` | `16` / `750` | 每 tick 回调数上限（`1..32`）与主线程调度软预算（`1..50000` 微秒） |
| `admission-timeout-ticks` | `200` | 等待后台任务准入的最长刻数（`20..1200`） |
| `ui.previews-per-tick` / `ui.preview-micros` | `8` / `350` | 图形收件箱图标预览的每 tick 渲染配额（`1..32`）与软预算（`1..5000` 微秒） |

无论 `features` 如何关闭，`status`、`receipt`、`pending`、`recover`、`return`、`resolve`、`info`、`features`、`help`、过期处理与既有订单恢复始终保留。可使用 `/parcel info` 查看当前服务、存储与容量信息，队列繁忙时可用 `/tenon host info parcel` 查看耗时与积压情况。

## 异常中断后的恢复、退回与人工核对

管理员默认拥有只读权限组 `parcel.admin`（含他人查询、全服待处理查询、功能核对与服务信息）；涉及写入状态的三项高危权限 `parcel.recover`、`parcel.return.others`、`parcel.resolve.others` **默认均关闭**，需按需显式授予。遇到未确认的投递或领取时，**先保留原单，暂停同一物品的人工补发**：

1. 使用 `/parcel pending [页码]` 排查全服未决、过期和待退回订单，或用 `/parcel inspect <目标> [页码] [分组] [来源]`、`/parcel status <投递ID> [目标]`、`/parcel receipt <领取ID> [目标]` 确认投递状态、版本、原服与阶段（目标支持在线玩家名、单人选择器或离线 UUID）。
2. **`STAGED` / `RESERVED` 恢复**：载荷齐全的 `STAGED` 登记或尚未开始入包的 `RESERVED` 预留，可执行 `/parcel recover <投递ID>` 完成接收或安全释放；缺项的 `STAGED` 应由原投递方按相同请求重试，或按当前版本取消。
3. **`APPLYING` / `REVIEW` 人工结案**：暂停该玩家跨服操作，确认其全服离线且原服无在途写入；对照原服日志、玩家存档与物品实例记录核实本次**实际入包数**和**已生成掉落数**后，在原服执行 `/parcel resolve <目标> <投递ID> <领取ID> <入包数> <掉落数> confirm`（确认既未入包也未掉落时均填 `0`，让余量重新可领；无法确定时继续保留待核对）。重启与锁超时不会自动重发。
4. **申请退回未领余量**：已接收订单仅支持退回未领部分。先确认原投递方支持接管，生成并保存一个固定退回 UUID，再按 `status` 显示的版本执行 `/parcel return <目标> <投递ID> <退回ID> <版本> confirm`（`RETURNING` 期间冻结领取，原投递方持久接管并确认后变为 `RETURNED`；无接管方时余量会保持冻结）。已过期订单退出列表后仍可核对与申请退回。

完整指令与权限见 [指令与权限大全](/guide/commands#parcel)。
