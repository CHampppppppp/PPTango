---
theme: default
canvasWidth: 1200
aspectRatio: 16/9
fonts:
  provider: none
transition: none
class: story premiere
title: '多出来的 80 元'
clicks: 1
---

<AuditShow :scene="1" :step="$clicks" />

<!--
快打烊了，三张销售表已经收齐。店长发来一句话，今天的账，多了八十块。到底是哪一笔？（停一下）

[click] 三张表的数字加起来是六百八十元，收款记录却只有六百元。我们让能读文件、运行代码的 AI Agent 从原始订单里找证据。
-->

---
class: story premiere
title: '六行记录，几笔生意？'
clicks: 2
---

<AuditShow :scene="2" :step="$clicks" />

<!--
这是三张表拼在一起的六条记录。先别看合计，扫一眼左边的订单号。你能比助手先找到问题吗？（留两秒）

[click] 看这里。东店一条，南店又一条。订单号都是 A102，地区和金额也完全一样。它们是同一笔生意。

[click] 这家店约定，订单号全店唯一。第二条 A102 留作证据，不再计入。六百八十减掉八十，正好是六百。
-->

---
class: story premiere
title: '让 Agent 动手算'
clicks: 2
---

<AuditShow :scene="3" :step="$clicks" />

<!--
刚才我们用眼睛找。换成几万行表，助手怎么做？屏幕上是教学伪代码。第一步，读进三张表，保留来源。一段弧代表一行记录。

[click] 接下来，让工具按订单号去重。两个八十合成一笔，六行变成五笔。这里已经核过金额和地区。遇到同号不同金额时，先停下来核对。

[click] 最后，按地区汇总。五笔订单分成两组。现在先把代码放到一边，直接拿原单验算。
-->

---
class: story premiere
title: '换个算法，再核一次。'
clicks: 2
---

<AuditShow :scene="4" :step="$clicks" />

<!--
从五张原单出发，先看华东。一百二十，加八十，再加五十，一共二百五十元。那笔八十只出现了一次。

[click] 华南只有两笔，一笔两百，一笔一百五。两笔加起来，三百五十元。

[click] 把两段接起来，二百五十加三百五十，合计六百元。和刚才做减法的结果一致，也与收款记录相符。
-->

---
class: story premiere
title: '600 元，每一笔都能复算。'
clicks: 2
---

<AuditShow :scene="5" :step="$clicks" />

<!--
回到店长的问题。多出来的八十元在哪儿？同一笔 A102，在两张表里各出现了一次。

[click] 所以，六行记录只算五笔订单。助手把规则和处理过的那一行都留了下来。

[click] 五笔合计，六百元。下次让 Agent 查账，要它把原单、处理规则和验算过程一起交回来。这样，接手的人也能把每一笔算清楚。
-->
