# PPTango · PPT拍档

**用网页前端讲故事，原生支持导出 PPTX。**

PPTango 是一个 Codex 技能。用 CSS 设计版式，用 Vue 把案例做成可交互的场景，再用 Slidev 把动画、讲稿和每一次点击编排在一起。在浏览器里试讲，定稿后直接导出带备注的 PowerPoint。

[English](README.en.md) · [制作流程](pptango/workflow.png) · [技能源码](pptango/SKILL.md) · [交互示例](pptango/references/workspace-demo.md)

## 动画驱动讲解，讲到哪，动到哪

![上方是讲稿节选。讲到重复订单时，画面高亮两条 A102，随后演示去重并揭晓合计 600 元。](docs/pptango.gif)

“先别急着加总。订单 A102 出现了两次。” 按一下方向键，两条重复记录就会同时亮起。等观众看清了，再往下讲去重和汇总。你也可以点左侧文件，直接跳到听众问的那一步。

动图取自仓库里的 [Slidev 示例](pptango/assets/workspace-demo/)，节选了八步中的五步。顶部字幕是为预览添加的讲稿摘要。现场由讲者按键或点击推进，无需麦克风。

## 自动配图与可视化 · auto-image-gen

讲模型训练时，先让观众看到一叠数据。再点一下，机器人转动齿轮。最后出现评测表，让观众看到该如何验证结果。

PPTango 会根据讲稿规划构图，调用当前环境可用的图像生成工具制作插画，再用前端控制各层的出现时机。文字、数字和关系线单独排版，改数据时可以保留插画。[查看图像工作流](pptango/references/images.md)

![纸艺插画展示数据、训练和验证三个环节，右侧分数为示意数据。](pptango/assets/reference/process.png)

*原演讲的阶段画面。图中分数为示意数据，仅用于展示构图。*

## 在 Codex 里试用

在项目目录运行以下命令。需要安装 Git 和 Node.js（含 npm）。

```sh
npx skills add CHampppppppp/PPTango --skill pptango -a codex -p
```

也可以手动把仓库里的 [`pptango/`](pptango/) 整个目录复制到项目的 `.agents/skills/` 下。新开一个 Codex 会话，输入一段具体的需求。

```text
用 $pptango 给刚学 SQL 的同学做一场 5 分钟演示，题目是“为什么销售额多了 80 元？”
先给我逐页大纲。用三张销售表贯穿全场，让大家先猜，再点击高亮重复订单，
最后对比去重前后的金额。把每次点击前要说的话写进备注，做好后给我本地预览。
```

确认大纲后，PPTango 会指导 Codex 搭建或修改 Slidev 项目。你可以在浏览器里试讲、改源码，再决定如何交付。插画生成、浏览器检查和文件导出需要运行环境提供对应工具。

## 从网页原生导出 PPTX

| 使用场景 | 交付形式 | 保留的内容 |
| --- | --- | --- |
| 现场讲解，随时回看某一步 | Slidev 网页与源码 | 连续动画、点击交互和讲者备注 |
| 换电脑放映，优先保持原貌 | 图片式 PPTX | 每一步的完整画面和备注，页内文字随图片保存 |
| 交给同事在 WPS 或 PowerPoint 修改 | 可编辑 PPTX | 用原生文字、形状、表格等还原各步画面，复杂插画等仍以图片保留 |

两种 PPTX 都用翻页重现分步讲解。一页有初始画面和七次有效点击，导出后就是八页。连续运动和网页交互留在 Slidev 里。

在支持这两种格式的 Slidev 项目里，安装好 [Playwright 导出依赖](https://sli.dev/guide/exporting)后，按用途选择一条命令。

```sh
npx slidev export slides.md --format pptx --with-clicks --wait 500 --output show.pptx
npx slidev export slides.md --format pptx-editable --with-clicks --wait 500 --output edit.pptx
```

用 Slidev 53.2.1 实测本仓库示例，两种格式都导出 8 页。图片版有 8 张不同的画面，可编辑版每页都有原生文本。直接导出时，每个阶段会带上源页的完整备注。要让每一页只显示当下的讲稿，需要再按点击标记拆分备注。

复杂的网页元素可能保留为图片。交付前检查导出日志、逐页备注和需要修改的对象。详见[可编辑导出](pptango/references/editable-export.md)和[验收清单](pptango/references/quality.md)。

## 拆开看一个例子

- [逐步讲稿](pptango/assets/workspace-demo/slides.md)把八段口述写在同一页的讲者备注中。
- [Vue 组件](pptango/assets/workspace-demo/FileWorkspace.vue)用 Slidev 的 `$clicks` 同时控制左侧选中项和右侧内容。替换[文件索引](pptango/assets/workspace-demo/workspace-files.ts)及对应正文，就能用类似方式介绍自己的代码库。
- [动画与交互](pptango/references/motion.md)解释什么时候该出现新内容、什么时候只需突出已有信息。另有[叙事](pptango/references/storytelling.md)、[版式](pptango/references/design.md)和[中文字体](pptango/references/typography.md)指南。

## 许可

代码和文档采用 [MIT 许可证](LICENSE)。五张原演讲参考截图由原权利人保留权利，详见[截图说明](pptango/assets/reference/NOTICE.md)。
