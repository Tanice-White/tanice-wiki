---
title: 指令与权限大全
pageClass: commands-page
prev:
  text: 从零配置综合示例
  link: /guide/workflow
next:
  text: Crucible · 创建物品
  link: /plugins/crucible
---

# 指令与权限大全

这里汇总 15 个组件的精确指令与权限节点。带目标参数的命令普遍支持在线玩家名或原生目标选择器（使用选择器需持有 `minecraft.command.selector`）；服务端解析实际目标后按本人（`.self`）或他人（`.others` / `.other`）复核权限，控制台须显式指定目标并具备他人权限。所有叶节点均可单独授予，不额外连带同级操作。

## Crucible（别名 `/crc`） {#crucible}

仅 `crucible.admin` 默认授予 OP；分组节点 `crucible.inspect`、`crucible.manage` 及全部叶节点默认均为 `false`（经 `crucible.admin` 继承，也可按需单授叶节点）。受 `config.yml` `features` 关闭的变更或发放类指令会自动从命令树与帮助中隐藏并拒绝执行。下表 `[p]` 表示可选玩家，`[s]` 表示可选槽位（支持主副手、护甲槽或 `"namespace:group/index"` 扩展槽；指定槽位须先写玩家）。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/crucible help`<br>`/crucible features` | 查看当前账号可用的指令帮助，或核对当前生效的运行开关与 Impulse 接入状态 | `crucible.command.help`<br>`crucible.command.features` |
| `/crucible status [p]` | 查看全局运行状态或指定玩家的装备生效概况 | `crucible.command.status.global`<br>`crucible.command.status.self` / `.others` |
| `/crucible inspect [p]` | 查看原版与扩展槽位装备、形态帧、套装与同步明细 | `crucible.command.inspect.self` / `.others` |
| `/crucible lint` | 校验 `items/`、`qualities/`、`affixes/`、`sets/` 与引用 | `crucible.command.lint` |
| `/crucible reload` | 异步重载全部配置并刷新在线玩家装备 | `crucible.command.reload` |
| `/crucible item list [filter]`<br>`/crucible item info <itemId>` | 列出可发放物品 ID，或查看模板继承、组件与属性 | `crucible.command.item.list`<br>`crucible.command.item.info` |
| `/crucible item give <p> <itemId> [n]` | 发放自定义物品（`1..640`，默认 `1`） | `crucible.command.item.give.self` / `.others` |
| `/crucible item instance [p] [s]` | 查看单件的 UUID、版本、计数、来源与署名明细 | `crucible.command.item.instance.self` / `.others` |
| `/crucible item upgrade <id> [p] [s]` | 保留原件数据将原版槽单件升级为目标模板 | `crucible.command.item.upgrade.self` / `.others` |
| `/crucible item state <state> [p] [s]` | 切换物品形态并同步属性与技能 | `crucible.command.item.state.self` / `.others` |
| `/crucible item frame <idx\|next\|prev> [p] [s]` | 设置或步进物品序列帧索引 | `crucible.command.item.frame.self` / `.others` |
| `/crucible item param set <k> <v> [p] [s]`<br>`/crucible item param reset <k> [p] [s]` | 覆写或撤销单件数值参数并刷新 Lore | `crucible.command.item.param.set.self` / `.others`<br>`crucible.command.item.param.reset.self` / `.others` |
| `/crucible item refresh [p]` | 扫描并迁移、重绘玩家背包内 Crucible 物品 | `crucible.command.item.refresh.self` / `.others` |
| `/crucible modifier list [p] [s]`<br>`/crucible modifier set <src> <entry> [p] [s]`<br>`/crucible modifier remove <src> [p] [s]` | 查看、设置或移除单件具名修饰器来源 | `crucible.command.modifier.list.self` / `.others`<br>`crucible.command.modifier.set.self` / `.others`<br>`crucible.command.modifier.remove.self` / `.others` |
| `/crucible affix list`<br>`/crucible affix add <id> [p] [s]`<br>`/crucible affix remove <id> [p] [s]`<br>`/crucible affix reroll [p] [s]` | 列出词条定义，或为单件添加、移除、重抽词条 | `crucible.command.affix.list`<br>`crucible.command.affix.add.self` / `.others`<br>`crucible.command.affix.remove.self` / `.others`<br>`crucible.command.affix.reroll.self` / `.others` |
| `/crucible quality list`<br>`/crucible quality set <id> [p] [s]`<br>`/crucible quality clear [p] [s]` | 列出品质定义，或设置、清除单件品质来源 | `crucible.command.quality.list`<br>`crucible.command.quality.set.self` / `.others`<br>`crucible.command.quality.clear.self` / `.others` |
| `/crucible counter get <k> [p] [s]`<br>`/crucible counter set\|add <k> <n> [p] [s]`<br>`/crucible counter consume <k> <n> [p] [s]`<br>`/crucible counter reset <k> [p] [s]` | 查询、设置、增减、扣除或重置单件计数器 | `crucible.command.counter.get.self` / `.others`<br>`crucible.command.counter.set` / `.add`<br>`crucible.command.counter.consume`<br>`crucible.command.counter.reset`（均分 `.self`/`.others`） |
| `/crucible signature get [p] [s]`<br>`/crucible signature set <signer> [p] [s]`<br>`/crucible signature clear [p] [s]` | 读取、写入或清除单件署名 | `crucible.command.signature.get.self` / `.others`<br>`crucible.command.signature.set.self` / `.others`<br>`crucible.command.signature.clear.self` / `.others` |
| `/crucible set list`<br>`/crucible set inspect [p]` | 列出已加载套装，或查看玩家当前激活的套装档位 | `crucible.command.set.list`<br>`crucible.command.set.inspect.self` / `.others` |

## Impulse（别名 `/imp`） {#impulse}

`impulse.input` 与 `impulse.command.features` 默认为 `false`（前者按需授予玩家，后者归属 `impulse.inspect` / `impulse.admin` 继承）；其余管理与叶节点默认授予 OP（`impulse.admin` 汇总 `impulse.inspect`、`impulse.manage`、`impulse.reload` 及伤害权限）。当 `execution.settlement.damage: false` 时，`/impulse damage` 相关子命令会自动隐藏并拒绝执行。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/impulseinput <binding>` | 请求本人已装备按键或 `visor:<key>` 技能 | `impulse.input`（默认 `false`） |
| `/impulse help`<br>`/impulse features` | 查看可用指令帮助，或核对当前生效的宿主执行策略（重启生效） | `impulse.inspect` 或任一叶节点<br>`impulse.command.features`（默认 `false`） |
| `/impulse status [player]` | 查看全局运行状态或指定玩家的动作诊断 | `impulse.command.status.global`<br>`impulse.command.status.self` / `.others` |
| `/impulse lint`<br>`/impulse reload` | 校验磁盘配置，或异步重载技能、规则、行为与扩展 | `impulse.command.lint`<br>`impulse.reload` |
| `/impulse damage sim <victim> <n> [from <a>] [tags ...]`<br>`/impulse damage apply <victim> <n> [from <a>] [tags ...]` | 试算或发起真实伤害结算（指定他人攻击者另需 `.from`） | `impulse.damage.simulate.self` / `.others` / `.from`<br>`impulse.damage.apply.self` / `.others` / `.from` |
| `/impulse skill list [filter]`<br>`/impulse skill info <skillId>` | 列出已加载技能或查看触发、冷却与投递详情 | `impulse.command.skill.list`<br>`impulse.command.skill.info` |
| `/impulse skill cast <skillId> [player]`<br>`/impulse skill release [player]`<br>`/impulse skill cancel [player]` | 触发、释放或管理撤销玩家的技能动作与投射物 | `impulse.command.skill.cast.self` / `.others`<br>`impulse.command.skill.release.self` / `.others`<br>`impulse.command.skill.cancel.self` / `.others` |
| `/impulse skill cooldown get <p> <skillId>`<br>`/impulse skill cooldown adjust <p> <skillId> <dt>`<br>`/impulse skill cooldown pause\|resume <p> <skillId>`<br>`/impulse skill cooldown clear <p> [skillId]` | 查询、增减、暂停、恢复或清除技能冷却 | `impulse.command.skill.cooldown.get` / `.adjust`<br>`impulse.command.skill.cooldown.pause` / `.resume`<br>`impulse.command.skill.cooldown.clear` / `.clearall`<br>（以上均分 `.self` / `.others`） |
| `/impulse skill charges get <p> <skillId>`<br>`/impulse skill charges restore <p> <skillId> <n>` | 查询或恢复指定技能充能次数 | `impulse.command.skill.charges.get.self` / `.others`<br>`impulse.command.skill.charges.restore.self` / `.others` |
| `/impulse skill action status <p>`<br>`/impulse skill action cancel <p> <actionId>`<br>`/impulse skill action interrupt <p> <actionId> <pri>` | 查看活动动作，或按 UUID 取消/打断动作 | `impulse.command.skill.action.status.self` / `.others`<br>`impulse.command.skill.action.cancel.self` / `.others`<br>`impulse.command.skill.action.interrupt.self` / `.others` |
| `/impulse skill action interruptcategory <p> <cat> <pri>`<br>`/impulse skill action interruptall <p> <pri>`<br>`/impulse skill action block\|blocked <p> <cat> [ticks]` | 按类别/全量打断动作，或封锁/查询类别锁（`1..1200` 刻） | `impulse.command.skill.action.interruptcategory`<br>`impulse.command.skill.action.interruptall`<br>`impulse.command.skill.action.block` / `.blocked`<br>（以上均分 `.self` / `.others`） |
| `/impulse extension list` | 列出已加载的扩展模块与服务提供者 | `impulse.command.extension.list` |
| `/impulse summon list [player]`<br>`/impulse summon clear [player]` | 查看或清空全服或指定玩家的活动召唤物 | `impulse.command.summon.list.global` / `.self` / `.others`<br>`impulse.command.summon.clear.global` / `.self` / `.others` |
| `/impulse trace status`<br>`/impulse trace on [p\|*] [skill\|*] [ttl]`<br>`/impulse trace off`<br>`/impulse trace clear`<br>`/impulse trace dump [limit]` | 查看、启停、清空或导出战斗调试轨迹 | `impulse.command.trace.status`<br>`impulse.command.trace.on` / `.off` / `.clear`<br>`impulse.command.trace.dump` |

