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

这里汇总 15 个组件的常用指令和权限。目标选择器与 Tab 补全因插件而异。Mastery 的管理指令请填写在线玩家的完整名字。

## Crucible（别名 `/crc`） {#crucible}

权限层级（默认 OP）：`crucible.admin` → `crucible.inspect` + `crucible.manage`（含 `crucible.reload`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/crucible help` | 查看完整指令帮助 | `crucible.inspect` |
| `/crucible status [player]` | 查看全局运行状态或指定玩家的装备生效情况 | `crucible.inspect` |
| `/crucible lint` | 检查 `items/` 配置、材质与跨插件引用 | `crucible.inspect` |
| `/crucible reload` | 重新加载物品配置并刷新在线玩家装备 | `crucible.reload` |
| `/crucible item list [filter]` | 列出可发放的物品 ID（支持子串筛选） | `crucible.inspect` |
| `/crucible item info <itemId>` | 查看模板继承、版本、组件、形态与属性信息 | `crucible.inspect` |
| `/crucible item give <player> <itemId> [amount]` | 给玩家发放自定义物品（默认 1 个） | `crucible.manage` |
| `/crucible item state <state> [player]` | 切换手持物品的形态并同步属性与技能 | `crucible.manage` |
| `/crucible item frame <index\|next\|prev> [player]` | 设置或步进手持物品的序列帧索引 | `crucible.manage` |
| `/crucible item param set <key> <value> [player]` | 覆写手持物品单件数值参数并刷新 Lore | `crucible.manage` |
| `/crucible item refresh [player]` | 扫描并更新、重绘玩家背包内的所有 Crucible 物品 | `crucible.manage` |
| `/crucible inspect [player]` | 查看玩家原版与扩展槽位装备版本、形态帧、冲突提示与同步明细 | `crucible.inspect` |

## Impulse（别名 `/imp`） {#impulse}

权限层级（默认 OP）：`impulse.admin` → `impulse.inspect` + `impulse.manage`（含 `impulse.reload`）+ `impulse.damage.simulate` + `impulse.damage.apply`。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/impulseinput left`、`/impulseinput right` | 请求本人已装备的单次技能 | `impulse.input` |
| `/impulse help` | 查看完整指令帮助 | `impulse.inspect` |
| `/impulse status [player]` | 查看全局运行状态或指定玩家的动作诊断 | `impulse.inspect` |
| `/impulse lint` | 检查磁盘配置是否合法（不影响当前运行配置） | `impulse.inspect` |
| `/impulse reload` | 重新加载全部技能、攻击模板、规则与扩展 | `impulse.reload` |
| `/impulse damage sim <victim> <amount> [from <attacker>] [tags <tags...>]` | 试算一次自定义伤害结果（不扣血） | `impulse.damage.simulate` |
| `/impulse damage apply <victim> <amount> [from <attacker>] [tags <tags...>]` | 对目标发起一次真实攻击 | `impulse.damage.apply` |
| `/impulse skill list [filter]` | 列出已加载技能（支持子串过滤） | `impulse.inspect` |
| `/impulse skill info <skillId>` | 查看技能触发模式、冷却、投递段与来源文件 | `impulse.inspect` |
| `/impulse skill cast <skillId> [player]` | 触发一次指定技能 | `impulse.manage` |
| `/impulse skill release [player]` | 释放正在蓄力或引导的技能 | `impulse.manage` |
| `/impulse skill cancel [player]` | 取消玩家当前活动动作、投射物与召唤物 | `impulse.manage` |
| `/impulse skill cooldown clear <player> [skillId]` | 清除玩家指定或全部技能冷却 | `impulse.manage` |
| `/impulse extension list` | 列出已加载的扩展模块 | `impulse.inspect` |
| `/impulse summon list [player]` | 列出全服或指定玩家的活动召唤组与数量 | `impulse.inspect` |
| `/impulse summon clear [player]` | 清空全服或指定玩家的活动召唤物 | `impulse.manage` |
| `/impulse trace status\|on\|off\|clear\|dump` | 开关并导出战斗调试日志（`on`/`off`/`clear` 需 `manage`） | `impulse.inspect` / `impulse.manage` |

## CraftRite（别名 `/crt`） {#craftrite}

