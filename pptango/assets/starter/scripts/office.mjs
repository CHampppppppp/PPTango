import JSZip from 'jszip'
import PptxGenJS from 'pptxgenjs'
import { DOMParser, XMLSerializer } from '@xmldom/xmldom'
import { readFile, writeFile } from 'node:fs/promises'
import { posix } from 'node:path'

const parse = s => new DOMParser().parseFromString(s,'application/xml')
const xml = d => new XMLSerializer().serializeToString(d)
const all = (d,name)=>Array.from(d.getElementsByTagName(name))
const first = (d,name)=>all(d,name)[0]
const doc = async (z,path)=>parse(await z.file(path).async('string'))
const inch=914400
const font='Microsoft YaHei'

function addNative(slide,obj,width,height) {
  const box={x:obj.x*width,y:obj.y*height,w:obj.w*width,h:obj.h*height}
  if (obj.rows) {
    slide.addTable(obj.rows.map(row=>row.map(cell=>({
      text:cell.text,options:{color:cell.color,fill:{color:cell.fill},bold:cell.bold,strike:cell.strike?'sngStrike':undefined,fontSize:cell.size*width*72}
    }))),{...box,autoPage:false,fontFace:font,margin:[0,0.09,0,0.09],valign:'middle',
      rowH:obj.rows.map(row=>row[0].h*height),colW:obj.rows[0].map(cell=>cell.w*width),
      border:{type:'solid',pt:.45,color:'CCCBBD'}})
  } else {
    const {series,unit,max}=obj.chart
    if (!series.length || series.some(d=>!Number.isFinite(d[1])||d[1]<0 || d[1]>max) || !Number.isFinite(max) || max<=0)
      throw Error('AnimatedChart requires numeric data between zero and max')
    const {stacks,colors}=obj.chart
    if(stacks) {
      if(!Array.isArray(colors) || !colors.length || colors.some(c=>!/^[0-9a-f]{6}$/i.test(c)) ||
        !Array.isArray(stacks) || stacks.length!==series.length ||
        stacks.some((row,i)=>!Array.isArray(row) || row.length!==colors.length ||
          row.some(n=>!Number.isFinite(n)||n<0) || Math.abs(row.reduce((a,b)=>a+b,0)-series[i][1])>1e-6))
        throw Error('Expected a nonnegative segment matrix with matching totals and one color per segment')
      const labels=series.map(row=>row[0]).reverse()
      const data=colors.map((color,j)=>({name:(unit||'Value')+' '+(j+1),labels,values:stacks.map(row=>row[j]).reverse()}))
      slide.addChart('bar',data,{...box,barDir:'bar',barGrouping:'stacked',barOverlapPct:100,barGapWidthPct:96,
        catAxisLabelFontFace:font,catAxisLabelFontSize:20,catAxisLabelFontBold:true,catAxisLabelColor:obj.ink,
        chartColors:colors,showLegend:false,showValue:true,dataLabelPosition:'ctr',
        dataLabelFormatCode:stacks.flat().every(Number.isInteger)?'0;-0;;':'0.##;-0.##;;',
        dataLabelColor:'201006',dataLabelFormatBold:true,dataLabelFormatFontSize:16,
        valAxisHidden:true,valAxisMaxVal:max,valAxisMinVal:0,catAxisLineShow:false,
        valGridLine:{style:'none'},catAxisLabelPos:'low',showBorder:false})
      return
    }
    const data=[...series].reverse()
    slide.addChart('bar',[{name:unit||'Value',labels:data.map(d=>d[0]),values:data.map(d=>d[1])}],{
      ...box,barDir:'bar',catAxisLabelFontFace:font,catAxisLabelFontSize:16,catAxisLabelColor:obj.ink,
      chartColors:[obj.color],showLegend:false,showValue:true,dataLabelPosition:'outEnd',
      dataLabelFormatCode:unit?(series.every(row=>Number.isInteger(row[1]))?'0':'0.00')+'" '+unit.replaceAll('"','')+'"':'General',
      dataLabelColor:obj.ink,dataLabelFormatBold:true,dataLabelFormatFontSize:16,
      valAxisHidden:true,valAxisMaxVal:max*1.18,valAxisMinVal:0,catAxisLineShow:false,
      valGridLine:{style:'none'},catAxisLabelPos:'low',showBorder:false})
  }
}

