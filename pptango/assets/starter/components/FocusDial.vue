<script setup>
defineProps({minutes:Array,step:Number})
</script>
<template>
  <div class="clock">
    <svg viewBox="0 0 500 500" role="img" :aria-label="minutes[step]+' 分钟'">
      <circle cx="250" cy="250" r="230" fill="#ede5f4"/>
      <circle cx="250" cy="250" r="212" fill="#342847"/>
      <path v-for="n in 60" :key="n" :d="n%5?'M250 58v9':'M250 54v20'" :transform="'rotate('+6*n+' 250 250)'" stroke="#fdf9ef" :stroke-width="n%5?2:5" />
      <circle class="sector" cx="250" cy="250" r="137" fill="none" stroke="#d1fb77" stroke-width="58" transform="rotate(-90 250 250)" pathLength="60" :stroke-dasharray="minutes[step]+' 60'"/>
    </svg>
    <b>{{String(minutes[step]).padStart(2,'0')}}:00</b>
  </div>
</template>
<style scoped>
.clock{position:absolute;right:75px;top:87px;width:500px;text-align:center}
.clock svg{display:block;width:100%}.sector{transition:stroke-dasharray .58s ease-out}
.clock b{position:absolute;top:220px;left:0;right:0;font:700 52px/60px Consolas,monospace}
</style>
