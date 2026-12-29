---
title: 指令与权限大全
prev:
  text: 从零配置综合示例
  link: /guide/workflow
next:
  text: Crucible · 创建物品
  link: /plugins/crucible
---

# 指令与权限大全

这里汇总 15 个组件的精确指令与权限节点。带目标参数的命令普遍支持在线玩家名或原生目标选择器（使用选择器时需持有 `minecraft.command.selector`）；服务端解析出实际目标后按本人（`.self`）或他人（`.others` / `.other`）复核权限，控制台须显式指定目标并具备他人权限。所有叶节点均可单独授予，不额外连带同级操作。

## Crucible（别名 `/crc`） {#crucible}

仅 `crucible.admin` 默认授予 OP；分组节点 `crucible.inspect`、`crucible.manage` 及全部叶节点默认均为 `false`（经 `crucible.admin` 继承，也可按需单授叶节点）。可选 `[slot]` 支持主副手、护甲槽或 `namespace:group/index` 扩展槽。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/crucible help` | 查看当前账号可用的指令帮助 | `crucible.command.help` |
| `/crucible status [player]` | 查看全局运行状态或指定玩家的装备生效概况 | `crucible.command.status.global` / `.self` / `.others` |
| `/crucible inspect [player]` | 查看玩家原版与扩展槽位装备版本、形态帧、冲突与同步明细 | `crucible.command.inspect.self` / `.others` |
| `/crucible lint` | 检查 `items/`、`qualities/`、`affixes/`、`sets/` 与跨插件引用 | `crucible.command.lint` |
| `/crucible reload` | 重新加载全部配置并刷新在线玩家装备 | `crucible.command.reload` |
| `/crucible item list [filter]` | 列出可发放的物品 ID（支持子串筛选） | `crucible.command.item.list` |
| `/crucible item info <itemId>` | 查看模板继承、版本、组件、形态与属性信息 | `crucible.command.item.info` |
| `/crucible item give <player> <itemId> [amount]` | 发放自定义物品（`1..640`，默认 `1`） | `crucible.command.item.give.self` / `.others` |
| `/crucible item instance [player] [slot]` | 查看单件物品的 UUID、模板版本、计数与来源明细 | `crucible.command.item.instance.self` / `.others` |
| `/crucible item upgrade <targetItemId> [player] [slot]` | 保留原件数据将原版槽位单件升级为目标模板 | `crucible.command.item.upgrade.self` / `.others` |
| `/crucible item state <state> [player] [slot]` | 切换物品形态并同步属性与技能 | `crucible.command.item.state.self` / `.others` |
| `/crucible item frame <frame\|next\|prev> [player] [slot]` | 设置或步进物品的序列帧索引 | `crucible.command.item.frame.self` / `.others` |
| `/crucible item param set\|reset <key> [value] [player] [slot]` | 覆写或重置单件数值参数并刷新 Lore | `crucible.command.item.param.set\|reset.self` / `.others` |
| `/crucible item refresh [player]` | 扫描并重绘玩家背包内的所有 Crucible 物品 | `crucible.command.item.refresh.self` / `.others` |
| `/crucible modifier list\|set\|remove ... [player] [slot]` | 查看、设置或移除单件具名属性/参数/标签来源 | `crucible.command.modifier.list\|set\|remove.self` / `.others` |
| `/crucible affix list` | 列出已加载词条定义 | `crucible.command.affix.list` |
| `/crucible affix add\|remove\|reroll ... [player] [slot]` | 为单件添加、移除或重抽随机词条 | `crucible.command.affix.add\|remove\|reroll.self` / `.others` |
| `/crucible quality list` | 列出已加载品质定义 | `crucible.command.quality.list` |
| `/crucible quality set\|clear [id] [player] [slot]` | 设置或清除单件品质来源 | `crucible.command.quality.set\|clear.self` / `.others` |
| `/crucible counter get\|set\|add\|consume\|reset <key> ... [player] [slot]` | 查询或变更单件计数器数值 | `crucible.command.counter.get\|set\|add\|consume\|reset.self` / `.others` |
| `/crucible signature get\|set\|clear [signer] [player] [slot]` | 读取、写入或清除单件署名 | `crucible.command.signature.get\|set\|clear.self` / `.others` |
| `/crucible set list` | 列出已加载的套装与形态组规则 | `crucible.command.set.list` |
| `/crucible set inspect [player]` | 查看玩家当前命中的套装与形态组来源 | `crucible.command.set.inspect.self` / `.others` |

## Impulse（别名 `/imp`） {#impulse}

除 `impulse.input` 默认为 `false`（按需授予玩家）外，其余管理与叶节点均默认授予 OP（`impulse.admin` 汇总 `impulse.inspect`、`impulse.manage`、`impulse.reload` 及伤害权限）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/impulseinput <binding>` | 请求本人已装备按键或已协商的 `visor:<key>` 技能 | `impulse.input` |
| `/impulse help` | 查看可用指令帮助 | `impulse.inspect` 或任一叶节点 |
| `/impulse status [player]` | 查看全局运行状态或指定玩家的动作诊断 | `impulse.command.status.global` / `.self` / `.others` |
| `/impulse lint` | 校验磁盘配置是否合法（不影响当前运行配置） | `impulse.command.lint` |
| `/impulse reload` | 重新加载全部技能、攻击模板、规则、行为与扩展 | `impulse.reload` |
| `/impulse damage sim <victim> <amount> [from <attacker>] [tags <tags...>]` | 试算一次自定义伤害结果（指定他人为攻击者另需 `.from`） | `impulse.damage.simulate.self` / `.others`（+ `.from`） |
| `/impulse damage apply <victim> <amount> [from <attacker>] [tags <tags...>]` | 发起一次真实伤害结算（指定他人为攻击者另需 `.from`） | `impulse.damage.apply.self` / `.others`（+ `.from`） |
| `/impulse skill list [filter]` / `info <skillId>` | 列出已加载技能或查看触发、冷却、投递与来源详情 | `impulse.command.skill.list` / `.info` |
| `/impulse skill cast <skillId> [player]` / `release [player]` / `cancel [player]` | 触发、释放或取消玩家的技能动作与投射物 | `impulse.command.skill.cast\|release\|cancel.self` / `.others` |
| `/impulse skill cooldown get\|adjust\|pause\|resume <player> <skillId> [delta]` | 查询、增减、暂停或恢复指定技能冷却 | `impulse.command.skill.cooldown.get\|adjust\|pause\|resume.self` / `.others` |
| `/impulse skill cooldown clear <player> [skillId]` | 清除指定技能或全部技能冷却 | `impulse.command.skill.cooldown.clear\|clearall.self` / `.others` |
| `/impulse skill charges get\|restore <player> <skillId> [count]` | 查询或补充技能充能层数 | `impulse.command.skill.charges.get\|restore.self` / `.others` |
| `/impulse skill action status <player>` | 查看玩家当前活动动作与类别封锁状态 | `impulse.command.skill.action.status.self` / `.others` |
| `/impulse skill action cancel\|interrupt <player> <actionId> [priority]` | 取消或按优先级打断指定活动动作 | `impulse.command.skill.action.cancel\|interrupt.self` / `.others` |
| `/impulse skill action interruptcategory\|interruptall <player> [category] <priority>` | 按类别或全量打断活动动作 | `impulse.command.skill.action.interruptcategory\|interruptall.self` / `.others` |
| `/impulse skill action block\|blocked <player> <category> [ticks]` | 封锁（`1..1200` 刻）或查询指定动作类别封锁状态 | `impulse.command.skill.action.block\|blocked.self` / `.others` |
| `/impulse extension list` | 列出已加载的扩展模块 | `impulse.command.extension.list` |
| `/impulse summon list\|clear [player]` | 查看或清空全服或指定玩家的活动召唤物 | `impulse.command.summon.list\|clear.global` / `.self` / `.others` |
| `/impulse trace status\|on\|off\|clear\|dump` | 开关、清空或导出战斗调试轨迹 | `impulse.command.trace.status\|on\|off\|clear\|dump` |

