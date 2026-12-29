---
title: 综合示例与接入
prev:
  text: 安装与目录结构
  link: /guide/overview
next:
  text: 指令与权限大全
  link: /guide/commands
---

# 综合示例与接入

下文为独立的 Studio 采矿示例。[沉星湖测试服](/player/start#start)按水下步行计算成长，另有[收件箱可选接法](/plugins/parcel)。两套示例的世界、成长来源与保管位置不同。

## 玩家路线 · 初见铁矿 {#player}

[从背包开始](/player/start#start)，或用普通书右击空气。打开帮助核对本服玩法，先试[存取物品](/player/storage#storage)，再用石镐开采天然普通铁矿石。查看[成就与资格](/player/achievements#achievements)，回到[成长与重选](/player/growth#growth)选定一项收益。遇到问题可查[为什么没有进度](/player/progress#progress)和[操作未确认](/player/pending#pending)。全程无需指令。

## 服主路线 · 接入示例 {#setup}

1. 准备独立存储和干净的 Paper 26.1.2 或 26.2 测试服，使用 Java 25。安装同版本线的 Tenon、MythAttr、Crucible、Charter、Mastery、Custody 和 Visor。保留属性 `max_hp` 和 `attack`。首次生成前设置 `server.properties` 中的 `level-name=fixture`。
2. 停服时从 Studio 源码 `examples/visor/server/plugins/` 按原目录放入测试服的 `plugins/`，包括 `Visor/styles/`。不要覆盖正式数据。原版保留 `enforce-client: false` 和 Charter 的 `display.vanilla-fallback: true`。模组客户端使用同版 Visor，将 `examples/visor/resource-pack/assets/` 合入客户端资源包。
3. 在 `Visor/config.yml` 核对 `navigation`。用主手的 `BOOK` 右击空气或按 `key.keyboard.k` 打开 `/visor menu`。背包附件 `attach:accessories` 的按钮用 `on.left` 绑定同一玩家指令。表中权限用于限制导航项显示，目标插件还会复核玩家资格。帮助页用每项的 `help` 文案。

| 入口 | 玩家指令 | 导航权限 |
| --- | --- | --- |
| 成长 | `/mastery open` | `mastery.use` |
| 保管 | `/custody open` | `custody.use` |
| 成就 | `/charter menu` | `charter.menu` |
| 帮助 | `/visor guide` | 无 |

新建页面见 [Studio 界面工作台](/plugins/parallax-workbenches#business-pages)，也可以直接修改 [Visor 示例模板](/plugins/visor#journey)。只需改变按钮用途时，直接改玩家指令即可。

### 调整条件与验收

- 修改世界名时，同步更新 `Charter/config.yml` 的 `harvest.generation-worlds`、`Charter/achievements/mine.yml` 的 `match.world` 和 `Mastery/definitions/mine.yml` 的 `sources.iron.worlds`。两个来源均使用 `vanilla:block_harvest`，匹配天然普通铁矿石、生存、合格工具、原版提供方和已复核掉落。无法保证[来源连续](/plugins/charter#harvest)时请清空可信世界。
- 成就 `mine:first` 授予 `mine.iron`。成长节点和 `Custody/slots/mine.yml` 的 `demo:ore` 都检查 `self.capability.mine.iron`。示例只配置保管，`demo:bag` 六格，另两格需要资格。另设装备请看 [Custody](/plugins/custody)。
- 用普通玩家走上面的路线。确认首次动作栏增加 2 经验、成就完成、额外位置可用、同组能力只能生效一项。放置后再挖不应增加经验。重开页面核对物品数量与选择。关闭动作栏提示可修改 `Mastery/config.yml` 的 `progress-action-bar`。
- 换样式时在 Studio 检查所有预设的按钮命令、字段和槽地址，合并导出四页。移除业务时一起移除入口、模板按钮和相关条件。撤下前先取回测试物品，确认无待核对请求，再停服恢复原配置。

## 服主扩展示例 · 霜月圣殿

下面是独立的多插件配置，和初见铁矿分别使用。

这一篇用一套真实可串联的配置，带你走通全生态的完整玩法流程：

用 **Strata** 在主世界生成「霜月拱门」遗迹 → 用 **Habitat** 监听雷暴夜，在每座拱门独立刷出带 **MythAttr** 属性与 **Lineage** 阵营的守卫 → 玩家拿着 **Crucible** 双形态冰刃按 `R` 键切换月相/日相、左键放出 **Impulse** 扇形冰斩和 **Parallax** 3D 刀光 → 击败守卫后，由 **Fortune** 按有效伤害结算战利品并投递到 **Parcel** 暂存箱，同时推进 **Charter** 成就并解锁高阶资格 → 用 **CraftRite** 祭坛打造进阶圣刃 → 屏幕侧栏与左下角的 **Visor** HUD 实时显示法力条、实时 DPS 与技能冷却。

## 第 1 步：配好存档与共享条件（Tenon）

先在 `plugins/Tenon/data.yml` 选好存档方式，再在 `plugins/Tenon/conditions/citadel.yml` 定义一条全服复用的「雷暴夜」命名条件：

```yaml
# plugins/Tenon/data.yml（sqlite.file 默认相对 plugins/Tenon/ 目录）
storage:
  type: sqlite
  sqlite:
    file: state.db
sync:
  type: local
```

```yaml
# plugins/Tenon/conditions/citadel.yml
storm_night: "(world.time >= 13000 || world.time <= 500) && world.thundering"
```

定义好之后，MythAttr、Impulse、CraftRite 和 Habitat 都能直接写 `conditions.storm_night` 引用这条条件。

## 第 2 步：分清敌我阵营（Lineage）

在 `plugins/Lineage/factions.yml` 里把 `citadel:frost_guard` 与原版玩家设为双向敌对。这样玩家的扇形冰斩和召唤物会自动跳过队友，只锁定守卫：

```yaml
factions:
  "citadel:frost_guard":
    self-attitude: ALLY

diplomacy:
  - { from: "vanilla:player", to: "citadel:frost_guard", relation: ENEMY }
  - { from: "citadel:frost_guard", to: "vanilla:player", relation: ENEMY }
```

## 第 3 步：加属性、动态蓝条与减速 Buff（MythAttr）

先在 `plugins/MythAttr/stats.yml` 里建好攻击力、暴击率、冰霜强度，以及按在线状态自动回复的 `mana`：

```yaml
stats:
  attack:      { base: 8.0, min: 0.0 }
  crit_chance: { base: 0.1, min: 0.0, max: 1.0 }
  frost_power: { base: 0.0, min: 0.0 }
  max_mana:    { base: 100.0, min: 0.0 }

resources:
  mana:
    max_stat: max_mana
    initial_ratio: 1.0
    max_change_policy: PROPORTIONAL
    flow:
      interval: 20
      delay: { after: [COST], ticks: 40 }
      rules:
        - when: "conditions.storm_night"
          per_second: "6.0 + self.stat.frost_power * 0.25"
        - per_second: "4.0 + self.stat.frost_power * 0.2"
```

接着在 `plugins/MythAttr/buffs.yml` 里做一个最多叠 5 层的「霜噬」减速 Buff：

```yaml
buffs:
  frostbite:
    duration_ticks: 100
    clock_type: ONLINE_TIME
    stacking:
      ownership: SHARED_ON_TARGET
      mode: STACK_UP_TO_MAX
      max_stacks: 5
      refresh: REFRESH
    modifiers:
      - { stat: move_speed, bucket: INC, value: -0.08, scale_by_stacks: true }
```

## 第 4 步：配一条击杀守卫解锁资格的成就（Charter）

在 `plugins/Charter/achievements/frost_citadel.yml` 中新建一条成就：使用 `frost_moon_slash` 击杀 10 名敌人后，自动派生资格 `citadel.tier2`（后续可作为高阶装备、技能或祭坛配方的 `cap:citadel.tier2` 门禁）：

```yaml
achievements:
  "citadel:slay_guards":
    title: "破冰者"
    criteria:
      kills:
        trigger: "impulse:skill_kill"
        match:
          skill: "frost_moon_slash"
        target: 10
    grants:
      - citadel.tier2
```

## 第 5 步：放好 3D 刀光特效（Parallax）

在桌面软件 `Parallax Studio` 里做好冰霜刀光 `citadel:frost_slash` 并导出：

1. 把导出的 `.paxe` 文件放进服务端 `plugins/Parallax/effects/`。
2. 将贴图、索引和着色器合并到客户端资源包。`.paxe` 由 Paper 传输，常用公开作品可加入 [预热名单](/plugins/parallax#公开作品预热)。
3. 重载 Parallax 后，在技能里填 `start: "citadel:frost_slash"`，挥剑时附近装了客户端 Mod 的玩家即可看到 3D 刀光。

## 第 6 步：绑上 `R` 键并写出斩击技能（Impulse）

先在 `plugins/Impulse/impulse.yml` 里注册快捷键 `stance`（默认绑定键盘 `R`）：

```yaml
visor:
  stance: key.keyboard.r
```

再在 `plugins/Impulse/skills/frost_moon_slash.yml` 里写斩击技能：冷却 16 tick、耗 12 点法力、播 3D 刀光并开启物品冷却遮罩、向前方 4.5 格扇形出伤并叠 1 层霜噬。切到日相（`item.state.solar`）时自动多打 35% 伤害：

```yaml
frost_moon_slash:
  gate:
    cooldown: 16
    costs:
      start: { mana: 12 }
  drive: { mode: ONCE }
  cue:
    start: "citadel:frost_slash"
    item-cooldown: ALWAYS
  delivery:
    shape: SECTOR
    range: 4.5
    angle: 110
    impact:
      formula: "(attacker.attack * 1.2 + attacker.frost_power * 0.35) * (1 + item.state.solar * 0.35)"
      tags: [damage.physical.melee]
      rules:
        - trigger: hit
          target: hit
          buff: { id: frostbite, stacks: 1, duration: 100 }
```

## 第 7 步：把属性、模型、多形态和技能装到一把剑上（Crucible）

在 `plugins/Crucible/items/frost_moon_blade.yml` 中组装武器。按 `R` 键在 `lunar` 与 `solar` 之间切换，左键挥出冰斩：

```yaml
frost_moon_blade:
  material: DIAMOND_SWORD
  name: "<gradient:#80d8ff:#e1f5fe>霜月圣刃</gradient>"
  slots: [main_hand]
  stats:
    attack: 18
  components:
    clear_vanilla_attributes: true
    swing_animation: { type: WHACK, duration: 10 }
    states:
      default: lunar
      entries:
        lunar:
          item_model: "citadel:frost_blade_lunar"
          stats: { frost_power: 15 }
          tags: [stance_lunar]
        solar:
          item_model: "citadel:frost_blade_solar"
          stats: { crit_chance: 0.25 }
          tags: [stance_solar]
  rules:
    - trigger: left
      cast: frost_moon_slash
    - trigger: "visor:stance"
      effect:
        type: "crucible:cycle_state"
        states: [lunar, solar]
        reset_frame: true
```

## 第 8 步：用 Strata 生成遗迹，用 Habitat 驱动雷暴遭遇

在 `plugins/Strata/structures/valley/arch.yml` 中定义主世界自然生成的遗迹结构 `highland:arch`（配套模板放进 `templates/`）：

```yaml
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

接着在 `plugins/Habitat/` 下放四份短配置，让每一座自然生成的 `highland:arch` 在雷暴夜来临时各自独立刷出一只守卫，被击败后进入冷却阶段：

::: code-group
```yaml [sites/arch.yml]
id: citadel:arch
select:
  dimension: minecraft:overworld
  structure: highland:arch
instance: structure_start
bounds: { expand: 24 }
activate: { nearby: 64, idle-after: 30s }
```

```yaml [actors/guard.yml]
id: citadel:frost_guard
entity: minecraft:iron_golem
attributes: habitat:inline
faction: citadel:frost_guard
params:
  modifier.attack.flat: "12"
```

```yaml [populations/guard_watch.yml]
id: citadel:guard_watch
site: citadel:arch
actor: citadel:frost_guard
source: managed
placement: { anchor: structure_center, radius: 12, surface: walkable }
limit: { per-site: 1 }
replenish: on_entry
```

```yaml [events/storm_trial.yml]
id: citadel:storm_trial
site: citadel:arch
initial: quiet
clock: active
reliable-emits: [citadel:arch_cleared]
interrupt-states: [awake]
states:
  quiet:
    transitions:
      - signal: condition_enter
        when: "conditions.storm_night"
        to: awake
  awake:
    populations: [citadel:guard_watch]
    transitions:
      - signal: population_defeated
        from: citadel:guard_watch
        emit: citadel:arch_cleared
        to: cleared
        priority: 20
      - after: 5m
        to: quiet
        priority: 10
  cleared:
    transitions:
      - after: 10m
        to: quiet
```
:::

## 第 9 步：按伤害结算战利品并投递暂存箱（Fortune + Parcel）

先在 `plugins/Crucible/items/frost_shard.yml` 定义掉落材料 `frost_shard`：

```yaml
frost_shard:
  material: AMETHYST_SHARD
  name: "<aqua>霜月结晶</aqua>"
  max_stack_size: 64
```

再在 `plugins/Fortune/sources/storm_trial.yml` 中接入上面的 `citadel:arch_cleared` 终局信号。守卫被击败后，所有造成有效伤害的玩家都会收到霜月结晶，统一存入 **Parcel**，不惧离线或满包（玩家随时 `/parcel` 领取）：

```yaml
rewards:
  citadel:frost_shard: { provider: crucible, item: "frost_shard", amount: 2 }

pools:
  citadel:clear_reward:
    entries:
      - { reward: "citadel:frost_shard" }

distributions:
  citadel:by_damage:
    score: damage
    grants:
      - { mode: each, when: "score > 0", pool: "citadel:clear_reward", delivery: parcel }

sources:
  citadel:arch_finish:
    provider: habitat
    event: "citadel:storm_trial"
    emit: "citadel:arch_cleared"
    distribution: "citadel:by_damage"
    metrics: [damage]
    start-state: quiet
    statistics-states: [awake]
```

## 第 10 步：用 CraftRite 开放二阶锻造，用 Visor 画 HUD

玩家拿到资格 `cap:citadel.tier2` 与霜月结晶后，就可以在 `CraftRite` 工坊配方里用 `permission: "cap:citadel.tier2"` 开放高阶圣刃合成（装了 Visor 客户端 Mod 时自动展示自定义 2D 工坊皮肤）；同时在 `plugins/Visor/hud.yml` 或 Studio 样式里绑定 `mythattr:mana`、`{impulse.dps}` 与技能冷却 `impulse:cd.left`，屏幕即可实时显示法力条、个人实时 DPS 与按键冷却进度。

## 第 11 步（可选）让通关资格解锁成长与装备位 {#growth}

玩家拿到 `citadel.tier2` 后，可以把通关收益延伸到下一次挑战。下面两份配置可单独使用。请先确认 [Charter](/plugins/charter) 中已经授予玩家这项资格。

在 `plugins/Mastery/definitions/citadel.yml` 里记录 [Impulse](/plugins/impulse) 结算的有效伤害。累计 100 点经验并持有资格时，玩家获得 2 点生命上限。重复攻击同一目标的收益在 10 秒窗口内递减。

```yaml
skills:
  citadel_combat:
    thresholds: [100, 300, 700]
    sources:
      damage:
        event: impulse:damage
        rate: 1
        window: {millis: 10000, per-target: true, decay: 0.8, cap: 100}
nodes:
  frost_guard:
    skill: citadel_combat
    level: 1
    condition: self.capability.citadel.tier2
    stats: {max_hp: 2}
```

这个来源统计所有符合条件的战斗，未限定圣殿区域。执行 `/mastery reload` 后，用 `/mastery show` 查看进度。

在 `plugins/Custody/slots/citadel.yml` 添加一个戒指位。为 [Crucible](/plugins/crucible) 戒指模板添加 `ring` 标签，并将 `'citadel:ring'` 加入模板的 `slots` 列表。

```yaml
slots:
  citadel:ring:
    equipment: true
    unlock: self.capability.citadel.tier2
    allow: ['#ring']
```

加载后通过[保管页](/player/storage#storage)将戒指放入 `citadel:ring/0`。核对装备见[管理指令](/guide/commands#custody)。更多示例见 [Mastery 成长路线](/plugins/mastery) 和 [Custody 装备槽](/plugins/custody)。
