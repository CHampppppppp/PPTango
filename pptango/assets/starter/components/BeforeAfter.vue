<script setup>
defineProps({step:Number,pair:{type:Array,required:true}})
</script>
<template>
  <div class="pair">
    <div v-for="(item,i) in pair" :key="i">
      <div v-if="i<=step" class="enter">
        <small>{{item[0]}}</small><strong>{{item[1]}}</strong><p>{{item[2]}}</p>
      </div>
      <span v-else aria-label="等待揭晓">？</span>
    </div>
  </div>
</template>
<style scoped>
.pair{display:grid;grid-template-columns:1fr 1fr;margin-top:62px;border-block:2px solid var(--rule)}
.pair>div{padding:36px 30px 34px 0;min-height:268px}
.pair>div+div{padding-left:54px;border-left:2px solid var(--rule)}
small{font-weight:700;font-size:21px}
strong,span{display:block;font-size:64px;line-height:1.35;margin:10px 0;color:var(--accent);letter-spacing:-2px}
span{opacity:.45;font-size:90px}p{font-size:23px}
</style>
