import { useEffect, useState } from 'react'
import { ArrowRight, Building2, ExternalLink, MapPin } from 'lucide-react'
import { Link } from 'react-router'

type CompanySource = {
  title: string
  publisher: string
  date: string
  url: string
  quote: string
}

export type PrototypeDetailCompany = {
  id: string
  name: string
  code?: string
  layer: string
  subfield: string
  product: string
  relation: string
  stage: string
  focus: string
  risk: string
  tags: string[]
  evidenceLevel?: 'A' | 'B' | 'C' | 'D'
  dataAsOf?: string
  sources?: CompanySource[]
  profile?: string
  ecosystemTags?: string[]
  customerRegion?: string
  customerRegionBasis?: string
  chainPosition?: string
  customerTypes?: string
  businessSnapshot?: string
  upstreamDependencies?: string
  aiRelationType?: string
  aiRevenueOrOrders?: string
  unverified?: string
}

export type CompanyPeer = {
  name: string
  selectable: boolean
}

type PrototypeCompanyDetailProps = {
  company: PrototypeDetailCompany
  variant?: 'ai' | 'semiconductor'
  layerName: string
  layerGroup: string
  groupNote: string
  segmentName: string
  peers: CompanyPeer[]
  onLocate: () => void
  onSelectCompanyByName: (name: string) => void
}

type TransmissionPath = {
  tone: 'support' | 'pressure'
  label: string
  steps: string[]
}

type CustomCompanyConfig = {
  otherDirection: string
  otherDirectionPath: string
  otherDirectionTo: string
  relationType: string
  relationSummary: string
  relationPath: [string, string]
  relationEvidence: string
  relationScope: string
  paths: TransmissionPath[]
}

const customCompanyConfigs: Record<string, CustomCompanyConfig> = {
  'research-300308-sz': {
    otherDirection: '6G 与未来通信',
    otherDirectionPath: '光通信与高速互联 · 早期跟踪',
    otherDirectionTo: '/6g',
    relationType: '直接关联 · 自研产品',
    relationSummary: '以高速光模块直接服务 AI 数据中心互联。',
    relationPath: ['800G / 1.6T 高速光模块', 'AI 数据中心高速互联'],
    relationEvidence: '已形成批量交付和规模收入；全球头部云与 AI 客户、国内头部云客户均有高速产品交付披露。',
    relationScope: '“海外链”与“国产链”依据客户交付披露划分；地区收入不全部等同于 AI 收入。',
    paths: [
      {
        tone: 'pressure',
        label: '潜在压力',
        steps: ['海外先进算力出口约束', '部分区域 AI 集群建设与交付合规的不确定性上升', '高速光模块需求和交付节奏可能波动'],
      },
      {
        tone: 'support',
        label: '潜在支撑',
        steps: ['国内算力建设与替代需求增强', '国内云厂商继续投入高速互联', '国内高速光模块交付机会增加'],
      },
    ],
  },
  'research-002371-sz': {
    otherDirection: '半导体自主可控',
    otherDirectionPath: '半导体设备与核心零部件 · 待整理',
    otherDirectionTo: '/semiconductor',
    relationType: '直接关联 · 上游设备供应',
    relationSummary: '以半导体制造设备服务 AI 芯片上游生产。',
    relationPath: ['刻蚀 / 沉积 / 清洗等设备', '3D NAND、HBM 与逻辑芯片制造'],
    relationEvidence: '多款设备适配 3D NAND 与 HBM 制造需求，并进入多家头部存储厂商批量采购清单。',
    relationScope: 'AI 需求对订单和收入的贡献未单独量化，不能把半导体设备收入全部视为 AI 收入。',
    paths: [
      {
        tone: 'support',
        label: '潜在支撑',
        steps: ['海外半导体设备获取受限', '国内晶圆厂提高国产设备验证与采购意愿', '平台型设备厂商获得替代机会'],
      },
      {
        tone: 'pressure',
        label: '潜在压力',
        steps: ['关键零部件或客户扩产受限', '验证、交付和验收周期可能拉长', '订单向收入确认的节奏承压'],
      },
    ],
  },
}

