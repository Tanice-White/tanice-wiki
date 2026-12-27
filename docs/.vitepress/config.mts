import { defineConfig } from 'vitepress'

const rawBase = process.env.DOCS_BASE || '/tanice-wiki/'
const base = rawBase.endsWith('/') ? rawBase : rawBase + '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: 'Tanice Wiki',
  titleTemplate: ':title · Tanice Wiki',
  description: 'Paper 26.2 + Java 25 十五组件 RPG 生态中文 Wiki',
  appearance: 'dark',
  lastUpdated: false,
  cleanUrls: true,
  head: [
    ['meta', { name: 'theme-color', content: '#0B0D13' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Tanice Wiki',
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    darkModeSwitchLabel: '切换主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索 Wiki...',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            displayDetails: '显示详细结果',
            resetButtonTitle: '清空',
            backButtonTitle: '关闭',
            noResultsText: '没有找到相关词条',
            footer: {
              selectText: '打开',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },
    nav: [],
    sidebar: [
      {
        text: '玩家指南',
        items: [
          { text: '从背包开始', link: '/player/start' },
          { text: '装备与取回', link: '/player/storage' },
          { text: '成长与重选', link: '/player/growth' },
          { text: '成就与资格', link: '/player/achievements' },
          { text: '为什么没有进度', link: '/player/progress' },
          { text: '操作未确认', link: '/player/pending' }
        ]
      },
      {
        text: '服主指南',
        items: [
          { text: '安装与目录结构', link: '/guide/overview' },
          { text: '综合示例与接入', link: '/guide/workflow' },
          { text: '指令与权限大全', link: '/guide/commands' }
        ]
      },
      {
        text: '装备与战斗',
        items: [
          { text: 'Crucible · 物品与装备', link: '/plugins/crucible' },
          { text: 'Impulse · 技能与战斗', link: '/plugins/impulse' },
          { text: 'CraftRite · 合成与仪式', link: '/plugins/craftrite' }
        ]
      },
      {
        text: '成长与槽位',
        items: [
          { text: 'Mastery · 熟练度与成长', link: '/plugins/mastery' },
          { text: 'Custody · 保管与装备槽', link: '/plugins/custody' }
        ]
      },
      {
        text: '奖励与交付',
        items: [
          { text: 'Fortune · 奖池与事件结算', link: '/plugins/fortune' },
          { text: 'Parcel · 暂存箱与可靠交付', link: '/plugins/parcel' }
        ]
      },
      {
        text: '世界与生态',
        items: [
          { text: 'Habitat · 世界生态与事件', link: '/plugins/habitat' },
          { text: 'Strata · 世界生成与地形', link: '/plugins/strata' }
        ]
      },
      {
        text: '基础系统',
        items: [
          { text: 'MythAttr · 属性与数值', link: '/plugins/mythattr' },
          { text: 'Charter · 成就与资格', link: '/plugins/charter' },
          { text: 'Lineage · 阵营与友伤', link: '/plugins/lineage' },
          { text: 'Tenon · 存档与条件', link: '/plugins/tenon' }
        ]
      },
      {
        text: '界面与特效',
        items: [
          { text: 'Visor · 2D 界面与按键', link: '/plugins/visor' },
          { text: 'Parallax · 3D 特效与 Studio', link: '/plugins/parallax' }
        ]
      }
    ]
  }
})
