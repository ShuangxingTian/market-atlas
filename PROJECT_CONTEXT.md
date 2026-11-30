# market-atlas 项目上下文

更新时间：2026-12-01

## 1. 项目定位

- 当前工程目录：`D:\code\market-atlas`。
- 工程名称采用 `market-atlas`；网站界面尚未据此改名，当前标题仍为“A 股产业与主题图谱”。
- 项目用于整理 A 股新兴产业、题材与公司关系。目前完整实现“人工智能”和“半导体自主可控”，其他方向保留整理中或观察池状态。
- 目标不是简单罗列概念股，而是展示：研究方向 → 价值阶段 → 产业环节 → 细分赛道 → 公司 → 产品、关系、影响因素与证据。
- 项目为纯静态前端，无后端、账号体系或数据库。公司研究数据随构建打包。

## 2. 目录结构

- 根目录：React + TypeScript + Vite 源码工程，包含 `package.json`、`src/`、`data/`、`scripts/`、`public/`、`dist/` 和 `node_modules/`。
- `src/pages/Home.tsx`：AI 与半导体共用页面，按 `variant` 切换数据、层级配置和默认公司。
- `src/components/ChainExplorer.tsx`：三级产业定位图谱，支持选择、收起、展开及当前路径展示。
- `src/components/PrototypeCompanyDetail.tsx`：公司详情，包含定位、关联、催化与风险、资料与证据。
- `src/components/SiteHeader.tsx`：方向切换和全库搜索，同一家公司可分别进入 AI 或半导体页面。
- `src/config/industries.ts`：研究方向及状态配置。
- `data/companies.research.json`：AI 主公司库。
- `data/semiconductor.research.json`：半导体构建产物，由 AI 芯片主档和新增公司合并生成。
- `data/research/semiconductor-additions.research.json`：首批 12 家半导体新增公司。
- `data/research/semiconductor-next-batch.research.json`：屹唐股份、珂玛科技、中船特气三家新增档案。
- `.github/workflows/deploy.yml`：GitHub Pages 自动构建与发布工作流；不再需要独立静态文件发布仓库。

## 3. 当前内容与交互

### 人工智能

- 路由：`/#/ai`。
- 共 98 条收录，其中 97 家 A 股公司和 1 条行业参考。
- 3 个价值阶段、6 个产业环节。
- 保留 AI 关联方式、AI 收入／订单披露口径，以及国内／海外链、生态和事件传导内容。

### 半导体自主可控

- 路由：`/#/semiconductor`。
- 当前共 50 家 A 股公司，无行业参考条目。
- 2 个价值阶段：上游·产业支撑、中游·芯片实现。
- 7 个产业环节：EDA 与 IP、半导体设备、设备核心零部件、半导体材料、芯片设计、晶圆制造、封装测试。
- 19 个细分赛道均有公司覆盖。
- 公司构成：35 家复用 AI 芯片主档，首批新增 12 家，第二批新增 3 家。
- 第二批新增：屹唐股份（前道工艺设备）、珂玛科技（精密零部件）、中船特气（电子气体与前驱体）。
- 豪威集团保留搜索别名“韦尔股份”。

### 页面体验

- 图谱只设置“价值阶段／产业环节／细分赛道”三级，产品归属公司，不另设层级。
- 公司列表与公司详情采用不对称工作区，详情区域更宽。
- 图谱支持手动收起；页面下滑阅读时可自动收起，回到顶部或定位细分赛道时展开。
- 跨 AI／半导体路由使用独立 React 页面状态，避免筛选条件串用。
- 视觉沿用玉粉红、青绿、灰紫和浅色背景，不采用黑色主调；动效保持轻量。
- 公司信息以有用、可核验、不过度冗余为原则，保留经营承压、混合业务和未披露事项。

## 4. 数据维护规则

- 公司主档只维护一份；跨方向复用时转换分类和关联文案，不复制维护多份公司资料。
- 优先使用公司年报、半年报和正式公告，不以市场传闻或泛概念标签代替主营证据。
- 每家公司至少保留两条正式来源，字段包括标题、发布方、日期、URL 和原文引文。
- 明确区分公司整体收入、半导体收入、AI 收入、自研产品收入、代理收入及新品阶段。
- 未披露的数据写“未披露”或在 `unverified` 中说明，不自行估算。
- 产能不等于产量、销量或收入；客户名单不等于专项收入；地区收入不等于客户国籍或国产替代收入。
- 对成熟产品与验证、小批量产品分别描述，避免将所有业务简单标记为国产替代利好。

## 5. 常用命令

在 `D:\code\market-atlas` 下运行：

```bash
npm run dev -- --host 127.0.0.1 --port 7100 --strictPort
npm run build
npm run build:data:semiconductor
```

重新生成首批 12 家新增档案并校验原文：

```bash
python data/research/build_semiconductor_company_data.py
```

校验第二批 3 家公司的 6 份正式报告及引文：

```bash
python data/research/verify_semiconductor_next_batch.py
```

半导体标准构建顺序：

```bash
python data/research/build_semiconductor_company_data.py
node scripts/build-semiconductor-data.mjs
npm run build
```

当前 `npm run build` 已通过。Vite 会提示主 bundle 超过 500 kB，这是体积警告，不是构建失败。历史全量 lint 存在 shadcn fast-refresh、effect setState、sidebar Math.random 等既有规则问题，本次迁移未重新运行或清理 lint。

## 6. GitHub Pages 发布

- 源码与发布仓库统一为：`https://github.com/ShuangxingTian/market-atlas.git`
- 本地 Git 根目录：`D:\code\market-atlas`，分支为 `main`。
- 当前公开地址：`https://shuangxingtian.github.io/market-atlas/`
- 半导体公开页面：`https://shuangxingtian.github.io/market-atlas/#/semiconductor`
- 原 `ai-industry-chain-map` 仓库已改名为 `market-atlas`，旧静态发布目录已移除，Git 历史保留在源码根目录。
- `.github/workflows/deploy.yml` 在推送到 `main` 后自动执行 `npm ci`、`npm run build`，并将 `dist/` 发布到 GitHub Pages。

日常更新只需在源码根目录提交并推送：

```bash
git add -A
git commit -m "说明本次更新"
git push origin main
```

推送后应检查 GitHub Actions 和公开页面，确认部署成功及页面内容已经更新，不能只以 push 成功代替发布验证。

## 7. 当前仓库状态

- 原源码目录 `C:\Users\tian\Documents\kimi\tasks\2026-11-16\21-19-46-5256cc0b\app` 已整体迁移，不再作为工程位置使用。
- 源码、研究数据、正式发布配置均统一纳入 `D:\code\market-atlas` 根目录 Git 仓库。
- `node_modules/` 和 `dist/` 由 `.gitignore` 排除，不上传 GitHub。
- 后续开发、命令执行和预览都应以 `D:\code\market-atlas` 为项目根目录。
