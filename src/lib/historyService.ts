import { supabase, isSupabaseConfigured } from './supabase'
import { AnalysisRun, SAMPLE_MISSION_RUNS } from '../data/sampleRuns'

const STORAGE_KEY = 'polaris_analysis_runs_v1'

export interface RunComparisonResult {
  runA: AnalysisRun
  runB: AnalysisRun
  scoreDelta: number
  metricComparisons: {
    key: string
    label: string
    valA: string | number
    valB: string | number
    unit?: string
    delta?: number
    deltaFormatted?: string
    statusA: string
    statusB: string
  }[]
  recommendationDelta: {
    p0CountA: number
    p0CountB: number
    totalRecsA: number
    totalRecsB: number
  }
}

/**
 * Initializes and retrieves stored runs.
 * If empty, automatically seeds with 4 high-fidelity sample mission runs.
 */
export function getLocalRuns(): AnalysisRun[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_MISSION_RUNS))
      return SAMPLE_MISSION_RUNS
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_MISSION_RUNS))
      return SAMPLE_MISSION_RUNS
    }
    return parsed
  } catch (e) {
    console.warn('Failed to parse analysis runs from localStorage, resetting to samples:', e)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_MISSION_RUNS))
    return SAMPLE_MISSION_RUNS
  }
}

/**
 * Saves runs back to localStorage.
 */
function setLocalRuns(runs: AnalysisRun[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(runs))
  } catch (e) {
    console.error('Failed to save analysis runs to localStorage:', e)
  }
}

/**
 * Fetches all analysis runs.
 * Immediately provides localRuns, and optionally syncs with Supabase with a strict 2.5s timeout.
 */
export async function fetchAllRuns(): Promise<AnalysisRun[]> {
  const localRuns = getLocalRuns()

  if (isSupabaseConfigured() && supabase) {
    try {
      const timeout = new Promise<{ data: null; error: { message: string } }>(resolve =>
        setTimeout(() => resolve({ data: null, error: { message: 'timeout' } }), 2500)
      )
      const query = supabase
        .from('user_analysis_history')
        .select('*')
        .order('created_at', { ascending: false })

      const { data, error } = (await Promise.race([query, timeout])) as any

      if (!error && data && data.length > 0) {
        // Map database records to AnalysisRun structure
        const remoteRuns: AnalysisRun[] = data.map((row: any) => ({
          id: row.id,
          moduleId: row.module_type,
          moduleName: row.title,
          title: row.title,
          stationOrRegion: row.target_station || 'Polar Observation Post',
          createdAt: row.created_at,
          author: row.author || 'Dr. Rajesh Sharma (Lead Investigator)',
          score: Number(row.score) || 85,
          scoreLabel: row.status || 'Verified Run',
          scoreStatus: row.score >= 85 ? 'optimal' : row.score >= 70 ? 'warning' : 'critical',
          executiveSummary: row.summary || 'Database verified analysis run.',
          inputs: row.inputs || {},
          metrics: row.metrics || [],
          findings: row.findings || [],
          recommendations: row.recommendations || [],
          codeSnippet: row.code_snippet,
          isStarred: row.is_starred || false,
        }))

        // Merge without duplicating
        const localMap = new Map(localRuns.map(r => [r.id, r]))
        for (const rem of remoteRuns) {
          localMap.set(rem.id, rem)
        }
        const merged = Array.from(localMap.values())
        setLocalRuns(merged)
        return merged
      }
    } catch (e) {
      console.warn('Supabase sync skipped, using local persistent storage:', e)
    }
  }

  return localRuns
}

/**
 * Saves a new run or updates an existing run in history.
 */