## CraftRite（别名 `/crt`） {#craftrite}

采用扁平叶节点权限。以下 6 项默认向玩家开放：`craftrite.work.preview.self`、`craftrite.work.start.self`、`craftrite.work.cancel.self`、`craftrite.work.diagnose.self`、`craftrite.rite.trigger.self`、`craftrite.claim.self`；其余默认限 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/crt help` | 查看当前账号可用的子命令列表 | 依调用者权限 |
| `/crt status` / `/crt lint` / `/crt reload` | 查看状态、校验配置或热重载非原版配方（原版配方变动需重启） | `craftrite.status` / `.lint` / `.reload` |
| `/crt structure list\|info <id>` / `capture <id> [radius]` | 查询结构蓝图，或在世界内采集半径 `1..8` 蓝图（不覆盖已有文件） | `craftrite.structure.list` / `.info` / `.capture` |
| `/crt station list\|info <id>` | 列出工坊站台或查看槽位与运行参数 | `craftrite.station.list` / `.info` |
| `/crt station open <id> [player]` | 为自己或指定玩家打开工坊界面 | `craftrite.station.open.self` / `.others` |
| `/crt recipe list\|info <id>` | 查看配方模式、耗时、批量上限与结果分支 | `craftrite.recipe.list` / `.info` |
| `/crt work preview` | 查看本人当前打开工坊的预览详情与预览编号 | `craftrite.work.preview.self`（默认 `true`） |
| `/crt work start <offer>` / `cancel` | 提交当前预览编号开工或取消本人当前工坊订单 | `craftrite.work.start.self` / `.cancel.self`（默认 `true`） |
| `/crt work diagnose [recipe\|*] [player]` | 诊断当前打开工坊无法匹配或缺少的材料与条件 | `craftrite.work.diagnose.self`（默认 `true`） / `.others` |
| `/crt rite inspect [player]` | 检查准星指向的祭坛结构与匹配仪式 | `craftrite.rite.inspect.self` / `.others` |
| `/crt rite trigger` | 对准星指向的祭坛核心执行仪式触发 | `craftrite.rite.trigger.self`（默认 `true`） |
| `/crt order inspect\|cancel <uuid>` | 查询或取消指定合成订单并退还未消耗材料 | `craftrite.order.inspect\|cancel.self` / `.others` |
| `/crt order resolve <uuid> <rev> confirm-compensated <reason>` | 人工核实并完成外部补偿后，结案异常挂起记录 | `craftrite.order.resolve.global` |
| `/crt claim [player]` | 领取本人或指定玩家暂存的待交付物品 | `craftrite.claim.self`（默认 `true`） / `.others` |
| `/crt machine clear confirm` | 批量取消全部运行中机器（需加 `confirm` 确认） | `craftrite.machine.clear.global` |

## Mastery {#mastery}

[熟练度与成长](/plugins/mastery)使用 20 个精确叶节点。带玩家参数的指令均支持在线玩家名或单人原生选择器。默认对玩家开放的 7 项：`mastery.help`、`mastery.open.self`、`mastery.book.self`、`mastery.show.self`、`mastery.preview.self`、`mastery.choose.self`、`mastery.use.self`；其余默认限 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/mastery help` | 查看可用命令帮助 | `mastery.help`（默认 `true`） |
| `/mastery open` / `/mastery book` | 打开天赋页（无客户端时回退原版菜单）或直接打开原版分步确认菜单 | `mastery.open.self` / `mastery.book.self`（默认 `true`） |
| `/mastery show [玩家]` | 查看本人或指定玩家的经验、等级、节点与强化次数 | `mastery.show.self`（默认 `true`） / `mastery.show.others` |
| `/mastery preview <节点>` | 试算选择或变更该节点后的连带生效影响 | `mastery.preview.self`（默认 `true`） |
| `/mastery choose <节点>` | 新学节点或选入空互斥组 | `mastery.choose.self`（默认 `true`） |
| `/mastery switch <节点>` | 替换同互斥组中的旧选择 | `mastery.switch.self`（默认 `op`） |
| `/mastery revoke <节点>` | 撤销已选节点 | `mastery.revoke.self`（默认 `op`） |
| `/mastery use <强化>` | 使用主手物品永久强化（需服主开启 `allow-low-value-use`） | `mastery.use.self`（默认 `true`） |
| `/mastery status` / `/mastery reload` | 查看加载、写入积压或重载成长定义 | `mastery.status.global` / `mastery.reload.global` |
| `/mastery inspect <玩家>` | 核对玩家进度、操作号与奖励状态 | `mastery.inspect.self` / `.others` |
| `/mastery set <玩家> <熟练度> <总经验>` | 覆盖累计经验（可能触发首次奖励） | `mastery.set.self` / `.others` |
| `/mastery resolve <玩家> <操作号> consumed\|cancel` | 核实背包扣物情况后确认或取消待决强化记录 | `mastery.resolve.self` / `.others` |
| `/mastery retry <玩家> <奖励键>` | 核对 Fortune 原单后，将 `REVIEW` 奖励重新排队 | `mastery.retry.self` / `.others` |