const layerAiTargets: Record<string, string> = {
  chips: 'AI 芯片与智能计算',
  computing: 'AI 数据中心与算力服务',
  infrastructure: '模型开发、部署与数据治理',
  models: '模型训练、推理与 Agent 应用',
  applications: '行业场景与智能应用',
  physical: '机器人与物理世界智能',
}

const layerDemand: Record<string, string> = {
  infrastructure: '模型训练、部署与数据治理需求扩展',
  models: '模型能力迭代与行业应用需求扩展',
  applications: '下游行业智能化应用需求扩展',
  physical: '机器人与智能制造应用需求扩展',
}

const hardwarePaths: TransmissionPath[] = [
  {
    tone: 'pressure',
    label: '潜在压力',
    steps: ['海外先进算力与半导体供应约束', '部分算力集群和供应链交付的不确定性上升', '相关硬件需求与交付节奏可能波动'],
  },
  {
    tone: 'support',
    label: '潜在支撑',
    steps: ['国内算力建设与供应链本地化需求增强', '国内客户推进多元供应与本土适配', '具备产品和交付能力的公司获得验证机会'],
  },
]

const tabs = [
  { id: 'position', label: '定位' },
  { id: 'relations', label: '关联' },
  { id: 'factors', label: '催化与风险' },
  { id: 'evidence', label: '资料与证据' },
] as const

type TabId = typeof tabs[number]['id']

