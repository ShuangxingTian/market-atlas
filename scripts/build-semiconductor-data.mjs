import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const aiData = JSON.parse(fs.readFileSync(path.join(root, 'data/companies.research.json'), 'utf8'))
const additionFiles = [
  'data/research/semiconductor-additions.research.json',
  'data/research/semiconductor-next-batch.research.json',
]
const additions = {
  aShareCompanies: additionFiles.flatMap((file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).aShareCompanies),
}

const segmentMap = {
  'chip-design': ['semi-design', 'design-digital'],
  'chip-manufacturing': ['semi-manufacturing', 'manufacturing-foundry'],
  'chip-packaging': ['semi-packaging', 'packaging-osat'],
  'chip-eda': ['semi-eda', 'eda-tools'],
}
const equipmentMap = {
  '北方华创': 'equipment-front-end', '华海清科': 'equipment-front-end', '盛美上海': 'equipment-front-end',
  '拓荆科技': 'equipment-front-end', '芯源微': 'equipment-front-end', '中微公司': 'equipment-front-end',
  '精测电子': 'equipment-metrology', '中科飞测': 'equipment-metrology',
  '华峰测控': 'equipment-test', '金海通': 'equipment-test', '长川科技': 'equipment-test',
}
const materialMap = {
  '安集科技': 'materials-cmp', '鼎龙股份': 'materials-cmp',
  '沪硅产业': 'materials-wafer', '立昂微': 'materials-wafer',
  '华特气体': 'materials-gas-precursor', '南大光电': 'materials-gas-precursor',
  '江丰电子': 'materials-metal', '有研粉材': 'materials-metal',
}
const layerOrder = ['semi-eda', 'semi-equipment', 'semi-parts', 'semi-materials', 'semi-design', 'semi-manufacturing', 'semi-packaging']
const segmentOrder = [
  'eda-tools', 'eda-ip', 'equipment-front-end', 'equipment-metrology', 'equipment-test',
  'parts-precision', 'parts-vacuum-gas', 'parts-optics', 'materials-wafer', 'materials-cmp',
  'materials-gas-precursor', 'materials-metal', 'design-digital', 'design-memory', 'design-analog',
  'design-rf', 'design-power', 'manufacturing-foundry', 'packaging-osat',
]
const stringFields = [
  'name', 'code', 'layerId', 'segmentId', 'subfield', 'companyProfile', 'coreProducts', 'customerRegion',
  'customerRegionBasis', 'chainPosition', 'customerTypes', 'businessSnapshot', 'upstreamDependencies',
  'aiRelationType', 'relationDescription', 'commercializationStage', 'evidenceLevel', 'aiRevenueOrOrders',
  'customers', 'focus', 'risks', 'dataAsOf', 'unverified',
]

function mapReused(company) {
  let layerId
  let segmentId
  if (company.segmentId === 'chip-equipment') {
    layerId = 'semi-equipment'
    segmentId = equipmentMap[company.name]
  } else if (company.segmentId === 'chip-materials') {
    layerId = 'semi-materials'
    segmentId = materialMap[company.name]
  } else if (company.segmentId === 'chip-eda' && company.name === '芯原股份') {
    layerId = 'semi-eda'
    segmentId = 'eda-ip'
  } else {
    [layerId, segmentId] = segmentMap[company.segmentId] ?? []
  }
  if (!layerId || !segmentId) throw new Error(`未配置半导体分类：${company.name} ${company.segmentId}`)
  return { ...company, layerId, segmentId, relatedSegments: [], relationDescription: company.companyProfile }
}

const companies = [
  ...aiData.aShareCompanies.filter((company) => company.layerId === 'chips').map(mapReused),
  ...additions.aShareCompanies,
]
const ids = new Set()
for (const company of companies) {
  for (const field of stringFields) {
    if (typeof company[field] !== 'string' || !company[field]) throw new Error(`${company.name} 的 ${field} 不能为空`)
  }
  if (!/^\d{6}\.(SH|SZ|BJ)$/.test(company.code)) throw new Error(`${company.name} 股票代码格式错误`)
  if (!layerOrder.includes(company.layerId) || !segmentOrder.includes(company.segmentId)) throw new Error(`${company.name} 分类未注册`)
  if (!Array.isArray(company.sources) || company.sources.length < 2) throw new Error(`${company.name} 至少需要两条来源`)
  if (ids.has(company.code)) throw new Error(`公司重复：${company.name} ${company.code}`)
  ids.add(company.code)
}
companies.sort((a, b) => segmentOrder.indexOf(a.segmentId) - segmentOrder.indexOf(b.segmentId) || a.name.localeCompare(b.name, 'zh-CN'))

const coverage = {}
for (const company of companies) coverage[company.segmentId] = (coverage[company.segmentId] || 0) + 1
const output = { scope: 'A股半导体自主可控公司库：复用AI芯片主档并补充缺失环节', asOf: '2026-06-30', aShareCompanies: companies, industryReferences: [], excluded: [] }
fs.writeFileSync(path.join(root, 'data/semiconductor.research.json'), `${JSON.stringify(output, null, 2)}\n`)
console.log(JSON.stringify({ aShareCompanies: companies.length, reused: companies.length - additions.aShareCompanies.length, additions: additions.aShareCompanies.length, coverage }, null, 2))
