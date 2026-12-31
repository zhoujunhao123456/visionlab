# VisionLab · 机器视觉原理课

面向机器视觉课程的交互式静态学习网站：12 讲课程正文、课件题解、1,024 页课件原图、公式与示意图、互动实验、练习自测、术语发音和速查手册。纯静态网页，不需要服务器或数据库。

## 在线访问

<https://zhoujunhao123456.github.io/visionlab/>

适合平板和手机浏览；阅读位置、收藏和答题记录保存在当前浏览器中。

## 本地打开

本地版新增了课件题解。打开 `课件题解.html` 可按讲次定位，或在正文中直接阅读。点击题解上的页码可核对题图。第 2、3、4 讲的程序保存在 `examples/` 中。新增内容以本地版本为准。

直接双击 `index.html`，或在当前目录启动任意静态文件服务器，例如：

```powershell
python -m http.server 8080
# 浏览器打开 http://localhost:8080/
```

## 发布方式

- 仓库默认分支 `main` 的根目录就是网站根目录。
- GitHub Pages 从 `main` 分支根目录发布：<https://github.com/zhoujunhao123456/visionlab/settings/pages>。
- 仓库为公开仓库，GitHub Pages 站点使用 HTTPS 发布。
- 修改网站后执行 `git add -A`、`git commit -m "更新说明"`、`git push`，GitHub Pages 会自动重新发布。

## 目录

- `index.html`、`app.js`、`reader.js`、`answer-reader.js`、`*.css`：页面与交互。
- `chapters.js`、`data.js`、`first.js`、`slides.js`、`diagrams.js`、`primer.js`、`labs.js`：正文、课件、图示与实验数据。
- `solutions.js`：课件题解数据；`课件题解.html` 为题解入口。
- `slides/`：12 份课件导出的 1,024 张页面图片。
- `art/`、`audio/`、`vendor/`：插图、术语发音和本地化的 KaTeX / Lucide 资源。
- `examples/`：第 2、3、4 讲编程题的 C++ / Python 源码。
- `使用说明.txt`、`素材说明.txt`：内容与素材来源说明。

## 说明

课件原页来自课程资料，仅供学习参考。部分宽表格、课件原图和公式可横向滚动或放大查看。
