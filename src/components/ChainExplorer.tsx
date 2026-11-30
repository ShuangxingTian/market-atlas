import * as Collapsible from '@radix-ui/react-collapsible'
import { ArrowRight, ChevronDown, ChevronRight, ChevronUp, GitBranch, Layers3 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type ExplorerLayer = {
  id: string
  name: string
  group: string
  groupNote: string
  description: string
  icon: LucideIcon
}

type ExplorerSegment = {
  id: string
  layer: string
  name: string
  products: string[]
  family?: string
}

type ExplorerCompany = {
  name: string
  layer: string
  segment: string
}

type ChainExplorerProps = {
  layers: ExplorerLayer[]
  segments: ExplorerSegment[]
  companies: ExplorerCompany[]
  groups: string[]
  activeGroup: string
  activeLayer: string
  activeSegment: string
  showAllCompanies: boolean
  open: boolean
  mapLabel?: string
  onOpenChange: (open: boolean) => void
  onSelectGroup: (group: string) => void
  onSelectLayer: (layerId: string) => void
  onSelectSegment: (segmentId: string) => void
  onShowAllCompanies: () => void
}

export default function ChainExplorer({
  layers,
  segments,
  companies,
  groups,
  activeGroup,
  activeLayer,
  activeSegment,
  showAllCompanies,
  open,
  mapLabel = 'AI CHAIN',
  onOpenChange,
  onSelectGroup,
  onSelectLayer,
  onSelectSegment,
  onShowAllCompanies,
}: ChainExplorerProps) {
  const currentLayer = layers.find((layer) => layer.id === activeLayer) ?? layers[0]
  const currentLayers = layers.filter((layer) => layer.group === activeGroup)
  const currentSegments = segments.filter((segment) => layerMatches(segment, currentLayer.id))
  const selectedSegment = currentSegments.find((segment) => segment.id === activeSegment)
  const layerCompanyCount = companies.filter((company) => company.layer === currentLayer.id).length
  const matchingCompanies = showAllCompanies ? companies : companies.filter((company) => (
    company.layer === currentLayer.id && (activeSegment === 'all' || company.segment === activeSegment)
  ))
  const currentSegmentName = showAllCompanies ? '全部公司' : selectedSegment?.name ?? '全部细分赛道'

  return (
    <Collapsible.Root
      className="chain-explorer-shell"
      data-active-group={activeGroup}
      data-map-open={open}
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="chain-explorer-rule">
        <div className="chain-map-signature"><GitBranch size={16} aria-hidden="true" /><h2 id="map-title">产业链定位</h2><small>{mapLabel}</small></div>
        {open ? (
          <div className="chain-rule-track" aria-label="三级定位规则">
            <span><i />价值阶段</span><b /><span><i />产业环节</span><b /><span><i />细分赛道</span>
          </div>
        ) : (
          <div className="chain-collapsed-path" aria-label={`当前产业路径：${activeGroup}，${currentLayer.name}，${currentSegmentName}`}>
            <span>{activeGroup} · {currentLayer.groupNote}</span><ChevronRight size={12} aria-hidden="true" />
            <span>{currentLayer.name}</span><ChevronRight size={12} aria-hidden="true" />
            <strong>{currentSegmentName}</strong>
          </div>
        )}
        <div className="chain-rule-actions">
          <small className="chain-rule-note">产品归属公司，不另设层级</small>
          <Collapsible.Trigger asChild>
            <button type="button" className="chain-map-toggle">
              {open ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
              <span>{open ? '收起图谱' : '展开图谱'}</span>
            </button>
          </Collapsible.Trigger>
        </div>
      </div>

      <Collapsible.Content
        className="chain-collapsible-content"
        forceMount
        aria-hidden={!open}
        inert={!open}
      >
        <div className="chain-explorer">
          <section className="chain-column chain-stage-column" aria-label="选择价值阶段">
            <div className="chain-option-list chain-stage-list">
              {groups.map((group) => {
                const groupLayers = layers.filter((layer) => layer.group === group)
                const count = companies.filter((company) => groupLayers.some((layer) => layer.id === company.layer)).length
                const isActive = activeGroup === group
                return (
                  <button
                    key={group}
                    className={`chain-stage-option ${isActive ? 'active' : ''}`}
                    data-group={group}
                    onClick={() => onSelectGroup(group)}
                    aria-pressed={isActive}
                  >
                    <i className="chain-station-dot" aria-hidden="true" />
                    <span><strong>{group}</strong><small>{groupLayers[0]?.groupNote}</small></span>
                    <em>{count}</em>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </section>

          <section className="chain-column chain-layer-column" aria-label="选择产业环节" key={`layer-${activeGroup}`}>
            <div className="chain-option-list">
              {currentLayers.map((layer) => {
                const Icon = layer.icon
                const count = companies.filter((company) => company.layer === layer.id).length
                const isActive = currentLayer.id === layer.id
                return (
                  <button
                    key={layer.id}
                    className={`chain-layer-option ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectLayer(layer.id)}
                    aria-pressed={isActive}
                  >
                    <span className="chain-option-icon"><Icon size={18} strokeWidth={1.7} /></span>
                    <span className="chain-option-copy"><strong>{layer.name}</strong><small>{layer.description}</small></span>
                    <em>{count}</em>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </section>

          <section className="chain-column chain-segment-column" aria-label="选择细分赛道" key={`segment-${currentLayer.id}`}>
            <div className="chain-option-list chain-segment-list">
              <button
                className={`chain-segment-option ${activeSegment === 'all' ? 'active' : ''}`}
                onClick={() => onSelectSegment('all')}
                aria-pressed={activeSegment === 'all'}
              >
                <span><strong>全部细分赛道</strong><small>查看本环节全部公司</small></span>
                <em>{layerCompanyCount}</em>
              </button>
              {currentSegments.map((segment) => {
                const count = companies.filter((company) => company.segment === segment.id).length
                const isActive = activeSegment === segment.id
                return (
                  <button
                    key={segment.id}
                    className={`chain-segment-option ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectSegment(isActive ? 'all' : segment.id)}
                    aria-pressed={isActive}
                  >
                    <span><strong>{segment.name}</strong><small>{segment.products.slice(0, 2).join(' · ')}</small></span>
                    <em>{count}</em>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <div className="chain-selection-bar">
          <span className="chain-path-label"><i />当前路径</span>
          <div className="chain-selection-path" aria-label="当前产业路径" key={`${activeGroup}-${activeLayer}-${activeSegment}-${showAllCompanies}`}>
            {showAllCompanies ? <strong>全部公司</strong> : (
              <>
                <span>{activeGroup} · {currentLayer.groupNote}</span><ArrowRight size={13} />
                <span>{currentLayer.name}</span><ArrowRight size={13} />
                <strong>{selectedSegment?.name ?? '全部细分赛道'}</strong>
              </>
            )}
          </div>
          <div className="chain-product-note" aria-label="当前路径对应公司">
            <span>对应公司</span>
            {matchingCompanies.slice(0, 3).map((company) => <i key={company.name}>{company.name}</i>)}
            <small>{matchingCompanies.length > 0 ? (matchingCompanies.length > 3 ? `等 ${matchingCompanies.length} 家` : `共 ${matchingCompanies.length} 家`) : '暂未收录'}</small>
          </div>
          <button className={showAllCompanies ? 'active' : ''} onClick={onShowAllCompanies}>
            <Layers3 size={14} />全部公司
          </button>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

function layerMatches(segment: ExplorerSegment, layerId: string) {
  return segment.layer === layerId
}
