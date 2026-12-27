<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, withBase } from 'vitepress'
import { computed, ref, watchPostEffect } from 'vue'

const { Layout } = DefaultTheme
const route = useRoute()
const { site } = useData()

interface SubTab {
  label: string
  link: string
}

interface PluginTabGroup {
  matchPrefix: string
  tabs: SubTab[]
}

const tabGroups: PluginTabGroup[] = [
  {
    matchPrefix: '/plugins/crucible',
    tabs: [
      { label: '创建物品', link: '/plugins/crucible' },
      { label: '继承与迁移', link: '/plugins/crucible-inherit' },
      { label: '原生组件', link: '/plugins/crucible-components' },
      { label: '多形态与序列帧', link: '/plugins/crucible-visuals' }
    ]
  },
  {
    matchPrefix: '/plugins/impulse',
    tabs: [
      { label: '技能与按键', link: '/plugins/impulse' },
      { label: '攻击形态与模板', link: '/plugins/impulse-delivery' },
      { label: '召唤与剑阵', link: '/plugins/impulse-summon' },
      { label: '规则与表达式', link: '/plugins/impulse-rules' }
    ]
  },
  {
    matchPrefix: '/plugins/craftrite',
    tabs: [
      { label: '多方块与仪式', link: '/plugins/craftrite' },
      { label: '工坊与批量队列', link: '/plugins/craftrite-stations' },
      { label: '原版合成扩展', link: '/plugins/craftrite-vanilla' }
    ]
  },
  {
    matchPrefix: '/plugins/fortune',
    tabs: [
      { label: '奖池、保底与掉落', link: '/plugins/fortune' },
      { label: '事件结算与预算', link: '/plugins/fortune-events' }
    ]
  },
  {
    matchPrefix: '/plugins/habitat',
    tabs: [
      { label: '地点与种群', link: '/plugins/habitat' },
      { label: '事件与容量配置', link: '/plugins/habitat-events' }
    ]
  },
  {
    matchPrefix: '/plugins/strata',
    tabs: [
      { label: '维度、地形与结构', link: '/plugins/strata' },
      { label: '预验收、激活与扩展', link: '/plugins/strata-deploy' }
    ]
  },
  {
    matchPrefix: '/plugins/mythattr',
    tabs: [
      { label: '属性与派生', link: '/plugins/mythattr' },
      { label: '资源与动态流', link: '/plugins/mythattr-resources' },
      { label: 'Buff 效果', link: '/plugins/mythattr-buffs' },
      { label: '伤害与原版接管', link: '/plugins/mythattr-damage' }
    ]
  },
  {
    matchPrefix: '/plugins/parallax',
    tabs: [
      { label: '播放与运行控制', link: '/plugins/parallax' },
      { label: 'Studio · 3D 特效与资源', link: '/plugins/parallax-studio' },
      { label: 'Studio · UI、合成与地形', link: '/plugins/parallax-workbenches' },
      { label: '客户端画面与诊断', link: '/plugins/parallax-client' }
    ]
  }
]

const defaultNavTabs: SubTab[] = [
  { label: '玩家指南', link: '/player/start' },
  { label: '安装与目录', link: '/guide/overview' },
  { label: '综合实战', link: '/guide/workflow' },
  { label: '指令与权限', link: '/guide/commands' }
]

const normalizedPath = computed(() => {
  const basePrefix = site.value.base.replace(/\/$/, '')
  let path = route.path
  if (basePrefix && path.startsWith(basePrefix)) {
    path = path.slice(basePrefix.length) || '/'
  }
  return path.replace(/\.html$/, '').replace(/\/$/, '') || '/'
})

const activeGroup = computed(() =>
  tabGroups.find((g) => normalizedPath.value === g.matchPrefix || normalizedPath.value.startsWith(g.matchPrefix + '-')) ?? null
)

const topbarTabs = computed(() => (activeGroup.value ? activeGroup.value.tabs : defaultNavTabs))

function isActiveTab(link: string): boolean {
  return normalizedPath.value === link
}

const root = ref<HTMLElement>()
// VitePress matches exact pages. Each plugin's other tabs share its landing link.
watchPostEffect((onCleanup) => {
  const path = normalizedPath.value
  const landing = activeGroup.value?.matchPrefix ?? path
  const link = root.value?.querySelector<HTMLAnchorElement>(
    `.VPSidebar a[href="${CSS.escape(withBase(landing))}"]`
  )
  if (!link) return
  link.setAttribute('aria-current', landing === path ? 'page' : 'location')
  link.scrollIntoView({ block: 'nearest' })
  onCleanup(() => link.removeAttribute('aria-current'))
})
</script>

<template>
  <div ref="root">
    <Layout>
      <template #nav-bar-content-after>
        <nav class="topbar-subtabs" :aria-label="activeGroup ? '当前插件专题' : '快速导航'">
          <a
            v-for="tab in topbarTabs"
            :key="tab.link"
            :href="withBase(tab.link)"
            class="topbar-tab"
            :class="{ 'is-active': isActiveTab(tab.link) }"
          >
            {{ tab.label }}
          </a>
        </nav>
      </template>

      <template #doc-before>
        <nav v-if="activeGroup" class="mobile-subtabs" aria-label="移动端专题切换">
          <a
            v-for="tab in activeGroup.tabs"
            :key="tab.link"
            :href="withBase(tab.link)"
            class="mobile-tab"
            :class="{ 'is-active': isActiveTab(tab.link) }"
          >
            {{ tab.label }}
          </a>
        </nav>
      </template>
    </Layout>
  </div>
</template>

<style scoped>
.topbar-subtabs {
  display: none;
  align-items: center;
  gap: 2px;
  margin-right: 12px;
  padding-right: 12px;
  border-right: 1px solid var(--vp-c-divider);
  height: 26px;
}

@media (min-width: 768px) {
  .topbar-subtabs {
    display: inline-flex;
    order: 1;
  }
}

.topbar-tab {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.14s ease, background-color 0.14s ease;
}

.topbar-tab:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.topbar-tab.is-active {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  font-weight: 600;
}

.mobile-subtabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}

@media (min-width: 768px) {
  .mobile-subtabs {
    display: none;
  }
}

.mobile-tab {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  text-decoration: none;
}

.mobile-tab.is-active {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  font-weight: 600;
}
</style>
