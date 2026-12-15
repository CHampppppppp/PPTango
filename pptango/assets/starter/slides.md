---
theme: default
layout: default
canvasWidth: 1200
aspectRatio: 16/9
fonts:
  provider: none
transition: none
class: story
title: '多出来的 80 元'
clicks: 2
---

<div class="kicker">01　/　核对订单</div>

# 五笔生意，怎么有六行记录？

<DataFilter :step="$clicks" :headers="['来源','订单号','地区','金额 / 元']" :rows="[['东店','A101','华东',120],['东店','A102','华东',80],['南店','A102','华东',80],['南店','A103','华南',200],['补录','A104','华南',150],['补录','A105','华东',50]]" :key-column="1" :value-column="3" />

<div class="tagline">模拟订单　·　同一订单号只计一次</div>

<!--
三张表加起来是六百八十元，实际收款只有六百元。先找找是哪一笔多算了。

[click] 东店和南店各有一条 A102，地区和金额也相同。

[click] 按订单号只算一次，正好少了八十元。
-->

---
class: story
title: '按地区再算一遍'
clicks: 2
---

<div class="kicker">02　/　交叉验算</div>

# 按地区再算一遍

<AnimatedChart :step="$clicks" :series="[['华东',250],['华南',350],['合计',600]]" unit="元" :max="600" />

<div class="tagline">模拟订单　·　金额单位为元</div>

<!--
华东三笔是一百二十、八十和五十，合计二百五十元。

[click] 华南两笔合计三百五十元。

[click] 两个地区一共六百元，和收款记录一致。
-->
