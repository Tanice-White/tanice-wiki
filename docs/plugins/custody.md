---
title: Custody · 保管与装备槽
prev:
  text: Mastery · 熟练度与成长
  link: /plugins/mastery
next:
  text: Fortune · 奖池、保底与掉落
  link: /plugins/fortune
---

# Custody · 保管与装备槽

Custody 为每个玩家保存独立的物品槽。普通槽可以放一组材料，装备槽还会让 [Crucible](/plugins/crucible) 检查物品能否提供装备效果，可用 `/custody inspect <槽>` 核对位置可写性、取回限制与装备生效状态。需要给离线玩家发奖励时，请使用 [Parcel 暂存箱](/plugins/parcel)。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、[MythAttr](/plugins/mythattr)、Crucible 和 Custody，启用 Tenon 数据服务。首次启动会自动创建空的 `plugins/Custody/slots/` 目录，以及带中文注释的 `features.properties`、`host.properties`、`ui.properties` 三个运行配置文件（手写文件保持原样，保留首行 `# Tenon runtime` 标记的简单键值文件升级时仅补缺项）；**不会自动生成 `storage.properties`、任何槽位定义或 `visor-capabilities.json`**，空安装启动后有 0 个位置。

## 新服先选存档方式

玩家已用过保管位的服务器请保留原有模式。两种模式的数据位置不同，切换设置不会搬运物品。相同 Tenon 状态下遇到另一种模式的存档会隔离该玩家。修改前要备份整个玩家存档和 Tenon 数据，不能通过删除记录切换。

- **单服个人饰品**。在新服首次登录前手动创建 `plugins/Custody/storage.properties`，只写一行 `mode=player-data`，重启后用 `/custody status` 核对 `storage=player-data`。Tenon 需使用本地文件或 SQLite，`sync.type` 为 `local`。该模式下饰品槽随玩家角色存档一并由原版保存，响应更快，但非正常断电可能回退到上次角色存盘点，且不会同步到其他子服。
- **独立仓库或跨服**。不创建这个文件，或写 `mode=tenon`。每次交换都会经过持久化校验后再返回成功；跨服部署时仍需确保各子服同步玩家背包与角色存档，不要让两台服务器同时接管同一名玩家。

`storage.properties` 与 `features.properties` 均**仅在启动时读取（修改后需重启服务器）**；`/custody reload` 保留启动期开关与存储模式，仅重载 `slots/`、`ui.properties` 与 `host.properties`。

## 分服功能开关与无租约只读会话（`features.properties`）

首次启动自动生成的 `plugins/Custody/features.properties` 支持独立拆分普通保管读写、装备投影与无租约只读会话（所有键仅接受严格小写 `true` / `false`，省略时默认 `true`；未知键、重复键或非法值会阻止启动）。启动后用 `/custody features`（权限 `custody.features.global`）核对实际会话模式与生效项：

| 配置项 | 默认值 | 联动规则与作用 |
| --- | --- | --- |
| `storage.view` | `true` | 控制普通保管槽与退役槽的展示；设为 `false` 时自动强制 `storage.deposit=false` 与 `storage.withdraw=false`。 |
| `storage.deposit` / `storage.withdraw` | `true` / `true` | 分别控制向普通保管槽存入或取出（整组互换需两者同时开启；分堆/合并按实际数量变化方向校验）。 |
| `swap` | `true` | 控制保管页内两格移动/互换；仅当 `(storage.deposit && storage.withdraw) || equipment.change` 成立时生效，否则自动强制为 `false`。 |
| `equipment.view` | `true` | 控制装备槽展示；设为 `false` 时自动强制 `equipment.change=false`。 |
| `equipment.change` | `true` | 控制装备槽穿戴、卸下与互换，独立于普通槽存取。 |
| `equipment.projection` | `true` | 控制是否向 Crucible 提交符合条件的装备槽物品；即便 `equipment.view=false` 也可单独保持开启（关闭时 `/custody inspect` 会提示「本服未开启装备投影」）。 |
| `equipment.rewrite` | `true` | 控制是否允许 Crucible 写回已投影的装备原件；`equipment.projection=false` 时自动强制为 `false`。 |

