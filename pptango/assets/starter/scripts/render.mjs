import { execFileSync } from 'node:child_process'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { resolve, extname, join, sep } from 'node:path'
import { chromium } from 'playwright-chromium'

export function slidev(...args) {
  execFileSync(process.execPath,['node_modules/@slidev/cli/bin/slidev.mjs',...args],{stdio:'inherit',env:{...process.env,NO_COLOR:'1'}})
}
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'}

// This server is private to the comparison run. It never takes over the user's preview.
async function serve(dir) {
  const root=resolve(dir)
  const server=createServer(async(req,res)=>{
    try {
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
      const file=resolve(root,'.'+(path==='/'?'/index.html':path))
      if (!file.startsWith(root+sep)) throw Error('outside build')
      const data=await readFile(file)
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'})
      res.end(data)
    } catch { res.writeHead(404);res.end() }
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  return server
}

// Executed in Chromium. Normalize all object bounds to slide coordinates.
function measure(layout) {
  const slide=layout.getBoundingClientRect()
  function box(el) {
    const b=el.getBoundingClientRect()
    return {x:(b.left-slide.left)/slide.width,y:(b.top-slide.top)/slide.height,w:b.width/slide.width,h:b.height/slide.height}
  }
  function color(value) {
    if (!value || value==='rgba(0, 0, 0, 0)' || value==='transparent') return null
    if (value.startsWith('#')) return value.slice(1)
    return value.match(/\d+/g)?.slice(0,3).map(c=>Number(c).toString(16).padStart(2,'0')).join('')
  }
  const base=getComputedStyle(layout)
  const objects=[]
  for(const el of layout.querySelectorAll('table,[data-pptango-chart]')) {
    if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) || !el.getBoundingClientRect().width) continue
    const rect=box(el)
    if(el.dataset.pptangoChart) {
      objects.push({...rect,chart:JSON.parse(el.dataset.pptangoChart),
        color:color(getComputedStyle(el.querySelector('i')).backgroundColor),ink:color(base.color)})
      continue
    }
    const rows=Array.from(el.rows,row=>Array.from(row.cells,cell=>{
      if(cell.rowSpan!==1 || cell.colSpan!==1) throw Error('Merged cells need a custom export')
      const style=getComputedStyle(cell)
      return {...box(cell),text:cell.innerText,bold:cell.tagName==='TH'||Number(style.fontWeight)>550,
        color:color(style.color),size:parseFloat(style.fontSize)/layout.offsetWidth,
        strike:row.hasAttribute('data-pptango-strike') || style.textDecorationLine.includes('line-through'),
        fill:color(style.backgroundColor)||color(getComputedStyle(row).backgroundColor)||color(base.backgroundColor)||'FFFFFF'}
    }))
    if (!rows.length || !rows[0].length || rows.some(row=>row.length!==rows[0].length)) throw Error('Expected rectangular table')
    objects.push({...rect,rows})
  }
  if (layout.scrollHeight>layout.clientHeight+2 || layout.scrollWidth>layout.clientWidth+2) throw Error('Slide overflow')
  return objects
}

export async function capture(entry,dir,stages,wait) {
  const dist=join(dir,'web')
  slidev('build',entry,'--out',dist,'--router-mode','hash')
  await mkdir(join(dir,'frames'))
  const server=await serve(dist)
  const url='http://127.0.0.1:'+server.address().port
  let browser
  try {
    browser=await chromium.launch({executablePath:process.env.PPTANGO_BROWSER||undefined})
    const page=await browser.newPage({viewport:{width:1200,height:675},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    for(const s of stages) {
      await page.goto(url+'/#/'+s.page+'?clicks='+s.step)
      const sel='[data-slidev-no="'+s.page+'"] .slidev-layout'
      const slide=page.locator(sel).first()
      await slide.waitFor({timeout:12000})
      await page.waitForTimeout(wait)
      await slide.evaluate(async el=>{
        await document.fonts.ready
        await Promise.all(Array.from(el.querySelectorAll('img'),im=>im.decode()))
      })
      s.objects=await slide.evaluate(measure)
      await slide.screenshot({path:join(dir,'frames',s.number+'.png')})
      if(errors.length) throw Error(errors.join('\n'))
    }
    for (const s of stages.filter(x=>x.step===0 && x.last)) {
      await page.goto(url+'/#/presenter/'+s.page)
      await page.locator('.slidev-note-click-mark').first().waitFor({state:'attached',timeout:8000})
      const count=await page.locator('.slidev-note-click-mark').count()
      if(count!==s.last) throw Error('Presenter marker count mismatch on '+s.page)
      for(let i=1;i<=s.last;i++){
        await page.keyboard.press('ArrowRight')
        await page.locator('.slidev-note-click-mark-active[data-clicks="'+i+'"]').waitFor({state:'attached',timeout:4000})
      }
      if(s.last>1){
        await page.keyboard.press('ArrowLeft')
        await page.locator('.slidev-note-click-mark-active[data-clicks="'+(s.last-1)+'"]').waitFor({state:'attached',timeout:4000})
      }
    }
    await writeFile(join(dir,'stages.json'),JSON.stringify(stages,null,2))
  } finally { await browser?.close();server.close() }
}
