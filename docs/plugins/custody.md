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

Custody 为每个玩家保存独立的物品槽。普通槽可以放一组材料，装备槽还会让 [Crucible](/plugins/crucible) 检查物品能否提供装备效果。需要给离线玩家发奖励时，请使用 [Parcel 暂存箱](/plugins/parcel)。

使用 Java 25 和 Paper 26.1.2 或 26.2，安装 [Tenon](/plugins/tenon)、[MythAttr](/plugins/mythattr)、Crucible 和 Custody，启用 Tenon 数据服务。首次启动后 `plugins/Custody/slots/` 为空，此时有 0 个位置。

## 存入、换位、取回

新建 `plugins/Custody/slots/storage.yml`，然后执行 `/custody reload`，等待加载成功。

```yaml
slots:
  demo:reserve:
    count: 4
    allow: ['minecraft:*', 'crucible:*']
```

| 玩家操作 | 预期结果 |
| --- | --- |
| 执行 `/custody list` | 列出 `demo:reserve/0` 至 `demo:reserve/3` |
| 手持一组石头，执行 `/custody exchange demo:reserve/0` | 主手清空，0 号槽显示石头数量 |
| 执行 `/custody swap demo:reserve/0 demo:reserve/1` | 石头移到 1 号槽 |
| 重新登录，空手执行 `/custody exchange demo:reserve/1` | 原来的整组石头回到主手 |

**交换总是处理整个主手堆栈。** 主手和槽里都有物品时，两者互换。等待完成消息时保持当前主手，不要转服。

## 增加戒指位

另存为 `plugins/Custody/slots/rings.yml`。四个槽都接受带 `ring` 标签的 Crucible 物品，同一物品 ID 在组内最多占一处。

```yaml
slots:
  demo:ring:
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

让两款插件加载各自的定义。管理员执行 `/crucible item give 玩家名 example_ring 1`。持戒指执行 `/custody exchange demo:ring/0`，再用 `/crucible inspect` 查看装备来源。**模板写组名 `demo:ring`，交换指令写带编号的地址 `demo:ring/0`。** 普通原版装备存入自定义槽不会自动产生原版穿戴效果。

## 解锁与组合规则

| 字段 | 规则 |
| --- | --- |
| `unlock` | Tenon 布尔条件。使用 [Charter](/plugins/charter) 资格时可写 `self.capability.citadel.tier2` |
| `requires` | 例如 `['demo:ring']`。每个前置组都要有符合规则的物品，组合未齐时允许先存放 |
| `excludes` | 互斥组列表，任一侧已有物品时阻止另一侧放入 |
| `span` | 连续占位数，默认 1。占多格时只保存一份物品，操作起始位置 |
| `allow` | 支持精确 ID、命名空间通配与标签。`'#ring'` 需要引号，避免 YAML 将其视作注释 |

删除组、缩容或失去资格后，物品仍保留在原地址。使用 `/custody list` 翻到列表末尾，在线存活且未进入旁观模式的玩家可凭 `custody.use` 空手取回。安装 [Visor](/plugins/visor)、配套 Fabric 模组和界面布局后，还可以用 `/custody open` 图形化操作。

## 交换结果未确认时

1. 暂停交易和转服，保留数据库、玩家存档和日志副本。玩家重新登录后由管理员运行 `/custody review 玩家名`，核对请求 UUID、玩家标记、仓库标记与原快捷栏位置。
2. 有未决请求时，让玩家选回原快捷栏。仅在确认背包结果后使用[核对指令](/guide/commands#custody)结算仓库记录。该操作不会再次修改背包。
3. 证据不足时保持隔离，避免直接补发或删行。跨服使用需要共享 Tenon MySQL、独立且稳定的服务器 ID、统一物品和槽位定义，并同步背包与玩家 PDC。文件模式仅供单服使用。
