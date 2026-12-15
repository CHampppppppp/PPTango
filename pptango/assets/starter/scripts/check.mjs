import { plan } from './deck.mjs'
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ['slides.md']) {
  const rows = await plan(name)
  console.table(rows.map(({number,source,step,cue})=>({number,source,step,cue:cue.slice(0,42)})))
}
