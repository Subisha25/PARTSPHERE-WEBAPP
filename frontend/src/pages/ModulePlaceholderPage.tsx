import { useEffect, useState } from 'react';
import { Database, Layers } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import type { ApiResponse, ModuleStatusItem } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Card, CardContent, CardHeader } from '../components/ui';

export function ModulePlaceholderPage({
  title,
  moduleKey,
  phase,
  isAdmin = true,
}: {
  title: string;
  moduleKey: string;
  phase: number;
  isAdmin?: boolean;
}) {
  const [status, setStatus] = useState<ModuleStatusItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const load = async () => {
      try {
        const res = await api.get<ApiResponse<ModuleStatusItem>>(
          `/admin/module-status/${moduleKey}`,
        );
        if (active) setStatus(res.data.data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Unable to read module schema status.'));
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [moduleKey, isAdmin]);

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">{title}</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Scheduled for Phase {phase} workflow implementation.
            </p>
          </div>
          <Badge variant="champagne" dot>
            Phase {phase} Module
          </Badge>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card>
          <CardHeader
            title="Database Schema Ready"
            description={
              status?.description ||
              `The normalized MySQL tables and RBAC route boundaries for ${title} are already provisioned in Phase 1.`
            }
          />
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-[#E2EAE6] bg-[#F4F7F5]/65 p-4">
              <Layers className="h-5 w-5 text-[#147D72] shrink-0 mt-0.5" />
              <div className="text-xs text-[#243447] leading-relaxed">
                <p className="font-semibold text-[#102A35]">Staged Delivery Policy</p>
                <p className="mt-1">
                  To keep every live action connected to a verified backend API with zero dummy buttons, interactive forms for this module will be delivered in <strong>Phase {phase}</strong>.
                </p>
              </div>
            </div>

            {status && status.tables.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#102A35] mb-2.5 flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5 text-[#147D72]" />
                  Backing Database Tables
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {status.tables.map((table) => (
                    <div
                      key={table.name}
                      className="flex items-center justify-between rounded-lg border border-[#E2EAE6] bg-white px-3.5 py-2.5"
                    >
                      <span className="font-mono text-xs text-[#102A35]">{table.name}</span>
                      <Badge variant={table.exists ? 'emerald' : 'danger'}>
                        {table.exists ? `${table.count} rows` : 'Missing'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
