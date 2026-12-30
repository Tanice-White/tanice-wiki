---
title: 预验收、激活与扩展
prev:
  text: 维度、地形与结构
  link: /plugins/strata
next:
  text: MythAttr · 属性与派生
  link: /plugins/mythattr
---

# 预验收、激活与扩展

世界生成数据包在开服阶段生效，配置写错可能影响开服。Strata 提供了离线 CLI 校验工具、`auto` / `verified` 双激活模式以及服内预编译命令，方便在上线前先拦住错误。

## 本地 CLI 校验与导出

使用配套的 `Strata-cli` 工具（Java 25），可以在本地离线检查配置、提取原版群系基底、抽样验收结构或导出数据包 ZIP：

| 命令 | 作用 |
| --- | --- |
| `java -jar Strata-cli.jar init <目录>` | 创建一个带基础 `config.yml` 的空 Strata 项目 |
| `java -jar Strata-cli.jar biome-base <目录> <26.1.2\|26.2> <Paper服务端.jar> <minecraft:群系>` | 从已准备的 Paper 运行包提取原版群系基底 JSON 到 `biome-bases/`（拒绝覆盖已有文件），供矿脉挂载使用 |
| `java -jar Strata-cli.jar validate <目录> <26.1.2\|26.2>` | 执行静态检查，确认无报错后再构建 |
| `java -jar Strata-cli.jar build <目录> <26.1.2\|26.2>` | 编译输出数据包 ZIP 到 `<目录>/generated/` 并列出内容摘要 |
| `java -jar Strata-cli.jar export <目录> <输出.zip> <26.1.2\|26.2>` | 另存一份独立数据包 ZIP（目标文件须不存在） |
| `java -jar Strata-cli.jar survey <目录> <版本> <Paper.jar> <Strata-paper.jar> <datapacks目录> <种子> <维度> <结构ID> <minCX> <minCZ> <maxCX> <maxCZ> <最少完整数> <见证方块CSV> <最少方块数> [--nearest <x> <z> <最大距离>]` | 在隔离环境中按指定种子抽样生成区块（闭合范围最多 `256` 区块、每批 `16` 区块），实测结构起点、部件与方块数，通过时输出 `SURVEY_PASS` |

::: warning 不要重复挂载数据包与预验收冲突拦截
- 如果服务器已经装了 `Strata` 插件，就不要把导出的 ZIP 再手动丢进世界的 `datapacks/` 目录，否则会导致命名空间与世界边界冲突。单独使用 ZIP 时，分维度世界边界（`borders/`）不会生效。
- 预验收时，若外部数据包与当前 Strata 项目定义了同名的世界生成定义、维度或结构模板，校验会直接拒绝构建（标签仍按原版规则合并）。
:::

## 两种开服激活模式（`activation.properties`）

Paper 首次启动（数据包发现阶段之前）会自动生成带中文注释的 `plugins/Strata/activation.properties`，默认启用 `mode=auto`，并以注释形式说明 `verified`、`dependencies`（仅 `verified` 模式读取，默认相对插件目录的 `../../world/datapacks`）与 `allow-removal`（默认未授权）。手写 `activation.properties` 保持原样；保留首行 `# Tenon runtime` 标记的简单键值文件升级时仅补缺项，不会改动已有策略或代填真实世界目录；离线 `Strata-cli` 始终只读，不会写入该文件。

::: warning 切勿直接删除生产服的 `activation.properties`
若删除已有的 `activation.properties`，下次开服会重新生成 `mode=auto` 并退回自动编译模式。需要切换至 `verified` 模式时，请在首次开服前预先写好该文件，或编辑生成的文件并准备匹配的预验收凭据后完整重启服务器。
:::

| 模式 | 开服行为 | 适用场景 |
| --- | --- | --- |
| `auto`（默认） | 直接读取 `plugins/Strata` 并编译选择可用包；目录为空时不激活生成包，`/strata status` 显示 `EMPTY` | 隔离测试服、快速调参迭代 |
| `verified` | 只加载已通过预验收且与当前游戏版本、外部依赖匹配的包；单改 YAML 不会自动切换线上包 | 生产服务器，避免误改配置导致无法开服 |

### 生产环境安全更新流程

1. 具备 `strata.prepare` 权限的管理员可在运行中执行 `/strata prepare` 预编译候选包并查看校验摘要（不影响当前在线世界）。
2. 启用严格模式时，先在同版本 Paper 隔离环境完成预验收，再按 `activation.properties` 指定已验收的数据包与凭据。
3. 完整重启服务器并在启动日志中核对激活摘要；验证无误后，可用 `/datapack list enabled` 确认包含 `Strata/worldgen`，并用 `/locate structure <id>` 实地抽查遗迹生成。
4. 已有存档调整维度前务必做好备份；回退数据包只会停止后续新区块使用旧配置，不会撤销已经写入存档的地形区块。

## 开服前使用 Chunky 预生成区块

对于包含多路空间信号、复杂群系和遗迹结构的主世界或自建维度，**强烈建议正式开服前在维护时段使用 Chunky 完成核心区域预生成**，避免大批玩家同时跑图触发集中生成卡顿：

- **先定稿再预生成**：务必先固定版本、种子、地形与信号配置并通过抽查，再运行预生成；预生成会固化现有区块，后续修改生成参数不会重做已保存区块。
- **核对世界键与半径**：Strata 的 `borders` 配置中 `size` 是正方形**边长**，而 Chunky 的 `radius` 是**半径**（单位为方块）；配置 Chunky 世界时使用完整键名（如 `minecraft:overworld`、`highland:silver_range`），先从小选区测试磁盘与负载再分批扩圈。
- **按维度管理任务**：有限世界优先覆盖出生点、主城与开放边界内区域；暂停或继续任务时请带上维度名，避免影响其他世界。

## 高级扩展目录（`extensions/`）

对于超出常规 YAML 参数范围的高级生成需求，Strata 预留了 `extensions/` 与 `definitions/` 目录用于加载自定义扩展逻辑。由于扩展会在服务端直接运行，**只允许可信管理员维护该目录，切勿加载来源不明的扩展文件**。

管理指令与权限见 [指令与权限大全](/guide/commands#strata)。
