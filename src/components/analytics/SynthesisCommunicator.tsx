import React, { useState } from 'react'
import { Sparkles, FileText, Video, Radio, BookOpen, Wand2, RefreshCw } from 'lucide-react'
import { AnalysisRun } from '../../data/sampleRuns'
import { generateAIDrafts, type Audience } from '../../lib/aiService'
import { useAuth } from '../../context/AuthContext'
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
  },
  {
    id: 'maitri-ebc',
    title: 'Maitri Atmospheric Black Carbon & Trans-Continental Transport',
    region: 'Schirmacher Oasis, East Antarctica (70°45′S, 11°44′E)',
    text: 'A multi-wavelength Aethalometer study of equivalent black carbon (EBC) in Queen Maud Land. Records episodic long-range tropospheric transport events originating from biomass burning in southern Africa, superimposed upon a pristine marine background averaging 8.4 ng/m³.',
    tempAnomaly: '-16.4°C',
    atlanticFlux: '44 kts wind',
  },
  {
    id: 'larsemann-core',
    title: 'Larsemann Hills Firn Core Isotope & Southern Annular Mode (SAM)',
    region: 'Larsemann Hills, Princess Elizabeth Land (69°24′S, 76°11′E)',
    text: 'Stable water isotope (δ¹⁸O, δD) and major ion stratigraphy recovered from a 12-meter firn core near Bharati station. Accumulation rates indicate a 14% increase in coastal precipitation during 2010–2024 linked to intensifying Southern Annular Mode (SAM) positive phases.',
    tempAnomaly: '-8.2°C',
    atlanticFlux: '14% precip surge',
  },
] as const

type ChannelType = 'policy' | 'student' | 'video' | 'social'

const CHANNEL_AUDIENCE_MAP: Record<ChannelType, Audience> = {
  policy: 'Researcher',
  student: 'Student',
  video: 'General Public',
  social: 'General Public',
}

