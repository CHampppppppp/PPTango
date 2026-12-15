---
theme: default
canvasWidth: 1200
aspectRatio: 16/9
fonts:
  provider: none
transition: none
class: story focus
title: '给专注留一格'
clicks: 1
---

<div class="kicker">01　/　留白　/　概念产品发布</div>

<div class="hero"><h1>给专注<br>留一格。</h1><p>留白 · 一枚放在桌上的计时器</p></div>

<FocusDial :step="$clicks" :minutes="[0,25]" />

<div class="tagline">交互概念样机　·　按 → 转动表盘</div>

<!--
准备开始写作，你只是想定个闹钟。可一拿起手机，新消息就吸引了你的注意力。

[click] 这就是留白，一枚只做一件事的桌面计时器。转到二十五分钟，就可以把手机放到一边。
-->

---
class: story focus
title: '想设个闹钟，却打开了消息'
clicks: 1
---

<div class="kicker">02　/　起点</div>

# 想设个闹钟，却打开了消息

<BeforeAfter :step="$clicks" :pair="[['拿起手机','先解锁','亮屏、通知、消息列表，才轮到计时。'],['留白','转一下','把时间设好，让注意力留在桌面。']]" />

<div class="tagline">设计目标　·　减少开始任务前的干扰</div>

<!--
想一想，上一次你打开手机设置计时器，第一眼看到的是什么？

[click] 我们把入口换成实体旋钮。桌面上没有新的消息入口，只留下需要的时间。
-->

---
class: story focus
title: '时间，看一眼就懂'
clicks: 2
---

<div class="kicker">03　/　产品演示</div>

<div class="hero"><h1>时间，<br>看一眼就懂。</h1><p>{{ ['转到 25 分钟，开始。','绿扇面缩短，还剩 10 分钟。','圆环归零，起来走走。'][$clicks] }}</p></div>

<FocusDial :step="$clicks" :minutes="[25,10,0]" />

<div class="tagline">按键演示时间变化　·　未启动真实倒计时</div>

<!--
我们转动旋钮，设定二十五分钟。这个绿色扇面表示剩余时间。

[click] 现在快进到只剩十分钟。写作的时候，余光就能看见扇面变小。

[click] 最后，扇面消失。现在是起身走一走的时间。
-->

---
class: story focus
title: '下一次，只给一件事计时'
clicks: 2
---

<div class="kicker">04　/　留白　/　下一步</div>

# 下一次，只给一件事计时

<StepReveal :step="$clicks" :items="[['选一件事','在纸上写下今天想完成的一小步。'],['转动表盘','给这件事留出一段不被打扰的时间。'],['时间到了','停一下，再决定要不要继续。']]" />

<div class="tagline">留白　·　虚构产品概念演示</div>

<!--
假如现在就有一枚留白，你最想拿这段时间做什么？

[click] 选一个小目标。把手机放远一点，拧好旋钮。

[click] 时间到了，主动停一下。下一次由你决定什么时候开始。这就是我们设计留白的初衷。
-->