async function nativeLayer(stages,width,height) {
  const pptx=new PptxGenJS()
  pptx.defineLayout({name:'web',width,height})
  pptx.layout='web'
  for (const stage of stages) {
    const slide=pptx.addSlide()
    for(const obj of stage.objects) addNative(slide,obj,width,height)
  }
  return JSZip.loadAsync(await pptx.write({outputType:'nodebuffer'}))
}

export function setCue(notes,cue) {
  const target=all(notes,'p:sp').find(sp=>first(sp,'p:ph')?.getAttribute('type')==='body')
  const body=target && first(target,'p:txBody')
  if (!body) throw Error('Missing speaker notes placeholder')
  for (const p of all(body,'a:p')) body.removeChild(p)
  for(const line of cue.split(/\r?\n/)) {
    const p=notes.createElementNS('http://schemas.openxmlformats.org/drawingml/2006/main','a:p')
    const r=notes.createElementNS(p.namespaceURI,'a:r')
    const t=notes.createElementNS(p.namespaceURI,'a:t')
    t.appendChild(notes.createTextNode(line))
    r.appendChild(t);p.appendChild(r);body.appendChild(p)
  }
}

// Replace flat shapes wholly inside a measured data region. Leave page backgrounds and neighboring labels alone.
function replaceRegions(slide,objects,W,H) {
  const tree=first(slide,'p:spTree')
  for (const sp of [...all(tree,'p:sp'),...all(tree,'p:pic')]) {
    const tr=first(sp,'a:xfrm')
    if (!tr) continue
    const off=first(tr,'a:off'),ext=first(tr,'a:ext')
    const x=+off.getAttribute('x')/W, y=+off.getAttribute('y')/H
    const w=+ext.getAttribute('cx')/W, h=+ext.getAttribute('cy')/H
    // The Slidev converter adds up to 12px of slack to text boxes.
    if (objects.some(o=>x>=o.x-.014 && y>=o.y-.012 && x+w<=o.x+o.w+.014 && y+h<=o.y+o.h+.012))
      sp.parentNode.removeChild(sp)
  }
}

async function transplant(z,native,slide,num) {
  const file='ppt/slides/slide'+num+'.xml'
  const rel='ppt/slides/_rels/slide'+num+'.xml.rels'
  const target=await doc(z,rel),source=await doc(native,rel)
  const original=await doc(native,file)
  let id=Math.max(...all(slide,'p:cNvPr').map(n=>+n.getAttribute('id')))
  for(const frame of all(original,'p:graphicFrame')){
    const copy=slide.importNode(frame,true)
    first(copy,'p:cNvPr').setAttribute('id',String(++id))
    const chart=first(copy,'c:chart')
    if(chart) {
      const match=all(source,'Relationship').find(r=>r.getAttribute('Id')===chart.getAttribute('r:id'))
      if(!match) throw Error('Missing chart relationship')
      const link=target.importNode(match,true)
      link.setAttribute('Id','rIdPT'+id)
      chart.setAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','r:id','rIdPT'+id)
      target.documentElement.appendChild(link)
    }
    first(slide,'p:spTree').appendChild(copy)
  }
  z.file(rel,xml(target))
}

