<script setup>
import {computed} from 'vue'
const p=defineProps({step:Number,series:Array,unit:{type:String,default:''},max:Number})
const shown=computed(()=>p.series.slice(0,p.step+1))
const ceiling=computed(()=>p.max || Math.max(1,...p.series.map(d=>d[1])))
</script>
<template>
  <div class="bars" :style="{'--rows':Math.max(1,series.length)}">
    <div class="slots">
      <div v-if="shown.length" class="shown" :data-pptango-chart="JSON.stringify({series:shown,unit,max:ceiling})">
        <div v-for="(d,i) in shown" :key="i" class="bar">
          <b>{{d[0]}}</b><div class="track"><i :style="{width:(100*d[1]/ceiling)+'%'}"/></div><strong>{{d[1]}} {{unit}}</strong>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.bars{margin-top:40px;display:grid;align-items:center;min-height:275px;--row:80px}
/* Reserve all slots, but expose just the revealed rows to the native chart exporter. */
.slots{min-height:calc(var(--rows) * var(--row))}
.bar{display:grid;grid-template-columns:205px 1fr 175px;gap:20px;align-items:center;font-size:25px;height:var(--row)}
.track{height:42px;background:var(--tint)}i{display:block;height:100%;background:var(--accent);transform-origin:left;animation:rise .55s ease-out}
strong{font-size:32px;text-align:right;color:var(--accent)}
@keyframes rise{from{transform:scaleX(0)}}
</style>
