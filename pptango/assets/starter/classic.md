---
theme: default
canvasWidth: 1200
aspectRatio: 16/9
fonts:
  provider: none
transition: none
class: story agent
title: '多出来的 80 元'
clicks: 1
---

<div class="kicker">01　/　AI Agent 的工作方式</div>

<div class="hero"><h1>多出来的<br>80 元</h1><p>三张销售表，两个合计。<br>让 AI Agent 帮我们查一次账。</p></div>

<LayeredScene :step="$clicks" :layers="[{src:'art/agent.png',alt:'小机器人拿放大镜核对订单'},{from:1,text:'680 元，还是 600 元？',x:0,y:80,w:90}]" />

<div class="tagline">教学示例　·　按 → 逐步查看</div>

<!--
财务和门店的数字对不上。我们把同一批订单交给一个可以读取文件、执行代码的助手。

[click] 一个答案是六百八十元，一个是六百元。先别选，看看它需要哪些证据。
-->

---
class: story agent
title: '三张表里，有几笔生意？'
clicks: 2
---

<div class="kicker">02　/　先查证据</div>

# 三张表里，有几笔生意？

<DataFilter :step="$clicks" :headers="['来源','订单号','地区','金额 / 元']" :rows="[['东店','A101','华东',120],['东店','A102','华东',80],['南店','A102','华东',80],['南店','A103','华南',200],['补录','A104','华南',150],['补录','A105','华东',50]]" :key-column="1" :value-column="3" />

<div class="tagline">本例约定同一订单号只计一次，重复行的地区与金额一致。</div>

<!--
三份表拼在一起有六行。按行相加是六百八十元。请找找哪里可疑。

[click] 订单 A102 同时出现在东店和南店的文件里。编号、地区和金额一致。

[click] 按这次约定，每个订单号只计一次，留下五笔。差的八十元正好是一笔 A102。
-->

---
class: story agent
title: '让助手把判断变成可检查的动作'
clicks: 2
---

<div class="kicker">03　/　从观察到行动</div>

# 让助手把判断变成可检查的动作

<CodeWalkthrough :step="$clicks" :lines="[['rows = read_all(files)','先读取三份原始表'],['orders = unique(rows, key=&quot;id&quot;)','按订单号去重'],['totals = sum_by(orders, &quot;region&quot;)','按地区汇总']]" />

<div class="tagline">教学伪代码　·　示意工具调用顺序</div>

<!--
这里是教学伪代码。助手先调用工具读表，保留每笔订单的来源。

[click] 接着执行去重。如果同一订单有不同金额，就应当停下核对。

[click] 最后按地区相加。拿到汇总之后，我们还要独立核算。
-->

---
class: story agent
title: '两个地区能否加回总数？'
clicks: 2
---

<div class="kicker">04　/　独立复核</div>

# 两个地区能否加回总数？

<AnimatedChart :step="$clicks" :series="[['华东',250],['华南',350],['合计',600]]" unit="元" :max="600" />

<div class="tagline">示例订单　·　合计为两地区之和</div>

<!--
华东有三笔，一百二十、八十和五十，加起来二百五十元。

[click] 华南的两笔是二百和一百五十元，合计三百五十元。

[click] 两边相加是六百元，和去重结果一致。多出的八十元找到了。
-->

---
class: story agent
title: '一个可以复核的答案'
clicks: 2
---

<div class="kicker">05　/　回到问题</div>

# 一个可以复核的答案

<FlowPipeline :step="$clicks" :nodes="[['观察','找出两条 A102'],['行动','按约定保留一笔'],['验证','对照两个地区的金额']]" />

<div class="tagline">600 元　·　五笔唯一订单</div>

<!--
这次助手先在现场材料里找到了重复记录。

[click] 然后它借助工具执行了明确的规则。

[click] 最后它交出可以复算的结果。下次让 Agent 查账，记得同时要原始证据、处理规则和核对结果。
-->
