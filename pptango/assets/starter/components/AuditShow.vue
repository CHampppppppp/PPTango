<script setup>
import { computed } from 'vue'

const p = defineProps({ scene: Number, step: Number })
const art = import.meta.env.BASE_URL + 'art/'
const headings = ['智能对账', '核对订单', '调用工具', '交叉验算', '对账结果']
const raw = [
  ['A101','东店','华东',120], ['A102','东店','华东',80], ['A102','南店','华东',80],
  ['A103','南店','华南',200], ['A104','补录','华南',150], ['A105','补录','华东',50],
]
const orders = raw.filter(([id],i)=>raw.findIndex(row=>row[0]===id)===i)
const sum = rows => rows.reduce((n,row)=>n+row[3], 0)
const groups = ['华东','华南'].map(area=>{
  const rows=orders.filter(row=>row[2]===area)
  return [area,sum(rows),rows.map(row=>row[3])]
})
const checks = [...groups,['合计',sum(orders),groups.map(g=>g[1])]]
const steps = [
  ['读入三张表','read_all(files)'],
  ['按订单号去重','unique(rows, key="id")'],
  ['按地区汇总','sum_by(orders, "region")'],
]
const result = [['A102 ','在两张表里各出现一次。'],['同一笔订单，','只算一次。'],['每一笔，','都能复算。']]
const format = s => String(s).padStart(2,'0')
// The gauge keeps the same centre and radius. Only the boundaries between records move.
const gauge = computed(()=>[raw, orders, groups][p.step])
const units = ['行记录','笔订单','个地区']
// Keep the same element for each record as the duplicate collapses into its neighbour.
const arcs = computed(()=>raw.map((row,i)=>{
  const index=p.step===0?i:p.step===1?orders.findIndex(r=>r[0]===row[0]):groups.findIndex(g=>g[0]===row[2])
  const show=p.step===0 || (p.step===1 ? raw.indexOf(orders[index])===i : raw.findIndex(r=>r[2]===row[2])===i)
  const span=360/gauge.value.length
  const angle=(index+.5)*span
  return {
    line:{opacity:show?1:0,strokeDasharray:(show?span-3:0)+' 360',strokeDashoffset:-index*span-1.5,
      stroke:p.step===2 && index===1?'#ffe1b9':'#ff782e'},
    label:{transform:'rotate('+angle+'deg) translateY(-'+(p.step===2?248:239)+'px) rotate('+(-angle)+'deg)',
      opacity:show?1:0,visibility:show?'visible':'hidden'},
    text:p.step===2?groups[index][0]+'\n'+groups[index][1]:row[3]
  }
}))
// Keep all three categories in the embedded workbook. Unrevealed cells have no bars.
const report = computed(()=>JSON.stringify({
  series:checks.map(([label,total],i)=>[label,i<=p.step?total:0]),unit:'元',max:sum(orders),
  stacks:checks.map(([,total,parts],i)=>{
    const cells=[0,0,0,0,0]
    if (i<=p.step) parts.forEach((amount,j)=>{
      const pos=i===2 ? (j===0?0:3) : i===0 ? j : 3+j
      cells[pos]=amount
    })
    return cells
  }),
  colors:['FF923D','FF7624','FFAC62','FFF0D9','EBCBA9']
}))
</script>