export default function PrototypeCompanyDetail({
  company,
  variant = 'ai',
  layerName,
  layerGroup,
  groupNote,
  segmentName,
  peers,
  onLocate,
  onSelectCompanyByName,
}: PrototypeCompanyDetailProps) {
  const [activeTab, setActiveTab] = useState<TabId>('position')
  const isSemiconductor = variant === 'semiconductor'
  const directionName = isSemiconductor ? '半导体自主可控' : '人工智能'
  const config = isSemiconductor ? undefined : customCompanyConfigs[company.id]
  const isHardware = company.layer === 'chips' || company.layer === 'computing' || company.layer.startsWith('semi-')
  const relationType = config?.relationType ?? `${isSemiconductor ? '主营关联' : '直接关联'} · ${company.aiRelationType ?? '产品与服务'}`
  const relationSummary = config?.relationSummary ?? `${company.relation.split('。')[0]}。`
  const relationPath = config?.relationPath ?? [company.subfield, isSemiconductor ? '半导体供应链与自主可控' : (layerAiTargets[company.layer] ?? `${segmentName}相关 AI 应用`)]
  const relationEvidence = config?.relationEvidence ?? company.relation
  const relationScope = config?.relationScope ?? (isSemiconductor
    ? '公司整体收入不等于半导体自主可控相关收入；需按产品、客户和披露口径分别判断。'
    : company.unverified ?? 'AI 收入与订单以公司披露口径为准，不能将相关业务收入全部视为 AI 收入。')
  const paths = config?.paths ?? (isHardware ? hardwarePaths : [
    {
      tone: 'support' as const,
      label: '潜在支撑',
      steps: [layerDemand[company.layer] ?? 'AI 应用与智能化需求扩展', '客户增加产品验证、采购或部署', '具备产品与交付能力的公司获得商业化机会'],
    },
    {
      tone: 'pressure' as const,
      label: '潜在压力',
      steps: ['技术迭代与研发投入加快', '产品验证、合规或交付要求提高', '收入兑现节奏可能与市场预期存在差异'],
    },
  ])
  const conceptTags = Array.from(new Set([...(company.ecosystemTags ?? []), ...company.tags]))

  useEffect(() => setActiveTab('position'), [company.id])

  return (
    <div className="prototype-company-detail">
      <div className="detail-header prototype-detail-header">
        <div>
          <div className="detail-kicker">
            <span>{layerGroup} · {groupNote}</span>
            <span className="stage-label"><span />{company.stage}</span>
          </div>
          <h2>{company.name}</h2>
          <p>{company.code || '产业代表公司 · 非 A 股统计'}</p>
        </div>
        <div className="detail-header-actions">
          <div className="detail-symbol"><Building2 size={25} strokeWidth={1.5} /></div>
          <button className="locate-button" onClick={onLocate}><MapPin size={15} />定位细分赛道</button>
        </div>
      </div>

      <div className="company-position-summary">
        <span className="position-label">当前定位 · 三级产业路径</span>
        <div className="position-breadcrumb" aria-label="公司当前产业路径">
          <span>{directionName}</span><ArrowRight size={13} />
          <span>{layerGroup} · {groupNote}</span><ArrowRight size={13} />
          <button onClick={onLocate}>{layerName}</button><ArrowRight size={13} />
          <strong>{segmentName}</strong>
        </div>
        <div className="position-attributes">
          <span>公司定位：{company.subfield}</span>
          <span>{company.customerRegion}</span>
          <span>{relationType}</span>
          <span>证据 {company.evidenceLevel}</span>
        </div>
      </div>

      <div className="prototype-tabs" role="tablist" aria-label="公司详情分类">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`prototype-panel-${tab.id}`}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'position' && (
        <section className="prototype-tab-panel" id="prototype-panel-position" role="tabpanel">
          <div className="prototype-section">
            <div className="prototype-section-heading"><h3>{config ? '主定位与其他定位' : '主产业定位'}</h3><span>一家公司只保留一份主档</span></div>
            <div className="primary-position">
              <span>主定位</span>
              <strong>{segmentName} / {company.subfield}</strong>
              <p>{relationSummary}</p>
            </div>
            {config && (
              <Link className="other-direction-link" to={config.otherDirectionTo}>
                <span>其他研究方向</span>
                <strong>{config.otherDirection}</strong>
                <p>{config.otherDirectionPath}</p>
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          <div className="prototype-section">
            <h3>国内／海外链暴露</h3>
            <div className="exposure-grid">
              <div><span>客户区域</span><strong>{company.customerRegion}</strong></div>
              <div><span>技术生态</span><strong>{company.ecosystemTags?.join(' · ')}</strong></div>
            </div>
            <p className="evidence-note">判定依据：{company.customerRegionBasis}</p>
          </div>
        </section>
      )}

      {activeTab === 'relations' && (
        <section className="prototype-tab-panel" id="prototype-panel-relations" role="tabpanel">
          <div className="prototype-section">
            <h3>产业关系</h3>
            <div className="relation-flow">
              <div><span>上游与供应链</span><p>{company.upstreamDependencies ?? company.chainPosition}</p></div>
              <ArrowRight size={18} />
              <div className="relation-current"><span>当前公司</span><strong>{company.name}</strong><p>{company.subfield}</p></div>
              <ArrowRight size={18} />
              <div><span>下游与客户类型</span><p>{company.customerTypes}</p></div>
            </div>
          </div>
          <div className="prototype-section">
            <h3>同环节与可比公司</h3>
            <div className="peer-links">
              {peers.map((peer) => peer.selectable ? (
                <button key={peer.name} onClick={() => onSelectCompanyByName(peer.name)}>{peer.name}<ArrowRight size={13} /></button>
              ) : (
                <span className="peer-reference" key={peer.name} title="暂未收录，仅作可比公司参考">{peer.name}</span>
              ))}
            </div>
            <p className="muted-note">同环节不代表业务完全可比，仍需比较产品、客户与收入结构；未收录公司以文字列示。</p>
          </div>
          <div className="prototype-section">
            <h3>概念与生态</h3>
            <div className="concept-tags">{conceptTags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </div>
        </section>
      )}

      {activeTab === 'factors' && (
        <section className="prototype-tab-panel" id="prototype-panel-factors" role="tabpanel">
          <article className="factor-event">
            <div className="factor-event-topline">
              {isHardware ? (
                <><span>政策监管</span><span>双向影响</span><span>历史事件样例</span></>
              ) : (
                <><span>产业变量</span><span>双向影响</span><span>通用观察框架</span></>
              )}
            </div>
            <h3>{isHardware ? '美国 BIS 加强先进计算与半导体制造相关出口管制' : 'AI 投入、技术迭代与商业化的双向传导'}</h3>
            <p className="factor-event-description">
              {isHardware
                ? '2024 年 12 月 2 日，BIS 公布涉及半导体制造设备、软件、HBM 与实体清单等措施。以下仅演示同一事件的两条传导假设，不代表当前政策状态或确定性股价判断。'
                : '以下从需求扩张与投入兑现两个方向展示行业变量，用于组织后续验证，不代表特定政策事件或确定性股价判断。'}
            </p>
            <div className="factor-meta">
              <span>期限：{isHardware ? '短期交易＋中长期基本面' : '中长期产业跟踪'}</span>
              <span>状态：{isHardware ? '已发生，影响待持续验证' : '持续观察，以公司披露验证'}</span>
            </div>
            <div className="transmission-paths">
              {paths.map((path) => (
                <div className={`transmission-path ${path.tone}`} key={path.label}>
                  <strong>{path.label}</strong>
                  <div>{path.steps.map((step, index) => <span key={step}>{step}{index < path.steps.length - 1 && <ArrowRight size={14} />}</span>)}</div>
                </div>
              ))}
            </div>
            <div className="factor-validation">验证要求：产品能力、客户导入、订单与收入；不能仅凭“国产替代”“海外链”或行业热度标签判断。</div>
            {isHardware && (
              <a className="factor-source" href="https://www.bis.gov/press-release/commerce-strengthens-export-controls-restrict-chinas-capability-produce-advanced-semiconductors-military" target="_blank" rel="noreferrer">
                美国商务部 BIS · 2024-12-02 · 查看原始政策说明<ExternalLink size={13} />
              </a>
            )}
          </article>

          <div className="observation-grid prototype-observations">
            <div><h3>后续关注</h3><p>{company.focus}</p></div>
            <div><h3>风险与预期差</h3><p>{company.risk}</p></div>
          </div>
        </section>
      )}

      {activeTab === 'evidence' && (
        <section className="prototype-tab-panel" id="prototype-panel-evidence" role="tabpanel">
          <div className="prototype-section"><h3>公司画像</h3><p className="company-profile">{company.profile}</p></div>
          <div className="prototype-section"><h3>核心产品</h3><p>{company.product}</p></div>
          <div className="prototype-section"><h3>经营概况</h3><p>{company.businessSnapshot}</p></div>
          <div className="prototype-section relation-section">
            <div className="ai-relation-title">
              <h3>{isSemiconductor ? '半导体关联方式' : 'AI 关联方式'}</h3>
              <span>{relationType}</span>
            </div>
            <div className="ai-relation-route" aria-label={isSemiconductor ? '半导体业务关联路径' : 'AI 业务关联路径'}>
              <strong>{relationPath[0]}</strong>
              <ArrowRight size={17} aria-hidden="true" />
              <strong>{relationPath[1]}</strong>
            </div>
            <dl className="ai-relation-facts">
              <div><dt>商业化证据</dt><dd>{relationEvidence}</dd></div>
              <div><dt>统计口径</dt><dd>{relationScope}</dd></div>
            </dl>
            {!isSemiconductor && (
              <div className="ai-disclosure">
                <span>AI 收入／订单</span>
                <strong>{company.aiRevenueOrOrders === '未披露' ? '未单独披露' : (company.aiRevenueOrOrders ?? '未单独披露')}</strong>
              </div>
            )}
          </div>
          <div className="source-area prototype-sources">
            <div className="source-heading"><h3>核验资料</h3><span>证据等级 {company.evidenceLevel}</span></div>
            <div className="source-list">
              {company.sources?.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer" title={source.quote}>
                  <span>{source.publisher} · {source.title} · {source.date}</span><ExternalLink size={13} />
                </a>
              ))}
            </div>
          </div>
          <div className="detail-footer"><span>{company.dataAsOf ? `经营信息截至 ${company.dataAsOf}` : '经营信息尚未核验'}</span></div>
        </section>
      )}
    </div>
  )
}
