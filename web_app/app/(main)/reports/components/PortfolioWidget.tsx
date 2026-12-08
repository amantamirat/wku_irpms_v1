// reports/components/PortfolioWidget.tsx
'use client';

import { Skeleton } from 'primereact/skeleton';
import { IPortfolioReport } from '../models/report.types';

interface CardConfig {
  key: keyof IPortfolioReport;
  title: string;
  icon: string;
  color: string;
}

const CARD_CONFIG: CardConfig[] = [
  { key: 'totalProjects',      title: 'Total Projects', icon: 'pi-folder',       color: 'blue' },
  { key: 'draftProjects',      title: 'Draft',          icon: 'pi-file',         color: 'gray' },
  { key: 'approvedProjects',   title: 'Approved',       icon: 'pi-check',        color: 'green' },
  { key: 'refusedProjects',    title: 'Refused',        icon: 'pi-times',        color: 'red' },
  { key: 'grantedProjects',    title: 'Granted',        icon: 'pi-send',         color: 'orange' },
  { key: 'completedProjects',  title: 'Completed',      icon: 'pi-check-circle', color: 'purple' },
  { key: 'verifiedProjects',   title: 'Verified',       icon: 'pi-verified',     color: 'teal' },
  { key: 'terminatedProjects', title: 'Terminated',     icon: 'pi-ban',          color: 'red' }
];

export function PortfolioWidgetSkeleton({ count = CARD_CONFIG.length }: { count?: number }) {
  return (
    <div className="grid">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="col-12 sm:col-6 lg:col-3">
          <div className="surface-card shadow-1 p-3 border-round-xl flex align-items-center justify-content-between">
            <div className="flex flex-column gap-2 w-full">
              <Skeleton width="60%" height="0.9rem" />
              <Skeleton width="40%" height="1.5rem" />
            </div>
            <Skeleton width="2.5rem" height="2.5rem" borderRadius="6px" className="flex-shrink-0 ml-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface PortfolioWidgetProps {
  data?: IPortfolioReport;
  loading?: boolean;
}

export const PortfolioWidget = ({ data, loading = false }: PortfolioWidgetProps) => {
  if (loading) return <PortfolioWidgetSkeleton />;
  if (!data) return <div className="text-500">No portfolio data available.</div>;

  return (
    <div className="grid">
      {CARD_CONFIG.map(({ key, title, icon, color }) => (
        <div key={key} className="col-12 sm:col-6 lg:col-3">
          <div className="surface-card shadow-1 p-3 border-round-xl flex align-items-center justify-content-between">
            <div>
              <span className="text-500 font-medium text-sm block mb-1">{title}</span>
              <span className={`text-2xl font-bold text-${color}-600`}>{data[key] ?? 0}</span>
            </div>
            <div
              className={`bg-${color}-100 border-round flex align-items-center justify-content-center flex-shrink-0`}
              style={{ width: '2.5rem', height: '2.5rem' }}
            >
              <i className={`pi ${icon} text-${color}-600 text-xl`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};