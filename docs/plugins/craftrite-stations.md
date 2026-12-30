---
title: 工坊与批量队列
prev:
  text: 多方块与仪式
  link: /plugins/craftrite
next:
  text: 原版合成扩展
  link: /plugins/craftrite-vanilla
---

# 工坊与批量队列

你可以给多方块祭坛绑定（或通过指令打开）**自定义矩阵工坊**——突破原版 3×3 限制、精确扣料并留余量、支持手动预览或自动加工、关窗后继续计时、产出直入真实成品槽，并支持 **Visor 2D 皮肤** 与原版箱子无缝双前端。

## 定义一个工坊界面（`stations/*.yml`）

```yaml
arcane_workbench:
  title: "<gradient:#80d8ff:#e1f5fe>星辉工坊</gradient>"
  size: 54
  background: minecraft:black_stained_glass_pane
  visor-style: screen:arcane_workbench
  processing:
    start-mode: MANUAL
    continuous: true
  matrix:
    width: 3
    height: 3
    slots: [10, 11, 12, 19, 20, 21, 28, 29, 30]
  container: 38
  results: [24, 25]
```

- `matrix`：支持任意 `width × height`（如 `2×2`、`3×3`、`4×4`），`slots` 长度须等于 `width × height`。
- `container`：可选的独立催化剂 / 燃料槽（不用可省略或填 `-1`）。
- `processing.start-mode`：
  - `MANUAL`：放入材料后先预览产物、每批产出和可加工批数，玩家手动确认后才开始（原版箱子左键状态图标开始、右键取消；无空闲控制格时 Shift + 左/右键点击上方容器首格；Visor 界面使用开始与取消按钮）。
  - `AUTO`：同样展示预览，材料匹配且条件满足时自动开工；取消后可重新调整材料。
- `processing.continuous`：`true` 表示逐批连续加工同一配方，`false` 表示每次只加工一批。纯物品配方开工时保留原料、完成时再校验并同 tick 扣料入槽（调整原料会重算配方并重置当前批进度）；涉及费用、命令、世界操作、变更动作、成就触发或特效的配方则走事务订单并按批预扣材料。
- **真实成品槽、凭证锁定与后台续跑**：
  - 成品会先堆叠到已有同类产物，再放入空成品槽；成品槽只允许取出（支持 Shift 快移）。若整批成品放不下，工坊会暂停并保留下一批原料，腾出空位后自动继续。`/crt claim` 不会取走工坊成品槽里的物品。
  - 配置了 `use: KEEP` 的凭证槽在订单进行期间会保持锁定，取消订单后解锁，已完成的成品仍可照常取出。
  - 已开始的工坊关闭界面后仍继续倒计时，随时重新打开即可取走成品。正常停服会自动保存工坊内容。
  - 需要排查当前窗口为何无法合成或缺少什么材料时，可在保持窗口打开的情况下执行 `/crt work diagnose [配方ID|*] [玩家]`。

## 自定义 Visor 2D 皮肤与超大滚动工坊

在 Visor 界面中，开始按钮需绑定点击事件 `craftrite:start` 与悬停提示 `craftrite:preview_details`（由服务端绑定当前预览编号，避免点到过期预览），取消按钮绑定玩家指令 `/craftrite work cancel`。命令方式下，`/crt work preview` 查看当前预览详情与编号，`/crt work start <offer>` 必须提交当前预览编号才会开工（省略编号不会开工）。玩家默认拥有本人窗口的 `craftrite.work.preview.self`、`craftrite.work.start.self`、`craftrite.work.cancel.self` 权限；原版箱子交互与 Visor 按钮同样校验这些权限，且只作用于本人当前打开的工坊。请求已派发不保证生产完成，实际进度和物品以工坊状态为准，真实投入与取出仍须使用工坊槽位。

### 普通工坊（9 至 54 格）

装了同版本 [Visor](/plugins/visor) 客户端 Mod 且在 `plugins/Visor/styles/` 合并了对应界面（如 `screen:arcane_workbench`）时，工坊自动显示 2D 皮肤；未安装 Mod 或模板槽位不匹配时自动回退原版箱子。工坊事件按容器实例严格隔离，不会误拦截其他插件菜单。从背包 Shift 点击时先合并同类堆叠再填空格，每轮先尝试矩阵槽再尝试容器槽；工坊锁定或凭证槽受锁期间对应槽位不可存取；拖分会跳过成品槽；双击可收集同类物品（若工坊已锁定或会触及装饰槽，服务端会自动取消收集）。

