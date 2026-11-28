import React, { useState } from 'react'
import { ShieldCheck, FileCheck2, AlertCircle, Sliders, CheckCircle2 } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import ActionableOutputViewer from './ActionableOutputViewer'

interface ComplianceInspectorProps {
  onCompareRequest?: (run: AnalysisRun) => void
  onRunSaved?: (run: AnalysisRun) => void
}

export default function ComplianceInspector({
  onCompareRequest,
  onRunSaved,
}: ComplianceInspectorProps) {
  const [station, setStation] = useState<'bharati' | 'maitri'>('bharati')
  const [greywaterEfficiency, setGreywaterEfficiency] = useState(99.2) // %
  const [wasteRetrograde, setWasteRetrograde] = useState(100) // %
  const [wildlifeBufferMeters, setWildlifeBufferMeters] = useState(150) // meters
  const [biosecurityAuditPct, setBiosecurityAuditPct] = useState(100) // %

  const applyPreset = (preset: 'perfect' | 'minor-breach' | 'critical-violation') => {
    if (preset === 'perfect') {
      setGreywaterEfficiency(99.2)
      setWasteRetrograde(100)
      setWildlifeBufferMeters(150)
      setBiosecurityAuditPct(100)
    } else if (preset === 'minor-breach') {
      setGreywaterEfficiency(91.5)
      setWasteRetrograde(94)
      setWildlifeBufferMeters(75)
      setBiosecurityAuditPct(85)
    } else if (preset === 'critical-violation') {
      setGreywaterEfficiency(78.0)
      setWasteRetrograde(80)
      setWildlifeBufferMeters(25)
      setBiosecurityAuditPct(65)
    }
  }

  // Calculate score
  let score = 100
  if (greywaterEfficiency < 95) score -= (95 - greywaterEfficiency) * 1.5
  if (wasteRetrograde < 100) score -= (100 - wasteRetrograde) * 2.0
  if (wildlifeBufferMeters < 100) score -= (100 - wildlifeBufferMeters) * 0.4
  if (biosecurityAuditPct < 90) score -= (90 - biosecurityAuditPct) * 1.2

  const computedScore = Math.max(25, Math.min(100, Math.round(score)))
  const scoreStatus =
    computedScore >= 90 ? 'optimal' : computedScore >= 75 ? 'warning' : 'critical'

  const scoreLabel =
    computedScore >= 90
      ? 'Exemplary Madrid Protocol Compliance'
      : computedScore >= 75
      ? 'Conditional Compliance · Remediation Required'
      : 'Severe Treaty Non-Compliance Alert'

  const currentRun: AnalysisRun = {
    id: `run-compliance-${station}-${Date.now().toString().slice(-6)}`,
    moduleId: 'compliance-inspector',
    moduleName: 'Antarctic Treaty & Environmental Compliance Inspector',
    title: `Madrid Protocol Environmental Audit: ${station === 'bharati' ? 'Bharati Station (ASPA-169)' : 'Maitri Base'}`,
    stationOrRegion: station === 'bharati' ? 'Larsemann Hills (ASPA No. 169)' : 'Schirmacher Oasis',
    createdAt: new Date().toISOString(),
    author: 'Amb. Sunita Narayanan (Legal Advisor & Treaty Inspector)',
    score: computedScore,
    scoreLabel,
    scoreStatus,
    executiveSummary: `Environmental compliance audit conducted under the Protocol on Environmental Protection to the Antarctic Treaty (Madrid Protocol Annex I–VI). Membrane Bio-Reactor (MBR) greywater treatment operates at ${greywaterEfficiency}% purification. Solid waste retrograde rate is verified at ${wasteRetrograde}%. Avian wildlife buffer zone adherence stands at ${wildlifeBufferMeters} meters, and biosecurity non-native propagule exclusion is rated at ${biosecurityAuditPct}%.`,
    inputs: {
      station: station === 'bharati' ? 'Bharati Base' : 'Maitri Base',
      greywaterEfficiency,
      wasteRetrograde,
      wildlifeBufferMeters,
      biosecurityAuditPct,
    },
    metrics: [
      {
        key: 'eia_compliance_score',
        label: 'Madrid Protocol Compliance Score',
        value: computedScore,
        unit: '/100',
        baseline: 85,
        status: scoreStatus,
        changePercent: computedScore - 85,
      },
      {
        key: 'greywater_bod_reduction',
        label: 'Greywater BOD Reduction',
        value: greywaterEfficiency,
        unit: '%',
        baseline: 95.0,
        status: greywaterEfficiency >= 95 ? 'optimal' : 'warning',
      },
      {
        key: 'waste_retrograde_rate',
        label: 'Zero-Waste Landfill Retrograde',
        value: wasteRetrograde,
        unit: '% Retrograde',
        baseline: 100,
        status: wasteRetrograde === 100 ? 'optimal' : 'critical',
      },
      {
        key: 'wildlife_buffer_meters',
        label: 'Faunal Approach Buffer',
        value: wildlifeBufferMeters,
        unit: 'meters',
        baseline: 100,
        status: wildlifeBufferMeters >= 100 ? 'optimal' : 'critical',
      },
    ],
    findings: [
      {
        id: 'find-comp-1',
        parameter: 'Avian & Marine Mammal Sanctuary Adherence',
        observed: `${wildlifeBufferMeters}m separation distance maintained`,
        climatologicalBaseline: '100m minimum international threshold',
        severity: wildlifeBufferMeters < 100 ? 'high' : 'low',
        description:
          wildlifeBufferMeters < 100
            ? 'Vehicle or pedestrian movement encroached within bird nesting periphery.'
            : 'Buffer fully complies with SCAR Scientific Committee recommendations.',
        detectionMethod: 'High-Accuracy RTK-DGPS Geo-Fence Sensor Logging',
      },
    ],
    recommendations: [
      {
        id: 'rec-comp-1',
        priority: computedScore >= 90 ? 'P1' : 'P0',
        priorityLabel: computedScore >= 90 ? 'Operational Adjustment' : 'Immediate Mitigation',
        title: computedScore >= 90 ? 'Upgrade UV Disinfection Lamps on MBR' : 'Cease Non-Essential Operations in Zone B',
        action: computedScore >= 90
          ? 'Replace quartz sleeve UV irradiation lamps in the tertiary wastewater polishing loop to maintain 99%+ bacterial sterilization.'
          : 'Immediately halt tracked vehicle transit within 100m of South Polar Skua colonies until nesting cycle completes.',
        responsibleParty: 'Station Environmental Officer',
        timeframe: 'Immediate',
        mitigationImpact: 'Eliminates biological discharge risks and protects treaty compliance score.',
      },
      {
        id: 'rec-comp-2',
        priority: 'P2',
        priorityLabel: 'Policy / Protocol',
        title: 'Submit Environmental Audit to Committee for Environmental Protection (CEP)',
        action:
          'Transcribe findings into the official CEP annual information paper for the next Antarctic Treaty Consultative Meeting (ATCM).',
        responsibleParty: 'MoES Polar Policy Division',
        timeframe: 'Annual Reporting Cycle',
        mitigationImpact: 'Ensures full multilateral transparency and sovereign diplomatic credibility.',
      },
    ],
    codeSnippet: {
      language: 'markdown',
      description: 'Official CEP Treaty Compliance Verification Record',
      code: `### POLARIS TREATY AUDIT RECORD (MADRID PROTOCOL)
- **Inspected Site**: ${station === 'bharati' ? 'Bharati Station (ASPA-169)' : 'Maitri Station'}
- **Audit Score**: ${computedScore}/100 (${scoreLabel})
- **Greywater Recycling**: ${greywaterEfficiency}% (MBR Biological Filtration)
- **Waste Landfill Compliance**: ${wasteRetrograde}% Retrograded to Mainland
- **Lead Inspector**: Amb. Sunita Narayanan, Legal Advisor`,
    },
  }

  return (
    <div className="space-y-6">
      {/* Parameter Controls */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Treaty Regulatory Controls & Environmental Indicators
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Audit station environmental compliance against the Madrid Protocol (Annex I–VI).
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
            {(['bharati', 'maitri'] as const).map(sKey => (
              <button
                key={sKey}
                onClick={() => setStation(sKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  station === sKey
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sKey}
              </button>
            ))}
          </div>
        </div>

        {/* Presets */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Compliance Presets:</span>
          <button
            onClick={() => applyPreset('perfect')}
            className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors font-medium"
          >
            Exemplary Compliance (96/100)
          </button>
          <button
            onClick={() => applyPreset('minor-breach')}
            className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors font-medium"
          >
            Minor Buffer Encroachment (78/100)
          </button>
          <button
            onClick={() => applyPreset('critical-violation')}
            className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors font-medium"
          >
            Severe Waste Breach (52/100)
          </button>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Greywater MBR Rate</span>
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{greywaterEfficiency}%</span>
            </div>
            <input
              type="range"
              min="70"
              max="100"
              step="0.2"
              value={greywaterEfficiency}
              onChange={e => setGreywaterEfficiency(parseFloat(e.target.value))}
              className="w-full accent-cyan-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Poor (75%)</span>
              <span>Optimal (99%)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Waste Retrograde Rate</span>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{wasteRetrograde}%</span>
            </div>
            <input
              type="range"
              min="70"
              max="100"
              step="1"
              value={wasteRetrograde}
              onChange={e => setWasteRetrograde(parseInt(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Incomplete (80%)</span>
              <span>100% Zero-Waste</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Faunal Approach Buffer</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{wildlifeBufferMeters} m</span>
            </div>
            <input
              type="range"
              min="20"
              max="200"
              step="5"
              value={wildlifeBufferMeters}
              onChange={e => setWildlifeBufferMeters(parseInt(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Breach (&lt;50m)</span>
              <span>Safe (&gt;100m)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Biosecurity Sterilization</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{biosecurityAuditPct}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="1"
              value={biosecurityAuditPct}
              onChange={e => setBiosecurityAuditPct(parseInt(e.target.value))}
              className="w-full accent-teal-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Risk (60%)</span>
              <span>100% Sterile</span>
            </div>
          </div>
        </div>
      </div>

      <ActionableOutputViewer
        run={currentRun}
        onCompareRequest={onCompareRequest}
        onRunUpdated={onRunSaved}
      />
    </div>
  )
}
