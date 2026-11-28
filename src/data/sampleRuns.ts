export interface AnalysisMetric {
  key: string
  label: string
  value: string | number
  unit?: string
  baseline?: string | number
  status: 'optimal' | 'warning' | 'critical' | 'neutral'
  changePercent?: number
}

export interface AnomalyFinding {
  id: string
  parameter: string
  observed: string
  climatologicalBaseline: string
  severity: 'low' | 'moderate' | 'high' | 'critical'
  description: string
  detectionMethod: string
}

export interface ActionableRecommendation {
  id: string
  priority: 'P0' | 'P1' | 'P2'
  priorityLabel: 'Immediate Mitigation' | 'Operational Adjustment' | 'Policy / Protocol'
  title: string
  action: string
  responsibleParty: string
  timeframe: string
  mitigationImpact: string
}

export interface AnalysisRun {
  id: string
  moduleId: 'telemetry-auditor' | 'logistics-planner' | 'compliance-inspector' | 'synthesis-communicator'
  moduleName: string
  title: string
  stationOrRegion: string
  createdAt: string
  author: string
  score: number
  scoreLabel: string
  scoreStatus: 'optimal' | 'good' | 'warning' | 'critical'
  executiveSummary: string
  inputs: Record<string, any>
  metrics: AnalysisMetric[]
  findings: AnomalyFinding[]
  recommendations: ActionableRecommendation[]
  codeSnippet?: {
    language: string
    code: string
    description: string
  }
  isStarred?: boolean
  notes?: string
}