权限说明（默认 OP）：`craftrite.claim` 供玩家领物；`craftrite.reconcile` 为独立高危核销权限，不包含在 `craftrite.admin` / `craftrite.manage` 内。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/crt help` | 查看当前账号可用的子命令列表 | 依调用者权限 |
| `/crt status` | 查看已加载结构、工坊、配方与运行概况 | `craftrite.inspect` |
| `/crt lint` | 检查磁盘配置与跨插件引用 | `craftrite.inspect` |
| `/crt reload` | 热重载结构、工坊与非原版配方（原版配方变动需重启） | `craftrite.reload` |
| `/crt structure list\|info <id>` | 查看已加载结构 ID、核心、节点数与绑定站台 | `craftrite.inspect` |
| `/crt structure capture <id> [radius]` | 在世界内采集建筑蓝图（半径 1–8，不覆盖已有文件） | `craftrite.manage` |
| `/crt station list` | 列出已加载的工坊站台 ID | `craftrite.inspect` |
| `/crt station open <id> [player]` | 为自己或指定玩家打开工坊界面 | `craftrite.manage` |
| `/crt recipe list\|info <id>` | 查看配方模式、耗时、批量上限与结果分支 | `craftrite.inspect` |
| `/crt order inspect <uuid>` | 查询进行中或已归档的合成记录 | `craftrite.inspect` |
| `/crt order cancel <uuid>` | 取消指定合成任务并退还未消耗材料 | `craftrite.manage` |
| `/crt order resolve <uuid> <rev> confirm-compensated <reason>` | 人工核实并完成外部补偿后，结案异常挂起记录 | `craftrite.reconcile` |
| `/crt work start`、`/crt work cancel` | 对本人当前打开的工坊提交开始或取消请求 | `craftrite.work` |
| `/crt claim` | 领取自己因离线或背包满暂存的待交付物品 | `craftrite.claim` |
| `/crt machine clear confirm` | 批量取消全部运行中机器（需加 `confirm` 确认） | `craftrite.manage` |

## Mastery {#mastery}

[熟练度与成长](/plugins/mastery)的个人操作向玩家开放（`mastery.use` 默认授予玩家），管理权限 `mastery.admin` 默认授予 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/mastery open` | 打开天赋页（未安装配套界面时回退原版菜单） | `mastery.use` |
| `/mastery book` | 直接打开原版成长菜单（支持预览后确认） | `mastery.use` |
| `/mastery show` | 查看经验、等级、节点与强化次数 | `mastery.use` |
| `/mastery choose <节点>` | 选择节点，替换同组旧选择 | `mastery.use` |
| `/mastery revoke <节点>` | 撤销选择 | `mastery.use` |
| `/mastery use <强化>` | 使用主手物品永久强化，需要服主开启低价值消耗 | `mastery.use` |
| `/mastery status` | 查看加载、写入和积压 | `mastery.admin` |
| `/mastery reload` | 重载成长定义 | `mastery.admin` |
| `/mastery inspect <玩家>` | 核对进度、操作号和奖励状态 | `mastery.admin` |
| `/mastery set <玩家> <熟练度> <总经验>` | 覆盖累计经验，可能触发奖励 | `mastery.admin` |
| `/mastery resolve <玩家> <操作号> consumed` | 已确认扣物，确认成长记录 | `mastery.admin` |
| `/mastery resolve <玩家> <操作号> cancel` | 已确认未扣物，取消待确认记录 | `mastery.admin` |
| `/mastery retry <玩家> <节点>` | 核对 Fortune 原单后，将 REVIEW 奖励重新排队 | `mastery.admin` |

## Custody {#custody}

