import { execFileSync } from 'node:child_process'
import { basename, join } from 'node:path'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { plan, here, exists } from './deck.mjs'
import { capture, slidev } from './render.mjs'
import { enhance } from './office.mjs'

const [entry='slides.md',mode='both',...args]=process.argv.slice(2)
const pick=(key,def)=>args.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]||def
const office=pick('office','none')
const wait=Number(pick('wait','750'))
if(!['both','show','edit'].includes(mode) || !['none','wps','powerpoint'].includes(office) ||
   !Number.isFinite(wait) || wait<0 || args.some(v=>!/^--(office|wait|out)=.+/.test(v)))
  throw Error('Usage: npm run export -- slides.md both|show|edit [--out=folder] [--office=wps|powerpoint] [--wait=750]')
if(office!=='none' && process.platform!=='win32') throw Error('COM rendering requires Windows and a local Office installation')
if(!entry.endsWith('.md') || entry.startsWith('-')) throw Error('Expected a Markdown entry file')
const stages=await plan(entry)
const name=basename(entry,'.md')
const dir=pick('out','exports/'+name+'-'+Date.now())
if(await exists(here(dir))) throw Error('Use a new output directory: '+dir)
await mkdir(dir,{recursive:true})
await capture(entry,dir,stages,wait)
const report={}
const modes=mode==='both'?['show','edit']:[mode]
const browser=process.env.PPTANGO_BROWSER
for(const kind of modes) {
  const raw=join(dir,'raw-'+kind+'.pptx')
  const editable=kind==='edit'
  const target=join(dir,kind+'.pptx')
  slidev('export',entry,'--format',editable?'pptx-editable':'pptx','--with-clicks','--wait',String(wait),'--output',raw,
    ...browser?['--executable-path',browser]:[])
  const rows=await enhance(raw,target,stages,editable)
  report[kind]=rows
  console.table(rows)
  if(office!=='none'){
    const folder=join(dir,kind)
    execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-File','scripts/render-office.ps1',target,folder,office],{stdio:'inherit'})
    for(const s of stages) {
      const file=await readFile(join(folder,s.number+'.png'))
      if(file.toString('ascii',1,4)!=='PNG') throw Error('Missing rendered frame '+s.number)
    }
  }
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const html=['<!doctype html><html lang="zh"><meta charset="utf-8"><title>PPTango · 导出检查</title>',
  '<style>body{margin:3vw;background:#f5f4f2;color:#231e32;font:17px system-ui}section{margin:40px 0;break-inside:avoid}div{display:flex;gap:12px}figure{margin:0;flex:1}img{width:100%}small{color:#595169}</style>',
  '<h1>PPTango · '+esc(name)+'</h1>',office==='none'?'仅展示网页与文件结构检查。未在办公软件中渲染。':'网页与 '+esc(office)+' 实际渲染对照']
for(const s of stages){
  html.push('<section><h2>'+s.number+'　'+esc(s.title)+' · 源页 '+s.source+' / 点击 '+s.step+'</h2><div>')
  for(const folder of office==='none'?['frames']:['frames',...modes]){
    html.push('<figure><img loading="lazy" src="'+folder+'/'+s.number+'.png"><figcaption>'+folder+'</figcaption></figure>')
  }
  html.push('</div><p>'+esc(s.cue)+'</p>')
  for(const k of modes){
    const r=report[k][s.number-1]
    html.push('<small>'+k+' · 文本框 '+r.texts+' · 图形 '+r.shapes+' · 表格 '+r.tables+' · 图表 '+r.charts+' · 图片 '+r.images+' '+esc(r.warning||'')+'</small><br>')
  }
  html.push('</section>')
}
await writeFile(join(dir,'report.json'),JSON.stringify({office,report},null,2))
await writeFile(join(dir,'compare.html'),html.join('\n')+'</html>')
console.log('Verified',stages.length,'stages in',dir,'· use show.pptx / edit.pptx, not raw intermediates.')
