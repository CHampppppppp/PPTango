<script setup>
defineProps({step:Number,items:{type:Array,required:true}})
</script>
<template>
  <div class="steps">
    <div v-for="(row,i) in items" :key="i">
      <div v-if="step>=i" class="entry enter" :class="{active:step===i}">
        <span>0{{i+1}}</span><strong>{{row[0]}}</strong><p>{{row[1]}}</p>
      </div>
    </div>
  </div>
</template>
<style scoped>
.steps{margin-top:50px}.steps>div{height:100px;border-top:1px solid var(--rule)}
.entry{display:grid;align-items:center;grid-template-columns:90px 315px 1fr;height:100%}
span{font:24px Consolas,monospace}.entry strong{font-size:33px}.entry p{font-size:24px}
.active strong,.active span{color:var(--accent)}
</style>
