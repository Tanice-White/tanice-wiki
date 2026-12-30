---
title: Lineage · 阵营与友伤
prev:
  text: Charter · 成就与资格
  link: /plugins/charter
next:
  text: Tenon · 存档与条件
  link: /plugins/tenon
---

# Lineage · 阵营与友伤

Lineage 专门维护实体的**归属关系**（例如箭矢、召唤物或逻辑实例属于哪位玩家）以及**有向阵营外交与敌意**（谁把谁视为友方、中立还是敌对）。Impulse 的范围技能、召唤剑阵与 Habitat 装配的生物都会参考这里的判定结果。**注意：Lineage 只提供关系与归属事实，不会改写原版生物 AI，也不会在缺少战斗插件时自动关闭原版伤害。**

## 空安装与原版默认阵营分类（`config.yml`）

首次启动时会自动创建 `plugins/Lineage/` 目录与带中文注释的 `plugins/Lineage/config.yml`，**不会**自动生成 `factions.yml`、示例阵营或空关系快照。已有手写 `config.yml` 保持原样；保留首行 `# Tenon runtime` 标记的简单配置升级时仅补缺项。`/lineage lint` 与 `/lineage reload` 均为只读，删除 `config.yml` 后会在下次启动时重建。默认生成项与可选扩展如下：

```yaml
# 默认模板中 player-self-attitude 为注释状态；neutral-entity-types 省略时使用内置 14 种中立生物，显式填写会整体替换默认列表
vanilla-seed:
  enabled: true
  # player-self-attitude: NEUTRAL
  neutral-entity-types: [WOLF, BEE, IRON_GOLEM]

ownership:
  max-depth: 16

persistence:
  debounce-ms: 300
```

- `vanilla-seed.enabled: true`：自动将玩家归入 `vanilla:player`，其余生物先匹配 `neutral-entity-types` 归入 `vanilla:neutral`，再分别归入 `vanilla:hostile` 或 `vanilla:passive`（默认 `vanilla:player` 与 `vanilla:hostile` 双向 `ENEMY`）。
- `player-self-attitude`：默认模板中以注释形式提供（取消注释后可选 `ALLY`、`NEUTRAL` 或 `ENEMY`）；设为 `ALLY` 可让陌生玩家默认互认友军，保持 `NEUTRAL` 则默认中立。
- `ownership.max-depth`（范围 `1`–`256`，默认 `16`）与 `persistence.debounce-ms`（范围 `0`–`5000`，默认 `300` 毫秒）**仅在开服时读取，修改后需重启**。原版分类、阵营与外交配置支持执行 `/lineage reload` 异步重载（等待最终完成消息，校验失败时旧配置继续生效），排查配置与存储状态可用 `/lineage lint`。

## 配置阵营、外交关系与固定绑定（`factions.yml`）

按需创建 `plugins/Lineage/factions.yml` 定义自定义阵营、`diplomacy` 外交表以及按实体 UUID 声明的固定成员（未知字段、重复外交方向、循环继承、未知阵营引用或声明 `SELF` 均会拒绝加载）：

```yaml
factions:
  "town:guard":
    parent: "vanilla:neutral"
    opaque: false
    self-attitude: ALLY
    default-out: NEUTRAL
  "wild:bandit":
    self-attitude: ALLY

diplomacy:
  - { from: "town:guard", to: "wild:bandit", relation: ENEMY }
  - { from: "wild:bandit", to: "town:guard", relation: ENEMY }
  - { from: "town:guard", to: "vanilla:player", relation: ALLY }

bindings:
  "83668d5d-8caf-47a7-b2fd-4adfd90dcc1b": "town:guard"
```

- **外交是有方向的**：每条 `diplomacy` 只描述 `from` 如何看待 `to`（可选 `ALLY`、`NEUTRAL`、`ENEMY`，不可声明 `SELF`），同一方向只允许写一次。需要双向友好或双向停战时，必须写齐正反两条。
- **字段说明**：`self-attitude` 控制同阵营互看态度；`parent` 建立上级阵营；`default-out` / `default-in` 分别表示无具体外交边时本阵营看别人 / 别人看本阵营的默认态度（可省略）；`opaque` 设为 `true` 时遮蔽更低层级的关系规则。
- **优先级与绑定回退**：层级序号更高的关系层优先求值；同层内，个体有向边优先于友方组，友方组优先于阵营外交。同一节点的阵营绑定按**临时声明 → 持久声明 → `factions.yml` UUID 绑定 → 实体自定义数据 `lineage:base_faction` → 原版分类**依次生效，撤销高层绑定后自动恢复下一级（也可直接在 [Habitat](/plugins/habitat) 的 `actors/` 中填写 `faction:`）。