async function copyChartData(z,layer) {
  const types=await doc(z,'[Content_Types].xml')
  const extra=await doc(layer,'[Content_Types].xml')
  for(const name of Object.keys(layer.files).filter(k=>/^ppt\/(charts|embeddings)\//.test(k) && !k.endsWith('/'))){
    if (z.file(name)) throw Error('Existing chart part: '+name)
    z.file(name,await layer.file(name).async('nodebuffer'))
  }
  for (const node of all(extra,'Override').filter(n=>n.getAttribute('PartName').startsWith('/ppt/charts/')))
    types.documentElement.appendChild(types.importNode(node,true))
  if(!all(types,'Default').some(n=>n.getAttribute('Extension')==='xlsx')){
    const x=all(extra,'Default').find(n=>n.getAttribute('Extension')==='xlsx')
    if(x) types.documentElement.appendChild(types.importNode(x,true))
  }
  z.file('[Content_Types].xml',xml(types))
}

export async function enhance(input,output,stages,editable) {
  const z=await JSZip.loadAsync(await readFile(input))
  const count=Object.keys(z.files).filter(p=>/^ppt\/slides\/slide\d+\.xml$/.test(p)).length
  if(count!==stages.length) throw Error('Stage mismatch: exported '+count+' vs '+stages.length+' cues')
  const size=first(await doc(z,'ppt/presentation.xml'),'p:sldSz')
  const W=+size.getAttribute('cx'),H=+size.getAttribute('cy')
  let layer
  if(editable && stages.some(s=>s.objects.length)){
    layer=await nativeLayer(stages,W/inch,H/inch)
    await copyChartData(z,layer)
  }
  for(const stage of stages) {
    const {number:n,objects,cue}=stage
    const note='ppt/notesSlides/notesSlide'+n+'.xml'
    const notes=await doc(z,note)
    const original=all(notes,'a:t').map(t=>t.textContent).join(' ').replace(/\s+/g,'')
    if (!original.includes(cue.replace(/\s+/g,''))) throw Error('Source note mismatch at '+n)
    setCue(notes,cue)
    z.file(note,xml(notes))
    const file='ppt/slides/slide'+n+'.xml'
    const slide=await doc(z,file)
    if(editable && objects.length) {
      replaceRegions(slide,objects,W,H)
      await transplant(z,layer,slide,n)
      z.file(file,xml(slide))
    }
  }
  const bytes=await z.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
  const report=await verify(bytes,stages,editable)
  await writeFile(output,bytes,{flag:'wx'})
  return report
}

export async function verify(bytes,stages,editable) {
  const z=await JSZip.loadAsync(bytes,{checkCRC32:true})
  const results=[]
  for (const path of Object.keys(z.files).filter(p=>p.endsWith('.rels'))) {
    const dir=posix.dirname(posix.dirname(path))
    for (const link of all(await doc(z,path),'Relationship')) {
      if(link.getAttribute('TargetMode')==='External') continue
      const dest=link.getAttribute('Target')
      const target=posix.normalize(dest.startsWith('/')?dest.slice(1):posix.join(dir,dest))
      if(!z.file(target)) throw Error('Missing part: '+target)
    }
  }
  for(const {number:n,objects,cue} of stages) {
    const s=await doc(z,'ppt/slides/slide'+n+'.xml')
    const notes=await doc(z,'ppt/notesSlides/notesSlide'+n+'.xml')
    const body=all(notes,'p:sp').find(sp=>first(sp,'p:ph')?.getAttribute('type')==='body')
    if(all(body,'a:t').map(t=>t.textContent).join('\n')!==cue.replaceAll('\r','')) throw Error('Incorrect notes on '+n)
    const info={page:n,texts:all(s,'p:sp').filter(sp=>first(sp,'a:t')).length,
      shapes:all(s,'p:sp').filter(sp=>!first(sp,'a:t')).length,tables:all(s,'a:tbl').length,
      charts:all(s,'c:chart').length,images:all(s,'a:blip').length}
    if(editable && (info.tables<objects.filter(o=>o.rows).length || info.charts<objects.filter(o=>o.chart).length))
      throw Error('Missing native data object on '+n)
    if(!editable && !info.images) throw Error('Missing slide background on '+n)
    if(editable && !info.texts && !info.tables && !info.charts) info.warning='No native text or data objects. Inspect fallback.'
    results.push(info)
  }
  return results
}
