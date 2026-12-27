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
服务端与客户端的 Visor Mod 需保持同一发布版本才能启用 2D 界面；未安装 Mod 的原版玩家默认仍可正常进服，并自动退回原版箱子或 ActionBar 显示。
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
