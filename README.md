# iLern · Stone 的个人博客

[阅读博客](https://ilern.github.io/) · [归档](https://ilern.github.io/archives/) · [发布记录](https://github.com/iLern/iLern.github.io/actions/workflows/pages.yml) · [订阅](https://ilern.github.io/atom.xml)

这个仓库保存 Hexo 的 Markdown 原稿、图片、主题和构建配置。推送到 `main` 后，GitHub Actions 会构建、检查并发布到 GitHub Pages。构建产物只随 Pages 部署，仓库不追踪 `public/`。

## 写一篇文章

可以直接在 GitHub 的 [source/_posts](https://github.com/iLern/iLern.github.io/tree/main/source/_posts) 里点 **Add file → Create new file**，也可以在本地写好再推送。文件名例如 `my-first-chord.md`，文件名会出现在网址中。

```markdown
---
title: 我弹的第一个和弦
date: 2026-01-01 20:00:00
section: 音乐
tags: [吉他, 乐理]
description: 记一次练琴。
---

在这里写正文。
```

- 把时间换成实际发布时间，按北京时间计算。未来时间的文章等下次构建时才会发布。文件名和日期会影响链接，改标题时可保留文件名。
- `section`、`tags` 和 `description` 可以省略。需要数学公式时加 `math: true`。图片可以放在 `source/assets/media/`，用 `![描述](/assets/media/photo.webp)` 引用。
- 提交到 `main` 或合并 PR 即发布。PR 只构建和检查。构建失败时先看发布记录，线上会保留上次成功的版本。无需运行 `hexo deploy`。
- 仓库公开。只提交愿意公开的内容，未发布的文稿也不要提交。不要再使用旧目录的 Git 部署命令。

## 本地预览（可选）

使用 Node.js 24，在仓库目录运行以下命令。

```sh
npm ci --ignore-scripts
npm run dev
```

打开 http://localhost:4000/ 。也可以运行 `npm run new -- "标题"` 新建文章，或执行 `npm run clean && npm run build && npm run check` 复现发布前的检查。

## 目录和历史

- `source/_posts/` 放日常文章。`archive/` 下是从 [OI-Blog 的历史网页](https://github.com/iLern/OI-Blog/tree/aa33d4958db575acf59b4eca52b4023624ff354b) 还原的旧文，保留原始路径和日期。已失效的外链图片以「原图暂缺」标出。找到原稿后可替换对应文件，保留 `permalink`。
- `source/about/index.md` 是个人介绍。`source/_data/` 保存早期文章的摘要和图片映射，便于原样保留已有文稿。
- `themes/tide/` 是自用主题。公式使用随站点提供的 [MathJax 3.2.2](https://github.com/mathjax/MathJax/tree/3.2.2)，许可证见其资源目录。试听使用浏览器本地合成音频。
- `scripts/site.js` 生成首页、归档、标签、全文索引、订阅和站点地图。站内导航使用根相对路径。若将来更换域名，在 GitHub Pages 绑定域名并同步调整 `_config.yml` 的 `url`，供订阅和规范链接使用。
- 旧版 HTML 仍保存在 [迁移前的 Git 历史](https://github.com/iLern/iLern.github.io/tree/8a94ea92b788e4c23d8fe5fbf9cbf114a772af34) 中。
