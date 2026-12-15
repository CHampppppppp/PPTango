<script setup>
defineProps({step:Number,layers:{type:Array,required:true}})
const asset = path => import.meta.env.BASE_URL + path.replace(/^\//,'')
const percent = (value, fallback=0) => String(value ?? fallback)+'%'
</script>
<template>
  <div class="pt-scene">
    <template v-for="(layer,i) in layers" :key="i">
      <div v-if="step >= (layer.from ?? 0) && step <= (layer.until ?? Infinity)" class="pt-layer enter"
        :style="{left:percent(layer.x),top:percent(layer.y),width:percent(layer.w,100)}">
        <img v-if="layer.src" :src="asset(layer.src)" :alt="layer.alt||''">
        <span v-if="layer.text" class="call">{{layer.text}}</span>
      </div>
    </template>
  </div>
</template>
<style scoped>
.pt-scene{position:absolute;width:530px;height:530px;right:58px;top:75px}
.pt-layer{position:absolute}.pt-layer img{display:block;width:100%}
.call{display:inline-block;background:var(--ink);color:var(--paper);padding:10px 20px;border-radius:24px;font-weight:700;font-size:21px}
</style>