根据上述生效结果，Custody 自动派生三种会话模式：

- **`session=authoritative`**：`equipment.projection`、`storage.deposit`、`storage.withdraw`、`swap`、`equipment.change` 中任意一项生效即为权威会话，需获取存储租约并执行正常写回与死亡结算（例如仅保留 `equipment.projection=true` 而关闭查看/改穿/写回的战斗子服仍属于权威会话，需保持完整跨服租约与角色交接）。
- **`session=read-only`**：上述五项全部为 `false`，但保留 `storage.view=true` 或 `equipment.view=true`。玩家登录时仅只读一次最新已提交快照，**不获取写租约、不新建记录、不投影装备、不处理死亡与 `resolve`**；其他子服的变更需重登可见。若检测到存储模式不匹配或未决交换/死亡记录，会暂停展示并等待权威服处理（`/custody review` 显示 `revision=read-only`）。
- **`session=disabled`**：`storage.view`、`equipment.view` 与 `equipment.projection` 全部为 `false`。不绑定存储后端与玩家事件、不创建会话，`/custody status` 显示 `storage=disabled`。

菜单、数据源 `custody.slots`、`/custody export` 与命令补全都按 `storage.view` / `equipment.view` 自动过滤可见分区；被关闭的动作会自动从命令树与 `/custody help` 中隐藏。

## 原生容器菜单、快捷操作与界面导出

执行 `/custody open` 即可打开个人保管页（也可编辑自动生成的 `plugins/Custody/ui.properties`，将 `sneak-right-click-block=ENDER_CHEST` 填入目标方块材质并重载，接管潜行主手右击该方块打开；清空键值即关闭）。原版菜单与 [Visor](/plugins/visor) 皮肤（`custody:storage`）共用原生虚拟容器，没有客户端 Mod、握手未完成或缺少样式时自动回退原版菜单：

