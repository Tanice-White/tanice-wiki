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

[服主接入示例](/guide/workflow#setup) · [无指令玩家指南](/player/start#start)

Custody 为每个玩家保存独立的物品槽。普通槽可以放一组材料，装备槽还会让 [Crucible](/plugins/crucible) 检查物品能否提供装备效果。需要给离线玩家发奖励时，请使用 [Parcel 暂存箱](/plugins/parcel)。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、[MythAttr](/plugins/mythattr)、Crucible 和 Custody，启用 Tenon 数据服务。首次启动后 `plugins/Custody/slots/` 为空，此时有 0 个位置。

## 新服先选存档方式

玩家已用过保管位的服务器请保留原有模式。两种模式的数据位置不同，切换设置不会搬运物品。相同 Tenon 状态下遇到另一种模式的存档会隔离该玩家。修改前要备份整个玩家存档和 Tenon 数据，不能通过删除记录切换。

- **单服个人饰品**。在新服首次登录前创建 `plugins/Custody/storage.properties`，只写一行 `mode=player-data`，重启后用 `/custody status` 核对 `storage=player-data`。Tenon 需使用本地文件或 SQLite，`sync.type` 为 `local`。该模式下饰品槽随玩家角色存档一并由原版保存，响应更快，但非正常断电可能回退到上次角色存盘点，且不会同步到其他子服。
- **独立仓库或跨服**。不创建这个文件，或写 `mode=tenon`。每次交换都会经过持久化校验后再返回成功；跨服部署时仍需确保各子服同步玩家背包与角色存档，不要让两台服务器同时接管同一名玩家。

存档模式只在启动时读取。`/custody reload` 用于槽位和运行参数。

## 菜单与数据引用

入口直接执行 `/custody open`。在 [Visor 按钮](/plugins/visor#receipts)中绑定 `custody.slots` 和实际槽地址，命令可填 `/custody exchange {row.key} {row.revision}`。所见版本同时校验保管状态、主手位置和主手物品。切换主手后等待刷新再操作。两格互换使用 `/custody swap <源地址> <目标地址> [所见版本]`。手动输入时可省略版本，按当下状态处理。

数据源最多显示 512 个地址，依次为固定格、普通格、退役格。完整分页与原物取回使用保管菜单。提交完成后才有成功回执。结果待核对时不要再次交换。

## 存入、换位、取回

新建 `plugins/Custody/slots/storage.yml`，等待定义加载成功后，从[保管页](/player/storage#storage)核对。

```yaml
slots:
  demo:reserve:
    count: 4
    allow: ['minecraft:*', 'crucible:*']
```

| 玩家操作 | 预期结果 |
| --- | --- |
| 打开保管 | 列出 `demo:reserve/0` 至 `demo:reserve/3` |
| 手持一组石头，点 0 号槽存取 | 主手清空，0 号槽显示石头数量 |
| 依次选取 0 号和 1 号槽 | 石头移到 1 号槽 |
| 重新登录，空手取回 1 号槽的物品 | 原来的整组石头回到主手 |

**交换总是处理整个主手堆栈。** 主手和槽里都有物品时，两者互换。等待完成消息时保持当前主手，不要转服。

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

在 `plugins/Custody/ui.properties` 写一行 `fixed-slots=demo:ring/3`。执行 `/custody reload`，等加载成功。页面第一行 `custody:row_0` 会固定显示第四格，翻页时也保留。最多固定 5 格，只能填 `slots/` 里已定义的地址，不能重复。要换布局，可在 [Studio 绑定槽位按钮](/plugins/parallax-workbenches#business-pages)。

- 在成长页选择 `north` 并确认。确认第四格开放后，将戒指存入该格。组内已有同模板戒指时，先取出再测试。
- 改选 `south` 后，戒指应停止提供装备效果。回到保管页，物品留在原位，可空手取回。因示例模板允许主手生效，核对属性时先切到空手。
- `custody:writable_0` 可用于显示存入提示。失去资格也应保留取回入口。身份、物品类型、同种上限与互斥仍由服务器复核。

## 解锁与组合规则

| 字段 | 规则 |
| --- | --- |
| `name` | 槽位组的显示名称（可选，展示在保管菜单与悬停提示中，未填写时回退槽组 ID） |
| `unlock` | Tenon 布尔条件。使用 [Charter](/plugins/charter) 资格时可写 `self.capability.citadel.tier2` |
| `unlocks` | 逐格条件。未声明的位置无额外条件。组条件和连续占用范围内的全部条件都要通过。 |
| `requires` | 例如 `['demo:ring']`。每个前置组都要有符合规则的物品，组合未齐时允许先存放 |
| `excludes` | 互斥组列表，任一侧已有物品时阻止另一侧放入 |
| `span` | 连续占位数，默认 1。占多格时只保存一份物品，操作起始位置 |
| `allow` | 支持精确 ID、命名空间通配与标签。`'#ring'` 需要引号，避免 YAML 将其视作注释 |

失去资格后物品仍在原地址，继续计入同种上限与互斥检查。删除组或缩容前先更新固定地址，受影响的已存物品可在列表末尾找到。玩家凭 `custody.use` 在生存模式下空手取回。

## 诊断与管理

执行 `/custody reload` 后用 `/custody list` 核对地址。隔离测试可用 `/crucible item give 玩家名 example_ring 1` 准备戒指，存入后用 `/crucible inspect` 核对来源。

### 交换结果未确认时

1. 暂停交易和转服，保留数据库、玩家存档和日志副本。玩家重新登录后由管理员运行 `/custody review 玩家名`，核对请求 UUID、玩家标记、仓库标记与原快捷栏位置。
2. 有未决请求时，让玩家选回原快捷栏。仅在确认背包结果后使用[核对指令](/guide/commands#custody)结算仓库记录。该操作不会再次修改背包。
3. 证据不足时保持隔离，避免直接补发或删行。跨服使用需要共享 Tenon MySQL、独立且稳定的服务器 ID、统一物品和槽位定义，并同步背包与角色存档。文件模式仅供单服使用。
