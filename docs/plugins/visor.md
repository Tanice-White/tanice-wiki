---
title: Visor · 2D 界面与按键
prev:
  text: Tenon · 存档与条件
  link: /plugins/tenon
next:
  text: Parallax · 3D 特效与 Studio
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

## 在游戏内编辑按钮页 {#editor}

1. 用已连接 Visor 且拥有 `visor.manage` 的玩家执行 `/visor edit trip`。页面名以小写英文字母开头，允许小写字母、数字、短横线和下划线，最长 48 个字符。
2. 在画布拖动按钮。填写标题“帮助”，左键指令填 `/help`。点击手势标签可切换右键、Shift 左键和 Shift 右键。回车预览不会执行命令。
3. 点 **＋ 按钮** 新建“保管”，填 `/custody open`。如果要展示具体槽位，选择数据源 `custody.slots`，再选择本服存在的对象 KEY。点击字段名可切换可见选项，亦可手填。位置保存在页面内。
4. **存草稿** 仅保存个人编辑进度。确认后点 **检查并发布**，再用 `/visor open trip` 测试。其他管理员已经修改同一页时，先核对新版本，避免覆盖。`/visor back` 返回上个公开页面或导航。

游戏内编辑器用于最多 12 个标准按钮的简单页。草稿在 `plugins/Visor/editor-drafts/`，发布的模板在 `plugins/Visor/styles/editor/menu_trip.json`。复杂布局、多变体和容器请用 [Studio](/plugins/parallax-workbenches#business-pages)。玩家自己的 `/visorhud` 只调整个人 HUD。

<WikiShot name="visor-editor" caption="游戏内按钮编辑器。拖动按钮、选择数据源和对象，确认后发布。" />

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

以下为隔离 Paper 26.2 服务端与 Fabric 客户端的实机截图，使用 Tenon 演示快照与预填的编辑器草稿。`fixtures.json` 供演示和验证使用，复制样式不会给真实玩家发放物品或自动创建业务数据。请按本服实际开放的插件删减入口。

<WikiShot name="visor-journey" caption="旅途主页。五个入口通过玩家指令打开其他页面。" />

| 页面 | 服主需要核对的内容 |
| --- | --- |
| `talents` | `mastery.nodes` 的 `origin`、`north`、`south`、`finish` 与天赋定义一致。直接选择和撤销会改变角色状态。连线由模板的 `links` 指定，改前置关系后也要检查连线 |
| `accessories` | `custody.slots` 的 `demo:ring/0` 至 `demo:ring/3` 必须真实存在。装备是否生效另看槽组配置。角标为装饰，悬停查看内容，此页只支持按钮交换 |
| `inbox` | `parcel.inbox` 读取当前玩家的投递。领取按钮使用所见版本，右键查看原订单 |
| `draws` | `fortune.draws` 只列出可查看的奖池，预览不代表完成抽取 |
| `achievements` | `charter.achievements` 随玩家可见成就变化，详细菜单由 Charter 打开 |

<WikiShot name="visor-talents" caption="天赋页按节点 KEY 取值，节点位置由页面模板保存。" />
<WikiShot name="visor-accessories" caption="饰品页引用真实槽地址，按钮可交换主手或进入完整保管界面。" />
<WikiShot name="visor-inbox" caption="收件箱按投递 ID 定位，使用行的版本校验领取操作。" />
<WikiShot name="visor-draws" caption="抽取页按可见奖池生成预览入口。" />
<WikiShot name="visor-achievements" caption="成就页只展示当前玩家可见的记录。" />

## 码头街区示例页 {#dock}

用 `examples/command-pages-extra/styles/` 单独测试以下七页。这是另一套完整的样式包，先备份原目录，按[潮汐港](#journey)的方式安装。执行 `/visor reload` 后，用 `/visor open dock` 打开。实机截图中的示例内容仅用于演示。

<WikiShot name="visor-dock" caption="码头街区。每个入口绑定一个玩家命令。" />

### 对话与集市

可让 NPC 插件以玩家身份执行 `/visor open dialogue`，点采购材料进入集市。样例只展示台词和目录，不生成 NPC，也不扣钱。若要购买，按钮应调用商店插件的一条购买指令，让商店统一核价、扣费和交付。

<WikiShot name="visor-dialogue" caption="领航员对话。不同答复进入不同页面。" />
<WikiShot name="visor-market" caption="集市只展示示例物品和价格。" />

### 工坊与状态

工坊帮助入口执行 `/craftrite help`，需要相应权限。真正的材料和结果由[工位](/plugins/craftrite-stations)处理。查看生存指标时需开启 `vanilla-bindings-enabled` 并重启。技能和场景状态取决于 Impulse 与 Habitat 的实际配置，缺少数据时保留默认值。

<WikiShot name="visor-workshop" caption="工坊指引。材料投入与产出仍在真实工位中处理。" />
<WikiShot name="visor-status" caption="航行状态。核对本服的原版字段和场景数据。" />

### 表单与个人设置

登记处可试填输入框和下拉框。示例按钮只执行固定跳转，不保存表单，也不会把玩家输入拼入命令。设置页使用客户端动作打开按键、HUD 与样式偏好，玩家只能修改自己的界面。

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

## 常用模板绑定与 20 种控件

不管是配置式 `hud.yml` 还是 Studio 导出的样式 JSON，都支持实时绑定以下数据字段与 20 种界面控件：

| 绑定字段 | 用途 |
| --- | --- |
| `bindText` / `textTemplate` | 动态文本与多键模板拼接 |
| `bindValue` | 血条/蓝条 `BAR`、`PROGRESS_RING`、图标计量条进度 |
| `bindVisible` / `visibleWhen` | 按条件控制元素显隐 |
| `bindSprite` / `bindTooltip` | 动态切换图标贴图与悬浮提示 |
| `bindFill` / `bindBorder` / `bindBackground` / `bindTint` / `bindTextColor` | 运行时动态变色 |
| `bindBadgeCount` / `bindSelectedIndex` | 技能充能角标、页签与下拉选中项 |
| `bindTargetRef` | 指定 `ENTITY_PREVIEW` 与 `PLAYER_HEAD` 的展示目标 |
| `repeater` | 动态列表渲染（队友栏、任务追踪、Boss 血条栈，项内使用 `item:<字段>` 与 `item:index`） |

| 控件分类 | 可用控件类型 |
| --- | --- |
| 容器与滚动（2） | `PANEL`、`SCROLL_BOX` |
| 血条与展示（11） | `IMAGE`、`TEXT`、`BAR`、`ICON_METER`、`BADGE_STRIP`、`RETICLE_GAUGE`、`PROGRESS_RING`、`SLOT_VIEW`、`ENTITY_PREVIEW`、`PLAYER_HEAD`、`COMPASS` |
| 交互与槽位（7） | `BUTTON`、`TOGGLE`、`SLIDER`、`TEXT_INPUT`、`ITEM_SLOT`、`TAB_BAR`、`DROPDOWN` |

排查玩家连接状态、样式策略或实时绑定值的指令见 [指令与权限大全](/guide/commands#visor)。

## 交互短测 {#timing}

本机回环 Paper 隔离服上，24 个协议客户端在同一刻发起一组操作，每组完成后再开始下一组。下表 P95 以毫秒计，从整批开始提交计到各项服务端回执。两版使用 Tenon SQLite 和保护版插件，各完成 120 项操作，存入的 168 件物品全部取回。

| 操作 | Paper 26.1.2 | Paper 26.2 |
|---|---:|---:|
| 选择天赋 | 22.82 | 22.43 |
| 主手存入 | 1143.80 | 1391.19 |
| 空手取回 | 850.26 | 858.09 |
| 撤销天赋 | 50.22 | 49.82 |

24 人集中存入会出现超过一秒的等待。涉及物品的后续操作应等业务回执。另在 64 会话模拟传输测试中，附件持续更新的单轮服务端处理 P95 为 0.665 毫秒，附件隐藏时没有发送字段更新包。这两项分别测量业务等待和界面处理开销，不含网络往返或客户端帧率，不能据此推算单服人数上限。
