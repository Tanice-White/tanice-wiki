---
title: Visor · 2D 界面与按键
prev:
  text: Tenon · 存档与条件
  link: /plugins/tenon
next:
  text: Parallax · 播放与运行控制
  link: /plugins/parallax
---

# Visor · 2D 界面与按键

[服主接入示例](/guide/workflow#setup) · [无指令玩家指南](/player/start#start)

Visor 负责客户端 2D HUD、自定义交互界面、**工坊与容器 2D 皮肤**、额外技能快捷键（`R` / `V` / `G` 等）以及镜头震动、FOV 修正与 2D 屏幕遮罩。客户端贴图资产由资源包提供，玩家样式偏好通过 [Tenon](/plugins/tenon) 自动保存与跨服同步。

<WikiShot name="swords" caption="实机 HUD。头像、生命、魔力和护甲集中在左上角，罗盘单独置顶，中央留给战斗画面。" />

::: tip 原版玩家兼容与客户端版本匹配
服务端插件与客户端模组需使用匹配版本。允许原版玩家连接时，可以用 `/visor menu` 打开原版导航。独立 2D 窗口需要完成客户端握手，各业务插件决定是否提供原版菜单或文本回退。
:::

## 客户端准入与全局开关（`config.yml`）

`plugins/Visor/config.yml` 控制是否强制要求客户端 Mod 及默认挂载面板：

```yaml
enforce-client: false
handshake-grace-ticks: 60
inventory-intercept-enabled: false
vanilla-bindings-enabled: false
auto-mount-hud: []
install-example-styles: false
debug-whitelist: []
```

- `enforce-client`：设为 `false` 时允许原版玩家进服；纯 Mod 整合包服可设为 `true` 强制核验客户端。
- `auto-mount-hud`：玩家进服连接成功后自动挂载的 HUD 面板 ID 列表。
- `install-example-styles`：默认 `false`，不自动覆盖你的 `styles/` 目录。

## 先做一个能用的入口 {#commands}

以成长和保管为例，在 `plugins/Visor/config.yml` 合并以下配置。已有 `navigation` 时修改对应字段，不要再建一个同名段。按实际插件删减入口。普通按钮可执行玩家自己有权使用的第三方命令，无需为插件注册页面。

```yaml
navigation:
  key: key.keyboard.k
  item: BOOK
  target: "/visor menu"
  entries:
    - id: growth
      label: 成长
      command: "/mastery open"
      help: ["查看等级和已选节点"]
    - id: storage
      label: 保管
      permission: custody.use
      command: "/custody open"
      help: ["空手取回，持物交换"]
    - id: guide
      label: 帮助
      command: "/visor guide"
```

重启测试服后，用普通玩家先执行 `/custody open`，关窗，再用主手普通书右击空气。已连接模组的玩家也可按 K。若直接命令可用而入口不显示，检查入口的 `permission` 和玩家是否仍持有光标物品。菜单最多 54 项，`id` 在本菜单中唯一。`target` 和每个 `command` 都可填一条玩家指令或 1 至 16 条字符串组成的列表。只想用按键直达时，可把 `target` 换成 `/custody open`。

如果想把入口或饰品位直接挂在原版 `E` 背包旁边，可在 `navigation` 下增加 `attachment: "attach:accessories"`（需配合对应的 `SCREEN_ATTACHMENT` 样式并保持 `inventory-intercept-enabled: false`）。侧栏仅在背包打开时刷新，隐藏期间不轮询；若希望点击饰品位时立刻预览主手与槽位互换效果，可参照 Visor Paper 源码中的 `examples/inventory-attachment/` 为固定槽按钮启用 `handExchange`（客户端先做即时显示预览，最终归属与属性生效仍由服务端校验确认）。

## 制作与验证页面

使用 [Studio 界面工作台](/plugins/parallax-workbenches#business-pages) 排版并导出样式，或直接改[示例模板](#journey)。先备份测试服样式，再合并模板与页面清单。管理员执行 `/visor reload`，用普通玩家执行 `/visor open journey` 验证按钮，多层子页之间可通过 `/visor back` 返回上一页。玩家可通过 `/visorhud` 调整个人 HUD，策略允许时可通过 `/visorstyle` 切换主题。

## 给按钮绑定对象和指令 {#receipts}

以下是交互页里的一个按钮节点。将 `demo:reserve/0` 换成服务器实际槽地址。只想打开保管菜单时，直接用右键示例中的命令，无需数据源。

```json
{
  "id": "reserve", "type": "BUTTON", "width": 92, "height": 20,
  "data": {"source": "custody.slots", "key": "demo:reserve/0"},
  "on": {
    "left": [
      {"command": "/custody exchange {row.key} {row.revision}", "wait": "result"},
      "/custody list 1"
    ],
    "right": "/custody open"
  }
}
```

- `on` 支持 `left`、`right`、`shiftLeft`、`shiftRight`。同一个按钮不要同时设置 `eventId`、`actionId` 或 `clientAction`。命令按玩家身份执行，不会自动提权。
- 单项填 `data.source` 和 `data.key`，按钮默认取名称和描述。批量展示时，把 `repeater.binding` 设为 `data:custody.slots`，行模板内可填 `bindText: "item:name"`。可用命令参数为 `{row.key}` 和提供方实际发布的 `{row.revision}`。不要用显示行号、名称或任意聊天文本拼命令。
- 普通列表按派发顺序执行，不等待异步结算。上例第一步设置 `"wait":"result"`，只有明确提交成功且原页面仍有效，才继续查看列表。普通第三方命令没有业务回执时，等待步骤在派发后停止。
- 失败、部分完成和结果未知都会停止等待链。等待约 10 秒仍无结果时先核对原记录，不能据此推断失败。页面关闭后不要靠剩余步骤发奖。列表不提供事务回滚，购买、扣费和发货要由对应业务插件统一处理。

## 潮汐港示例页 {#journey}

在独立测试服上，将 Visor Paper 源码中 `examples/command-pages/styles/` 下的 `manifest.json` 和 `pages/` 一起放入 `plugins/Visor/styles/`。已有样式时先备份并合并清单，不要覆盖现有页面。同名的 `screen:achievements` 请与已有成就页分开测试。用 `/visor reload` 重新载入，连接同版客户端后执行 `/visor open journey`。

以下为隔离 Paper 26.2 服务端与 Fabric 客户端的实机截图，使用 Tenon 演示快照。`fixtures.json` 供演示和验证使用，复制样式不会给真实玩家发放物品或自动创建业务数据。请按本服实际开放的插件删减入口。

<WikiShot name="visor-journey" caption="旅途主页。五个入口通过玩家指令打开其他页面。" />

| 页面 | 服主需要核对的内容 |
| --- | --- |
| `talents` | `mastery.nodes` 示例有 origin、north、south、frost、finish、light、abyss 七个节点。左键学习，右键撤销。Visor 保存坐标，`linkFields` 读取关系字段绘制连线。 |
| `accessories` | 绑定 `custody.slots` 的 `demo:ring/0` 至 `demo:ring/3`。手持物品点击存入，空手点击取回。悬停对比物品和可用条件。 |
| `inbox` | `parcel.inbox` 读取当前玩家的投递。领取按钮使用所见版本，右键查看原订单 |
| `draws` | `fortune.draws` 只列出可查看的奖池，预览不代表完成抽取 |
| `achievements` | `charter.achievements` 随玩家可见成就变化，详细菜单由 Charter 打开 |

<WikiShot name="visor-talents" caption="天赋页按节点 KEY 取值，节点位置由页面模板保存。" />
<WikiShot name="visor-accessories" caption="饰品页引用真实槽地址，按钮可交换主手或进入完整保管界面。" />
<WikiShot name="visor-inbox" caption="收件箱按投递 ID 定位，使用行的版本校验领取操作。" />
<WikiShot name="visor-draws" caption="抽取页按可见奖池生成预览入口。" />
<WikiShot name="visor-achievements" caption="成就页只展示当前玩家可见的记录。" />

### 从目录制作另一页

1. 从 [Tenon](/plugins/tenon) 导出公开目录，导入 Studio。选中页面，拖入对应的来源和 KEY。面板决定位置和大小，业务数据提供名称、图标、描述和当前状态。
2. 以戒指为例，将 `custody.slots` 的 `demo:ring/0` 放在画布上，左键动作绑定 `/custody exchange {row.key} {row.revision}`，等待结果。另一枚只需换 KEY。节点图可指定关系字段，用行状态选择样式。
3. 用玩家身份直接执行指令验证权限，再测试界面。普通指令只能保证已派发。要依据购买成功、背包已满等结果继续下一步，业务插件需提供明确回执。动态内容还需可按玩家读取的数据源。由服务端复核资格、数量和所见版本，结果未知时不要自动重试。

<WikiShot name="visor-studio-tenon-graph" caption="Studio 导入测试服的公开目录后，按七个天赋 KEY 建立关系图。状态配色为编辑预演。" />

## 码头街区示例页 {#dock}

用 `examples/command-pages-extra/styles/` 单独测试以下七页。这是另一套完整的样式包，先备份原目录，按[潮汐港](#journey)的方式安装。执行 `/visor reload` 后，用 `/visor open dock` 打开。实机截图中的示例内容仅用于演示。

<WikiShot name="visor-dock" caption="码头街区。每个入口绑定一个玩家命令。" />

### 对话与集市

可让 NPC 插件以玩家身份执行 `/visor open dialogue`，点采购材料进入集市。需要实际购买、登记时，按 `examples/harbor-plugin/README.md` 在测试服安装 HarborExample。生存玩家携带一颗普通绿宝石，购买四个面包，再次购买应提示余额不足。扣款、验货和发放由单条买入指令处理。

<WikiShot name="visor-dialogue" caption="领航员对话。不同答复进入不同页面。" />
<WikiShot name="visor-market" caption="集市按钮调用示例商店的购买指令。" />

### 工坊与状态

工坊帮助入口执行 `/craftrite help`，需要相应权限。真正的材料和结果由[工位](/plugins/craftrite-stations)处理。查看生存指标时需开启 `vanilla-bindings-enabled` 并重启。技能和场景状态取决于 Impulse 与 Habitat 的实际配置，缺少数据时保留默认值。

<WikiShot name="visor-workshop" caption="工坊指引。材料投入与产出仍在真实工位中处理。" />
<WikiShot name="visor-status" caption="航行状态。核对本服的原版字段和场景数据。" />

### 表单与个人设置

在登记处输入 `Sailor_1`，选择东岸灯塔并提交。执行 `/harbor status` 核对。昵称限 1 到 16 个英文字母、数字或下划线，目的地必须为下拉项的有效 ID。设置页可以打开按键、HUD 和样式偏好。

<WikiShot name="visor-forms" caption="登记处演示输入控件与页面跳转。" />
<WikiShot name="visor-settings" caption="个人设置。玩家可从这里进入客户端工具。" />

## 快速启用配置式侧栏（`hud.yml`）

不需要画样式包，只需在 `plugins/Visor/hud.yml` 中启用 `panels.sidebar` 并执行 `/visor reload`，玩家屏幕右侧就会立刻出现自定义面板：

```yaml
panels:
  sidebar:
    enabled: true
    title: '旅途信息'
    lines:
      - '欢迎来到服务器'
      - '坐标  {visor:coords}'
      - 'DPS  {impulse.dps}'
      - '在线  %server_online%'
```

| 占位符示例 | 生效前提 |
| --- | --- |
| `{visor:coords}` 等原版信息 | 在 `config.yml` 开启 `vanilla-bindings-enabled` 并重启 |
| `{impulse.dps}` / `{impulse.damage}` / `{impulse.healing}` | 安装 [Impulse](/plugins/impulse#在-visor-显示个人实时战斗统计) |
| `%server_online%` 等第三方变量 | 安装 PlaceholderAPI 及对应扩展 |

如果面板文字能显示但数字为空，可执行 `/visor binding inspect <玩家名> <绑定键>` 排查提供方与当前订阅界面。

## 用 Parallax Studio 制作 2D 皮肤、工坊与收件箱

推荐直接在桌面软件 [Parallax Studio 的 Visor 2D 工作台](/plugins/parallax-workbenches#visor-2d-界面工作台) 拖拽布局、开启同级 HUD 叠影防遮挡、用实时模拟数据面板预览并一键合包导出：把导出的样式 JSON 放进服务端 `plugins/Visor/styles/`，把贴图放进客户端资源包，再执行 `/visor reload` 即可在线同步给玩家。

`styles/manifest.json` 决定玩家能否自行切换主题：
- `LOCKED`：全服统一使用默认主题，玩家不可切换。
- `PRESET_ONLY`：玩家可在预设主题（如 `astral`、`shadow_pixel`、`arcane_scroll`）间自由切换。
- `SURFACE_MIX`：允许玩家按界面逐个混搭主题（例如单独把 [Parcel 收件箱](/plugins/parcel) 切为窄屏布局）。

### 容器皮肤与超大滚动网格交互

- **普通容器与收件箱**：如 [CraftRite 54 格工坊](/plugins/craftrite-stations) 与 [Parcel 收件箱](/plugins/parcel)，装了 Mod 的玩家显示 2D 皮肤，没装 Mod 自动回退原版箱子或文字。
- **超大滚动容器与流畅翻页**：面对上百格乃至上万格的虚拟工坊，滚轮与滚动条可顺滑浏览任意区域，背包、成品槽与操作按钮始终固定；支持横向滚动（`Shift + 滚轮`）、拖分至边缘自动滚动、Shift 单击/双击同类快移、拖分跳过只取槽、双击收集；手持物品点击界面外左键丢整组、右键丢单个，面板内留白不会误丢；独立界面在原位翻页或切换内容时自动保持鼠标光标位置，不会跳回屏幕中央。
- **动态按键标签（`{key}`）**：在样式文本节点中把文案写成 `{key}` 并绑定对应的 `actionId`，客户端会自动显示玩家当前实际绑定的简短键名（如 `LMB`、`Ctrl+RMB`、`Shift+K` 或 `Unbound`）并自动缩放适配宽度，玩家改键后界面按键提示立即同步更新。
- **客户端自由排版与快捷键**：玩家在游戏内输入 `/visorhud` 可拖拽移动面板、滚轮缩放（按住 `Shift` 临时关闭吸附），右键面板可单独重置位置或缩放；按 `Esc` 打开设置菜单可自定义技能按键与震屏倍率；支持键盘焦点的界面可用 `Tab` / `Shift+Tab`、方向键和 `Enter`/空格操作。

::: tip 群组多服同步玩家皮肤偏好
多服共享玩家主题偏好时，确保各子服在 `plugins/Tenon/data.yml` 使用唯一的 `server-id` 并共用同一个 MySQL 数据库与表前缀，各服分别部署一致的 `styles/` 样式包；需要玩家切换主题后立即跨服刷新时，将 `sync.type` 设为 `redis` 并连接同一 Redis。
:::

## 常用模板绑定与 21 种控件

不管是配置式 `hud.yml` 还是 Studio 导出的样式 JSON，都支持实时绑定以下数据字段与 21 种界面控件：

| 绑定字段 | 用途 |
| --- | --- |
| `data` / `states` | 绑定单个目录对象（`PANEL` 绑定后其子节点自动继承），按行状态切换配色与外观 |
| `linkFields` / `links` | 在关系图或天赋画布上按行关系字段或目标 ID 自动绘制节点连线 |
| `bindText` / `textTemplate` / `tooltipTemplate` | 动态文本、多键模板拼接与自定义多行悬停提示 |
| `bindValue` | 血条/蓝条 `BAR`、`PROGRESS_RING`、图标计量条进度 |
| `bindVisible` / `visibleWhen` | 按条件控制元素显隐 |
| `bindSprite` / `bindTooltip` | 动态切换图标贴图与悬浮提示 |
| `bindFill` / `bindBorder` / `bindBackground` / `bindTint` / `bindTextColor` | 运行时动态变色 |
| `bindBadgeCount` / `bindSelectedIndex` | 技能充能角标、页签与下拉选中项 |
| `bindTargetRef` | 指定 `ENTITY_PREVIEW` 与 `PLAYER_HEAD` 的展示目标 |
| `repeater` | 动态列表渲染（队友栏、任务追踪、Boss 血条栈，项内使用 `item:<字段>` 与 `item:index`） |

| 控件分类 | 可用控件类型 |
| --- | --- |
| 容器与视口（3） | `PANEL`、`SCROLL_BOX`、`VIEWPORT`（支持平移与滚轮缩放的关系图/天赋画布） |
| 血条与展示（11） | `IMAGE`、`TEXT`、`BAR`、`ICON_METER`、`BADGE_STRIP`、`RETICLE_GAUGE`、`PROGRESS_RING`、`SLOT_VIEW`、`ENTITY_PREVIEW`、`PLAYER_HEAD`、`COMPASS` |
| 交互与槽位（7） | `BUTTON`、`TOGGLE`、`SLIDER`、`TEXT_INPUT`、`ITEM_SLOT`、`TAB_BAR`、`DROPDOWN` |

排查玩家连接状态、样式策略或实时绑定值的指令见 [指令与权限大全](/guide/commands#visor)。

## 交互计时 {#timing}

用同一枚带独立实例与属性加成的戒指做存取对照，区分单笔命令回执、同刻整批完成时间、整服每刻耗时和客户端重绘。详细存档差异见 [Custody](/plugins/custody)，服务端回执不含网络和客户端绘制时间。

下面是在本机隔离服中的实测对照结果：24 名模拟玩家，每人装备一枚增加 7 点攻击的独立戒指；单服同存档突发阶段连续 40 轮，持续阶段每人每 3 刻最多提交一次，共 160 轮。所有数值为毫秒，存入与取回分别统计。

| Paper | 突发单笔回执 P95 | 突发整轮完成 P95 | 持续单笔回执 P95 | 整服每刻 P95，突发 / 持续 |
|---|---|---|---|---|
| 26.1.2 | 1.60 / 1.10 | 35.63 / 20.01 | 0.76 / 0.59 | 72.67 / 26.35 |
| 26.2 | 1.19 / 0.92 | 24.92 / 18.85 | 0.76 / 0.58 | 59.06 / 24.07 |

单服同存档由原版保存背包和槽位。24 人同时高频换装时，整服仍有超过 50 毫秒的刻。另一组 26.2 独立仓库使用本机 SQLite，24 人突发 10 轮，存入和取回单笔回执 P95 为 151.29 和 104.39 毫秒。独立仓库等待两次持久化及主线程核对。实际服务器还会受到磁盘、客户端帧率、网络及其他插件负载影响。