export const SAMPLE_JURY_RUNS: AnalysisRun[] = [
  {
    id: 'run-maitri-ebc-audit-2026',
    moduleId: 'telemetry-auditor',
    moduleName: 'Cryospheric & Climate Telemetry Auditor',
    title: 'Maitri Atmospheric Black Carbon & Katabatic Wind Telemetry Audit',
    stationOrRegion: 'Maitri Station, Schirmacher Oasis (70°45′S, 11°44′E)',
    createdAt: '2026-11-28T09:30:00.000Z',
    author: 'Dr. Rajesh Sharma (Lead Cryosphere Investigator · SIH Jury Guest)',
    score: 74,
    scoreLabel: 'Elevated Aerosol Influx Detected',
    scoreStatus: 'warning',
    executiveSummary:
      'Continuous 7-wavelength Aethalometer downlinks at Maitri station registered an anomalous equivalent black carbon (EBC) surge peaking at 34.2 ng/m³ against the pristine Antarctic background of 8.4 ng/m³. Coupled HYSPLIT trajectory back-tracing reveals episodic long-range tropospheric transport originating from South American biomass burning, channeled by intense katabatic wind shear (44 kts).',
    inputs: {
      targetStation: 'Maitri Base',
      sensorArray: 'AE-33 7-Wavelength Aethalometer & AWS Sonic Anemometer',
      samplingWindow: '72-Hour Continuous Sweep',
      opticalAbsorptionCoeff: '14.8 m²/g',
      katabaticThreshold: '35 kts',
    },
    metrics: [
      {
        key: 'ebc_concentration',
        label: 'Equivalent Black Carbon (EBC)',
        value: 34.2,
        unit: 'ng/m³',
        baseline: 8.4,
        status: 'critical',
        changePercent: 307,
      },
      {
        key: 'katabatic_velocity',
        label: 'Katabatic Wind Velocity',
        value: 44.1,
        unit: 'kts',
        baseline: 22.0,
        status: 'warning',
        changePercent: 100,
      },
      {
        key: 'surface_ozone',
        label: 'Tropospheric Surface Ozone',
        value: 284,
        unit: 'DU',
        baseline: 290,
        status: 'optimal',
        changePercent: -2,
      },
      {
        key: 'albedo_decay',
        label: 'Snow Albedo Reduction Rate',
        value: '0.042',
        unit: 'index/wk',
        baseline: '0.008',
        status: 'warning',
        changePercent: 425,
      },
    ],
    findings: [
      {
        id: 'find-1',
        parameter: 'Aerosol Mass Density (880 nm)',
        observed: '34.2 ng/m³',
        climatologicalBaseline: '8.4 ng/m³ (Nov Mean)',
        severity: 'high',
        description: 'Sustained optical absorption peak across 72 hours, exceeding 3σ climatological thresholds.',
        detectionMethod: 'DualSpot Dual-Wavelength Compensation Filter',
      },
      {
        id: 'find-2',
        parameter: 'Boundary Layer Shearing',
        observed: '44 kts ESE',
        climatologicalBaseline: '22 kts ESE',
        severity: 'moderate',
        description: 'Accelerated katabatic drainage flow from polar plateau transporting suspended aerosol layer into ice sheet margin.',
        detectionMethod: 'Ultrasonic 3-Axis Wind Anemometer',
      },
    ],
    recommendations: [
      {
        id: 'rec-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Calibrate Optical Quartz Filters & Trigger Micro-Spectrometry',
        action: 'Switch Aethalometer sampling spot tape to high-density quartz mode and preserve loaded filters in liquid nitrogen container for isotopic Carbon-14 source attribution in NCPOR Goa.',
        responsibleParty: 'Station Atmospheric Science Lead',
        timeframe: 'Immediate (0–6 Hours)',
        mitigationImpact: 'Prevents optical saturation and guarantees provenance verification for peer-reviewed publication.',
      },
      {
        id: 'rec-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Cross-Correlate Satellite CALIOP Lidar Overpasses',
        action: 'Request high-resolution aerosol vertical extinction profiles from NASA CALIPSO / EarthCARE during the 14:00 UTC orbital pass over Queen Maud Land.',
        responsibleParty: 'NCPOR Satellite Remote Sensing Division',
        timeframe: 'Within 24 Hours',
        mitigationImpact: 'Validates whether transport layer is confined to surface inversion or upper troposphere.',
      },
      {
        id: 'rec-3',
        priority: 'P2',
        priorityLabel: 'Policy / Protocol',
        title: 'Notify Antarctic Treaty Clean Air Working Group',
        action: 'Log the 34.2 ng/m³ episodic anomaly into the international SCAR Antarctic Environmental Portal registry.',
        responsibleParty: 'MoES Polar Policy Cell',
        timeframe: '7 Days',
        mitigationImpact: 'Ensures multilateral transparency under Protocol on Environmental Protection (Madrid Protocol).',
      },
    ],
    codeSnippet: {
      language: 'python',
      description: 'Audit & reproduce Maitri Black Carbon spike from POLARIS Open API',
      code: `import pandas as pd
import numpy as np

# Load POLARIS Maitri Downlink Telemetry Stream
url = "https://polaris.gov.in/api/v1/telemetry/maitri-ebc-stream.csv"
df = pd.read_csv(url, parse_dates=['timestamp'])

# Compute Rolling 12-Hour Baseline & Anomaly Delta
df['ebc_rolling_mean'] = df['ebc_ng_m3'].rolling(window=12, min_periods=1).mean()
df['sigma_deviation'] = (df['ebc_ng_m3'] - 8.4) / 4.2

# Flag P0 Critical Events (> 3-Sigma)
anomalies = df[df['sigma_deviation'] > 3.0]
print(f"Total Critical Transports Detected: {len(anomalies)}")
print(anomalies[['timestamp', 'ebc_ng_m3', 'wind_speed_kts', 'sigma_deviation']].head())`,
    },
    isStarred: true,
  },
  {
    id: 'run-44th-isea-logistics-2026',
    moduleId: 'logistics-planner',
    moduleName: 'Polar Expedition & Fleet Logistics Planner',
    title: '44th ISEA Maitri-Bharati Icebreaker Logistics & Fuel Autonomy Assessment',
    stationOrRegion: 'Prydz Bay & Astrid Ridge (Indian Ocean Sector, 69°S)',
    createdAt: '2026-11-27T14:15:00.000Z',
    author: 'Dr. Rajesh Sharma (Lead Cryosphere Investigator · SIH Jury Guest)',
    score: 88,
    scoreLabel: 'Mission Go · Optimal Operating Window',
    scoreStatus: 'optimal',
    executiveSummary:
      'Multi-variable voyage simulation for the chartered ice-class cargo vessel MV Vasiliy Golovnin and scientific tender ORV Sagar Nidhi. Fuel autonomy reserve margin is computed at 42 days beyond contingency requirements. Fast-ice consolidation along Prydz Bay remains within 1.4m thickness, allowing direct mooring access to Bharati station wharf.',
    inputs: {
      vesselClass: 'Ice-Class Arc7 / Polar Class 3',
      cargoPayloadTonnes: 520,
      fuelBunkerTonnage: 1240,
      scientificPersonnel: 48,
      winterOverCrew: 24,
      seaIceFastLimitMeters: 1.8,
    },
    metrics: [
      {
        key: 'fuel_autonomy_days',
        label: 'Fuel Autonomy Buffer',
        value: 72,
        unit: 'days',
        baseline: 55,
        status: 'optimal',
        changePercent: 30,
      },
      {
        key: 'icebreaker_hull_stress',
        label: 'Hull Stress Rating (FEA)',
        value: 38,
        unit: '% of limit',
        baseline: 50,
        status: 'optimal',
        changePercent: -24,
      },
      {
        key: 'cargo_transfer_window',
        label: 'Helicopter Sling Load Window',
        value: 94,
        unit: 'hours',
        baseline: 60,
        status: 'optimal',
        changePercent: 56,
      },
      {
        key: 'contingency_reserve',
        label: 'Emergency Evacuation Buffer',
        value: 100,
        unit: '% Pass',
        baseline: 100,
        status: 'optimal',
      },
    ],
    findings: [
      {
        id: 'find-log-1',
        parameter: 'Fast-Ice Entry Channel',
        observed: '1.2–1.4 m Consolidation',
        climatologicalBaseline: '1.8–2.1 m (Late Spring)',
        severity: 'low',
        description: 'Unusually favorable leads in fast-ice allow vessel to close to within 4.2 km of Larsemann Hills shoreline.',
        detectionMethod: 'Sentinel-1 SAR Radar Composite Overlay',
      },
    ],
    recommendations: [
      {
        id: 'rec-log-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Initiate Bharati Heavy Fuel Transfer via Flexible Pipeline',
        action: 'Deploy heated floating hose line across fast-ice shelf during the forecasted 48-hour calm wind window (< 10 kts).',
        responsibleParty: 'Expedition Logistics Commander & Marine Engineers',
        timeframe: 'Dec 02–04, 2026',
        mitigationImpact: 'Eliminates reliance on helicopter sling fuel totes, reducing carbon footprint by 84%.',
      },
      {
        id: 'rec-log-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Pre-Stage Over-Snow Convoy Route to Maitri',
        action: 'Dispatch PistenBully tracked vehicles with ground-penetrating radar (GPR) to verify snow bridge integrity across Schirmacher crevasse zone.',
        responsibleParty: 'Over-Snow Traverse Team',
        timeframe: 'Dec 08, 2026',
        mitigationImpact: 'Guarantees 100% zero-crevasse hazard rating for heavy containerized laboratories.',
      },
    ],
    codeSnippet: {
      language: 'python',
      description: 'Calculate fuel burn rate and autonomy buffer across ice thicknesses',
      code: `def compute_polar_fuel_reserve(open_water_nm, ice_nm, ice_thickness_m, bunker_metric_tonnes):
    OPEN_BURN_PER_NM = 0.045  # tonnes/nm
    ICE_BURN_FACTOR = 1.0 + (ice_thickness_m * 1.8)
    
    total_fuel_needed = (open_water_nm * OPEN_BURN_PER_NM) + (ice_nm * OPEN_BURN_PER_NM * ICE_BURN_FACTOR)
    reserve_margin = (bunker_metric_tonnes - total_fuel_needed) / total_fuel_needed * 100
    return {
        "fuel_needed_tonnes": round(total_fuel_needed, 1),
        "reserve_margin_pct": round(reserve_margin, 1),
        "status": "APPROVED" if reserve_margin >= 30.0 else "UNSAFE_BUFFER"
    }

print(compute_polar_fuel_reserve(open_water_nm=3200, ice_nm=480, ice_thickness_m=1.3, bunker_metric_tonnes=1240))`,
    },
    isStarred: true,
  },
  {
    id: 'run-larsemann-compliance-2026',
    moduleId: 'compliance-inspector',
    moduleName: 'Antarctic Treaty & Environmental Compliance Inspector',
    title: 'Larsemann Hills ASPA-169 Environmental Treaty Compliance Audit',
    stationOrRegion: 'Larsemann Hills, Princess Elizabeth Land (ASPA No. 169)',
    createdAt: '2026-11-26T18:00:00.000Z',
    author: 'Dr. Rajesh Sharma (Lead Cryosphere Investigator · SIH Jury Guest)',
    score: 96,
    scoreLabel: 'Exemplary Treaty Compliance',
    scoreStatus: 'optimal',
    executiveSummary:
      'Rigorous environmental impact assessment (EIA) audit for Bharati Station operations under the Protocol on Environmental Protection to the Antarctic Treaty (Madrid Protocol). Biosecurity sterilization, greywater filtration efficiency (99.2%), zero-incineration waste compaction, and wildlife buffer zone tracking achieved full compliance.',
    inputs: {
      treatyInstrument: 'Madrid Protocol (Annex I, II, III, IV, V)',
      areaDesignation: 'Antarctic Specially Protected Area (ASPA No. 169)',
      wasteAuditCategory: 'Category A (Toxic/Fuel) & Category B (Organic Waste)',
      wastewaterTreatment: 'Membrane Bio-Reactor (MBR) + UV Disinfection',
    },
    metrics: [
      {
        key: 'eia_compliance_score',
        label: 'Madrid Protocol Compliance Score',
        value: 96,
        unit: '/100',
        baseline: 85,
        status: 'optimal',
        changePercent: 12.9,
      },
      {
        key: 'greywater_bod_reduction',
        label: 'Greywater BOD Reduction',
        value: 99.2,
        unit: '%',
        baseline: 95.0,
        status: 'optimal',
        changePercent: 4.4,
      },
      {
        key: 'waste_retrograde_rate',
        label: 'Zero-Waste Landfill Retrograde',
        value: 100,
        unit: '% Retrograde',
        baseline: 100,
        status: 'optimal',
      },
      {
        key: 'wildlife_buffer_breaches',
        label: 'Wildlife Buffer Breaches (Skua/Adélie)',
        value: 0,
        unit: 'incidents',
        baseline: 0,
        status: 'optimal',
      },
    ],
    findings: [
      {
        id: 'find-comp-1',
        parameter: 'Biosecurity Footwear Sterilization',
        observed: '100% Mandatory Virkon Bath Entry',
        climatologicalBaseline: 'CEP Non-Native Species Guidelines',
        severity: 'low',
        description: 'Zero introduced non-native propagules, seeds, or soil microbiomes detected across 12 monitoring quadrants.',
        detectionMethod: 'High-Throughput 16S rRNA Metagenomic Environmental Swab',
      },
    ],
    recommendations: [
      {
        id: 'rec-comp-1',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Upgrade Automated Solar PV & Wind Hybrid Array at Bharati',
        action: 'Expand station hybrid generation by 30 kW to further displace diesel fuel burn during 24-hour polar day.',
        responsibleParty: 'Station Electrical Engineering Division',
        timeframe: 'Next Season (45th ISEA)',
        mitigationImpact: 'Reduces station CO2 emissions by an additional 42 metric tonnes per year.',
      },
      {
        id: 'rec-comp-2',
        priority: 'P2',
        priorityLabel: 'Policy / Protocol',
        title: 'Submit CEP Information Paper at 47th ATCM',
        action: 'Draft Information Paper on Indian Long-Term Microplastic Monitoring in Larsemann Hills freshwater lakes for ATCM delegates.',
        responsibleParty: 'MoES Earth Sciences Treaty Delegation',
        timeframe: 'May 2027',
        mitigationImpact: 'Reinforces India’s scientific diplomacy and leadership in Antarctic environmental stewardship.',
      },
    ],
    codeSnippet: {
      language: 'markdown',
      description: 'Format formal ATCM Environmental Scorecard for CEP Delegation',
      code: `### POLARIS COMPLIANCE DOSSIER · MADRID PROTOCOL
- **Station**: Bharati Station (69°24′S, 76°11′E)
- **Treaty Status**: Madrid Protocol (Annex I-V) Fully Certified
- **Water Recycling**: 99.2% Membrane Filtration (Zero Untreated Discharge)
- **Waste Protocol**: 100% Solid Waste Retrograded to Mainland India
- **Auditor**: Dr. Rajesh Sharma, Lead Cryosphere Investigator`,
    },
    isStarred: false,
  },
  {
    id: 'run-indarc-synthesis-2026',
    moduleId: 'synthesis-communicator',
    moduleName: 'AI Science Synthesis & Multi-Channel Communicator',
    title: 'IndARC Kongsfjorden Atlantic Water Intrusion Synthesis & Outreach Kit',
    stationOrRegion: 'Kongsfjorden, Svalbard, Arctic (78°55′N, 11°56′E)',
    createdAt: '2026-11-25T11:00:00.000Z',
    author: 'Dr. Rajesh Sharma (Lead Cryosphere Investigator · SIH Jury Guest)',
    score: 92,
    scoreLabel: 'Multi-Channel Dissemination Package Ready',
    scoreStatus: 'optimal',
    executiveSummary:
      'AI synthesis and dissemination dossier translating deep mooring telemetry from India’s IndARC observatory (192m depth in Kongsfjorden, Svalbard). Explains seasonal intrusion of warm Transformed Atlantic Water (TAW) and its teleconnection with Arctic sea-ice thinning and Indian monsoon variability.',
    inputs: {
      instrumentPlatform: 'IndARC Deep Moored Oceanographic Array',
      sensorArray: 'Seabird SBE CTD, ADCP Current Meter, Dissolved Oxygen Sensor',
      audiencePreset: 'Multi-Tier (Students, Educators, Scientists, Policy)',
      disseminationChannels: 'Policy Brief, Academic Abstract, 60s Video Script, Social Thread',
    },
    metrics: [
      {
        key: 'ocean_temp_anomaly',
        label: '192m Fjord Temperature Anomaly',
        value: '+1.24',
        unit: '°C above mean',
        baseline: '0.00',
        status: 'warning',
        changePercent: 124,
      },
      {
        key: 'atlantic_water_flux',
        label: 'Atlantic Inflow Current Velocity',
        value: '18.4',
        unit: 'cm/s',
        baseline: '11.0',
        status: 'warning',
        changePercent: 67,
      },
      {
        key: 'dissolved_oxygen',
        label: 'Benthic Dissolved Oxygen',
        value: '6.8',
        unit: 'ml/L',
        baseline: '7.1',
        status: 'optimal',
        changePercent: -4,
      },
    ],
    findings: [
      {
        id: 'find-ind-1',
        parameter: 'Sub-surface Atlantification',
        observed: 'Pulse of 3.8°C Saline Water at 150–192 m Depth',
        climatologicalBaseline: 'Sub-Zero Polar Water Layer',
        severity: 'high',
        description: 'Wintertime inflow of Atlantic water prevents surface ice formation in inner fjord and alters zooplankton Calanus finmarchicus life cycle.',
        detectionMethod: 'High-Frequency Seabird Moored CTD Sensor Ring',
      },
    ],
    recommendations: [
      {
        id: 'rec-ind-1',
        priority: 'P0',
        priorityLabel: 'Immediate Mitigation',
        title: 'Publish Real-Time Fjord Heat Budget to Arctic Council Ocean Portal',
        action: 'Push standardized NetCDF telemetry to Svalbard Integrated Arctic Earth Observing System (SIOS) open repository.',
        responsibleParty: 'IndARC Ocean Data Operations',
        timeframe: 'Immediate',
        mitigationImpact: 'Ensures multilateral validation and enhances India’s sovereign Arctic profile.',
      },
      {
        id: 'rec-ind-2',
        priority: 'P1',
        priorityLabel: 'Operational Adjustment',
        title: 'Correlate IndARC Winter Heat Flux with IMD Indian Monsoon Forecast Models',
        action: 'Ingest Atlantic inflow velocity time-series into coupled ocean-atmosphere models to evaluate teleconnections with Western Disturbances in Northern India.',
        responsibleParty: 'MoES Climate Teleconnection Working Group',
        timeframe: '2 Weeks',
        mitigationImpact: 'Directly links high-latitude Arctic science to Indian agricultural and precipitation security.',
      },
    ],
    codeSnippet: {
      language: 'markdown',
      description: '60-Second Video Script for Social Science Outreach',
      code: `[SCENE 1 - 0:00 to 0:15]
VISUAL: Drone shot of ice-covered Kongsfjorden, Svalbard. Fast cut to underwater graphic of IndARC yellow buoy at 192 meters depth.
NARRATOR: "Deep beneath the frozen Arctic ice, an Indian sensor is listening to the heartbeat of our planet."

[SCENE 2 - 0:15 to 0:35]
VISUAL: Blue warm current graphics surging into the fjord. CTD telemetry graphs showing +1.2°C temperature spike.
NARRATOR: "India's IndARC observatory just detected an unexpected pulse of warm Atlantic water entering the Arctic fjord. Why does this matter in New Delhi and Mumbai?"

[SCENE 3 - 0:35 to 0:60]
VISUAL: Split screen showing Arctic sea ice melting and satellite radar map of the Indian Monsoon.
NARRATOR: "Because what happens in the Arctic doesn't stay in the Arctic. Warm Arctic waters shift the jet stream, changing how monsoon rains fall on Indian farms. Explore the live data today on POLARIS."`,
    },
    isStarred: true,
  },
]