[保管与装备槽](/plugins/custody)的位置从 0 编号，例如 `demo:ring/0`。`custody.use` 默认开放，`custody.admin` 默认授予 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/custody list [页]` | 按界面每页格数查看槽位和待取回物品 | `custody.use` |
| `/custody open` | 打开保管菜单，配套界面不可用时使用原版菜单 | `custody.use` |
| `/custody exchange <位置> [所见版本]` | 交换主手整组物品与目标槽，空手可取出 | `custody.use` |
| `/custody swap <位置一> <位置二> [所见版本]` | 交换两个位置 | `custody.use` |
| `/custody reload` | 等待在途写入完成后切换槽位定义 | `custody.admin` |
| `/custody status` | 检查位置数、会话、隔离和排队 | `custody.admin` |
| `/custody review <在线玩家>` | 查看隔离凭据与未决请求 | `custody.admin` |
| `/custody resolve <玩家> <请求UUID> applied` | 已确认背包完成交换，提交仓库记录 | `custody.admin` |
| `/custody resolve <玩家> <请求UUID> aborted` | 已确认背包未交换，取消未决请求 | `custody.admin` |

## Fortune {#fortune}

`fortune.use` 默认对玩家开放（抽取具体入口还需 `fortune.draw.<入口>`，冒号转为 `.`，原 `.` / `/` 分别转为 `~d` / `~s`）；`fortune.admin` 与 `fortune.review` 默认限 OP。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/fortune preview <入口> [页]` | 静态预览奖池候选项与权重（不消耗材料或计数） | `fortune.use` |
| `/fortune open <入口>` | 打开 Visor 图形抽取界面（无客户端时回退文字） | `fortune.use` |
| `/fortune draw <入口> <次数>` | 发起指定次数的奖池抽取 | `fortune.use` + `fortune.draw.<入口>` |
| `/fortune counters <入口> [页]` | 查看本人在该入口的保底与计数状态 | `fortune.use` |
| `/fortune history [页]` | 查询本人的抽取订单历史 | `fortune.use` |
| `/fortune receipt <订单UUID> [页]` | 核对本人指定订单的详细回执 | `fortune.use` |
| `/fortune stats` | 查看当前队列长度、等待时间与回调负载 | `fortune.admin` |
| `/fortune reload` | 校验并重载奖池、入口与规则（事件统计结算期间会拒绝） | `fortune.admin` |
| `/fortune inspect <订单UUID>` | 管理员核查任意订单的阶段、步骤与来源服 | `fortune.admin` |
| `/fortune resume <订单UUID>` | 依赖恢复后尝试继续原订单，不新建订单 | `fortune.review` |
| `/fortune resolve <订单UUID> <步骤UUID> accepted\|rejected confirm` | 人工核实后确认或终止指定待核对步骤 | `fortune.review` |

## Parcel {#parcel}

`parcel.use` 默认对所有玩家开放；`parcel.admin` 默认限 OP。页码从 1 开始，命令中筛选条件可用 `*` 表示不限。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/parcel` / `/parcel open [页] [分组] [来源]` | 打开图形收件箱（无 Visor 客户端时显示文字列表） | `parcel.use` |
| `/parcel open <投递ID>` | 直接定位本人指定的一笔暂存订单 | `parcel.use` |
| `/parcel list [页] [分组] [来源]` | 以文字列表查看待领记录与投递 ID | `parcel.use` |
| `/parcel claim <投递ID> [数量]` | 领取该单当前项（省略数量时按背包空位尝试领完当前项） | `parcel.use` |
| `/parcel take <投递ID> <所见版本>` | 按所见版本精确领取自定义列表中的指定订单 | `parcel.use` |
| `/parcel batch [页] [分组] [来源]` | 依次尝试领取本页全部可领订单（最多 64 次） | `parcel.use` |
| `/parcel inspect <收件人UUID> [页]` | 管理员核对玩家待领记录与异常中断的领取令牌 | `parcel.admin` |
| `/parcel resolve <收件人UUID> <投递ID> <令牌> <实际入包数> confirm` | 离线核实实际入包数量后，结案异常挂起的领取记录 | `parcel.admin` |

## Habitat {#habitat}

管理命令权限均为 `habitat.admin`（默认 OP）；玩家参与祭坛报名默认拥有 `habitat.join` 权限。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/habitat validate` | 校验 `sites/`、`actors/`、`populations/`、`events/` 与引用，不切换运行配置 | `habitat.admin` |
| `/habitat reload` | 校验通过后切换运行时配置，失败保留原配置（静态物种表需重启） | `habitat.admin` |
| `/habitat stats` | 查看当前配置版本、活跃地点数、队列与静态物种表状态 | `habitat.admin` |
| `/habitat inspect [子串]` | 查看当前驻留的地点实例、阶段与活动对象 | `habitat.admin` |
| `/habitat explain [子串]` | 查看命中地点、当前轮次、名额组成与拦截原因 | `habitat.admin` |
| `/habitat pending [子串]` | 查看仍有未完成操作的地点条目 | `habitat.admin` |

