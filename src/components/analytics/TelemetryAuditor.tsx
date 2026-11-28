import React, { useState } from 'react'
import { Wind, Activity, Zap, RefreshCw, Sliders, CheckCircle2 } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import ActionableOutputViewer from './ActionableOutputViewer'

interface TelemetryAuditorProps {
  onCompareRequest?: (run: AnalysisRun) => void
  onRunSaved?: (run: AnalysisRun) => void
}

export default function TelemetryAuditor({
  onCompareRequest,
  onRunSaved,
}: TelemetryAuditorProps) {
  // Preset station and parameters
  const [station, setStation] = useState<'maitri' | 'bharati' | 'himadri'>('maitri')
  const [ebc, setEbc] = useState(34.2) // ng/m³
  const [windSpeed, setWindSpeed] = useState(44) // kts
  const [ozone, setOzone] = useState(284) // DU
  const [albedoDecay, setAlbedoDecay] = useState(0.042) // index/wk

  const stationMeta = {
    maitri: { name: 'Maitri Research Base', region: 'Schirmacher Oasis, East Antarctica (70°45′S, 11°44′E)' },
    bharati: { name: 'Bharati Station', region: 'Larsemann Hills, East Antarctica (69°24′S, 76°11′E)' },
    himadri: { name: 'Himadri Arctic Station', region: 'Ny-Ålesund, Svalbard, High Arctic (78°55′N, 11°56′E)' },
  }

  // Quick preset scenarios
  const applyPreset = (preset: 'normal' | 'storm' | 'aerosol') => {
    if (preset === 'normal') {
      setEbc(8.4)
      setWindSpeed(16)
      setOzone(295)
      setAlbedoDecay(0.008)
    } else if (preset === 'storm') {
      setEbc(14.0)
      setWindSpeed(58)
      setOzone(275)
      setAlbedoDecay(0.035)
    } else if (preset === 'aerosol') {
      setEbc(48.6)
      setWindSpeed(42)
      setOzone(280)
      setAlbedoDecay(0.065)
    }
  }

  // Dynamic computation of Environmental Health Score & Variance
  const ebcBaseline = 8.4
  const windBaseline = 22.0
  const ozoneBaseline = 290.0

  const ebcRatio = ebc / ebcBaseline
  const windRatio = windSpeed / windBaseline
  const albedoRatio = albedoDecay / 0.008

  // Score from 100 down based on stress
  let penalty = 0
  if (ebcRatio > 1.5) penalty += (ebcRatio - 1.5) * 8
  if (windRatio > 1.4) penalty += (windRatio - 1.4) * 12
  if (albedoRatio > 2.0) penalty += (albedoRatio - 2.0) * 10
  const computedScore = Math.max(25, Math.min(100, Math.round(100 - penalty)))

  const scoreStatus =
    computedScore >= 85 ? 'optimal' : computedScore >= 70 ? 'warning' : 'critical'

  const scoreLabel =
    computedScore >= 85
      ? 'Baseline Normal · Pristine Cryosphere'
      : computedScore >= 70
      ? 'Elevated Stress · Episodic Aerosol / Katabatic Transport'
      : 'Severe Influx Breach · Multi-Sigma Anomaly'

  // Construct dynamic AnalysisRun
  const currentRun: AnalysisRun = {
    id: `run-telemetry-${station}-${Date.now().toString().slice(-6)}`,
    moduleId: 'telemetry-auditor',
    moduleName: 'Cryospheric & Climate Telemetry Auditor',
    title: `${stationMeta[station].name} Telemetry & Environmental Stress Audit`,
    stationOrRegion: stationMeta[station].region,
    createdAt: new Date().toISOString(),
    author: 'Dr. Rajesh Sharma (Lead Cryosphere Investigator · NCPOR)',
    score: computedScore,
    scoreLabel,
    scoreStatus,
    executiveSummary: `Real-time sensor downlink synthesis for ${stationMeta[station].name}. Equivalent black carbon is measured at ${ebc} ng/m³ (${ebc > ebcBaseline ? '+' + Math.round(((ebc - ebcBaseline) / ebcBaseline) * 100) + '% above pristine baseline' : 'within pristine limits'}). Katabatic winds are blowing at ${windSpeed} kts with total column ozone at ${ozone} DU. Snow albedo degradation rate is evaluated at ${albedoDecay}/week.`,
    inputs: {
      targetStation: stationMeta[station].name,
      ebc,
      windSpeed,
      ozone,
      albedoDecay,
    },
    metrics: [
      {
        key: 'ebc_concentration',
        label: 'Equivalent Black Carbon (EBC)',
        value: ebc,
        unit: 'ng/m³',
        baseline: ebcBaseline,
        status: ebc > 20 ? 'critical' : ebc > 12 ? 'warning' : 'optimal',
        changePercent: Math.round(((ebc - ebcBaseline) / ebcBaseline) * 100),
      },
      {
        key: 'katabatic_velocity',
        label: 'Katabatic Wind Velocity',
        value: windSpeed,
        unit: 'kts',
        baseline: windBaseline,
        status: windSpeed > 45 ? 'critical' : windSpeed > 30 ? 'warning' : 'optimal',
        changePercent: Math.round(((windSpeed - windBaseline) / windBaseline) * 100),
      },
      {
        key: 'surface_ozone',
        label: 'Tropospheric Surface Ozone',
        value: ozone,
        unit: 'DU',
        baseline: ozoneBaseline,
        status: ozone < 220 ? 'critical' : ozone < 260 ? 'warning' : 'optimal',
        changePercent: Math.round(((ozone - ozoneBaseline) / ozoneBaseline) * 100),
      },
      {
        key: 'albedo_decay',
        label: 'Snow Albedo Reduction Rate',
        value: albedoDecay,
        unit: 'index/wk',
        baseline: 0.008,
        status: albedoDecay > 0.03 ? 'warning' : 'optimal',
        changePercent: Math.round(((albedoDecay - 0.008) / 0.008) * 100),
      },
    ],
    findings: [
      {
        id: 'find-tel-1',
        parameter: 'Aerosol Optical Extinction',
        observed: `${ebc} ng/m³`,
        climatologicalBaseline: `${ebcBaseline} ng/m³`,
        severity: ebc > 25 ? 'high' : ebc > 14 ? 'moderate' : 'low',
        description:
          ebc > ebcBaseline
            ? `Episodic atmospheric transport detected. Superimposed upon background pristine air masses.`
            : `Background polar baseline within historical 25-year limits.`,
        detectionMethod: '7-Wavelength AE-33 Aethalometer',
      },
      {
        id: 'find-tel-2',
        parameter: 'Katabatic Drainage Shear',
        observed: `${windSpeed} kts`,
        climatologicalBaseline: `${windBaseline} kts`,
        severity: windSpeed > 45 ? 'high' : windSpeed > 30 ? 'moderate' : 'low',
        description:
          windSpeed > 35
            ? 'Intense gravity drainage from polar plateau creating surface boundary layer turbulence.'
            : 'Normal boundary layer flow without structural mast hazard.',
        detectionMethod: 'Sonic Anemometer Array',
      },
    ],
    recommendations: [
      {
        id: 'rec-tel-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Calibrate Optical Quartz Tape & Preserve Cryogenic Filters',
        action:
          'Switch sampling spot to continuous dual-spot compensation mode and preserve loaded filters in liquid nitrogen container for Carbon-14 isotopic analysis in mainland laboratory.',
        responsibleParty: 'Station Atmospheric Science Lead',
        timeframe: 'Immediate (0–6 Hours)',
        mitigationImpact: 'Ensures data provenance and prevents optical saturation.',
      },
      {
        id: 'rec-tel-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Run HYSPLIT 72-Hour Isentropic Back-Trajectories',
        action:
          'Trigger NOAA / NCPOR HYSPLIT back-trajectory model at 500m, 1500m, and 3000m altitudes to pinpoint biomass burning or industrial plume origins.',
        responsibleParty: 'Atmospheric Modelling Group',
        timeframe: 'Within 12 Hours',
        mitigationImpact: 'Identifies geographical emission sources and transport pathway.',
      },
      {
        id: 'rec-tel-3',
        priority: 'P2',
        priorityLabel: 'Policy / Protocol',
        title: 'Log Telemetry Spike in WMO Global Atmosphere Watch (GAW)',
        action:
          'Publish validated hourly means to the WMO GAW Antarctic aerosol node to support global climate reanalysis datasets.',
        responsibleParty: 'MoES Polar Telemetry Nodal Officer',
        timeframe: '48 Hours',
        mitigationImpact: 'Fulfills international scientific treaty data sharing commitments.',
      },
    ],
    codeSnippet: {
      language: 'python',
      description: 'Audit & reproduce telemetry anomaly with pandas',
      code: `import pandas as pd
import numpy as np

# Ingest live POLARIS downlink stream for ${stationMeta[station].name}
url = "https://polaris.gov.in/api/v1/telemetry/${station}-live.csv"
print(f"Auditing ${stationMeta[station].name} Telemetry...")

# Simulated Audit Logic
ebc_observed = ${ebc}
ebc_baseline = ${ebcBaseline}
sigma_anomaly = (ebc_observed - ebc_baseline) / 4.2

print(f"Observed EBC: {ebc_observed} ng/m³ | Baseline: {ebc_baseline} ng/m³")
print(f"Sigma Breach Score: {sigma_anomaly:.2f}σ")
if sigma_anomaly > 3.0:
    print("STATUS: P0 CRITICAL BREACH - Trigger HYSPLIT trajectory verification.")
else:
    print("STATUS: OPTIMAL - Within historical climatological variance.")`,
    },
  }

  return (
    <div className="space-y-6">
      {/* Parameter Control Panel */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Sensor Array & Environmental Telemetry Controls
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust live station downlinks or select test scenarios to inspect automated anomaly detection.
            </p>
          </div>

          {/* Station Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
            {(['maitri', 'bharati', 'himadri'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStation(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  station === s
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Scenario Presets */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Scenario Presets:</span>
          <button
            onClick={() => applyPreset('normal')}
            className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors font-medium"
          >
            Pristine Polar Air (Baseline)
          </button>
          <button
            onClick={() => applyPreset('storm')}
            className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors font-medium"
          >
            Katabatic Gale (58 kts)
          </button>
          <button
            onClick={() => applyPreset('aerosol')}
            className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors font-medium"
          >
            Biomass Smoke Influx (48.6 ng/m³)
          </button>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Black Carbon (EBC)</span>
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{ebc} ng/m³</span>
            </div>
            <input
              type="range"
              min="2"
              max="60"
              step="0.5"
              value={ebc}
              onChange={e => setEbc(parseFloat(e.target.value))}
              className="w-full accent-cyan-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Pristine (8.4)</span>
              <span>Spike (&gt;25)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Katabatic Wind</span>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{windSpeed} kts</span>
            </div>
            <input
              type="range"
              min="5"
              max="75"
              step="1"
              value={windSpeed}
              onChange={e => setWindSpeed(parseInt(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Breeze (10)</span>
              <span>Storm (&gt;50)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Total Ozone</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{ozone} DU</span>
            </div>
            <input
              type="range"
              min="200"
              max="350"
              step="2"
              value={ozone}
              onChange={e => setOzone(parseInt(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Hole (&lt;220)</span>
              <span>Normal (290)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Albedo Loss Rate</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{albedoDecay}/wk</span>
            </div>
            <input
              type="range"
              min="0.005"
              max="0.08"
              step="0.002"
              value={albedoDecay}
              onChange={e => setAlbedoDecay(parseFloat(e.target.value))}
              className="w-full accent-teal-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Clean (0.008)</span>
              <span>Darkened (&gt;0.04)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Render Structured Output Viewer */}
      <ActionableOutputViewer
        run={currentRun}
        onCompareRequest={onCompareRequest}
        onRunUpdated={onRunSaved}
      />
    </div>
  )
}