## CraftRite（别名 `/crt`） {#craftrite}

采用扁平叶节点权限。以下 6 项默认向玩家开放：`craftrite.work.preview.self`、`craftrite.work.start.self`、`craftrite.work.cancel.self`、`craftrite.work.diagnose.self`、`craftrite.rite.trigger.self`、`craftrite.claim.self`；其余默认限 OP。受 `config.yml` `features` 关闭的查询、预览、开工或仪式命令会自动隐藏并拒绝执行。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/crt help`<br>`/crt features` | 查看当前账号可用的子命令列表，或核对当前生效的运行开关与原版注册数 | 依调用者权限<br>`craftrite.features` |
| `/crt status`<br>`/crt lint`<br>`/crt reload` | 查看运行概况、校验配置或热重载非原版配方（原版变动与 `features` 改动需重启） | `craftrite.status`<br>`craftrite.lint`<br>`craftrite.reload` |
| `/crt structure list`<br>`/crt structure info <id>`<br>`/crt structure capture <id> [radius]` | 查询结构蓝图，或在世界内采集半径 `1..8` 蓝图（不覆盖已有文件） | `craftrite.structure.list`<br>`craftrite.structure.info`<br>`craftrite.structure.capture` |
| `/crt station list`<br>`/crt station info <id>`<br>`/crt station open <id> [player]` | 列出站台、查看布局参数，或为指定玩家打开工坊界面 | `craftrite.station.list`<br>`craftrite.station.info`<br>`craftrite.station.open.self` / `.others` |
| `/crt recipe list`<br>`/crt recipe info <id>`<br>`/crt recipe materials <id>` | 列出配方、查看配方详情，或在不开窗情况下查看有序排布、材料与触媒（受 `work-preview` 控制） | `craftrite.recipe.list`<br>`craftrite.recipe.info`<br>`craftrite.recipe.materials` |
| `/crt work preview`<br>`/crt work start <offer>`<br>`/crt work cancel` | 预览当前工坊并取预览号、提交预览号开工或取消加工 | `craftrite.work.preview.self`（默认 `true`）<br>`craftrite.work.start.self`（默认 `true`）<br>`craftrite.work.cancel.self`（默认 `true`） |
| `/crt work diagnose [recipe\|*] [player]` | 诊断打开工坊中不匹配或缺少的材料与准入条件 | `craftrite.work.diagnose.self`（`true`） / `.others` |
| `/crt rite inspect [player]`<br>`/crt rite trigger` | 检查视线内祭坛结构，或以主手触发 5 格内仪式 | `craftrite.rite.inspect.self` / `.others`<br>`craftrite.rite.trigger.self`（默认 `true`） |
| `/crt order inspect <uuid>`<br>`/crt order cancel <uuid>` | 查询或取消指定合成订单并退还未消耗材料 | `craftrite.order.inspect.self` / `.others`<br>`craftrite.order.cancel.self` / `.others` |
| `/crt order resolve <uuid> <rev> confirm-compensated <reason>` | 人工核实并完成外部补偿后，结案 `UNKNOWN` 订单 | `craftrite.order.resolve.global` |
| `/crt claim [player]` | 领取本人或指定玩家暂存的待交付物品 | `craftrite.claim.self`（默认 `true`） / `.others` |
| `/crt machine clear confirm` | 批量取消全部运行中机器（需加 `confirm` 确认） | `craftrite.machine.clear.global` |

## Mastery {#mastery}

[熟练度与成长](/plugins/mastery)使用 21 个精确叶节点。带玩家参数的指令支持在线名或单人原生选择器。默认对玩家开放的 7 项：`mastery.help`、`mastery.open.self`、`mastery.book.self`、`mastery.show.self`、`mastery.preview.self`、`mastery.choose.self`、`mastery.use.self`；其余默认限 OP。受 `execution` 档案模式或开关关闭的指令会自动隐藏。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/mastery help`<br>`/mastery features` | 查看可用命令帮助，或查看本服当前生效的成长档案模式与开关 | `mastery.help`（默认 `true`）<br>`mastery.features.global` |
| `/mastery open`<br>`/mastery book` | 打开成长页（无客户端时回退原版）或直接打开原版分步菜单 | `mastery.open.self`（默认 `true`）<br>`mastery.book.self`（默认 `true`） |
| `/mastery show [玩家]` | 查看本人或指定玩家的经验、等级、节点与强化次数 | `mastery.show.self`（默认 `true`） / `.others` |
| `/mastery preview <节点>` | 试算选择或变更该节点后的连带生效影响 | `mastery.preview.self`（默认 `true`） |
| `/mastery choose <节点>` | 新学节点或选入空互斥组 | `mastery.choose.self`（默认 `true`） |
| `/mastery switch <节点>` | 替换同互斥组中的旧选择 | `mastery.switch.self`（默认 `op`） |
| `/mastery revoke <节点>` | 撤销已选节点并释放点数 | `mastery.revoke.self`（默认 `op`） |
| `/mastery use <强化>` | 使用主手物品永久强化（需服主开启低价值消耗开关） | `mastery.use.self`（默认 `true`） |
| `/mastery status`<br>`/mastery reload` | 查看加载与写入积压，或重载成长定义 | `mastery.status.global`<br>`mastery.reload.global` |
| `/mastery inspect <玩家>` | 核对玩家进度、操作号、奖励与隔离状态 | `mastery.inspect.self` / `.others` |
| `/mastery set <玩家> <技能> <总经验>` | 覆盖累计经验（可能触发首次奖励） | `mastery.set.self` / `.others` |
| `/mastery resolve <玩家> <操作号> consumed\|cancel` | 核实背包扣物情况后确认或取消待决强化记录 | `mastery.resolve.self` / `.others` |
| `/mastery retry <玩家> <奖励键>` | 核对 Fortune 原单后，将 `REVIEW` 奖励重新排队 | `mastery.retry.self` / `.others` |

