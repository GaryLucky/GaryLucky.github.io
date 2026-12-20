# Gary · 技术笔记

## 发文章

把 UTF-8 Markdown 上传到 `posts/` 并提交到 main。两种放法任选一种。

- 单文件用 `posts/深度学习入门.md`。配图可以放在 `posts/assets/网络.png`，正文写 `![网络](assets/网络.png)`。
- 每篇独立存放时用 `posts/深度学习入门/index.md`，配图放在 `posts/深度学习入门/assets/网络.png`，正文写法相同。建议有图文章使用这种放法。

两种方式都会生成 `/posts/深度学习入门/`，不能同时使用。文件名决定网址，修改标题时保留文件名即可保持链接有效。路径带空格时写成 `![示意图](<assets/网络 示意.png>)`。

可直接上传普通 Markdown。标题依次取 YAML 标题、首个一级标题、文件名。发布日期默认取 Git 首次提交日（上海时间），未提交文件在本地取文件创建日。没有分类时归入「未分类」。作者和许可默认沿用 Gary 和 CC BY-NC 4.0。

如需自定义属性，在文件开头添加以下可选信息。历史文章保留了原更新日，后续编辑时请同步修改 updated 或删去该行以使用最后提交日期。

```markdown
---
title: 深度学习入门
date: 2026-12-20
categories: [人工智能]
tags: [Python, 深度学习]
description: 关于神经网络的基础学习笔记
---

## 神经网络

![网络](assets/网络.png)

$$
L = \frac{1}{n}\sum_{i=1}^{n}(y_i-\hat{y}_i)^2
$$
```

修改或删除文章后提交即可更新索引。笔记页默认先渲染并预加载 6 篇（支持每页 3、6、9 篇切换及指定页码跳转，跳页时优先加载目标页分片索引），其余分片索引在后台继续加载，搜索范围包括标题、描述、分类、标签和文档正文。支持 Markdown 表格、带语言名的围栏代码、行内和块级公式。原生 HTML 作为文本显示。请只上传可公开的文章和附件。

## 摘要和自动归档

首页只加载索引。摘要优先取 description，未填写时从普通段落提取，最多显示 90 个字符。只有代码、公式或图片的文章建议填写 description。打开文章时浏览器才加载正文和渲染脚本，系统开启减少动态效果时会关闭阅读动画。

每次构建按发布日期自动生成 `/archives/`、`/archives/YYYY/` 和 `/archives/YYYY/MM/`。每级统计当前范围的文章数、去重分类数（含未分类）和标签数。多分类文章只计为一篇。

## 本地预览

安装 Node.js 24 和 Python 3。在项目目录首次运行 `npm ci`，然后执行 `npm run preview`，浏览器访问 http://127.0.0.1:4173/ 。页面通过 HTTP 加载索引和正文，不能直接双击源文件预览。编辑后在另一终端运行 `npm run build` 并刷新。运行 `npm test` 检查索引和元数据规则。

## 发布与检查

[个人主页](https://garylucky.github.io/) · [全部笔记](https://garylucky.github.io/notes/) · [归档](https://garylucky.github.io/archives/) · [发布记录](https://github.com/GaryLucky/GaryLucky.github.io/actions/workflows/deploy.yml)

将文章和附件提交到 main 并推送，GitHub Actions 会运行 Publish Markdown blog。发布完成后，打开对应文章网址检查正文和配图。GitHub Pages 的 Source 保持为 GitHub Actions。

工作流获取完整历史、安装锁定依赖、测试并构建 dist，成功后仅发布 dist。索引、入口、浏览器插件和字体均由构建生成，无需提交 dist 或 node_modules。构建失败时检查 Actions 日志中的文件名与错误，修正后重新提交。旧站独立标签页和 Atom 订阅未生成。

## 阅读布局与插画

桌面端目录固定在左侧，目录过长时可单独滚动。宽度不超过 760px 时，通过右下角「目录」按钮打开侧栏，点章节跳转，点遮罩或按 Esc 关闭。系统偏好减少动态效果时关闭正文动画。

首页可切换「彗星」和「云海」风景，选择保存在浏览器本地。笔记与项目区共用云海背景。归档页横幅沿用彗星场景。阅读页左栏直接显示目录，代码块右上角可复制完整代码。浏览器不允许写入剪贴板时，页面会选中代码供手动复制。图片来自电影官网公开的背景素材，未核实公开转载授权。

- [《你的名字。》官网](https://www.kiminona.com/) 的[制作页面背景](https://www.kiminona.com/images/production/hero.jpg) 保存为 `css/comet.jpg`。
- [《天气之子》官网](https://www.tenkinoko.com/) 的[首页背景](https://www.tenkinoko.com/assets/images/top/v.jpg) 保存为 `css/clouds.jpg`。

## 个人主页和 GitHub 置顶项目

首页展示个人介绍、最近三篇笔记和项目经历。完整笔记及标签、分类、搜索见 `/notes/`。QQ 和邮箱在首页公开显示，发布前可在 index.html 中调整。

在 [GaryLucky 的 GitHub 主页](https://github.com/GaryLucky) 调整公开置顶仓库，项目区会按相同顺序展示名称、描述、主要语言和链接。未填写描述时显示仓库路径。没有置顶时显示空状态。只同步公开仓库，不同步 Gist 或私有项目。

首页使用旁路缓存。浏览器先读 `localStorage` 中的 `gary:pins:v1`，5 分钟内直接复用。未命中或已过期时，由 `js/projects.js` 通过 [Jina Reader](https://github.com/jina-ai/reader) 读取公开的置顶区，允许上游缓存 60 秒。访客的浏览器会连接 r.jina.ai，请求不带登录凭证和来源页面网址。页面可见时到期自动检查，后台标签页恢复可见后再检查。点击「刷新置顶」会跳过本地缓存，并要求服务重新读取。只有成功解析的数据才会写回当前浏览器，不会修改仓库或其他访客的缓存。

首次打开时，页面会先尝试显示站内快照。遇到网络故障、限流或解析失败时，保留上次成功的结果或使用站内快照，一分钟后重试。浏览器禁用存储时仍会在当前页面内复用结果。

构建时 Node.js 用 Cheerio 解析 GitHub 主页，将快照写入 dist/projects.json。首次部署后，每次 main 更新都会构建，另在每小时第 17 分钟尝试同步。定时检查发现快照未变时跳过发布。需要更新站内快照时可以在 GitHub Actions 手动运行 Publish Markdown blog。本地预览运行 npm run build 再刷新即可。

GitHub 页面结构变化或网络故障可能让同步失败。定时任务此时会报错并保留原站，普通构建会尝试沿用上次快照。迁移至其他账号时需同步更改 js/projects.js 中的主页地址和缓存键、scripts/pins.js、页面链接和工作流的快照地址。公开仓库连续 60 天无活动时 GitHub 可能停用定时任务，可在 Actions 重新启用。详见 [GitHub 定时事件说明](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)。
