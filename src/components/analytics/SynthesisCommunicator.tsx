import React, { useState } from 'react'
import { Sparkles, FileText, Video, Radio, BookOpen, Sliders, CheckCircle2 } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import ActionableOutputViewer from './ActionableOutputViewer'

interface SynthesisCommunicatorProps {
  onCompareRequest?: (run: AnalysisRun) => void
  onRunSaved?: (run: AnalysisRun) => void
}

const PRESET_RESEARCH_ABSTRACTS = [
  {
    id: 'indarc',
    title: 'IndARC Kongsfjorden Moored Oceanographic Array (192m Fjord Telemetry)',
    region: 'Kongsfjorden, Ny-Ålesund, Svalbard, Arctic (78°55′N, 11°56′E)',
    text: 'Moored multi-sensor observations from India’s IndARC underwater observatory deployed at 192 m depth in Kongsfjorden, Svalbard. Continuous CTD, ADCP and dissolved oxygen telemetry records seasonal pulses of warm, saline transformed Atlantic Water (TAW) intruding into the fjord during late winter, suppressing sea-ice formation and impacting Arctic copepod reproduction.',
    tempAnomaly: '+1.24°C',
    atlanticFlux: '18.4 cm/s',
    oxygen: '6.8 ml/L',
  },
  {
    id: 'maitri-ebc',
    title: 'Maitri Atmospheric Black Carbon & Trans-Continental Transport',
    region: 'Schirmacher Oasis, East Antarctica (70°45′S, 11°44′E)',
    text: 'A multi-wavelength Aethalometer study of equivalent black carbon (EBC) in Queen Maud Land. Records episodic long-range tropospheric transport events originating from biomass burning in southern Africa, superimposed upon a pristine marine background averaging 8.4 ng/m³.',
    tempAnomaly: '-16.4°C',
    atlanticFlux: '44 kts wind',
    oxygen: '284 DU Ozone',
  },
  {
    id: 'larsemann-core',
    title: 'Larsemann Hills Firn Core Isotope & Southern Annular Mode (SAM)',
    region: 'Larsemann Hills, Princess Elizabeth Land (69°24′S, 76°11′E)',
    text: 'Stable water isotope (δ¹⁸O, δD) and major ion stratigraphy recovered from a 12-meter firn core near Bharati station. Accumulation rates indicate a 14% increase in coastal precipitation during 2010–2024 linked to intensifying Southern Annular Mode (SAM) positive phases.',
    tempAnomaly: '-8.2°C',
    atlanticFlux: '14% precip surge',
    oxygen: 'δ¹⁸O: -26.4‰',
  },
]

type ChannelType = 'policy' | 'student' | 'video' | 'social'

