import {
  Atom,
  BatteryCharging,
  Bot,
  BrainCircuit,
  Cpu,
  Plane,
  RadioTower,
  Rocket,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export type IndustryId =
  | 'ai'
  | 'semiconductor'
  | 'embodied'
  | 'space'
  | 'low-altitude'
  | 'fusion'
  | 'solid-state'
  | '6g'
  | 'quantum'

export type IndustryStatus = 'active' | 'planned' | 'watch'

export type IndustryDefinition = {
  id: IndustryId
  name: string
  shortName: string
  group: string
  status: IndustryStatus
  description: string
  icon: LucideIcon
  plannedLayers: string[]
}

export const industryStatusLabels: Record<IndustryStatus, string> = {
  active: '已上线',
  planned: '整理中',
  watch: '观察池',
}

export const industries: IndustryDefinition[] = [
  {
    id: 'ai',
    name: '人工智能',
    shortName: 'AI',
    group: '数字与智能',
    status: 'active',
    description: '从算力底座，到模型与场景',
    icon: BrainCircuit,
    plannedLayers: [],
  },
  {
    id: 'semiconductor',
    name: '半导体自主可控',
    shortName: '半导体',
    group: '数字与智能',
    status: 'active',
    description: '设备、材料、制造、封测与核心软硬件',
    icon: Cpu,
    plannedLayers: ['上游：设备、材料、EDA 与核心零部件', '中游：设计、制造与封装测试', '下游：算力、汽车、工业与终端应用'],
  },
  {
    id: 'embodied',
    name: '具身智能',
    shortName: '机器人',
    group: '数字与智能',
    status: 'planned',
    description: '模型、传感器、执行器、机器人本体与场景',
    icon: Bot,
    plannedLayers: ['上游：芯片、传感器与核心零部件', '中游：具身模型、机器人本体与系统集成', '下游：工业、物流、商业与家庭场景'],
  },
  {
    id: 'space',
    name: '商业航天',
    shortName: '航天',
    group: '空天与低空',
    status: 'planned',
    description: '火箭、卫星、发射服务与空间信息应用',
    icon: Rocket,
    plannedLayers: ['上游：材料、元器件与核心部组件', '中游：火箭与卫星制造、发射服务', '下游：卫星运营、遥感、导航与通信应用'],
  },
  {
    id: 'low-altitude',
    name: '低空经济',
    shortName: '低空',
    group: '空天与低空',
    status: 'planned',
    description: '飞行器、基础设施、运营服务与低空场景',
    icon: Plane,
    plannedLayers: ['上游：动力、航电、复材与核心零部件', '中游：无人机、eVTOL 与通航飞行器', '下游：空管基建、运营服务与场景应用'],
  },
  {
    id: 'fusion',
    name: '可控核聚变',
    shortName: '核聚变',
    group: '能源与电力',
    status: 'planned',
    description: '超导材料、核心部件、装置建设与工程验证',
    icon: Zap,
    plannedLayers: ['上游：超导材料、特种材料与核心部件', '中游：磁体、真空、电源与装置建设', '下游：工程验证、能源应用与技术服务'],
  },
  {
    id: 'solid-state',
    name: '固态电池',
    shortName: '固态电池',
    group: '能源与电力',
    status: 'planned',
    description: '电解质、正负极、设备、电芯与装车验证',
    icon: BatteryCharging,
    plannedLayers: ['上游：电解质、正负极与关键材料', '中游：制造设备、电芯与电池系统', '下游：新能源汽车、储能与新型终端'],
  },
  {
    id: '6g',
    name: '6G 与未来通信',
    shortName: '6G',
    group: '前沿观察',
    status: 'watch',
    description: '新型射频、网络设备、卫星互联网与通感融合',
    icon: RadioTower,
    plannedLayers: ['上游：通信芯片、射频器件与新材料', '中游：基站、核心网、光网络与卫星载荷', '下游：通感一体、卫星互联网与行业应用'],
  },
  {
    id: 'quantum',
    name: '量子科技',
    shortName: '量子',
    group: '前沿观察',
    status: 'watch',
    description: '量子计算、量子通信与量子精密测量',
    icon: Atom,
    plannedLayers: ['上游：核心器件、低温设备与测控系统', '中游：量子计算机、通信设备与测量仪器', '下游：科研、金融、政务与产业应用'],
  },
]
