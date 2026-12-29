---
title: 安装与目录结构
prev: false
next:
  text: 从零配置综合示例
  link: /guide/workflow
---

# 安装与目录结构

如果你打算用 Paper `26.1.2` / `26.2` 搭建一套带自定义地形、世界事件、装备技能、个人成长、额外装备槽、奖池保底与暂存箱、成就资格、多方块仪式、自定义 2D 界面和 3D 刀光特效的 RPG 服务器，这套 15 个组件可以按需装进 `plugins/`，不需要全部装齐才能开服。

## 开服前需要准备什么

- **服务端**：Paper `26.1.2` 或 `26.2`，运行环境为 **Java 25**。日常管理权限组继续使用 Bukkit 或 LuckPerms。停服后将同批次插件放入 `plugins/`，同一插件只保留一份。
- **客户端 Mod（可选）**：Minecraft `26.1.2` / `26.2` + **Fabric Loader `0.20.1+`** + 对应版本 **Fabric API**（`26.1.2` 最低 `0.155.3+26.1.2`，`26.2` 最低 `0.161.0+26.2`）。`Visor` 和 `Parallax` 的客户端 Mod 均为双版本通用包，直接放入 `mods/` 即可（不要解压或重复放置）；没装 Mod 的原版玩家一样能正常进服游玩。
- **离线制作软件（可选）**：`Parallax Studio` 是独立桌面软件（内置运行环境，无需手动安装 Java），用来可视化制作 3D 特效、2D 界面皮肤、合成配置并预览导出地形，导出成品放入服务端和资源包即可。

## 我应该装哪几个插件？

把需要的 `.jar` 放进 `plugins/` 启动即可，Paper 会自动处理加载顺序。各组件负责什么、需要先装哪个前置，看下面这张表：

| 插件 | 它是干什么的 | 必须先装 | 可选搭配 |
| --- | --- | --- | --- |
| [Tenon](/plugins/tenon) | 公共基础前置：负责存档切换、共享命名条件与通用公式 | 无 | MySQL / Redis |
| [MythAttr](/plugins/mythattr) | 自定义属性、派生公式、蓝条/体力条与动态回复、自定义 Buff、原版药水接管 | Tenon | Visor |
| [Charter](/plugins/charter) | 自定义成就、条件进度、游戏资格（`ach:` / `cap:`）与限时授权 | Tenon | Impulse、Crucible、CraftRite、Habitat、Visor |
| [Lineage](/plugins/lineage) | 划分阵营与外交关系，防止技能误伤队友、让召唤物自动索敌（持久化依赖 Tenon 数据服务） | Tenon | MythAttr、Impulse、Habitat |
| [Impulse](/plugins/impulse) | 主动技能、动作分支、防御窗口、伤害规则、扇形/弹道/法阵、浮游剑阵与触发规则 | Tenon、MythAttr、Lineage、Parallax | Charter、Crucible、Visor、WorldGuard |
| [Crucible](/plugins/crucible) | 自定义武器、防具、消耗品、品质词条、套装规则、计数器、模板继承与多形态 | Tenon、MythAttr | Impulse、Charter、Parcel |
| [CraftRite](/plugins/craftrite) | 多方块/实体祭坛仪式、超大滚动矩阵工坊、原件改造、原版工作站扩展 | Tenon | Crucible、Charter、MythAttr、Parcel、Habitat、Visor、Parallax、VaultUnlocked、WorldGuard |
| [Fortune](/plugins/fortune) | 加权与保底奖池、原版掉落改写、按事件贡献与个人选择分配战利品 | Tenon | Crucible、Parcel、Habitat、Impulse、Charter、Visor、Parallax、VaultUnlocked、WorldGuard |
| [Mastery](/plugins/mastery) | 从采矿、战斗、合成等行为积累经验，选择天赋节点或永久强化 | Tenon、MythAttr | Charter、Impulse、Crucible、CraftRite、Fortune、Visor |
| [Custody](/plugins/custody) | 保存个人物品，配置戒指等额外装备槽与数量上限规则 | Tenon、Crucible（需要 MythAttr） | Charter、Visor |
| [Parcel](/plugins/parcel) | 全生态统一暂存收件箱、离线与溢出安全投递、分次领取与图形界面 | Tenon | Crucible、Visor |
| [Habitat](/plugins/habitat) | 按结构、群系、网格或区域组织地点、自然变体增强、名单/邀请事件、周期使用、场地构件与阶段表现 | Tenon | Strata、MythAttr、Lineage、Impulse、Crucible、Charter、CraftRite、Visor、Parallax、WorldGuard |
| [Strata](/plugins/strata) | 用 YAML 定义主世界、独立维度、地形、群系、原版群系矿脉、遗迹结构与分维度世界边界 | 无 | Habitat、Parallax Studio |
| [Visor](/plugins/visor) | 自定义 2D HUD、交互界面、工坊 2D 皮肤与额外快捷键（偏好持久化依赖 Tenon 数据服务） | Tenon | PlaceholderAPI、MythAttr、Charter、Impulse、CraftRite |
| [Parallax](/plugins/parallax) | 播放 3D 刀光、预警法阵、伤害飘字、局部环境与场景常驻特效 | Tenon | Impulse、CraftRite、Studio |