## Custody {#custody}

[保管与装备槽](/plugins/custody)的槽位从 `0` 编号（如 `demo:ring/0`）。`custody.use` 默认对玩家开放（含 6 项本人操作叶节点），`custody.admin` 默认授予 OP（含 9 项他人与全局叶节点）；15 个叶节点单独均为 `default: false`，可脱离分组按需单授。`resolve` 禁止自审，且 `applied` 与 `aborted` 分设独立权限。受 `features.properties` 关闭的动作会自动从命令树与帮助中隐藏。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/custody help`<br>`/custody features` | 查看可用命令帮助，或核对当前会话模式（`authoritative` / `read-only` / `disabled`）与 8 项开关 | 任一已授权限<br>`custody.features.global` |
| `/custody open` | 打开保管菜单（无配套客户端时回退原版菜单） | `custody.open.self` |
| `/custody list [页]`<br>`/custody list <玩家> [页]` | 按界面每页格数查看本人或他人槽位与待取回物品 | `custody.list.self`<br>`custody.list.others` |
| `/custody inspect <槽>`<br>`/custody inspect <玩家> <槽>` | 查看指定槽位的物品、版本与授权明细 | `custody.inspect.self`<br>`custody.inspect.others` |
| `/custody deposit <槽> [版本]`<br>`/custody withdraw <槽> [版本]` | 向空槽存入主手物品，或空手取出槽内物品 | `custody.deposit.self`<br>`custody.withdraw.self` |
| `/custody exchange <槽> [版本]` | 与主手整组物品交换（按存取方向校验存取权限） | `custody.deposit.self` / `custody.withdraw.self` |
| `/custody swap <槽一> <槽二> [版本]` | 在两个保管槽之间移动或互换整组物品 | `custody.swap.self` |
| `/custody status`<br>`/custody reload`<br>`/custody export` | 查看状态、等待在途写入后重载，或导出 Studio 清单 | `custody.status.global`<br>`custody.reload.global`<br>`custody.export.global` |
| `/custody review <玩家>` | 查看指定在线玩家的隔离凭据与未决请求 | `custody.review.others` |
| `/custody resolve <玩家> <请求UUID> applied`<br>`/custody resolve <玩家> <请求UUID> aborted` | 核实背包实际状态后提交或取消未决交换请求 | `custody.resolve.applied.others`<br>`custody.resolve.aborted.others` |

## Fortune {#fortune}

默认对玩家开放：`fortune.list`、`fortune.choose.self` 及 `history`、`receipt`、`counters`、`choices`、`settlement` 的 `.self` 权限；所有 `.others`、`.batch`、管理节点与动态入口权限 `fortune.preview.<入口键>` / `fortune.open.<入口键>` / `fortune.draw.<入口键>`（`.` 转 `~d`、`/` 转 `~s`、`:` 转 `.`）均默认限 OP。查询命令均支持 `[for <在线名|UUID|选择器>] [页]`。受 `config.yml` `features` 关闭的玩家入口命令会动态隐藏并拒绝执行。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/fortune help`<br>`/fortune list [页]`<br>`/fortune features [功能]` | 查看可用命令、列出本人可见抽取入口，或核对 15 项功能开关准入状态 | 任意可见权限<br>`fortune.list`（默认 `true`）<br>`fortune.features` |
| `/fortune preview <入口> [页]` | 静态预览奖池候选项与权重（不消耗材料或计数） | `fortune.preview.<入口键>` |
| `/fortune open <入口>` | 打开 Visor 图形抽取界面（无客户端时回退文字） | `fortune.open.<入口键>` |
| `/fortune draw <入口> <次数>` | 发起指定次数的奖池抽取 | `fortune.draw.<入口键>` |
| `/fortune choose <选择UUID> <选项> <版本>` | 提交个人待选奖励中的所选分支 | `fortune.choose.self`（默认 `true`） |
| `/fortune page <按钮> <界面版本>` | 由图形抽取页触发翻页或操作按钮 | 对应页面操作权限 |
| `/fortune history [for <目标>] [页]` | 分页查询最近 32 笔抽取订单历史 | `fortune.history.self`（`true`） / `.others` / `.batch` |
| `/fortune receipt <订单UUID> [for <目标>] [页]` | 核对指定订单的详细回执 | `fortune.receipt.self`（`true`） / `.others` / `.batch` |
| `/fortune counters <入口> [for <目标>] [页]` | 查看在指定入口的保底与计数状态 | `fortune.counters.self`（`true`） / `.others` / `.batch` |
| `/fortune choices [for <目标>] [页]` | 列出待确认的个人奖励选择项 | `fortune.choices.self`（`true`） / `.others` / `.batch` |
| `/fortune settlement <结算UUID> [for <目标>] [页]` | 查看事件结算详情与个人贡献明细 | `fortune.settlement.self`（`true`） / `.others` / `.batch` |
| `/fortune sources [页]`<br>`/fortune validate`<br>`/fortune stats`<br>`/fortune reload` | 列出掉落/事件来源、校验配置、查看队列或重载 | `fortune.sources`<br>`fortune.validate`<br>`fortune.stats`<br>`fortune.reload` |
| `/fortune inspect <订单UUID>`<br>`/fortune resume <订单UUID>` | 核查任意订单详情，或在依赖恢复后继续原订单 | `fortune.inspect`<br>`fortune.resume` |
| `/fortune resolve <订单UUID> <步骤UUID> accepted\|rejected confirm` | 人工核实后确认或终止待核对步骤 | `fortune.resolve` |

