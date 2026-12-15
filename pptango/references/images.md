# 自动配图与可视化（auto-image-gen）

按照每一段讲解需要的视觉证据安排画面。比如讲订单去重时，用真实表格高亮两行相同订单。讲训练数据如何变成模型能力时，可让图像工具生成同一视角的文件夹、机器人和齿轮，再用前端逐步连接、驱动和标注。把插画、数据和动效分别放在适合更新的图层中。

## 素材分工

| 内容 | 首选制作方式 |
| --- | --- |
| 概念封面、生活情境、物体隐喻、纸艺主体、材质与空间 | 图像模型生成，并视觉检查 |
| 同一主体的连续阶段 | 已有图编辑（工具支持时）或复用底图后叠加局部素材 |
| 精确文字、公式、数据表、图表、界面控件 | 可编辑排版/代码绘制，再与生成素材合成 |
| 真实产品证据 | 用户提供的截图，按授权脱敏、裁剪和标注 |
| 一套图标、同一箭头多处复用 | 统一资产或既有矢量系统；不要每次独立生成 |

积极使用图像模型，但不要求每页一张图。封面或解释难懂概念的场景通常值得生成；数据页的证据应留给真实图表。不得用 CSS 几何占位图冒充已调用模型的最终素材。工具不可用时保留素材规格并如实说明缺项；不要把生成计划说成已经生成。

## 工具选择

先发现当前可用图像工具并读取其说明。用户指定模型/渠道时服从其选择。用户指定自定义图像服务时，先确认当前环境能否调用，并区分它支持的生图与编辑能力。不要硬编码凭据、修改 provider 配置或把本机 skill 的绝对路径写进新项目。

从已有配置读取密钥的工作交给相应工具，不把秘密写入素材记录。出现明确失败时遵循工具的重试边界，不自动轮换渠道进行无界重试。

## 素材规划表

使用[项目模板](../assets/starter/README.md)时，在项目根目录先运行 `npm run art -- suggest slides.md`，从每页主题、讲稿和点击点提取候选场景。筛掉直接用 HTML、表格或图表更合适的部分。在[素材清单](../assets/starter/art.json)中填写资源名、共享风格、用途与约束。对同一场景的底图和可移动物体分别安排资源，保留同一光源和镜头。用 `LayeredScene` 的 `from`、`until` 控制图层，与 `$clicks` 对齐。

执行 `npm run art -- plan`，只对待办清单使用已获授权的图像工具。请求中仅传必要的提示词和参考图。核对输出后导入 PNG，运行检查并目视复核边缘与不应出现的文字。脚本处理本地计划、指纹、尺寸和透明度，实际生成由会话工具完成。无工具时复用获准的素材或绘制具有解释作用的原生图形，说明实际来源。

开始生成前明确每张图的：使用页、叙事作用、主体、材质、画幅、实际占位、文字安全区、背景、是否要透明、系列锚点。可把这些字段放入项目设计记录，不需要增加一堆空目录。

先生成最能定义风格的一幅主视觉，再以其为参考扩展素材。对于 16:9 演讲的右半幅主图，素材未必应该是 16:9：按实际容器选择正方形或竖幅，确保主体不会被 `cover` 裁掉。

## 提示词配方

写清 **用途 + 可见物体与动作 + 构图 + 材质 + 配色 + 光照/视角 + 留白 + 限制**。不要只写“高级、精美、科技感”。

### 封面场景

```text
Create an editorial illustration for the right-side hero area of a presentation
about [TOPIC]. Show [ONE CONCRETE SUBJECT AND ACTION] in a coherent miniature
environment. Matte layered paper, subtle tactile folds, soft ambient occlusion,
warm ivory background [BACKGROUND], restrained [ACCENT] accents, gentle light
from the upper left, three-quarter architectural view. Main subject on the
right with a quiet left edge for blending into the slide. Atmospheric spatial
composition, no explanatory arrows, no infographic panels, no text, no logo,
no watermark. Keep the important subject inside the intended crop.
```

占位参数必须替换成当前主题的具体内容再执行。例如雨洪主题的主体是微缩街区与雨水花园，不继续使用 Agent 机器人。

### 解释性物体组

```text
Create [COUNT] separate [MATERIAL] objects representing [EXACT CONCEPTS].
Use the same camera angle, scale, soft upper-left lighting and [PALETTE].
Place the objects on a shared baseline, separated by clear empty space so each
can be cropped independently. No text, numbers, labels or arrows. Clean
[BACKGROUND OR TRANSPARENCY REQUIREMENT], soft contact shadows.
```

必要时逐个生成主体来避免拥挤，然后在程序中合成。支持透明通道时检查实际 alpha；白底、棋盘格图案或“看起来透明”不等于透明。

### 连续状态

如果工具真正支持编辑：以上一张批准的底图作为输入，明确只修改目标区域，保持相机、背景、物体、尺寸和照明。对比输出后确认是否达标。

若要求未变化区域像素完全一致，采用确定性合成：保留底图，生成/裁出新增对象，以固定像素或百分比锚点叠加。不能仅靠“请保持不变”的提示词承诺像素一致。

## 合成规则

- 生成图的标题、数字、标签尽量留空，后续用真实字体叠加；即便模型能画字，也不把精确财务/科学数值委托给图像幻觉。
- 场景与页面背景需融合，但纯色提示不能保证模型背景像素等于指定色。检查边缘，使用透明抠图、遮罩、柔和过渡或有意设计的图框；不要用大色块把主体盖坏。
- 图片保持原始宽高比。`contain` 保证解释性主体完整，`cover` 只用于允许裁切的气氛场景；指定裁切焦点。
- 整套统一材质、光向、视角和色温；一个主题可换材质，不能同一套无理由混入写实塑料、扁平卡通、赛博霓虹。
- 同一流程箭头保持同款、同透明度和尺寸规则。参考演示的纸箭头用 65% 不透明度，这是该素材的选择，不是所有新主题的通用参数。
- 界面系列共用 HTML/CSS/原生形状模板，只替换内容与选中状态；不要让独立生成导致两页导航栏、按钮尺寸和字体不一致。

## 记录与验收

保存实际提示词、渠道/模型、参考输入的角色、请求尺寸、返回尺寸、裁切/合成步骤、最终路径与用途。对有差异的请求与实际尺寸分别记录。未经授权不发送用户隐私截图给图像服务。

逐图检查主体是否准确、手/物体有无缺陷、是否有多余文字、伪 logo、重复对象、脏边和错误透视。再在演讲页面尺寸看一次：单图好看不代表放入版式后合适。
