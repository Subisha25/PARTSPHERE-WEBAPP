import { useState } from 'react';
import { AlertTriangle, Check, Copy, Rocket, Terminal } from 'lucide-react';
import { ENV_VARS } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const LOCAL_STEPS = [
  {
    title: '1. Configure Backend Environment',
    note: 'Critical: Without backend/.env, Laravel silently defaults APP_ENV=production and DB_CONNECTION=sqlite.',
    code: `cd d:\\PARTSPHERE-WEBAPP\\backend
Copy-Item .env.example .env
# Edit .env: set APP_ENV=local, APP_DEBUG=true, DB_CONNECTION=sqlite (or mysql)
# OTP local dev: OTP_SMS_DRIVER=local_test, OTP_ALLOW_LOCAL_TEST=true`,
  },
  {
    title: '2. Install Dependencies, Key, Migrate & Seed',
    note: 'DatabaseSeeder does NOT run CategorySubcategorySeeder — execute both explicitly!',
    code: `composer install
php artisan key:generate
php artisan config:clear
php artisan migrate
php artisan db:seed
php artisan db:seed --class=CategorySubcategorySeeder`,
  },
  {
    title: '3. Start Laravel API Server',
    note: 'Restart php artisan serve whenever backend/.env changes.',
    code: `php artisan serve
# Health Check: http://127.0.0.1:8000/api/v1/health`,
  },
  {
    title: '4. Install & Start React Frontend (Port 5173)',
    note: 'Use http://localhost:5173 (not raw HTTP LAN IP) so LiveCameraCapture getUserMedia() works.',
    code: `cd d:\\PARTSPHERE-WEBAPP\\frontend
npm install
npm run dev`,
  },
];

const PROD_CHECKLIST = [
  'Set APP_ENV=production, APP_DEBUG=false, strong APP_KEY, real APP_URL, FRONTEND_URL & CORS_ALLOWED_ORIGINS.',
  'Use MySQL 8.x (InnoDB), run php artisan migrate --force, create Super Admin via php artisan admin:create --must-change.',
  'Optimize Laravel: composer install --optimize-autoloader --no-dev, config:cache, route:cache, view:cache.',
  'Ensure storage/app/private/documents is writable and NEVER exposed publicly via symlink.',
  'Serve behind HTTPS (required for browser live camera capture) and set upload limits >= 55M for 50 MB videos.',
  'Configure live HTTP SMS OTP gateway (or explicitly evaluate OTP_ALLOW_BYPASS_IN_PRODUCTION).',
  'Configure real SMTP credentials and verify via POST /api/v1/admin/mail/test; run queue:work if MAIL_QUEUE_ENABLED=true.',
];

const TROUBLESHOOTING = [
  ['401 Unauthorized on /auth/login', 'Empty users table or wrong credentials', 'Run php artisan db:seed or php artisan admin:create.'],
  ['APPLICATION IN PRODUCTION on seed', 'Missing backend/.env defaults APP_ENV=production', 'Create backend/.env with APP_ENV=local & run key:generate.'],
  ['Failed to resolve import "leaflet"', 'node_modules missing packages', 'Run npm install inside frontend/ and restart Vite.'],
  ['Missing columns (category_name, subcategory_id)', 'Pending migrations #19 & #20', 'Run php artisan migrate.'],
  ['503 SMS OTP provider not configured', 'OTP_SMS_DRIVER=disabled', 'Set local_test + OTP_ALLOW_LOCAL_TEST=true (dev) or http (prod).'],
  ['Camera blocked in browser', 'Insecure HTTP origin', 'Open via http://localhost:5173 or HTTPS.'],
];

export function DeploymentPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copy = (text: string, idx: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Volume 12"
        title="Deployment & Setup Guide"
        description="Step-by-step local setup, backend & frontend environment variables, dual-seeder execution, production deployment checklist, and troubleshooting."
        breadcrumb={['Deployment']}
      />

      {/* Local Setup */}
      <div className="space-y-4">
        {LOCAL_STEPS.map((s, i) => (
          <div key={s.title} className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text)]">
                <Terminal className="h-4 w-4 text-[#147D72] dark:text-[#35B7A1]" /> {s.title}
              </h2>
              <button
                onClick={() => copy(s.code, i)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] hover:border-[#147D72]"
              >
                {copiedIdx === i ? <><Check className="h-3 w-3 text-[#35B7A1]" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[#8A611C] dark:text-[#D9B77E]">{s.note}</p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#08181f] p-4 font-mono text-[11px] leading-relaxed text-[#35B7A1]">
              {s.code}
            </pre>
          </div>
        ))}
      </div>

      {/* Env Vars */}
      <section className="mt-8 surface-card rounded-3xl p-6">
        <h2 className="font-display mb-4 text-xl font-bold text-[var(--text)]">Environment Variables Reference</h2>
        <div className="divide-y divide-[var(--border)]">
          {ENV_VARS.map((ev) => (
            <div key={ev.group} className="grid gap-2 py-3 text-xs sm:grid-cols-12 sm:gap-4">
              <div className="sm:col-span-2"><StatusPill label={ev.group} tone="petrol" /></div>
              <div className="font-mono text-[11px] text-[var(--text)] sm:col-span-6">{ev.keys}</div>
              <div className="text-[var(--text-muted)] sm:col-span-4">{ev.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Production Checklist */}
      <section className="mt-8 surface-card rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Rocket className="h-5 w-5 text-[#147D72] dark:text-[#35B7A1]" />
          <h2 className="font-display text-xl font-bold text-[var(--text)]">Production Deployment Checklist</h2>
        </div>
        <ul className="space-y-2.5">
          {PROD_CHECKLIST.map((item, i) => (
            <li key={item} className="surface-subtle flex items-start gap-3 rounded-xl px-4 py-3 text-xs text-[var(--text)]">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#147D72] font-mono text-[10px] font-bold text-white">{i + 1}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Troubleshooting */}
      <section className="mt-8 surface-card overflow-x-auto rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[#D9B77E]" />
          <h2 className="font-display text-xl font-bold text-[var(--text)]">Common Troubleshooting</h2>
        </div>
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[#102A35] text-white">
              <th className="rounded-tl-lg px-3 py-2 font-semibold">Symptom / Error</th>
              <th className="px-3 py-2 font-semibold">Cause</th>
              <th className="rounded-tr-lg px-3 py-2 font-semibold">Fix</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {TROUBLESHOOTING.map(([sym, cause, fix]) => (
              <tr key={sym}>
                <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-[var(--text)]">{sym}</td>
                <td className="px-3 py-2.5 text-[var(--text-muted)]">{cause}</td>
                <td className="px-3 py-2.5 text-[var(--text)]">{fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <PrevNextBar />
    </div>
  );
}
