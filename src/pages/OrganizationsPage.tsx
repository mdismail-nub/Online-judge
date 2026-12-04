import { Building2, Globe } from 'lucide-react';
import { ORGANIZATIONS_CATALOG } from '../data/ecosystem';
import { EmptyState } from '../components/ui/EmptyState';

export function OrganizationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Organizations &amp; Programming Clubs
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Multi-tenant institutional model supporting universities, programming clubs, and training
          centers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {ORGANIZATIONS_CATALOG.map((org) => (
          <div
            key={org.slug}
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-blue-700">{org.category}</span>
              <span className="inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                {org.country}
              </span>
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900">{org.name}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{org.description}</p>
          </div>
        ))}
      </div>

      <EmptyState
        title="Registered organization directory is empty in Phase 1"
        description="Campus club creation, member rosters, and private institutional contests activate once PostgreSQL and backend RBAC are connected in Phase 2."
        icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
      />
    </div>
  );
}