### 超大工坊与万格工坊（55 至 131,036 格）

需要超过 54 格的超大容量矩阵（例如 303 格大工坊或 10×1,000 格万格工坊）时，可直接在 `stations/*.yml` 中把 `size` 设为 `55` 至 `131036` 并显式指定 `visor-style`。超大工坊支持用 `matrix.start` 从指定槽号按行连续分配 `width × height` 个槽位（与 `matrix.slots` 二选一）：

```yaml
vault_workbench:
  title: "星辉万格工坊"
  size: 10003
  visor-style: screen:vault_workbench
  processing:
    start-mode: MANUAL
    continuous: true
  matrix:
    width: 10
    height: 1000
    start: 0
  container: 10000
  results: [10001, 10002]
```

- **必须配套 Visor 客户端**：超过 54 格的工坊无法回退到原版箱子；客户端未连接或样式槽位不匹配时将拒绝打开，避免显示不完整库存。
- **流畅滚动与完整交互**：材料区支持鼠标滚轮分行浏览或拖动滚动条直达末行，玩家背包、容器槽、成品槽与按钮始终固定不动。支持 Shift 单击快移、Shift 双击同类物品批量快移、拖分自动跳过成品槽、双击收集同类；拿着物品在界面外左击丢整组、右击丢一个，点击面板留白处不会误丢物品。

### 常用模板绑定键

槽位命名采用行优先输入 `craftrite:matrix_0..`、`craftrite:container`、真实成品槽 `craftrite:result_0..` 以及玩家背包 `vanilla:0..35`（增减槽位数量后需同步更新样式模板）。界面元素可直接绑定以下键：

| 用途 | 绑定键或指令 | 说明 |
| --- | --- | --- |
| 预览图标 | `craftrite:preview_0`、`craftrite:preview_1` | 使用 `bindPreview` 展示（不可取走；自定义产物以纸张占位，不提前抽取或生成实例，具体分支见文字） |
| 配方与批次 | `craftrite:recipe`、`craftrite:batches`、`craftrite:remaining` | 使用 `bindText` 显示产物说明、批数与剩余时间 |
| 状态与进度 | `craftrite:state`、`craftrite:status_text`、`craftrite:progress` | 状态为 `IDLE`、`READY` 或 `PROCESSING`；进度条通过 `bindValue` 读 `0..1` |
| 开始与取消 | `craftrite:can_start`、`craftrite:can_cancel`、`craftrite:preview_details` | 前两者绑到按钮的 `bindEnabled`；开始按钮绑定事件 `craftrite:start` 与悬停提示 `craftrite:preview_details`，取消按钮执行 `/craftrite work cancel` |

## 编写有序 / 无序工坊配方

在 `plugins/CraftRite/recipes/` 中配置 `mode: STATION` 配方。放 64 个材料而配方只消耗 4 个时，精确扣除 4 个并保留剩余 60 个；有序布局中的空位用 `_` 表示：

::: code-group
```yaml [有序矩阵]
starlight_catalyst:
  mode: STATION
  station: arcane_workbench
  structure:
    id: starlight_altar
  duration: 60
  batch:
    enabled: true
    max: 16
  input:
    container: { item: minecraft:amethyst_shard, amount: 2 }
    layout:
      - "A B A"
    ingredients:
      A: { item: minecraft:lapis_lazuli, amount: 4 }
      B: { item: minecraft:diamond, amount: 1 }
  results:
    - id: starlight_gem
      weight: 100
      outputs:
        - { item: minecraft:nether_star, amount: 1 }
```

```yaml [无序混合]
frost_alloy:
  mode: STATION
  station: arcane_workbench
  duration: 40
  input:
    ingredients:
      - { item: "crucible:frost_shard", amount: 4 }
      - { item: minecraft:iron_ingot, amount: 2 }
  results:
    - id: ingot
      weight: 1
      outputs:
        - { item: "crucible:frost_ingot", amount: 1 }
```
:::

注意：
- 如果配方声明了 `structure.id`（例如 `starlight_altar`），必须从对应祭坛打开工坊才允许合成，用 `/crt station open` 单独开窗不会绕过结构要求。
- **同格候选（`any-of`）**：在原料条目中可用 `any-of` 替代 `item`（数量 `amount`、精确数量 `exact` 与消耗方式 `use` 写在候选列表外），工坊内每个候选项还可单独声明 `state`、`params`、`tags` 或 `pdc` 条件。省略布局时，每个输入角色独占一格，同一格不会兼任两个角色。
- **留用凭证（`use: KEEP`）**：仅工坊矩阵槽或容器槽支持（默认为 `CONSUME`），且同一配方必须至少包含一个可消耗输入。凭证按整单核验并绑定原槽位与实物，不能临时替换，不扣物品数量或工具耐久，也不进入退款或发奖清单。

