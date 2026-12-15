import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,unlinkSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {PNG} from 'pngjs'

const script=fileURLToPath(new URL('../scripts/art.mjs',import.meta.url))
test('seed, restore and invalidate only the affected image',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'pptango-art-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,[script,...args],{cwd,encoding:'utf8',stdio:'pipe'}))
  const specs={cover:{prompt:'Cover',alpha:true},detail:{prompt:'Detail',alpha:true}}
  const save=()=>writeFileSync(join(cwd,'art.json'),JSON.stringify({styles:{},assets:specs}))
  save()
  const fixture=new PNG({width:640,height:256})
  fixture.data.fill(0)
  fixture.data.fill(255,640*4*64,640*4*192)
  const input=join(cwd,'test.png')
  writeFileSync(input,PNG.sync.write(fixture))
  for(const id of Object.keys(specs)) run('import',id,input,'test')
  assert.deepEqual(run('check'),[])
  const path=join(cwd,'public/art/cover.png')
  unlinkSync(path)
  assert.deepEqual(run('restore'),[])
  assert.deepEqual(readFileSync(path),readFileSync(input))
  specs.cover.prompt+=' v2'
  save()
  assert.deepEqual(run('plan').map(x=>x.id),['cover'])
  fixture.data.fill(255)
  writeFileSync(input,PNG.sync.write(fixture))
  const before=readFileSync(path)
  assert.throws(()=>run('import','cover',input,'test'),/transparent margin/)
  assert.deepEqual(readFileSync(path),before)
  assert.deepEqual(run('import','cover',path,'test'),[])
})
