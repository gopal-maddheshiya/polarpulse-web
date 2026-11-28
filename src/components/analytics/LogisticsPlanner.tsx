import React, { useState } from 'react'
import { Ship, Anchor, Gauge, Sliders, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import ActionableOutputViewer from './ActionableOutputViewer'

interface LogisticsPlannerProps {
  onCompareRequest?: (run: AnalysisRun) => void
  onRunSaved?: (run: AnalysisRun) => void
}

export default function LogisticsPlanner({
  onCompareRequest,
  onRunSaved,
}: LogisticsPlannerProps) {
  const [vessel, setVessel] = useState<'arc7' | 'pc3' | 'conv'>('pc3')
  const [openWaterNm, setOpenWaterNm] = useState(3200)
  const [iceNm, setIceNm] = useState(480)
  const [iceThickness, setIceThickness] = useState(1.4) // meters
  const [bunkerFuel, setBunkerFuel] = useState(1240) // metric tonnes
  const [cargoTonnes, setCargoTonnes] = useState(520)
  const [winterOverCrew, setWinterOverCrew] = useState(24)

  const vesselData = {
    arc7: { name: 'MV Vasiliy Golovnin (Arc7 / PC2 Heavy Icebreaker)', burnOpenPerNm: 0.052, burnIceFactor: 1.5 },
    pc3: { name: 'ORV Sagar Nidhi / Chartered Polar Class 3', burnOpenPerNm: 0.042, burnIceFactor: 1.9 },
    conv: { name: 'Conventional Polar Supply Cargo Vessel', burnOpenPerNm: 0.035, burnIceFactor: 2.8 },
  }

  const applyPreset = (preset: 'optimal' | 'heavy-ice' | 'tight-fuel') => {
    if (preset === 'optimal') {
      setVessel('pc3')
      setOpenWaterNm(3200)
      setIceNm(420)
      setIceThickness(1.2)
      setBunkerFuel(1250)
      setCargoTonnes(480)
    } else if (preset === 'heavy-ice') {
      setVessel('arc7')
      setOpenWaterNm(3400)
      setIceNm(680)
      setIceThickness(2.1)
      setBunkerFuel(1400)
      setCargoTonnes(550)
    } else if (preset === 'tight-fuel') {
      setVessel('conv')
      setOpenWaterNm(3500)
      setIceNm(550)
      setIceThickness(1.8)
      setBunkerFuel(850)
      setCargoTonnes(620)
    }
  }

  // Fuel calculation
  const v = vesselData[vessel]
  const iceFactor = 1.0 + (iceThickness * v.burnIceFactor)
  const fuelNeeded = (openWaterNm * v.burnOpenPerNm) + (iceNm * v.burnOpenPerNm * iceFactor)
  const reserveMargin = ((bunkerFuel - fuelNeeded) / fuelNeeded) * 100
  const hullStressPct = Math.min(100, Math.round((iceThickness / (vessel === 'arc7' ? 2.8 : vessel === 'pc3' ? 2.0 : 1.3)) * 60))

  const isGo = reserveMargin >= 25 && hullStressPct < 80
  const computedScore = Math.max(20, Math.min(100, Math.round(isGo ? 80 + (reserveMargin / 4) : 40 + (reserveMargin / 2))))
  const scoreStatus = isGo ? (computedScore >= 85 ? 'optimal' : 'good') : 'critical'

  const scoreLabel = isGo
    ? `MISSION GO · ${Math.round(reserveMargin)}% Autonomy Buffer`
    : `MISSION NO-GO · Fuel Reserve Deficit (${Math.round(reserveMargin)}%)`

  const currentRun: AnalysisRun = {
    id: `run-logistics-${vessel}-${Date.now().toString().slice(-6)}`,
    moduleId: 'logistics-planner',
    moduleName: 'Polar Expedition & Fleet Logistics Planner',
    title: `Fleet Logistics & Fuel Reserve Feasibility: ${v.name}`,
    stationOrRegion: 'Prydz Bay & Larsemann Hills Wharf (69°24′S, 76°11′E)',
    createdAt: new Date().toISOString(),
    author: 'Cdr. Vikramaditya Rawat (Polar Fleet Operations)',
    score: computedScore,
    scoreLabel,
    scoreStatus,
    executiveSummary: `Expedition route simulation for ${v.name} covering ${openWaterNm} nautical miles of open Southern Ocean and ${iceNm} nm through fast-ice (${iceThickness}m thickness). Total fuel consumption is computed at ${Math.round(fuelNeeded)} tonnes against ${bunkerFuel} tonnes bunkered, providing a ${Math.round(reserveMargin)}% safety margin. Hull stress FEA is estimated at ${hullStressPct}% of operational threshold.`,
    inputs: {
      vesselClass: v.name,
      openWaterNm,
      iceNm,
      iceThicknessMeters: iceThickness,
      bunkerFuelTonnes: bunkerFuel,
      cargoPayloadTonnes: cargoTonnes,
      winterOverPersonnel: winterOverCrew,
    },
    metrics: [
      {
        key: 'fuel_reserve',
        label: 'Fuel Safety Margin',
        value: Math.round(reserveMargin),
        unit: '% margin',
        baseline: 30,
        status: reserveMargin >= 30 ? 'optimal' : reserveMargin >= 20 ? 'warning' : 'critical',
        changePercent: Math.round(reserveMargin - 30),
      },
      {
        key: 'fuel_needed',
        label: 'Calculated Fuel Consumption',
        value: Math.round(fuelNeeded),
        unit: 'tonnes',
        baseline: Math.round(bunkerFuel * 0.7),
        status: fuelNeeded < bunkerFuel * 0.75 ? 'optimal' : 'warning',
      },
      {
        key: 'hull_stress',
        label: 'Icebreaker Hull FEA Stress',
        value: hullStressPct,
        unit: '% limit',
        baseline: 50,
        status: hullStressPct <= 50 ? 'optimal' : hullStressPct <= 75 ? 'warning' : 'critical',
      },
      {
        key: 'payload_capacity',
        label: 'Scientific Cargo Payload',
        value: cargoTonnes,
        unit: 'metric tonnes',
        baseline: 500,
        status: 'optimal',
      },
    ],
    findings: [
      {
        id: 'find-log-1',
        parameter: 'Ice Compression at Entrance Lead',
        observed: `${iceThickness}m fast-ice with ${iceNm} nm passage`,
        climatologicalBaseline: '1.2m average',
        severity: iceThickness > 1.8 ? 'high' : 'low',
        description:
          iceThickness > 1.8
            ? 'Heavy multi-year ice floes present risk of hull wedging without escort assistance.'
            : 'Seasonal first-year fast-ice passable at continuous 4-knot ramming speed.',
        detectionMethod: 'High-Resolution Sentinel-1 Synthetic Aperture Radar (SAR)',
      },
    ],
    recommendations: [
      {
        id: 'rec-log-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: isGo ? 'Lock Bharati Fuel Discharging Waypoints' : 'Re-Route via Astrid Ridge Lead Channel',
        action: isGo
          ? 'Authorize deployment of 2.4 km floating discharge hose across fast-ice shelf during the 48-hour calm weather window.'
          : 'Alter course 45 nautical miles west towards Cape Darnley polynyas to avoid thick compressive pack-ice.',
        responsibleParty: 'Master of the Vessel & Logistics Commander',
        timeframe: 'T-Minus 24 Hours',
        mitigationImpact: isGo ? 'Enables safe transfer of 400 metric tonnes of Arctic diesel.' : 'Saves 120 metric tonnes of fuel burn by avoiding heavy ice ramming.',
      },
      {
        id: 'rec-log-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Stage Kamov Ka-32 Heavy-Lift Helicopter Sorties',
        action:
          'Conduct pre-flight turbine inspection and verify cargo sling gear for 3.5 tonne containerized laboratory lifts to Bharati station roof pad.',
        responsibleParty: 'Indian Air Force / Aviation Crew',
        timeframe: 'Day 2 of Arrival',
        mitigationImpact: 'Accelerates offloading window by 35% before katabatic winds intensify.',
      },
    ],
    codeSnippet: {
      language: 'python',
      description: 'Fuel & voyage autonomy optimizer for polar expedition vessels',
      code: `def evaluate_polar_voyage(vessel_type, open_nm, ice_nm, ice_m, fuel_tonnes):
    vessel_burn = {"arc7": 0.052, "pc3": 0.042, "conv": 0.035}
    burn_per_nm = vessel_burn.get(vessel_type, 0.042)
    ice_mult = 1.0 + (ice_m * 1.9)
    
    total_fuel = (open_nm * burn_per_nm) + (ice_nm * burn_per_nm * ice_mult)
    margin = (fuel_tonnes - total_fuel) / total_fuel * 100
    
    return {
        "vessel": vessel_type,
        "fuel_required_tonnes": round(total_fuel, 1),
        "fuel_bunkered_tonnes": fuel_tonnes,
        "reserve_margin_pct": round(margin, 1),
        "decision": "GO" if margin >= 25.0 else "ABORT_OR_REFUEL"
    }

print(evaluate_polar_voyage("${vessel}", ${openWaterNm}, ${iceNm}, ${iceThickness}, ${bunkerFuel}))`,
    },
  }

  return (
    <div className="space-y-6">
      {/* Parameter Control Panel */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Ship className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Fleet Voyage Parameters & Ice-Routing Controls
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure vessel hydrodynamics, ice thickness, and bunker fuel to simulate mission Go/No-Go feasibility.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
            {(['pc3', 'arc7', 'conv'] as const).map(vKey => (
              <button
                key={vKey}
                onClick={() => setVessel(vKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all ${
                  vessel === vKey
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {vKey === 'pc3' ? 'Polar Class 3' : vKey === 'arc7' ? 'Arc7 Heavy' : 'Conventional'}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Presets */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Mission Presets:</span>
          <button
            onClick={() => applyPreset('optimal')}
            className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors font-medium"
          >
            Nominal 44th ISEA Voyage (Go)
          </button>
          <button
            onClick={() => applyPreset('heavy-ice')}
            className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors font-medium"
          >
            Heavy Multi-Year Ice (2.1m)
          </button>
          <button
            onClick={() => applyPreset('tight-fuel')}
            className="px-2.5 py-1 text-xs rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors font-medium"
          >
            Critical Fuel Deficit (No-Go)
          </button>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Ice Thickness</span>
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{iceThickness} m</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.1"
              value={iceThickness}
              onChange={e => setIceThickness(parseFloat(e.target.value))}
              className="w-full accent-cyan-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Thin (0.8m)</span>
              <span>Rigid (&gt;2.0m)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Fast-Ice Distance</span>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{iceNm} nm</span>
            </div>
            <input
              type="range"
              min="100"
              max="1000"
              step="20"
              value={iceNm}
              onChange={e => setIceNm(parseInt(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Short (200nm)</span>
              <span>Long (800nm)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Bunker Fuel Available</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{bunkerFuel} tonnes</span>
            </div>
            <input
              type="range"
              min="700"
              max="1600"
              step="25"
              value={bunkerFuel}
              onChange={e => setBunkerFuel(parseInt(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Tight (800t)</span>
              <span>Full (1500t)</span>
            </div>
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-400">Cargo Payload</span>
              <span className="font-mono font-bold text-teal-600 dark:text-teal-400">{cargoTonnes} tonnes</span>
            </div>
            <input
              type="range"
              min="200"
              max="800"
              step="20"
              value={cargoTonnes}
              onChange={e => setCargoTonnes(parseInt(e.target.value))}
              className="w-full accent-teal-600"
            />
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Light (300t)</span>
              <span>Heavy (700t)</span>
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
