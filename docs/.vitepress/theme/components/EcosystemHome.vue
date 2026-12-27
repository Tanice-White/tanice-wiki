<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'

interface PluginNode {
  id: string
  name: string
  layer: 'gameplay' | 'growth' | 'reward' | 'world' | 'visual' | 'foundation'
  role: string
  summary: string
  link: string
  deps: string[]
}

const plugins: PluginNode[] = [
  { id: 'crucible', name: 'Crucible', layer: 'gameplay', role: '物品与装备', summary: '制作自定义武器、防具、消耗品与工具，支持模板继承、原生手感组件和多形态切换。', link: '/plugins/crucible', deps: ['tenon', 'mythattr', 'impulse', 'charter', 'parcel'] },
  { id: 'impulse', name: 'Impulse', layer: 'gameplay', role: '技能与战斗', summary: '编写主动技能、伤害规则、持续决策行为、战斗统计、扇形/弹道/法阵攻击与悬浮剑阵。', link: '/plugins/impulse', deps: ['tenon', 'mythattr', 'lineage', 'parallax', 'visor', 'charter'] },
  { id: 'craftrite', name: 'CraftRite', layer: 'gameplay', role: '合成与仪式', summary: '搭建多方块/实体祭坛仪式、支持超大滚动网格的矩阵工坊，并扩展原版工作台、熔炉与锻造台。', link: '/plugins/craftrite', deps: ['tenon', 'crucible', 'charter', 'mythattr', 'parcel', 'habitat', 'visor', 'parallax'] },
  { id: 'mastery', name: 'Mastery', layer: 'growth', role: '熟练度与成长', summary: '让采矿、探索和战斗积累熟练度，解锁可重选的成长路线，或消耗物品获得永久强化。', link: '/plugins/mastery', deps: ['tenon', 'mythattr', 'charter', 'impulse', 'crucible', 'fortune', 'visor'] },
  { id: 'custody', name: 'Custody', layer: 'growth', role: '保管与装备槽', summary: '为玩家增加随身保管槽和戒指等装备位，配置解锁条件、互斥组和连续占位。', link: '/plugins/custody', deps: ['tenon', 'crucible', 'mythattr', 'charter', 'visor'] },
  { id: 'fortune', name: 'Fortune', layer: 'reward', role: '奖池与事件结算', summary: '配置加权与保底奖池、原版掉落改写，以及按事件伤害或参与时长公平分配战利品。', link: '/plugins/fortune', deps: ['tenon', 'crucible', 'parcel', 'habitat', 'impulse', 'charter', 'visor', 'parallax'] },
  { id: 'parcel', name: 'Parcel', layer: 'reward', role: '暂存箱与可靠交付', summary: '统一收纳多插件离线与溢出物品，支持按背包空间分次领取、双布局图形收件箱与安全核对。', link: '/plugins/parcel', deps: ['tenon', 'crucible', 'visor'] },
  { id: 'habitat', name: 'Habitat', layer: 'world', role: '世界生态与事件', summary: '按结构、群系、网格或区域组织地点、自然刷怪变体、仪式触发事件、阶段雾效与 HUD 表现。', link: '/plugins/habitat', deps: ['tenon', 'strata', 'mythattr', 'lineage', 'impulse', 'charter', 'craftrite', 'visor', 'parallax'] },
  { id: 'strata', name: 'Strata', layer: 'world', role: '世界生成与地形', summary: '用 YAML 定义主世界、独立维度、地形起伏、群系、遗迹结构、静态矿脉与分维度世界边界。', link: '/plugins/strata', deps: [] },
  { id: 'visor', name: 'Visor', layer: 'visual', role: '2D 界面与按键', summary: '绘制自定义 HUD、战斗统计侧栏、超大滚动工坊皮肤、收件箱界面，并支持绑定额外快捷键。', link: '/plugins/visor', deps: ['tenon'] },
  { id: 'parallax', name: 'Parallax & Studio', layer: 'visual', role: '3D 特效与创作', summary: '在游戏世界播放 3D 刀光、局部雾效与伤害飘字，配合离线桌面工具 Studio 可视化制作四类工程。', link: '/plugins/parallax', deps: ['tenon'] },
  { id: 'mythattr', name: 'MythAttr', layer: 'foundation', role: '属性与数值', summary: '添加攻击力、暴击、蓝条/体力条、动态资源流与自定义 Buff，并可拦截、缩放或转译原版药水。', link: '/plugins/mythattr', deps: ['tenon', 'visor'] },
  { id: 'charter', name: 'Charter', layer: 'foundation', role: '成就与资格', summary: '管理自定义成就、条件进度、精确游戏资格（ach:/cap:）与限时授权，不接管 Bukkit 行政权限组。', link: '/plugins/charter', deps: ['tenon', 'visor'] },
  { id: 'lineage', name: 'Lineage', layer: 'foundation', role: '阵营与友伤', summary: '划分玩家、卫兵、召唤物与怪物的有向敌我关系，让范围技能和剑阵不误伤队友、精准锁敌。', link: '/plugins/lineage', deps: ['tenon'] },
  { id: 'tenon', name: 'Tenon', layer: 'foundation', role: '存档与条件', summary: '全套插件的公共前置：单服自动存 SQLite，多服一键切 MySQL + Redis，并提供共享命名条件与通用公式语法。', link: '/plugins/tenon', deps: [] }
]

