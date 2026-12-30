---
title: 奖池、保底与掉落
prev:
  text: Custody · 保管与装备槽
  link: /plugins/custody
next:
  text: 事件结算与预算
  link: /plugins/fortune-events
---

# 奖池、保底与掉落

Fortune 用来管理服务器里的**奖池抽奖、个人奖励选择、保底计数、原版掉落改写以及世界事件战利品结算**。首次启动会在 `plugins/Fortune/` 下自动建立六个空内容子目录（`pools/`、`rewards/`、`distributions/`、`draws/`、`sources/`、`extensions/`）与带中文注释的 `plugins/Fortune/config.yml`（仅含 `features` 15 项开关与运行预算，**不写入任何示例奖池或玩法配置**；手写配置保持原样，保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项；`/fortune validate` 与 `/fortune reload` 均为只读，不会写入文件）。空安装不发奖，未配置的来源保持原版行为。

`pools/`、`rewards/`、`draws/`、`distributions/` 和 `sources/` 均支持任意子目录递归读取 YAML。你可以在同一文件中写多个顶层分组，也可以在对应目录里用顶层 `id` 定义单个对象；对象之间均使用显式 ID 引用。启动时若无人在线、`features.new-orders: true` 且已配置适用的 Crucible 奖品，插件可能预先生成一件样品完成预热并立即丢弃，不会创建订单或发放物品。分服功能开关详见 [事件结算、分服开关与预算](/plugins/fortune-events#运行配置与分服开关)。

## 接入抽取按钮与自定义界面

用 `/fortune open <入口>` 打开奖池界面。在 [Visor](/plugins/visor) 按钮中可区分预览与打开入口，两者都不会立即扣费：

```json
{
  "on": {
    "left": "/fortune preview demo:sample",
    "right": "/fortune open demo:sample"
  }
}
```

自绘奖池列表可绑定 `data:fortune.draws`（只展示当前玩家有权限查看的非来源专用入口）；若将按钮直接绑定 `/fortune draw {row.key} 1`（前提是该入口允许单抽），注意该指令会实际扣费。使用[等待结果](/plugins/visor#receipts)时，只有已完成的订单报告成功；受理中、冲突或待核对时，先用 `/fortune history` 和 `/fortune receipt <订单UUID>` 查询，重复抽取会创建新订单。

### 自定义抽取界面与待选项界面

执行 `/fortune open <入口>` 时，Fortune 会为当前玩家生成私有数据源 `fortune.page` 并打开入口配置的 `screen` 页面（需先在 Visor 中注册同名页面，如 `screen: "screen:fortune_draw"`；未设置 `screen` 或打开失败时，若玩家具备对应入口的预览权限则自动以文字展示）。自定义页面布局时，保留以下 `fortune.page` 控件绑定即可：

| 控件用途 | 绑定到 `fortune.page` 的 KEY |
| --- | --- |
| 标题、页码、提示说明 | `title`、`page`、`hint` |
| 当前页 5 行内容 | `row_0` 至 `row_4` |
| 翻页、历史、计数、切换抽数、确认抽取 | `prev`、`next`、`history`、`counters`、`choice`、`draw` |

文本控件读取 `item:name`，六个操作按钮按 `item:enabled` 控制可用状态，并统一绑定以下命令（仅更换 `data.key`）：

```json
{
  "data": {"source": "fortune.page", "key": "draw"},
  "on": {"left": {"command": "/fortune page {row.key} {row.revision}", "wait": "result"}}
}
```

翻页或切换抽数后会刷新页面版本，旧按钮与重复点击会自动失效，`/fortune page` 会按实际操作逐项复核权限。若配置了事件自选奖励，本人执行 `/fortune choices` 后还会刷新私有数据源 `fortune.choices`（提供 `name`、`choice`、`option`、`version`、`revision`、`enabled` 字段，其中 `version` 为订单选择版本，`revision` 为一次性界面令牌，两者不可混用）。未安装客户端 Mod 时，玩家仍可直接使用 `/fortune list`、`/fortune preview`、`/fortune draw`、`/fortune choices`、`/fortune choose`、`/fortune history` 与 `/fortune counters`。

## 五类配置块速查

| 配置块 | 作用与核心字段 |
| --- | --- |
| `rewards` | 定义单个奖品：`provider`（`vanilla` / `crucible` / `economy`）、`item`（物品键、Crucible 模板或货币 `default`）、`amount`（正整数或结果为正整数的公式）、可选 `params`（数值覆盖参数） |
| `pools` | 定义奖池：`select: weighted` 按 `weight` 加权抽取、`independent` 按各自 `chance` 独立判定、`all` 取全部命中项；加权池可选 `replacement: false` 做不放回抽取 |
| `entries` | 奖池候选项：`reward`、`pool` 或 `empty: true` 三选一，可用 `when` 条件筛选及 `rolls` 重复执行（概率范围 `0..1`，禁止循环引用） |
| `draws` | 玩家手动抽取入口：指定 `pool`、`count-options`（允许的单次抽数）、`delivery`（发放途径）与整单 `costs`（按次计费时将数量写成 `count` 或含 `count` 的表达式），可选 `title`、`icon`、`when`、`screen`、`effect` |
| `delivery` | 发放方式：`inventory`（在线直入背包）、`parcel`（交由 [Parcel](/plugins/parcel) 暂存）、`world`（落于世界坐标）、`economy`（发放货币）、`result`（仅返回结果供外部接管） |

::: tip 什么时候选 `delivery: parcel`？
`inventory` 要求玩家在线，原版物品在背包满时可能无法完整入包并转入人工核对；面向离线发奖、批量多抽、独立装备或无法保证背包空位的场景，推荐明确配置 `delivery: parcel`。预览命令 `/fortune preview` 只展示静态可确定的信息，不会消耗材料或推进计数。
:::

## 做出带保底计数的奖池（`draws/*.yml`）

下面示例每抽消耗 1 张原版纸，支持单抽或五连抽；连续 4 次未抽到面包时，第 5 抽自动切到保证池，结果统一发往 Parcel 暂存箱：

```yaml
rewards:
  demo:wheat: { provider: vanilla, item: "minecraft:wheat" }
  demo:bread: { provider: vanilla, item: "minecraft:bread" }

pools:
  demo:standard:
    entries:
      - { reward: "demo:wheat", weight: 3 }
      - { reward: "demo:bread", weight: 1 }
  demo:guarantee:
    entries:
      - { reward: "demo:bread" }

draws:
  demo:counter:
    title: "麦香宝匣"
    icon: "minecraft:chest"
    pool: "demo:standard"
    count-options: [1, 5]
    delivery: parcel
    costs:
      - { provider: vanilla, item: "minecraft:paper", amount: count }
    counter-key: demo_counter
    before:
      - { when: "misses >= 4", pool: "demo:guarantee" }
    after:
      - { when: "result.demo_bread > 0", set: { misses: 0 } }
      - { when: "result.demo_bread == 0", add: { misses: 1 } }
```

- 多个抽取入口填同一个 `counter-key` 时共用同一组个人计数。
- 多连抽逐次执行：`before` 按从上到下首个命中的条件切换本次奖池，`after` 根据本次产出结果通过 `set` 或 `add` 更新计数；结果变量名将奖品 ID 中的冒号替换为下划线（如 `demo:bread` → `result.demo_bread`）。
- 入口操作权限由配置动态生成，未声明的动态节点默认仅 OP，普通玩家须按需单独授予 `fortune.preview.<入口键>`、`fortune.open.<入口键>`、`fortune.draw.<入口键>`（原 ID 中的 `.` 转为 `~d`、`/` 转为 `~s`、`:` 转为 `.`，如 `demo:counter` 的抽取权限为 `fortune.draw.demo.counter`）。`/fortune list`、`/fortune history`、`/fortune receipt`、`/fortune counters` 等个人查询权限默认向所有玩家开放。

## 抽取条件、界面与 3D 特效

在手动抽取入口或奖池候选项的 `when` 中，可使用以下在线玩家与环境条件（布尔值以 `0` / `1` 表示）：

| 条件来源 | 可用变量 |
| --- | --- |
| 权限 | `permission.<权限节点>` |
| [Tenon](/plugins/tenon) 环境与玩家 | `tenon.self.level`、`tenon.self.sneaking`、`tenon.self.sprinting`、`tenon.self.in_water`、`tenon.self.submerged`、`tenon.world.time`、`tenon.world.raining`、`tenon.world.thundering` |
| [Charter](/plugins/charter) 成就与资格 | `charter.has.<资格名>`、`charter.completed`、`charter.points`（需 Charter 与玩家档案已就绪；在线玩家条件不适用于离线事件结算） |

- **2D 抽取界面**：先在 [Visor](/plugins/visor) 中注册页面并配好客户端资源包，再在抽取入口中设置 `screen: <页面ID>`，玩家执行 `/fortune open <入口>` 即可打开图形界面；未安装客户端 Mod 时自动回退文字展示。
- **3D 抽取表现**：在入口中填写 `effect: <Parallax 特效 ID>` 即可在抽取时播放配套 3D 特效。关闭界面或跳过动画不会撤销已提交的抽取订单。

## 改写原版生物、方块、钓鱼与宝箱掉落（`sources/*.yml`）

将原版来源规则放在 `plugins/Fortune/sources/` 下，可对刷怪、挖矿、钓鱼或地牢宝箱执行追加（`append`）、替换（`replace`）或屏蔽（`suppress`）。每个来源类型与目标匹配键只允许一条规则：

```yaml
rewards:
  demo:extra: { provider: vanilla, item: "minecraft:paper", amount: 1 }
pools:
  demo:extra:
    select: weighted
    entries:
      - { reward: "demo:extra", weight: 1 }
sources:
  demo:extra:
    provider: mob
    match: "minecraft:pig"
    mode: append
    pool: "demo:extra"
```

| `provider` | `match` 示例 | 生效范围 |
| --- | --- | --- |
| `mob` | `minecraft:pig` | 非玩家生物死亡掉落（保留原版经验） |
| `block` | `minecraft:dirt` | 玩家破坏方块产生掉落时（精准采集自动跳过） |
| `fishing` | `minecraft:cod` | 玩家钓起物品时（不处理拉起实体等动作） |
| `loot` | `minecraft:chests/simple_dungeon` | 方块容器首次生成原版战利品表时（不处理插件主动生成事件或已开箱普通访问） |

- **过滤与保护**：可选 `filter` 指定要匹配的原掉落物品键，可选 `permission` 要求触发玩家拥有权限。`replace` 与 `suppress` 会自动跳过带自定义物品数据的物品；`suppress` 无需填写奖池；替换结果为空、超过预算或无法构造时保留原物品；方块与钓鱼的替换结果限 1 组。
- **待确认落地队列**：方块和钓鱼的额外追加物品会进入待确认队列，在后续 tick 复核事件未取消、区块仍加载和区域保护允许后再落地（受宿主 `vanilla-max-pending`、`callbacks-per-tick` 与 `budget-micros` 限制）。原版事件没有可跨重启的稳定编号，追加仅在同一事件对象等待确认期间去重；队列满、事件取消、保护拒绝、确认前停服或重载都可能使未接管的追加失效。
- **追加到暂存箱**：仅在 `mode: append` 时，可将 `pool` 替换为 `draw`，指向一个允许单抽、无费用且 `delivery: parcel` 的入口（该入口须由可识别玩家触发，且不能再用 `/fortune draw` 手动调用）。
- **原版掉落可用变量**：可在公式与条件中使用 `drop.amount`、`tool.fortune`、`tool.looting`、`tool.luck`、`world.time`、`world.raining`、`world.thundering` 以及位置坐标 `x`、`y`、`z`。原版途径不改写时运或抢夺的原始计算，替换时需自行设置新数量。
