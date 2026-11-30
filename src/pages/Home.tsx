import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AppWindow,
  Bot,
  BrainCircuit,
  Building2,
  ChevronRight,
  CircuitBoard,
  Component,
  Cpu,
  Database,
  DraftingCompass,
  Factory,
  FlaskConical,
  Layers3,
  PackageCheck,
  RotateCcw,
  Search,
  Server,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useSearchParams } from 'react-router'
import companyResearch from '../../data/companies.research.json'
import semiconductorResearch from '../../data/semiconductor.research.json'
import '../App.css'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import ChainExplorer from '../components/ChainExplorer'
import PrototypeCompanyDetail from '../components/PrototypeCompanyDetail'

type LayerId = 'chips' | 'computing' | 'infrastructure' | 'models' | 'applications' | 'physical'
  | 'semi-eda' | 'semi-equipment' | 'semi-parts' | 'semi-materials' | 'semi-design' | 'semi-manufacturing' | 'semi-packaging'
type DirectionVariant = 'ai' | 'semiconductor'
type MarketFilter = '全部' | 'A股' | '产业代表'

type Layer = {
  id: LayerId
  name: string
  group: string
  groupNote: string
  description: string
  keywords: string[]
  icon: LucideIcon
}

type Segment = {
  id: string
  layer: LayerId
  name: string
  products: string[]
  family?: string
}

type CompanySource = {
  title: string
  publisher: string
  date: string
  url: string
  quote: string
}

type Company = {
  id: string
  name: string
  shortName: string
  market: Exclude<MarketFilter, '全部'>
  code?: string
  searchAliases?: string[]
  layer: LayerId
  segment: string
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
  competitors?: {
    domestic: string[]
    overseas: string[]
  }
  businessSnapshot?: string
  upstreamDependencies?: string
  aiRelationType?: string
  aiRevenueOrOrders?: string
  unverified?: string
}

type ResearchCompany = {
  name: string
  code: string
  searchAliases?: string[]
  layerId: LayerId
  segmentId: string
  productTags: string[]
  subfield: string
  coreProducts: string
  relationDescription: string
  commercializationStage: string
  focus: string
  risks: string
  evidenceLevel: 'A' | 'B' | 'C' | 'D'
  dataAsOf: string
  sources: CompanySource[]
  companyProfile?: string
  ecosystemTags?: string[]
  customerRegion?: string
  customerRegionBasis?: string
  chainPosition?: string
  customerTypes?: string
  competitors?: {
    domestic: string[]
    overseas: string[]
  }
  businessSnapshot?: string
  upstreamDependencies?: string
  aiRelationType?: string
  aiRevenueOrOrders?: string
  unverified?: string
}

const layers: Layer[] = [
  {
    id: 'chips',
    name: '半导体与核心器件',
    group: '上游',
    groupNote: '算力基础',
    description: 'AI 芯片、存储与先进封装',
    keywords: ['GPU / ASIC', 'HBM', 'EDA / IP'],
    icon: Cpu,
  },
  {
    id: 'computing',
    name: '算力系统与数据中心',
    group: '上游',
    groupNote: '算力基础',
    description: '把芯片组织成可用的算力',
    keywords: ['服务器', '光模块', '液冷 / IDC'],
    icon: Server,
  },
  {
    id: 'infrastructure',
    name: '基础软件与数据工具',
    group: '中游',
    groupNote: '数据与模型',
    description: '支撑模型开发、部署与治理',
    keywords: ['AI Infra', 'MLOps', '数据治理'],
    icon: Database,
  },
  {
    id: 'models',
    name: '模型与 Agent',
    group: '中游',
    groupNote: '数据与模型',
    description: '通用模型、行业模型与模型服务',
    keywords: ['大模型', '多模态', 'MaaS / Agent'],
    icon: BrainCircuit,
  },
  {
    id: 'applications',
    name: 'AI 应用软件',
    group: '下游',
    groupNote: '场景落地',
    description: '模型能力进入具体业务场景',
    keywords: ['AI 办公', 'AI 传媒', '工业软件'],
    icon: AppWindow,
  },
  {
    id: 'physical',
    name: 'Physical AI',
    group: '下游',
    groupNote: '场景落地',
    description: 'AI 进入机器人与物理世界',
    keywords: ['具身智能', '核心零部件', '机器人本体'],
    icon: Bot,
  },
]

