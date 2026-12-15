<script setup>
defineProps({step:Number,lines:Array})
</script>
<template>
  <div class="walk">
    <div v-for="(line,i) in lines" :key="i" :class="{current:step===i}">
      <span>{{i+1}}</span><code>{{line[0]}}</code><b :class="{shown:step===i}">{{line[1]}}</b>
    </div>
  </div>
</template>
<style scoped>
.walk{margin-top:56px;font-size:24px}.walk>div{display:grid;grid-template-columns:64px 1fr 300px;align-items:center;padding:19px 24px;border-bottom:1px solid var(--rule)}
.walk code{font:24px Consolas,monospace;color:inherit;background:none;padding:0;white-space:pre}
.walk>div{transition:background-color .25s ease}
.walk b{visibility:hidden;opacity:0;color:var(--accent);transition:opacity .25s ease}
.walk b.shown{visibility:visible;opacity:1}
.current{background:var(--tint)}
</style>
