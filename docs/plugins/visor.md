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

Visor 负责客户端 2D HUD、自定义交互界面、**工坊与容器 2D 皮肤**、额外技能快捷键（`R` / `V` / `G` 等）以及镜头震动、FOV 修正与 2D 屏幕遮罩。客户端贴图资产由资源包提供，玩家样式偏好通过 [Tenon](/plugins/tenon) 自动保存与跨服同步。

<WikiShot name="swords" caption="实机 HUD。头像、生命、魔力和护甲集中在左上角，罗盘单独置顶，中央留给战斗画面。" />

::: tip 原版玩家兼容与客户端版本匹配
服务端插件与客户端模组需使用匹配版本。允许原版玩家连接时，可以用 `/visor menu` 打开原版导航。独立 2D 窗口需要完成客户端握手，各业务插件决定是否提供原版菜单或文本回退。
:::

## 客户端准入与全局开关（`config.yml`）

首次启动后，服务端会自动创建 `plugins/Visor/`、`plugins/Visor/styles/` 目录以及带中文注释的 `plugins/Visor/config.yml`，**不会自动生成 `hud.yml`、`styles/manifest.json`、导航入口或示例样式包**。已有手写 `config.yml` 保持原样；保留首行 `# Tenon runtime` 标记的简单 2 空格配置在模板升级时仅补缺项；一旦加入了 `navigation.entries` 等列表结构，升级时不再自动修改文件，后续新键按需手动补入。

`plugins/Visor/config.yml` 修改后需重启服务器生效（`/visor reload` 仅重载 `hud.yml` 与 `styles/manifest.json`），YAML 语法错误或字段类型、范围不合法会阻止插件启用：

```yaml
enforce-client: false
handshake-grace-ticks: 60
debug-whitelist: []
inventory-intercept-enabled: false
vanilla-bindings-enabled: false
auto-mount-hud: []
rate-limits:
  handshake: { capacity: 10, refill-per-second: 5 }
  frame-default: { capacity: 120, refill-per-second: 80 }
  clock-ping: { capacity: 10, refill-per-second: 5 }
  action-state: { capacity: 60, refill-per-second: 40 }
  scroll-intent: { capacity: 40, refill-per-second: 30 }
  ui-event: { capacity: 40, refill-per-second: 30 }
  style-select: { capacity: 20, refill-per-second: 10 }
  slot-intent: { capacity: 40, refill-per-second: 30 }
```

- `enforce-client`：设为 `false` 时允许原版玩家进服；纯 Mod 整合包服可设为 `true` 强制核验客户端。
- `handshake-grace-ticks`：客户端握手宽限时间（默认 `60` tick，最小 `1`）。
- `debug-whitelist`：免受 `enforce-client` 强制校验拦截的玩家 UUID 或玩家名列表（默认空列表）。
- `inventory-intercept-enabled`：默认 `false`，是否接管原版背包界面。
- `vanilla-bindings-enabled`：默认 `false`，开启后向 HUD 与界面提供原版坐标等内置绑定。
- `auto-mount-hud`：玩家进服连接成功后自动挂载的 HUD 面板 ID 列表（默认空列表）。
- `rate-limits`：8 个客户端请求通道的令牌桶限流（均已预填默认值），每项须满足 `capacity >= 1`、`refill-per-second >= 0.1`，超出范围会在启动校验阶段拦截。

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

重启服务端后，用普通玩家先执行 `/custody open`，关窗，再用主手普通书右击空气；已连接模组的玩家也可按 `K`。若直接命令可用而入口不显示，检查入口的 `permission` 和玩家是否仍持有光标物品。菜单最多 54 项，`id` 在本菜单中唯一（仅允许小写字母、数字与 `_.:/-`，最多 116 个字符，不能使用保留名 `visor:back`）。`target` 和每个 `command` 都可填一条玩家指令或 1 至 16 条字符串组成的列表；只想用按键直达时，可把 `target` 换成 `/custody open`。