## Parcel {#parcel}

`parcel.help` 与 `parcel.use`（含 7 项本人操作叶节点）默认对玩家开放；`parcel.admin` 默认授予 OP（含只读查询、功能核对与服务信息）；全部 16 个叶节点单独均为 `default: false`。三项高危写入权限 `parcel.recover`、`parcel.return.others`、`parcel.resolve.others` **默认关闭且不包含在 `parcel.admin` 中**。筛选参数中 `*` 表示不限；受 `config.yml` `features` 关闭的子命令不会注册。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/parcel help`<br>`/parcel count` | 查看可用命令帮助，或单独查询本人当前待领订单数量（受 `features.count` 控制） | `parcel.help`（默认 `true`）<br>`parcel.count.self` |
| `/parcel open [页] [分组] [来源]`<br>`/parcel open <投递ID>` | 打开图形/原生容器收件箱，或定位指定投递订单（受 `features.inbox` 控制） | `parcel.open.self` |
| `/parcel list [页] [分组] [来源]` | 以文字列表查看本人待领记录与投递 ID | `parcel.list.self` |
| `/parcel claim <投递ID> [数量]`<br>`/parcel take <投递ID> <版本>` | 领取当前项，或按所见版本精确领取指定订单（受 `features.claim` 控制） | `parcel.claim.self` |
| `/parcel batch [页] [分组] [来源]` | 按顺序尝试领取本页全部可领订单（最多 64 次；需同时开启 `inbox` 与 `claim`） | `parcel.batch.self` |
| `/parcel status <投递ID> [目标]`<br>`/parcel receipt <领取ID> [目标]` | 核对投递订单或单次领取回执状态 | `parcel.status.self` / `.others`<br>`parcel.receipt.self` / `.others` |
| `/parcel inspect <目标> [页] [分组] [来源]` | 管理员核对目标玩家待领记录（支持在线名/选择器/UUID） | `parcel.list.others` |
| `/parcel pending [页]`<br>`/parcel info`<br>`/parcel features` | 查看全服未决/过期/待退回订单、服务存储概况，或核对运行开关（重启生效） | `parcel.pending.global`<br>`parcel.info`<br>`parcel.features` |
| `/parcel recover <投递ID>` | 恢复载荷齐全的 `STAGED` 或释放未入包 `RESERVED` 预留 | `parcel.recover`（默认 `false`） |
| `/parcel return <目标> <投递ID> <退回ID> <版本> confirm` | 申请将已接收订单的未领余量退回上游 | `parcel.return.others`（默认 `false`） |
| `/parcel resolve <目标> <投递ID> <领取ID> <入包> <掉落> confirm` | 核实实际入包数与掉落数后结案挂起领取记录 | `parcel.resolve.others`（默认 `false`） |

## Habitat {#habitat}

全部收拢至 `/habitat` 下的细粒度叶节点。一般规则：`.self` 及邀请/撤邀/移除 3 项 `.other` 权限默认对玩家开放（`default: true`）；管理与其余 `.other` / `.global` 权限默认限 OP。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/habitat help`<br>`/habitat features [filter]` | 查看当前账号可用的子命令列表，或查看 11 项功能开关的配置/生效状态与被排除事件 | 依调用者权限<br>`habitat.features` |
| `/habitat validate`<br>`/habitat reload`<br>`/habitat stats` | 校验配置、热重载运行态配置或查看活跃与静态表概况 | `habitat.validate`<br>`habitat.reload`<br>`habitat.stats` |
| `/habitat inspect [keyword]`<br>`/habitat explain [keyword]`<br>`/habitat pending [keyword]` | 查看驻留地点、名额拦截原因或未完成操作条目 | `habitat.inspect.global`<br>`habitat.explain.global`<br>`habitat.pending.global` |
| `/habitat recovery inspect`<br>`/habitat recovery retry <gen>` | 检查或重试待恢复的阶段场地构件记录 | `habitat.recovery.inspect.global`<br>`habitat.recovery.retry.global` |
| `/habitat site nearby`<br>`/habitat site inspect <site> [p]` | 查看附近活跃地点或指定地点实例状态 | `habitat.site.nearby.self`（`true`）<br>`habitat.site.inspect.self`（`true`） / `.other` |
| `/habitat event status [p] [kw]`<br>`/habitat event status global [kw]` | 查看玩家或全服的事件阶段与参与概况 | `habitat.event.status.self`（`true`） / `.other`<br>`habitat.event.status.global` |
| `/habitat event start <site> <ev> <req> <id>` | 直接发起允许 `habitat:player` 的地点事件 | `habitat.event.start.self`（`true`） |
| `/habitat event withdraw <site> <ev> <round>`<br>`/habitat event resume <site> <ev> <round>` | 退出当前轮次或在宽限期内恢复参战身份 | `habitat.event.withdraw.self`（`true`）<br>`habitat.event.resume.self`（`true`） |
| `/habitat enrollment start <ev> <reqId>`<br>`/habitat enrollment preview <eid>` | 发起独立报名召集或预览当前名单与难度档位 | `habitat.enrollment.start.self`（`true`）<br>`habitat.enrollment.preview.self`（`true`） |
| `/habitat enrollment invite <eid> <p> <ver> <req>`<br>`/habitat enrollment revoke <eid> <p> <ver> <req>`<br>`/habitat enrollment remove <eid> <p> <ver> <req>` | 发起人邀请同行者、撤回邀请或移除已同意成员 | `habitat.enrollment.invite.other`（`true`）<br>`habitat.enrollment.revoke.other`（`true`）<br>`habitat.enrollment.remove.other`（`true`） |
| `/habitat enrollment accept <eid> <inv> <ver> <req>`<br>`/habitat enrollment decline <eid> <inv> <ver> <req>` | 受邀者接受或拒绝定向邀请 | `habitat.enrollment.accept.self`（`true`）<br>`habitat.enrollment.decline.self`（`true`） |
| `/habitat enrollment join\|leave <eid> <ver> <req>`<br>`/habitat enrollment confirm\|cancel <eid> <ver> <req>` | 公开报名加入/退出，或由发起人确认开战/取消召集 | `habitat.enrollment.join` / `.leave.self`（`true`）<br>`habitat.enrollment.confirm` / `.cancel.self`（`true`） |
| `/habitat use inspect <site> <use> [p]`<br>`/habitat use receipt <site> <use> <req> [p]`<br>`/habitat use claim <site> <use> <cyc> <rev> <req>` | 查看周期个人使用状态、回执或领取当期使用机会 | `habitat.use.inspect.self`（`true`） / `.other`<br>`habitat.use.receipt.self`（`true`） / `.other`<br>`habitat.use.claim.self`（`true`） |
| `/habitat component inspect [p\|global]`<br>`/habitat component interact <gen> <rev> <req>` | 查看当前阶段场地构件或交互切换构件状态 | `habitat.component.inspect.self`（`true`） / `.other` / `.global`<br>`habitat.component.interact.self`（`true`） |

