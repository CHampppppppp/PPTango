# PPTango 维护约定

- 用 `SKILL.md` 说明制作流程，`agents/openai.yaml` 提供调用信息，`references/` 按需加载。
- `assets/starter/` 是可独立复制的 Slidev 项目。`assets/pptango.css` 提供独立布局样式。完整作品、生成素材、构建产物和安装缓存留在演示项目中。
- 保留 MIT 署名。使用相对路径，禁止提交凭据、用户材料及本机绝对路径。
- 修改后运行 skill-creator 的 `quick_validate.py`，检查本地链接、CSS 和资源。模板改动在临时副本执行 `npm ci`、`npm test` 并实测受影响的预览和导出流程。