## Strata {#strata}

Strata 的世界数据包在开服阶段生效，服内仅提供预编译命令；离线校验与导出使用配套 CLI 工具（见 [Strata 预验收与激活](/plugins/strata-deploy)）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/strata prepare` | 预编译 `plugins/Strata` 候选数据包并输出校验摘要（需重启生效） | `strata.prepare` |

## MythAttr（别名 `/ma`） {#mythattr}

权限层级（默认 OP）：`mythattr.admin` → `mythattr.inspect` + `mythattr.manage`（含 `mythattr.reload` 与 `mythattr.mutate`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/mythattr help` | 查看可用命令树 | `mythattr.inspect` |
| `/mythattr status [entity]` | 查看全局运行概览或指定实体的 Buff、标签与资源摘要 | `mythattr.inspect` |
| `/mythattr lint` | 检查配置版本、集成状态与存档状态 | `mythattr.inspect` |
| `/mythattr reload` | 重新加载全部属性、Buff 与药水配置 | `mythattr.reload` |
| `/mythattr stat list` | 列出所有已注册属性定义与上下限 | `mythattr.inspect` |
| `/mythattr stat explain <entity> <stat>` | 拆解实体属性的各项加成、派生公式输入与结算明细 | `mythattr.inspect` |
| `/mythattr stat set\|reset <entity> <stat> [value]` | 设置或重置实体属性基础值 | `mythattr.mutate` |
| `/mythattr resource list [entity]` | 列出资源定义，或查看实体余额、预留冻结量、护盾与动态流状态 | `mythattr.inspect` |
| `/mythattr resource set\|add\|fill <entity> <resource> [value]` | 设置、增减或补满实体指定资源，并输出请求、调整、实变与溢出明细 | `mythattr.mutate` |
| `/mythattr buff list [entity]` | 列出 Buff 定义，或查看实体生效与被抑制的 Buff | `mythattr.inspect` |
| `/mythattr buff apply <entity> <buff> [stacks] [ticks\|permanent]` | 向实体施加 Buff | `mythattr.mutate` |
| `/mythattr buff remove\|clear <entity> [buff]` | 移除指定 Buff 或清空全部 Buff | `mythattr.mutate` |
| `/mythattr tag list\|add\|remove\|clear <entity> [tag]` | 查看、授予或撤销实体的自定义标签 | `mythattr.inspect` / `mythattr.mutate` |

## Charter（别名 `/cht`） {#charter}

`charter.menu` 默认对所有玩家开放；其余管理权限默认 OP（`charter.admin` → `charter.inspect` + `charter.manage`，`charter.manage` 包含 `charter.reload`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/charter menu [成就ID]` | 打开成就与进度界面，填写成就 ID 时直接查看可见成就详情 | `charter.menu` |
| `/charter help` | 查看完整指令帮助 | `charter.inspect` |
| `/charter status [player]` | 查看全局运行概况或指定玩家的成就摘要 | `charter.inspect` |
| `/charter lint` | 检查成就配置的前置环与公式语法 | `charter.inspect` |
| `/charter reload` | 重新加载成就配置 | `charter.reload` |
| `/charter explain <player> <node> [world]` | 查询某项游戏资格的最终判定结果与来源 | `charter.inspect` |
| `/charter user grant <player> <node> [allow\|deny] [ttl] [world]` | 授予或拒绝直接资格（支持 `30s`/`5m`/`1h`/`7d` 与世界范围） | `charter.manage` |
| `/charter user revoke <player> <node> [world]` | 撤销玩家指定的直接资格 | `charter.manage` |
| `/charter achievement list [category]` | 列出已加载成就（可按分类筛选） | `charter.inspect` |
| `/charter achievement progress <player> [achievementId]` | 查看玩家全部或指定成就的条件进度 | `charter.inspect` |
| `/charter achievement add <player> <achievementId> <criterion> <delta>` | 手动推进指定成就条件计数 | `charter.manage` |
| `/charter achievement complete\|reset <player> <achievementId>` | 手动完成成就或重置进度并回收派生资格 | `charter.manage` |

## Lineage（别名 `/lin`） {#lineage}

权限层级（默认 OP）：`lineage.admin` → `lineage.inspect` + `lineage.manage`（含 `lineage.reload` 与 `lineage.mutate`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/lineage help` | 查看可用命令树 | `lineage.inspect` |
| `/lineage status` | 查看配置版本、阵营数与持久化状态 | `lineage.inspect` |
| `/lineage lint` | 检查阵营、外交或绑定中的冲突与失效引用 | `lineage.inspect` |
| `/lineage reload` | 热重载 `config.yml` 与 `factions.yml` | `lineage.reload` |
| `/lineage explain <source> <target>` | 查看 `<source>` 对 `<target>` 的关系判定与命中规则 | `lineage.inspect` |
| `/lineage tree [node]` | 查看实体的归属树（主人与召唤物） | `lineage.inspect` |
| `/lineage layer list` | 列出当前注册的关系层级及优先级 | `lineage.inspect` |
| `/lineage faction list\|info <faction>` | 查看全部阵营或指定阵营的继承与默认态度 | `lineage.inspect` |
| `/lineage faction assign\|clear <node> [faction] [layer] [track]` | 为节点绑定或清除阵营归属 | `lineage.mutate` |
| `/lineage relation set\|clear <src> <dst> [ALLY\|NEUTRAL\|ENEMY] [layer] [track] [both]` | 设置或清除节点间的定向或双向关系 | `lineage.mutate` |
| `/lineage hostility set\|clear <src> <dst> [both]` | 声明或清除节点间临时敌意 | `lineage.mutate` |
| `/lineage owner set\|clear <child> [parent] [CASCADE\|DETACH_KEEP_ROOT]` | 挂载或解除实体的归属父子关系 | `lineage.mutate` |