## Strata {#strata}

所有服内指令均默认限 OP，接收带命名空间的完整资源 ID（离线验证与矿脉基底提取使用配套 CLI，见 [Strata 预验收与激活](/plugins/strata-deploy)）。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/strata help [op]` | 列出当前账号有权的 Strata 指令 | 依调用者权限 |
| `/strata status` | 查看当前生效数据包摘要、版本与运行状态（空配置为 `EMPTY`） | `strata.status` |
| `/strata validate` | 在线校验 `plugins/Strata` 磁盘配置（不改动运行中世界） | `strata.validate` |
| `/strata prepare` | 预编译候选数据包并输出校验摘要（需重启生效） | `strata.prepare` |
| `/strata inspect biome <id>`<br>`/strata inspect ore <id>`<br>`/strata inspect structure <id>`<br>`/strata inspect dimension <id>`<br>`/strata inspect static <id>` | 查看对应群系、矿脉、结构、维度或 Habitat 静态物种表的编译摘要 | `strata.inspect.biome`<br>`strata.inspect.ore`<br>`strata.inspect.structure`<br>`strata.inspect.dimension`<br>`strata.inspect.static` |
| `/strata border get <dimension>` | 查看指定维度当前生效的边界配置 | `strata.border.get` |
| `/strata distribution <struct> <dim> <r>` | 推算方形半径（`1..4096` 区块，上限 `65,536` 网格点）内候选结构分布 | `strata.distribution` |
| `/strata verification` | 查看当前包的预验收凭据与外部依赖核对结果 | `strata.verification` |

## MythAttr（别名 `/ma`） {#mythattr}

`mythattr.hud.self` 默认对玩家开放；管理分组与叶节点均默认授予 OP（`mythattr.admin` → `mythattr.help` + `mythattr.inspect` + `mythattr.manage`，`mythattr.manage` → `mythattr.reload` + `mythattr.mutate`）。带实体参数的指令按实际目标细分 `.self` 与 `.others`。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/mythattr help`<br>`/mythattr features [explain <feature>]`<br>`/mythattr lint`<br>`/mythattr reload` | 查看帮助、核对/解释 `execution` 与 `storage` 开关（重启生效）、校验配置或异步重载 | `mythattr.help`<br>`mythattr.features.view` / `.explain`<br>`mythattr.lint`<br>`mythattr.reload` |
| `/mythattr status [entity]` | 查看全局运行概览或指定实体的 Buff、标签与资源摘要 | `mythattr.status`<br>`mythattr.status.self` / `.others` |
| `/mythattr stat list`<br>`/mythattr stat explain <entity> <stat>`<br>`/mythattr stat set <entity> <stat> <v>`<br>`/mythattr stat reset <entity> <stat>` | 列出属性定义、拆解属性明细，或设置/重置基础值 | `mythattr.stat.list`<br>`mythattr.stat.explain.self` / `.others`<br>`mythattr.stat.set.self` / `.others`<br>`mythattr.stat.reset.self` / `.others` |
| `/mythattr resource list [entity]`<br>`/mythattr resource set\|add <e> <res> <v>`<br>`/mythattr resource ratio\|charge <e> <res> <v>`<br>`/mythattr resource batch <e> <costs>`<br>`/mythattr resource fill <e> [res]` | 查询、设置、增减、按比例调整、扣费、原子批扣或补满资源 | `mythattr.resource.list` / `.self` / `.others`<br>`mythattr.resource.set` / `.add`<br>`mythattr.resource.ratio` / `.charge`<br>`mythattr.resource.batch`<br>`mythattr.resource.fill` / `.fillall`（均分 `.self`/`.others`） |
| `/mythattr buff list [entity]`<br>`/mythattr buff apply <e> <buff> [n] [ticks]`<br>`/mythattr buff remove <e> <buff>`<br>`/mythattr buff clear <e>`<br>`/mythattr buff withdraw <e> <buff> <src>`<br>`/mythattr buff dispel <e> <tag>` | 列出、施加、移除、清空、按来源撤回或按标签驱散 Buff | `mythattr.buff.list` / `.self` / `.others`<br>`mythattr.buff.apply.self` / `.others`<br>`mythattr.buff.remove.self` / `.others`<br>`mythattr.buff.clear.self` / `.others`<br>`mythattr.buff.withdraw.self` / `.others`<br>`mythattr.buff.dispel.self` / `.others` |
| `/mythattr tag list <entity>`<br>`/mythattr tag add <entity> <tag>`<br>`/mythattr tag remove <entity> <tag>`<br>`/mythattr tag clear <entity>` | 查看、授予或撤销命令来源的实体自定义标签 | `mythattr.tag.list.self` / `.others`<br>`mythattr.tag.add.self` / `.others`<br>`mythattr.tag.remove.self` / `.others`<br>`mythattr.tag.clear.self` / `.others` |