const segments: Segment[] = [
  { id: 'chip-design', layer: 'chips', name: '芯片设计', family: '核心流程', products: ['GPU / ASIC / NPU', 'CPU', '端侧 AI 芯片'] },
  { id: 'chip-manufacturing', layer: 'chips', name: '晶圆制造', family: '核心流程', products: ['先进制程', '成熟制程', '晶圆代工'] },
  { id: 'chip-packaging', layer: 'chips', name: '封装测试', family: '核心流程', products: ['先进封装', 'Chiplet', '测试服务'] },
  { id: 'chip-equipment', layer: 'chips', name: '半导体设备', family: '支撑环节', products: ['刻蚀设备', '薄膜沉积', '清洗 / 量测'] },
  { id: 'chip-materials', layer: 'chips', name: '半导体材料', family: '支撑环节', products: ['硅片', '光刻胶', '电子特气'] },
  { id: 'chip-eda', layer: 'chips', name: 'EDA 与 IP', family: '支撑环节', products: ['EDA 工具', '接口 IP', '处理器 IP'] },
  { id: 'compute-server', layer: 'computing', name: 'AI 服务器', products: ['训练服务器', '推理服务器', '整机 / ODM'] },
  { id: 'compute-optical', layer: 'computing', name: '光通信', products: ['光芯片', '光器件', '光模块 / CPO'] },
  { id: 'compute-network', layer: 'computing', name: '网络设备', products: ['交换机', '路由器', '高速互联'] },
  { id: 'compute-connection', layer: 'computing', name: 'PCB 与连接', products: ['高速 PCB', '铜连接', '高速连接器'] },
  { id: 'compute-cooling', layer: 'computing', name: '液冷与电源', products: ['液冷系统', '供配电', 'UPS'] },
  { id: 'compute-idc', layer: 'computing', name: 'IDC 与算力服务', products: ['智算中心', '算力租赁', '云服务'] },
  { id: 'infra-framework', layer: 'infrastructure', name: '框架与编译', products: ['AI 框架', '编译器', '算子适配'] },
  { id: 'infra-scheduling', layer: 'infrastructure', name: '算力调度', products: ['集群管理', '虚拟化', '容器调度'] },
  { id: 'infra-mlops', layer: 'infrastructure', name: 'MLOps 与部署', products: ['模型部署', '推理加速', '模型监控'] },
  { id: 'infra-data', layer: 'infrastructure', name: '数据工具', products: ['向量数据库', '数据治理', '数据标注'] },
  { id: 'infra-security', layer: 'infrastructure', name: 'AI 安全与评测', products: ['内容安全', '模型评测', '模型监控'] },
  { id: 'model-general', layer: 'models', name: '通用语言模型', products: ['基础大模型', '推理模型', '开源模型'] },
  { id: 'model-multimodal', layer: 'models', name: '多模态模型', products: ['图像模型', '视频模型', '语音模型'] },
  { id: 'model-industry', layer: 'models', name: '行业模型', products: ['工业模型', '医疗模型', '金融模型'] },
  { id: 'model-edge', layer: 'models', name: '端侧模型', products: ['小参数模型', '终端推理', '离线模型'] },
  { id: 'model-maas', layer: 'models', name: 'MaaS 与 API', products: ['模型 API', '模型托管', '企业服务'] },
  { id: 'model-agent', layer: 'models', name: 'Agent 平台', products: ['Agent 开发', '工作流', '工具调用'] },
  { id: 'app-office', layer: 'applications', name: 'AI 办公', products: ['文档助手', '智能协作', '知识库'] },
  { id: 'app-media', layer: 'applications', name: 'AI 传媒', products: ['内容生成', '影视 / 游戏', '营销与 IP'] },
  { id: 'app-industry', layer: 'applications', name: 'AI 工业', products: ['工业软件', '研发设计', '质量检测'] },
  { id: 'app-health', layer: 'applications', name: 'AI 教育与医疗', products: ['个性化学习', '辅助诊断', '医疗影像'] },
  { id: 'app-finance', layer: 'applications', name: 'AI 金融与法律', products: ['智能投研', '风控', '合同审查'] },
  { id: 'app-commerce', layer: 'applications', name: 'AI 电商与客服', products: ['智能客服', '商品生成', '营销助手'] },
  { id: 'physical-model', layer: 'physical', name: '具身模型与控制', products: ['机器人基础模型', '运动控制', '仿真训练'] },
  { id: 'physical-sensor', layer: 'physical', name: '传感器', products: ['机器视觉', '力觉 / 触觉', '位置传感'] },
  { id: 'physical-parts', layer: 'physical', name: '核心零部件', products: ['减速器', '丝杠 / 伺服', '灵巧手'] },
  { id: 'physical-body', layer: 'physical', name: '机器人本体', products: ['工业机器人', '人形机器人', '移动机器人'] },
  { id: 'physical-integration', layer: 'physical', name: '系统集成', products: ['产线集成', '物流方案', '行业解决方案'] },
  { id: 'physical-scenario', layer: 'physical', name: '物理世界应用', products: ['自动驾驶', '无人机', '智能装备'] },
]