## Custody {#custody}

[保管与装备槽](/plugins/custody)的槽位从 `0` 编号（如 `demo:ring/0`）。`custody.use` 默认对玩家开放（含 6 项本人操作叶节点），`custody.admin` 默认授予 OP（含他人与全局叶节点）；14 个叶节点单独均为 `default: false`，可脱离分组按需单授。`resolve` 禁止自审，且 `applied` 与 `aborted` 分设独立权限。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/custody help` | 查看可用命令帮助 | 任一已授权限 |
| `/custody open` | 打开保管菜单（无配套客户端时回退原版菜单） | `custody.open.self` |
| `/custody list [页]` / `list <玩家> [页]` | 按界面每页格数查看本人或他人槽位与待取回物品 | `custody.list.self` / `.others` |
| `/custody inspect <槽>` / `inspect <玩家> <槽>` | 查看指定槽位的物品、版本与授权明细 | `custody.inspect.self` / `.others` |
| `/custody deposit <槽> [版本]` / `withdraw <槽> [版本]` | 向空槽存入主手物品或空手取出槽内物品 | `custody.deposit.self` / `custody.withdraw.self` |
| `/custody exchange <槽> [版本]` | 与主手整组物品交换（按存取方向校验 `deposit.self` 与/或 `withdraw.self`） | `custody.deposit.self` / `custody.withdraw.self` |
| `/custody swap <槽一> <槽二> [版本]` | 交换两个保管槽位 | `custody.swap.self` |
| `/custody status` / `/custody reload` / `/custody export` | 查看运行状态、等待在途写入后重载定义或导出 Studio 能力目录 | `custody.status.global` / `.reload.global` / `.export.global` |
| `/custody review <玩家>` | 查看指定在线玩家的隔离凭据与未决请求 | `custody.review.others` |
| `/custody resolve <玩家> <请求UUID> applied\|aborted` | 核实背包实际状态后提交或取消未决交换请求 | `custody.resolve.applied.others` / `custody.resolve.aborted.others` |

## Fortune {#fortune}

默认对玩家开放：`fortune.list`、`fortune.choose.self` 及 `history`、`receipt`、`counters`、`choices`、`settlement` 的 `.self` 权限；所有 `.others`、`.batch`、管理节点与动态入口权限 `fortune.preview.<入口键>` / `fortune.open.<入口键>` / `fortune.draw.<入口键>`（`.` 转 `~d`、`/` 转 `~s`、`:` 转 `.`）均默认限 OP。查询命令均支持 `[for <在线名|UUID|选择器>] [页]`。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/fortune help` / `/fortune list [页]` | 查看可用命令或本人可见的抽取入口列表 | `fortune.list`（默认 `true`） |
| `/fortune preview <入口> [页]` | 静态预览奖池候选项与权重（不消耗材料或计数） | `fortune.preview.<入口键>` |
| `/fortune open <入口>` | 打开 Visor 图形抽取界面（无客户端时回退文字） | `fortune.open.<入口键>` |
| `/fortune draw <入口> <次数>` | 发起指定次数的奖池抽取 | `fortune.draw.<入口键>` |
| `/fortune choose <选择UUID> <选项> <版本>` | 提交个人待选奖励中的所选分支 | `fortune.choose.self`（默认 `true`） |
| `/fortune page <按钮> <界面版本>` | 由图形抽取页触发翻页或操作按钮 | 对应页面操作权限 |
| `/fortune history [for <目标>] [页]` | 查询抽取订单历史 | `fortune.history.self`（默认 `true`） / `.others` / `.batch` |
| `/fortune receipt <订单UUID> [for <目标>] [页]` | 核对指定订单的详细回执 | `fortune.receipt.self`（默认 `true`） / `.others` / `.batch` |
| `/fortune counters <入口> [for <目标>] [页]` | 查看在指定入口的保底与计数状态 | `fortune.counters.self`（默认 `true`） / `.others` / `.batch` |
| `/fortune choices [for <目标>] [页]` | 列出待确认的个人奖励选择项 | `fortune.choices.self`（默认 `true`） / `.others` / `.batch` |
| `/fortune settlement <结算UUID> [for <目标>] [页]` | 查看事件结算详情与个人贡献明细 | `fortune.settlement.self`（默认 `true`） / `.others` / `.batch` |
| `/fortune sources [页]` / `validate` / `stats` / `reload` | 列出掉落/事件来源、校验配置、查看队列或重载 | `fortune.sources` / `.validate` / `.stats` / `.reload` |
| `/fortune inspect <订单UUID>` / `resume <订单UUID>` | 核查任意订单详情，或在依赖恢复后继续原订单 | `fortune.inspect` / `fortune.resume` |
| `/fortune resolve <订单UUID> <步骤UUID> accepted\|rejected confirm` | 人工核实后确认或终止待核对步骤 | `fortune.resolve` |

