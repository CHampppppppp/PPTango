import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,cpSync,readFileSync,writeFileSync,unlinkSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {PNG} from 'pngjs'
const script=fileURLToPath(new URL('../scripts/art.mjs',import.meta.url))

test('seed, restore and invalidate only the affected image',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'pptango-art-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  for(const part of ['art.json','art-lock.json','public/art']) cpSync(part,join(cwd,part),{recursive:true})
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,[script,...args],{cwd,encoding:'utf8',stdio:'pipe'}))
  const path=join(cwd,'public/art/rain.png')
  const before=readFileSync(path)
  assert.deepEqual(run('check'),[])
  unlinkSync(path)
  assert.deepEqual(run('restore'),[])
  assert.deepEqual(readFileSync(path),before)
  const brief=JSON.parse(readFileSync(join(cwd,'art.json')))
  brief.assets.rain.prompt+=' A second tree.'
  writeFileSync(join(cwd,'art.json'),JSON.stringify(brief))
  assert.deepEqual(run('plan').map(x=>x.id),['rain'])
  const bad=new PNG({width:820,height:820})
  bad.data.fill(255)
  writeFileSync(join(cwd,'opaque.png'),PNG.sync.write(bad))
  assert.throws(()=>run('import','rain','opaque.png'),/transparent margin/)
  assert.deepEqual(readFileSync(path),before)
  assert.deepEqual(run('import','rain',path,'test'),[])
})