const semiconductorLayers: Layer[] = [
  { id: 'semi-eda', name: 'EDA 与 IP', group: '上游', groupNote: '产业支撑', description: '设计工具与核心知识产权', keywords: ['EDA', 'IP', '芯片定制'], icon: DraftingCompass },
  { id: 'semi-equipment', name: '半导体设备', group: '上游', groupNote: '产业支撑', description: '前道、量检测与测试设备', keywords: ['刻蚀 / 沉积', '量检测', '测试'], icon: Wrench },
  { id: 'semi-parts', name: '设备核心零部件', group: '上游', groupNote: '产业支撑', description: '精密、真空、气体与光学部件', keywords: ['精密零组件', 'Gas Box', '精密光学'], icon: Component },
  { id: 'semi-materials', name: '半导体材料', group: '上游', groupNote: '产业支撑', description: '硅片、CMP、气体与金属材料', keywords: ['硅片', 'CMP', '电子特气'], icon: FlaskConical },
  { id: 'semi-design', name: '芯片设计', group: '中游', groupNote: '芯片实现', description: '数字、存储、模拟、射频与功率', keywords: ['SoC', '存储 / MCU', '模拟 / 功率'], icon: CircuitBoard },
  { id: 'semi-manufacturing', name: '晶圆制造', group: '中游', groupNote: '芯片实现', description: '晶圆代工与特色工艺', keywords: ['晶圆代工', '特色工艺'], icon: Factory },
  { id: 'semi-packaging', name: '封装测试', group: '中游', groupNote: '芯片实现', description: '封装、测试与先进集成', keywords: ['封装', '测试', '先进集成'], icon: PackageCheck },
]