## 指定原件改造（`from`）

需要对已有的 [Crucible](/plugins/crucible) 独立实例装备进行升级或转化并保留原件数据时，可以在工坊配方输出中使用 `from` 引用矩阵中的原件角色名，并配合 `changes` 向玩家展示改前改后说明：

```yaml
refit_blade:
  mode: STATION
  station: arcane_workbench
  duration: 80
  batch: false
  input:
    layout: ["flux base"]
    ingredients:
      flux: { item: minecraft:quartz, amount: 2 }
      base: { item: "crucible:old_blade", amount: 1, exact: true }
  results:
    - id: refit
      weight: 1
      outputs:
        - { item: "crucible:new_blade", amount: 1, from: base }
      changes:
        kept: ["保留原件署名"]
        gained: ["换用新刃模板"]
        lost: ["不再使用旧刃模板"]
```

- **严格校验规则**：
  - `from` 必须引用 `input.ingredients` 中的命名键（不能使用列表写法，且存在 `input.container` 时不能引用名为 `container` 的键），在有序布局中只能出现一次。
  - 原件输入必须为 `amount: 1`、`exact: true`、可消耗（不能为 `use: KEEP`）且明确指向单个 Crucible 独立实例模板。
  - 所在工坊必须为 `start-mode: MANUAL`，配方限单批（`batch: false` 或 `max: 1`）、单一结果分支、单一输出（`amount: 1`、目标为 `crucible:` 物品且不带 `options`）。
  - 允许配置 `costs`、`permission`、`expression` 与 `world` 准入条件，但不能附加 `processing-cue`、结果内 `commands`、`world` 改方块、`mutations`、`cue` 或 `charter-trigger`。
- **预览与二次确认**：
  - 预览在副本上验证改造可行性，玩家可通过 `/crt work preview` 查看原件槽、署名、损耗与实际消耗；`changes` 下的 `kept`、`gained`、`lost` 各限 8 行、每行最多 64 字，仅作说明展示，不直接改写物品。
  - 原版箱子需先点一次状态图标核对提示，再点一次确认；Visor 直接点当前预览的开始按钮；命令需提交当前预览编号 `/crt work start <offer>`。变动材料、关闭窗口或重载配置后旧预览编号立即失效。
  - 改造时由 Crucible 按保留原件数据的升级路径完成转换，并核对来源与目标资格、单件数量、实例标识、已有附魔、署名、磨损、修理成本与实例数据，任一项不符即拒绝。已扣料并进入加工后，即使重启也会续办同一件已确定的产物；未确认的扣料或交付须先人工对账。

## 批量计费单位、物品数据匹配与门槛

```yaml
master_blade:
  mode: STATION
  station: arcane_workbench
  permission: "cap:recipe.master_blade"
  expression: "self.level >= 20 && self.stat.strength >= 30"
  costs:
    money: 500
    money-unit: BATCH
    resources:
      mana: 40
    resources-unit: ORDER
  input:
    ingredients:
      - item: "crucible:iron_greatsword"
        amount: 1
        state: solar
        params:
          enhance_level: ">=5"
      - item: minecraft:paper
        amount: 1
        pdc:
          "myplugin:seal_tier": "3"
  results:
    - id: crafted
      weight: 1
      outputs:
        - { item: "crucible:frost_greatsword", amount: 1 }
```

- **批量计费单位（`costs`）**：可用 `unit` 统一指定计费方式，或分别指定 `money-unit` 与 `resources-unit`（两种写法不可混用）。`BATCH` 表示逐批收费，`ORDER` 表示整单只收一次。**批量配方同时扣金币和资源时，必须显式声明计费单位**。
- **精确物品校验**：`crucible:<ID>` 支持 `state`、`params`、`tags` 真实属性核验；其他物品还支持通过 `pdc:` 匹配自定义数据键，普通改名物品无法冒充。
- **权限与经济**：`permission` 同时支持普通权限、`ach:`（Charter 成就）与 `cap:`（Charter 资格）；`costs.money` 对接 VaultUnlocked / Vault，`costs.resources` 自动扣除 MythAttr 资源。