## Parcel {#parcel}

`parcel.help` 与 `parcel.use`（含 6 项本人操作叶节点）默认对玩家开放；`parcel.admin` 默认授予 OP（含只读查询与服务信息）；全部 14 个叶节点单独均为 `default: false`。三项高危写入权限 `parcel.recover`、`parcel.return.others`、`parcel.resolve.others` **默认关闭且不包含在 `parcel.admin` 中**。筛选参数中 `*` 表示不限。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/parcel help` | 查看可用命令帮助 | `parcel.help`（默认 `true`） |
| `/parcel` / `/parcel open [页] [分组] [来源]` / `open <投递ID>` | 打开图形收件箱或直接定位本人指定投递订单 | `parcel.open.self` |
| `/parcel list [页] [分组] [来源]` | 以文字列表查看本人待领记录与投递 ID | `parcel.list.self` |
| `/parcel claim <投递ID> [数量]` / `take <投递ID> <版本>` | 领取当前项或按所见版本精确领取指定订单 | `parcel.claim.self` |
| `/parcel batch [页] [分组] [来源]` | 按顺序尝试领取本页全部可领订单（最多 64 次） | `parcel.batch.self` |
| `/parcel status <投递ID> [目标]` / `receipt <领取ID> [目标]` | 核对投递订单或领取回执状态 | `parcel.status\|receipt.self` / `.others` |
| `/parcel inspect <目标> [页] [分组] [来源]` | 管理员核对目标玩家待领记录（支持在线名、选择器或离线 UUID） | `parcel.list.others` |
| `/parcel pending [页]` / `/parcel info` | 查看全服未决/过期/待退回订单或服务存储概况 | `parcel.pending.global` / `parcel.info` |
| `/parcel recover <投递ID>` | 恢复载荷齐全的 `STAGED` 或释放尚未入包的 `RESERVED` 预留 | `parcel.recover`（默认 `false`） |
| `/parcel return <目标> <投递ID> <退回ID> <版本> confirm` | 申请将已接收订单的未领余量退回上游 | `parcel.return.others`（默认 `false`） |
| `/parcel resolve <目标> <投递ID> <领取ID> <入包数> <掉落数> confirm` | 核实实际入包数与已掉落数后结案挂起的领取记录 | `parcel.resolve.others`（默认 `false`） |

## Habitat {#habitat}

全部收拢至 `/habitat` 下的细粒度叶节点。一般规则：`.self` 及邀请/撤邀/移除 3 项 `.other` 权限默认对玩家开放（`default: true`）；管理与其余 `.other` / `.global` 权限默认限 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/habitat help` | 查看当前账号可用的子命令列表 | 依调用者权限 |
| `/habitat validate` / `reload` / `stats` | 校验配置、热重载运行态配置或查看活跃与静态物种表概况 | `habitat.validate` / `.reload` / `.stats` |
| `/habitat inspect\|explain\|pending [keyword]` | 查看驻留地点、名额拦截原因或未完成操作条目 | `habitat.inspect\|explain\|pending.global` |
| `/habitat recovery inspect` / `retry <generation>` | 检查或重试待恢复的阶段场地构件记录 | `habitat.recovery.inspect\|retry.global` |
| `/habitat site nearby` / `site inspect <site> [player]` | 查看附近活跃地点或指定地点实例状态 | `habitat.site.nearby.self`（`true`） / `site.inspect.self`（`true`） / `.other`（`op`） |
| `/habitat event status [player] [keyword]` / `status global [keyword]` | 查看玩家或全服的事件阶段与参与概况 | `habitat.event.status.self`（`true`） / `.other` / `.global`（`op`） |
| `/habitat event start <site> <event> <requestName> <requestId>` | 直接发起允许 `habitat:player` 的地点事件 | `habitat.event.start.self`（`true`） |
| `/habitat event withdraw\|resume <site> <event> <round>` | 退出当前轮次或在宽限期内恢复参战身份 | `habitat.event.withdraw\|resume.self`（`true`） |
| `/habitat enrollment start <event> <requestId>` / `preview <enrollmentId>` | 发起独立报名召集或预览当前名单与难度档位 | `habitat.enrollment.start\|preview.self`（`true`） |
| `/habitat enrollment invite\|revoke\|remove <enrollmentId> <player> <version> <requestId>` | 发起人邀请同行者、撤回邀请或移除已同意成员 | `habitat.enrollment.invite\|revoke\|remove.other`（`true`） |
| `/habitat enrollment accept\|decline <enrollmentId> <inviteId> <version> <requestId>` | 受邀者接受或拒绝定向邀请 | `habitat.enrollment.accept\|decline.self`（`true`） |
| `/habitat enrollment join\|leave\|confirm\|cancel <enrollmentId> <version> <requestId>` | 公开报名加入/退出，或由发起人最终确认开战/取消召集 | `habitat.enrollment.join\|leave\|confirm\|cancel.self`（`true`） |
| `/habitat use inspect <site> <use> [player]` / `receipt <site> <use> <requestId> [player]` | 查看周期个人使用状态或提交回执 | `habitat.use.inspect\|receipt.self`（`true`） / `.other`（`op`） |
| `/habitat use claim <site> <use> <cycle> <revision> <requestId>` | 领取当前开放周期内的个人地点使用机会 | `habitat.use.claim.self`（`true`） |
| `/habitat component inspect [player\|global]` / `interact <generation> <revision> <requestId>` | 查看当前阶段场地构件或交互切换构件状态 | `habitat.component.inspect.self`（`true`） / `.other` / `.global`（`op`）；`interact.self`（`true`） |

