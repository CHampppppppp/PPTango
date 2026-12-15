<script setup>
import { computed } from 'vue'
const p=defineProps({step:Number,headers:Array,rows:Array,keyColumn:{type:Number,default:0},valueColumn:Number})
const records = computed(()=>{
  const counts = new Map()
  for (const row of p.rows) counts.set(row[p.keyColumn],(counts.get(row[p.keyColumn])||0)+1)
  const seen = new Set()
  return p.rows.map(row=>{
    const id=row[p.keyColumn]
    const excluded=p.step>=2 && seen.has(id)
    seen.add(id)
    return {row,excluded,duplicate:p.step===1 && counts.get(id)>1}
  })
})
const visible=computed(()=>records.value.filter(r=>!r.excluded))
</script>
<template>
  <div class="filter">
    <table><thead><tr><th v-for="(h,j) in headers" :key="j">{{h}}</th></tr></thead>
      <tbody>
        <tr v-for="(r,i) in records" :key="i" :class="{lit:r.duplicate,excluded:r.excluded}">
          <td v-for="(cell,k) in r.row" :key="k">{{r.excluded && k===(valueColumn ?? keyColumn) ? '不计' : cell}}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="valueColumn!=null" class="sum">
      <small>{{visible.length}} 条记录 · 合计</small>
      <strong>{{visible.reduce((a,r)=>a+Number(r.row[valueColumn]),0)}} 元</strong>
      <p>{{['按来源逐行相加','相同编号重复出现','每个编号只保留一条'][Math.min(step,2)]}}</p>
    </div>
  </div>
</template>
<style scoped>
.filter{display:flex;align-items:center;gap:68px;margin-top:36px;height:335px}
.filter table{width:61%;align-self:start;margin:0;border-collapse:collapse;font-size:22px;table-layout:fixed}
.filter th,.filter td{color:var(--ink);padding:7px 16px;line-height:1.26;text-align:left;border:0;border-bottom:1px solid var(--rule)}
.filter th{font-size:19px;background:var(--tint)}.filter tr.lit td{background:var(--accent);color:var(--contrast)}
.filter td{transition:background-color .28s ease,color .28s ease}
.filter tr.excluded td{background:var(--tint);color:var(--accent)}
.sum{flex:1;min-width:0;align-self:flex-start;margin-top:86px;font-variant-numeric:tabular-nums}
.sum small{font-size:21px}.sum strong{display:block;font-size:66px;color:var(--accent)}.sum p{font-size:21px}
</style>