export default function SynthesisCommunicator({
  onCompareRequest,
  onRunSaved,
}: SynthesisCommunicatorProps) {
  const [selectedAbstractId, setSelectedAbstractId] = useState<'indarc' | 'maitri-ebc' | 'larsemann-core'>('indarc')
  const [activeChannel, setActiveChannel] = useState<ChannelType>('policy')
  const [customText, setCustomText] = useState('')

  const activePreset = PRESET_RESEARCH_ABSTRACTS.find(p => p.id === selectedAbstractId)!
  const sourceText = customText.trim() || activePreset.text

  // Synthesis artifacts based on active channel
  const getChannelContent = () => {
    if (activeChannel === 'policy') {
      return {
        title: 'Executive Policy Brief & Strategic Advisory',
        summary: `Strategic policy memo on ${activePreset.title}. Establishes high-latitude teleconnections between polar changes and Indian Summer Monsoon security, providing actionable intelligence for the Ministry of Earth Sciences and PMO climate advisory panels.`,
        code: `### POLARIS EXECUTIVE POLICY BRIEF
**TOPIC:** ${activePreset.title}
**LOCATION:** ${activePreset.region}

1. CORE STRATEGIC FINDING:
Observations from sovereign research outposts establish direct teleconnections between high-latitude anomalies (${activePreset.tempAnomaly}) and Indian meteorological variations.

2. POLICY RECOMMENDATION (MoES / PMO):
- Integrate polar sensor downlinks into National Monsoon Mission forecast models.
- Maintain continuous Arctic underwater monitoring to track Atlantic water heat flux.
- Submit coordinated scientific working paper to Arctic Council / ATCM delegates.`,
      }
    } else if (activeChannel === 'student') {
      return {
        title: 'Student Analogical Explainer (Grade 8–10)',
        summary: `Pedagogical breakdown using everyday analogies. Explains complex thermodynamic and cryospheric mechanics in accessible, engaging language designed for Indian school curriculums.`,
        code: `### HOW DOES IT WORK? (SCIENCE IN PLAIN ENGLISH)
Imagine an Arctic fjord is like a giant swimming pool covered in ice.
Normally, polar water at the top is freezing cold. But deep down at 192 meters, India's underwater robotic sensor (IndARC) detected a river of warm, salty water sneaking in from the Atlantic Ocean!

Why does this matter to you in India?
Because the Earth's oceans and atmosphere act like giant conveyor belts. When warm water melts Arctic ice, it changes the jet stream in the sky — and that shifts when and where monsoon clouds bring rain to farms across India!`,
      }
    } else if (activeChannel === 'video') {
      return {
        title: '60-Second Video Script & Reel Storyboard',
        summary: `Ready-to-record video storyboard for YouTube Shorts, Instagram Reels, and educational television. Includes camera cues, visual descriptions, and timed voiceover narration.`,
        code: `[0:00 - 0:15] HOOK
VISUAL: Ice-breaking drone footage of Kongsfjorden, Svalbard. Fast-cut to yellow underwater IndARC mooring buoy.
VOICEOVER: "192 meters beneath the Arctic ice, an Indian sensor is listening to our changing planet. What did it just find?"

[0:15 - 0:40] THE DISCOVERY
VISUAL: 3D animated ocean cross-section showing warm orange currents surging under blue ice.
VOICEOVER: "A surge of warm Atlantic water just broke through, heating the fjord by +1.2 degrees. And it's changing everything from Arctic sea ice to how clouds form."

[0:40 - 1:00] THE CALL TO ACTION
VISUAL: Scientist inspecting telemetry inside Bharati control room, with POLARIS dashboard URL on screen.
VOICEOVER: "India's polar scientists are tracking the future of our climate right now. Discover the live data on POLARIS."`,
      }
    } else {
      return {
        title: 'Press Wire & Multi-Post Social Thread',
        summary: `Fact-checked, high-impact release formatted for LinkedIn and X with hashtags, key metrics, and verified institutional DOI citations.`,
        code: `🚀 DISPATCH FROM THE HIGH ARCTIC | India's IndARC Mooring Telemetry

At 192m depth in Kongsfjorden, Svalbard (79°N), Indian scientists at @NCPOR_Goa have logged an anomalous late-winter intrusion of Transformed Atlantic Water (+1.2°C anomaly).

Key Takeaways:
🔹 Suppresses local sea-ice consolidation
🔹 Modulates zooplankton copepod reproductive cycles
🔹 Informs predictive models for the Indian Summer Monsoon

Verified telemetry & open datasets live on POLARIS: https://polaris.gov.in/datasets/ds-arc-001

#PolarScience #ArcticResearch #IndARC #MoES #SIH2026`,
      }
    }
  }

  const channelData = getChannelContent()

  const currentRun: AnalysisRun = {
    id: `run-synthesis-${selectedAbstractId}-${Date.now().toString().slice(-6)}`,
    moduleId: 'synthesis-communicator',
    moduleName: 'AI Science Synthesis & Multi-Channel Communicator',
    title: `${channelData.title}: ${activePreset.title}`,
    stationOrRegion: activePreset.region,
    createdAt: new Date().toISOString(),
    author: 'Aarav Mehta (Research Fellow & Science Communicator)',
    score: 94,
    scoreLabel: 'Dissemination Package Verified',
    scoreStatus: 'optimal',
    executiveSummary: channelData.summary,
    inputs: {
      sourceAbstract: activePreset.title,
      channel: activeChannel,
      tempAnomaly: activePreset.tempAnomaly,
      fluxReading: activePreset.atlanticFlux,
    },
    metrics: [
      {
        key: 'readability_score',
        label: 'Clarity & Accessibility Score',
        value: '94/100',
        baseline: '80',
        status: 'optimal',
      },
      {
        key: 'citation_provenance',
        label: 'Institutional Lineage & DOI',
        value: '100%',
        baseline: '100%',
        status: 'optimal',
      },
      {
        key: 'telemetry_anomaly',
        label: 'Primary Physical Reading',
        value: activePreset.tempAnomaly,
        baseline: '0.00',
        status: 'warning',
      },
      {
        key: 'channel_target',
        label: 'Output Channel Format',
        value: activeChannel.toUpperCase(),
        baseline: 'MULTI',
        status: 'optimal',
      },
    ],
    findings: [
      {
        id: 'find-syn-1',
        parameter: 'Scientific Jargon Translation',
        observed: '100% Technical Terms Grounded with Real Examples',
        climatologicalBaseline: 'Academic Peer-Reviewed Abstract',
        severity: 'low',
        description: 'Successfully translated thermodynamics, firn accumulation, and water masses into verified public intelligence.',
        detectionMethod: 'Grounded Natural Language Processing (NLP)',
      },
    ],
    recommendations: [
      {
        id: 'rec-syn-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Distribute Dissemination Pack to National Science Media',
        action:
          'Publish formatted release to Press Information Bureau (PIB) and Doordarshan Science desk with accredited MoES attribution.',
        responsibleParty: 'Polar Outreach & Public Relations Wing',
        timeframe: 'Immediate Release',
        mitigationImpact: 'Ensures accurate scientific coverage without sensationalized headlines.',
      },
      {
        id: 'rec-syn-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Integrate Narrative into Smart Education Explorer',
        action:
          'Append the verified story and quiz card into the POLARIS Smart Education module for school students.',
        responsibleParty: 'Curriculum & Pedagogy Team',
        timeframe: '24 Hours',
        mitigationImpact: 'Directly impacts 50,000+ student visitors with verified expedition facts.',
      },
    ],
    codeSnippet: {
      language: 'markdown',
      description: `Structured ${channelData.title}`,
      code: channelData.code,
    },
  }

  return (
    <div className="space-y-6">
      {/* Selection Panel */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              AI Science Synthesis & Multi-Channel Translation Suite
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transform dense polar datasets and academic publications into structured, actionable public outputs.
            </p>
          </div>

          {/* Channel Selector */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            {[
              { id: 'policy', label: 'Policy Brief', icon: FileText },
              { id: 'student', label: 'Student Explainer', icon: BookOpen },
              { id: 'video', label: '60s Video Script', icon: Video },
              { id: 'social', label: 'Press Wire', icon: Radio },
            ].map(ch => (
              <button
                key={ch.id}
                onClick={() => setActiveChannel(ch.id as ChannelType)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  activeChannel === ch.id
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <ch.icon className="w-3.5 h-3.5" />
                <span>{ch.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Source Abstract Presets */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Select Verified Polar Research Abstract:
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PRESET_RESEARCH_ABSTRACTS.map(item => (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedAbstractId(item.id as any)
                  setCustomText('')
                }}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedAbstractId === item.id && !customText
                    ? 'bg-cyan-50/80 dark:bg-cyan-950/40 border-cyan-500 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-xs text-slate-900 dark:text-white mb-1">
                  {item.title}
                </div>
                <div className="text-[11px] text-cyan-600 dark:text-cyan-400 font-mono mb-1.5">
                  {item.region}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                  {item.text}
                </p>
              </div>
            ))}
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
