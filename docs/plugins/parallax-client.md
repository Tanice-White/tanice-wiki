---
title: 客户端画面与诊断
prev:
  text: Studio · UI、合成与地形
  link: /plugins/parallax-workbenches
next: false
---

# 客户端画面与诊断

**Parallax Fabric** 是面向玩家的纯播放与 GPU 渲染客户端模组，不包含编辑器或编译器。玩家安装模组并启用服务器资源包后，即可看到服务端播放的 3D 特效、世界空间伤害飘字、局部环境氛围与镜头后处理效果；未安装模组的玩家依然可以正常进服游玩，仅不显示 Parallax 3D 画面。

<WikiShot name="valley" caption="InvertedValley 客户端实拍。河谷上方的倒悬村庄来自天空特效，玩家脚下仍是原来的世界。" />

## 安装客户端模组与资源包

1. 在 Minecraft `26.1.2` 或 `26.2` 客户端实例中使用 **Java 25** 与 **Fabric Loader `0.20.1+`**。
2. 将双版本通用包 `parallax-fabric-0.1.0.jar` 与对应版本的 Fabric API 放入实例的 `mods/` 目录（不要解压或重复放入）：

| Minecraft 版本 | Fabric API 最低版本 |
| --- | --- |
| `26.1.2` | `0.155.3+26.1.2` |
| `26.2` | `0.161.0+26.2` |

3. 将服主提供的资源包放入同一游戏实例的 `resourcepacks/` 目录，并在 **选项 → 资源包** 中启用。进入服务器后按 `Esc → Parallax`（装了 Mod Menu 时也可在 **模组 → Parallax → 设置** 中打开）核对连接状态与已挂载作品数量。

## 客户端资源包路径说明

**预热时传了什么？** 协议 v22 下，Fabric 按公开预热名单或当前可见作品向 Paper 请求加密的 `.paxe` 分片，在后台校验后挂载。无需将执行包放入资源包。

使用外部渲染资源的作品需要配套资源包，更新后按 **F3 + T** 重载。若 `/px status <玩家名>` 显示 `READY` 但画面异常，请检查资源索引、贴图和着色器。服务端插件不会补发这些文件。

| 资产类型 | 资源包内路径位置 |
| --- | --- |
| 贴图素材 | `assets/<命名空间>/textures/...` |
| 自定义着色器 | `assets/parallax/shaders/<摘要>.glsl` |

## 本机画面效果与性能调节

玩家在 `Esc → Parallax` 中可根据自己的显卡性能自由开关和微调画面效果，点 **应用并保存** 后写入 `config/parallax-client.json`（点 **全部恢复默认** 可一键还原）。所有选项**仅影响本机视觉表现**，不会改变服务器天气、刷怪规则或技能命中判定：

- **泛光（Bloom）**：控制发光区域的柔和光晕（默认开启，强度 100%）。采用按需启用设计，当视野内没有带泛光权重的特效或镜头辉光时不会产生额外画面开销。
- **软粒子深度淡出**：透明特效贴近方块或地面时自动柔和过渡，消除穿模硬切边。
- **动态光**：让特效在客户端对周围方块与实体产生实时视觉增亮，不影响服务端光照等级与刷怪条件。
- **局部环境与天空图层**：按相机位置与优先级平滑混合服务端下发的局部雾色、雾距、天空色彩、光照色调与降雪视觉，并支持在地形后方渲染自定义天空图层（有限平面、方向投影与全景天幕）。
- **实体骨骼挂接**：绑定在原版人形实体上的特效支持挂接至 `head`、`body`、`left_arm`、`right_arm`、`left_leg`、`right_leg` 部位。

::: tip 看不见天空图层或感觉掉帧怎么排查？
- **唯独看不见天空图层**：先确认开启了 **局部环境效果**，站到露天无方块遮挡处面向作品正面（天空图层会被地形与建筑遮住）；纯天空或纯网格作品的粒子数可以为 `0`。使用第三方光影包时客户端会跳过不支持的天空合成，可关闭光影对照；另可用 `/parallaxstats draws` 查看 `Sky` 一行的 `drawn`（已绘）、`culled`（朝向剔除）与 `budget drops`（超出本机预算）。
- **感觉掉帧**：在相同场景下逐项关闭 **泛光 → 动态光 → 局部环境效果**，同时用 `/parallaxstats frames` 观察帧间隔变化，并用 `/parallaxstats first effect <作品ID>` 区分首次加载卡顿与持续渲染卡顿。
:::

## 客户端诊断命令速查

以下诊断命令均为**纯客户端命令**（不需要服务端管理员权限），实例 UUID 与已挂载作品均支持实时 Tab 补全：

| 指令 | 用途 |
| --- | --- |
| `/parallaxstats` | 查看当前连接状态摘要与第 1 页活跃特效实例 |
| `/parallaxstats list <页码>` | 分页列出当前世界所有活跃特效实例 |
| `/parallaxstats <实例UUID> [页码]` | 查看指定实例的播放进度、存活元素数与运行状态 |
| `/parallaxstats elements` | 查看当前活跃粒子/元素总数与会话累计发射量 |
| `/parallaxstats numbers` | 查看世界空间伤害飘字的协商状态、存活数与配额淘汰数 |
| `/parallaxstats frames` | 查看常规帧与资源重载首帧的帧间隔分布 |
| `/parallaxstats draws` / `draws cpu [steady\|reload]` | 查看最近一帧绘制提交量、顶点数与准备耗时 |
| `/parallaxstats simulation` / `simulation cpu` | 查看粒子模拟状态与后台模拟耗时 |
| `/parallaxstats cache` / `residency` | 查看材质缓存复用与客户端显存资源占用 |
| `/parallaxstats first instance\|effect <id>` | 查看指定实例或作品的首次加载与首帧耗时 |
| `/parallaxstats pipeline [sample]` | 采集本机显卡驱动、图形环境与资源包顺序（点击即可复制报障） |
| `/parallaxgeometry on\|off` | 开关 3D 调试几何线框叠加层 |
