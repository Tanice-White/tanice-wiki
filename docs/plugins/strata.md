---
title: 维度、地形与结构
prev:
  text: Habitat · 事件与容量配置
  link: /plugins/habitat-events
next:
  text: 预验收、激活与扩展
  link: /plugins/strata-deploy
---

# 维度、地形与结构

Strata 让你直接用 YAML 定义**主世界预设、独立维度、地形起伏、共享空间信号分区、生物群系、遗迹结构、静态矿脉与分维度世界边界**。它在开服阶段将配置编译为 Paper `26.1.2` / `26.2` 原生世界生成数据包，区块生成完全走游戏原生管线——服务端无需额外部署 Tenon 或第三方地形插件。

::: tip 配合 Parallax Studio 可视化调地形与分区
如果不熟悉地形和信号参数，可以直接打开 [Parallax Studio 的 Strata 地形工作台](/plugins/parallax-workbenches#strata-地形与维度工作台) 调整海拔、山脊、悬空层和共享空间信号，在 3D 体素剖面中切换地形/群系/信号/占地/实景对比图层，甚至用 2D 群系画笔直接涂抹区域，满意后一键导出 YAML 放进 `plugins/Strata/`。
:::

<WikiShot name="islands" caption="苍岚群岛的局部地形预览。上层岛屿之间留有缺口，可以看到下层的山脊和水面。" />

## 配置目录一览（`plugins/Strata/`）

首次空配置启动会创建 `plugins/Strata/`、输入目录与带中文注释的 `plugins/Strata/activation.properties`（默认 `mode=auto`），**不写入默认 `config.yml`、生成包或示例**，执行 `/strata status` 会显示 `EMPTY`。每个类别均递归扫描 `.yml` 和 `.yaml`，子目录可以自由归类。省略 `config.yml` 时默认命名空间为 `strata`；省略命名空间的资源 ID 默认归属项目命名空间，引用原版资源时写完整 `minecraft:<id>`。

| 目录 / 文件 | 定义内容 |
| --- | --- |
| `activation.properties` | 首次启动自动生成：开服激活策略（默认 `mode=auto`），详解见 [预验收、激活与扩展](/plugins/strata-deploy) |
| `config.yml` | 可选：项目命名空间、外部数据包引用（`external`）及 `habitat-spawns` 联动开关 |
| `dimensions/` | 独立维度定义；写 `target: overworld` 可接管新建普通主世界 |
| `terrain/` | 自建地形参数（高度、海平面、尺度、起伏、山脊、悬空层与共享空间信号） |
| `biomes/` | 群系气候、水/天空/草地颜色与地表特征（不自动继承原版植被或洞穴） |
| `biome-bases/` | 按版本存放的原版群系基底 JSON（如 `biome-bases/26.2/minecraft/plains.json`），用于给原版群系追加矿脉 |
| `features/` | 静态矿脉的方块替换、高度分布、次数与目标群系（仅在生成时放置；省略 `placement.biomes` 时仅定义特征不自动挂载） |
| `structures/` | 遗迹结构的起始模板/池、拼接深度（`1..20`，默认 `1`）、目标群系与区块间距 |
| `templates/` | `.nbt` 结构模板及可选同名连接点 YAML（ID 取去掉 `.nbt` 的相对路径） |
| `pools/`、`processors/` | 结构拼接候选池与风化/方块替换规则 |
| `tags/` | 可复用资源标签（YAML 内引用 `#标签` 须加引号） |
| `borders/` | 按维度单独设定世界边界中心与边长（支持小数） |
| `data/` | 原生数据包目录（保留命名空间与路径，原生 JSON、函数、标签与结构模板按原样参与构建） |
| `extensions/`、`definitions/` | 高级自定义扩展源码与对应引用配置（仅限可信管理员使用） |

## 基础配置示例

下面 4 份精简配置分别演示自建地形、独立维度、主世界拱门遗迹和分维度世界边界：

::: code-group
```yaml [terrain/shelf.yml]
id: shelf
height: 80
sea-level: 63
scale: 160
relief: 24
ridge: 16
shelf-height: 156
shelf-thickness: 0
```

```yaml [dimensions/highland.yml]
id: highland:silver_range
dimension-type: minecraft:overworld
terrain: shelf
biome: highland:silver
```

```yaml [structures/valley/arch.yml]
id: highland:arch
template: arch
processors: worn
depth: 1
placement:
  biomes: ["#highland:arch_sites"]
  spacing: 20
  separation: 10
  salt: 428791
```

```yaml [borders/silver.yml]
dimension: highland:silver_range
center: [0, 0]
size: 6000
```
:::

## 共享空间信号与区域分区（`signals` / `lift` / `zones`）

如果希望同一套空间分布既能抬升地形高度，又能按数值区间精准划出特殊群系（方便把矿脉或遗迹集中落在指定地貌里），可以在地形中声明 `signals` 与 `lift`，并在维度中用 `zones` 按区间映射群系：

::: code-group
```yaml [terrain/field.yml]
id: field
height: 84
sea-level: 48
scale: 32
relief: 16
ridge: 0
climate-scale: 64
signals:
  - { id: broad, scale: 128 }
  - { id: fine, scale: 32 }
  - { id: blend, first: broad, second: fine, weight: 0.35 }
lift: { signal: blend, amplitude: 24 }
```

```yaml [dimensions/main.yml]
id: main
target: overworld
terrain: field
climate:
  - { biome: "minecraft:plains", temperature: -0.3, humidity: 0 }
  - { biome: "minecraft:forest", temperature: 0.3, humidity: 0.1 }
zones:
  - { signal: blend, min: 0, max: 512, biome: "signal:region" }
  - { signal: fine, min: -512, max: -0.4, biome: "minecraft:desert" }
```
:::

- `signals` 支持定义基础尺度信号以及按 `weight`（`0` 到 `1` 之间）混合已有两路信号；`lift` 用指定信号叠加地形起伏高度。
- `zones` 从上往下按首次命中生效（区间含下限、不含上限），未命中任何分区时回退到 `climate` 或基础群系。
- 命名空间、地形 ID、信号 ID 或世界种子变更都会改变最终分布，建议先在 Studio 中定稿后再正式生成地图。

## 地下生成开关与原版群系预设

- **地下洞穴、含水层与大型矿带**：在 `terrain/*.yml` 顶层可按需开启以下三项（均默认关闭、独立生效）：
  - `caves: true`：启用原生地下洞穴空腔与通道（自动保留地表下约 6 格与底层基岩）；
  - `aquifers: true`：启用原版局部含水层与熔岩分布；
  - `ore-veins: true`：启用原版大型铁、铜矿带（不影响 `features/` 自定义矿脉）。
- **原版群系预设**：想在自建地形轮廓上套用原版主世界群系分布表时，可在维度配置中将 `biome` 替换为 `biome-preset: minecraft:overworld`（与固定群系、多群系、分区和群系画笔互斥；不会选到自定义群系）。

## 三维密度场、样条曲线与柏林蠕虫

在 `terrain/*.yml` 中组合 **地表/地层样条（`surface-curve` / `density-curve`）**、**三维密度层（`density-layers`）** 与 **柏林蠕虫（`worms`）**，即可做出倒挂山体、多层浮岛、地下大厅与跨区块曲折洞道：

```yaml
id: arches
height: 80
sea-level: 40
scale: 160
relief: 24
ridge: 16
surface-curve:
  - { y: 40, bias: -4, slope: 0 }
  - { y: 80, bias: 1, slope: 0.5 }
  - { y: 140, bias: 12, slope: 0 }
density-curve:
  - { y: -64, bias: 0 }
  - { y: 20, bias: -14, slope: 0.2 }
  - { y: 78, bias: 8 }
  - { y: 135, bias: 0 }
density-layers:
  - { id: fold, op: add, scale: 47, vertical: 19, gain: 49, min-y: -60, max-y: 146 }
  - { id: rock, op: union, scale: 51, vertical: 15, gain: 22, bias: -9, min-y: 99, max-y: 127 }
  - { id: cavern, op: carve, scale: 29, vertical: 17, gain: 32, bias: -9, min-y: -53, max-y: 48 }
  - { id: vein, op: tunnel, scale: 32, vertical: 12, gain: 49, bias: -4, min-y: -35, max-y: 40 }
worms:
  spacing: 64
  start-y: 48
  length: 80
  radius: 3
  drop: 1
  scale: 24
  low: 0
  high: 100
  left: -90
  right: 90
```

- **两条样条曲线**：`surface-curve` 按原始地表高度给整列增加偏移，`density-curve` 按每格世界 Y 高度微调地层密度；每条最多 16 个按 `y` 递增的控制点（`bias` 控制偏移，`slope` 控制切线斜率，端点斜率设 `0` 可保持两端平直）。
- **五种三维密度层运算（`density-layers`，最多 8 层按顺序生效）**：

| `op` 运算 | 地形效果 |
| --- | --- |
| `add` | 在现有山体上叠加随高度变化的三维起伏与悬挑 |
| `union` | 取并集，加入独立岩架、多层浮岛或天然石桥 |
| `intersect` | 取交集，仅保留两层均为实体的交叠部分 |
| `carve` | 挖空指定高度区间内的地下洞室或穹顶（建议放在并入岩层之后以免封口） |
| `tunnel` | 沿噪声等值面刻出贯通的地下通道（`bias` 越负通道越宽） |

- **柏林蠕虫（`worms`）**：沿三维噪声场跨区块稳定蜿蜒掘进，可调网格间距 `spacing`（`32..512`）、起点高度 `start-y`、寿命 `length`（`1..192`）、半径 `radius`（`1..8`）、每步下降 `drop` 及转向角区间 `left` / `right`。仅挖空石头、深板岩、泥土与草方块，保留矿物与流体；**需要服务端加载 Strata Paper 插件**（单独使用数据包只会生成密度地形）。

## 接入原生数据包资源与自定义最终密度

将可信原生数据包的 `data/` 目录放入 `plugins/Strata/data/`（保留命名空间与路径），其中的原生 JSON、函数、标签和结构模板会按原样纳入生成包，无需额外手写地形 YAML 也可独立运作。

若想在表单生成的地形密度上继续接入自己的原生密度函数，可在 `plugins/Strata/data/<命名空间>/worldgen/density_function/` 放入函数 JSON（可引用 `<命名空间>:<地形ID>/solid` 承接表单地形），再在对应 `terrain/*.yml` 中添加 `final-density: <命名空间>:<函数名>` 即可。

### 给原版群系追加自定义矿脉（`biome-bases/`）

如果要把自定义矿脉挂载到原版群系（如 `minecraft:plains`），需先用配套 CLI 从对应版本的 Paper 服务端包提取原版群系基底 JSON（详见 [预验收、激活与扩展](/plugins/strata-deploy#本地-cli-校验与导出)），生成 `biome-bases/<版本>/minecraft/<群系>.json`：

```yaml
# plugins/Strata/features/crystals.yml
id: crystals
type: ore
targets:
  - replace: minecraft:deepslate
    block: minecraft:amethyst_block
vein-size: 5
placement:
  height: [-58, -20]
  count: 6
  biomes: [minecraft:plains]
```

- 更换游戏版本时必须提供对应版本的基底 JSON；缺少基底、多个来源写同一资源或出现排序环时构建会直接报错拒绝。
- 同一个群系 ID 在所有使用它的维度中共享定义；第三方数据包自带的外部群系不能作为矿脉挂载目标。

### 关键配置提醒

- **地形悬空层**：把 `shelf-thickness` 从 `0` 调大（如 `8`），即可在 `shelf-height` 附近生成局部浮空岩层。
- **结构深度与间距**：`depth` 取值范围为 `1..20`（单体建筑可省略，默认 `1`）；`placement.spacing` 必须严格大于 `separation`（单位均为区块），并填写唯一的 `salt` 种子。
- **切换主世界预设**：旧存档会保留当初选中的世界生成器和已生成区块；使用 `target: overworld` 更换主世界预设时，务必在**全新存档**上生效，不要直接复用旧世界。
- **分维度边界**：`borders/*.yml` 支持主世界、下界、末地和任意自建维度，`center` 与 `size` 均支持小数。开服时会校验边界四边不超过 `min(max-world-size, 世界边界上限)`（即 `|x| + size/2` 与 `|z| + size/2` 均不超限）；完整重启后生效并写入存档，删掉配置文件只会停止管理该边界，不会自动还原之前的数值。

## 与 Habitat 联动

Strata 生成的群系和遗迹结构可直接被 [Habitat](/plugins/habitat) 识别（例如在地点里写 `structure: highland:arch`）。如需在自有群系或结构中自定义原版刷怪物种表，必须在 `plugins/Strata/config.yml` 中显式声明 `namespace` 并开启 `habitat-spawns: true`，在同级目录 `Habitat/spawn-tables/`（即 `plugins/Habitat/spawn-tables/`）放置至少一份指向 Strata 自有群系或结构的有效物种表（不可指向原版、外部或原生 `data/` 定义），重新编译并完整重启后可用 `/strata inspect static <完整ID>` 核对生效摘要。