<template>
  <div class="audit" :class="'scene-'+scene">
    <img v-if="scene===1 || scene===5" class="cinema" :src="art+(scene===1?'audit-open':'audit-end')+'.png'"
      :alt="scene===1?'机器人拿放大镜检查小票':'机器人举起核对过的小票'" />
    <div class="chapter" data-anchor>
      <svg width="34" height="32" viewBox="0 0 34 32" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="11.5" stroke="#ff792c" stroke-width="4.2"/>
        <path d="M22.5 22.5L30 30" stroke="#ff792c" stroke-width="4.5" stroke-linecap="round"/>
        <path d="m9 14 3.6 3.5 6.5-7" stroke="#ffbe83" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <strong>AI Agent</strong><span>{{headings[scene-1]}}</span>
    </div>

    <template v-if="scene===1">
      <h1 class="opener" data-anchor>多出来的</h1>
      <div class="big-amount" data-anchor><b>80</b><em>元</em></div>
      <div class="ask" data-anchor>
        <div v-if="step===0" key="conflict" class="appear">同一批订单，两个总数。</div>
        <div v-else key="choice" class="appear"><strong>{{sum(raw)}}</strong> 元，还是 <strong>{{sum(orders)}}</strong> 元？</div>
      </div>
    </template>

    <template v-else-if="scene===2">
      <h1 data-anchor>六行记录，几笔生意？</h1>
      <div class="register" data-anchor>
        <table>
          <thead><tr><th>订单号</th><th>来源</th><th>地区</th><th>金额（元）</th></tr></thead>
          <tbody>
            <tr v-for="(row,i) in raw" :key="i" :class="{match:step>0 && row[0]==='A102',voided:step===2 && i===2}" :data-pptango-strike="step===2 && i===2 || undefined">
              <td v-for="(cell,k) in row" :key="k">{{cell}}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="step===1" class="scan" aria-hidden="true" />
        <div v-if="step===2" class="strike" aria-hidden="true" />
      </div>
      <div class="accumulator" data-anchor>
        <div class="eyebrow" :key="'status'+step">{{['逐行相加','同一单号出现两次','去重后合计'][step]}}</div>
        <div class="balance" data-anchor>
          <b>6</b><b class="middle" :key="step===2?'zero':'eight'">{{step===2?'0':'8'}}</b><b>0</b><em>元</em>
        </div>
        <div class="equation" data-anchor>
          <span :key="step" class="appear">{{['3 张表，共 6 行','A102　×　2','680 − 80 = 600'][step]}}</span>
        </div>
      </div>
    </template>

    <template v-else-if="scene===3">
      <h1 data-anchor>让 Agent 动手算。</h1>
      <div class="commands" data-anchor>
        <div v-for="([action,code],i) in steps" :key="i" class="command" :class="{current:step===i,done:step>i}" data-anchor>
          <span>{{format(i+1)}}</span><div><strong>{{action}}</strong><code>{{code}}</code></div>
        </div>
        <i class="cursor" :style="{transform:'translateY('+(step*119)+'px)'}"/>
      </div>
      <div class="lens" data-anchor>
        <svg viewBox="0 0 560 560" fill="none" aria-hidden="true">
          <circle cx="280" cy="280" r="205" stroke="#ffad71" stroke-opacity=".35" stroke-width="1" />
          <circle cx="280" cy="280" r="195" stroke="#ffa66a" stroke-opacity=".9" stroke-width="8" pathLength="360" stroke-dasharray=".32 1.68"/>
          <circle cx="280" cy="280" r="161" stroke="#ff7f31" stroke-opacity=".35" stroke-width="1.3"/>
          <circle cx="280" cy="280" r="152" stroke="#ff7f31" stroke-opacity=".18" stroke-width="1"/>
          <g transform="rotate(-90 280 280)">
            <circle v-for="(arc,i) in arcs" :key="i" class="piece" cx="280" cy="280" r="178" pathLength="360" stroke-width="11" :style="arc.line"/>
          </g>
        </svg>
        <div class="core" data-anchor>
          <b class="appear" :key="step">{{gauge.length}}</b><span>{{units[step]}}</span>
        </div>
        <div v-for="(arc,i) in arcs" :key="i" class="dial-tag" :class="{grouped:step===2}" :style="arc.label">{{arc.text}}</div>
      </div>
    </template>

    <template v-else-if="scene===4">
      <h1 data-anchor>换个算法，再核一次。</h1>
      <div class="proof" data-anchor :data-pptango-chart="report">
        <div v-for="([name,total,amounts],i) in checks" :key="name" class="proof-line" data-anchor>
          <strong>{{name}}</strong>
          <div class="rail">
            <div v-if="step>=i" class="ribbon">
              <i v-for="(num,j) in amounts" :key="j" :class="{south:i===1||(i===2 && j===1)}"
                :style="{width:(100*num/sum(orders))+'%'}">{{num}}</i>
            </div>
          </div>
          <div class="subtotal" data-anchor><b v-if="step>=i" class="appear">{{total}}</b><span v-else>—</span></div>
        </div>
      </div>
    </template>

    <template v-else>
      <h1 class="resolution" data-anchor>这笔账，算清了。</h1>
      <div class="big-amount" data-anchor><b>{{sum(orders)}}</b><em>元</em></div>
      <div class="verdict" data-anchor><div :key="step" class="appear"><strong>{{result[step][0]}}</strong>{{result[step][1]}}</div></div>
      <div class="trail" data-anchor>
        <div v-for="(label,i) in ['找到重复','保留一笔','核对收款']" :key="i" :class="{checked:i<=step}">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10.7" stroke="currentColor" stroke-width="1.8" />
            <path v-if="step>=i" d="m6.8 12 3.7 3.8 7-7.3" pathLength="1" stroke="currentColor" stroke-width="2.5" fill="none" />
          </svg>
          {{label}}
        </div>
      </div>
    </template>

    <div class="context" data-anchor>
      {{['模拟订单　 ·　 按 → 开始查账','本例中，订单号全店唯一，同号只计一次。','教学伪代码　 ·　 金额单位为元','模拟订单　 ·　 金额单位为元','模拟订单　 ·　 共 5 笔'][scene-1]}}
    </div>
    <div v-if="scene>1 && scene<5" class="counter" data-anchor>{{format(scene)}} <span>/　05</span></div>
  </div>