const hoveredId = ref<string | null>(null)
const hoveredNode = computed(() => plugins.find((p) => p.id === hoveredId.value) ?? null)

const layerGroups = [
  { key: 'gameplay', title: '装备与战斗' },
  { key: 'growth', title: '成长与槽位' },
  { key: 'reward', title: '奖励与交付' },
  { key: 'world', title: '世界与生态' },
  { key: 'visual', title: '界面与特效' },
  { key: 'foundation', title: '基础系统' }
] as const

function relationClass(node: PluginNode): string {
  if (!hoveredId.value) return ''
  if (node.id === hoveredId.value) return 'is-focused'
  if (hoveredNode.value?.deps.includes(node.id)) return 'is-upstream'
  if (node.deps.includes(hoveredId.value)) return 'is-downstream'
  return 'is-dimmed'
}

function relationTag(node: PluginNode): string | null {
  if (!hoveredId.value || node.id === hoveredId.value) return null
  if (hoveredNode.value?.deps.includes(node.id)) return '需要前置'
  if (node.deps.includes(hoveredId.value)) return '搭配使用'
  return null
}
</script>

<template>
  <div class="wiki-home">
    <section class="hero">
      <div class="sky">
        <img :src="withBase('/frostmoon-cover.png')" alt="霜月圣殿封面插画" fetchpriority="high">
      </div>
      <div class="badge">Paper 26.2 · Java 25</div>
      <h1>Tanice RPG 插件生态 Wiki</h1>
      <p class="subtitle">
        给服主和玩法配置作者准备的中文使用手册。按 <code>Ctrl + K</code> 可直接搜索任意配置项、变量或指令。
      </p>
      <div class="actions">
        <a :href="withBase('/guide/overview')" class="btn primary">服主安装 →</a>
        <a :href="withBase('/player/start')" class="btn">玩家 · 从背包开始</a>
        <a :href="withBase('/guide/workflow')" class="btn">综合示例</a>
        <a :href="withBase('/guide/commands')" class="btn">指令与权限大全</a>
      </div>
    </section>

    <section class="directory">
      <div class="dir-head">
        <h2>按插件查阅 Wiki</h2>
        <span class="dir-tip">鼠标移到卡片上，可查看该插件<span class="up">需要哪些前置</span>以及<span class="down">可搭配哪些插件</span></span>
      </div>

      <div v-for="group in layerGroups" :key="group.key" class="layer-block">
        <div class="layer-title">{{ group.title }}</div>
        <div class="grid" :class="'grid-' + group.key">
          <a
            v-for="p in plugins.filter(item => item.layer === group.key)"
            :key="p.id"
            :href="withBase(p.link)"
            class="card"
            :class="relationClass(p)"
            @mouseenter="hoveredId = p.id"
            @mouseleave="hoveredId = null"
          >
            <div class="card-head">
              <strong>{{ p.name }}</strong>
              <span v-if="relationTag(p)" class="rel">{{ relationTag(p) }}</span>
              <span v-else class="role">{{ p.role }}</span>
            </div>
            <p>{{ p.summary }}</p>
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wiki-home {
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px 24px 80px;
  container-type: inline-size;
}

