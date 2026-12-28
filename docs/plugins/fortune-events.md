---
title: 事件结算与预算
prev:
  text: 奖池、保底与掉落
  link: /plugins/fortune
next:
  text: Parcel · 暂存箱与可靠交付
  link: /plugins/parcel
---

# 事件结算与预算

除了手动抽奖和原版掉落，Fortune 还能直接承接 [Habitat 地点事件](/plugins/habitat-events) 的终局信号，结合 [Impulse 战斗统计](/plugins/impulse) 按有效伤害或参与时长为所有参与者结算战利品，并通过 [Parcel](/plugins/parcel) 安全发放到位。

## 联动 Habitat 按伤害分配事件奖励

下面示例在地点事件 `example:encounter` 结束并发出终局信号 `example:won` 时，给本场所有造成过有效伤害的参与者每人发放 1 次奖池抽取并存入 Parcel：

```yaml
# plugins/Fortune/sources/encounter.yml
rewards:
  demo:token: { provider: vanilla, item: "minecraft:paper" }

pools:
  demo:token:
    entries:
      - { reward: "demo:token" }

distributions:
  demo:each:
    score: damage
    grants:
      - { mode: each, when: "score > 0", pool: "demo:token", delivery: parcel }

sources:
  demo:encounter:
    provider: habitat
    event: "example:encounter"
    emit: "example:won"
    distribution: "demo:each"
    metrics: [damage]
    start-state: waiting
    statistics-states: [fight]
```

与 Habitat 配套使用时，请核对以下三项配置要求：

1. **终局信号**：在 Habitat 对应事件中把终局信号（如 `example:won`）加入 `reliable-emits`，并只在需要发奖的阶段转移上写出 `emit:`。这里的 `event` 和 `emit` 必须与 Habitat 完全一致。
2. **战斗统计阶段**：按有效伤害分配需要安装 Impulse，且每个事件只配置一条伤害统计规则。`statistics-states` 必填并列出计入伤害的战斗阶段，这些阶段都要列入 Habitat 事件的 `interrupt-states`；若填写 `start-state`，须与事件的 `initial` 一致且不能包含在 `statistics-states` 中。
3. **只按参与时长分配**：如果不需要统计伤害，把 `score` 改为 `active_ticks`，并移除 `metrics` 与 `statistics-states` 即可。

::: warning 事件进行中不支持热重载
场次正在统计伤害或结算期间，执行 `/fortune reload` 会被拒绝以保护本轮结算；等待本轮结束后再重新重载即可。
:::

## 同一场战斗怎样记个人进度 {#progress}

以本页的 `demo:encounter` 为例。保留伤害统计和奖池配置，再把下面三项配成一组。

1. 在 Habitat 的 `example:encounter` 事件顶层同时设置 `reliable-emits: [example:won]` 和 `consumer-progress: [example:won]`。已有其他信号时追加到列表。
2. 在 Fortune 的 `sources.demo:encounter` 下，与 `emit` 同级增加 `progress-trigger: example:participated`。
3. 在 [Charter 成就](/plugins/charter) 中设置一条条件 `cleared: { trigger: "example:participated", target: 1 }`。开场前检查三处配置，触发器须已注册。

默认只在本轮参与者中核对有效贡献。若需要纳入在区域外造成有效伤害的玩家，可在来源处设置 `candidates: contributors`。锁定参战名单的场次始终受名单限制。仅站在附近或者只统计时长，都无法满足这里的个人贡献要求。

如果服务端已经注册并验证了具体动作，可在同一来源增加 `contribution-facts: [verified.mechanism.rescue]`。将示例名换成实际来源和动作名。玩家有效救援但伤害为零时也能记进度，示例奖池的 `score > 0` 仍只发给有伤害的玩家。仅添加这个配置不会自动识别救援。

玩家离线后仍可记账。进度、发奖和领取分别确认，重试沿用原场次的回执。统计缺失时先核对原单，避免手工重复发放。

## 四种分配模式与可用变量

`distributions` 中的 `grants` 列表支持四种发放模式，并可在 `when` 中使用 `score`（得分）、`share`（占总分比例）和 `rank`（排名，从 1 开始，同分按玩家 UUID 稳定排序）：

| `mode` | 分配规则 |
| --- | --- |
| `each` | 为每位满足 `when` 的参与者各自执行指定抽数 |
| `split` | 按得分比例分配固定总抽数 `rolls`（总分为 0 时不分配） |
| `weighted` | 每次抽取按得分权重随机选中一名参与者（总分为 0 时不分配） |
| `shared` | 将奖励生成在事件提供的公共世界位置 |

## 异常订单排查与人工核对

由于玩家背包、第三方经济插件与数据库无法合并在同一事务中，若发奖期间遇到停机、超时或缺少完整统计，订单会进入待核对状态（如 `REVIEW` / `UNKNOWN` / `BUSY`），不会盲目重发或按零伤害草率结案：

1. 先执行 `/fortune inspect <订单UUID>` 查看订单阶段、步骤 UUID 与来源服，对照玩家背包、Parcel 回执、经济记录及服务端日志核实实情，**不要重复扣费或直接另行补发**。
2. 确认原依赖插件、数据库与配置均已恢复后，优先在原服执行 `/fortune resume <订单UUID>` 继续推进原订单。
3. 若确需人工裁决某一步骤，在独立核实后执行 `/fortune resolve <订单UUID> <步骤UUID> accepted confirm`（确认该步骤已完成并继续）或 `rejected confirm`（终止本单，不会自动撤回先前已完成步骤）。

多服共用数据库时，请在 `plugins/Tenon/data.yml` 为各子服设置唯一且稳定的 `server-id`，切勿在仍有待核对订单时切换到空数据库。

## 运行预算与可信扩展（`config.yml`）

`plugins/Fortune/config.yml` 中的宿主容量参数在**重启服务器**后生效（配置目录内的奖池与规则可用 `/fortune reload` 热重载）：

| 配置项 | 默认值 | 说明 |
| --- | ---: | --- |
| `max-in-flight` / `per-source` / `per-player` | `256` / `128` / `8` | 全局并发、单来源并发与单玩家同时进行中的抽取上限 |
| `queue-capacity` | `1024` | 待执行抽取队列容量上限 |
| `callbacks-per-tick` / `budget-micros` | `24` / `750` | 每 tick 回调上限与主线程软预算（微秒） |
| `ui-effects-per-tick` | `4` | 每 tick 触发的界面与特效表现上限 |
| `vanilla-max-work` / `vanilla-max-stacks` / `vanilla-max-pending` | `64` / `16` / `128` | 原版掉落改写的每 tick 工作量、单次堆叠数与待落地队列上限 |
| `extensions.enabled` | `false` | 是否启用 `extensions/` 下的本地扩展（仅限审查过源码的可信服主使用） |

排查队列积压或发放耗时时，可执行 `/fortune stats` 查看队列长度与等待时间；完整指令与权限见 [指令与权限大全](/guide/commands#fortune)。
