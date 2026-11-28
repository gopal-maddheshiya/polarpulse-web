import React, { useState, useEffect } from 'react'
import {
  Activity, Ship, ShieldCheck, Sparkles, History, Layers,
  Compass, Bookmark, Star, Trash2, Printer, FileText, Download,
  UserCheck, RotateCcw, Share2, PlusCircle, CheckCircle2, ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { AnalysisRun } from '../data/sampleRuns'
import {
  fetchAllRuns, deleteAnalysisRun, toggleStarRun, resetToDemoRuns
} from '../lib/historyService'
import { exportRunToJSON, exportRunToMarkdown, exportRunToPrintablePDF } from '../lib/exportUtils'
import TelemetryAuditor from '../components/analytics/TelemetryAuditor'
import LogisticsPlanner from '../components/analytics/LogisticsPlanner'
import ComplianceInspector from '../components/analytics/ComplianceInspector'
import SynthesisCommunicator from '../components/analytics/SynthesisCommunicator'
import RunComparisonModal from '../components/analytics/RunComparisonModal'
import SEO from '../components/SEO'
import { cn } from '../lib/utils'

type ActiveModule = 'telemetry' | 'logistics' | 'compliance' | 'synthesis' | 'history'

export default function AnalyticsConsole() {
  const { user, isGuest, loginAsGuest, switchPersona } = useAuth()
  const { isHindi } = useLanguage()

  const [activeModule, setActiveModule] = useState<ActiveModule>('telemetry')
  const [runs, setRuns] = useState<AnalysisRun[]>([])
  const [loadingRuns, setLoadingRuns] = useState(true)
  const [historyFilter, setHistoryFilter] = useState<'all' | 'starred'>('all')

  // Run Comparison state
  const [comparisonTarget, setComparisonTarget] = useState<AnalysisRun | null>(null)
  const [showComparisonModal, setShowComparisonModal] = useState(false)

  // Load runs on mount and listen to storage events
  const loadRuns = async () => {
    setLoadingRuns(true)
    const list = await fetchAllRuns()
    setRuns(list)
    setLoadingRuns(false)
  }

  useEffect(() => {
    loadRuns()

    const handleRunSaved = () => loadRuns()
    const handleRunDeleted = () => loadRuns()
    const handleReset = () => loadRuns()

    window.addEventListener('polaris:run-saved', handleRunSaved)
    window.addEventListener('polaris:run-deleted', handleRunDeleted)
    window.addEventListener('polaris:history-reset', handleReset)

    return () => {
      window.removeEventListener('polaris:run-saved', handleRunSaved)
      window.removeEventListener('polaris:run-deleted', handleRunDeleted)
      window.removeEventListener('polaris:history-reset', handleReset)
    }
  }, [])

  const handleToggleStar = async (runId: string) => {
    await toggleStarRun(runId)
    loadRuns()
  }

  const handleDeleteRun = async (runId: string) => {
    if (confirm('Are you sure you want to delete this analysis run from your history?')) {
      await deleteAnalysisRun(runId)
      loadRuns()
    }
  }

  const handleResetDemoData = () => {
    if (confirm('Reset history to the official 4 SIH 2026 sample jury runs?')) {
      resetToDemoRuns()
      loadRuns()
    }
  }

  const openComparisonWithRun = (run: AnalysisRun) => {
    setComparisonTarget(run)
    setShowComparisonModal(true)
  }

  const filteredRuns = runs.filter(r => (historyFilter === 'starred' ? r.isStarred : true))

  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-16 px-3 sm:px-6 lg:px-8 max-w-[1560px] mx-auto w-full space-y-6">
      <SEO
        title="Polaris Intelligence & Operations Console | MoES / NCPOR"
        description="Unified SaaS multi-module analytics suite for polar telemetry auditing, fleet logistics, Antarctic treaty compliance, and automated AI science synthesis."
        canonical="https://polaris-sih2026.vercel.app/analytics"
      />

      {/* Top Banner / Jury Onboarding Header */}
      <div className="bg-gradient-to-r from-sky-900 via-slate-900 to-[#07131e] text-white p-6 sm:p-8 rounded-3xl border border-sky-500/30 shadow-xl relative overflow-hidden">
        {/* Ambient Aurora glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                SaaS Intelligence Suite · SIH Problem ID: 26063
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                ⚡ 1-Click Jury Demo Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              POLARIS Intelligence & Operations Console
            </h1>
            <p className="text-xs sm:text-sm text-sky-200/80 max-w-3xl leading-relaxed">
              Unified analytical suite for India's sovereign polar outposts. Audit live cryospheric telemetry, evaluate Arc7 icebreaker logistics, inspect Antarctic Treaty (Madrid Protocol) compliance, and generate multi-channel dissemination briefs.
            </p>
          </div>

          {/* Active User / Persona Switcher Card */}
          <div className="bg-white/10 dark:bg-slate-950/40 backdrop-blur-md p-4 rounded-2xl border border-sky-400/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 self-start lg:self-auto min-w-[280px]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 grid place-items-center text-white font-bold text-base shadow-sm">
                {user?.name ? user.name[0] : 'J'}
              </div>
              <div className="leading-tight">
                <div className="font-bold text-sm text-white flex items-center gap-1.5">
                  <span>{user?.name || 'Dr. Rajesh Sharma'}</span>
                  <span className="text-[10px] bg-cyan-500/30 text-cyan-200 px-1.5 py-0.2 rounded font-mono">
                    GUEST
                  </span>
                </div>
                <div className="text-[11px] text-sky-300 font-medium">
                  {user?.role || 'Lead Cryosphere Investigator'}
                </div>
              </div>
            </div>

            {/* Persona Switcher Quick Dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={
                  user?.role?.includes('Atmospheric')
                    ? 'scientist'
                    : user?.role?.includes('Fleet')
                    ? 'logistics'
                    : user?.role?.includes('Legal')
                    ? 'treaty'
                    : 'scientist'
                }
                onChange={e => switchPersona(e.target.value as any)}
                className="text-xs bg-slate-900/90 text-sky-200 border border-sky-400/30 rounded-xl px-2.5 py-1.5 font-medium"
              >
                <option value="scientist">Dr. Sharma (Atmospheric Lead)</option>
                <option value="logistics">Cdr. Rawat (Icebreaker Logistics)</option>
                <option value="treaty">Amb. Narayanan (Treaty Legal)</option>
                <option value="student">Aarav (Outreach Fellow)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Console Quick Metrics Ribbon */}
        <div className="mt-6 pt-4 border-t border-sky-400/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-sky-300">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>4 Sovereign Outposts Linked</span>
          </div>
          <div className="flex items-center gap-2 text-sky-300">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Downlink: Sub-Second Latency</span>
          </div>
          <div className="flex items-center gap-2 text-sky-300">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Madrid Protocol Annex I–VI</span>
          </div>
          <div className="flex items-center gap-2 text-sky-300">
            <History className="w-4 h-4 text-teal-400" />
            <span>{runs.length} Saved Audit Runs</span>
          </div>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/80 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveModule('telemetry')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all',
              activeModule === 'telemetry'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-sky-200/60 dark:border-slate-800'
            )}
          >
            <Activity className="w-4 h-4" />
            <span>Telemetry & Climate Auditor</span>
          </button>

          <button
            onClick={() => setActiveModule('logistics')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all',
              activeModule === 'logistics'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-sky-200/60 dark:border-slate-800'
            )}
          >
            <Ship className="w-4 h-4" />
            <span>Fleet & Logistics Planner</span>
          </button>

          <button
            onClick={() => setActiveModule('compliance')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all',
              activeModule === 'compliance'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-sky-200/60 dark:border-slate-800'
            )}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Treaty Compliance Inspector</span>
          </button>

          <button
            onClick={() => setActiveModule('synthesis')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all',
              activeModule === 'synthesis'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-sky-200/60 dark:border-slate-800'
            )}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Science Synthesis</span>
          </button>

          <button
            onClick={() => setActiveModule('history')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all',
              activeModule === 'history'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                : 'bg-white/80 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-sky-200/60 dark:border-slate-800'
            )}
          >
            <History className="w-4 h-4" />
            <span>Audit History ({runs.length})</span>
          </button>
        </div>

        {/* Right Tools: Compare Runs & Reset Demo */}
        <div className="flex items-center gap-2">
          {runs.length >= 2 && (
            <button
              onClick={() => {
                setComparisonTarget(runs[0])
                setShowComparisonModal(true)
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-850 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-sky-200 dark:border-slate-700 flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Compare 2 Runs</span>
            </button>
          )}

          <button
            onClick={handleResetDemoData}
            title="Reset history to original 4 SIH 2026 sample runs"
            className="p-2 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white border border-sky-200 dark:border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Module Content Switcher */}
      <div className="transition-all duration-300">
        {activeModule === 'telemetry' && (
          <TelemetryAuditor
            onCompareRequest={openComparisonWithRun}
            onRunSaved={() => loadRuns()}
          />
        )}

        {activeModule === 'logistics' && (
          <LogisticsPlanner
            onCompareRequest={openComparisonWithRun}
            onRunSaved={() => loadRuns()}
          />
        )}

        {activeModule === 'compliance' && (
          <ComplianceInspector
            onCompareRequest={openComparisonWithRun}
            onRunSaved={() => loadRuns()}
          />
        )}

        {activeModule === 'synthesis' && (
          <SynthesisCommunicator
            onCompareRequest={openComparisonWithRun}
            onRunSaved={() => loadRuns()}
          />
        )}

        {activeModule === 'history' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/80 dark:bg-slate-900/80 p-4 rounded-2xl border border-sky-200/80 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Archived Mission Audits & Runs ({filteredRuns.length})
                </h3>
                <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                  <button
                    onClick={() => setHistoryFilter('all')}
                    className={cn(
                      'px-2.5 py-1 rounded-md font-medium',
                      historyFilter === 'all'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    )}
                  >
                    All Runs
                  </button>
                  <button
                    onClick={() => setHistoryFilter('starred')}
                    className={cn(
                      'px-2.5 py-1 rounded-md font-medium flex items-center gap-1',
                      historyFilter === 'starred'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    )}
                  >
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>Starred Only</span>
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                Persistent in local browser database and synchronized with Supabase PostgreSQL.
              </div>
            </div>

            {/* Runs List */}
            {filteredRuns.length === 0 ? (
              <div className="text-center py-16 bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-sky-200/60 dark:border-slate-800 space-y-3">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No saved runs found in this filter view.
                </p>
                <button
                  onClick={handleResetDemoData}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 text-white"
                >
                  Restore 4 Sample Jury Runs
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {filteredRuns.map(r => (
                  <div
                    key={r.id}
                    className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 hover:border-cyan-400 dark:hover:border-cyan-500 transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                          {r.moduleName}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          {new Date(r.createdAt).toLocaleString()}
                        </span>
                        <button
                          onClick={() => handleToggleStar(r.id)}
                          className="text-slate-400 hover:text-amber-500 transition-colors p-0.5"
                          title="Star this run"
                        >
                          <Star
                            className={cn(
                              'w-4 h-4',
                              r.isStarred
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-400 hover:text-amber-500'
                            )}
                          />
                        </button>
                      </div>

                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        {r.title}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {r.executiveSummary}
                      </p>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-3 pt-1">
                        <span>Outpost: <strong>{r.stationOrRegion}</strong></span>
                        <span>Directives: <strong>{r.recommendations.length} Actions</strong></span>
                      </div>
                    </div>

                    {/* Right side Score & Actions */}
                    <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
                      <div className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center min-w-[85px]">
                        <div className="text-xl font-bold font-mono text-cyan-600 dark:text-cyan-400 leading-none">
                          {r.score}
                          <span className="text-xs font-normal opacity-70">/100</span>
                        </div>
                        <div className="text-[9px] font-mono uppercase text-slate-500 mt-0.5">
                          {r.scoreStatus}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openComparisonWithRun(r)}
                          title="Compare with another run"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        </button>
                        <button
                          onClick={() => exportRunToPrintablePDF(r)}
                          title="Print official PDF report"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          <Printer className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        </button>
                        <button
                          onClick={() => exportRunToMarkdown(r)}
                          title="Export Markdown"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        </button>
                        <button
                          onClick={() => exportRunToJSON(r)}
                          title="Export JSON"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        </button>
                        <button
                          onClick={() => handleDeleteRun(r.id)}
                          title="Delete run"
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 hover:text-rose-600 text-slate-400 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comparison Modal */}
      {showComparisonModal && (
        <RunComparisonModal
          initialRunA={comparisonTarget || runs[0]}
          allRuns={runs}
          onClose={() => setShowComparisonModal(false)}
        />
      )}
    </div>
  )
}