- **直接用图形页面作为导航菜单**：在 `navigation` 下设置 `menu-screen: "screen:home"` 并重启后，已连接模组的玩家执行 `/visor menu` 会直接打开该自定义 2D 页面，未连接模组的玩家仍自动使用原版导航菜单。使用 `/visor guide` 帮助页中的返回按钮时，玩家需同时具备 `visor.back.self` 与 `visor.menu.self` 权限。
- **在样式按钮中复用导航入口**：页面内的静态按钮可直接写 `"entry": "storage"`（对应 `navigation.entries` 中的入口 ID），Visor 会自动按 `visor:entry/<入口ID>` 控制显隐并在左击时执行 `/visor entry <入口ID>` 并复核权限。设置 `entry` 的按钮不可同时配置 `data`、`visible`、`visibleWhen`、`bindVisible`、`on`、`eventId`、`actionId` 或 `clientAction`。
- **在原版背包旁挂载侧栏**：可在 `navigation` 下增加 `attachment: "attach:accessories"`（需配合对应的 `SCREEN_ATTACHMENT` 样式并保持 `inventory-intercept-enabled: false`）。侧栏仅在背包打开时订阅所需数据，隐藏期间自动释放订阅；若希望点击饰品位时立刻预览主手与槽位互换效果，可在固定槽按钮中启用 `handExchange`（客户端先做即时显示预览，最终归属与属性生效仍由服务端校验确认）。

## 制作与验证页面

