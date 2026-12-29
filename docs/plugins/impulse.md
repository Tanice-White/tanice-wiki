---
title: 技能与按键
prev:
  text: Crucible · 多形态与序列帧
  link: /plugins/crucible-visuals
next:
  text: 攻击形态与模板
  link: /plugins/impulse-delivery
---

# 技能与按键

Impulse 负责主动技能、伤害规则（`damage.yml`）、空间投递、悬浮剑阵、生物行为配置（`behaviors/`）以及战斗触发规则。技能文件放在 `plugins/Impulse/skills/` 下，快捷键与全局防护上限写在 `plugins/Impulse/impulse.yml`。

Impulse 里的技能是**通用招式库**，本身不写死绑定某一件武器；具体哪把武器按什么键放哪个技能，统一在 [Crucible 物品规则](/plugins/crucible#给武器绑上技能和战斗效果) 中配置。

## 让玩家从菜单使用技能

Visor 为可选依赖；未安装 Visor 时，原版左右键仍可触发已装备的单次技能，蓄力松手与滚轮调节需要配套 Visor 客户端。按需授予默认关闭的 `impulse.input`，菜单按钮执行 `/impulseinput left` 或 `/impulseinput right`，请求本人当前装备的单次技能；客户端握手成功后还可使用 `/impulseinput visor:按键名`。消耗、冷却与按键上下文由 Impulse 复核，不要把管理指令作为普通玩家入口。

## 写出第一个技能

在 `plugins/Impulse/skills/slash.yml` 中新建一个扇形挥砍：冷却 8 tick、前摇 2 tick、后摇 5 tick，向前方 4 格 100° 扇形最多 5 个敌对目标造成 `1 + attack × 0.5` 点近战伤害并附带击退和微挑空：

```yaml
slash:
  consume-block: false
  gate: { cooldown: 8, buffer: 3, cancel-from: 5, cancel-until: 7 }
  drive: { mode: ONCE, windup: 2, recovery: 5 }
  delivery: { shape: SECTOR, relation: ENEMY, range: 4, angle: 100, max-targets: 5 }
  impact:
    formula: '1 + attacker.attack * 0.5'
    tags: [damage.physical.melee]
    knockback: 0.35
    lift: 0.1
```

保存后先用 `/impulse lint` 预检，再执行 `/impulse reload` 热重载（会自动通知 Crucible 重编译装备规则；若同时改了物品文件，仍需重载 Crucible），也可以用 `/impulse skill cast slash` 试放（完整命令见 [指令与权限大全](/guide/commands#impulse)）。

## 给技能写伤害公式（`impact.formula`）

技能、攻击模板与召唤招式的伤害输入统一写在 `impact.formula`（固定数值可直接写 `formula: 8`），支持读取攻击方与受击方的 [MythAttr](/plugins/mythattr) 属性及条件分支：

```yaml
impact:
  formula: '1 + attacker.attack * 0.5 + if(target.defense >= 20, 2, 0)'
  tags: [damage.physical.melee]
```

- **公式语法**：支持 `attacker.<属性>`、`target.<属性>`（属性名含连字符时写 `attacker[wand-power]`）、四则运算、括号、`pow`、`min`、`max`、`clamp` 以及 `if(条件, 成立值, 否则值)`（支持 `>`、`>=`、`<`、`<=`、`==`、`!=`）。
- **蓄力倍率控制**：蓄力技能默认乘全局蓄力曲线；若在公式里显式使用 `0..1` 的 `charge`（如 `formula: 'attacker.attack * (1 + pow(charge, 2))'`），则完全由公式决定蓄力增伤。
- **发射瞬间锁定属性**：投射物和路径攻击在出手时锁定攻击者属性（包含装备、附魔与力量等药水加成），召唤物每次出手也会重新采样，命中时逐个读取目标防御与抗性；途中换武器或药水到期不会改写已发出的那一击。持续区域则在每次脉冲时重新采样。修改伤害规则前建议等已发射的攻击结束，以免旧攻击因缺少新规则所需字段而被拒绝。
- **两段分工明确**：技能 `impact.formula` 负责计算初始伤害输入，随后由 `damage.yml` 按 `tags` 统一处理暴击、护甲、抗性或分类型混合伤害（见 [伤害与原版接管](/plugins/mythattr-damage#单一伤害与分类型混合伤害-impulse-damage-yml)），请勿在两边重复减伤。只需要纯接触触发规则时写 `operation: contact` 并省略 `formula` 和 `tags`。

## 绑定额外快捷键与冷却 HUD（`R` / `V` / `G` 等）

在 `plugins/Impulse/impulse.yml` 里可以注册任意额外技能快捷键，装了 Visor 客户端 Mod 的玩家可在按键设置中自由改键：

```yaml
visor:
  stance: key.keyboard.r
  ultimate: key.keyboard.v
  recall: key.keyboard.g
```

- 注册后在 Crucible 武器规则里写 `trigger: "visor:stance"` 即可响应 `R` 键。
- **不要**把自定义键命名为 `left` 或 `right`，也不要把同一个默认键同时分给两个快捷键。
- **每按键冷却 HUD 绑定**：Impulse 会自动向 [Visor](/plugins/visor) 同步每个输入槽的技能状态与冷却进度，样式模板可直接绑定 `impulse:slot.<key>` 和 `impulse:cd.<key>`（例如 `impulse:cd.recall`、`impulse:cd.left`）。

## 冷却、耗蓝、门禁与冷却遮罩（`gate:` 与 `cue:`）

```yaml
frost_burst:
  gate:
    cooldown: "24 / max(0.5, action.rate)"
    buffer: 4
    cancel-from: 10
    cancel-until: 16
    permission: "cap:skill.frost_burst"
    costs:
      start:
        mana: 15
        stamina: 5
  cue:
    start: "citadel:frost_burst"
    item-cooldown: ALWAYS
```

- `cooldown`：支持整数或公式（单位 tick，20 tick = 1 秒）。
- `buffer` / `cancel-from` / `cancel-until`：预输入缓冲与连招取消窗口。
- `costs.start` / `costs.periodic`：起手一次性扣除（任一不足则不扣费）与引导模式周期扣费。
- `cue.item-cooldown`：控制是否同步显示原版物品冷却遮罩与 ActionBar 冷却提示（可设 `ALWAYS`、`NEVER` 或留空采用默认策略）。
- `gate.permission` 支持三种门禁前缀：

| `gate.permission` 示例 | 判断来源 |
| --- | --- |
| `impulse.skill.example` | Bukkit / LuckPerms 权限 |
| `cap:access.example` | [Charter](/plugins/charter) 当前世界的资格 |
| `ach:path:example` | [Charter](/plugins/charter) 已完成成就 |

## 点按、蓄力与持续引导（`drive:`）

::: code-group
```yaml [点按 ONCE]
drive:
  mode: ONCE
```

```yaml [蓄力 CHARGE]
drive:
  mode: CHARGE
  max-charge: 8
  hold: true
```

```yaml [引导 CHANNEL]
drive:
  mode: CHANNEL
  max-ticks: 60
  interval-ticks: 10
```
:::

- **ONCE**：点按即发。
- **CHARGE**：按住蓄力，松手或蓄满释放，伤害公式可用 `action.rate` 读取蓄力比例。若希望满蓄后持续保持姿态、等玩家松手才发射，设置 `hold: true` 并通过物品 `right` 或已注册的 `visor:` 按键触发（需配套客户端传回松手动作；命中、装备等自动触发不带松手动作）。
- **CHANNEL**：按住期间每 `interval-ticks` 触发一次判定。

## 生物按条件持续选招（`behaviors/*.yml`）

除了固定时间轴外，还可以用 `type: impulse:decision` 让生物根据自身血量、目标距离与技能冷却持续挑选招式，并在 [Habitat 生物配置](/plugins/habitat#装配生物-actors-yml) 中通过 `behavior: example_decision` 挂载：

```yaml
# plugins/Impulse/behaviors/example.yml
example_decision:
  type: impulse:decision
  interval: 10
  retry: 5
  rules:
    - when: "target.present && target.distance <= 4"
      skill: example_near
      wait: 30
    - when: "target.present && self.health_ratio < 0.5"
      skill: example_held
      max-ticks: 12
      on-timeout: release
      wait: 20
```

- `rules` 从上往下按顺序匹配，找到首个条件成立且不在冷却的技能后施放；若选到带 `hold: true` 的蓄力技能，可通过 `max-ticks` 与 `on-timeout`（如 `release`）控制生物最长蓄力时间。
- 持续决策仅挂载于生物，不能填入技能自身的 `behavior` 字段。同屏生物较多时可保留默认错峰检查，并用 `/impulse status` 观察决策队列状态。

### 生物感知、追击与返回

在行为配置中与 `rules` 同级添加 `perception`、`pursuit` 和 `movement`，即可统一控制生物的索敌范围、视线要求、追击距离与脱战回位行为：

```yaml
example_watch:
  type: impulse:decision
  perception: { radius: 8, interval: 10, line-of-sight: true, relation: ENEMY }
  pursuit: { distance: 16, forget-after: 40 }
  movement: { anchor: origin, radius: 16, speed: 1, return-distance: 1 }
```

上例让生物每 10 tick 检索 8 格内视线可达的敌对目标，最远追击 16 格；离开出生锚点超过 16 格后自动返回，回到 1 格内停止。生物不主动攻击玩家时，优先核对 [Lineage](/plugins/lineage) 的敌对关系、视线阻挡与区域保护。

## 在 Visor 显示个人实时战斗统计

启用 [Visor](/plugins/visor) 侧栏后，可直接在 `plugins/Visor/hud.yml` 的 `lines` 中加入以下占位符（自动包含归属于该玩家的召唤物贡献）：

```yaml
panels:
  sidebar:
    enabled: true
    lines:
      - '每秒伤害  {impulse.dps}'
      - '累计伤害  {impulse.damage}'
      - '有效治疗  {impulse.healing}'
```

- **有效统计口径**：伤害按实际扣除的生命计算（目标剩 6 血时打出 20 伤最多记 6）；治疗只统计明确标记施加者的有效回复（自然回复、回蓝和上限变化不计入）。
- **按需累计**：累计值在玩家打开首个引用统计键的界面时开始计算，多个面板共用计数，最后一个相关界面关闭后自动清零。
- 可在 `plugins/Impulse/impulse.yml` 中调整统计窗口与刷新频率（修改后 `/impulse reload` 生效）：

```yaml
statistics:
  dps-window-ticks: 200   # 范围 1–6000（默认 10 秒），修改后会重新开始统计
  refresh-ticks: 10       # 范围 1–1200，修改时保留累计值
```

## 控场拦截与服务器兼容

在 `plugins/Impulse/impulse.yml` 的 `policy:` 下统一管理控场拦截标签（如 `deny-actor-tags` 眩晕/沉默、`deny-target-tags` 无敌、`deny-dash-tags` 定身、`deny-external-tags` 霸体）以及每世界同屏上限。若服务器安装了常见反作弊插件（如 `GrimAC`），保持默认配置即可正常共存，无需手动关闭常规移动反作弊检测。
