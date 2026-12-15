import { readFile, access } from 'node:fs/promises'
import { parse } from '@slidev/parser'
import { resolve, relative, isAbsolute } from 'node:path'

export function here(path) {
  const result = resolve(path)
  const rel = relative(process.cwd(), result)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) throw Error('Choose a path inside the project: ' + path)
  return result
}

export async function exists(file) {
  try { await access(file); return true } catch (e) { if (e.code !== 'ENOENT') throw e; return false }
}

// One boundary per click, shared by the presenter and the exported pages.
export function splitNotes(raw, count, name='slide') {
  const parts = raw.split(/\[click\]/i).map(s => s.trim())
  if (!Number.isSafeInteger(count) || count < 0 || parts.length !== count + 1 ||
      parts.some(t => !t || /\[click:/i.test(t))) {
    throw Error(name + ': expected an opening cue and ' + count + ' [click] markers, all with notes. Found ' + parts.length + ' sections.')
  }
  return parts
}

export async function plan(entry) {
  const {slides} = await parse(await readFile(here(entry), 'utf8'))
  const stages = []
  let page = 0
  for (const [index, slide] of slides.entries()) {
    const fm = slide.frontmatter
    if (fm.disabled === true) continue
    if (fm.src || fm.clicksStart) throw Error('Inline pages starting at click 0 required for this exporter')
    page++
    const notes = splitNotes(slide.note ?? '', Number(fm.clicks ?? 0), entry + ' source page ' + (index+1))
    notes.forEach((cue, step) => stages.push({
      source: index + 1, page, step, last:notes.length-1, title:fm.title || slide.title || 'Page ' + page,
      number: stages.length+1, cue
    }))
  }
  if (!stages.length) throw Error('No visible slides')
  return stages
}
