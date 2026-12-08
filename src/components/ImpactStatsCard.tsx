import { ChevronDown, ChevronUp, Gauge } from 'lucide-react';
import { useState } from 'react';
import type { MarketplaceImpactStats } from '../types/roadmap';

interface ImpactStatsCardProps {
  readonly stats: MarketplaceImpactStats;
}

/**
 * Compact floating card showing how Demand & Supply site readiness improves
 * as steps along the 3D road are marked Done.
 */
export function ImpactStatsCard({ stats }: ImpactStatsCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section className="impact-card" aria-label="Website readiness preview">
      <button
        type="button"
        className="impact-header"
        onClick={() => {
          setCollapsed((prev) => !prev);
        }}
        aria-expanded={!collapsed}
      >
        <span className="impact-title">
          <Gauge size={16} strokeWidth={1.5} />
          Site readiness
        </span>
        {collapsed ? (
          <ChevronDown size={16} strokeWidth={1.5} />
        ) : (
          <ChevronUp size={16} strokeWidth={1.5} />
        )}
      </button>

      {!collapsed && (
        <div className="impact-grid">
          <div className="impact-item">
            <span className="impact-label">Sellers</span>
            <span className="impact-value">{stats.sellersReadyLabel}</span>
          </div>
          <div className="impact-item">
            <span className="impact-label">Buyer search</span>
            <span className="impact-value">{stats.buyerSpeedLabel}</span>
          </div>
          <div className="impact-item">
            <span className="impact-label">Auto-match</span>
            <span className="impact-value">{stats.autoMatchPercent}%</span>
          </div>
          <div className="impact-item">
            <span className="impact-label">Stock accuracy</span>
            <span className="impact-value">{stats.stockSafetyPercent}%</span>
          </div>
        </div>
      )}
    </section>
  );
}