## Charter（别名 `/cht`） {#charter}

保留 `charter.admin`（默认 OP）作为总分组。以下 11 项默认对玩家开放（`default: true`）：`charter.help`、`charter.menu`、`charter.status.self`、`charter.capability.explain.self`、`charter.achievement.list.self`、`charter.achievement.progress.self`、`charter.achievement.missing.self`、`charter.achievement.visibility.self`、`charter.advancement.progress.self`、`charter.advancement.refresh.self`、`charter.hints.self`；其余叶节点及所有 `.others`、`.batch`、`.global` 默认限 OP。多目标批量命令在 `.self`/`.others` 之外还需 `.batch`。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/charter help`<br>`/charter features`<br>`/charter menu [成就ID]` | 查看帮助、核对 `execution` 档案模式与开关，或打开成就菜单/查看本人可见成就详情 | `charter.help`（默认 `true`）<br>`charter.features.view`<br>`charter.menu`（默认 `true`） |
| `/charter status [player]` | 查看全局概况或指定玩家的成就摘要 | `charter.status.global`<br>`charter.status.self`（`true`） / `.others` |
| `/charter lint`<br>`/charter reload` | 检查前置环、`exports.yml` 与配置语法，或异步重载成就与共享字段配置 | `charter.lint.global`<br>`charter.reload.global` |
| `/charter definition list [cat]`<br>`/charter first get <id> [period]` | 列出全服成就定义（含隐藏项）或查询全服首次记录 | `charter.definition.read.global`<br>`charter.first.read.global` |
| `/charter explain <p> <node> [world]` | 查询某项游戏资格的最终判定结果与来源 | `charter.capability.explain.self`（`true`） / `.others` |
| `/charter user grant <p> <node> [ttl] [w]`<br>`/charter user deny <p> <node> [ttl] [w]`<br>`/charter user revoke <p> <node> [w]` | 授予、拒绝或撤销玩家直接资格（支持 `30s`/`5m`/`1h`/`7d` 与世界范围） | `charter.capability.grant.self` / `.others` / `.batch`<br>`charter.capability.deny.self` / `.others` / `.batch`<br>`charter.capability.revoke.self` / `.others` / `.batch` |
| `/charter achievement list <p> [cat]`<br>`/charter achievement progress <p> [id]`<br>`/charter achievement missing <p> <id>`<br>`/charter achievement visibility <p> <id>` | 查询玩家可见成就、条件进度、缺失条件与揭示状态 | `charter.achievement.list.self`（`true`） / `.others`<br>`charter.achievement.progress.self`（`true`） / `.others`<br>`charter.achievement.missing.self`（`true`） / `.others`<br>`charter.achievement.visibility.self`（`true`） / `.others` |
| `/charter achievement add <p> <id> <crit> <n>`<br>`/charter achievement complete <p> <id>`<br>`/charter achievement reset <p> <id>`<br>`/charter achievement offline <uuid> <id>` | 推进条件计数、人工补完、重置进度或查离线玩家记录 | `charter.achievement.add.self` / `.others` / `.batch`<br>`charter.achievement.complete.self` / `.others` / `.batch`<br>`charter.achievement.reset.self` / `.others` / `.batch`<br>`charter.achievement.offline.others` |
| `/charter advancement progress <p> <id>`<br>`/charter advancement refresh <p>` | 查看原版进度引用明细或刷新原版进度状态 | `charter.advancement.progress.self`（`true`） / `.others`<br>`charter.advancement.refresh.self`（`true`） / `.others` / `.batch` |
| `/charter receipt lookup <p> <receipt>`<br>`/charter receipt lookup uuid <uuid> <receipt>` | 核对成就进度可靠入账回执 | `charter.receipt.lookup.self` / `.others` |
| `/charter hints <p> [on\|off]` | 查询或开关玩家的成就提示播报 | `charter.hints.self`（`true`） / `.others` / `.batch` |

## Lineage（别名 `/lin`） {#lineage}

仅 `lineage.admin` 默认授予 OP；分组节点 `lineage.inspect`、`lineage.manage`、`lineage.mutate` 与所有叶节点默认均为 `false`（经 `lineage.admin` 继承，也可按需单授叶节点）。权限构造统一遵循 `lineage.<命令路径>[.persistent|.all][.both].<self|others|global>`（仅 `lineage.help` 与 `lineage.reload` 无范围后缀）；单向授权不连带 `.both`，临时授权不连带 `.persistent` 或 `.all`。临时写入支持 `ticks=N` 有效期。

| 指令 | 作用 | 权限范围 |
| --- | --- | --- |
| `/lineage help`<br>`/lineage reload` | 查看可用命令树，或热重载 `config.yml` 与 `factions.yml` | `lineage.help`<br>`lineage.reload` |
| `/lineage status`<br>`/lineage lint` | 查看配置版本、阵营与持久化状态，或检查引用冲突 | `lineage.status.global`<br>`lineage.lint.global` |
| `/lineage explain <src> <dst>`<br>`/lineage effective <src> <dst> [respond]` | 查看静态关系依据，或含主动敌意的动态结果 | `lineage.explain.self` / `.others`<br>`lineage.effective.self` / `.others` |
| `/lineage tree [node]`<br>`/lineage owner info <node>`<br>`/lineage owner path <node>` | 查看归属子树、实时/历史归属状态与完整路径 | `lineage.tree.self` / `.others`<br>`lineage.owner.info.self` / `.others`<br>`lineage.owner.path.self` / `.others` |
| `/lineage owner set <child> <parent> [mode]`<br>`/lineage owner clear <child>`<br>`/lineage owner reclaim <child>` | 挂载、解除或回收实体归属边（`CASCADE` / `DETACH_KEEP_ROOT`） | `lineage.owner.set.others`<br>`lineage.owner.clear.others`<br>`lineage.owner.reclaim.others` |
| `/lineage relation get <src> <dst>`<br>`/lineage relation set <src> <dst> <态度> [...]`<br>`/lineage relation clear <src> <dst> [...]` | 查询、设置或清除归属根间定向/双向关系 | `lineage.relation.get.self` / `.others`<br>`lineage.relation.set[.persistent][.both].others`<br>`lineage.relation.clear[.persistent\|.all][.both].others` |
| `/lineage hostility get <src> <dst>`<br>`/lineage hostility set <src> <dst> [both] [ticks=N]`<br>`/lineage hostility clear <src> <dst> [both]` | 查询、声明或清除节点间临时主动敌意 | `lineage.hostility.get.self` / `.others`<br>`lineage.hostility.set[.both].others`<br>`lineage.hostility.clear[.both].others` |
| `/lineage layer list`<br>`/lineage layer info <layer>`<br>`/lineage layer set <id> <序号> [track]`<br>`/lineage layer remove <layer> [track]` | 查询、注册或注销关系层 | `lineage.layer.list.global` / `.info.global`<br>`lineage.layer.set[.persistent].global`<br>`lineage.layer.remove[.persistent\|.all].global` |
| `/lineage faction list`<br>`/lineage faction info <id>`<br>`/lineage faction set <id> [...]`<br>`/lineage faction remove <id> [track]` | 查询、声明或移除阵营定义 | `lineage.faction.list.global` / `.info.global`<br>`lineage.faction.set[.persistent].global`<br>`lineage.faction.remove[.persistent\|.all].global` |
| `/lineage faction assign <node> <faction> [...]`<br>`/lineage faction clear <node> [...]` | 为归属根绑定或清除阵营 | `lineage.faction.assign[.persistent].self` / `.others`<br>`lineage.faction.clear[.persistent\|.all].self` / `.others` |
| `/lineage diplomacy get <src> <dst>`<br>`/lineage diplomacy set <src> <dst> <态度> [track]`<br>`/lineage diplomacy clear <src> <dst> [track]` | 查询、设置或清除阵营间单向外交 | `lineage.diplomacy.get.global`<br>`lineage.diplomacy.set[.persistent].global`<br>`lineage.diplomacy.clear[.persistent\|.all].global` |
| `/lineage group list [layer]`<br>`/lineage group info <group> [layer]`<br>`/lineage group join <group> <node> [...]`<br>`/lineage group leave <group> <node> [...]` | 查看友方组，或将归属根加入/移出友方组 | `lineage.group.list.global` / `.info.global`<br>`lineage.group.join[.persistent].self` / `.others`<br>`lineage.group.leave[.persistent\|.all].self` / `.others` |
| `/lineage context list`<br>`/lineage context info\|explain <id> [...]`<br>`/lineage context create\|close <id> [...]`<br>`/lineage context member\|remove\|edge <id> [...]` | 管理单场临时上下文、成员与局部有向边 | `lineage.context.<子操作>.global` |

## Tenon（别名 `/tn`） {#tenon}

全部节点默认授予 OP（`tenon.admin` 汇总 `tenon.inspect` 与 `tenon.catalog.export`，`tenon.inspect` 汇总全部只读叶节点）。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/tenon help` | 查看可用命令帮助 | `tenon.help` |
| `/tenon status` | 查看全局运行状态、线程预算与刻尾借时 | `tenon.status` |
| `/tenon host list`<br>`/tenon host info <host>` | 列出已接入的生态插件，或查看指定插件调度统计 | `tenon.host.list`<br>`tenon.host.info` |
| `/tenon data`<br>`/tenon sync` | 查看共享存储后端与跨服同步通道状态 | `tenon.data`<br>`tenon.sync` |
| `/tenon conditions`<br>`/tenon conditions info <id>` | 列出已加载共享命名条件，或查看展开表达式详情 | `tenon.conditions`<br>`tenon.conditions.info` |
| `/tenon catalog export` | 异步导出全服公开数据源目录供 Studio 离线排版 | `tenon.catalog.export` |

