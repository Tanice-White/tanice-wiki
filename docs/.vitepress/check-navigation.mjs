import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = file => readFileSync(file, 'utf8')

function walkMarkdown(dir) {
  const result = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) result.push(...walkMarkdown(full))
    else if (entry.name.endsWith('.md')) result.push(full)
  }
  return result
}

// 1. Ensure sidebar & topbar links all resolve to real Markdown pages.
const navFiles = ['docs/.vitepress/config.mts', 'docs/.vitepress/theme/Layout.vue']
for (const file of navFiles) {
  for (const [, link] of read(file).matchAll(/link:\s*'(\/[^']+)'/g)) {
    assert(!link.startsWith('/player/'), `${file} 不应引用已移除的玩家指南: ${link}`)
    const target = join('docs', link.slice(1) + '.md')
    assert(existsSync(target), `${file} 导航链接不存在: ${target}`)
  }
}

// 2. Ensure all internal Markdown links resolve to existing pages and contain no legacy /player/ refs.
const pages = walkMarkdown('docs')
for (const page of pages) {
  const content = read(page)
  for (const [, rawLink] of content.matchAll(/\]\((\/(?:guide|plugins|player)\/[^)#\s]+)(?:#[^)\s]+)?\)/g)) {
    assert(!rawLink.startsWith('/player/'), `${page} 存在残留玩家指南链接: ${rawLink}`)
    const target = join('docs', rawLink.slice(1) + '.md')
    assert(existsSync(target), `${page} 存在死链: ${rawLink}`)
  }
}

console.log(`Wiki 导航与站内链接检查通过（共检查 ${pages.length} 篇文档）`)