## Tenon（别名 `/tn`） {#tenon}

权限层级（默认 OP）：`tenon.admin` → `tenon.inspect`。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/tenon help` | 查看可用命令 | `tenon.inspect` |
| `/tenon status [host]` | 查看全局运行状态及各挂载插件指标 | `tenon.inspect` |
| `/tenon data` | 查看共享存储与跨服同步状态 | `tenon.inspect` |
| `/tenon catalog export` | 导出已注册公开数据源目录供 Studio 离线排版 | `tenon.admin` |
| `/tenon host list` | 列出当前已接入的生态插件列表 | `tenon.inspect` |
| `/tenon host info <host>` | 查看指定插件的运行统计 | `tenon.inspect` |

## Visor（别名 `/vs`） {#visor}

权限层级（默认 OP）：`visor.admin` → `visor.inspect` + `visor.manage`（含 `visor.reload`）。

| 指令 | 作用 | 权限 |
| --- | --- | --- |
| `/visor menu`、`/visor guide` | 打开导航或本服帮助 | 玩家 |
| `/visor open <页面>`、`/visor back` | 打开公开交互窗口或返回上一页 | 已连接客户端的玩家 |
| `/visorhud`、`/visorstyle` | 客户端调整个人 HUD 布局或切换样式主题（策略允许时） | 已连接客户端的玩家 |
| `/visor help` | 查看完整命令帮助 | `visor.inspect` |
| `/visor status [player]` | 查看全局运行状态或指定玩家的客户端连接状态 | `visor.inspect` |
| `/visor lint` | 检查样式包与配置一致性 | `visor.inspect` |
| `/visor reload` | 重新加载 `styles/` 与 `hud.yml` 并同步给在线玩家 | `visor.reload` |
| `/visor lease list\|clear [player]` | 查看或清空玩家的快捷键占用状态 | `visor.inspect` / `visor.manage` |
| `/visor screen list\|close [player] [screenId]` | 查看或关闭玩家当前打开的自定义界面 | `visor.inspect` / `visor.manage` |
| `/visor overlay list [player]` | 查看已挂载的 HUD 覆层 | `visor.inspect` |
| `/visor binding list\|inspect <player> [key]` | 查看玩家当前已发布的数据绑定与实时值 | `visor.inspect` |
| `/visor style list\|status [player]` | 查看样式包清单、全局策略或玩家当前主题 | `visor.inspect` |
| `/visor style policy <locked\|preset_only\|surface_mix>` | 调整全局样式切换策略 | `visor.manage` |
| `/visor style apply <player> <preset>` | 为玩家强制切换指定预设主题 | `visor.manage` |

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