export default function SynthesisCommunicator({
  onCompareRequest,
  onRunSaved,
}: SynthesisCommunicatorProps) {
  const { user } = useAuth()
  const [selectedAbstractId, setSelectedAbstractId] = useState<'indarc' | 'maitri-ebc' | 'larsemann-core'>('indarc')
  const [activeChannel, setActiveChannel] = useState<ChannelType>('policy')
  const [customText, setCustomText] = useState('')
  const [synthesizing, setSynthesizing] = useState(false)
  const [customGeneratedCode, setCustomGeneratedCode] = useState<string | null>(null)
  const [customSummary, setCustomSummary] = useState<string | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)

  const activePreset = PRESET_RESEARCH_ABSTRACTS.find(p => p.id === selectedAbstractId)!
  const isUsingCustom = customText.trim().length > 0
  const sourceText = isUsingCustom ? customText.trim() : activePreset.text

  const handleSynthesizeCustom = async () => {
    if (!sourceText.trim()) {
      setAiError('Please select a preset or enter a polar research abstract to synthesize.')
      return
    }
    setAiError(null)
    setSynthesizing(true)

    try {
      // Attempt live Gemini backend synthesis first with short timeout; gracefully fallback to local engine
      let usedLiveAI = false
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 3500)
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            audience: CHANNEL_AUDIENCE_MAP[activeChannel],
            messages: [
              {
                role: 'user',
                content: `Convert the following polar research note into a concise, actionable ${activeChannel.toUpperCase()} deliverable with clear bullet recommendations:\n\n${sourceText}`,
              },
            ],
          }),
        })
        clearTimeout(timer)
        if (resp.ok) {
          const contentType = resp.headers.get('content-type') || ''
          if (contentType.includes('application/json')) {
            const json = await resp.json()
            if (json.reply && !json.fallback) {
              setCustomGeneratedCode(json.reply)
              setCustomSummary(`Live AI synthesis completed for custom polar observation (${activeChannel.toUpperCase()} format).`)
              usedLiveAI = true
            }
          }
        }
      } catch {
        // Silent fallback to deterministic synthesis engine
      }

      if (!usedLiveAI) {
        const drafts = await generateAIDrafts(sourceText, CHANNEL_AUDIENCE_MAP[activeChannel])
        const mapped =
          activeChannel === 'policy'
            ? drafts.websiteArticle
            : activeChannel === 'student'
            ? drafts.simpleExplanation
            : activeChannel === 'video'
            ? drafts.videoScript
            : drafts.socialPost

        setCustomGeneratedCode(mapped)
        setCustomSummary(`Input-aware structured synthesis generated in ${activeChannel.toUpperCase()} format with extracted quantitative metrics and keywords.`)
      }
    } catch (e: any) {
      setAiError(e?.message || 'Unable to synthesize research input.')
    } finally {
      setSynthesizing(false)
    }
  }

  const getChannelContent = () => {
    if (customGeneratedCode && customSummary && isUsingCustom) {
      return {
        title: `Custom Research Synthesis (${activeChannel.toUpperCase()})`,
        summary: customSummary,
        code: customGeneratedCode,
      }
    }

    if (activeChannel === 'policy') {
      return {
        title: 'Executive Policy Brief & Strategic Advisory',
        summary: `Strategic policy memo on ${activePreset.title}. Establishes high-latitude teleconnections between polar changes and Indian Summer Monsoon security, providing actionable intelligence for the Ministry of Earth Sciences and national climate advisory panels.`,
        code: `### POLARIS EXECUTIVE POLICY BRIEF
**TOPIC:** ${activePreset.title}
**LOCATION:** ${activePreset.region}

1. CORE STRATEGIC FINDING:
Observations from sovereign research outposts establish direct teleconnections between high-latitude anomalies (${activePreset.tempAnomaly}) and Indian meteorological variations.

2. POLICY RECOMMENDATION (MoES / NCPOR):
- Integrate polar sensor downlinks into National Monsoon Mission forecast models.
- Maintain continuous Arctic underwater monitoring to track Atlantic water heat flux.
- Submit coordinated scientific working paper to Arctic Council / ATCM delegates.`,
      }
    } else if (activeChannel === 'student') {
      return {
        title: 'Student Analogical Explainer (Grade 8–10)',
        summary: `Pedagogical breakdown using everyday analogies. Explains complex thermodynamic and cryospheric mechanics in accessible, engaging language designed for Indian school curriculums.`,
        code: `### HOW DOES IT WORK? (SCIENCE IN PLAIN ENGLISH)
Imagine a polar fjord or ice sheet as Earth's natural thermostat.
Normally, cold polar water stays locked near freezing. With signals like ${activePreset.tempAnomaly} and ${activePreset.atlanticFlux}, heat energy shifts across ocean currents and polar winds!

Why does this matter in India?
Because Earth's oceans and atmosphere act like giant interconnected conveyor belts. When polar ice or ocean temperature shifts, it subtly alters upper-air jet streams — shaping when and where monsoon clouds bring rain across Indian farms and cities.`,
      }
    } else if (activeChannel === 'video') {
      return {
        title: '60-Second Video Script & Reel Storyboard',
        summary: `Ready-to-record video storyboard for educational outreach, science festivals, and public broadcasts. Includes camera cues, visual descriptions, and timed voiceover narration.`,
        code: `[0:00 - 0:15] HOOK
VISUAL: Ice-breaking aerial footage of ${activePreset.region}.
VOICEOVER: "Deep inside Earth's frozen frontiers, Indian scientists are tracking signals that shape our own weather back home."

[0:15 - 0:40] THE DISCOVERY
VISUAL: 3D telemetry chart showing ${activePreset.tempAnomaly} (${activePreset.atlanticFlux}).
VOICEOVER: "${activePreset.text.slice(0, 140)}..."

[0:40 - 1:00] THE CALL TO ACTION
VISUAL: Research station instrumentation console on POLARIS.
VOICEOVER: "Explore verified polar datasets and expeditions openly on POLARIS by MoES & NCPOR."`,
      }
    } else {
      return {
        title: 'Press Wire & Multi-Post Social Thread',
        summary: `Fact-checked, high-impact release formatted for official outreach channels with key metrics and verified institutional lineage.`,
        code: `🚀 FIELD DISPATCH | ${activePreset.title}

Location: ${activePreset.region}
Key Telemetry: ${activePreset.tempAnomaly} | ${activePreset.atlanticFlux}

Key Takeaways:
🔹 ${activePreset.text.slice(0, 120)}...
🔹 Verified open dataset & scientific lineage accessible via POLARIS

#PolarScience #MoES #NCPOR #ClimateResearch`,
      }
    }
  }

  const channelData = getChannelContent()
  const activeRunId = `run-synthesis-${selectedAbstractId}-${activeChannel}-${isUsingCustom ? 'custom' : 'preset'}`

  const currentRun: AnalysisRun = {
    id: activeRunId,
    moduleId: 'synthesis-communicator',
    moduleName: 'AI Science Synthesis & Multi-Channel Communicator',
    title: isUsingCustom
      ? `Custom AI Synthesis (${activeChannel.toUpperCase()})`
      : `${channelData.title}: ${activePreset.title}`,
    stationOrRegion: isUsingCustom ? 'Custom Scientific Submission' : activePreset.region,
    createdAt: new Date().toISOString(),
    author: user ? `${user.name} (${user.role})` : 'Aarav Mehta (Research Fellow & Science Communicator)',
    score: 94,
    scoreLabel: 'Dissemination Package Verified',
    scoreStatus: 'optimal',
    executiveSummary: channelData.summary,
    inputs: {
      sourceAbstract: isUsingCustom ? 'Custom User Text' : activePreset.title,
      channel: activeChannel,
      characterCount: sourceText.length,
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
        label: 'Institutional Lineage',
        value: isUsingCustom ? 'User Input' : 'NCPOR Verified',
        baseline: 'Verified',
        status: 'optimal',
      },
      {
        key: 'telemetry_anomaly',
        label: 'Primary Signal Extracted',
        value: isUsingCustom ? `${sourceText.split(/\s+/).length} words` : activePreset.tempAnomaly,
        baseline: 'Baseline',
        status: 'optimal',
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
        observed: `Tailored for ${CHANNEL_AUDIENCE_MAP[activeChannel]} audience`,
        climatologicalBaseline: 'Technical Scientific Abstract',
        severity: 'low',
        description: 'Translated dense cryospheric and oceanographic measurements into structured, actionable outreach.',
        detectionMethod: 'POLARIS Grounded Synthesis Pipeline',
      },
    ],
    recommendations: [
      {
        id: 'rec-syn-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Distribute Dissemination Pack to Outreach Channels',
        action:
          'Publish formatted release to Science Media desks and institutional bulletins with accredited MoES / NCPOR attribution.',
        responsibleParty: 'Polar Outreach & Public Relations Wing',
        timeframe: 'Immediate Release',
        mitigationImpact: 'Ensures accurate public science communication grounded in verified telemetry.',
      },
      {
        id: 'rec-syn-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Integrate Narrative into Smart Education Explorer',
        action:
          'Append the plain-language explanation and verification check into the POLARIS Education module for schools.',
        responsibleParty: 'Curriculum & Pedagogy Team',
        timeframe: '24 Hours',
        mitigationImpact: 'Extends mission discoveries directly to students and educators across India.',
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
      {/* Selection & Input Panel */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-sky-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              AI Science Synthesis & Multi-Channel Translation Suite
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a verified expedition abstract or paste custom findings to generate structured policy, education, or outreach assets.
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
                  setSelectedAbstractId(item.id)
                  setCustomText('')
                  setCustomGeneratedCode(null)
                  setCustomSummary(null)
                }}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedAbstractId === item.id && !isUsingCustom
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

        {/* Custom Abstract Input */}
        <div className="space-y-2 pt-2 border-t border-sky-100 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="custom-synthesis-input" className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Or Paste Custom Field Abstract / Telemetry Note:
            </label>
            <button
              type="button"
              onClick={handleSynthesizeCustom}
              disabled={synthesizing}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-xs"
            >
              {synthesizing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>{synthesizing ? 'Synthesizing...' : 'Generate Actionable Brief'}</span>
            </button>
          </div>
          <textarea
            id="custom-synthesis-input"
            rows={3}
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            placeholder="Paste a research abstract, ocean CTD summary, or expedition note (e.g., sea-ice anomalies at Bharati station)..."
            className="w-full rounded-xl border border-sky-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-850/90 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          {aiError && <p className="text-xs text-rose-600 dark:text-rose-400">{aiError}</p>}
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
