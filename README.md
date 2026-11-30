# market-atlas

A 股新兴产业、题材与公司关系研究图谱。项目以「研究方向 → 价值阶段 → 产业环节 → 细分赛道 → 公司 → 产品与证据」组织信息，目前已完整实现人工智能和半导体自主可控两个方向。

## 在线访问

- 主页：https://shuangxingtian.github.io/market-atlas/
- 人工智能：https://shuangxingtian.github.io/market-atlas/#/ai
- 半导体自主可控：https://shuangxingtian.github.io/market-atlas/#/semiconductor
- 源码仓库：https://github.com/ShuangxingTian/market-atlas

## 本地开发

环境要求：Node.js 20.19+ 或 22.12+。

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 7100 --strictPort
```

打开 `http://127.0.0.1:7100/`。

## 构建与预览

```bash
npm run build
npm run preview
```

生产文件输出到 `dist/`。项目使用 HashRouter 和相对资源路径，可直接部署到 GitHub Pages 的仓库子路径。

## 数据维护

```bash
npm run build:data
npm run build:data:semiconductor
npm run check:sources
```

公司研究主档位于 `data/`，构建脚本位于 `scripts/`。公司信息优先采用年报、半年报和正式公告，保留来源、日期与原文引文；未披露的信息不作估算。

## GitHub Pages 发布

仓库使用 `.github/workflows/deploy.yml` 自动发布。推送到 `main` 分支后，GitHub Actions 会安装依赖、执行 `npm run build`，并将 `dist/` 部署到 GitHub Pages，不再维护单独的静态文件发布仓库。