export async function saveAnalysisRun(run: AnalysisRun): Promise<AnalysisRun> {
  const runs = getLocalRuns()
  const existingIdx = runs.findIndex(r => r.id === run.id)
  
  if (existingIdx >= 0) {
    runs[existingIdx] = run
  } else {
    runs.unshift(run)
  }
  setLocalRuns(runs)

  // Sync asynchronously to Supabase if configured (non-blocking for instant UI feedback)
  if (isSupabaseConfigured() && supabase) {
    Promise.resolve(
      supabase.from('user_analysis_history').upsert({
        id: run.id,
        module_type: run.moduleId,
        title: run.title,
        target_station: run.stationOrRegion,
        score: run.score,
        status: run.scoreLabel,
        inputs: run.inputs,
        metrics: run.metrics,
        findings: run.findings,
        recommendations: run.recommendations,
        summary: run.executiveSummary,
        code_snippet: run.codeSnippet,
        is_starred: run.isStarred || false,
        created_at: run.createdAt,
      })
    ).catch(e => console.warn('Remote Supabase upsert non-blocking failure:', e))
  }

  // Trigger dispatch event immediately so other components update synchronously
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('polaris:run-saved', { detail: { runId: run.id } }))
  }

  return run
}

/**
 * Toggles the starred state of a run.
 */
export async function toggleStarRun(runId: string): Promise<boolean> {
  const runs = getLocalRuns()
  const target = runs.find(r => r.id === runId)
  if (!target) return false

  target.isStarred = !target.isStarred
  setLocalRuns(runs)

  if (isSupabaseConfigured() && supabase) {
    Promise.resolve(
      supabase
        .from('user_analysis_history')
        .update({ is_starred: target.isStarred })
        .eq('id', runId)
    ).catch(e => console.warn('Supabase star toggle skipped:', e))
  }

  return target.isStarred
}

/**
 * Deletes a run from history.
 */
export async function deleteAnalysisRun(runId: string): Promise<void> {
  const runs = getLocalRuns().filter(r => r.id !== runId)
  setLocalRuns(runs)

  if (isSupabaseConfigured() && supabase) {
    Promise.resolve(
      supabase
        .from('user_analysis_history')
        .delete()
        .eq('id', runId)
    ).catch(e => console.warn('Supabase delete skipped:', e))
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('polaris:run-deleted', { detail: { runId } }))
  }
}

/**
 * Resets local history back to the official 4 sample mission runs.
 */
export function resetToDemoRuns(): AnalysisRun[] {
  setLocalRuns(SAMPLE_MISSION_RUNS)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('polaris:history-reset'))
  }
  return SAMPLE_MISSION_RUNS
}

/**
 * Compares two runs side-by-side and returns detailed metric deltas.
 */
export function compareRuns(runA: AnalysisRun, runB: AnalysisRun): RunComparisonResult {
  const scoreDelta = runB.score - runA.score

  // Align metrics by key
  const metricMapA = new Map(runA.metrics.map(m => [m.key, m]))
  const metricMapB = new Map(runB.metrics.map(m => [m.key, m]))
  const allKeys = Array.from(new Set([...metricMapA.keys(), ...metricMapB.keys()]))

  const metricComparisons = allKeys.map(key => {
    const mA = metricMapA.get(key)
    const mB = metricMapB.get(key)
    const valA = mA?.value ?? 'N/A'
    const valB = mB?.value ?? 'N/A'
    const label = mA?.label ?? mB?.label ?? key
    const unit = mA?.unit ?? mB?.unit ?? ''

    let delta: number | undefined
    let deltaFormatted: string | undefined

    if (typeof valA === 'number' && typeof valB === 'number') {
      delta = Number((valB - valA).toFixed(2))
      deltaFormatted = (delta > 0 ? `+${delta}` : `${delta}`) + (unit ? ` ${unit}` : '')
    }

    return {
      key,
      label,
      valA,
      valB,
      unit,
      delta,
      deltaFormatted,
      statusA: mA?.status || 'neutral',
      statusB: mB?.status || 'neutral',
    }
  })

  const p0CountA = runA.recommendations.filter(r => r.priority === 'P0').length
  const p0CountB = runB.recommendations.filter(r => r.priority === 'P0').length

  return {
    runA,
    runB,
    scoreDelta,
    metricComparisons,
    recommendationDelta: {
      p0CountA,
      p0CountB,
      totalRecsA: runA.recommendations.length,
      totalRecsB: runB.recommendations.length,
    },
  }
}
