---
title: 攻击形态与模板
prev:
  text: 技能与按键
  link: /plugins/impulse
next:
  text: 召唤与剑阵
  link: /plugins/impulse-summon
---

# 攻击形态与模板

写好技能的冷却和按键方式后，用 `delivery:`（单段攻击）或 `deliveries:`（多段连击）来决定这招怎么打中敌人——是近战扇形挥砍、穿透激光、会弹跳回旋的飞刀、带预警的地板法阵，还是持续连线。

## 五种常见攻击形态

### 1. 扇形挥砍（`SECTOR`）

最常用的近战形态，检测角色正前方一定距离和角度内的敌人：

```yaml
delivery:
  shape: SECTOR
  range: 4.5
  angle: 110
  impact:
    formula: "attacker.attack * 1.25"
    tags: [damage.physical.melee]
```

### 2. 穿透射线（`RAY`）

沿准星瞬间打出一条直线判定，适合狙击、剑气激光和长枪穿刺：

```yaml
delivery:
  shape: RAY
  range: 18.0
  radius: 0.6
  max-targets: 3
  impact:
    formula: "attacker.spell_power * 1.4"
    tags: [damage.magic]
```

### 3. 飞行弹道（`PROJECTILE`）

不仅能做普通火球和箭矢，加上 `flight:` 还能做出弹跳飞刃、插地飞斧、回旋镖、扇形齐射和自动追踪弹：

```yaml
delivery:
  shape: PROJECTILE
  speed: 1.6
  range: 24.0
  radius: 0.45
  flight:
    bounces: 2
    homing: { turn-degrees-per-tick: 8, range: 12.0 }
    volley: { count: 3, spread-degrees: 18 }
  impact:
    formula: "attacker.attack"
    tags: [damage.physical.projectile]
```

`flight:` 常用玩法选项：

| 选项 | 效果 |
| --- | --- |
| `bounces` | 撞到墙或地面后最多弹跳几次 |
| `embed-ticks` | 命中方块后插在表面停留多久（tick） |
| `attach` / `bone` | 打中敌人后插在对方身上（或指定模型骨骼部位） |
| `return-ticks` | 飞出去之后隔多久自动折返飞回手里（回旋武器） |
| `pickup-ticks` / `pickup-radius` | 落地后允许玩家走过去捡回的时间和范围 |
| `end-speed` / `drain` | 飞行后段减速或命中后衰减参数 |
| `volley` / `homing` | 一次多发齐射（`count`、`spread-degrees`、`spacing`）以及自动追踪（`range`、`turn-degrees-per-tick`、`replan-ticks`、`reacquire`） |
| `object` | 声明可被二次控制的战斗对象组（见下方「战斗对象的二次控制」） |

如需让齐射出的多枚投射物沿不同平面和弯曲幅度弧线折返，可在投射技能中配置 `ARC_RETURN` 路径：

```yaml
path: { type: ARC_RETURN, smooth: true, planes: [0, 30], bends: [1, 2, 3] }
```

同一投递段内齐射多枚时，`planes`（平面角）与 `bends`（弯曲幅度）会各自循环取值（每个列表最多 64 项）；例如前四枚依次取 `(0, 1)`、`(30, 2)`、`(0, 3)`、`(30, 1)`，单发时始终取第一组。

**发射后换装备会改变伤害吗？** 发射时会记录技能与结算可能用到的攻击者属性，包括暴击和穿透。同一次齐射共用出手值，目标属性和保护规则在命中时复核。存在可以改写伤害包的预事件监听器，或扩展读取范围未知时，保留完整快照。

修改伤害规则前建议等已发射的攻击结束。若新规则需要旧快照中没有的属性，这一击会被拒绝。在 `visual-only` 或关闭 `targeting.collision` 的纯表现模式下，投射物按无碰撞开阔空间预览飞行（不模拟追踪/弹跳、不触发拾取奖励，`ARC_RETURN` 及折返直接回到发射点）；关闭 `presentation.trajectories` 仅隐藏弹道轨迹渲染，不改变命中判定。

