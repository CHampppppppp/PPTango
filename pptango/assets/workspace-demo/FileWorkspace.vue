<script setup>
import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'
import { files } from './workspace-files'
const props = defineProps({ pageNumber: { type: Number, required: true }, step: { type: Number, default: 0 } })
const nav = useNav()
const { $renderContext } = useSlideContext()
const selectedFile = computed(() => files[Math.max(0, Math.min(props.step, files.length - 1))])
function jump(index) { nav.go(props.pageNumber, index) }
function keyboardStage(event) {
  if ($renderContext.value !== 'slide' || !event.target.closest('button') || !['ArrowLeft','ArrowRight'].includes(event.key)) return
  event.preventDefault(); event.stopPropagation()
  if (event.key === 'ArrowLeft') nav.prev(); else nav.next()
}
function advance(event) {
  if ($renderContext.value !== 'slide' || event.target.closest('button,a,input,textarea,select,[contenteditable]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.stopPropagation(); nav.next()
}
</script>

<template>
<div class="workspace" @click="advance" @keydown="keyboardStage">
        <aside class="file-tree">
          <div class="workspace-root"><span>▾</span> sales-summary/</div>
          <button v-for="(file,i) in files" :key="file.path" :class="{selected:step===i,output:i===files.length-1}" :aria-pressed="step===i" @click.stop="jump(i)">
            <span class="file-icon">{{file.icon}}</span><span>{{file.short}}</span><small>{{file.role}}</small>
          </button>
          <div class="tree-note">点击文件，查看右侧内容<br>也可用 → 按讲述顺序展开</div>
        </aside>
        <section class="file-view">
          <div class="file-tab"><span>{{selectedFile.path}}</span><small>{{selectedFile.tag}}</small></div>
          <div class="file-content" :key="step">
            <template v-if="step===0">
              <h2>合并销售表，生成地区汇总</h2>
              <p>读取 <code>/app/input_files/</code> 下的三份 CSV。</p>
              <ol><li>相同订单号只保留一次；本例重复行一致。</li><li>按地区合计金额，金额单位为元。</li><li>写出 <code>/app/output/summary.csv</code>。</li><li>列名为 region, amount；按地区升序。</li></ol>
              <div class="file-callout">交付目标明确，输入、规则与输出路径都写清楚。</div>
            </template>
            <template v-else-if="step===1">
              <h2>三份输入，一条重复</h2>
              <table class="input-table"><thead><tr><th>文件</th><th>订单号</th><th>地区</th><th>金额 / 元</th></tr></thead><tbody>
                <tr><td>east.csv</td><td>A101</td><td>华东</td><td>120</td></tr>
                <tr class="duplicate"><td>east.csv</td><td>A102</td><td>华东</td><td>80</td></tr>
                <tr class="duplicate"><td>south.csv</td><td>A102</td><td>华东</td><td>80</td></tr>
                <tr><td>south.csv</td><td>A103</td><td>华南</td><td>200</td></tr>
                <tr><td>extra.csv</td><td>A104</td><td>华南</td><td>150</td></tr>
                <tr><td>extra.csv</td><td>A105</td><td>华东</td><td>50</td></tr>
              </tbody></table><p class="file-small">紫色行：同一订单 A102，被两个文件重复收录。</p>
            </template>
            <template v-else-if="step===2">
              <h2>参考解法，证明题目可解</h2>
              <pre class="light-code">读取三个 CSV
  → 合并为 6 条记录
  → 按 order_id 去重，剩 5 条
  → 按 region 汇总 amount
  → 写出 summary.csv</pre>
              <div class="file-callout">参考解法不预先交给被测 Agent。<br>验收检查结果，不要求逐字复制解法。</div>
            </template>
            <template v-else-if="step===3">
              <h2>rubric：怎样算完成？</h2>
              <div class="rubric-list"><p><b>去重正确</b><span>A102 只统计一次</span></p><p><b>汇总正确</b><span>华东 250；华南 350</span></p><p><b>格式正确</b><span>列名、顺序、路径符合题面</span></p><p><b>无额外行</b><span>地区集合与输入一致</span></p></div>
              <div class="file-callout">rubric.md 是本示例的说明文件；实际判题由 tests/ 执行。</div>
            </template>
            <template v-else-if="step===4">
              <h2>把判题标准变成可执行检查</h2>
              <pre class="light-code">tests/test.sh
  → 调用验证器读取 summary.csv
  → 检查字段、行数、顺序与金额
  → 全部通过：reward = 1
  → 任一不符：reward = 0</pre>
              <div class="file-callout">验证器在 Agent 完成后运行。<br>结果写入 /logs/verifier/reward.txt。</div>
            </template>
            <template v-else-if="step===5">
              <h2>配置运行边界</h2>
              <pre class="light-code">[agent]
timeout_sec = 120

[verifier]
timeout_sec = 30</pre>
              <p>规定任务执行和验证的时限。这里仅展示配置节选。</p>
            </template>
            <template v-else-if="step===6">
              <h2>准备可复现的执行环境</h2>
              <pre class="light-code">FROM python:3.12-slim
WORKDIR /app
COPY input_files/ /app/input_files/
RUN mkdir -p /app/output</pre>
              <div class="file-callout">只放入运行所需输入。<br>参考解法和隐藏判题材料与 Agent 环境分开。</div>
            </template>
            <template v-else>
              <h2>Agent 交付的结果</h2>
              <pre class="light-code output-code">region,amount
华东,250
华南,350</pre>
              <div class="file-callout result-callout"><b>5 条唯一订单 · 合计 600 元</b><br>真实任务 → 规范题包 → 执行轨迹</div>
            </template>
          </div>
        </section>
      </div>
</template>

<style scoped>
.workspace{--purple:#7850cc;--muted:#756e80;--line:#d9d0e2;--ink:#292631;font-family:inherit;color:var(--ink)}
.workspace *{box-sizing:border-box}.workspace p,.workspace h2{margin:0}.workspace p{line-height:1.5}.workspace button{font-family:inherit;cursor:pointer;border:0;background:none;color:inherit}.workspace button:focus-visible{outline:3px solid #a887e2;outline-offset:2px}
.workspace{display:grid;grid-template-columns:270px 1fr;height:440px;margin-top:20px;border:1px solid #d5ccdE;border-radius:9px;overflow:hidden;background:#fffaf4;box-shadow:0 10px 30px #3b224308}
.file-tree{background:#eee7f0;padding:16px 12px;border-right:1px solid var(--line)}
.workspace-root{font-size:18px;font-family:Consolas,'Champ Sans',monospace;margin-bottom:12px;padding:0 8px}
.workspace-root span{color:var(--purple);margin-right:5px}
.file-tree button{display:flex;align-items:center;gap:9px;width:100%;padding:7px 10px;border-radius:5px;text-align:left;font-size:16px;line-height:1.25;margin:1px 0;min-height:30px}
.file-tree button.selected{background:var(--purple);color:#fff}
.file-tree button.output{border-top:1px solid #d3c8dc;border-radius:0;margin-top:5px;padding-top:9px}
.file-tree button.output.selected{border-radius:5px}
.file-icon{width:16px;font-size:13px;opacity:.75}
.file-tree button>small{margin-left:auto;font-size:12px;opacity:.7}
.tree-note{font-size:12px;line-height:1.6;padding:12px 10px 0;color:var(--muted)}
.file-tab{height:43px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:0 24px;background:#f5f0f4;font-family:Consolas,'Champ Sans',monospace;font-size:16px}
.file-tab small{font-family:'Champ Sans',sans-serif;font-size:12px;color:var(--muted)}
.file-content{padding:21px 27px;animation:appear .3s;font-size:19px;line-height:1.7}
.file-content h2{font-size:25px;margin-bottom:13px}
.file-content ol{padding-left:25px;margin:13px 0}
.file-content li{margin:5px 0}
.file-content code{font-family:Consolas,'Champ Sans',monospace;color:#6a42b5;font-size:18px;background:#eee6f4;padding:1px 4px;border-radius:3px}
.file-callout{border-left:3px solid var(--purple);padding:10px 15px;background:#efe7f3;font-size:17px;line-height:1.6;margin-top:17px}
.file-content pre.light-code{font-family:Consolas,'Champ Sans',monospace;background:#f0eaf3!important;color:var(--ink)!important;border-radius:5px;padding:17px 20px;font-size:21px;line-height:1.6;white-space:pre-wrap;margin:12px 0!important;box-shadow:none}
.input-table{width:100%;font-size:17px;line-height:1.25;border-collapse:collapse;margin:0!important}
.input-table th{color:var(--muted);font-weight:500;background:#f1eaf4}
.input-table th,.input-table td{text-align:left;padding:5px 12px!important;border-bottom:1px solid #e3dbe7}
.input-table .duplicate{background:#e9dcf6;color:#6039a4}
.file-content .file-small{font-size:14px;color:var(--muted);margin-top:10px}
.rubric-list p{display:flex;padding:8px 0;border-bottom:1px solid var(--line);gap:35px;font-size:19px}
.rubric-list b{font-weight:600;min-width:90px;color:var(--purple)}
.file-content pre.output-code{font-size:28px;line-height:1.7}
.result-callout b{font-size:22px}

@keyframes appear{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){.file-content{animation:none;transform:none}}
</style>
