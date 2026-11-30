import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const inputs = [
  'data/chip-equipment.research.json',
  'data/research/chips-design-manufacturing-packaging.research.json',
  'data/research/chip-equipment-additions.research.json',
  'data/research/chip-materials-eda.research.json',
  'data/research/compute-server-network.research.json',
  'data/research/compute-optical-connection.research.json',
  'data/research/compute-cooling-idc.research.json',
  'data/research/current-examples.research.json',
  'data/research/ascend-ecosystem.research.json',
  'data/research/ascend-compute-additions.research.json',
  'data/research/ai-chain-expansion.research.json',
]
const segmentLayer = {
  'chip-design': 'chips', 'chip-manufacturing': 'chips', 'chip-packaging': 'chips',
  'chip-equipment': 'chips', 'chip-materials': 'chips', 'chip-eda': 'chips',
  'compute-server': 'computing', 'compute-optical': 'computing', 'compute-network': 'computing',
  'compute-connection': 'computing', 'compute-cooling': 'computing', 'compute-idc': 'computing',
  'infra-scheduling': 'infrastructure', 'infra-mlops': 'infrastructure', 'infra-data': 'infrastructure',
  'model-industry': 'models', 'model-general': 'models', 'model-multimodal': 'models',
  'app-office': 'applications', 'app-media': 'applications',
  'physical-body': 'physical', 'physical-parts': 'physical', 'physical-sensor': 'physical',
}
const segmentOrder = Object.keys(segmentLayer)
const stringFields = [
  'name', 'code', 'layerId', 'segmentId', 'subfield', 'companyProfile', 'coreProducts',
  'customerRegion', 'customerRegionBasis', 'chainPosition', 'customerTypes', 'businessSnapshot',
  'upstreamDependencies', 'aiRelationType', 'relationDescription', 'commercializationStage',
  'evidenceLevel', 'aiRevenueOrOrders', 'customers', 'focus', 'risks', 'dataAsOf', 'unverified',
]
const allCompanies = []
const industryReferences = []
const excluded = []
const warnings = []

function validateCompany(company, file, isIndustry) {
  const where = `${file}: ${company.name || '未命名公司'}`
  for (const field of stringFields) {
    if (typeof company[field] !== 'string') throw new Error(`${where} 的 ${field} 必须是字符串`)
  }
  if (!isIndustry && !/^\d{6}\.(SH|SZ|BJ)$/.test(company.code)) throw new Error(`${where} 股票代码格式错误`)
  if (segmentLayer[company.segmentId] !== company.layerId) throw new Error(`${where} 一级与二级分类不匹配`)
  if (!Array.isArray(company.productTags) || !company.productTags.every((tag) => typeof tag === 'string')) throw new Error(`${where} productTags 类型错误`)
  if (!Array.isArray(company.ecosystemTags) || !company.ecosystemTags.every((tag) => typeof tag === 'string')) throw new Error(`${where} ecosystemTags 类型错误`)
  if (!Array.isArray(company.relatedSegments) || !company.relatedSegments.every((id) => typeof id === 'string')) throw new Error(`${where} relatedSegments 类型错误`)
  if (!Array.isArray(company.competitors?.domestic) || !company.competitors.domestic.every((name) => typeof name === 'string')) throw new Error(`${where} 国内可比公司类型错误`)
  if (!Array.isArray(company.competitors?.overseas) || !company.competitors.overseas.every((name) => typeof name === 'string')) throw new Error(`${where} 海外可比公司类型错误`)
  if (!['A', 'B', 'C', 'D'].includes(company.evidenceLevel)) throw new Error(`${where} 证据等级错误`)
  if (!Array.isArray(company.sources) || company.sources.length < 2) throw new Error(`${where} 至少需要 2 条来源`)
  if (new Set(company.sources.map((source) => source.url)).size !== company.sources.length) throw new Error(`${where} 存在重复来源链接`)
  for (const source of company.sources) {
    for (const field of ['title', 'publisher', 'date', 'url', 'quote']) {
      if (typeof source[field] !== 'string' || !source[field]) throw new Error(`${where} 来源字段 ${field} 不能为空`)
    }
    if (!/^https?:\/\//.test(source.url)) throw new Error(`${where} 来源链接格式错误`)
  }
  if (company.companyProfile.length < 70 || company.companyProfile.length > 140) warnings.push(`${where} 画像 ${company.companyProfile.length} 字`)
  if (company.relationDescription.length > 180) warnings.push(`${where} AI 关联 ${company.relationDescription.length} 字，建议精简`)
  if (company.businessSnapshot.length > 160) warnings.push(`${where} 经营概况 ${company.businessSnapshot.length} 字，建议精简`)
}

for (const relative of inputs) {
  if (!fs.existsSync(path.join(root, relative))) throw new Error(`缺少研究文件：${relative}`)
  const data = JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'))
  for (const company of data.aShareCompanies || []) {
    validateCompany(company, relative, false)
    allCompanies.push(company)
  }
  for (const company of data.industryReferences || []) {
    validateCompany(company, relative, true)
    industryReferences.push(company)
  }
  for (const item of data.excluded || []) excluded.push({ ...item, sourceFile: relative })
}

const identities = new Map()
for (const company of [...allCompanies, ...industryReferences]) {
  const identity = company.code || company.name
  if (identities.has(identity)) throw new Error(`公司重复：${company.name}（${identity}）位于 ${identities.get(identity)} 与 ${company.segmentId}`)
  identities.set(identity, company.segmentId)
}
const sortCompanies = (a, b) => {
  const segmentDifference = segmentOrder.indexOf(a.segmentId) - segmentOrder.indexOf(b.segmentId)
  return segmentDifference || a.name.localeCompare(b.name, 'zh-CN')
}
allCompanies.sort(sortCompanies)
industryReferences.sort(sortCompanies)

const output = {
  scope: 'A 股 AI 产业链图谱研究公司库',
  asOf: '2026-11-17',
  aShareCompanies: allCompanies,
  industryReferences,
  excluded,
}
const outputPath = path.join(root, 'data/companies.research.json')
fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`)

const coverage = {}
for (const company of allCompanies) coverage[company.segmentId] = (coverage[company.segmentId] || 0) + 1
console.log(JSON.stringify({
  aShareCompanies: allCompanies.length,
  industryReferences: industryReferences.length,
  upstreamCoverage: Object.fromEntries(Object.entries(coverage).filter(([id]) => id.startsWith('chip-') || id.startsWith('compute-'))),
  excluded: excluded.length,
  warnings,
}, null, 2))