## 归属判定、敌意响应与清理模式

- **归属链与原版识别**：显式挂载的父边优先于原版归属。对未显式挂载的实体，Lineage 可自动识别驯服动物、恼鬼、投射物、区域效果云、已点燃 TNT、唤魔者尖牙与有明确致因的雷击，不会按附近玩家猜测无人发射器或环境伤害的主人。排查时可用 `/lineage owner path <节点>` 查看直连至根的完整路径，用 `/lineage owner info <节点>` 区分实时归属、历史根、不可用、未知、循环或超深状态。
- **归属清理与回收**：
  - 挂载归属时可选 `CASCADE`（默认，主人死亡、离线或换世界时级联回收名下召唤物与资源）或 `DETACH_KEEP_ROOT`（解除归属链，保留实体与历史根供归因；历史根不能证明原主人仍在场）。
  - 管理命令 `/lineage owner clear <子>` 仅解除由该管理入口创建的父边（解除后可能重新看到原版主人）；`/lineage owner reclaim <子>` 会从管理入口拥有的边回收资源与子树，操作前建议先用 `/lineage tree` 核对。
- **静态关系、主动敌意与临时反击**：
  - `relation get` 与 `explain` 查询方向性的静态关系：相同节点为 `SELF`，不同节点归属同一有效根为 `ALLY`，交换源与目标可能得到不同结果。
  - `hostility get` 查询两个直接节点间的主动敌意：显式声明为 `DECLARED`，原版生物当前锁定同世界有效目标为 `OBSERVED`，否则为 `NONE`。
  - `effective` 仅在静态规则未声明且目标独立的中立情形下考虑主动敌意；追加 `respond` 后允许对反向敌意作出临时反击（例如中立生物锁定某名玩家时，该玩家可反击而不影响其他玩家，仇恨解除后恢复中立）。显式声明的 `NEUTRAL` 不会被动态敌意提升。
- **临时声明与限时失效**：运行期动态设置的阵营、友方组、个体关系与敌意默认为临时轨道（`ephemeral`），支持附加 `ticks=N`（`1`–`2147483647`），到期后自动失效；省略则持续至主动撤销、生命周期结束或停服。
- **单场临时上下文（`context`）**：活动、副本插件或管理员（`/lineage context ...`）可创建纯内存的临时上下文（可限定世界 UUID 或局部关系层），在单场遭遇内管理成员、临时友方组与局部有向边。局部关系仅在该上下文中生效，不会写入长期全局关系，且局部 `ENEMY` 无法将全局非敌方变为敌方；上下文关闭或停服后自动清除。

## 持久化管理与存储同步

带 `persistent` 标记的管理声明会写入 Tenon Data 的 `lineage` 命名空间，跨重启保留（持久声明不可设置 `ticks`）。

- 持久写入先更新内存，再按 `persistence.debounce-ms` 合并异步落盘；执行 `/lineage status` 可对比 `dirtyVersion` 与 `persistedVersion`，前者更大说明仍有变更尚未落盘。
- 同一共享快照只允许一个写入方；出现版本冲突或保存失败时会报错并保留未确认状态。切换 Tenon 存储后端前请先核对目标数据，Lineage 不会自动导入旧版零散本地文件。

## 在条件表达式中读取关系

Lineage 启用后可在 [Tenon 共享条件](/plugins/tenon#共享命名条件与原版事实) 中使用 4 个互斥布尔字段，按 `self → target` 方向读取全局静态关系：

| 字段 | 为真条件 |
| --- | --- |
| `relation.self` | `self` 与 `target` 是同一个实体 |
| `relation.ally` | `self` 将 `target` 判定为友方 |
| `relation.neutral` | `self` 将 `target` 判定为中立 |
| `relation.enemy` | `self` 将 `target` 判定为敌对 |

完整管理指令、节点写法与细粒度权限见 [指令与权限大全](/guide/commands#lineage)。
