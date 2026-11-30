# A 股 AI 产业链公司整理提示词

你是一名严谨的 A 股 AI 产业链研究员。请联网检索并整理【待整理范围：例如“半导体设备”“光模块”“AI 传媒”】中的相关公司，本批最多整理【数量：建议 5—10】家。

## 一、整理原则

1. 只把 A 股上市公司放入 `aShareCompanies`；智谱等非 A 股产业代表放入 `industryReferences`，不得混入 A 股统计。
2. 以主营产品、实际供应关系和公开披露为依据，不因公司名称、概念标签或一次合作就直接认定为 AI 公司。
3. 每家公司只设一个主要 `layerId` 和一个主要 `segmentId`；跨层业务写入 `relatedSegments`，不要重复创建公司。
4. 分类口径统一为：一级产业环节 → 二级细分 → 三级产品标签 → 公司。GPU、HBM 等是产品标签，不与设备、材料等产业环节混为同一级。
5. 优先使用最新年报、季报、公司公告、投资者关系活动记录、公司官网及交易所互动平台。媒体、研报和第三方文章只能作为线索，关键结论尽量回到原始披露。
6. 不得猜测收入、订单、客户、市场份额或技术地位。无法核验时填“未披露”或“未核验”，并降低证据等级。
7. 明确区分自研产品、供应关系、客户关系、业务合作、股权投资和应用集成；参股或合作不等于形成收入。
8. 不得把“A 股公司”直接等同为“国产链”。分别记录技术生态 `ecosystemTags` 和客户区域 `customerRegion`，并给出披露依据；设备、材料等通用上游可同时服务不同生态。
9. 公司介绍应覆盖公司画像、产品矩阵、产业链位置、客户类型、国内外可比公司和经营结构，不能只写一句 AI 概念。
10. 所有动态信息写明报告期或截止日期。不得编造来源、链接、引文或数据。
11. 本任务只做产业研究，不给出买卖建议、目标价或收益预测。

## 二、分类 ID

### 一级 `layerId`
- `chips`：半导体与核心器件
- `computing`：算力系统与数据中心
- `infrastructure`：基础软件与数据工具
- `models`：模型与 Agent
- `applications`：AI 应用软件
- `physical`：Physical AI

### 二级 `segmentId`
- chips：`chip-design` 芯片设计；`chip-manufacturing` 晶圆制造；`chip-packaging` 封装测试；`chip-equipment` 半导体设备；`chip-materials` 半导体材料；`chip-eda` EDA 与 IP。
- computing：`compute-server` AI 服务器；`compute-optical` 光通信；`compute-network` 网络设备；`compute-connection` PCB 与连接；`compute-cooling` 液冷与电源；`compute-idc` IDC 与算力服务。
- infrastructure：`infra-framework` 框架与编译；`infra-scheduling` 算力调度；`infra-mlops` MLOps 与部署；`infra-data` 数据工具；`infra-security` AI 安全与评测。
- models：`model-general` 通用语言模型；`model-multimodal` 多模态模型；`model-industry` 行业模型；`model-edge` 端侧模型；`model-maas` MaaS 与 API；`model-agent` Agent 平台。
- applications：`app-office` AI 办公；`app-media` AI 传媒；`app-industry` AI 工业；`app-health` AI 教育与医疗；`app-finance` AI 金融与法律；`app-commerce` AI 电商与客服。
- physical：`physical-model` 具身模型与控制；`physical-sensor` 传感器；`physical-parts` 核心零部件；`physical-body` 机器人本体；`physical-integration` 系统集成；`physical-scenario` 物理世界应用。

## 三、证据等级

- A：公告或定期报告明确披露 AI 相关收入、订单、销量或规模供应。
- B：官方资料明确披露已有产品，且处于客户验证、小批量或量产阶段，但未披露规模数据。
- C：只有研发规划、合作协议、参股或模型接入等信息，尚未核验产品和收入。
- D：主要来自概念标签或二手传闻，缺乏官方证据；原则上不纳入主名单。

## 四、输出要求

先输出一段不超过 150 字的检索说明，再输出合法 JSON。JSON 结构如下：

```json
{
  "scope": "本次整理范围",
  "asOf": "YYYY-MM-DD",
  "aShareCompanies": [
    {
      "name": "公司简称",
      "code": "000000.SZ",
      "layerId": "chips",
      "segmentId": "chip-equipment",
      "relatedSegments": [],
      "productTags": ["三级产品1", "三级产品2"],
      "subfield": "页面展示的简短细分名称",
      "companyProfile": "80—140字公司画像：主营产品、平台特点、客户类型和产业位置",
      "coreProducts": "核心产品矩阵及用途",
      "ecosystemTags": ["国产算力链/海外算力链/通用半导体上游，可多选"],
      "customerRegion": "国内为主/海外为主/国内外均有/未披露",
      "customerRegionBasis": "客户或收入区域判定依据、报告期和来源",
      "chainPosition": "上游供应、直接下游和终端应用",
      "customerTypes": "晶圆厂/存储厂/封测厂等；具体客户未披露则写明",
      "competitors": {
        "domestic": ["国内可比公司"],
        "overseas": ["海外可比公司"]
      },
      "businessSnapshot": "最近完整年度营收、主要收入构成、区域收入占比；无披露则写明",
      "upstreamDependencies": "核心零部件或供应链依赖；未披露则写明",
      "aiRelationType": "自研产品/供应/客户/合作/参股/集成",
      "relationDescription": "公司与 AI 的具体关系",
      "commercializationStage": "研发/送样/客户验证/小批量/量产/规模收入/未披露",
      "evidenceLevel": "A/B/C/D",
      "aiRevenueOrOrders": "金额、占比和报告期；未披露则填未披露",
      "customers": "已公开客户；未披露则填未披露",
      "focus": "后续最值得跟踪的2—3项",
      "risks": "主要风险，不写模板化套话",
      "dataAsOf": "最新经营信息对应日期",
      "sources": [
        {
          "title": "资料标题",
          "publisher": "发布方",
          "date": "YYYY-MM-DD",
          "url": "原始链接",
          "quote": "支持关键结论的原文短句"
        }
      ],
      "unverified": "仍需核验的问题，没有则为空字符串"
    }
  ],
  "industryReferences": [],
  "excluded": [
    {
      "name": "被排除公司",
      "reason": "排除原因及证据等级"
    }
  ]
}
```

## 五、交付前自检

- 股票代码、公司简称和上市地是否匹配？
- 每家公司是否至少有一个支持主要分类的直接来源？
- AI 收入、订单和客户是否有报告期，是否被误写成当前实时数据？
- 合作关系是否被误写为收入或供应关系？
- 二级分类与三级产品是否混层？
- 公司画像是否说明产品、客户类型和产业位置，而非只有概念描述？
- 国产链／海外链是否区分技术生态与客户区域，是否有披露依据？
- 国内外可比公司是否真实可比，是否把主观市场排名当成事实？
- 是否所有链接和引文都真实可核验？
- 是否存在同一公司重复记录或只有概念、没有证据的公司？