### 4. 预警法阵与持续区域（`impulse:zone`）

适合做 Boss 地板红圈、冰霜新星、持续毒雾或贴身旋风，支持 `circle`（圆）、`sector`（扇形）、`ring`（圆环）、`rectangle`（矩形）4 种形状：

```yaml
delivery:
  shape: "impulse:zone"
  geometry: circle
  radius: 5.0
  anchor: fixed
  offset: 4.0
  telegraph-ticks: 20
  active-ticks: 60
  interval-ticks: 15
  impact:
    formula: "attacker.frost_power * 0.8"
    tags: [damage.magic]
```

- `telegraph-ticks`：预警时间，这段时间只出预警表现，不会造成伤害，给玩家留出躲避空间。
- `active-ticks` 与 `interval-ticks`：法阵总共持续多久、每隔多少 tick 造成一次伤害。
- `anchor` 与 `offset`：`fixed` 固定在施法落点不动，`follow` 跟着施法者移动与转向；`offset` 表示沿前方的平移距离（方块数）。
- **与 Parallax 区域特效对齐（`cue.delivery.transform`）**：
  - `AUTO`（默认）：把作品原点放在区域中心，自动套用偏移与尺寸缩放（适合单位半径/单位长宽的通用贴花与法阵作品）；
  - `AUTHORED`：适合在 Studio 中已经按真实方块尺寸和前伸距离画好的专属区域作品，作品原点位于施法者脚下、局部 `+Z` 朝前，不再自动缩放（仅适用于区域）。
  - 近战扇形开启 `follow-pitch: true` 时作品局部 `+Z` 沿准星俯仰角对齐；投射物主体应留在作品原点，避免叠加额外前向位移。

<WikiShot name="sanctum" caption="DawnSanctum 的 Studio 预览。用最外圈符文对齐技能半径，伤害判定仍由 Impulse 的区域配置决定。" />

### 5. 引导锁链（`impulse:tether`）

在自己和目标之间拉出一条持续生效的连接线，适合灵魂吸取、闪电链和牵引类技能（纯表现模式下，射线与连线按 `presentation.block-clipping` 决定是否按方块遮挡截断，连线指向固定落点且区域仅展示预警进度、不触发脉冲）：

```yaml
delivery:
  shape: "impulse:tether"
  range: 12.0
  radius: 0.8
  active-ticks: 40
  interval-ticks: 5
  end-parameter: target
  impact:
    formula: "attacker.spell_power * 0.5"
    tags: [damage.magic]
```

## 战斗对象的二次控制（`object:`） {#战斗对象的二次控制}

普通弹道投射物在 `flight.object` 中声明组，区域和连线在 `delivery.object`（或 `attack.object`）中声明组（创建与二次控制需同时开启 `execution.targeting.search` 与 `collision`，`guard` 另需 `execution.summons: true`）。同世界、同施法者、同组名的对象可跨技能操控，且技能自然结束不会清走尚未到期的对象：

```yaml
orb:
  attack:
    type: projectile
    range: 32
    speed: 1
    max-targets: 3
    flight:
      return-ticks: 6
      object: { group: orbs, interceptable: true, durability: 2, blast-radius: 3 }
  impact: { formula: 5 }

mine:
  attack: { type: impulse:zone, radius: 4, telegraph-ticks: 40, object: { group: mines } }
  impact: { formula: 8 }
```

在另一个技能的 `rules:` 中使用 `object:` 动作发出二次指令（支持在原技能通过 `object_created`、`object_hit`、`object_destroyed`、`object_reflected`、`object_detonated`、`object_returned`、`object_expired` 监听回调）：

