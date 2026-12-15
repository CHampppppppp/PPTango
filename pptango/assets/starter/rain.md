---
theme: default
canvasWidth: 1200
aspectRatio: 16/9
fonts:
  provider: none
transition: none
class: story rain
title: '下雨之后，水去了哪儿？'
clicks: 1
---

<div class="kicker">01　/　一滴雨的城市旅行</div>

<div class="hero"><h1>下雨之后，<br>水去了哪儿？</h1><p>顺着一滴落在屋顶的雨，<br>去看街角那块下凹的绿地。</p></div>

<LayeredScene :step="$clicks" :layers="[{src:'art/rain.png',alt:'带有雨水花园的街区剖面'},{from:1,text:'从屋顶出发',x:1,y:15,w:90}]" />

<div class="tagline">城市水循环　·　概念示意</div>

<!--
在下雨的时候，你会先看到湿漉漉的屋顶。今天我们跟着其中一滴雨。

[click] 请看屋顶，想象雨滴正沿着屋檐向下流。
-->

---
class: story rain
title: '两种地面，两条去路'
clicks: 1
---

<div class="kicker">02　/　同一场雨</div>

# 两种地面，两条去路

<BeforeAfter :step="$clicks" :pair="[['硬质路面','沿地表流走','水顺着坡度，流向较低的地方。'],['有孔隙的土壤','向下渗透','一部分水进入土壤，留在孔隙里。']]" />

<div class="tagline">实际路径还受坡度、土质和降雨强度影响。</div>

<!--
如果落在硬质路上，雨水很容易沿着地面汇集，向低处流动。

[click] 如果落在能透水的土壤上，它还可能进入土壤。能进去多少，取决于土质和含水量。
-->

---
class: story rain
title: '一块绿地，为什么要低一点？'
clicks: 2
---

<div class="kicker">03　/　街角的放大镜</div>

# 一块绿地，为什么要低一点？

<ZoomFocus :step="$clicks" src="art/rain.png" alt="雨水花园概念剖面" :points="[['50% 50%',1,'找到低处','路面和绿地之间有一段高差。'],['67% 64%',1.9,'短暂停留','低洼空间让汇来的雨水暂时停下。'],['45% 86%',2.1,'慢慢下渗','水通过土壤孔隙往下走，植物也能利用其中一部分。']]" />

<div class="tagline">雨水花园剖面　·　示意图，未按比例绘制</div>

<!--
请先看完整街区，观察花园和路面的位置关系。

[click] 放大到这片植物之间。下凹处能暂时盛水，给下渗留出时间。

[click] 再看看地表以下。孔隙里储存了一部分雨水，植物的根系也能从中取水。
-->

---
class: story rain
title: '一滴雨有很多种结局'
clicks: 2
---

<div class="kicker">04　/　从街区回到水循环</div>

# 一滴雨有很多种结局

<StepReveal :step="$clicks" :items="[['回到空气里','蒸发或经植物蒸腾，成为水汽。'],['留在地下','渗入土壤，部分水继续下行。'],['流向下游','雨量超过蓄水能力时，多余的水需要出口。']]" />

<div class="tagline">下一次下雨，找一找你身边的水路。</div>

<!--
一部分水在地面蒸发，或由植物吸收后通过蒸腾回到空气中。

[click] 还有一部分水渗到地下，在我们的视线之外继续移动。

[click] 如果雨下得又急又大，花园也会装满。下次经过街角，可以找一找雨水从哪里进，又从哪里出去。
-->