## 运行配置与分服开关（`config.yml`） {#运行配置与分服开关}

首次启动会自动生成 `plugins/CraftRite/config.yml`（文件上限 64 KiB，顶层仅接受 `features`、`parcel-overflow`、`budgets`，省略任一顶层节均回退默认值，开启 `parcel-overflow: true` 无需再补写 `budgets: {}`）。

### 分服功能开关（`features`，修改需重启）

7 项布尔开关默认均为 `true`（未知键或非布尔值会校验失败），修改后用 `/crt lint` 预检并**重启服务器**生效（`/crt reload` 会拒绝 `features` 变更），启动后用 `/crt features`（权限 `craftrite.features`）核对：

| `features.*` 配置项 | 关闭后的实际行为 |
| --- | --- |
| `recipe-query` | 隐藏并禁用 `/crt recipe list`、`/crt recipe info`、配方 ID 补全及公开配方目录 API |
| `work-preview` | 隐藏并禁用 `/crt recipe materials <id>`（权限 `craftrite.recipe.materials`，不开窗查询有序排布、材料与触媒）、`/crt work preview` 与 `/crt work diagnose`；若 `new-orders` 开启，工坊仍保留匹配、原件核对与必要确认编号步骤 |
| `personal-stations` | 隐藏并禁用 `/crt station open` 与个人工坊打开入口；登录/切世界跳过跨服个人工坊目录查找，但来源服仍继续恢复本服已受理的本地个人工坊订单 |
| `physical-stations` | 阻止世界内交互打开方块/实体工坊（同结构的独立仪式由 `rituals` 单独控制） |
| `rituals` | 阻止世界交互、`/crt rite trigger` 与 API 触发仪式（`/crt rite inspect` 仍可用） |
| `vanilla-recipes` | 跳过本插件原版配方的校验、注册与事件监听（独立于 `new-orders`，不影响游戏原版与其他插件配方） |
| `new-orders` | 暂停所有新仪式与新工坊订单（含 `AUTO` 自动开工）；若仍开启工坊入口，打开工坊时玩家依然可以存取真实物品并在 `work-preview: true` 下试摆预览（纯配方图鉴服请同时关闭 `personal-stations` 与 `physical-stations`）。**已有已受理订单、退料、恢复、`/crt claim`、`/crt work cancel` 与 `/crt order` 始终照常推进**（请保留相关配方、模板与服务依赖，待后续重新开放工坊入口领取成品槽物品） |

### 宿主预算与 Parcel 溢出（支持 `/crt reload`）

`parcel-overflow`（默认 `false`）与 `budgets.*`（正整数；时间预算为软上限，单位纳秒）修改后先 `/crt lint` 再 `/crt reload` 生效：

| `budgets.*` 配置项 | 默认值 | 说明 |
| --- | ---: | --- |
| `runtime-nanos-per-tick` / `open-nanos-per-tick` / `nanos-per-tick` | `6000000` / `12000000` / `1000000` | 工坊运行/刷新（6 ms）、开窗（12 ms）与通用扫描（1 ms）每 tick 软预算 |
| `orders-per-tick` / `batches-per-tick` | `64` / `32` | 每 tick 推进的事务订单数与批量结算批数上限 |
| `active-orders` / `pending-writes` / `delivery-stacks` | `4096` / `512` / `4096` | 全服活跃订单数、待落盘写入数与待交付物品堆数上限 |
| `scans-per-tick` / `capture-positions-per-tick` / `validation-per-tick` | `32` / `256` / `128` | 结构探测、蓝图采集坐标扫描与后台校验的每 tick 配额 |

## 群组多服工坊说明

在群组服中，为每个子服的 `plugins/Tenon/data.yml` 配置**唯一且稳定**的 `server-id`，并接入同一个 MySQL 数据库与相同 `table-prefix`（同时保持各服配方、工坊与物品定义一致）：

- **实体祭坛工坊**：按所在子服独立运行与保存；普通无玩家条件的工坊在玩家离开后仍可在原服继续加工。
- **个人工坊**：按玩家与工坊 ID 跨服共享库存与加工进度，切服前请确认原服已关窗且 `/crt status` 中 `stashPending=0`，切服后可继续查看和领取成品；若该个人工坊正在执行含金币扣费、资源扣除、指令或世界操作的事务订单，须先在原服结算完成后再由其他服接管。若宕机发生在可编辑窗口打开、交接或外部效果执行期间，不确定记录会被隔离，核对后再处理，切勿直接删锁或覆盖记录。
