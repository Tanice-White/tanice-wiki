import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import EcosystemHome from './components/EcosystemHome.vue'
import WikiShot from './components/WikiShot.vue'
import './obsidian.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('WikiShot', WikiShot)
    app.component('EcosystemHome', EcosystemHome)
  }
} satisfies Theme