## Strata {#strata}

所有服内指令均默认限 OP，接收带命名空间的完整资源 ID（离线验证与矿脉基底提取使用配套 CLI，见 [Strata 预验收与激活](/plugins/strata-deploy)）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/strata help [op]` | 列出当前账号有权的 Strata 指令 | 依调用者权限 |
| `/strata status` | 查看当前生效数据包摘要、版本与运行状态（空配置为 `EMPTY`） | `strata.status` |
| `/strata validate` | 在线校验 `plugins/Strata` 磁盘配置（不改动运行中世界） | `strata.validate` |
| `/strata prepare` | 预编译候选数据包并输出校验摘要（需重启生效） | `strata.prepare` |
| `/strata inspect biome\|ore\|structure\|dimension\|static <id>` | 查看对应群系、矿脉、结构、维度或 Habitat 静态物种表的编译摘要 | `strata.inspect.biome\|ore\|structure\|dimension\|static` |
| `/strata border get <dimension>` | 查看指定维度当前生效的边界配置 | `strata.border.get` |
| `/strata distribution <structure> <dimension> <radius>` | 推算方形半径（`1..4096` 区块，上限 `65,536` 网格点）内的理论候选结构分布 | `strata.distribution` |
| `/strata verification` | 查看当前包的预验收凭据与外部依赖核对结果 | `strata.verification` |

## MythAttr（别名 `/ma`） {#mythattr}

`mythattr.hud.self` 默认对玩家开放；管理分组与叶节点均默认授予 OP（`mythattr.admin` → `mythattr.help` + `mythattr.inspect` + `mythattr.manage`，`mythattr.manage` → `mythattr.reload` + `mythattr.mutate`）。带实体参数的指令按实际目标细分 `.self` 与 `.others`。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/mythattr help` / `lint` / `reload` | 查看帮助、校验配置与存档状态或重载全部属性、Buff 与药水配置 | `mythattr.help` / `mythattr.lint` / `mythattr.reload` |
| `/mythattr status [entity]` | 查看全局运行概览或指定实体的 Buff、标签与资源摘要 | `mythattr.status` / `.self` / `.others` |
| `/mythattr stat list` | 列出所有已注册属性定义与上下限 | `mythattr.stat.list` |
| `/mythattr stat explain <entity> <stat>` | 拆解实体属性的各项加成、派生公式输入与结算明细 | `mythattr.stat.explain.self` / `.others` |
| `/mythattr stat set\|reset <entity> <stat> [value]` | 设置或重置实体属性基础值 | `mythattr.stat.set\|reset.self` / `.others` |
| `/mythattr resource list [entity]` | 列出资源定义，或查看实体余额、预留量、护盾与动态流状态 | `mythattr.resource.list` / `.self` / `.others` |
| `/mythattr resource set\|add\|ratio\|charge <entity> <resource> <value>` | 设置、增减、按比例调整或扣费指定资源并输出明细 | `mythattr.resource.set\|add\|ratio\|charge.self` / `.others` |
| `/mythattr resource batch <entity> <costs>` | 原子化一次性校验并扣除多项资源 | `mythattr.resource.batch.self` / `.others` |
| `/mythattr resource fill <entity> [resource]` | 补满单项资源（`.fill.*`）或一键补满全部资源（`.fillall.*`） | `mythattr.resource.fill\|fillall.self` / `.others` |
| `/mythattr buff list [entity]` | 列出 Buff 定义，或查看实体生效与被抑制的 Buff | `mythattr.buff.list` / `.self` / `.others` |
| `/mythattr buff apply <entity> <buff> [stacks] [ticks\|permanent]` | 向实体施加 Buff | `mythattr.buff.apply.self` / `.others` |
| `/mythattr buff remove\|clear <entity> [buff]` | 移除指定 Buff 或清空全部 Buff | `mythattr.buff.remove\|clear.self` / `.others` |
| `/mythattr buff withdraw <entity> <buff> <source>` / `dispel <entity> <tag>` | 撤回指定来源施加的 Buff，或按标签驱散 Buff | `mythattr.buff.withdraw\|dispel.self` / `.others` |
| `/mythattr tag list\|add\|remove\|clear <entity> [tag]` | 查看、授予或撤销实体的自定义标签 | `mythattr.tag.list\|add\|remove\|clear.self` / `.others` |

