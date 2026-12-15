<script setup>
defineProps({step:Number,nodes:{type:Array,required:true}})
</script>
<template>
  <div class="pipe" role="list">
    <div v-for="(node,i) in nodes" :key="i" role="listitem">
      <template v-if="i<=step">
        <div class="rail"><i v-if="i" class="trace"/><b :class="{live:i===step}">{{String(i+1).padStart(2,'0')}}</b></div>
        <div class="enter"><strong>{{node[0]}}</strong><p>{{node[1]}}</p></div>
      </template>
    </div>
  </div>
</template>
<style scoped>
.pipe{display:flex;margin-top:77px}.pipe>div{flex:1;min-width:0}
.rail{position:relative;margin-bottom:26px}.rail b{display:grid;place-items:center;background:var(--ink);color:var(--paper);width:70px;height:70px;border-radius:50%;font:700 24px Consolas,monospace}
.rail b.live{background:var(--accent);color:var(--contrast)}
.trace{position:absolute;top:34px;left:calc(-100% + 71px);right:0;height:3px;background:var(--accent);transform-origin:left;animation:travel .42s ease-out}
@keyframes travel{from{transform:scaleX(0)}}
.pipe strong{font-size:32px}.pipe p{margin-top:14px;font-size:22px;width:88%}
</style>
