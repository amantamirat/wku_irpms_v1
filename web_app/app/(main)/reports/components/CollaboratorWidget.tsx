'use client';

import { ReactNode, useMemo } from 'react';
import { Skeleton } from 'primereact/skeleton';

import { ICollaboratorReport } from '../models/report.types';

interface Props {
  data: ICollaboratorReport | null | undefined;
  loading?: boolean;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : 0;

const pct = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

const tint = (color: string, amount: number) =>
  `color-mix(in srgb, ${color} ${amount}%, transparent)`;

const PRIMARY = 'var(--primary-color)';

const COLORS = {
  verified: '#22c55e',
  pending: '#f59e0b',
  declined: '#ef4444',
  lead: '#8b5cf6',
  coInvestigator: '#06b6d4',
  withCollaborators: '#3b82f6',
  withoutCollaborators: '#cbd5e1',
};

const STATUS_COLORS: Record<string, string> = {
  verified: COLORS.verified,
  pending: COLORS.pending,
  declined: COLORS.declined,
};

const statusColor = (status: string) =>
  STATUS_COLORS[String(status).toLowerCase()] ?? '#94a3b8';

const titleCase = (s: string) =>
  String(s)
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

interface Segment {
  label: string;
  value: number;
  color: string;
}

/** One bar split into proportional segments, with a legend. */
function SegmentBar({
  segments,
  onDark = false,
  height = '0.75rem',
}: {
  segments: Segment[];
  onDark?: boolean;
  height?: string;
}) {
  const sum = segments.reduce((s, x) => s + x.value, 0);
  const label = segments
    .map((s) => `${s.label}: ${s.value} (${pct(s.value, sum)}%)`)
    .join(', ');

  return (
    <div>
      <div
        role="img"
        aria-label={label}
        className="flex overflow-hidden"
        style={{
          height,
          borderRadius: height,
          gap: '2px',
          background: onDark ? 'rgba(255,255,255,0.18)' : 'var(--surface-200)',
        }}
      >
        {sum > 0 &&
          segments
            .filter((s) => s.value > 0)
            .map((s) => (
              <div
                key={s.label}
                title={`${s.label}: ${s.value}`}
                style={{
                  width: `${(s.value / sum) * 100}%`,
                  background: s.color,
                  transition: 'width 0.4s ease',
                }}
              />
            ))}
      </div>

      <div className="flex flex-wrap gap-3 mt-3">
        {segments.map((s) => (
          <span
            key={s.label}
            className="flex align-items-center gap-2 text-sm"
            style={{ opacity: onDark ? 0.92 : 1 }}
          >
            <span
              className="border-circle inline-block"
              style={{ width: '0.6rem', height: '0.6rem', background: s.color }}
            />
            <span className={onDark ? '' : 'text-color-secondary'}>{s.label}</span>
            <span className={onDark ? 'font-semibold' : 'font-semibold text-900'}>
              {s.value.toLocaleString()}
              <span className="font-normal ml-1" style={{ opacity: 0.7 }}>
                {pct(s.value, sum)}%
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** A single filled bar, value relative to a max. */
function FillBar({ value, max, color }: { value: number; max: number; color: string }) {
  return (
    <div
      className="overflow-hidden"
      style={{ height: '0.55rem', borderRadius: '0.55rem', background: 'var(--surface-200)' }}
    >
      <div
        style={{
          width: `${max > 0 ? (value / max) * 100 : 0}%`,
          height: '100%',
          background: color,
          borderRadius: '0.55rem',
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  );
}

function Block({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="surface-card border-1 surface-border border-round-2xl p-4 h-full">
      <h4 className="m-0 text-900 font-semibold text-lg">{title}</h4>
      {hint ? (
        <p className="m-0 mt-1 mb-4 text-sm text-color-secondary">{hint}</p>
      ) : (
        <div className="mb-4" />
      )}
      {children}
    </section>
  );
}

function Empty({ text = 'No data available' }: { text?: string }) {
  return (
    <div className="flex flex-column align-items-center justify-content-center py-5 text-500">
      <i className="pi pi-inbox text-3xl mb-2" />
      <span className="text-sm">{text}</span>
    </div>
  );
}

/** Ranked list with a fill bar per row. */
function RankedList({
  items,
  total,
  maxHeight = '26rem',
}: {
  items: { name: string; count: number }[];
  total: number;
  maxHeight?: string;
}) {
  if (items.length === 0) return <Empty />;
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <ol className="list-none m-0 p-0 pr-2" style={{ maxHeight, overflowY: 'auto' }}>
      {items.map((c, i) => (
        <li key={`${c.name}-${i}`} className="flex align-items-center gap-3 py-2">
          <span
            className="flex-shrink-0 text-right text-sm font-medium"
            style={{
              width: '1.75rem',
              color: i === 0 ? PRIMARY : 'var(--text-color-secondary)',
            }}
          >
            {i + 1}
          </span>

          <div className="flex-1 min-w-0">
            <div className="flex justify-content-between align-items-baseline gap-3 mb-2">
              <span
                className="font-medium text-900 white-space-nowrap overflow-hidden text-overflow-ellipsis"
                title={c.name}
              >
                {c.name}
              </span>
              <span className="flex-shrink-0 text-900 font-semibold">
                {c.count.toLocaleString()}
                <span className="text-color-secondary font-normal text-sm ml-2">
                  {pct(c.count, total)}%
                </span>
              </span>
            </div>
            <FillBar value={c.count} max={max} color={i === 0 ? PRIMARY : tint(PRIMARY, 55)} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-column gap-4">
      <Skeleton height="13rem" borderRadius="20px" />
      <div className="grid">
        {[1, 2, 3].map((i) => (
          <div key={i} className="col-12 lg:col-4">
            <Skeleton height="11rem" borderRadius="16px" />
          </div>
        ))}
      </div>
      <div className="grid">
        <div className="col-12 xl:col-6">
          <Skeleton height="20rem" borderRadius="16px" />
        </div>
        <div className="col-12 xl:col-6">
          <Skeleton height="20rem" borderRadius="16px" />
        </div>
      </div>
      <div className="grid">
        <div className="col-12 xl:col-6">
          <Skeleton height="20rem" borderRadius="16px" />
        </div>
        <div className="col-12 xl:col-6">
          <Skeleton height="20rem" borderRadius="16px" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Widget                                                              */
/* ------------------------------------------------------------------ */

export function CollaboratorWidget({ data, loading }: Props) {
  // Accept a wrapped response ({ data: {...} }) as well as a bare report
  const report = useMemo<ICollaboratorReport | null>(() => {
    const raw: any = data;
    const candidate =
      raw && typeof raw.totalCollaborations !== 'number' && raw.data ? raw.data : raw;

    if (!candidate || typeof candidate.totalCollaborations !== 'number') return null;
    return candidate as ICollaboratorReport;
  }, [data]);

  const statuses = useMemo(
    () =>
      [...(report?.byStatus ?? [])]
        .map((s) => ({ name: titleCase(s.status || 'Unknown'), raw: String(s.status), count: num(s.count) }))
        .sort((a, b) => b.count - a.count),
    [report]
  );

  const roles = useMemo(
    () =>
      [...(report?.byRole ?? [])]
        .map((r) => ({ name: titleCase(r.role || 'Unknown'), count: num(r.count) }))
        .sort((a, b) => b.count - a.count),
    [report]
  );

  const colleges = useMemo(
    () =>
      [...(report?.byCollege ?? [])]
        .map((c) => ({ name: c.college || 'Unknown', count: num(c.count) }))
        .sort((a, b) => b.count - a.count),
    [report]
  );

  const departments = useMemo(
    () =>
      [...(report?.byDepartment ?? [])]
        .map((d) => ({ name: d.department || 'Unknown', count: num(d.count) }))
        .sort((a, b) => b.count - a.count),
    [report]
  );

  const projects = useMemo(
    () =>
      [...(report?.byProject ?? [])]
        .map((p) => ({ name: p.project || 'Unknown', count: num(p.count) }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 24),
    [report]
  );

  if (loading) return <LoadingState />;
  if (!report) return <Empty text="No collaborator report data" />;

  const totalCollaborations = num(report.totalCollaborations);
  const totalCollaborators = num(report.totalCollaborators);
  const withCollab = num(report.projectsWithCollaborators);
  const withoutCollab = num(report.projectsWithoutCollaborators);

  const pending = num(report.pendingCollaborations);
  const verified = num(report.verifiedCollaborations);
  const declined = num(report.declinedCollaborations);

  const leadCollaborators = num(report.leadCollaborators);
  const coInvestigators = num(report.coInvestigators);

  const avgCollabPerProject = num(report.averageCollaboratorsPerProject);
  const avgProjectsPerCollab = num(report.averageProjectsPerCollaborator);

  const totalProjects = withCollab + withoutCollab;
  const maxRole = Math.max(...roles.map((r) => r.count), 1);

  return (
    <div className="flex flex-column gap-4">
      {/* HERO */}
      <section
        className="border-round-2xl p-4 md:p-5 text-white relative overflow-hidden"
        style={{
          background: `linear-gradient(120deg, ${PRIMARY} 0%, color-mix(in srgb, ${PRIMARY} 55%, #0b1020) 100%)`,
        }}
      >
        {/* soft decorative rings */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: '-5rem',
            top: '-5rem',
            width: '18rem',
            height: '18rem',
            borderRadius: '50%',
            border: '2rem solid rgba(255,255,255,0.07)',
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute',
            right: '6rem',
            bottom: '-7rem',
            width: '13rem',
            height: '13rem',
            borderRadius: '50%',
            border: '1.5rem solid rgba(255,255,255,0.05)',
          }}
        />

        <div className="relative flex flex-column lg:flex-row lg:align-items-end justify-content-between gap-4">
          <div>
            <span className="text-sm" style={{ opacity: 0.8 }}>
              Total collaborations
            </span>
            <div className="font-bold line-height-1 mt-2" style={{ fontSize: '4rem' }}>
              {totalCollaborations.toLocaleString()}
            </div>
            <span className="text-sm" style={{ opacity: 0.8 }}>
              from {totalCollaborators.toLocaleString()}{' '}
              {totalCollaborators === 1 ? 'collaborator' : 'collaborators'}
            </span>
          </div>

          <div className="flex flex-wrap gap-5">
            {[
              {
                value: withCollab.toLocaleString(),
                label: 'Projects with collaborators',
              },
              {
                value: verified.toLocaleString(),
                label: 'Verified collaborations',
              },
              {
                value: avgCollabPerProject.toFixed(2),
                label: 'Collaborators per project',
              },
              {
                value: avgProjectsPerCollab.toFixed(2),
                label: 'Projects per collaborator',
              },
            ].map((s) => (
              <div key={s.label} style={{ maxWidth: '10rem' }}>
                <div className="text-3xl font-semibold">{s.value}</div>
                <div className="text-sm mt-1" style={{ opacity: 0.8 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-5">
          <SegmentBar
            onDark
            height="0.9rem"
            segments={[
              { label: 'Verified', value: verified, color: COLORS.verified },
              { label: 'Pending', value: pending, color: COLORS.pending },
              { label: 'Declined', value: declined, color: COLORS.declined },
            ]}
          />
        </div>
      </section>

      {/* SUMMARY BLOCKS */}
      <div className="grid">
        <div className="col-12 lg:col-4">
          <Block title="Project coverage" hint="Projects that have at least one collaborator">
            <SegmentBar
              height="1.1rem"
              segments={[
                {
                  label: 'With collaborators',
                  value: withCollab,
                  color: COLORS.withCollaborators,
                },
                {
                  label: 'Without collaborators',
                  value: withoutCollab,
                  color: COLORS.withoutCollaborators,
                },
              ]}
            />
            <div className="mt-4 pt-3 border-top-1 surface-border flex justify-content-between align-items-baseline">
              <span className="text-sm text-color-secondary">Total projects</span>
              <span className="text-900 font-semibold">{totalProjects.toLocaleString()}</span>
            </div>
          </Block>
        </div>

        <div className="col-12 lg:col-4">
          <Block title="Role in projects" hint="Unique members by collaboration role">
            <div className="flex flex-column gap-4">
              {[
                { label: 'Lead collaborators', value: leadCollaborators, color: COLORS.lead },
                {
                  label: 'Co-investigators',
                  value: coInvestigators,
                  color: COLORS.coInvestigator,
                },
              ].map((r) => (
                <div key={r.label}>
                  <div className="flex justify-content-between align-items-baseline mb-2">
                    <span className="text-700 font-medium">{r.label}</span>
                    <span className="text-900 font-semibold">
                      {r.value.toLocaleString()}
                      <span className="text-color-secondary font-normal text-sm ml-2">
                        {pct(r.value, totalCollaborators)}%
                      </span>
                    </span>
                  </div>
                  <FillBar value={r.value} max={totalCollaborators} color={r.color} />
                </div>
              ))}
            </div>
          </Block>
        </div>

        <div className="col-12 lg:col-4">
          <Block title="Status" hint="Collaboration requests by status">
            {statuses.length === 0 ? (
              <Empty />
            ) : (
              <div className="flex flex-column gap-4">
                {statuses.map((s) => (
                  <div key={s.raw}>
                    <div className="flex justify-content-between align-items-baseline mb-2">
                      <span className="text-700 font-medium">{s.name}</span>
                      <span className="text-900 font-semibold">
                        {s.count.toLocaleString()}
                        <span className="text-color-secondary font-normal text-sm ml-2">
                          {pct(s.count, totalCollaborations)}%
                        </span>
                      </span>
                    </div>
                    <FillBar
                      value={s.count}
                      max={totalCollaborations}
                      color={statusColor(s.raw)}
                    />
                  </div>
                ))}
              </div>
            )}
          </Block>
        </div>
      </div>

      {/* COLLEGES + DEPARTMENTS */}
      <div className="grid">
        <div className="col-12 xl:col-6">
          <Block title="Collaborators by college" hint="Institutional affiliation">
            <RankedList items={colleges} total={totalCollaborators} />
          </Block>
        </div>

        <div className="col-12 xl:col-6">
          <Block title="Collaborators by department" hint="Departments across all colleges">
            <RankedList items={departments} total={totalCollaborators} />
          </Block>
        </div>
      </div>

      {/* ROLES + PROJECTS */}
      <div className="grid">
        <div className="col-12 xl:col-5">
          <Block title="Roles" hint="Larger and darker means more collaborators">
            {roles.length === 0 ? (
              <Empty />
            ) : (
              <div className="flex flex-wrap gap-2 align-items-center">
                {roles.map((r) => {
                  const weight = r.count / maxRole;
                  return (
                    <span
                      key={r.name}
                      className="inline-flex align-items-center gap-2 border-round-3xl text-900"
                      title={`${r.name}: ${r.count}`}
                      style={{
                        fontSize: `${0.85 + weight * 0.55}rem`,
                        padding: `${0.3 + weight * 0.2}rem ${0.8 + weight * 0.3}rem`,
                        background: tint(PRIMARY, 8 + Math.round(weight * 24)),
                        border: `1px solid ${tint(PRIMARY, 20 + Math.round(weight * 30))}`,
                      }}
                    >
                      {r.name}
                      <span
                        className="font-semibold"
                        style={{ color: PRIMARY, fontSize: '0.8em' }}
                      >
                        {r.count}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </Block>
        </div>

        <div className="col-12 xl:col-7">
          <Block title="Top projects" hint="Projects with the most collaborators">
            <RankedList
              items={projects}
              total={totalCollaborations}
              maxHeight="22rem"
            />
          </Block>
        </div>
      </div>
    </div>
  );
}