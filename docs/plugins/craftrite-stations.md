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
- `processing.continuous`：`true` 表示逐批连续加工同一配方，`false` 表示每次只加工一批。
- **真实成品槽与后台续跑**：
  - 成品会先堆叠到已有同类产物，再放入空成品槽；成品槽只允许取出（支持 Shift 快移）。若整批成品放不下，工坊会暂停并保留下一批原料，腾出空位后自动继续。`/crt claim` 不会取走工坊成品槽里的物品。
  - 已开始的工坊关闭界面后仍继续倒计时，随时重新打开即可取走成品。

## 自定义 Visor 2D 皮肤与超大滚动工坊

开始和取消按钮可分别绑定 `/craftrite work start` 与 `/craftrite work cancel`。玩家需要 `craftrite.work`，只能操作本人当前打开的工坊。请求已派发不保证生产完成，进度和物品以工坊状态为准。真实投入与取出仍须使用工坊槽位。

### 普通工坊（9 至 54 格）

装了同版本 [Visor](/plugins/visor) 客户端 Mod 且在 `plugins/Visor/styles/` 合并了对应界面（如 `screen:arcane_workbench`）时，工坊自动显示 2D 皮肤；未安装 Mod 或模板槽位不匹配时自动回退原版箱子。从背包 Shift 点击时先合并同类堆叠再填空格，每轮先尝试矩阵槽再尝试容器槽；工坊锁定时材料、容器和成品均不可存取；拖分会跳过成品槽；双击可收集同类物品（若工坊已锁定或会触及装饰槽，服务端会自动取消收集）。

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
| 预览图标 | `craftrite:preview_0`、`craftrite:preview_1` | 使用 `bindPreview` 展示（不可取走；具体分支说明见文字） |
| 配方与批次 | `craftrite:recipe`、`craftrite:batches`、`craftrite:remaining` | 使用 `bindText` 显示产物说明、批数与剩余时间 |
| 状态与进度 | `craftrite:state`、`craftrite:status_text`、`craftrite:progress` | 状态为 `IDLE`、`READY` 或 `PROCESSING`；进度条通过 `bindValue` 读 `0..1` |
| 开始与取消 | `craftrite:can_start`、`craftrite:can_cancel` | 分别绑到按钮的 `bindEnabled`；在按钮 `on.left` 绑定 `/craftrite work start` 与 `/craftrite work cancel` |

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

注意：如果配方声明了 `structure.id`（例如 `starlight_altar`），必须从对应祭坛打开工坊才允许合成，用 `/crt station open` 单独开窗不会绕过结构要求。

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

## 群组多服工坊说明

在群组服中，为每个子服的 `plugins/Tenon/data.yml` 配置**唯一且稳定**的 `server-id`，并接入同一个 MySQL 数据库与相同 `table-prefix`（同时保持各服配方、工坊与物品定义一致）：

- **实体祭坛工坊**：按所在子服独立运行与保存；普通无玩家条件的工坊在玩家离开后仍可在原服继续加工。
- **个人工坊**：按玩家与工坊 ID 跨服共享库存与加工进度，切服后可继续查看和领取成品；若该个人工坊正在执行含金币扣费、资源扣除、指令或世界操作的特殊订单，须先在原服结算完成后再由其他服接管。
