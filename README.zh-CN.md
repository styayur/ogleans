# Ogleans

选中网页段落即可收藏，用手势回看摘录或按需翻译。关闭翻译后仍能独立使用收藏。

[English](README.md) · [CI](https://github.com/styayur/ogleans/actions) · [路线图](https://github.com/styayur/ogleans/issues/24) · [发布版本](https://github.com/styayur/ogleans/releases)

[v0.1.0 正式版](https://github.com/styayur/ogleans/releases/tag/v0.1.0) 提供的是 Translation Kernel 软件包。要体验下图中的 Ogleans 阅读面板，请使用 **v0.2.0-alpha.6** 预览版和同一版本的校验文件。

![关闭内置翻译时仍可使用的 Ogleans 浮动收藏面板](docs/assets/collection-disabled.png)

## 在 Chromium 120+ 安装 v0.2.0-alpha.6

1. 从[预览发布页](https://github.com/styayur/ogleans/releases/tag/v0.2.0-alpha.6)下载 `ogleans-chromium-v0.2.0-alpha.6.zip`，解压前核对 `SHA256SUMS.txt`。
2. 解压后打开 `chrome://extensions`。
3. 开启开发者模式，选择“加载已解压的扩展程序”。
4. 选择包含 `manifest.json` 的目录。
5. 在设置中选择翻译模式、提供商策略和手势。
6. 打开普通 HTTP(S) 文章，通过扩展弹窗、快捷键或手势激活 Ogleans。

当前 alpha 不包含 Chrome Web Store 上架。受限浏览器页面无法使用。

## 默认手势

在已激活的页面按住 **Alt + 鼠标主键**。向上拖动收藏选区，向下打开收藏，先上后右切换内置翻译。对应快捷键为 `Alt+Shift+S`、`Alt+Shift+C` 和 `Alt+Shift+T`。

可按标签搜索摘录、添加笔记，或导出 JSON、Markdown 和书签。移动扩展目录前请备份配置和收藏，Chrome 可能分配新的扩展 ID。

![Ogleans 设置页：翻译模式、提供商策略、手势和收藏设置](docs/assets/extension-settings-v0.2.0-alpha.1.png)

## 翻译模式

| 模式       | Ogleans 内置调度 | 手势 | 收藏 | 文本捕获                                 |
| ---------- | ---------------- | ---- | ---- | ---------------------------------------- |
| `built-in` | 启用             | 启用 | 启用 | 可用时保存原文和翻译来源                 |
| `external` | 关闭             | 启用 | 启用 | 作为“当前显示选择”保存，不假装恢复了原文 |
| `disabled` | 关闭             | 启用 | 启用 | 捕获页面中的当前选择                     |

Ogleans 不会读取其他扩展的存储、凭据或私有运行时消息。浏览器扩展之间没有通用的翻译控制 API，因此外部兼容性采用被动共存模式。详见[外部翻译模式](docs/external-translation.md)。

## 安全与隐私

- 只有受信任的扩展环境能读取提供商密钥和自定义请求头。你可以在设置页编辑它们，服务工作线程负责向提供商发出请求。
- 内容脚本永远接收不到密钥。
- 只有用户明确触发翻译时，页面段落才会发送到提供商。
- 提供商请求拒绝重定向，不携带浏览器凭据。
- 翻译结果只以文本渲染，不作为 HTML 执行。
- 收藏保存在[扩展本地的 IndexedDB](docs/STORAGE.md) 中。升级前请在设置页备份。导出的文件含有明文摘录和笔记，请妥善保管。
- 导出内容不包含提供商密钥或自定义秘密请求头。
- 浏览器书签权限为可选权限，仅在用户启用或执行相关操作时请求。
- 不申请持久全站访问权限；提供商来源保持为可选权限。
- 不包含遥测、云同步或远程代码。

详见[SECURITY.md](SECURITY.md)和[许可证边界](docs/licensing.md)。

## 兼容性与限制

- 已验证：Chromium 120+。
- Firefox 打包未验证，不做支持承诺。
- 无法通用控制其他翻译扩展；Ogleans 提供被动共存，不读取私有接口。
- 当前页面适配器不处理跨域 iframe 和 shadow root。
- 页面任意变化后，文本锚点无法保证精确恢复。
- 翻译质量、可用性和费用由提供商决定。
- 图片、PDF、EPUB、OCR、音视频、AI 聊天、账号、词汇学习和云同步不在范围内。

## 开发与验证

```sh
pnpm install
pnpm exec playwright install chromium
pnpm check
pnpm format:check
pnpm benchmark
```

`pnpm check` 包括 lint、严格类型检查、单元/DOM/生命周期测试、生产构建、SDK/示例验证和真实 Chromium 扩展 E2E 测试。

## 文档

- [架构](ARCHITECTURE.md)
- [完整快捷键与手势 API](docs/gesture-api.md#default-mappings)
- [提供商调度](docs/provider-scheduling.md)
- [外部翻译模式](docs/external-translation.md)
- [收藏结构](docs/collection-schema.md)
- [注解与锚点](docs/annotation-anchors.md)
- [浏览器书签集成](docs/bookmark-integration.md)
- [迁移指南](docs/migration-v0.2.md)
- [浏览器 E2E 报告](docs/e2e-report.md)
- [性能](docs/performance.md)
- [验证记录](docs/verification.md)

## 许可证

可复用包、SDK、示例、文档和测试/构建支持采用 **MPL-2.0**。`apps/browser-extension/` 下的浏览器应用及分发包采用 **GPL-3.0-or-later**。第三方依赖保留其原始许可证。详见 [NOTICE](NOTICE)、[THIRD_PARTY.md](THIRD_PARTY.md) 和[许可证边界](docs/licensing.md)。

[指定应用文件的 AGPL 许可选项](APPLICATION-LICENSE.md)
