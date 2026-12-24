import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BookOpen, Eye, Printer, X } from 'lucide-react';
import volumes from '../data/volumes.json';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const [activeVol, setActiveVol] = useState<(typeof volumes)[number] | null>(null);

  useEffect(() => {
    const v = params.get('vol');
    if (v) {
      const found = volumes.find((x) => x.number === v);
      if (found) setActiveVol(found);
    }
  }, [params]);

  const openVol = (v: (typeof volumes)[number]) => {
    setActiveVol(v);
    setParams({ vol: v.number });
  };

  const closeVol = () => {
    setActiveVol(null);
    setParams({});
  };

  return (
    <div>
      <PageHeader
        eyebrow="All 14 Volumes"
        title="Documentation Library"
        description="Browse and read every single volume (01–14) of the complete PARTSPHERE specification directly inside this interactive portal."
        breadcrumb={['Documentation Library']}
        badge="14 Volumes"
      />

      {/* Honest Download Availability Note */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#D9B77E]/45 bg-[#D9B77E]/12 p-4 text-xs leading-relaxed text-[var(--text)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8A611C] dark:text-[#D9B77E]" />
        <div>
          <strong>Source File Download Note:</strong> No external <code>.docx</code> file is currently stored inside the workspace root, so no fake download button is shown.
          All 14 volumes are readable in full below, and you can use <strong>Print / Save as PDF</strong> inside any volume reader.
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {volumes.map((v) => (
          <motion.div
            key={v.id}
            whileHover={{ y: -3 }}
            className="surface-card flex flex-col rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102A35] font-mono text-xs font-extrabold text-[#D9B77E]">
                {v.number}
              </span>
              <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <h2 className="font-display mt-3 text-base font-bold text-[var(--text)]">{v.title}</h2>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-muted)]">{v.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
              <StatusPill label={v.audience} tone="petrol" />
              <span className="text-[10px] text-[var(--text-muted)]">{v.wordCount.toLocaleString()} words • {v.tableCount} tables</span>
            </div>
            <button
              onClick={() => openVol(v)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#147D72] to-[#0F665D] px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110"
            >
              <Eye className="h-3.5 w-3.5" /> Read Full Volume
            </button>
          </motion.div>
        ))}
      </div>

      {/* Reader Modal */}
      <AnimatePresence>
        {activeVol && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#07141a]/75 p-3 backdrop-blur-sm sm:p-6"
            onClick={closeVol}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="surface-card flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[#102A35] px-5 py-4 text-white">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#35B7A1]">Volume {activeVol.number} • {activeVol.audience}</div>
                  <h2 className="truncate font-display text-lg font-extrabold">{activeVol.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print / PDF
                  </button>
                  <button onClick={closeVol} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15" aria-label="Close reader">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <div
                className="vol-reader flex-1 overflow-y-auto px-6 py-6 text-xs leading-relaxed sm:px-8 [&_code]:rounded [&_code]:bg-[var(--bg-subtle)] [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px] [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:border-b [&_h2]:border-[var(--border)] [&_h2]:pb-1.5 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[var(--text)] [&_h3]:mb-1.5 [&_h3]:mt-4 [&_h3]:font-display [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-[#147D72] dark:[&_h3]:text-[#35B7A1] [&_p]:mb-2 [&_p]:text-[var(--text-muted)] [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#08181f] [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[10.5px] [&_pre]:text-[#35B7A1] [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[11px] [&_td]:border [&_td]:border-[var(--border)] [&_td]:px-2.5 [&_td]:py-1.5 [&_td]:align-top [&_th]:border [&_th]:border-[#102A35] [&_th]:bg-[#102A35] [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_th]:text-white [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: activeVol.html }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PrevNextBar />
    </div>
  );
}