```yaml
rules:
  - { trigger: start, object: { op: recall, group: orbs } }
  - { trigger: start, object: { op: detonate, group: mines, limit: 1 } }
  - { trigger: attack_pulse, object: { op: reflect, group: orbs, radius: 4, limit: 2 } }
```

| `op` 操作 | 作用说明 |
| --- | --- |
| `pause` / `resume` | 暂停或恢复弹体飞行与区域脉冲（寿命照常流逝，不补发错过的脉冲） |
| `stop` | 直接关闭己方组内投射物与区域，不触发引爆或自然到期事件 |
| `recall` / `redirect` | 召回至发令时施法者眼部坐标（须配置正数 `return-ticks`），或按施法者当前视线转向 |
| `detonate` | 区域按原形状提前执行一次脉冲并结束；弹体须配置 `blast-radius` 并在当前点结算 |
| `hit` / `destroy` / `reflect` | 对视线与半径内（默认 `3` 格、上限 `16` 格）其他所有者且 `interceptable: true` 的对象扣 1 点 `durability`、直接破坏或反转飞行方向 |
| `guard` | 将已有召唤组的阵型与搜索中心固定在主人发令时的脚下与朝向，用 `recall` 规则或区块卸载后恢复跟随 |

## 命中后出伤与接触控制（`impact` & `contact`）

每种攻击形态都在 `impact:` 里写伤害公式、伤害标签、击退力度以及命中触发效果；穿透衰减、单目标去重与受伤冷却策略写在 `contact:`：

```yaml
impact:
  formula: "attacker.attack * 1.3"
  tags: [damage.physical.melee]
  knockback: 0.4
  rules:
    - trigger: hit
      target: hit
      buff: { id: frostbite, stacks: 1, duration: 80 }
contact:
  once-per-target: true
  accepted-only: true
  multiply: 0.8
  cooldown: INDEPENDENT
```

- 仅需接触触发 Buff 或规则、不造成伤害或击杀时，在 `impact:` 中写 `operation: contact` 并省略 `formula` 与 `tags`（若在 `impulse.yml` 中保持接触开启但设置 `execution.settlement.damage: false`，普通命中同样以纯接触方式运行）。
- `contact.cooldown` 可选 `INDEPENDENT`（使用技能独立命中冷却）或 `VANILLA`（服从原版受伤冷却）。

## 一招里组合多段攻击（`deliveries:`）

想做「先横扫一刀，0.6 秒后在落点炸开一个冰环」，把 `delivery:` 换成列表 `deliveries:` 并为每段填写唯一 `id` 与延迟 `offset` 即可：

```yaml
combo_finisher:
  gate: { cooldown: 30 }
  drive: { mode: ONCE }
  deliveries:
    - id: sweep
      offset: 0
      delivery: { shape: SECTOR, range: 4.0, angle: 120 }
      impact: { formula: "attacker.attack", tags: [damage.physical.melee] }
    - id: nova
      offset: 12
      delivery:
        shape: "impulse:zone"
        geometry: circle
        radius: 4.5
        telegraph-ticks: 10
        active-ticks: 1
      impact: { formula: "attacker.attack * 1.6", tags: [damage.magic] }
```

## 把常用招式抽成可复用模板（`plugins/Impulse/attacks/*.yml`）

如果服务器里有十几把武器的招式都是「扇形横扫」，只是攻击距离和倍率不同，可以把公用骨架放进 `plugins/Impulse/attacks/cleave_template.yml`，用 `@参数名` 留出空位：

```yaml
cleave_template:
  type: sector
  parameters:
    reach: 4.0
    mult: 1.0
  range: "@reach"
  angle: 100
  step:
    impact:
      formula: "attacker.attack * @mult"
      tags: [damage.physical.melee]
```

具体技能里直接用 `attack:` 引用这个模板，并按需覆写参数即可：

```yaml
heavy_cleave:
  gate: { cooldown: 20 }
  drive: { mode: ONCE }
  attack:
    type: cleave_template
    reach: 5.2
    mult: 1.45
```