- **原生背包交互**：打开前请清空鼠标光标。支持左键拿放整组、右键取半组或放单件、拖动分配到多格、**Shift 点击在当前页与背包之间快速装卸**、悬停保管格后按**数字键或副手键直接互换**。每次移动都会独立校验并提交，按 Esc 关闭不会撤销已完成的存取。跨页整组互换可用 `/custody swap <源地址> <目标地址> [所见版本]`。
- **分页与清单导出**：每页默认 6 格，可编辑 `plugins/Custody/ui.properties` 中的 `page-size=1..18`（如 `page-size=8`）。插件不再内置静态 `visor-capabilities.json`；需要给 Studio 导入最新页面清单时，由管理员执行 `/custody export` 按当前布局生成 `plugins/Custody/visor-capabilities.json`（不覆盖已有文件，调整 `page-size` 或 `fixed-slots` 后先 `/custody reload`，移走旧清单再重新导出）。
- **动态数据源与命令入口**：在自定义 [Visor 按钮](/plugins/visor#receipts) 中绑定 `custody.slots` 数据源时，可调用 `/custody exchange {row.key} {row.revision}`（所见版本同时校验保管状态、主手位置和主手物品，换手后等待刷新再操作），也可用单向命令 `/custody deposit <槽> [版本]` 存入空槽或 `/custody withdraw <槽> [版本]` 空手取回。数据源最多返回 512 个地址（依次为固定格、普通格、退役格）；完整分页与真实容器拖放请使用 `/custody open`。提交完成后才有成功回执，结果待核对时切勿重复提交。

## 存入、换位、取回

新建 `plugins/Custody/slots/storage.yml`，执行 `/custody reload` 待加载成功后，执行 `/custody open` 核对（也可直接用命令行存取测试）。

```yaml
slots:
  demo:reserve:
    count: 4
    allow: ['minecraft:*', 'crucible:*']
```

| 玩家操作 | 预期结果 |
| --- | --- |
| 打开保管或执行 `/custody list` | 列出 `demo:reserve/0` 至 `demo:reserve/3` |
| 在菜单内拖入或 Shift 点击石头，或手持石头执行 `/custody deposit demo:reserve/0` | 石头存入 0 号槽并完成提交 |
| 菜单内拖动/换格，或执行 `/custody swap demo:reserve/0 demo:reserve/1` | 石头移到 1 号槽 |
| 重新登录，空手取出或执行 `/custody withdraw demo:reserve/1` | 原来的整组石头回到主手 |

每人同时只处理一笔写入。命令交换（`deposit` / `withdraw` / `exchange`）总是处理整个主手堆栈；等待完成消息时保持当前页面与主手，不要转服。创造与旁观模式不允许存取或互换。

## 增加戒指位

另存为 `plugins/Custody/slots/rings.yml`。四个槽都接受带 `ring` 标签的 Crucible 物品，同一物品 ID 在组内最多占一处。

```yaml
slots:
  demo:ring:
    name: 戒指槽
    count: 4
    equipment: true
    allow: ['#ring']
    max-per-id: 1
```

在 `plugins/Crucible/items/ring.yml` 定义一枚戒指。

```yaml
example_ring:
  material: gold_nugget
  name: "<gold>凝神戒"
  max_stack_size: 1
  slots: [main_hand, 'demo:ring']
  tags: [ring]
  stats:
    attack: {bucket: FLAT, value: 2}
```

让两款插件加载各自的定义。持戒指存入 `demo:ring/0`。模板写组名 `demo:ring`，实际位置带编号。 普通原版装备存入自定义槽不会自动产生原版穿戴效果。

## 天赋生效后增加一个戒指位 {#unlock-slot}

先加载上方 `demo:ring` 组和 `example_ring` 模板，再加载 [Mastery 天赋示例](/plugins/mastery#tree)。在 `rings.yml` 的 `demo:ring` 内与 `count` 同级加入下段。零起点编号 `3` 指第四格，前三格保持开放。

```yaml
unlocks:
  3: 'self.mastery.active.north'
```

按等级开放可改成 `self.mastery.level.demo >= 2`。按成就开放可让 [Charter](/plugins/charter) 的成就授予 `equipment.extra_slot`，条件改用 `self.capability.equipment.extra_slot`。组名和物品模板保持不变。

编辑 `plugins/Custody/ui.properties` 中的 `fixed-slots=demo:ring/3`。执行 `/custody reload`，等加载成功。页面第一行 `custody:row_0` 会固定显示第四格，翻页时也保留。`fixed-slots` 必须至少留出 1 个滚动槽位（默认每页 6 格时最多固定 5 格，设为 `page-size=8` 时最多固定 7 格），只能填 `slots/` 里已定义的地址且不能重复（清空键值即取消固定）。改完布局后可移走旧清单、执行 `/custody export` 再到 [Studio 绑定槽位按钮](/plugins/parallax-workbenches#business-pages)。

- 在成长页选择 `north` 并确认。确认第四格开放后，将戒指存入该格。组内已有同模板戒指时，先取出再测试。
- 改选 `south` 后，戒指应停止提供装备效果。回到保管页，物品留在原位，可空手取回。因示例模板允许主手生效，核对属性时先切到空手。
- `custody:writable_0` 可用于显示存入提示。失去资格也应保留取回入口。身份、物品类型、同种上限与互斥仍由服务器复核。

## 解锁、限额与死亡规则

| 字段 | 规则 |
| --- | --- |
| `name` | 槽位组的显示名称（可选，展示在保管菜单与悬停提示中，未填写时回退槽组 ID） |
| `count` | 槽位数量，默认 1，从 0 编号 |
| `equipment` | 默认关闭；开启后须同时满足物品模板允许该组、资格与唯一实例校验 |
| `unlock` | Tenon 布尔条件。使用 [Charter](/plugins/charter) 资格时可写 `self.capability.citadel.tier2` |
| `unlocks` | 逐格条件。未声明的位置无额外条件。组条件和连续占用范围内的全部条件都要通过 |
| `requires` | 例如 `['demo:ring']`。每个前置组都要有符合规则的物品，组合未齐时允许先存放 |
| `excludes` | 互斥组列表，任一侧已有物品时阻止另一侧放入 |
| `span` | 连续占位数，默认 1。占多格时只保存一份物品，操作起始位置 |
| `allow` | 支持精确 ID、命名空间通配与标签。`'#ring'` 需要引号，避免 YAML 将其视作注释 |
| `max-per-id` | 组内同种物品 ID 最多占用几处堆栈，默认 0 表示不限 |
| `max-stack` | 每个起始格可存放的件数上限（正整数，省略时不另加限制，仍受物品自身堆叠上限约束） |
| `limits` | 组内细粒度限额列表，如 `[{selector: '#ring', unit: items, max: 2}]`。`selector` 语法同 `allow`，`unit` 可选 `items`（按件数）或 `anchors`（按起始格数），`max` 为正整数，选择器与单位组合不可重复 |
| `death` | 死亡处理策略，默认 `keep`；仅装备组可设为 `follow` |

### 绑定诅咒与死亡规则

- **普通槽位不触发诅咒**；把普通槽改为装备槽时，已存入的绑定诅咒物品需取回再重新装备才会挂载。
- **装备槽绑定诅咒**：带绑定诅咒的物品存入装备槽时必须为单件，装备后不可取出或换位；撤销解锁资格不会解除绑定。玩家死亡时会解除绑定，保留的原物转为**仅可取出**并停止提供装备效果，取回后方可决定是否重装。
- **`death: keep` 与 `death: follow`**：`keep` 始终保留物品；`follow` 在死亡不保留背包时，会**永久移除**该装备组内带消失诅咒的物品，并将其余原物转为仅可取出（死亡事件保留背包时按 `keep` 处理）。Custody 不会在世界中生成掉落实体。

失去资格后物品仍在原地址，停止提供装备效果，并继续计入同种上限与互斥检查。已接入 Tenon 条件通知的插件变更资格时，Custody 会立即复核该玩家装备。删除组或缩容前先更新 `fixed-slots`，受影响的已存物品可在列表末尾找到；未绑定时玩家凭 `custody.withdraw.self`（包含在 `custody.use` 中）在生存模式下空手取回。

## 诊断、排队与管理

执行 `/custody reload` 后用 `/custody list` 核对地址，用 `/custody inspect <槽>` 查看单格物品、可写性、取回限制与装备是否已由 Crucible 确认挂载（显示「未确认」时请勿按已生效计算属性）。隔离测试可用 `/crucible item give 玩家名 example_ring 1` 准备戒指，存入后用 `/crucible inspect` 核对来源。

权限按操作与目标细化：`custody.use`（默认开放给玩家）包含本人查询、开页、存入、取回与互换 6 项叶权限；`custody.admin`（默认 OP）包含他人查询、隔离核对、裁决、功能核对、状态、重载与导出 9 项叶权限。所有叶权限默认关闭，可按需拆分（例如撤销 `custody.use` 后只授予 `custody.list.self` 与 `custody.open.self` 实现单人权限级只读；整服无租约只读请使用 `features.properties`）。管理员带 `<玩家>` 的命令均支持在线玩家名或单人原生选择器（如 `/custody list @p 1`），并按实际目标复核权限，完整命令见 [指令与权限大全](/guide/commands#custody)。

需要调整写入并发或界面点击速率时，直接编辑首次启动自动生成的 `plugins/Custody/host.properties` 中的 `max-in-flight`（默认 `24`，范围 `1..48`）与 `ui-actions-per-tick`（默认 `32`，正整数），执行 `/custody reload` 生效并用 `/custody status` 核对。

### 交换结果未确认时

1. 暂停交易和转服，保留数据库、玩家存档和日志副本。玩家重新登录后由管理员运行 `/custody review 玩家名`，核对请求 UUID、玩家标记、仓库标记、保管位与涉及的所有背包格；若显示 `cursor=true`，还需一并核对原版光标去向。
2. 有未决请求时，主手交换需让玩家选回原快捷栏。仅在人工确认背包与存档结果后执行对应裁决指令（`applied` 需 `custody.resolve.applied.others`，`aborted` 需 `custody.resolve.aborted.others`，不可裁决本人记录），见 [核对指令](/guide/commands#custody)。该操作只结算仓库记录，不会再次修改背包。
3. 证据不足或无未决请求却出现标记不符时保持隔离，结合备份联合恢复同一时间点的两份存档，避免直接补发或删行。跨服使用需要共享 Tenon MySQL、独立且稳定的服务器 ID、统一物品和槽位定义，并同步背包与角色存档。文件模式仅供单服使用。