::: tip 新手最小装机方案
- 想先做「自定义装备 + 放技能打怪」：装 **Tenon + MythAttr + Lineage + Parallax + Impulse + Crucible** 就能跑起来。
- 想做「自定义地图 + 遗迹遭遇事件 + 战利品保底与暂存」：加上 **Strata + Habitat + Fortune + Parcel**。
- 成就资格（Charter）、合成仪式（CraftRite）和 2D 界面（Visor）随时按需补装。
:::

## 配置文件都在哪？

首次空安装启动时，各插件仅自动创建数据目录与必需内容子目录，**不生成默认 `config.yml` 或示例玩法配置**（按需手动新建对应文件，缺省时采用内存默认值；各内容目录均递归读取 `.yml` / `.yaml`）：

```text
plugins/
├── Tenon/
│   ├── config.yml                 # 可选：并发 I/O 线程与主线程回调参数
│   ├── data.yml                   # 持久化必需：单服或群组存档连接配置（省略时数据服务为 UNCONFIGURED）
│   └── conditions/*.yml           # 全生态复用的共享命名条件
├── MythAttr/
│   ├── config.yml                 # 可选：实体排除、health_bar.resource、HUD 同步与存档项
│   ├── vanilla.yml                # 可选：原版药水/装备/附魔属性映射与药水拦截转译
│   ├── stats/*.yml                # 递归目录：自定义属性、派生公式、资源与动态流（拒绝旧根目录 stats.yml）
│   └── buffs/*.yml                # 递归目录：自定义 Buff（顶层直接写 Buff ID，拒绝旧根目录 buffs.yml 与 buffs: 包裹）
├── Charter/
│   ├── config.yml                 # 可选：展示入口、自然采集与持久化参数
│   └── achievements/*.yml         # 自定义成就、条件进度与派生的游戏资格
├── Lineage/
│   ├── config.yml                 # 可选：归属深度、原版默认分类与落盘防抖
│   └── factions.yml               # 可选：阵营定义、外交关系与固定成员绑定
├── Impulse/
│   ├── impulse.yml                # 可选：全局策略、脱战超时、控场拦截与额外快捷键
│   ├── damage.yml                 # 可选：自定义伤害规则、防御窗口、战斗附魔与区域保护（省略时走 impulse:raw）
│   ├── skills/*.yml               # 主动技能、动作分支与防御窗口绑定
│   ├── attacks/*.yml              # 可复用的空间攻击与可拦截对象模板
│   ├── rules/*.yml                # 全局战斗触发规则与动作控制
│   ├── behaviors/*.yml            # 时间轴与生物持续决策状态机
│   └── extensions/*.yml           # 可复用的效果片段
├── Crucible/
│   ├── items/*.yml                # 武器、护甲、消耗品、计数器、模板继承与多形态
│   ├── qualities/*.yml            # 可生成品质档位与词条数量
│   ├── affixes/*.yml              # 随机词条、数值范围与互斥组
│   └── sets/*.yml                 # 套装档位与按物品形态切换的效果组
├── CraftRite/
│   ├── config.yml                 # 可选：宿主预算与 Parcel 溢出开关
│   ├── structures/*.yml           # 多方块与实体祭坛蓝图
│   ├── stations/*.yml             # 普通与超大滚动矩阵工坊排版
│   └── recipes/*.yml              # 仪式、工坊批量合成、原件改造与原版工作站配方
├── Fortune/
│   ├── config.yml                 # 可选：并发队列、每 tick 预算与原版掉落限额
│   ├── rewards/*.yml              # 奖品定义（原版、Crucible 或货币）
│   ├── pools/*.yml                # 加权、独立概率与全取奖池
│   ├── draws/*.yml                # 手动抽取入口、费用、保底计数与界面绑定
│   ├── distributions/*.yml        # 事件战利品分配规则与个人选项池
│   └── sources/*.yml              # 原版掉落改写与 Habitat 事件结算接入
├── Mastery/
│   ├── config.yml                 # 可选：存储参数、预算、菜单与低价值消耗开关
│   ├── definitions/*.yml          # 熟练度、天赋节点与永久强化
│   └── extensions/                # 可信扩展
├── Custody/
│   ├── slots/*.yml                # 保管槽、装备槽组、上限与死亡保留规则
│   ├── storage.properties         # 可选：选择独立仓库（tenon）或原版玩家存档（player-data）
│   ├── ui.properties              # 可选：每页格数、固定展示槽位与免命令入口方块
│   └── host.properties            # 可选：并发队列与每 tick 操作配额
├── Parcel/
│   └── config.yml                 # 可选：满包保留/掉落策略、容量上限、预算与收件箱界面配置
├── Habitat/
│   ├── config.yml                 # 可选：运行容量、表现预算与请求有效期
│   ├── sites/*.yml                # 地点选择器与激活范围
│   ├── actors/*.yml               # 生物实体与多插件能力装配
│   ├── populations/*.yml          # 主动种群与自然刷怪变体规则
│   ├── spawn-tables/*.yml         # 配合 Strata 使用的静态物种替换表
│   ├── events/*.yml               # 地点阶段事件、名单/邀请参与与难度档位
│   ├── uses/*.yml                 # 周期性个人地点使用记录
│   ├── components/*.yml           # 随阶段生效的逻辑或临时玻璃场地构件
│   ├── rites/*.yml                # CraftRite 仪式触发地点事件的路由映射
│   ├── views/*.yml                # 按事件阶段与受众触发的 3D 特效、局部雾与 HUD
│   └── environments/*.yml         # 局部雾效范围、颜色与优先级配置
├── Strata/
│   ├── config.yml                 # 可选：命名空间、外部数据包引用与 habitat-spawns 开关
│   ├── dimensions/*.yml           # 独立维度或自定义主世界入口
│   ├── terrain/*.yml              # 地形起伏、山脊、密度场、样条与柏林蠕虫参数
│   ├── biomes/*.yml               # 群系气候、色彩与地表特征
│   ├── biome-bases/               # 从 Paper 提取的原版群系基底 JSON（用于给原版群系挂矿脉）
│   ├── features/*.yml             # 静态矿脉替换规则
│   ├── structures/*.yml           # 遗迹结构、深度（1..20）与间距配置
│   ├── templates/*.nbt            # 结构模板与连接点配置
│   └── borders/*.yml              # 分维度世界边界配置
├── Visor/
│   ├── config.yml                 # 可选：客户端准入、导航入口、限流与自动挂载 HUD
│   ├── hud.yml                    # 可选：配置式 HUD 面板
│   └── styles/manifest.json       # 从 Studio 导出的 2D 皮肤清单
└── Parallax/
    ├── config.yml                 # 特效可见距离、同屏上限与公开预热配置
    ├── placements.yml             # 场景常驻 3D 特效摆放
    └── effects/*.paxe             # 从 Studio 导出的 3D 特效文件（按需下发，可配置公开预热）
```

