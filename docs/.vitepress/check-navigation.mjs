import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'

const read = file => readFileSync(file, 'utf8')
const json = file => JSON.parse(read(file))
const root = '../parallax-studio/examples/visor/server/plugins'
const snapshot = 'docs/.vitepress/navigation.json'
const workflow = read('docs/guide/workflow.md')
for (const id of ['start', 'storage', 'growth', 'achievements', 'progress', 'pending']) {
  const path = '/player/' + id
  assert(read('docs/.vitepress/config.mts').includes("link: '" + path + "'"), path)
  assert(workflow.includes('(' + path + '#' + id + ')'), path)
  const page = read('docs' + path + '.md')
  assert(page.includes('{#' + id + '}'), path)
  for (const [, link, anchor] of page.matchAll(/\]\((\/player\/\w+)#(\w+)\)/g))
    assert(read('docs' + link + '.md').includes('{#' + anchor + '}'), link)
}

// CI checks out only the Wiki. Keep a projection of the checked example, without textures or player data.
function extract() {
  const yaml = path => parse(read(root + '/' + path + '.yml'))
  const nav = yaml('Visor/config').navigation
  const skills = yaml('Mastery/definitions/mine')
  const achievement = yaml('Charter/achievements/mine').achievements['mine:first']
  const slots = yaml('Custody/slots/mine').slots
  const charter = yaml('Charter/config')
  const styles = root + '/Visor/styles/'
  const templates = {}
  function collect(node, set) {
    for (const [key, value] of Object.entries(node))
      if (key.startsWith('bind') || key === 'eventId' || key === 'slotAddress') set.add(key + ' ' + value)
    if (node.on) set.add('command ' + node.on.left)
    for (const child of node.children ?? []) collect(child, set)
  }
  for (const [id, surface] of Object.entries(json(styles + 'manifest.json').surfaces)) {
    templates[id] = {}
    for (const [name, variant] of Object.entries(surface.variants)) {
      const bindings = new Set()
      collect(json(styles + variant.template), bindings)
      templates[id][name] = [...bindings].sort()
    }
  }
  return { nav, skills, tree: yaml('Mastery/config')['tree-nodes'], achievement, slots, worlds: charter.harvest['generation-worlds'],
    screen: charter.display['visor-screen-id'], templates }
}

const paths = ['mastery/mastery-paper/src/main/resources',
  'custody/custody-paper/src/main/resources', 'charter/examples'].map(p => '../' + p + '/visor-capabilities.json')
const update = process.argv.includes('--update')
const offline = process.argv.includes('--offline')
const saved = update ? {} : json(snapshot)
const example = update || (!offline && existsSync(root)) ? extract() : saved.example
const manifests = paths.map((p, i) => update || (!offline && existsSync(p)) ? json(p) : saved.manifests[i])
const { nav, skills, tree, achievement, slots, worlds, screen, templates } = example
const shared = Object.assign({}, ...manifests.map(m => m.publicFields))
const pages = Object.fromEntries(manifests.flatMap(m => m.pages.map(p => [p.id, p])))
assert.deepEqual(Object.keys(templates).sort(), [nav.attachment, ...Object.keys(pages)].sort())
assert.equal(screen, 'screen:achievements')
assert.equal(nav.target, '/visor menu')
assert.equal(nav.item, 'BOOK')
assert.equal(nav.key, 'key.keyboard.k')
assert.deepEqual(nav.entries.map(e => e.command).sort(), ['/charter menu','/custody open','/mastery open','/visor guide'])
assert.equal(new Set(nav.entries.map(e => e.id)).size, nav.entries.length)
assert(workflow.includes(nav.attachment))
for (const {id, label, command, permission, help} of nav.entries) {
  const row = '| ' + label + ' | `' + command + '` | ' + (permission ? '`' + permission + '`' : '无') + ' |'
  assert(workflow.includes(row), row)
  if (command !== '/visor guide') assert(help?.length, id)
}
for (const [id, variants] of Object.entries(templates)) {
  const page = structuredClone(pages[id])
  if (id === 'screen:mastery') {
    for (const key of tree) {
      assert(Object.hasOwn(skills.nodes, key))
      page.actions['mastery:focus.' + key] = {}
      for (const field of ['title', 'state', 'focused', 'active', 'selected', 'available']) {
        page.fields['mastery:node.' + key + '.' + field] = ['title','state'].includes(field) ? 'text' : 'bool'
      }
    }
  }
  if (page) for (const key of Object.keys(skills.skills)) page.fields['mastery.' + key + '.level'] = 'text'
  assert(variants.default, id)
  for (const bindings of Object.values(variants)) {
    if (id === nav.attachment) {
      assert.deepEqual(bindings, nav.entries.map(e => 'command ' + e.command).sort())
      continue
    }
    for (const binding of bindings) {
      if (binding.startsWith('command ')) {
        assert(nav.entries.some(e => 'command ' + e.command === binding), binding)
        continue
      }
      const [kind, value] = binding.split(' ')
      if (kind === 'eventId') assert(Object.hasOwn(page.actions,value), binding)
      else if (kind === 'slotAddress') assert(Object.hasOwn(page.slots,value) || /^vanilla:([0-9]|[12]\d|3[0-5])$/.test(value), binding)
      else assert.equal(page.fields[value] ?? shared[value], ['bindVisible','bindEnabled'].includes(kind) ? 'bool' : kind === 'bindValue' ? 'range' : 'text', binding)
    }
  }
}
const iron = skills.skills.mining.sources.iron
const criterion = achievement.criteria.iron
assert.equal(iron.event, 'vanilla:block_harvest')
assert.equal(criterion.trigger, iron.event)
assert.deepEqual(worlds, ['fixture'])
assert.deepEqual(iron.worlds, worlds)
assert.deepEqual(criterion.match, {world: worlds[0], material:'minecraft:iron_ore', origin:'natural',
  'game-mode':'survival', 'suitable-tool':'true', provider:'vanilla', outcome:'dropped'})
assert.deepEqual(iron.subjects, [criterion.match.material])
assert.deepEqual(iron.require, {origin:['natural'], 'game-modes':['survival'], 'suitable-tool':true,
  providers:['vanilla'], outcome:'dropped'})
assert.deepEqual([iron.rate, iron.count, skills.skills.mining.thresholds, criterion.target], [2,'actions',[2,10],1])
assert.deepEqual(achievement.grants, ['mine.iron'])
const condition = 'self.capability.' + achievement.grants[0]
assert.deepEqual(slots['demo:ore'].unlock, condition)
assert.deepEqual([slots['demo:bag'].count, slots['demo:ore'].count], [6,2])
for (const [id, stats] of Object.entries({guard:{max_hp:2}, power:{attack:1}}))
  {
    const {title, description, ...definition} = skills.nodes[id]
    assert(title && description)
    assert.deepEqual(definition, {skill:'mining', level:1, group:'path', condition, stats})
  }

if (update) writeFileSync(snapshot, JSON.stringify({example, manifests}, null, 2) + '\n')
else assert.deepEqual({example, manifests}, saved, '示例已变更，请核对 Wiki 后运行 node docs/.vitepress/check-navigation.mjs --update')
console.log('玩家导航、帮助锚点、示例绑定通过', example === saved.example ? 'Wiki 快照' : 'Studio 示例')
