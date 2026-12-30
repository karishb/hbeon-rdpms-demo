export type AssetStatus = 'healthy' | 'predictive' | 'failure'

export type AssetCategory =
  | 'point'
  | 'track'
  | 'signal'
  | 'axle'
  | 'gate'
  | 'other'

export type UserRole = 'Station user' | 'Maintenance JE' | 'Division Officer'

export type NavTab = 'yard' | 'alerts' | 'assets' | 'analytics'

export interface TelemetryPoint {
  time: string
  value: number
  secondary?: number
}

export interface SensorReading {
  label: string
  value: string
  unit: string
  nominal: string
  status: AssetStatus
}

export interface YardAsset {
  id: string
  displayId: string
  name: string
  category: AssetCategory
  subType: string
  status: AssetStatus
  location: string
  sensorCount: number
  iotUnitId: string
  lastPacketSec: number
  /** For point machines: normal vs reverse throw position */
  pointPosition?: 'normal' | 'reverse'
  /** For LC gates */
  gateState?: 'closed' | 'open'
  /** For signals */
  signalAspect?: 'red' | 'yellow' | 'green' | 'double-yellow'
  /** Primary metric key for live charts */
  metricName: string
  metricUnit: string
  metricNominal: number
  readings: SensorReading[]
  history: TelemetryPoint[]
  /** Optional fault cause code */
  causeCode?: string
  causeDescription?: string
}

export interface AlertItem {
  id: string
  assetId: string
  displayId: string
  stationCode: string
  severity: 'failure' | 'predictive'
  causeCode: string
  causeSummary: string
  recommendation: string
  openedAtMs: number
  openMinutesInitial: number
  status: 'open' | 'acknowledged' | 'resolved'
  assignedTo: string
  feedbackNote?: string
  acknowledgedBy?: string
  resolvedAt?: string
  isSimulated?: boolean
}

export interface DailyAlertStat {
  date: string
  failure: number
  predictive: number
}

export interface GatewayUnit {
  id: string
  name: string
  zone: string
  protocol: string
  uptimePct: number
  rssiDbm: number
  batteryV: number
  tempC: number
  packetsPerMin: number
  assetsLinked: number
  status: AssetStatus
}

export interface StationConfig {
  code: string
  name: string
  hindiName: string
  zone: string
  division: string
  gatewayName: string
  totalSensors: number
  iotUnits: number
  assets: YardAsset[]
  alerts: AlertItem[]
  dailyStats: DailyAlertStat[]
  gateways: GatewayUnit[]
}

export interface TrainState {
  id: string
  name: string
  number: string
  direction: 'up' | 'down'
  /** Track segment sequence */
  route: string[]
  /** Progress along the entire route [0..1] */
  progress: number
  speedKmph: number
  status: 'running' | 'holding' | 'approaching'
  holdReason?: string
  lineLabel: string
  currentTrackId: string
}

export interface LiveEventLog {
  id: string
  timestamp: string
  type: 'packet' | 'train' | 'point' | 'signal' | 'fault' | 'feedback'
  message: string
  severity?: AssetStatus
}
