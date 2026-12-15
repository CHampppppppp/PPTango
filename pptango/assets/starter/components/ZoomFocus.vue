<script setup>
defineProps({step:Number,src:String,alt:String,points:Array})
const base=import.meta.env.BASE_URL
</script>
<template>
  <div class="zoom">
    <div class="window">
      <img :src="base+src" :alt="alt" :style="{transformOrigin:points[step][0],transform:'scale('+(points[step][1]||1)+')'}">
    </div>
    <div class="detail"><b>{{points[step][2]}}</b><p>{{points[step][3]}}</p></div>
  </div>
</template>
<style scoped>
.zoom{display:grid;grid-template-columns:490px 1fr;align-items:center;gap:64px;margin-top:22px}
.window{background:var(--tint);height:350px;overflow:hidden;display:flex;justify-content:center}
.window img{height:100%;transition:transform .6s ease,transform-origin .6s ease}
.detail{align-self:stretch;padding-top:75px}
.detail b{font-size:40px;color:var(--accent)}.detail p{font-size:26px;margin-top:17px}
</style>