使用 [Studio 界面工作台](/plugins/parallax-workbenches#business-pages) 排版并导出样式，放入 `plugins/Visor/styles/` 并合并 `styles/manifest.json`。管理员执行 `/visor reload` 会一并校验并重载 `styles/` 与 `hud.yml`（校验失败时保留当前生效配置）。

- 用普通玩家执行 `/visor open <页面名>` 验证公共页面（公共页须为 `screen:` 开头的独立界面，不能绑定真实槽位、替换背包或依赖业务事件回调），多层子页之间可通过 `/visor back` 返回上一页。打开图形菜单、切页与返回均等待客户端确认布局安装；5 秒内未收到确认会提示结果未知，可用 `/visor screen list` 核对当前界面修订与安装状态。
- **小屏自动切紧凑布局**：在独立页面或容器皮肤的变体中配置 `"compactVariant": "<紧凑变体ID>"`（须位于同一界面、槽位地址集合一致且不可成环）。当客户端可用逻辑宽高小于根节点声明尺寸且玩家有权使用两套变体时，服务端会自动切换为紧凑版（切换会结束当前选择会话；背包附加栏不参与自动切换）。
- 玩家可通过 `/visorhud` 调整个人 HUD、`/visorkeys` 修改服务器快捷键，策略允许时可通过 `/visorstyle` 切换主题。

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
- **表单输入参数校验**：表单提交按钮可在命令中使用 `{input.<控件ID>:int}`（正整数 `1` 至 `2147483647`，不接受前导零）、`{input.<控件ID>:player}`（`1` 至 `16` 位字母、数字与下划线）或 `{input.<控件ID>:choice}`（当前可见 `DROPDOWN` 中已启用的选项 ID）。每个占位符须独占一个参数位，玩家输入不能改变命令名称。
- **动态列表分页与实时刷新**：`data` 与 `repeater` 默认读取快照，按需在对应对象内设 `"live": true` 即可在窗口可见期间实时刷新。单份快照最多 512 行（同时受界面树 1,024 节点上限约束）。列表可配置 `pageSize`（`1` 至 `512`，不得大于 `maxItems`；省略 `maxItems` 时沿用 `pageSize`，两者均省略时默认上限 `32`；同一页面内同一数据源不可混用分页与非分页列表，也不可与固定 `data` 对象混用）。小集合由服务端自动分页，大集合由业务插件提供分页数据源；玩家可通过 `/visor page <来源> <prev|next|current|页码>` 或页面外翻页按钮切换页码，模板可绑定 `page:<来源>.current`、`hasPrevious`、`hasNext`、`loading`、`empty` 与 `error` 显示分页状态。
- **窗口内选择与确认会话**：当业务插件在独立界面中开启选择会话时，玩家可跨页勾选与取消（`/visor choice select|deselect|clear`）、遵守分组名额与互斥约束，通过 `/visor choice preview` 预览并生成请求 UUID，确认无误后执行 `/visor choice confirm <请求UUID>` 提交，或使用 `back` / `cancel` 返回修改或取消；仅在业务插件允许且上一笔已成功时才可通过 `/visor choice undo <请求UUID>` 撤回。等待确认超过 10 秒记为结果未知，须先核对记录，切勿重复提交。

## 常见业务页面配置模式 {#journey}

按业务数据源在 Studio 中排版并绑定玩家指令后，可搭建各类纯配置驱动的 2D 页面：

| 页面场景 | 绑定数据源与常见写法 |
| --- | --- |
| 入口导航页 | 普通按钮绑定 `/visor open <页面>` 或各插件入口指令，按权限控制显隐 |
| 天赋树页 | 绑定 `mastery.nodes` 各节点 KEY，左键 `/mastery choose {row.key}`、右键 `/mastery revoke {row.key}`；布局坐标留在模板，`linkFields` 绘制前置连线 |
| 饰品保管页 | 绑定 `custody.slots` 具体槽地址（如 `demo:ring/0`），左键 `/custody exchange {row.key} {row.revision}`，悬停展示物品与解锁条件 |
| 收件箱页 | 绑定 `parcel.inbox` 列表，领取按钮传入 `{row.key}` 与 `{row.revision}` 核对所见版本 |
| 奖池与成就页 | 绑定 `fortune.draws` 或 `charter.achievements`，列表按当前玩家可见项自动过滤 |
| 对话、表单与集市 | 使用 `BUTTON`、`TEXT_INPUT`、`DROPDOWN`、`TOGGLE` 拼接玩家指令，由对应业务插件执行扣款、校验与发放 |

### 从零制作页面的标准步骤

1. 在服务器执行 `/tenon catalog export` 导出公开数据目录，再导入 [Studio 界面工作台](/plugins/parallax-workbenches#business-pages)。在画布中拖入对应的来源和 KEY：界面模板控制坐标、尺寸、连线与配色，业务数据实时提供名称、图标、描述与状态。
2. 为交互按钮绑定玩家指令（例如戒指位左键绑定 `/custody exchange {row.key} {row.revision}` 并开启 `"wait": "result"`）。先用普通玩家账号在聊天框直跑指令确认权限与结果，再在界面中联调。
3. 导出样式 JSON 到 `plugins/Visor/styles/`、贴图合入客户端资源包，执行 `/visor reload` 生效。

<WikiShot name="visor-studio-tenon-graph" caption="Studio 导入服务器公开目录后，按天赋 KEY 建立关系图与状态配色。" />
<WikiShot name="visor-talents" caption="天赋页效果：按节点 KEY 读取实时状态与连线。" />
<WikiShot name="visor-accessories" caption="饰品页效果：绑定真实槽位地址并支持悬停对比。" />
<WikiShot name="visor-inbox" caption="收件箱效果：按投递 ID 与版本校验领取操作。" />
<WikiShot name="visor-forms" caption="表单与设置页效果：组合输入控件、下拉项与页面跳转。" />

## 快速启用配置式侧栏（`hud.yml`）

不需要画样式包，只需新建或在 `plugins/Visor/hud.yml` 中启用 `panels.sidebar` 并执行 `/visor reload`，玩家屏幕右侧就会立刻出现自定义面板（最多同时启用 16 个面板，每个面板含标题最多 32 行）：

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

`styles/manifest.json` 通过 `defaultPolicy`（默认 `SURFACE_MIX`）决定启动时的主题切换策略，运行期可用 `/visor style policy` 调整：
- `LOCKED`：全服统一使用默认主题，玩家不可切换。
- `PRESET_ONLY`：玩家可在预设主题（如 `astral`、`shadow_pixel`、`arcane_scroll`）间自由切换。
- `SURFACE_MIX`：允许玩家按界面逐个混搭主题（例如单独把 [Parcel 收件箱](/plugins/parcel) 切为窄屏布局）。注意切换整套预设会清除玩家已有的单界面覆写。

### 容器皮肤、焦点导航与超大滚动网格交互

- **普通容器与声明式槽位过滤**：如 [CraftRite 54 格工坊](/plugins/craftrite-stations) 与 [Parcel 收件箱](/plugins/parcel)，装了 Mod 的玩家显示 2D 皮肤，没装 Mod 自动回退原版箱子或文字；若客户端收到的容器皮肤与当前屏幕不适配或更新不完整，会自动安全退回原版箱子界面（独立窗口则直接关闭）以防误操作。原版箱子换皮由原版菜单管理物品与光标，支持业务插件声明快移顺序、只取槽、服务端操作图标、双击收集范围与槽位物品放置过滤（按物品 ID、命名空间通配符或标签），实际权限与物品合法性仍由服务端复核。
- **超大滚动容器与流畅翻页**：面对上百格乃至上万格的虚拟工坊，滚轮与滚动条可顺滑浏览任意区域，背包、成品槽与操作按钮始终固定；支持横向滚动（`Shift + 滚轮`）、拖分至边缘自动滚动、Shift 单击/双击同类快移、拖分跳过只取槽、双击收集；使用真实光标的独立界面在界面外左键丢整组、右键丢单个，面板内留白不会误丢；独立界面在原位翻页或切换内容时自动保持鼠标光标位置，不会跳回屏幕中央。
- **动态按键标签（`{key}`）**：在样式文本节点中把文案写成 `{key}` 并绑定对应的 `actionId`，客户端会自动显示玩家当前实际绑定的简短键名（如 `LMB`、`Ctrl+RMB`、`Shift+K` 或 `Unbound`）并自动缩放适配宽度，玩家改键后界面按键提示立即同步更新。
- **键盘焦点导航与客户端设置**：
  - 背包旁空间不足时入口会折叠为 `...` 按钮（悬停查看、滚轮切换）。收起配方书并放下光标物品后，可按 `F6` / `Shift + F6` 切入附件焦点，再用方向键、`Tab` / `Shift + Tab` 选定入口、`Enter` 或空格打开、`Esc` 退出焦点。
  - 独立界面支持 `Tab` / `Shift + Tab`、方向键和 `Enter` / 空格操作；编辑文字或展开下拉框时按 `Esc` 先退出编辑或收起选项。关闭窗口、窗口失去焦点、更换键位或重新连接后，仍按住的动作键需先松开再按。
  - 玩家在游戏内可通过 `Esc → Visor` 或 `/visorhud`（拖拽与滚轮缩放面板，按住 `Shift` 临时关闭吸附，右键单独重置）、`/visorkeys`（自定义快捷键）与 `/visorstyle`（切换主题）调整设置；本地设置仅在玩家实际改动后写入 `config/visor-client.json`，首次启动不生成文件（若该文件损坏或非普通文件，客户端会将其标记为只读并保留原文件不覆盖；未曾改动过设置时首次提示可能会再次出现）。

::: tip 样式偏好存储与群组多服同步
玩家主题偏好统一由 [Tenon](/plugins/tenon) 数据服务持久保存（不再使用本地 JSON 偏好文件）。多服共享玩家主题偏好时，确保各子服统一玩家 UUID、在 `plugins/Tenon/data.yml` 使用不同且稳定的 `server-id` 并共用同一个 MySQL 数据库与表前缀，各服分别部署 ID 一致的 `styles/` 样式包；需要玩家切换主题后立即跨服刷新时，将 `sync.type` 设为 `redis` 并连接同一 Redis。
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

完整的细粒度指令、本人/他人/全局权限划分与管理排查命令见 [指令与权限大全](/guide/commands#visor)。

## 交互计时 {#timing}

用同一枚带独立实例与属性加成的戒指做存取对照，区分单笔命令回执、同刻整批完成时间、整服每刻耗时和客户端重绘。详细存档差异见 [Custody](/plugins/custody)，服务端回执不含网络和客户端绘制时间。

下面是在本机隔离服中的实测对照结果：24 名模拟玩家，每人装备一枚增加 7 点攻击的独立戒指；单服同存档突发阶段连续 40 轮，持续阶段每人每 3 刻最多提交一次，共 160 轮。所有数值为毫秒，存入与取回分别统计。

| Paper | 突发单笔回执 P95 | 突发整轮完成 P95 | 持续单笔回执 P95 | 整服每刻 P95，突发 / 持续 |
|---|---|---|---|---|
| 26.1.2 | 1.60 / 1.10 | 35.63 / 20.01 | 0.76 / 0.59 | 72.67 / 26.35 |
| 26.2 | 1.19 / 0.92 | 24.92 / 18.85 | 0.76 / 0.58 | 59.06 / 24.07 |

单服同存档由原版保存背包和槽位。24 人同时高频换装时，整服仍有超过 50 毫秒的刻。另一组 26.2 独立仓库使用本机 SQLite，24 人突发 10 轮，存入和取回单笔回执 P95 为 151.29 和 104.39 毫秒。独立仓库等待两次持久化及主线程核对。实际服务器还会受到磁盘、客户端帧率、网络及其他插件负载影响。
