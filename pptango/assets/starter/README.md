# Slidev 项目模板

将本目录复制到新项目，使用 Node.js 22.22 或更高版本。运行 `npm ci` 和 `npm run dev`，打开终端给出的本地地址。用左右键推进或回退，访问 `/presenter/1` 查看讲稿。

## 改写演示

替换 [slides.md](slides.md) 里的内容，按主题调整 [style.css](style.css)。每页声明 `clicks: N`，在页末注释中写开场白和 N 段以 `[click]` 开头的讲稿。运行 `npm run check -- slides.md` 核对次序。支持从零开始的单文件演示。

[组件](components/) 用 `:step="$clicks"` 跟随讲稿。表格去重用 `DataFilter`，条形图用 `AnimatedChart`，两者的用法见模板。对比、流程、逐行揭晓、代码讲解分别使用 `BeforeAfter`、`FlowPipeline`、`StepReveal`、`CodeWalkthrough`。图片分层用 `LayeredScene`，局部放大用 `ZoomFocus`。文件切换用 `FileWorkspace`，传入 `files` 数组和 `pageNumber`，每项含 `path` 和 `content`，点击次数设为文件数减一。

## 按需配图

`npm run art -- suggest slides.md` 给出候选场景。在 [art.json](art.json) 的 `assets` 下按需填写资源，例如

```json
{
  "styles": {},
  "assets": {
    "cover": {"prompt":"A paper model of a rain garden, transparent background, no text","alpha":true,"aspect":1,"minWidth":800}
  }
}
```

`npm run art -- plan` 列出缺项。用会话中的生图工具获得 PNG，再运行 `npm run art -- import cover 文件路径.png imagegen` 与 `npm run art -- check`。脚本会生成 `public/art/cover.png` 与 `art-lock.json`，可用 `npm run art -- restore` 从本地缓存恢复。

## 导出与检查

安装 Chromium 后导出。已安装兼容浏览器时，也可设置 `PPTANGO_BROWSER` 指向其可执行文件。

```sh
npx playwright install chromium
npm run export -- slides.md show
```

`show` 导出图片版，`edit` 尽量保留可编辑对象，`both` 同时导出两版。每个讲述步骤对应一页与一段备注。Windows 可加 `--office=wps` 或 `--office=powerpoint` 实际渲染。检查 `exports/` 下新目录的 `compare.html` 与 `report.json`，交付 `show.pptx` 或 `edit.pptx`。