## Visor（别名 `/vs`） {#visor}

分组节点 `visor.admin`、`visor.player`、`visor.inspect`、`visor.manage` 默认均为 `false`（实际授权以各叶节点为准）。下表标注为「默认 `true`」的本人叶节点及 `visor.help.global` 默认向玩家开放，其余叶节点默认限 OP。直接输入 `/visor` 时，拥有 `visor.menu.self` 的玩家会打开导航菜单。

| 指令 | 作用 | 权限节点 |
| --- | --- | --- |
| `/visor help` | 查看当前账号可用的命令帮助 | `visor.help.global`（默认 `true`） |
| `/visor menu`<br>`/visor guide`<br>`/visor back` | 打开导航菜单、本服帮助或返回上一页 | `visor.menu.self`（默认 `true`）<br>`visor.guide.self`（默认 `true`）<br>`visor.back.self`（默认 `true`） |
| `/visor open <page>`<br>`/visor entry <id>` | 打开公共 2D 页面或触发指定导航入口 | `visor.open.self`（默认 `true`）<br>`visor.entry.self`（默认 `true`） |
| `/visor page <source> <prev\|next\|current\|n>` | 在当前打开窗口内切换动态列表页码 | `visor.page.self`（默认 `true`） |
| `/visor choice select\|deselect <key>`<br>`/visor choice clear\|preview\|back\|cancel`<br>`/visor choice confirm\|undo <request>` | 控制当前窗口内的跨页选择、预览确认与撤回会话 | `visor.choice.<子动作>.self`（默认 `true`） |
| `/visorhud`<br>`/visorkeys`<br>`/visorstyle` | 客户端调整 HUD 布局、快捷键或切换样式主题 | 已连接客户端的玩家 |
| `/visor status [player]` | 查看全局概况或指定玩家的客户端连接状态 | `visor.status.global`<br>`visor.status.self` / `.others` |
| `/visor lint`<br>`/visor reload` | 校验样式与配置一致性，或重载 `styles/` 与 `hud.yml` | `visor.lint.global`<br>`visor.reload.global` |
| `/visor lease list [player]`<br>`/visor lease clear <player>` | 查看或清空玩家的快捷键租约占用 | `visor.lease.list.global` / `.self` / `.others`<br>`visor.lease.clear.self` / `.others` |
| `/visor screen list [player]`<br>`/visor screen close <p> [screenId]`<br>`/visor screen refresh <p> [screenId]` | 查看、关闭或强制刷新玩家当前自定义界面 | `visor.screen.list.global` / `.self` / `.others`<br>`visor.screen.close.self` / `.others`<br>`visor.screen.refresh.self` / `.others` |
| `/visor overlay list [player]` | 查看已挂载的 HUD 覆层列表 | `visor.overlay.list.global` / `.self` / `.others` |
| `/visor binding list <player>`<br>`/visor binding inspect <player> <key>` | 查看玩家已发布的数据绑定与实时值 | `visor.binding.list.self` / `.others`<br>`visor.binding.inspect.self` / `.others` |
| `/visor style list`<br>`/visor style status [player]`<br>`/visor style policy <locked\|preset_only\|surface_mix>` | 查看样式包清单、玩家主题偏好或调整全局换肤策略 | `visor.style.list.global`<br>`visor.style.status.global` / `.self` / `.others`<br>`visor.style.policy.global` |
| `/visor style apply <p> <preset>`<br>`/visor style variant <p> <surface> <var>`<br>`/visor style reset <p> [surface]` | 应用预设主题、切换单界面变体或重置样式偏好 | `visor.style.apply.self`（`true`） / `.others`<br>`visor.style.variant.self`（`true`） / `.others`<br>`visor.style.reset.self`（`true`） / `.others` |

