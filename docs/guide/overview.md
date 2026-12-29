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
| [Lineage](/plugins/lineage) | 划分阵营与外交关系，防止技能误伤队友、让召唤物自动索敌 | Tenon | MythAttr、Impulse、Habitat |
| [Impulse](/plugins/impulse) | 主动技能、伤害规则与战斗附魔、扇形/弹道/法阵、浮游剑阵与触发规则 | Tenon、MythAttr、Lineage、Parallax | Charter、Crucible、Visor、WorldGuard |
| [Crucible](/plugins/crucible) | 自定义武器、防具、消耗品、模板继承、原生手感组件、多形态与序列帧 | Tenon、MythAttr | Impulse、Charter、Parcel |
| [CraftRite](/plugins/craftrite) | 多方块/实体祭坛仪式、超大滚动矩阵工坊、原版工作台/熔炉/切石机/锻造台扩展 | Tenon | Crucible、Charter、MythAttr、Parcel、Habitat、Visor、Parallax、VaultUnlocked、WorldGuard |
| [Fortune](/plugins/fortune) | 加权与保底奖池、原版掉落改写、按事件有效伤害/参与时长公平分配战利品 | Tenon | Crucible、Parcel、Habitat、Impulse、Charter、Visor、Parallax、VaultUnlocked、WorldGuard |
| [Mastery](/plugins/mastery) | 从采矿、战斗等行为积累经验，选择成长路线或永久强化 | Tenon、MythAttr | Charter、Impulse、Crucible、Fortune、Visor |
| [Custody](/plugins/custody) | 保存个人物品，配置戒指等额外装备槽与组合条件 | Tenon、Crucible（需要 MythAttr） | Charter、Visor |
| [Parcel](/plugins/parcel) | 全生态统一暂存收件箱、离线与溢出安全投递、分次领取与双布局图形界面 | Tenon | Crucible、Visor |
| [Habitat](/plugins/habitat) | 按结构、群系、网格或区域组织地点、自然变体增强、仪式触发事件、局部雾效与 HUD 表现 | Tenon | Strata、MythAttr、Lineage、Impulse、Charter、CraftRite、Visor、Parallax、WorldGuard |
| [Strata](/plugins/strata) | 用 YAML 定义主世界、独立维度、地形、群系、遗迹结构、矿脉与分维度世界边界 | 无 | Habitat、Parallax Studio |
| [Visor](/plugins/visor) | 自定义 2D HUD、交互界面、工坊 2D 皮肤与额外快捷键 | Tenon | PlaceholderAPI、MythAttr、Charter、Impulse、CraftRite |
| [Parallax](/plugins/parallax) | 播放 3D 刀光、预警法阵、伤害飘字、局部环境与场景常驻特效 | Tenon | Impulse、CraftRite、Studio |

::: tip 新手最小装机方案
- 想先做「自定义装备 + 放技能打怪」：装 **Tenon + MythAttr + Lineage + Parallax + Impulse + Crucible** 就能跑起来。
- 想做「自定义地图 + 遗迹遭遇事件 + 战利品保底与暂存」：加上 **Strata + Habitat + Fortune + Parcel**。
- 成就资格（Charter）、合成仪式（CraftRite）和 2D 界面（Visor）随时按需补装。
:::

## 配置文件都在哪？

首次启动后，各插件会在 `plugins/` 下自动生成配置目录（内容目录默认留空，不会自动激活示例玩法）：