## Charter（别名 `/cht`） {#charter}

保留 `charter.admin`（默认 OP）作为总分组。以下 11 项默认对玩家开放（`default: true`）：`charter.help`、`charter.menu`、`charter.status.self`、`charter.capability.explain.self`、`charter.achievement.list.self`、`charter.achievement.progress.self`、`charter.achievement.missing.self`、`charter.achievement.visibility.self`、`charter.advancement.progress.self`、`charter.advancement.refresh.self`、`charter.hints.self`；其余叶节点及所有 `.others`、`.batch`、`.global` 默认限 OP。多目标批量命令在 `.self`/`.others` 之外还需 `.batch`。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/charter help` / `/charter menu [成就ID]` | 查看帮助，或打开成就菜单/查看本人可见成就详情 | `charter.help` / `charter.menu`（默认 `true`） |
| `/charter status [player]` | 查看全局概况或指定玩家的成就摘要 | `charter.status.global` / `.self`（`true`） / `.others` |
| `/charter lint` / `/charter reload` | 检查前置环与配置语法，或重新加载成就配置 | `charter.lint.global` / `charter.reload.global` |
| `/charter definition list [category]` | 列出全服已加载成就定义（含隐藏成就） | `charter.definition.read.global` |
| `/charter first get <achievementId> [period]` | 查询全服首次完成记录 | `charter.first.read.global` |
| `/charter explain <player> <node> [world]` | 查询某项游戏资格的最终判定结果与来源 | `charter.capability.explain.self`（`true`） / `.others` |
| `/charter user grant\|deny <player> <node> [ttl] [world]` | 授予或拒绝直接资格（支持 `30s`/`5m`/`1h`/`7d` 与世界范围） | `charter.capability.grant\|deny.self` / `.others` / `.batch` |
| `/charter user revoke <player> <node> [world]` | 撤销玩家指定的直接资格 | `charter.capability.revoke.self` / `.others` / `.batch` |
| `/charter achievement list <player> [category]` | 列出指定玩家可见的成就列表 | `charter.achievement.list.self`（`true`） / `.others` |
| `/charter achievement progress\|missing\|visibility <player> [achievementId]` | 查看玩家成就条件进度、前置缺项或可见状态 | `charter.achievement.progress\|missing\|visibility.self`（`true`） / `.others` |
| `/charter achievement add <player> <achievementId> <criterion> <delta>` | 手动推进指定成就条件计数 | `charter.achievement.add.self` / `.others` / `.batch` |
| `/charter achievement complete\|reset <player> <achievementId>` | 手动完成成就或重置进度并回收派生资格 | `charter.achievement.complete\|reset.self` / `.others` / `.batch` |
| `/charter achievement offline <uuid> <achievementId>` | 查询离线玩家指定成就的完成记录 | `charter.achievement.offline.others` |
| `/charter advancement progress\|refresh <player> [achievementId]` | 查看原版进度镜像或刷新原版进度同步 | `charter.advancement.progress\|refresh.self`（`true`） / `.others` / `.batch` |
| `/charter receipt lookup <player> <receipt>` / `lookup uuid <uuid> <receipt>` | 核对成就进度可靠入账回执 | `charter.receipt.lookup.self` / `.others` |
| `/charter hints <player> [on\|off]` | 查询或开关玩家的成就提示播报 | `charter.hints.self`（`true`） / `.others` / `.batch` |

## Lineage（别名 `/lin`） {#lineage}

仅 `lineage.admin` 默认授予 OP；分组节点 `lineage.inspect`、`lineage.manage`、`lineage.mutate` 与所有叶节点默认均为 `false`（经 `lineage.admin` 继承，也可按需单授叶节点）。权限构造统一遵循 `lineage.<命令路径>[.persistent|.all][.both].<self|others|global>`（仅 `lineage.help` 与 `lineage.reload` 无范围后缀）；单向授权不连带 `.both`，临时授权不连带 `.persistent` 或 `.all`。临时写入支持 `ticks=N` 有效期。

| 指令 | 作用 | 权限范围 |
| --- | --- | --- |
| `/lineage help` / `/lineage reload` | 查看可用命令树或热重载 `config.yml` 与 `factions.yml` | `lineage.help` / `lineage.reload` |
| `/lineage status` / `/lineage lint` | 查看配置版本、阵营与持久化状态，或检查引用冲突 | `lineage.status.global` / `lineage.lint.global` |
| `/lineage explain\|effective <src> <dst> [respond]` | 查看静态关系依据或含主动敌意的动态结果 | `lineage.explain\|effective.self` / `.others` |
| `/lineage tree [node]` / `owner info\|path <node>` | 查看归属子树、实时/历史归属状态与完整路径 | `lineage.tree` / `owner.info\|path` + `.self` / `.others` |
| `/lineage owner set\|clear\|reclaim <child> [parent] [mode]` | 挂载、解除或回收实体归属边（`CASCADE` / `DETACH_KEEP_ROOT`） | `lineage.owner.set\|clear\|reclaim.others` |
| `/lineage relation get\|set\|clear <src> <dst> [态度] [layer] [track] [both] [ticks=N]` | 查询、设置或清除节点间定向/双向关系 | `get`: `.self`/`.others`；`set`/`clear`: `[.persistent\|.all][.both].others` |
| `/lineage hostility get\|set\|clear <src> <dst> [both] [ticks=N]` | 查询、声明或清除节点间主动敌意 | `get`: `.self`/`.others`；`set`/`clear`: `[.both].others` |
| `/lineage layer list\|info\|set\|remove <id> [序号] [track]` | 查询、注册或注销关系层 | `lineage.layer.*[.persistent\|.all].global` |
| `/lineage faction list\|info\|set\|remove <id> ... [track]` | 查询、声明或移除阵营定义 | `lineage.faction.*[.persistent\|.all].global` |
| `/lineage faction assign\|clear <node> [faction] [layer] [track] [ticks=N]` | 为归属根绑定或清除阵营 | `lineage.faction.assign\|clear[.persistent\|.all].self` / `.others` |
| `/lineage diplomacy get\|set\|clear <src> <dst> [态度] [track]` | 查询、设置或清除阵营间单向外交 | `lineage.diplomacy.*[.persistent\|.all].global` |
| `/lineage group list\|info <group> [layer]` / `join\|leave <group> <node> [layer] [track] [ticks=N]` | 查看友方组或增删根成员 | `list`/`info`: `.global`；`join`/`leave`: `[.persistent\|.all].self` / `.others` |
| `/lineage context list\|info\|explain\|create\|close\|member\|remove\|edge ...` | 管理局部临时关系上下文、成员与局部边 | `lineage.context.*.global` |

## Tenon（别名 `/tn`） {#tenon}

全部节点默认授予 OP（`tenon.admin` 汇总 `tenon.inspect` 与 `tenon.catalog.export`，`tenon.inspect` 汇总全部只读叶节点）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/tenon help` | 查看可用命令帮助 | `tenon.help` |
| `/tenon status` | 查看全局运行状态与线程池概况 | `tenon.status` |
| `/tenon host list` / `host info <host>` | 列出已接入的生态插件或查看指定插件的调度统计 | `tenon.host.list` / `tenon.host.info` |
| `/tenon data` / `/tenon sync` | 查看共享存储后端与跨服同步通道状态 | `tenon.data` / `tenon.sync` |
| `/tenon conditions` / `conditions info <id>` | 列出已加载共享命名条件或查看指定表达式详情 | `tenon.conditions` / `tenon.conditions.info` |
| `/tenon catalog export` | 导出全服公开数据源目录供 Studio 离线排版 | `tenon.catalog.export` |

