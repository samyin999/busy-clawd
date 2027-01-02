// Checks the animations for working words and packs them into hooks/wordbook.ts: node words/pack.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
registerHooks({
  resolve(name, context, next) {
    const file = name.startsWith('.') && !/\.\w+$/.test(name) ? ['.ts', '.tsx'].map(end => new URL(name + end, context.parentURL)).find(url => existsSync(fileURLToPath(url))) : undefined
    return next(file?.href ?? name, context)
  },
})
const { actFrom } = await import(pathToFileURL(join(root, 'hooks/format.ts')).href)
/** How a word is written, where its file can't be: `readme` of the words that Claude Code has. */
const SPELLED = { beboppin: 'Beboppin’', flambeing: 'Flambéing', sauteing: 'Sautéing' }
const named = file => file.replace(/\.json$/, '')
const wordFor = name => SPELLED[name] ?? name[0].toUpperCase() + name.slice(1)
const read = (place, surface) =>
  Object.fromEntries(
    readdirSync(join(root, 'words', place)).filter(file => file.endsWith('.json')).sort().map(file => {
      const text = JSON.stringify(JSON.parse(readFileSync(join(root, 'words', place, file), 'utf8')))
      const made = actFrom(text, surface)
      if ('wrong' in made) throw new Error(`words/${place}/${file}: ${made.wrong}`)
      return [named(file), { text, name: made.is.name }]
    }),
  )
const [app, terminal] = [read('app', 'desktop'), read('terminal', 'cli')]
const odd = [...Object.keys(app).filter(name => !terminal[name]), ...Object.keys(terminal).filter(name => !app[name])]
if (odd.length > 0) throw new Error(`Only in one of the two folders: ${odd.join(', ')}`)
const lines = Object.keys(app).map(name => `  { word: ${JSON.stringify(wordFor(name))}, app: ${JSON.stringify(app[name].text)}, terminal: ${JSON.stringify(terminal[name].text)} },`)
writeFileSync(
  join(root, 'hooks/wordbook.ts'),
  `// Made by words/pack.mjs from the files in words/. Not to be changed by hand: change the file there, and run that again.

/** What he does for a working word of Claude Code: a file as somebody would write it, for the app and for a terminal. */
export type Entry = { readonly word: string; readonly app: string; readonly terminal: string }
export const WORDBOOK: readonly Entry[] = [
${lines.join('\n')}
]
`,
)
console.log(`${lines.length} words`)
