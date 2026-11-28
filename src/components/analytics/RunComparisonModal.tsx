import React, { useState } from 'react'
import { X, ArrowRight, Share2, Copy, Check, Download, Layers } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import { compareRuns } from '../../lib/historyService'
import { copySnippetToClipboard } from '../../lib/exportUtils'
import { cn } from '../../lib/utils'

interface RunComparisonModalProps {
  initialRunA?: AnalysisRun
  allRuns: AnalysisRun[]
  onClose: () => void
}

export default function RunComparisonModal({
  initialRunA,
  allRuns,
  onClose,
}: RunComparisonModalProps) {
  const [runAId, setRunAId] = useState<string>(initialRunA?.id || allRuns[0]?.id || '')
  const [runBId, setRunBId] = useState<string>(
    allRuns.find(r => r.id !== (initialRunA?.id || allRuns[0]?.id))?.id || allRuns[0]?.id || ''
  )
  const [copied, setCopied] = useState(false)

  const runA = allRuns.find(r => r.id === runAId) || allRuns[0]
  const runB = allRuns.find(r => r.id === runBId) || allRuns[1] || allRuns[0]

  if (!runA || !runB) return null

  const comp = compareRuns(runA, runB)

  const handleCopyComparison = async () => {
    const text = `POLARIS RUN COMPARISON REPORT
Run A: [${runA.score}/100] ${runA.title} (${new Date(runA.createdAt).toLocaleDateString()})
Run B: [${runB.score}/100] ${runB.title} (${new Date(runB.createdAt).toLocaleDateString()})

SCORE DELTA: ${comp.scoreDelta > 0 ? '+' : ''}${comp.scoreDelta} points

METRICS DIFF:
${comp.metricComparisons.map(m => `• ${m.label}: Run A = ${m.valA} vs Run B = ${m.valB} (Delta: ${m.deltaFormatted || 'N/A'})`).join('\n')}

RECOMMENDATIONS DELTA:
Run A P0 Directives: ${comp.recommendationDelta.p0CountA} | Run B P0 Directives: ${comp.recommendationDelta.p0CountB}`

    const ok = await copySnippetToClipboard(text)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-6 my-auto max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-600/10 dark:bg-cyan-400/10 text-cyan-600 dark:text-cyan-400 grid place-items-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Multi-Run Comparative Telemetry Audit
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare environmental metrics, health indices, and mitigation directives side-by-side.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Run Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <label className="text-xs font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
              Run A (Baseline Run)
            </label>
            <select
              value={runAId}
              onChange={e => setRunAId(e.target.value)}
              className="w-full text-xs font-semibold p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              {allRuns.map(r => (
                <option key={r.id} value={r.id}>
                  [{r.score}/100] {r.title} ({new Date(r.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Station: {runA.stationOrRegion}</span>
              <span className="font-mono font-bold text-cyan-600">{runA.score}/100</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <label className="text-xs font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
              Run B (Comparison Target)
            </label>
            <select
              value={runBId}
              onChange={e => setRunBId(e.target.value)}
              className="w-full text-xs font-semibold p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              {allRuns.map(r => (
                <option key={r.id} value={r.id}>
                  [{r.score}/100] {r.title} ({new Date(r.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Station: {runB.stationOrRegion}</span>
              <span className="font-mono font-bold text-cyan-600">{runB.score}/100</span>
            </div>
          </div>
        </div>

        {/* Delta HUD Banner */}
        <div className="bg-sky-50/80 dark:bg-slate-850/80 p-4 rounded-2xl border border-sky-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'px-3 py-1.5 rounded-xl font-mono text-sm font-bold',
                comp.scoreDelta > 0
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : comp.scoreDelta < 0
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
              )}
            >
              Health Score Δ: {comp.scoreDelta > 0 ? `+${comp.scoreDelta}` : comp.scoreDelta} pts
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {comp.scoreDelta > 0
                ? 'Target run shows improved operational conditions over baseline.'
                : comp.scoreDelta < 0
                ? 'Target run indicates elevated risk or threshold anomalies.'
                : 'Identical health ratings across both runs.'}
            </div>
          </div>
          <button
            onClick={handleCopyComparison}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Report' : 'Copy Comparison'}</span>
          </button>
        </div>

        {/* Metrics Comparison Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Observed Parameter</th>
                <th className="p-3">Run A Reading</th>
                <th className="p-3">Run B Reading</th>
                <th className="p-3">Observed Delta (Δ)</th>
                <th className="p-3">Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {comp.metricComparisons.map(m => (
                <tr key={m.key} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">
                    {m.label}
                  </td>
                  <td className="p-3 font-mono text-slate-700 dark:text-slate-300">
                    {m.valA}{m.unit ? ' ' + m.unit : ''}
                  </td>
                  <td className="p-3 font-mono text-slate-700 dark:text-slate-300">
                    {m.valB}{m.unit ? ' ' + m.unit : ''}
                  </td>
                  <td className="p-3 font-mono font-bold">
                    {m.deltaFormatted ? (
                      <span className={m.delta && m.delta > 0 ? 'text-cyan-600' : 'text-slate-500'}>
                        {m.deltaFormatted}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {m.statusB}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action Directives Delta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200 dark:border-slate-800">
            <div className="font-bold text-slate-900 dark:text-white mb-2">
              Run A Directives Summary
            </div>
            <div className="space-y-1 text-slate-600 dark:text-slate-400">
              <div>Critical P0 Actions: <strong className="text-rose-600">{comp.recommendationDelta.p0CountA}</strong></div>
              <div>Total Directives: <strong>{comp.recommendationDelta.totalRecsA}</strong></div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/60 border border-slate-200 dark:border-slate-800">
            <div className="font-bold text-slate-900 dark:text-white mb-2">
              Run B Directives Summary
            </div>
            <div className="space-y-1 text-slate-600 dark:text-slate-400">
              <div>Critical P0 Actions: <strong className="text-rose-600">{comp.recommendationDelta.p0CountB}</strong></div>
              <div>Total Directives: <strong>{comp.recommendationDelta.totalRecsB}</strong></div>
            </div>
          </div>
        </div>

        {/* Modal Close Button */}
        <div className="text-right pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  )
}
