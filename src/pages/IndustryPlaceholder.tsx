import { ArrowLeft, Clock3 } from 'lucide-react'
import { Link } from 'react-router'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import { industryStatusLabels, type IndustryDefinition } from '../config/industries'
import '../App.css'

type IndustryPlaceholderProps = {
  industry: IndustryDefinition
}

export default function IndustryPlaceholder({ industry }: IndustryPlaceholderProps) {
  const Icon = industry.icon

  return (
    <div className="app-shell">
      <SiteHeader />
      <main className="main-container placeholder-main">
        <section className="placeholder-hero" aria-labelledby="placeholder-title">
          <div className="placeholder-icon"><Icon size={30} strokeWidth={1.5} /></div>
          <div className="placeholder-status"><Clock3 size={14} />{industryStatusLabels[industry.status]}</div>
          <h1 id="placeholder-title">{industry.name}</h1>
          <p>{industry.description}。该模块已完成结构预留，待公开披露核验与公司整理完成后开放。</p>
          <Link className="primary-link" to="/ai"><ArrowLeft size={17} />查看人工智能产业链</Link>
        </section>

        <section className="planned-scope" aria-labelledby="planned-scope-title">
          <div className="section-heading">
            <div>
              <h2 id="planned-scope-title">拟采用的产业链框架</h2>
              <p>以下仅展示研究方向，不代表已完成公司收录或事实核验</p>
            </div>
          </div>
          <div className="planned-grid">
            {industry.plannedLayers.map((layer) => {
              const [name, detail] = layer.split('：')
              return (
                <div className="planned-card" key={layer}>
                  <span>待整理</span>
                  <h3>{name}</h3>
                  <p>{detail}</p>
                </div>
              )
            })}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
