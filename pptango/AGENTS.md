# PPTango 维护约定

## 目标
维护可跨主题复用的演讲制作 skill，结合 Harbor 工程分享与 motorppt / whichBike 开题答辩，提炼叙事、字体、编辑式布局、内容密度、语义动画与生成素材工作流；不绑定原演讲的内容、署名或品牌。参考以当前开发服务器加载的源码为准，旧截图与导出仅作注明版本的历史证据。

## 目录
- `assets/starter/` 是可复制的 Slidev 项目，包含组件、案例、生成素材、脚本和测试。不要收录 node_modules、构建目录、私有素材、测试输出或图像服务凭据。修改后在临时副本安装依赖并实测。
- `SKILL.md`：调用入口及核心流程。
- `LICENSE` 采用 MIT 许可。原演讲参考截图的使用范围见 `assets/reference/NOTICE.md`。
- `agents/openai.yaml`：显示名称与默认调用提示。
- `workflow.svg`、`workflow.png`：根目录使用说明流程图；SVG 是可维护的矢量源，PNG 用于直接预览，蓝色节点表示用户参与。流程变更时同步更新两者。
- `references/`：按设计任务拆分的方法、示例及来源说明；`storytelling.md` 专门保存叙事、口述与技术/研究内容边界。
- `references/editable-export.md`：自由度优先的原生可编辑 PPTX 导出与验证方法；不保存某个项目专用的导出脚本。
- `assets/reference/`：原演示的少量视觉参考图，仅供观察风格，不作为新主题正文。
- `assets/pptango.css`：可迁移的布局与动态基础样式；字体文件由具体项目按主题选取。
- `assets/workspace-demo/`：可迁移的 Slidev 文件工作区组件、示例文件索引和单页接入示例；配套方法见 `references/workspace-demo.md`。不依赖原演讲项目。

## 维护与验证
先更新本文件再增加新的目录用途。保持全部资源为 skill 内相对路径，不依赖原项目继续存在。不收录凭据、私有订单、完整项目缓存或字体安装程序。不修改原演讲；不自动同步远端。删除文件、修改密钥或系统配置、安装全局依赖、推送或发布须遵守用户授权边界。

改完运行 skill-creator 的 `quick_validate.py`，检查 Markdown 本地链接、资源可读性与 CSS 语法。若增加可执行脚本，必须实际运行；修改生成演讲工作流时按 `references/quality.md` 核对跨主题适用性，不把静态审阅描述成整套演讲实测。
