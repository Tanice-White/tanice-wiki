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

Parcel 是全生态通用的**玩家暂存收件箱与防丢交付系统**。无论是 [Fortune](/plugins/fortune) 奖池与事件战利品、[CraftRite](/plugins/craftrite) 仪式产物与退款，还是 [Crucible](/plugins/crucible) 背包满时的溢出装备，都可以统一投递到 Parcel，让玩家随时单领、指定数量领或批领。

- 依赖 [Tenon](/plugins/tenon) 进行持久化；单服支持 SQLite，多服在 `plugins/Tenon/data.yml` 共用同一 MySQL 库与表前缀，并为每服配置唯一且稳定的 `server-id`。
- **满包默认保留余量**。新配置为 `overflow: retain`。已有配置若仍是 `drop`，放不下的物品会落在脚下，可能被捡走或烧毁。停服时在 `plugins/Parcel/config.yml` 中改为 `retain`，重启后生效。
- 原版 `/give` 与其他插件的背包直发照常运行，互不干扰。

## 玩家如何查看与分次领取

玩家默认拥有 `parcel.use` 权限。点到件通知里的「查看待领」，或通过[背包与导航入口](/player/start#inbox)重开收件箱。每页 6 单。未配置入口时可用 `/parcel`。

- **图形界面与文字双端**：装了配套 [Visor](/plugins/visor) 客户端 Mod 且服务端合并了模板时自动打开 2D 收件箱，每单明细页最多展示 4 项（预览图标仅展示不可拖走）；允许无模组登录的服务器使用文字列表回退。玩家可点击「领取首项」，未筛选的列表还可点击翻页和刷新。点击领取时会核对本人订单和显示时的版本。
- **分次领取与自由翻页**：领取总是从标记为「当前」的一项开始，取完自动推进下一项。玩家可选择「领 1 件」「领当前项」或输入不超过余量的自定义数量。领取期间仍可自由翻页、切换详情和查看其他订单，上一轮交付完成后即可发起下一次领取。
- **满包举例**。使用 `retain` 时，领取 9 件但只放得下 3 件，剩下 6 件仍在原单中。显式选择 `drop` 时，成功落地就视为已领取。
- **筛选与批量领取**：支持按来源插件（同源）和分组（同组）筛选，命令中用 `*` 表示不限；例如：
  - `/parcel open 1 * fortune`：查看 Fortune 暂存的奖品。
  - `/parcel list 1 INVENTORY_FULL crucible`：查看 Crucible 因背包满而暂存的装备（离线投递分组为 `PLAYER_OFFLINE`）。
  - `/parcel batch`：按页内顺序轮流尝试领取本页各单首项（最多尝试 64 次；期间新到的订单不加入，某项未取完时跳过该单保留余量）。

## 让玩家从导航打开收件箱

在 `plugins/Visor/config.yml` 的 `navigation.entries` 列表中追加一项，保留其他入口。`id` 只需在本菜单内唯一。

```yaml
- id: inbox
  label: 收件箱
  command: "/parcel open"
  permission: parcel.use
  help:
    - 错过通知后可从这里重新查看待领物品。
```

将 `navigation.target` 设为 `/visor menu`。需要背包侧栏直达时，在附件按钮写 `"on":{"left":"/parcel open"}`。重启后用普通玩家测试，关闭通知、重新登录，确认可以打开本人的订单。撤销权限后应无法打开或领取。

自绘列表可绑定 `data:parcel.inbox`。推荐绑定 `/parcel take {row.key} {row.revision}` 并核对玩家所见版本。聊天中可用 `/parcel claim <投递ID> [数量]`。不要用行号代替投递 ID。可为领取步骤开启[等待业务结果](/plugins/visor#receipts)。部分领取或结果不明时，先核对余量与背包，禁止自动重复派发。

## 启用 Visor 图形收件箱与自定义来源名称

服务端安装 [Visor](/plugins/visor) 后，将 Parcel 随包提供的双栏模板（`parcel_inbox.json`）和窄屏模板（`parcel_compact.json`）放入 `plugins/Visor/styles/variants/`，并在 `plugins/Visor/styles/manifest.json` 中合并 `parcel:inbox` 界面定义及预设映射（`"parcel:inbox": "main"`），再执行 `/visor reload` 即可生效。

- **双栏与窄屏切换**：默认使用双栏布局 `main`；若需要窄屏布局，将预设中的 `"parcel:inbox"` 改为 `"compact"` 后重载，或在 `SURFACE_MIX` 策略下由玩家通过 `/visorstyle` 自行切换。
- **自定义提示与中文来源名**：编辑 `plugins/Parcel/config.yml` 中的 `ui` 节点后重启服务器生效（命令筛选仍使用原始来源 ID）：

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

- `notify-confirmed`：本服确认新投递时，向在线玩家发送带「查看待领」快捷点击链接的聊天提醒；设为 `false` 可关闭提示。

## 接入生态中的三大上游插件

| 上游插件 | 开启方式与行为说明 |
| --- | --- |
| [Fortune](/plugins/fortune) | 在抽取入口或事件分配规则中设置 `delivery: parcel` 后 `/fortune reload` |
| [CraftRite](/plugins/craftrite) | 在 `plugins/CraftRite/config.yml` 顶层设置 `parcel-overflow: true` 后 `/crt reload`；玩家离线或背包满时自动转交退料与独立仪式产物（工坊成品仍留在成品槽内） |
| [Crucible](/plugins/crucible) | 同时安装 Parcel 与 Crucible 即可自动接管背包满溢出与离线投递，领取时完整保留单件实例 UUID、强化参数与属性 |

## 运行预算配置（`config.yml`）

`plugins/Parcel/config.yml` 负责控制每玩家容量上限与单 tick 调度开销，修改后**重启服务器**生效（多服环境下保持各服 `capacity-per-player` 一致）：

| 配置项 | 默认值 | 说明 |
| --- | ---: | --- |
| `capacity-per-player` | `256` | 每位玩家的活动待领订单上限（满箱后新投递会被拒绝） |
| `overflow` | `retain` | 领取时背包满的处理方式：`drop` 掉落在脚下、`retain` 将余量留在邮箱 |
| `max-drop-stacks` | `64` | 每次领取每项最多生成的掉落物堆数（范围 `1..256`，超额部分保留在邮箱） |
| `max-requests` | `128` | 新请求准入并发上限 |
| `callbacks-per-tick` / `budget-micros` | `16` / `750` | 每 tick 回调数上限与主线程软预算（微秒） |
| `admission-timeout-ticks` | `200` | 等待后台任务准入的最长 tick 数 |
| `ui.previews-per-tick` / `ui.preview-micros` | `8` / `350` | 图形收件箱图标预览的每 tick 渲染配额与软预算 |

队列繁忙时可用 `/tenon host info parcel` 查看耗时与积压情况。

## 异常中断后的人工核对

若领取过程中服务器异常宕机导致无法确认物品是否已落入玩家背包或掉落在世界，Parcel 会保留该笔待核对记录，避免盲目重发：

1. 使用 `parcel.admin`（默认 OP）执行 `/parcel inspect <收件人UUID> [页码]`，记录投递 ID 与本次领取令牌。
2. 确认玩家已离线且没有正在进行的领取，对照玩家背包存档、世界掉落、物品实例记录与日志核实此次**实际交付总数（入包加已掉落）**。
3. 在原领取服执行 `/parcel resolve <收件人UUID> <投递ID> <令牌> <实际交付数量> confirm` 完成结案（仅当确认既未入包也未掉落时填 `0`），之后再次查询核对余量。

完整指令与权限见 [指令与权限大全](/guide/commands#parcel)。
