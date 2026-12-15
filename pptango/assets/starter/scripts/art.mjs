import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { PNG } from 'pngjs'
import { plan, exists } from './deck.mjs'

const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const [cmd='plan', key, file, source='local'] = process.argv.slice(2)
if (cmd === 'suggest') {
  const stages = await plan(key || 'slides.md')
  // Return a reviewable proposal. Never ship notes to a remote service.
  console.log(JSON.stringify(stages.filter(s=>s.step===0).map(s=>({
    page:s.source, role:s.page===1?'cover':'explain', subject:s.title,
    context:s.cue.slice(0,100), layers:stages.filter(x=>x.page===s.page).map(x=>({from:x.step,action:x.cue.slice(0,40)})),
    style:'Editorial paper relief, soft light from upper left, same perspective and palette.',
    constraints:'Isolated subject, transparent background, generous clearance, no lettering or labels.'
  })),null,2))
  process.exit(0)
}

const brief = JSON.parse(await readFile('art.json','utf8'))
const lock = await exists('art-lock.json') ? JSON.parse(await readFile('art-lock.json','utf8')) : {}
await mkdir('public/art',{recursive:true})
await mkdir('.art-cache',{recursive:true})
const jobs=[]
for (const [id, spec] of Object.entries(brief.assets)) {
  if (!/^[a-z][a-z0-9-]*$/.test(id) || !spec.prompt) throw Error('Invalid asset '+id)
  const prompt = [brief.styles[spec.style],spec.prompt].filter(Boolean).join(' ')
  if (spec.style && !brief.styles[spec.style]) throw Error('Missing shared style: '+spec.style)
  const digest = hash(JSON.stringify([prompt,spec.alpha,spec.minWidth,spec.aspect]))
  const dest='public/art/'+id+'.png'
  const cache='.art-cache/'+digest+'.png'
  function inspect(bytes) {
    const {width,height,data}=PNG.sync.read(bytes)
    if (width < (spec.minWidth || 640) || height<256) throw Error(id+': image too small')
    if (spec.aspect && Math.abs(width/height/spec.aspect-1)>.12) throw Error(id+': check aspect ratio')
    let clear=0, solid=0, edge=0
    for (let i=3;i<data.length;i+=4) {
      if (data[i]<12) clear++
      if (data[i]>180) {
        solid++
        const x=((i-3)/4)%width, y=Math.floor(i/4/width)
        if (!x || !y || x===width-1 || y===height-1) edge++
      }
    }
    if (!solid || spec.alpha && clear<.02*width*height) throw Error(id+': expected a visible subject and transparent margin')
    return {width,height,sha256:hash(bytes),edgePixels:edge}
  }
  if (cmd==='import' && key===id) {
    const bytes=await readFile(file)
    const info=inspect(bytes)
    if (await exists(dest) && hash(await readFile(dest))!==info.sha256) {
      const previous=await readFile(dest)
      if (hash(previous)!==lock[id]?.sha256) throw Error('Untracked image at '+dest+' — preserve it before importing')
      await writeFile('.art-cache/'+lock[id].digest+'.png',previous)
    }
    if (!/^[\w.-]{1,48}$/.test(source)) throw Error('Use a short provider label')
    await writeFile(dest,bytes)
    await copyFile(dest,cache)
    lock[id]={source,digest,...info}
    await writeFile('art-lock.json',JSON.stringify(lock,null,2)+'\n')
  }
  if (cmd==='restore' && !await exists(dest) && lock[id]?.digest===digest && await exists(cache)
    && hash(await readFile(cache))===lock[id].sha256) await copyFile(cache,dest)
  const state = await exists(dest) ? inspect(await readFile(dest)) : null
  const ready = state && lock[id]?.digest===digest && state.sha256===lock[id].sha256
  if (!ready) jobs.push({id,dest,prompt,transparent_background:!!spec.alpha,placement:spec.use})
  else {
    if (cmd!=='plan' && (!await exists(cache) || hash(await readFile(cache))!==state.sha256))
      await copyFile(dest,cache)
    if (state.edgePixels) console.warn(id+': review cropped edges ('+state.edgePixels+' pixels)')
  }
}
if (!['check','import','plan','restore'].includes(cmd) || cmd==='import'&&!Object.hasOwn(brief.assets,key))
  throw Error('art: suggest [deck.md] | plan | import ID FILE [provider] | check | restore')
console.log(JSON.stringify(jobs,null,2))
if (cmd==='check' && jobs.length) throw Error('Unresolved artwork. Check the brief or run art plan.')
