import { useEffect, useMemo, useState } from 'react'
import { Building2, ChevronDown, LayoutGrid, Network, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import companyResearch from '../../data/companies.research.json'
import semiconductorResearch from '../../data/semiconductor.research.json'
import { industries, industryStatusLabels } from '../config/industries'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'

const prototypeCompanies = [
  ...[...companyResearch.aShareCompanies, ...companyResearch.industryReferences].map((company) => ({
    id: `ai-research-${(company.code || company.name).toLowerCase().replace('.', '-')}`,
    name: company.name,
    code: company.code,
    aliases: [] as string[],
    path: `/ai?company=research-${(company.code || company.name).toLowerCase().replace('.', '-')}`,
    meta: `人工智能 / ${company.subfield} / ${company.productTags.slice(0, 2).join(' / ')}`,
  })),
  ...semiconductorResearch.aShareCompanies.map((company) => ({
    id: `semiconductor-research-${company.code.toLowerCase().replace('.', '-')}`,
    name: company.name,
    code: company.code,
    aliases: 'searchAliases' in company && Array.isArray(company.searchAliases) ? company.searchAliases as string[] : [],
    path: `/semiconductor?company=research-${company.code.toLowerCase().replace('.', '-')}`,
    meta: `半导体自主可控 / ${company.subfield} / ${company.productTags.slice(0, 2).join(' / ')}`,
  })),
]

const conceptLinks = [
  { name: '海外算力链', meta: '概念集合 · 查看相关公司' },
  { name: '国产算力链', meta: '概念集合 · 查看相关公司' },
  { name: 'CPO', meta: '概念集合 · 搜索相关产品与公司' },
]

export default function SiteHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const currentId = location.pathname.split('/')[1]
  const currentIndustry = industries.find((industry) => industry.id === currentId) ?? industries[0]
  const CurrentIcon = currentIndustry.icon

  useEffect(() => {
    document.title = `${currentIndustry.name} · A 股产业与主题图谱`
  }, [currentIndustry])

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const groups = useMemo(() => [...new Set(industries.map((industry) => industry.group))], [])
  const normalizedQuery = query.trim().toLowerCase()
  const filteredIndustries = industries.filter((industry) =>
    !normalizedQuery || `${industry.name} ${industry.shortName} ${industry.group} ${industry.description}`.toLowerCase().includes(normalizedQuery),
  )
  const filteredCompanies = prototypeCompanies.filter((company) =>
    normalizedQuery && `${company.name} ${company.code} ${company.aliases.join(' ')} ${company.meta}`.toLowerCase().includes(normalizedQuery),
  )
  const filteredConcepts = conceptLinks.filter((concept) =>
    normalizedQuery && concept.name.toLowerCase().includes(normalizedQuery),
  )

  const go = (path: string) => {
    navigate(path)
    setOpen(false)
  }

  return (
    <header className="topbar">
      <div className="topbar-inner prototype-topbar">
        <button className="brand brand-button" onClick={() => go('/ai')} aria-label="返回人工智能首页">
          <span className="brand-mark"><Network size={21} strokeWidth={1.8} /></span>
          <span className="brand-name">A 股产业与主题图谱</span>
          <span className="sample-badge">最小原型</span>
          <span className="palette-swatches" aria-label="玉粉红、青绿与灰紫配色"><i /><i /><i /></span>
        </button>

        <button className="header-direction-button" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <CurrentIcon size={18} strokeWidth={1.7} />
          <span>{currentIndustry.name}</span>
          <small>{industryStatusLabels[currentIndustry.status]}</small>
          <ChevronDown size={15} />
        </button>

        <button className="header-search-button" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Search size={17} />
          <span>搜索公司、方向或概念</span>
        </button>

        <button className="header-all-button" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <LayoutGrid size={17} />
          <span>全部方向</span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="direction-dialog">
          <DialogHeader>
            <DialogTitle>切换研究方向</DialogTitle>
            <DialogDescription>领域组只在这里展开，概念与公司通过统一搜索定位。</DialogDescription>
          </DialogHeader>

          <label className="direction-search">
            <Search size={18} />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="输入中际旭创、半导体、海外算力链……"
              aria-label="搜索公司、方向或概念"
            />
          </label>

          <div className="direction-results">
            {!!filteredCompanies.length && (
              <section className="direction-result-section">
                <h3>公司</h3>
                {filteredCompanies.map((company) => (
                  <button className="direction-result-row" key={company.id} onClick={() => go(company.path)}>
                    <Building2 size={18} />
                    <span><strong>{company.name}<small>{company.code}</small></strong><em>{company.meta}</em></span>
                  </button>
                ))}
              </section>
            )}

            {!!filteredConcepts.length && (
              <section className="direction-result-section">
                <h3>概念</h3>
                {filteredConcepts.map((concept) => (
                  <button className="direction-result-row" key={concept.name} onClick={() => go(`/ai?q=${encodeURIComponent(concept.name)}`)}>
                    <Search size={17} />
                    <span><strong>{concept.name}</strong><em>{concept.meta}</em></span>
                  </button>
                ))}
              </section>
            )}

            {groups.map((group) => {
              const groupIndustries = filteredIndustries.filter((industry) => industry.group === group)
              if (!groupIndustries.length) return null
              return (
                <section className="direction-result-section" key={group}>
                  <h3>{group}</h3>
                  {groupIndustries.map((industry) => {
                    const Icon = industry.icon
                    return (
                      <button className={`direction-result-row ${industry.id === currentIndustry.id ? 'current' : ''}`} key={industry.id} onClick={() => go(`/${industry.id}`)}>
                        <Icon size={19} strokeWidth={1.7} />
                        <span>
                          <strong>{industry.name}<small className={`status-${industry.status}`}>{industryStatusLabels[industry.status]}</small></strong>
                          <em>{industry.description}</em>
                        </span>
                      </button>
                    )
                  })}
                </section>
              )
            })}

            {!filteredIndustries.length && !filteredCompanies.length && !filteredConcepts.length && (
              <div className="direction-no-results">没有找到匹配内容，可以尝试“人工智能”“中际旭创”或“国产算力链”。</div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  )
}