## Visor（别名 `/vs`） {#visor}

分组节点 `visor.admin`、`visor.player`、`visor.inspect`、`visor.manage` 默认均为 `false`（实际授权以各叶节点为准）。下表标注为「默认 `true`」的本人叶节点及 `visor.help.global` 默认向玩家开放，其余叶节点默认限 OP。直接输入 `/visor` 时，拥有 `visor.menu.self` 的玩家会打开导航菜单。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/visor help` | 查看当前账号可用的命令帮助 | `visor.help.global`（默认 `true`） |
| `/visor menu` / `guide` / `back` | 打开导航菜单、本服帮助或返回上一页 | `visor.menu\|guide\|back.self`（默认 `true`） |
| `/visor open <page>` / `entry <id>` | 打开公共 2D 页面或触发指定导航入口 | `visor.open.self` / `visor.entry.self`（默认 `true`） |
| `/visor page <source> <prev\|next\|current\|pageNum>` | 在当前打开窗口内切换动态列表页码 | `visor.page.self`（默认 `true`） |
| `/visor choice select\|deselect\|clear\|preview\|confirm\|back\|cancel\|undo ...` | 控制当前窗口内的跨页选择、预览确认与撤回会话 | `visor.choice.<子动作>.self`（默认 `true`） |
| `/visorhud` / `/visorkeys` / `/visorstyle` | 客户端调整个人 HUD 布局、快捷键或切换样式主题 | 已连接客户端的玩家 |
| `/visor status [player]` | 查看全局概况或指定玩家的客户端连接状态 | `visor.status.global` / `.self` / `.others` |
| `/visor lint` / `/visor reload` | 校验样式与配置一致性，或重载 `styles/` 与 `hud.yml` | `visor.lint.global` / `visor.reload.global` |
| `/visor lease list [player]` / `clear <player>` | 查看或清空玩家的快捷键租约占用 | `visor.lease.list.global\|self\|others`；`clear.self\|others` |
| `/visor screen list [player]` / `close\|refresh <player> [screenId]` | 查看、关闭或强制刷新玩家当前自定义界面 | `visor.screen.list.global\|self\|others`；`close\|refresh.self\|others` |
| `/visor overlay list [player]` | 查看已挂载的 HUD 覆层列表 | `visor.overlay.list.global` / `.self` / `.others` |
| `/visor binding list <player>` / `inspect <player> <key>` | 查看玩家已发布的数据绑定与实时值 | `visor.binding.list\|inspect.self` / `.others` |
| `/visor style list` / `status [player]` | 查看样式包清单或玩家当前主题偏好 | `visor.style.list.global`；`status.global\|self\|others` |
| `/visor style policy <locked\|preset_only\|surface_mix>` | 调整全局样式切换策略 | `visor.style.policy.global` |
| `/visor style apply <player> <preset>` | 应用预设主题（本人默认 `true`，他人限 OP） | `visor.style.apply.self`（`true`） / `.others` |
| `/visor style variant <player> <surface> <variant>` | 单独切换某一界面的变体皮肤（本人默认 `true`，他人限 OP） | `visor.style.variant.self`（`true`） / `.others` |
| `/visor style reset <player> [surface]` | 重置玩家全部或单界面样式偏好（本人默认 `true`，他人限 OP） | `visor.style.reset.self`（`true`） / `.others` |

## Parallax（别名 `/px`） {#parallax}

权限层级（默认 OP）：`parallax.admin` → `parallax.inspect` + `parallax.manage`（含 `reload`、`play`、`place`、`control`、`target`、`manage.others`、`stop.all`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/parallax help` | 查看当前账号有权使用的命令概览 | 任意 `parallax.*` |
| `/parallax status [player]` | 查看运行概况或指定玩家的客户端连接与加载状态 | `parallax.inspect` |
| `/parallax lint` | 校验 `config.yml`、`.paxe` 特效与 `placements.yml` | `parallax.inspect` |
| `/parallax reload` | 重新加载 `.paxe` 特效、配置上限与常驻摆放 | `parallax.reload` |
| `/parallax effect list [page]` / `info <effect>` | 列出已加载特效，或查看时长、段落与可调参数 | `parallax.inspect` |
| `/parallax play <effect> [at\|on\|follow ...] [for <ticks>\|save <name>]` | 播放临时特效或保存命名持久摆放（`save` 另需 `parallax.place`） | `parallax.play` |
| `/parallax stop <id\|@last\|@mine\|@all> [drain]` | 立即停止或播完尾段后停止实例 | `parallax.control` |
| `/parallax instance list\|info\|move\|follow\|target\|detach\|param\|emit\|section\|pause\|resume\|speed\|restart\|delete` | 查询、控制实例参数/时间轴或删除持久摆放 | `parallax.inspect` / `control` / `place` |