```text
plugins/
├── Tenon/
│   ├── config.yml                 # 并发 I/O 线程与主线程回调时间参数
│   ├── data.yml                   # 单服或群组存档连接配置
│   └── conditions/*.yml           # 全生态复用的共享命名条件
├── MythAttr/
│   ├── config.yml                 # 实体排除、生命映射、HUD 同步与存档项
│   ├── stats.yml                  # 自定义属性、派生公式、资源与动态流
│   ├── buffs.yml                  # 自定义 Buff（叠层、互斥、加成与标签）
│   └── vanilla.yml                # 原版药水/装备/附魔属性映射，以及药水拦截与转译
├── Charter/
│   ├── config.yml                 # 成就弹窗提示与基础选项
│   └── achievements/*.yml         # 自定义成就、条件进度与派生的游戏资格
├── Lineage/
│   ├── config.yml                 # 原版默认阵营分类与基础选项
│   └── factions.yml               # 阵营定义、外交关系与固定成员绑定
├── Impulse/
│   ├── impulse.yml                # 全局策略、战斗统计、控场拦截与额外快捷键
│   ├── damage.yml                 # 自定义伤害规则、战斗附魔与区域保护策略
│   ├── skills/*.yml               # 主动技能定义
│   ├── attacks/*.yml              # 可复用的空间攻击模板
│   ├── rules/*.yml                # 全局战斗触发规则
│   ├── behaviors/*.yml            # 时间轴与生物持续决策行为
│   └── extensions/*.yml           # 可复用的效果片段
├── Crucible/
│   └── items/*.yml                # 武器、护甲、消耗品、模板继承和多形态配置
├── CraftRite/
│   ├── config.yml                 # 工坊容量设置与 Parcel 溢出开关
│   ├── structures/*.yml           # 多方块与实体祭坛蓝图
│   ├── stations/*.yml             # 普通与超大滚动矩阵工坊排版
│   └── recipes/*.yml              # 仪式、工坊批量合成与原版工作站配方
├── Fortune/
│   ├── config.yml                 # 并发队列、每 tick 预算与原版掉落限额
│   ├── rewards/*.yml              # 奖品定义（原版、Crucible 或货币）
│   ├── pools/*.yml                # 加权、独立概率与全取奖池
│   ├── draws/*.yml                # 手动抽取入口、费用、保底计数与界面绑定
│   ├── distributions/*.yml        # 事件战利品分配规则（按伤害或参与时长）
│   └── sources/*.yml              # 原版掉落改写与 Habitat 事件结算接入
├── Mastery/
│   ├── config.yml                 # 写入周期、存储与物品强化开关
│   ├── definitions/*.yml          # 熟练度、成长节点与永久强化
│   └── extensions/                # 可信扩展
├── Custody/
│   ├── slots/*.yml                # 保管槽与装备槽组
│   ├── storage.properties         # 可选，选择原版玩家存档或独立仓库模式
│   ├── ui.properties              # 可选，每页格数与固定展示槽位
│   └── host.properties            # 可选，限制交换请求排队
├── Parcel/
│   └── config.yml                 # 每玩家容量上限、预算与图形收件箱来源名称
├── Habitat/
│   ├── config.yml                 # 运行容量与常规限额
│   ├── sites/*.yml                # 地点选择器与激活范围
│   ├── actors/*.yml               # 生物实体与多插件能力装配
│   ├── populations/*.yml          # 主动种群与自然刷怪变体规则
│   ├── spawn-tables/*.yml         # 配合 Strata 使用的静态物种替换表
│   ├── events/*.yml               # 地点阶段事件与触发条件
│   ├── rites/*.yml                # CraftRite 仪式触发地点事件的路由映射
│   ├── views/*.yml                # 按事件阶段触发的 3D 特效、局部雾与 HUD
│   └── environments/*.yml         # 局部雾效范围、颜色与优先级配置
├── Strata/
│   ├── config.yml                 # 命名空间与外部数据包引用声明
│   ├── dimensions/*.yml           # 独立维度或自定义主世界入口
│   ├── terrain/*.yml              # 地形起伏、山脊与悬空层参数
│   ├── biomes/*.yml               # 群系气候、色彩与地表特征
│   ├── features/*.yml             # 静态矿脉替换规则
│   ├── structures/*.yml           # 遗迹结构与间距配置
│   ├── templates/*.nbt            # 结构模板与连接点配置
│   └── borders/*.yml              # 分维度世界边界配置
├── Visor/
│   ├── config.yml                 # 客户端准入、默认挂载 HUD 与基础选项
│   ├── hud.yml                    # 配置式 HUD 面板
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
2. `MythAttr/config.yml` 中的 `storage` 存档策略变动。
3. `CraftRite` 中的原版工作台 / 熔炉 / 切石机 / 锻造台配方及其关联的 Crucible 模板变动。
4. `Strata` 的世界数据包与 `Habitat/spawn-tables/` 静态物种表变动。
5. `Fortune/config.yml` 与 `Parcel/config.yml` 中的宿主容量、预算与 UI 提示设置变动。
6. `Mastery/config.yml` 的存储参数变动。
:::

如果配好的装备、技能或事件没起作用，按这三步排查最快：

1. 先运行对应插件的 `lint`（Habitat 用 `/habitat validate`），确认没有 YAML 缩进错误、拼错的字段或重复 ID。
2. 核对跨插件引用的 ID 是否完全一致（例如武器 `stats:` 里写的 `attack` 必须先在 `MythAttr/stats.yml` 定义）。
3. 用对应插件的 `explain` / `inspect` / `status` 命令排查门禁权限（普通权限走 Bukkit，成就 `ach:` 和资格 `cap:` 走 Charter）以及是否被控场标签或区域保护拦截。
