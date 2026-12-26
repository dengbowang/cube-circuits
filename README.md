# Cube电路局 · 每天看懂一个经典电路

第一季共 100 篇技术博客，包含电路示意图、参数计算、工程设计要点和交互计算器。

[在线阅读](https://dengbowang.github.io/cube-circuits/) · [第 007 集 RC 充电电路](https://dengbowang.github.io/cube-circuits/#ep-007) · [第 036 集 Zeta 升降压](https://dengbowang.github.io/cube-circuits/#ep-036)

## 本地预览

在仓库根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，浏览器打开 http://127.0.0.1:8000/ 。正文通过 fetch 加载，需要使用 HTTP 服务。

## 内容维护

- `posts/` 存放 001 至 100 集的文章片段，公式使用 MathML 和文本。
- `fig/` 存放 SVG 示意图。
- `data.js` 保存各集标题、摘要和设计要点。
- `index.html`、`blog.css`、`app.js` 负责网站入口、排版和导航。
- `labs.js` 提供计算器和数据图功能。

GitHub Pages 发布目录为 main 分支的根目录。示例参数用于学习，实际设计请结合器件规格书和测试结果核对。
