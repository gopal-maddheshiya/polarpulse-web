import React, { useState } from 'react'
import {
  ShieldAlert, CheckCircle2, AlertTriangle, Copy, Check, Download,
  Printer, FileText, Code2, Sparkles, Bookmark, Share2, Compass
} from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import {
  exportRunToJSON, exportRunToMarkdown, exportRunToPrintablePDF,
  exportRunToCSV, copySnippetToClipboard
} from '../../lib/exportUtils'
import { saveAnalysisRun } from '../../lib/historyService'
import { cn } from '../../lib/utils'

interface ActionableOutputViewerProps {
  run: AnalysisRun
  onCompareRequest?: (run: AnalysisRun) => void
  onRunUpdated?: (run: AnalysisRun) => void
}

export default function ActionableOutputViewer({
  run,
  onCompareRequest,
  onRunUpdated,
}: ActionableOutputViewerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleCopy = async (key: string, content: string) => {
    const ok = await copySnippetToClipboard(content)
    if (ok) {
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    }
  }

  const handleSaveToHistory = async () => {
    await saveAnalysisRun(run)
    setSaveSuccess(true)
    if (onRunUpdated) onRunUpdated(run)
    setTimeout(() => setSaveSuccess(false), 2500)
  }

  const getScoreBadgeStyles = (status: AnalysisRun['scoreStatus']) => {
    switch (status) {
      case 'optimal':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      case 'good':
        return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
      case 'warning':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
      case 'critical':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
      default:
        return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Top HUD Header & Quick Actions */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 font-semibold border border-cyan-200 dark:border-cyan-800">
                {run.moduleName}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {new Date(run.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight">
              {run.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>{run.stationOrRegion}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">Investigator: {run.author}</span>
            </p>
          </div>

          {/* Health Score Gauge Box */}
          <div className="flex items-center gap-4 self-start lg:self-auto">
            <div className={cn('px-4 py-3 rounded-2xl border flex items-center gap-3', getScoreBadgeStyles(run.scoreStatus))}>
              <div className="text-3xl font-black font-mono tracking-tighter">
                {run.score}
                <span className="text-xs font-normal opacity-70">/100</span>
              </div>
              <div className="text-left leading-tight">
                <div className="text-[10px] font-mono uppercase font-bold tracking-wider">
                  Health Index
                </div>
                <div className="text-xs font-semibold">{run.scoreLabel}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="mt-5 pt-4 border-t border-sky-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSaveToHistory}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-xs',
                saveSuccess
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-500'
              )}
            >
              {saveSuccess ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{saveSuccess ? 'Saved to History' : 'Save Run to History'}</span>
            </button>

            {onCompareRequest && (
              <button
                onClick={() => onCompareRequest(run)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-sky-200 dark:border-slate-700 transition-all shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span>Compare with Past Run</span>
              </button>
            )}
          </div>

          {/* Export Buttons (JSON, Markdown, Print/PDF, CSV) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => exportRunToPrintablePDF(run)}
              title="Print official report or save as PDF"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
            >
              <Printer className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={() => exportRunToMarkdown(run)}
              title="Export as GitHub Flavored Markdown"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Markdown</span>
            </button>
            <button
              onClick={() => exportRunToJSON(run)}
              title="Export raw structured JSON"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>JSON</span>
            </button>
            <button
              onClick={() => exportRunToCSV(run)}
              title="Export telemetry metrics as CSV"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Executive Summary */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            Executive Synthesis & In-Situ Diagnosis
          </h3>
          <button
            onClick={() => handleCopy('summary', run.executiveSummary)}
            className="text-xs text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 flex items-center gap-1"
          >
            {copiedKey === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'summary' ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 bg-sky-50/60 dark:bg-slate-850/60 p-4 rounded-xl border border-sky-100 dark:border-slate-800">
          {run.executiveSummary}
        </p>
      </div>

      {/* 3. Telemetry Ingestion & Metrics Grid */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
          Key Downlink Metrics & Variance Analysis
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {run.metrics.map(m => (
            <div
              key={m.key}
              className="bg-slate-50 dark:bg-slate-850/90 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1.5"
            >
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {m.label}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                  {m.value}
                </span>
                {m.unit && <span className="text-xs text-slate-500 dark:text-slate-400">{m.unit}</span>}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">
                  Base: {m.baseline !== undefined ? `${m.baseline}${m.unit ? ' ' + m.unit : ''}` : 'N/A'}
                </span>
                <span
                  className={cn(
                    'font-mono font-semibold px-1.5 py-0.2 rounded text-[10px]',
                    m.status === 'optimal'
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : m.status === 'warning'
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      : m.status === 'critical'
                      ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  )}
                >
                  {m.changePercent !== undefined ? `${m.changePercent > 0 ? '+' : ''}${m.changePercent}%` : m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Detected Anomalies & Critical Findings */}
      {run.findings.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Detected Anomalies & Diagnostic Findings
          </h3>
          <div className="space-y-3">
            {run.findings.map(f => (
              <div
                key={f.id}
                className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-xl p-4 flex flex-col md:flex-row md:items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {f.parameter}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-200/80 dark:bg-amber-900/80 text-amber-900 dark:text-amber-200 font-bold">
                      {f.severity} severity
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {f.description}
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    Method: {f.detectionMethod}
                  </div>
                </div>
                <div className="bg-white/80 dark:bg-slate-900/80 px-3 py-2 rounded-lg border border-amber-200/60 dark:border-amber-900/40 text-xs font-mono shrink-0">
                  <div className="text-slate-500 dark:text-slate-400 text-[10px]">OBSERVED</div>
                  <div className="font-bold text-amber-700 dark:text-amber-300">{f.observed}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Base: {f.climatologicalBaseline}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Prioritized Actionable Recommendations */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            Prioritized Action Directives & Field Protocols
          </h3>
          <button
            onClick={() => {
              const fullRecs = run.recommendations
                .map(r => `[${r.priority}] ${r.title}\nDirective: ${r.action}\nResponsible: ${r.responsibleParty}\nTimeframe: ${r.timeframe}\nImpact: ${r.mitigationImpact}\n`)
                .join('\n')
              handleCopy('all-recs', fullRecs)
            }}
            className="text-xs text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 flex items-center gap-1"
          >
            {copiedKey === 'all-recs' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'all-recs' ? 'Copied All Directives' : 'Copy All Directives'}</span>
          </button>
        </div>

        <div className="space-y-3.5">
          {run.recommendations.map(r => (
            <div
              key={r.id}
              className={cn(
                'rounded-xl p-4 border transition-all',
                r.priority === 'P0'
                  ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                  : r.priority === 'P1'
                  ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/60'
                  : 'bg-sky-50/40 dark:bg-sky-950/20 border-sky-200 dark:border-sky-900/60'
              )}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-xs font-mono font-black px-2 py-0.5 rounded-md text-white',
                      r.priority === 'P0' ? 'bg-rose-600' : r.priority === 'P1' ? 'bg-amber-600' : 'bg-cyan-600'
                    )}
                  >
                    {r.priority}
                  </span>
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {r.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {r.priorityLabel}
                  </span>
                  <button
                    onClick={() => handleCopy(`rec-${r.id}`, `${r.title}\n${r.action}\nResponsible: ${r.responsibleParty}`)}
                    className="p-1 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    title="Copy Directive"
                  >
                    {copiedKey === `rec-${r.id}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                {r.action}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Responsible Wing:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{r.responsibleParty}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Timeframe:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{r.timeframe}</strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Impact:</span>{' '}
                  <span className="italic text-cyan-700 dark:text-cyan-300">{r.mitigationImpact}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Ready-to-Execute Code Snippet or Dissemination Script */}
      {run.codeSnippet && (
        <div className="bg-slate-950 text-slate-200 rounded-2xl p-5 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                {run.codeSnippet.language} Verification Script
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                ({run.codeSnippet.description})
              </span>
            </div>
            <button
              onClick={() => handleCopy('code', run.codeSnippet!.code)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-300 px-3 py-1 rounded-lg flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'code' ? 'Copied Code' : 'Copy Code'}</span>
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-900/90 font-mono text-xs overflow-x-auto text-sky-200 leading-relaxed border border-slate-800/80">
            <code>{run.codeSnippet.code}</code>
          </pre>
        </div>
      )}
    </div>
  )
}