const semiconductorSegments: Segment[] = [
  { id: 'eda-tools', layer: 'semi-eda', name: 'EDA 工具', products: ['设计 / 制造 EDA', '良率管理', '仿真验证'] },
  { id: 'eda-ip', layer: 'semi-eda', name: '半导体 IP', products: ['处理器 IP', '接口 IP', '芯片定制'] },
  { id: 'equipment-front-end', layer: 'semi-equipment', name: '前道工艺设备', products: ['刻蚀 / 沉积', '清洗 / CMP', '涂胶显影'] },
  { id: 'equipment-metrology', layer: 'semi-equipment', name: '量检测设备', products: ['缺陷检测', '膜厚量测', '工艺控制'] },
  { id: 'equipment-test', layer: 'semi-equipment', name: '测试设备', products: ['测试机', '分选机', '探针台'] },
  { id: 'parts-precision', layer: 'semi-parts', name: '精密零部件', products: ['工艺零部件', '结构零部件', '模组产品'] },
  { id: 'parts-vacuum-gas', layer: 'semi-parts', name: '真空与气体系统', products: ['真空腔体', 'Gas Box', '流体系统'] },
  { id: 'parts-optics', layer: 'semi-parts', name: '精密光学部件', products: ['精密光学器件', '镜头', '光学系统'] },
  { id: 'materials-wafer', layer: 'semi-materials', name: '半导体硅片', products: ['抛光片', '外延片', 'SOI 硅片'] },
  { id: 'materials-cmp', layer: 'semi-materials', name: 'CMP 材料', products: ['抛光液', '抛光垫', '清洗液'] },
  { id: 'materials-gas-precursor', layer: 'semi-materials', name: '电子气体与前驱体', products: ['电子特气', '光刻胶', '前驱体'] },
  { id: 'materials-metal', layer: 'semi-materials', name: '金属与溅射靶材', products: ['高纯金属', '溅射靶材', '蒸发材料'] },
  { id: 'design-digital', layer: 'semi-design', name: '数字芯片', products: ['CPU / GPU', 'SoC / ASIC', 'FPGA'] },
  { id: 'design-memory', layer: 'semi-design', name: '存储与 MCU', products: ['NOR Flash', '利基存储', 'MCU'] },
  { id: 'design-analog', layer: 'semi-design', name: '模拟芯片', products: ['信号链', '电源管理', '隔离与接口'] },
  { id: 'design-rf', layer: 'semi-design', name: '射频芯片', products: ['射频前端', '滤波器', '射频模组'] },
  { id: 'design-power', layer: 'semi-design', name: '功率半导体', products: ['IGBT', 'SiC', '功率模块'] },
  { id: 'manufacturing-foundry', layer: 'semi-manufacturing', name: '晶圆代工', products: ['先进制程', '成熟制程', '特色工艺'] },
  { id: 'packaging-osat', layer: 'semi-packaging', name: '封装测试服务', products: ['传统封装', '先进封装', '测试服务'] },
]

const aiLayers = layers
const aiSegments = segments

const mapResearchCompany = (company: ResearchCompany, market: Exclude<MarketFilter, '全部'>): Company => ({
  id: `research-${(company.code || company.name).toLowerCase().replace('.', '-')}`,
  name: company.name,
  shortName: company.name.slice(0, 2),
  market,
  code: company.code,
  searchAliases: company.searchAliases,
  layer: company.layerId,
  segment: company.segmentId,
  subfield: company.subfield,
  product: company.coreProducts,
  relation: company.relationDescription,
  stage: company.commercializationStage,
  focus: company.focus,
  risk: company.risks,
  tags: company.productTags.slice(0, 3),
  evidenceLevel: company.evidenceLevel,
  dataAsOf: company.dataAsOf,
  sources: company.sources,
  profile: company.companyProfile,
  ecosystemTags: company.ecosystemTags,
  customerRegion: company.customerRegion,
  customerRegionBasis: company.customerRegionBasis,
  chainPosition: company.chainPosition,
  customerTypes: company.customerTypes,
  competitors: company.competitors,
  businessSnapshot: company.businessSnapshot,
  upstreamDependencies: company.upstreamDependencies,
  aiRelationType: company.aiRelationType,
  aiRevenueOrOrders: company.aiRevenueOrOrders,
  unverified: company.unverified,
})

const aiCompanies: Company[] = [
  ...(companyResearch.aShareCompanies as unknown as ResearchCompany[]).map((company) => mapResearchCompany(company, 'A股')),
  ...(companyResearch.industryReferences as unknown as ResearchCompany[]).map((company) => mapResearchCompany(company, '产业代表')),
]
const semiconductorCompanies = (semiconductorResearch.aShareCompanies as unknown as ResearchCompany[])
  .map((company) => mapResearchCompany(company, 'A股'))

const marketFilters: MarketFilter[] = ['全部', 'A股', '产业代表']