.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin-bottom: 40px;
  padding: 54px 36px;
  min-height: 33.333cqw;
  border-radius: 16px;
  background: #0b0d13;
  --vp-c-text-1: #fff;
  --vp-c-text-2: #e4e6ef;
  --vp-c-brand-1: #ffd394;
  --vp-c-brand-2: #ffe4ba;
  --vp-c-bg-soft: #272535;
  --vp-c-border: #ffffff38;
  --forge-surface: #151724d9;
  --forge-surface-hover: #292934;
}
.sky {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.sky img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 77% top;
  mask-image: linear-gradient(to right, #000b, #0009 38%, black 61%);
}
.badge {
  font: 13px var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
  margin-bottom: 14px;
}
@container (max-width: 825px) {
  .hero { padding: 0 20px 24px; }
  .sky { display: block; position: relative; inset: auto; margin: 0 -20px 16px; }
  .sky img { height: clamp(182px, 43cqw, 310px); object-position: 91% top; mask-image: linear-gradient(black 74%, transparent); }
}

.hero h1 {
  width: fit-content;
  font-size: clamp(21px, 7.4cqw, 42px);
  line-height: 1.22;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
  margin: 0 0 12px;
}

.subtitle {
  max-width: 425px;
  font-size: 15.5px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
  margin: 0 0 24px;
}

.subtitle code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.88em;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
}

.actions {
  width: fit-content;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 9px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  background: var(--forge-surface);
  border: 1px solid var(--vp-c-border);
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.btn:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--forge-surface-hover);
}
.btn.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #0B0D13;
}
.btn.primary:hover {
  background: var(--vp-c-brand-2);
}

@media (max-width: 540px) {
  .wiki-home { padding: 12px 16px 60px; }
  .hero { margin-bottom: 24px; }
  .actions { width: 100%; display: grid; grid-template-columns: 1fr 1fr; }
  .btn { justify-content: center; padding: 9px 4px; font-size: 13px; }
  .btn.primary { grid-column: 1 / -1; }
}

.dir-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 18px;
}
.dir-head h2 {
  font-size: 19px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin: 0;
}
.dir-tip { font-size: 13px; color: var(--vp-c-text-3); }
.up { color: var(--vp-c-brand-1); font-weight: 600; margin: 0 2px; }
.down { color: var(--forge-cyan); font-weight: 600; margin: 0 2px; }

.layer-block { margin-bottom: 20px; }
.layer-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-3);
  letter-spacing: 0.04em;
  margin-bottom: 8px;
}

.grid { display: grid; gap: 10px; }
.grid-gameplay { grid-template-columns: repeat(3, 1fr); }
.grid-growth, .grid-reward { grid-template-columns: repeat(2, 1fr); }
.grid-world { grid-template-columns: repeat(2, 1fr); }
.grid-visual { grid-template-columns: repeat(2, 1fr); }
.grid-foundation { grid-template-columns: repeat(4, 1fr); }

.card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 15px 16px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background: var(--forge-surface);
  text-decoration: none;
  transition: border-color 0.15s ease, opacity 0.15s ease;
}
.card:hover, .card.is-focused { border-color: var(--vp-c-brand-1); }
.card.is-upstream { border-color: rgba(230, 169, 83, 0.7); }
.card.is-downstream { border-color: rgba(56, 189, 248, 0.7); }
.card.is-dimmed { opacity: 0.4; }

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.card-head strong { font-size: 15px; color: var(--vp-c-text-1); }
.role { font-size: 12px; color: var(--vp-c-text-3); }
.rel { font-size: 11px; font-weight: 600; padding: 1px 7px; border-radius: 5px; }
.is-upstream .rel { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.is-downstream .rel { color: var(--forge-cyan); background: var(--forge-cyan-soft); }

.card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.62;
  color: var(--vp-c-text-2);
}

@media (max-width: 960px) {
  .grid-gameplay, .grid-foundation { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 640px) {
  .grid-gameplay, .grid-growth, .grid-reward, .grid-world, .grid-visual, .grid-foundation { grid-template-columns: 1fr; }
}
</style>
