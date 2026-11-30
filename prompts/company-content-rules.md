# 公司研究内容与篇幅规则

## 纳入原则

- 主名单只放 A 股上市公司；非 A 股产业代表放 `industryReferences`。
- 必须有正式披露的产品、量产、客户验证或供应关系。只有概念、参股或单次合作的排除。
- 每家公司只设一个主要 `layerId` 和 `segmentId`，跨环节写 `relatedSegments`，不得重复记录。
- 优先使用 2025 年报、2026 年公告、投资者关系记录、公司官网和交易所资料。动态信息写报告期。
- 不得猜测收入、客户、订单、份额、排名或技术地位。媒体与研报只作线索，关键结论回到原始资料。
- 技术生态与客户区域分开判断。`ecosystemTags` 可选“国产算力链”“海外算力链”“通用半导体上游”“通用算力基础设施”，可多选；证据不足时用通用上游／通用基础设施，不强行贴国产或海外标签。

## 详略规则

- `companyProfile`：80—110 字。主营业务、核心产品、客户类型、产业位置，不重复 AI 关联。
- `coreProducts`：60—100 字。列核心产品矩阵及用途，不写公司历史。
- `chainPosition`：50—90 字。只写直接上游、直接下游、终端，不重复客户区域。
- `customerTypes`：30—70 字。写客户类型；具体名称未披露可一句说明。
- `customerRegionBasis`：50—100 字。优先用最近完整年度区域收入；没有则写客户披露边界。
- `businessSnapshot`：70—120 字。最近完整年度营收＋最相关 1—2 项业务构成；区域占比与区域依据重复时省略。
- `relationDescription`：80—130 字。产品如何进入 AI 环节、商业化阶段、公开披露边界。通用产品不得直接等同 AI 收入。
- `focus`：只写 2 项，合计 60—90 字。
- `risks`：只写 2 项公司特有风险，合计 60—90 字，不写“行业竞争加剧”等模板套话。
- `upstreamDependencies`：只有公开披露且有助于判断供应链时填写；否则空字符串。
- `unverified`：只写会改变投资研究判断的关键缺口；否则空字符串。
- `competitors`：国内、海外各 2—4 家，须真实可比；无可靠对象则空数组。
- `sources`：2—3 条，至少包括经营／分类依据和 AI 关联依据；不堆重复公告，链接与引文必须真实。

## JSON 字段

每家公司使用以下字段：

```json
{
  "name": "公司简称",
  "code": "000000.SZ",
  "layerId": "chips",
  "segmentId": "chip-design",
  "relatedSegments": [],
  "productTags": ["三级产品1", "三级产品2", "三级产品3"],
  "subfield": "简短细分名称",
  "companyProfile": "公司画像",
  "coreProducts": "核心产品",
  "ecosystemTags": ["通用算力基础设施"],
  "customerRegion": "国内为主/海外为主/国内外均有/未披露",
  "customerRegionBasis": "判定依据、报告期与来源",
  "chainPosition": "直接上游、直接下游与终端",
  "customerTypes": "客户类型与披露边界",
  "competitors": {"domestic": [], "overseas": []},
  "businessSnapshot": "最近完整年度经营概况",
  "upstreamDependencies": "有用则填写，否则空字符串",
  "aiRelationType": "自研产品/供应/客户/合作/参股/集成",
  "relationDescription": "AI 关联与披露边界",
  "commercializationStage": "研发/送样/客户验证/小批量/量产/规模收入/未披露",
  "evidenceLevel": "A/B/C/D",
  "aiRevenueOrOrders": "金额、占比和报告期；未披露则填未披露",
  "customers": "已公开客户；未披露则填未披露",
  "focus": "2 项关注重点",
  "risks": "2 项主要风险",
  "dataAsOf": "YYYY-MM-DD",
  "sources": [{"title": "资料标题", "publisher": "发布方", "date": "YYYY-MM-DD", "url": "原始链接", "quote": "支持结论的原文短句"}],
  "unverified": "关键缺口或空字符串"
}
```

顶层结构为 `{ "scope": "...", "asOf": "2026-11-16", "aShareCompanies": [], "industryReferences": [], "excluded": [] }`。

交付前必须解析 JSON，检查字段类型、股票代码、重复公司、标签、来源链接和篇幅。只写指定输出文件，不修改其他文件。
