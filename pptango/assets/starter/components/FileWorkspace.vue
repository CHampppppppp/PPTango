<script setup>
import {computed} from 'vue'
import {useNav,useSlideContext} from '@slidev/client'

const p=defineProps({files:{type:Array,required:true},step:{type:Number,default:0},pageNumber:{type:Number,required:true}})
const selected=computed(()=>p.files[p.step])
const nav=useNav()
const {$renderContext}=useSlideContext()
function select(index) {
  if ($renderContext.value==='slide') nav.go(p.pageNumber,index)
}
function navigate(event) {
  if ($renderContext.value!=='slide' || !['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.stopPropagation()
  event.preventDefault()
  if(event.key==='ArrowLeft') nav.prev()
  else nav.next()
}
</script>
<template>
  <div class="workspace">
    <aside @keydown="navigate">
      <button v-for="(file,i) in files" :key="file.path" :aria-pressed="step===i" @click.stop="select(i)">{{file.path}}</button>
    </aside>
    <section v-if="selected">
      <slot :file="selected" :step="step"><pre>{{selected.content}}</pre></slot>
    </section>
  </div>
</template>
<style scoped>
.workspace{margin-top:34px;display:grid;grid-template-columns:29% 1fr;height:340px;border-top:1px solid var(--rule)}
aside{padding-top:16px;border-right:1px solid var(--rule)}
button{display:block;width:100%;text-align:left;padding:12px 18px;font-size:21px;color:var(--ink);overflow-wrap:anywhere}
button[aria-pressed=true]{color:var(--accent);background:var(--tint);font-weight:bold}
section{padding:26px 32px;min-width:0}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:22px/1.5 Consolas,monospace;color:var(--ink);background:transparent}
</style>