</template>
<style>
.slidev-layout.story.premiere {
  padding:0; overflow:hidden; background:#060607; color:#fff9f3;
  --accent:#ff792c; --ink:#fff9f3; --paper:#060607;
}
</style>
<style scoped>
.audit {
  --orange:#ff792c; --dim:#b9b5b2; --line:#393634;
  --num:"Arial","Helvetica Neue",sans-serif; --mono:Consolas,"SFMono-Regular",monospace;
  position:absolute; inset:0; overflow:hidden; color:#fff9f3; text-align:left;
  background:radial-gradient(ellipse 72% 85% at 80% 110%,#281407,transparent 75%),#060607;
  font-family:"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif;
  font-variant-numeric:tabular-nums; line-height:1.25; isolation:isolate;
}
.audit * {box-sizing:border-box}
.audit .cinema {position:absolute;inset:0;width:1200px;height:675px;object-fit:cover}
.chapter,.context,.counter {position:absolute;left:72px;display:flex;align-items:center}
.chapter {top:49px;height:36px;gap:13px}
.chapter strong {font:700 24px/1 var(--num);letter-spacing:-.6px}
.chapter span {border-left:1px solid #69635f;margin-left:7px;padding-left:19px;font-size:19px;letter-spacing:2px;color:#d8d3cf;line-height:22px}
.context,.counter {bottom:40px;font-size:17px;color:#bab6b2;font-weight:500;line-height:25px}
.counter {left:auto;right:72px;gap:15px;font:600 18px/25px var(--mono);color:#f7eee9}
.counter span {color:#9d9793}
.audit h1 {position:absolute;left:70px;top:120px;font-size:56px;font-weight:700;letter-spacing:-2.5px;line-height:1.28;margin:0;color:#fffbf7}
.audit h1.opener {top:157px;font-size:80px;letter-spacing:-4px}
.big-amount {position:absolute;left:63px;top:247px;display:flex;height:214px;align-items:baseline;white-space:nowrap;color:var(--orange)}
.big-amount b {display:block;font:700 221px/1 var(--num);letter-spacing:-13px;background:linear-gradient(163deg,#ffcf99 6%,#ff8d3b 45%,#ff5610 88%);background-clip:text;-webkit-background-clip:text;color:transparent;padding-right:16px}
.audit em {font-size:54px;font-style:normal;font-weight:700;line-height:1}
.ask,.verdict {position:absolute;left:74px;top:492px;width:440px;height:60px;font-size:29px;color:#f4eae2;display:flex;align-items:center;white-space:nowrap}
.ask strong {font:700 36px/1 var(--num)}
/* Keep the receipt intact. The excluded entry still has its own line. */
.scene-2 {background:radial-gradient(ellipse 48% 64% at 82% 55%,#381c0c 0%,#1a0e09 42%,#060607 86%)}
.register {position:absolute;top:223px;left:72px;width:614px;height:350px}
.register table {width:100%;table-layout:fixed;border-collapse:collapse;margin:0;font-size:23px}
.register th,.register td {padding:0 0 0 21px;border:0;border-bottom:1px solid #373431;text-align:left;background:#0e0e0f;line-height:1.2;height:50px;font-weight:500}
.register th {font-size:18px;color:#c3bdb8;font-weight:500;height:46px;background:#222222}
.register th:last-child,.register td:last-child {text-align:right;padding:0 30px 0 0}
.register td {transition:color .26s ease,background-color .26s ease}
.register td:first-child,.register td:last-child {font:700 24px/1 var(--mono)}
.register .match td {background:#ff832f;color:#170c04;border-bottom-color:#663415}
.register .voided td {background:#271910;color:#d7b29a}
.scan,.strike {position:absolute;left:0;pointer-events:none}
.scan {top:96px;height:100px;width:4px;background:#ffedd6;box-shadow:0 0 28px 12px #fffae2;animation:scan .68s ease both}
.strike {top:170px;left:14px;width:586px;height:3px;background:#ff8d43;transform-origin:left;animation:draw .36s ease-out both}
.accumulator {position:absolute;left:730px;top:257px;width:408px;height:280px;text-align:center}
.eyebrow {font-weight:500;font-size:24px;color:#ffc288;line-height:36px;letter-spacing:2px;height:36px}
.balance {display:flex;justify-content:center;align-items:baseline;color:var(--orange);height:168px;padding-top:9px}
.balance b {width:77px;font:700 148px/1 var(--num);letter-spacing:-4px}
.balance em {font-size:33px;margin-left:17px}
.middle {animation:resolve .35s ease-out}
.equation {height:53px;color:#fff7f0;font-size:26px;line-height:48px}
.equation span {display:inline-block}
/* Six records, five distinct orders, two groups. One focal point throughout. */
.scene-3 {background:radial-gradient(circle at 845px 337px,#24150d,#090706 109px,#401d0e 151px,#1b0c05 153px,#060607 476px)}
.commands {position:absolute;top:221px;left:72px;width:464px;height:357px}
.command {height:119px;display:flex;align-items:center;gap:26px;padding-left:23px;border-top:1px solid #373431;color:#958f8b;transition:color .28s}
.command>span {font:600 21px/1 var(--mono)}
.command strong {display:block;font-size:30px;line-height:40px;letter-spacing:-.7px}
.command code {font:21px/32px var(--mono);display:block;padding:0;background:none;color:inherit;opacity:1}
.command.current {color:var(--orange)}
.command.current strong {color:#fffaf7}
.command.done {color:#c3bcb7}
.cursor {position:absolute;left:0;top:24px;width:4px;height:70px;background:var(--orange);box-shadow:0 0 15px #fd6d2577;transition:transform .48s cubic-bezier(.2,.7,.3,1)}
.lens {position:absolute;left:565px;top:57px;width:560px;height:560px}
.lens svg {position:absolute;inset:0;width:560px;height:560px}
.piece {transition:stroke-dasharray .7s cubic-bezier(.2,.7,.3,1),stroke-dashoffset .7s cubic-bezier(.2,.7,.3,1),stroke .45s;filter:drop-shadow(0 0 8px #ff6c19)}
.core {position:absolute;left:128px;top:128px;width:304px;height:304px;display:flex;flex-direction:column;justify-content:center;align-items:center}
.core b {font:700 146px/.96 var(--num);letter-spacing:-4px;margin-top:-4px}
.core span {color:#ffaf72;font-size:24px;letter-spacing:4px;margin-left:4px;margin-top:9px}
.dial-tag {position:absolute;left:249px;top:249px;width:62px;height:62px;text-align:center;white-space:pre;display:grid;place-content:center;font:700 23px/32px var(--num);color:#ffd3ac;transition:transform .7s cubic-bezier(.2,.7,.3,1),opacity .16s}
.dial-tag.grouped {font:600 20px/27px "Microsoft YaHei","PingFang SC",sans-serif}
/* Do not centre a growing collection. Every subtotal has a permanent baseline. */
.scene-4 {background:radial-gradient(ellipse 76% 59% at 84% 103%,#2c1308,#060607 87%)}
.proof {position:absolute;left:72px;top:222px;width:902px;height:350px}
.proof-line {display:grid;grid-template-columns:112px 790px 154px;align-items:center;height:110px}
.proof-line:last-child {border-top:1px solid #4d4139;margin-top:12px;height:118px}
.proof-line strong {font-size:28px}
.rail {height:56px;background:#222123;overflow:hidden;border-radius:5px}
.ribbon {width:100%;height:100%;display:flex;gap:0;animation:unroll .82s cubic-bezier(.35,.65,.35,1) both}
.ribbon i {height:100%;display:flex;align-items:center;justify-content:center;font:700 23px/1 var(--num);background:#ff873e;background-image:linear-gradient(165deg,#ffb163,#ff7124);color:#230d00}
.ribbon i+i {border-left:3px solid #110b06}
.ribbon .south {background:linear-gradient(165deg,#fff5e4,#e7c9ad)}
.subtotal {height:76px;display:flex;align-items:center;justify-content:flex-end;font:700 57px/1 var(--num);letter-spacing:-2px;color:#fff6ed}
.subtotal b {font-weight:700}
.subtotal b.appear {display:inline-block;animation-delay:.28s}
.subtotal span {font-size:37px;color:#81756e}
.proof-line:last-child .subtotal {color:var(--orange);font-size:69px}
.audit h1.resolution {top:156px;font-size:55px}
.scene-5 .big-amount {top:232px;left:65px}
.scene-5 .big-amount b {font-size:189px;letter-spacing:-11px}
.scene-5 .big-amount em {font-size:48px}
.verdict {top:432px;font-size:28px}
.verdict strong {color:#ff9751}
.trail {position:absolute;top:523px;left:74px;width:440px;height:36px;display:flex;gap:26px}
.trail>div {display:flex;align-items:center;gap:8px;font-size:19px;color:#938e89;transition:color .25s}
.trail>div.checked {color:#fff3e8}
.trail .checked svg {color:var(--orange)}
.trail path {stroke-dasharray:1;animation:check .36s ease-out both}
.appear {animation:resolve .38s ease-out both}
@keyframes scan {0%{transform:translateX(0);opacity:0}20%,75%{opacity:.85}100%{transform:translateX(609px);opacity:0}}
@keyframes draw {from{transform:scaleX(0)}}
@keyframes unroll {from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes check {from{stroke-dashoffset:1}}
@keyframes resolve {from{opacity:0}}
@media(prefers-reduced-motion:reduce){.audit *{animation:none!important;transition:none!important}.scan{display:none}}
</style>
