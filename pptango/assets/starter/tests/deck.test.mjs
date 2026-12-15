import { test } from 'node:test'
import assert from 'node:assert/strict'
import { splitNotes, here, plan } from '../scripts/deck.mjs'
import { DOMParser } from '@xmldom/xmldom'
import { setCue } from '../scripts/office.mjs'

test('one independent cue per click and an opening',()=>{
  assert.deepEqual(splitNotes('开场\n\n[click]接下来\n分两行\n[click]结尾',2),['开场','接下来\n分两行','结尾'])
  for (const raw of ['a [click]','a [click:2] b','a','[click] b','a [click] b [click] c'])
    assert.throws(()=>splitNotes(raw,1))
  assert.throws(()=>here('../outside'))
})
test('rewrite only the notes body, preserve page numbers and literal text',()=>{
  const doc=new DOMParser().parseFromString('<p:notes xmlns:p="urn:p" xmlns:a="urn:a"><p:sp><p:ph type="body"/><p:txBody><a:p>old</a:p></p:txBody></p:sp><p:sp><p:ph type="sldNum"/>17</p:sp></p:notes>','application/xml')
  setCue(doc,'A & B\n<real>')
  assert.equal(doc.documentElement.textContent,'A & B<real>17')
})
test('published stories have complete and correctly numbered cues',async()=>{
  for(const [file,n] of [['slides.md',14],['classic.md',14],['rain.md',10],['focus.md',10]]){
    const stages=await plan(file)
    assert.equal(stages.length,n)
    assert.ok(stages.every((s,i)=>s.number===i+1 && s.cue && !s.cue.includes('[click]')))
  }
})
