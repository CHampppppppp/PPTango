# PPTango 项目模板

复制整个目录到一个新的工作区。建议使用 Node.js 22.22 或更高版本、npm 和 Chromium。模板锁定 Slidev 53.2.1。所有命令都在这个目录执行。

## 本地试讲

```sh
npm ci
npm test
npm run dev
```

默认播放 [多出来的 80 元](slides.md)。另外两个入口是 `npm run dev -- rain.md` 和 `npm run dev -- focus.md`。打开终端打印的地址，按方向键播放。讲者视图在同一地址的 `/presenter/1`。按需运行 `npm run build -- rain.md` 生成网站。

## AI Agent 发布会演示

打开 [slides.md](slides.md) 调整五页讲稿和 14 个步骤。[AuditShow.vue](components/AuditShow.vue) 用同一组模拟订单驱动表格、计数圆环和分段条形图。橙色来自机器人外壳，深色背景让金额更醒目。中文优先使用微软雅黑或苹方，数字用 Arial，伪代码用等宽字体。首尾两张图是刻意铺满画面的近景，素材检查时会提示图片触边。

重复行划掉后保留原位，工具调用按顺序点亮，汇总图的三行从一开始就预留位置。修改动画后请前进、回退、快速连按，检查旧内容的基线。需要用通用组件从头搭建时，运行 `npm run dev -- classic.md` 查看[浅色组件示例](classic.md)。

## 一份讲稿，控制三个视图

每个可见源页设置 `clicks: N`，在末尾 HTML 注释中写一段开场白和 N 个以 `[click]` 开头的段落。没有后续点击的页只写开场。不要在正文写标记，也不要用 `[click:3]` 跳过备注。示例使用显式点击数和单文件 Markdown，分文件引入、非零起点和另行维护的自定义状态需要自行接入。

```md
---
class: story rain
clicks: 1
---

# 一滴雨能去哪里？

<BeforeAfter :step="$clicks" :pair="[['路面','流走','沿坡向低处汇集。'],['土壤','下渗','进入土壤孔隙。']]" />

<!--
先说说铺满路砖的街道。

[click] 现在把视线移到花园，看一看土壤。
-->
```

修改时同步更新组件内容、点击数和讲稿。`npm run check -- rain.md` 会先核对分段并打印源页和阶段的映射。导出时还会在浏览器中检查讲者高亮与回退，比较实际导出页数和原始备注。标记错误时先修复来源。

## 八个动画组件

组件接受 `:step="$clicks"`。由 Slidev 处理键盘、点击和回退。使用 `class: story` 引入 [style.css](style.css) 中的色板与减弱动效规则。示例按 1200 × 675 画布设计，长标题与复杂表格需实际试排。

| 组件 | 主要数据 | 例子 |
| --- | --- | --- |
| [LayeredScene](components/LayeredScene.vue) | layers 的 src、alt、text、from、until、x、y、w，坐标为场景百分比 | [逐层加标注](classic.md) |
| [DataFilter](components/DataFilter.vue) | headers、rows、keyColumn、valueColumn，全量 → 高亮 → 按键保留首条 | [订单去重](classic.md) |
| [CodeWalkthrough](components/CodeWalkthrough.vue) | lines 中每项为代码和本行解释 | [伪代码](classic.md) |
| [AnimatedChart](components/AnimatedChart.vue) | series 中每项为标签和非负值，另设 unit、max | [水平条形图](classic.md) |
| [FlowPipeline](components/FlowPipeline.vue) | nodes 中每项为动作与解释 | [观察与验证](classic.md) |
| [BeforeAfter](components/BeforeAfter.vue) | pair 中两组标签、结论和解释 | [两种地面](rain.md) |
| [ZoomFocus](components/ZoomFocus.vue) | src、alt、points 中的 CSS 锚点、倍率、标题和解释 | [雨水花园](rain.md) |
| [StepReveal](components/StepReveal.vue) | items 中每项为标题和解释 | [逐行揭晓](focus.md) |

附加的 [FocusDial](components/FocusDial.vue) 用 SVG 画表盘，minutes 数组控制每一步的扇面。动画表示演示进度，不启动真实倒计时。

## 自动配图与缓存

```sh
npm run art -- suggest slides.md
npm run art -- plan
npm run art -- check
```

1. `suggest` 从标题和讲稿生成候选场景与分层时间。交给 Codex 选出值得生成的插画，删去已有数据可直接绘制的部分。每层在 [art.json](art.json) 有唯一英文小写标识、用途、prompt、最小宽度、目标宽高比和 alpha 要求。同一套图可给 `styles` 添加共用的材质、光源、色板和镜头描述，并在每个资源上设置同名的 `style`。
2. `plan` 仅输出缺失、内容变更或要求改变的素材。Codex 通过会话里可用的图像工具逐项生成。本地脚本不会上传讲稿、读取密钥或自行访问计费接口。示例的两张透明插画通过内置 imagegen 生成，完整提示词在清单中。计时器使用矢量代码。
3. 用 `npm run art -- import agent 文件路径.png imagegen` 导入实际返回的 PNG，并更新 `art-lock.json`。用 `art/agent.png` 作为图层的 src。记录中保留尺寸、渠道和校验值，已有文件被手动编辑时先备份，避免覆盖。
4. `check` 检查尺寸、目标比例、透明留白、边缘像素和文件指纹，并在本地建立缓存。边缘提示需要目视判断，文字、解剖、准确性和风格仍需人工或视觉模型核对。`npm run art -- restore` 从已验证的缓存恢复丢失文件。缓存放在 `.art-cache/`，不提交到项目。

## 导出并复核

确认内容后选择 show、edit 或 both。如果本机没有 Playwright 自带的 Chromium，先运行 `npx playwright install chromium`，或在环境变量 `PPTANGO_BROWSER` 中提供已装 Chrome / Edge 的可执行文件路径。

```sh
npm run export -- slides.md both
npm run export -- rain.md show --wait=900
npm run export -- focus.md edit --office=wps
```

- `show.pptx` 每步保留画面，`edit.pptx` 以原生对象为主。两者都把本步讲稿写入备注。默认创建带时间戳的输出目录，也可用 `--out=exports/take2` 指向项目内尚不存在的目录。保留的 `raw-*.pptx` 是未经处理的诊断副本。
- 导出脚本会构建当前项目、截取网页、验证讲者标记，再调用 Slidev。检查输出中的 `stages.json`、`report.json` 和 `compare.html`。不传 Office 引擎时，报告只包含网页截图和文件结构结果。在已安装对应软件的 Windows 中可追加 `--office=wps` 或 `--office=powerpoint`，通过本地 COM 只读打开输出文件，将每页渲染图并排放入对照报告。需要系统允许运行项目内 PowerShell 脚本。
- 可编辑增强覆盖无合并单元格的矩形 HTML 表格、非负单系列水平条形图和本例的堆积条形图。分段数据 `stacks` 每行的和要等于 `series` 中的对应值，每列对应一个 `colors` 色值。给暂未揭示的行填零，可让已有数据保持原位。右侧的大号合计是独立文本框，改工作簿数据后需同步修改。数据区须独占矩形。插画、渐变字和 SVG 等复杂效果可能保留为图片。请在目标软件中核对字体和图表外观。连续动画与点击交互保留在网页中。
- `npm test` 使用仓库原有案例做回归检查。实际项目请复制案例并另起入口文件。修改原案例时也应更新回归数据。

模板代码和文档采用 MIT 许可。复制到其他仓库分发时保留许可证。