## Parallax（别名 `/px`） {#parallax}

权限均默认授予 OP：`parallax.admin` → `parallax.inspect` + `parallax.manage`；也可单独授予 `parallax.command.*` 叶节点。观众范围后缀分 `world`、`self`、`others`、`batch`（`audience` 另含 `none`）；实例归属后缀分 `self` / `others`。`audience.*`（条件摆放诊断）无 `.self`/`.others` 后缀，其中 `list`/`inspect`/`explain`/`stats` 归属 `parallax.inspect`，仅 `refresh` 归属 `parallax.manage`，`<玩家>` 仅接受单名对执行者可见的在线玩家。`/px` 或 `/px help` 自动列出当前账号可用指令。

| 指令 | 作用 | 权限节点（均带前缀 `parallax.command.`） |
| --- | --- | --- |
| `/parallax status [player]` | 查看全局运行概况或指定玩家的握手与挂载状态 | `status.global` / `.self` / `.others` |
| `/parallax audience list`<br>`/parallax audience inspect <摆放> <玩家>`<br>`/parallax audience explain <摆放> <玩家>`<br>`/parallax audience refresh <玩家>`<br>`/parallax audience stats` | 列出条件摆放组、查看或只读解释某玩家的条件分支命中结果、主动重算玩家条件，或查看全局观众路由计数 | `audience.list`<br>`audience.inspect`<br>`audience.explain`<br>`audience.refresh`（属 `manage`）<br>`audience.stats` |
| `/parallax lint`<br>`/parallax reload` | 校验配置、条件摆放、Tenon 条件引用、作品版本隔离与预算，或重载目录与静态摆放 | `lint`<br>`reload` |
| `/parallax effect list [页]`<br>`/parallax effect info <作品>` | 列出已加载作品，或查看默认时长、公开字段与段落 | `effect.list`<br>`effect.info` |
| `/parallax play <作品> [选项]`<br>`/parallax play <作品> [选项] save <名称>` | 临时播放特效，或创建重启后恢复的命名持久摆放 | `play.world` / `.self` / `.others` / `.batch`<br>`save.world` / `.self` |
| `/parallax stop <目标> [drain]` | 立即停止（或 `drain` 播完尾段）单个、`@mine` 或 `@all` | `stop.self` / `.others` / `.batch` / `.global`<br>`drain.self` / `.others` / `.batch` / `.global` |
| `/parallax instance list [页]`<br>`/parallax instance info <id> [系统]` | 列出授权范围内实例，或查看状态、参数与事件字段 | `instance.list.self` / `.others`<br>`instance.info.self` / `.others` |
| `/parallax instance move <id> <坐标>`<br>`/parallax instance follow <id> <实体>`<br>`/parallax instance detach <id>` | 改固定起点、换跟随目标或原地定格排空尾段 | `instance.move.self` / `.others`<br>`instance.follow.self` / `.others`<br>`instance.detach.self` / `.others` |
| `/parallax instance target <id> <目标\|clear>`<br>`/parallax instance param <id> <名> <值>`<br>`/parallax instance emit <id> <事件>` | 修改终点参数、热调公开参数或推送出生事件 | `instance.target.set` / `.clear`（分 `.self`/`.others`）<br>`instance.param.self` / `.others`<br>`instance.emit.self` / `.others` |
| `/parallax instance section <id> jump\|queue <段>`<br>`/parallax instance pause\|resume\|restart <id>`<br>`/parallax instance speed <id> <倍率>`<br>`/parallax instance delete <id>` | 切换段落、暂停/恢复/重启、调速或删除持久摆放 | `instance.section.jump` / `.queue`<br>`instance.pause` / `.resume` / `.restart`<br>`instance.speed` / `.delete`（均分 `.self`/`.others`） |
| `/parallax instance audience <id> <world\|none\|to 玩家>` | 实时替换临时实例的观众名单并保留进度 | `instance.audience.<self\|others>.<范围>` |
| `/parallax number show <范围> at <x y z> radius <r> for <t> <值> ...` | 推送世界空间飘字（后接 `<RRGGBB> <缩放> <小数位>`，时长 `1..1200` 刻） | `number.show.world` / `.self` / `.others` / `.batch` |
| `/parallax environment start <范围> ...`<br>`/parallax environment update\|stop <id> ...`<br>`/parallax environment audience <id> <范围>`<br>`/parallax environment clear` | 创建、更新、改观众、停止或清空命令行球形局部环境 | `environment.start.<范围>`<br>`environment.update` / `.stop`（分 `.self`/`.others`）<br>`environment.audience.<范围>` / `environment.clear` |
| `/parallax post start <范围> ...`<br>`/parallax post update\|stop <id> ...`<br>`/parallax post audience <id> <范围>`<br>`/parallax post clear` | 创建、更新、改观众、停止或清空命令行镜头后处理 | `post.start.<范围>`<br>`post.update` / `.stop`（分 `.self`/`.others`）<br>`post.audience.<范围>` / `post.clear` |