export default function Home({ variant = 'ai' }: { variant?: DirectionVariant }) {
  const isSemiconductor = variant === 'semiconductor'
  const companies = isSemiconductor ? semiconductorCompanies : aiCompanies
  const layers = isSemiconductor ? semiconductorLayers : aiLayers
  const segments = isSemiconductor ? semiconductorSegments : aiSegments
  const groupOrder = isSemiconductor ? ['上游', '中游'] : ['上游', '中游', '下游']
  const defaultPrototypeCompanyId = isSemiconductor ? 'research-002371-sz' : 'research-300308-sz'
  const [searchParams, setSearchParams] = useSearchParams()
  const paramsString = searchParams.toString()
  const initialCompanyId = searchParams.get('company')
  const initialCompany = companies.find((company) => company.id === initialCompanyId)
    ?? companies.find((company) => company.id === defaultPrototypeCompanyId)!
  const initialLayer = layers.find((layer) => layer.id === initialCompany.layer)!
  const [activeGroup, setActiveGroup] = useState(initialLayer.group)
  const [activeLayer, setActiveLayer] = useState<LayerId>(initialCompany.layer)
  const [activeSegment, setActiveSegment] = useState<string>(initialCompany.segment)
  const [showAllCompanies, setShowAllCompanies] = useState(false)
  const [market, setMarket] = useState<MarketFilter>('全部')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialCompany.id)
  const [mapOpen, setMapOpen] = useState(true)
  const mapOpenRef = useRef(true)
  const suppressAutoOpenRef = useRef(0)
  const mapMotionLockRef = useRef(0)
  const mapSectionRef = useRef<HTMLElement>(null)
  const detailPanelRef = useRef<HTMLDivElement>(null)

  const updateMapOpen = (open: boolean) => {
    const now = performance.now()
    suppressAutoOpenRef.current = now + 450
    mapMotionLockRef.current = now + 320
    window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    mapOpenRef.current = open
    setMapOpen(open)
  }

  const filteredCompanies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return companies.filter((company) => {
      const matchesLayer = showAllCompanies || company.layer === activeLayer
      const matchesSegment = showAllCompanies || activeSegment === 'all' || company.segment === activeSegment
      const matchesMarket = market === '全部' || company.market === market
      const searchable = [
        company.name,
        company.code,
        company.subfield,
        company.product,
        company.profile,
        company.customerRegion,
        ...(company.searchAliases ?? []),
        ...company.tags,
        ...(company.ecosystemTags ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return matchesLayer && matchesSegment && matchesMarket && (!normalizedQuery || searchable.includes(normalizedQuery))
    })
  }, [activeLayer, activeSegment, companies, market, query, showAllCompanies])

  const visibleSelectedId = filteredCompanies.some((company) => company.id === selectedId)
    ? selectedId
    : filteredCompanies[0]?.id ?? ''
  const selectedCompany = companies.find((company) => company.id === visibleSelectedId)
  const selectedLayer = selectedCompany ? layers.find((layer) => layer.id === selectedCompany.layer) : undefined
  const selectedPeers = selectedCompany ? Array.from(new Set([
    ...companies.filter((company) => company.segment === selectedCompany.segment && company.id !== selectedCompany.id).map((company) => company.name),
    ...(selectedCompany.competitors?.domestic ?? []),
    ...(selectedCompany.competitors?.overseas ?? []),
  ])).filter((name) => name !== selectedCompany.name).slice(0, 5).map((name) => ({
    name,
    selectable: companies.some((company) => company.name === name),
  })) : []

  const applyCompanyPath = (company: Company) => {
    const layer = layers.find((item) => item.id === company.layer)!
    setActiveGroup(layer.group)
    setActiveLayer(company.layer)
    setActiveSegment(company.segment)
    setShowAllCompanies(false)
  }

  useEffect(() => {
    const params = new URLSearchParams(paramsString)
    const companyId = params.get('company')
    const sharedQuery = params.get('q')
    const company = companies.find((item) => item.id === companyId)
    if (company) {
      applyCompanyPath(company)
      setMarket('全部')
      setQuery('')
      setSelectedId(company.id)
    }
    if (sharedQuery !== null) {
      setShowAllCompanies(true)
      setActiveSegment('all')
      setMarket('全部')
      setQuery(sharedQuery)
    }
  }, [paramsString])

  useEffect(() => {
    detailPanelRef.current?.scrollTo({ top: 0 })
  }, [visibleSelectedId])

  useEffect(() => {
    let lastScrollY = window.scrollY
    let frame = 0
    let suppressionTimer = 0

    const lockMapMotion = () => {
      mapMotionLockRef.current = performance.now() + 320
      window.clearTimeout(suppressionTimer)
      suppressionTimer = window.setTimeout(() => {
        lastScrollY = window.scrollY
      }, 320)
    }

    const openMap = () => {
      if (mapOpenRef.current) return
      mapOpenRef.current = true
      setMapOpen(true)
      lockMapMotion()
    }

    const collapseMapForReading = () => {
      if (!mapOpenRef.current) return
      mapOpenRef.current = false
      setMapOpen(false)
      lockMapMotion()
    }

    const checkScrollPosition = () => {
      frame = 0
      const currentScrollY = window.scrollY
      const delta = currentScrollY - lastScrollY
      lastScrollY = currentScrollY
      if (performance.now() < mapMotionLockRef.current || Math.abs(delta) < 3) return

      const mapTop = mapSectionRef.current?.getBoundingClientRect().top ?? Number.NEGATIVE_INFINITY
      if (delta > 0) {
        collapseMapForReading()
      } else if (
        performance.now() >= suppressAutoOpenRef.current
        && (mapTop >= -120 || currentScrollY <= 80)
      ) {
        openMap()
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(checkScrollPosition)
    }

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY >= 0 || window.scrollY > 0 || performance.now() < mapMotionLockRef.current) return
      if (event.target instanceof Element && event.target.closest('.workspace')) return
      openMap()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.clearTimeout(suppressionTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
    }
  }, [])

  const resetFilters = () => {
    const defaultCompany = companies.find((company) => company.id === defaultPrototypeCompanyId)!
    applyCompanyPath(defaultCompany)
    setActiveSegment('all')
    setShowAllCompanies(true)
    setMarket('全部')
    setQuery('')
    setSelectedId(defaultPrototypeCompanyId)
    setSearchParams({})
  }

  const selectCompanyByName = (name: string) => {
    const company = companies.find((item) => item.name === name)
    if (!company) return
    applyCompanyPath(company)
    setMarket('全部')
    setQuery('')
    setSelectedId(company.id)
  }

  const selectGroup = (group: string) => {
    const firstLayer = layers.find((layer) => layer.group === group)
    if (!firstLayer) return
    setActiveGroup(group)
    setActiveLayer(firstLayer.id)
    setActiveSegment('all')
    setShowAllCompanies(false)
  }

  const selectLayer = (layerId: string) => {
    const layer = layers.find((item) => item.id === layerId)
    if (!layer) return
    setActiveGroup(layer.group)
    setActiveLayer(layer.id)
    setActiveSegment('all')
    setShowAllCompanies(false)
  }

  const selectSegment = (segmentId: string) => {
    setActiveSegment(segmentId)
    setShowAllCompanies(false)
  }

  const showEveryCompany = () => {
    setActiveSegment('all')
    setShowAllCompanies(true)
  }

  const locateSelectedLayer = () => {
    if (!selectedCompany) return
    updateMapOpen(true)
    applyCompanyPath(selectedCompany)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById('chain-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    })
  }

  return (
    <div className="app-shell">
      <SiteHeader />

      <main className="main-container">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">{isSemiconductor ? '从核心软硬件到制造封测，看懂半导体自主可控' : '从算力到场景，看懂 AI 产业链与公司关联'}</h1>
          </div>
          <div className="summary" aria-label="研究内容统计">
            <div><strong>{groupOrder.length}</strong><span>价值阶段</span></div>
            <div><strong>{layers.length}</strong><span>产业环节</span></div>
            <div><strong>{companies.length}</strong><span>收录公司</span></div>
          </div>
        </section>

        <section className="map-section" id="chain-map" aria-labelledby="map-title" ref={mapSectionRef}>
          <ChainExplorer
            layers={layers}
            segments={segments}
            companies={companies}
            groups={groupOrder}
            activeGroup={activeGroup}
            activeLayer={activeLayer}
            activeSegment={activeSegment}
            showAllCompanies={showAllCompanies}
            open={mapOpen}
            mapLabel={isSemiconductor ? 'SEMICONDUCTOR CHAIN' : 'AI CHAIN'}
            onOpenChange={updateMapOpen}
            onSelectGroup={selectGroup}
            onSelectLayer={selectLayer}
            onSelectSegment={selectSegment}
            onShowAllCompanies={showEveryCompany}
          />
        </section>

        <section className="workspace" aria-label="公司浏览器">
          <div className="panel company-panel">
            <div className="company-toolbar">
              <div className="list-title">
                <Layers3 size={18} aria-hidden="true" />
                <h2>公司浏览器</h2>
                <span>{filteredCompanies.length}</span>
              </div>
              <div className="filter-row">
                <div className="market-tabs" aria-label="主体类型筛选">
                  {(isSemiconductor ? (['全部', 'A股'] as MarketFilter[]) : marketFilters).map((filter) => (
                    <button
                      key={filter}
                      className={market === filter ? 'selected' : ''}
                      onClick={() => setMarket(filter)}
                      aria-pressed={market === filter}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <label className="search-box company-search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索公司、产品或标签"
                    aria-label="搜索公司、产品或标签"
                  />
                  {query && (
                    <button className="clear-search" onClick={() => setQuery('')} aria-label="清空搜索">
                      <X size={15} />
                    </button>
                  )}
                </label>
                {(!showAllCompanies || activeSegment !== 'all' || market !== '全部' || query) && (
                  <button className="reset-button" onClick={resetFilters}>
                    <RotateCcw size={14} />重置
                  </button>
                )}
              </div>
            </div>

            <div className="company-list">
              {filteredCompanies.length > 0 ? filteredCompanies.map((company) => {
                const layer = layers.find((item) => item.id === company.layer)
                return (
                  <button
                    className={`company-row ${visibleSelectedId === company.id ? 'selected' : ''}`}
                    key={company.id}
                    onClick={() => setSelectedId(company.id)}
                    aria-pressed={visibleSelectedId === company.id}
                  >
                    <span className="company-avatar">{company.shortName}</span>
                    <span className="company-main">
                      <span className="company-name-line">
                        <strong>{company.name}</strong>
                        <span className={`market-label ${company.market === '产业代表' ? 'industry' : ''}`}>{company.market}</span>
                      </span>
                      <span className="company-meta">{company.code || company.subfield}</span>
                      <span className="company-product">{company.subfield} · {layer?.name}</span>
                    </span>
                    <ChevronRight className="row-chevron" size={18} aria-hidden="true" />
                  </button>
                )
              }) : (
                <div className="empty-state">
                  <Search size={26} strokeWidth={1.5} />
                  <h3>这个细分环节暂未收录公司</h3>
                  <p>可以重置筛选，查看其他已整理环节。</p>
                  <button onClick={resetFilters}>查看全部公司</button>
                </div>
              )}
            </div>
            <div className="list-footnote">基于公开披露整理，不构成完整名单或投资建议</div>
          </div>

          <div className="panel detail-panel" ref={detailPanelRef}>
            {selectedCompany && selectedLayer ? (
              <PrototypeCompanyDetail
                company={selectedCompany}
                variant={variant}
                layerName={selectedLayer.name}
                layerGroup={selectedLayer.group}
                groupNote={selectedLayer.groupNote}
                segmentName={segments.find((segment) => segment.id === selectedCompany.segment)?.name ?? selectedCompany.subfield}
                peers={selectedPeers}
                onLocate={locateSelectedLayer}
                onSelectCompanyByName={selectCompanyByName}
              />
            ) : (
              <div className="empty-state detail-empty">
                <Building2 size={28} strokeWidth={1.5} />
                <h3>选择一家公司查看详情</h3>
                <p>或重置筛选，回到公司列表。</p>
                <button onClick={resetFilters}>重置筛选</button>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