## 改完配置怎么生效？不生效怎么查？

绝大多数业务配置都支持先执行 `lint` / `validate` 检查，再通过对应插件的 `reload` 重载生效（完整指令见 [指令与权限大全](/guide/commands)）。

::: warning 以下配置改动后必须重启服务器
1. `Tenon/data.yml` 存档连接切换、`Tenon/config.yml` 并发参数与 `Tenon/conditions/` 命名条件变更。
2. `MythAttr/config.yml` 中的 `storage` 存档策略变动、`Charter/config.yml` 中的 `persistence` 参数变动。
3. `CraftRite` 中的原版工作台 / 熔炉 / 切石机 / 锻造台配方及其关联的 Crucible 模板或原版物品标签成员变动。
4. `Strata` 的世界数据包与 `Habitat/spawn-tables/` 静态物种表变动。
5. `Fortune/config.yml`、`Parcel/config.yml`、`Visor/config.yml` 与 `Habitat/config.yml` 中的宿主预算或启动期选项变动。
6. `Mastery/config.yml` 的存储参数与 `Custody/storage.properties` 存储模式变动。
:::

如果配好的装备、技能或事件没起作用，按这三步排查最快：

1. 先运行对应插件的 `lint`（Habitat、Fortune、Strata 用 `validate`），确认没有 YAML 缩进错误、未知字段或重复 ID。
2. 核对跨插件引用的 ID 是否完全一致（例如武器 `stats:` 里写的 `attack` 必须先在 `plugins/MythAttr/stats/` 定义；安装 Impulse 时需在 `MythAttr/config.yml` 将生命资源绑定至 `health_bar.resource`）。
3. 用对应插件的 `explain` / `inspect` / `status` 命令排查精确权限节点（普通权限走 Bukkit，成就 `ach:` 和资格 `cap:` 走 Charter）以及是否被控场标签或区域保护拦截。
