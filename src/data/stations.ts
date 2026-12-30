import {
  AlertItem,
  AssetStatus,
  DailyAlertStat,
  GatewayUnit,
  StationConfig,
  TelemetryPoint,
  YardAsset,
} from '../types'

function makeHistory(
  base: number,
  variance: number,
  points = 18,
  trend = 0,
): TelemetryPoint[] {
  const arr: TelemetryPoint[] = []
  const nowMin = 17 * 60 + 58
  for (let i = points - 1; i >= 0; i--) {
    const m = nowMin - i * 2
    const hh = String(Math.floor(m / 60) % 24).padStart(2, '0')
    const mm = String(m % 60).padStart(2, '0')
    const wave = Math.sin(i * 0.75) * variance * 0.65
    const jitter = ((i * 37) % 11 - 5) * variance * 0.1
    const drift = ((points - 1 - i) / points) * trend
    arr.push({
      time: `${hh}:${mm}`,
      value: Number((base + wave + jitter + drift).toFixed(2)),
    })
  }
  return arr
}

function buildTrackCircuit(
  id: string,
  status: AssetStatus = 'healthy',
  location: string,
  causeCode?: string,
  causeDescription?: string,
): YardAsset {
  const feedV = status === 'failure' ? 4.2 : status === 'predictive' ? 7.1 : 8.4
  const relayV = status === 'failure' ? 0.18 : status === 'predictive' ? 1.85 : 2.92
  const ballastOhm =
    status === 'failure' ? 0.8 : status === 'predictive' ? 1.6 : 4.3
  const tprStatus: AssetStatus =
    status === 'failure' ? 'failure' : status === 'predictive' ? 'predictive' : 'healthy'

  return {
    id,
    displayId: id,
    name: `DC Track Circuit ${id}`,
    category: 'track',
    subType: 'DC Track Circuit (QTA2)',
    status,
    location,
    sensorCount: 9,
    iotUnitId: `IOT-TC-${id.slice(2)}`,
    lastPacketSec: 2 + (Number(id.slice(2)) % 4),
    metricName:
      status === 'predictive' ? 'Ballast Resistance' : 'Relay-End Voltage',
    metricUnit: status === 'predictive' ? 'Ω/km' : 'V DC',
    metricNominal: status === 'predictive' ? 3.5 : 2.8,
    readings: [
      {
        label: 'Feed End Voltage',
        value: feedV.toFixed(2),
        unit: 'V DC',
        nominal: '7.5 – 9.5 V',
        status: status === 'failure' ? 'predictive' : 'healthy',
      },
      {
        label: 'Relay End Voltage',
        value: relayV.toFixed(2),
        unit: 'V DC',
        nominal: '2.2 – 3.6 V',
        status: tprStatus,
      },
      {
        label: 'Ballast / Sleeper Res.',
        value: ballastOhm.toFixed(2),
        unit: 'Ω/km',
        nominal: '> 2.5 Ω/km',
        status: status === 'healthy' ? 'healthy' : status,
      },
      {
        label: 'TPR Contact Status',
        value: status === 'failure' ? 'DROPPED (DN)' : 'PICKED UP (UP)',
        unit: 'Digital',
        nominal: 'UP when clear',
        status: status === 'failure' ? 'failure' : 'healthy',
      },
      {
        label: 'TR Coil Current',
        value: (status === 'failure' ? 12 : status === 'predictive' ? 98 : 142).toString(),
        unit: 'mA',
        nominal: '120 – 165 mA',
        status: tprStatus,
      },
    ],
    history: makeHistory(
      status === 'predictive' ? 2.1 : relayV,
      status === 'failure' ? 0.35 : 0.18,
      18,
      status === 'predictive' ? -0.65 : status === 'failure' ? -1.4 : 0.05,
    ),
    causeCode,
    causeDescription,
  }
}

function buildPointMachine(
  num: string,
  status: AssetStatus = 'healthy',
  position: 'normal' | 'reverse' = 'normal',
  location: string,
  causeCode?: string,
  causeDescription?: string,
): YardAsset {
  const throwTime = status === 'predictive' ? 5.8 : status === 'failure' ? 9.4 : 3.4
  const peakAmp = status === 'predictive' ? 6.4 : status === 'failure' ? 8.1 : 4.2
  const normalAmp = status === 'predictive' ? 3.9 : status === 'failure' ? 5.8 : 2.6

  return {
    id: `PT-${num}`,
    displayId: `PT-${num}`,
    name: `Point Machine ${num}`,
    category: 'point',
    subType: 'IRS 110V DC Non-Trailable',
    status,
    location,
    sensorCount: 12,
    iotUnitId: `IOT-PT-${num}`,
    lastPacketSec: 1 + (num.charCodeAt(2) % 3),
    pointPosition: position,
    metricName: 'Throw Time (Reverse)',
    metricUnit: 'sec',
    metricNominal: 4.5,
    readings: [
      {
        label: 'Reverse Throw Time',
        value: throwTime.toFixed(2),
        unit: 'sec',
        nominal: '< 4.5 sec',
        status,
      },
      {
        label: 'Peak Motor Current',
        value: peakAmp.toFixed(2),
        unit: 'A',
        nominal: '3.2 – 5.2 A',
        status: status === 'healthy' ? 'healthy' : status,
      },
      {
        label: 'Running Current',
        value: normalAmp.toFixed(2),
        unit: 'A',
        nominal: '2.0 – 3.3 A',
        status: status === 'healthy' ? 'healthy' : 'predictive',
      },
      {
        label: 'Operating Voltage',
        value: (status === 'failure' ? 92.4 : 109.2).toFixed(1),
        unit: 'V DC',
        nominal: '105 – 115 V',
        status: status === 'failure' ? 'predictive' : 'healthy',
      },
      {
        label: 'Detection Position',
        value: position === 'reverse' ? 'REVERSE (RWR)' : 'NORMAL (NWR)',
        unit: 'Locked',
        nominal: 'Locked & Proved',
        status: status === 'failure' ? 'failure' : 'healthy',
      },
      {
        label: 'Vibration RMS',
        value: (status === 'predictive' ? 4.7 : status === 'failure' ? 7.2 : 1.9).toFixed(1),
        unit: 'mm/s',
        nominal: '< 3.5 mm/s',
        status: status === 'healthy' ? 'healthy' : status,
      },
    ],
    history: makeHistory(
      throwTime - 0.5,
      0.32,
      18,
      status === 'predictive' ? 1.15 : status === 'failure' ? 2.4 : 0.08,
    ),
    causeCode,
    causeDescription,
  }
}

function buildSignal(
  num: string,
  status: AssetStatus = 'healthy',
  aspect: YardAsset['signalAspect'] = 'red',
  location: string,
  causeCode?: string,
  causeDescription?: string,
): YardAsset {
  const id = `S-${num}`
  const lampV = status === 'predictive' ? 88.2 : status === 'failure' ? 42.0 : 108.5
  const lampMa = status === 'predictive' ? 118 : status === 'failure' ? 22 : 168

  return {
    id,
    displayId: id,
    name: `Main Signal ${id}`,
    category: 'signal',
    subType: 'LED Multi-Aspect Colour Light',
    status,
    location,
    sensorCount: 8,
    iotUnitId: `IOT-SG-${num}`,
    lastPacketSec: 2 + (Number(num) % 5),
    signalAspect: aspect,
    metricName: 'Aspect Lamp Voltage',
    metricUnit: 'V AC',
    metricNominal: 110,
    readings: [
      {
        label: 'RG/Aspect Voltage',
        value: lampV.toFixed(1),
        unit: 'V AC',
        nominal: '100 – 118 V',
        status,
      },
      {
        label: 'Lamp Current (LED)',
        value: lampMa.toString(),
        unit: 'mA',
        nominal: '140 – 195 mA',
        status,
      },
      {
        label: 'Active Aspect',
        value: aspect.toUpperCase(),
        unit: 'Proved',
        nominal: 'Interlocked',
        status: 'healthy',
      },
      {
        label: 'ECR Relay Status',
        value: status === 'failure' ? 'DROPPED' : 'PICKED UP',
        unit: 'Digital',
        nominal: 'UP (Lit)',
        status: status === 'failure' ? 'failure' : 'healthy',
      },
    ],
    history: makeHistory(
      lampV + 4,
      2.4,
      18,
      status === 'predictive' ? -9.5 : status === 'failure' ? -30 : 0.4,
    ),
    causeCode,
    causeDescription,
  }
}

function buildAxleCounter(id: string, location: string): YardAsset {
  return {
    id,
    displayId: id,
    name: `Digital Axle Counter ${id}`,
    category: 'axle',
    subType: 'SSDAC Dual-Sensor',
    status: 'healthy',
    location,
    sensorCount: 6,
    iotUnitId: `IOT-${id}`,
    lastPacketSec: 3,
    metricName: 'Receiver Signal',
    metricUnit: 'V RMS',
    metricNominal: 1.4,
    readings: [
      { label: 'Tx Oscillator', value: '21.4', unit: 'kHz', nominal: '21.0 – 22.0', status: 'healthy' },
      { label: 'Rx Amplitude', value: '1.42', unit: 'V RMS', nominal: '1.1 – 1.8 V', status: 'healthy' },
      { label: 'In / Out Count', value: '0 / 0', unit: 'Axles', nominal: 'Balanced', status: 'healthy' },
      { label: 'Vital Relay', value: 'CLEAR', unit: 'Digital', nominal: 'CLEAR', status: 'healthy' },
    ],
    history: makeHistory(1.42, 0.05, 18, 0),
  }
}

function buildGate(id: string, location: string, gateState: 'closed' | 'open' = 'closed'): YardAsset {
  return {
    id,
    displayId: id,
    name: `Interlocked LC Gate ${id}`,
    category: 'gate',
    subType: 'Electrically Lifting Barrier',
    status: 'healthy',
    location,
    sensorCount: 8,
    iotUnitId: `IOT-${id}`,
    lastPacketSec: 4,
    gateState,
    metricName: 'Boom Motor Voltage',
    metricUnit: 'V DC',
    metricNominal: 24,
    readings: [
      { label: 'Gate Status', value: gateState === 'closed' ? 'CLOSED & LOCKED' : 'OPEN TO ROAD', unit: 'Proved', nominal: 'Closed for train', status: 'healthy' },
      { label: 'Boom Supply', value: '24.3', unit: 'V DC', nominal: '22 – 26 V', status: 'healthy' },
      { label: 'Magnet Current', value: '0.48', unit: 'A', nominal: '0.35 – 0.65 A', status: 'healthy' },
      { label: 'Track Warning', value: 'ARMED', unit: 'Digital', nominal: 'ARMED', status: 'healthy' },
    ],
    history: makeHistory(24.3, 0.25, 18, 0),
  }
}

function buildOtherGear(
  id: string,
  name: string,
  subType: string,
  location: string,
  metricName: string,
  metricUnit: string,
  metricNominal: number,
  readings: YardAsset['readings'],
): YardAsset {
  return {
    id,
    displayId: id,
    name,
    category: 'other',
    subType,
    status: 'healthy',
    location,
    sensorCount: 5,
    iotUnitId: `IOT-${id}`,
    lastPacketSec: 3,
    metricName,
    metricUnit,
    metricNominal,
    readings,
    history: makeHistory(metricNominal, metricNominal * 0.025, 18, 0),
  }
}

function buildDMNJAssets(): YardAsset[] {
  const tracks: YardAsset[] = [
    buildTrackCircuit('T-01', 'healthy', 'Up Approach Line'),
    buildTrackCircuit('T-02', 'healthy', 'Up Outer Crossover'),
    buildTrackCircuit('T-03', 'healthy', 'Up Main Throat'),
    buildTrackCircuit('T-04', 'healthy', 'Platform 1 Up Main (W)'),
    buildTrackCircuit('T-05', 'healthy', 'Platform 1 Up Main (E)'),
    buildTrackCircuit('T-06', 'healthy', 'Up East Starter Zone'),
    buildTrackCircuit('T-07', 'healthy', 'Up Departure Line'),
    buildTrackCircuit('T-08', 'healthy', 'Up Advance Starter'),
    buildTrackCircuit('T-09', 'healthy', 'Down Approach Line'),
    buildTrackCircuit('T-10', 'healthy', 'Down Outer Crossover'),
    buildTrackCircuit('T-11', 'healthy', 'Down Main Throat'),
    buildTrackCircuit(
      'T-12',
      'predictive',
      'Platform 2 Down Main (W)',
      'TC BALST/SLPR RES LOW',
      'Ballast & sleeper resistance dropped below 1.8 Ω/km due to moisture/fouling.',
    ),
    buildTrackCircuit('T-13', 'healthy', 'Platform 2 Down Main (E)'),
    buildTrackCircuit('T-14', 'healthy', 'Down East Starter Zone'),
    buildTrackCircuit('T-15', 'healthy', 'Down Departure Line'),
    buildTrackCircuit('T-16', 'healthy', 'Down Advance Starter'),
    buildTrackCircuit('T-17', 'healthy', 'Platform 1 Loop (W)'),
    buildTrackCircuit('T-18', 'healthy', 'Platform 1 Loop (E)'),
    buildTrackCircuit('T-19', 'healthy', 'Platform 2 Loop (W)'),
    buildTrackCircuit(
      'T-20',
      'failure',
      'Platform 2 Loop (E)',
      'TC TR UP TPR DN',
      'Track Relay picked up while Track Proving Relay (TPR) is dropped — check relay contact & cable feed.',
    ),
  ]

  const points: YardAsset[] = [
    buildPointMachine('101A', 'healthy', 'normal', 'West Main Crossover'),
    buildPointMachine('101B', 'healthy', 'normal', 'West Main Crossover'),
    buildPointMachine(
      '102A',
      'predictive',
      'reverse',
      'Up Loop Entry Switch',
      'PT R TIME HIGH',
      'Reverse throw time trending high at 5.8s (threshold 4.5s). Lubrication & clutch check advised.',
    ),
    buildPointMachine('102B', 'healthy', 'normal', 'Up Loop Entry Switch'),
    buildPointMachine('103A', 'healthy', 'normal', 'Down Loop Entry Switch'),
    buildPointMachine('103B', 'healthy', 'normal', 'Down Loop Entry Switch'),
    buildPointMachine('104A', 'healthy', 'normal', 'East Main Crossover'),
    buildPointMachine('104B', 'healthy', 'normal', 'East Main Crossover'),
    buildPointMachine('105A', 'healthy', 'normal', 'Up Loop Exit Switch'),
    buildPointMachine('105B', 'healthy', 'normal', 'Up Loop Exit Switch'),
    buildPointMachine('106A', 'healthy', 'normal', 'Down Loop Exit Switch'),
    buildPointMachine('106B', 'healthy', 'normal', 'Down Loop Exit Switch'),
  ]

  const signals: YardAsset[] = [
    buildSignal('01', 'healthy', 'red', 'Up Home Signal'),
    buildSignal('02', 'healthy', 'red', 'Down Home Signal'),
    buildSignal('03', 'healthy', 'red', 'Up Loop Starter'),
    buildSignal('04', 'healthy', 'red', 'Up Main Starter'),
    buildSignal('05', 'healthy', 'red', 'Down Main Starter'),
    buildSignal(
      '06',
      'predictive',
      'red',
      'Down Loop Starter',
      'SIG RG VOLT/CURR LOW',
      'Red aspect lamp supply dipped to 88.2 V AC / 118 mA. Check cable insulation & LED unit.',
    ),
    buildSignal('07', 'healthy', 'red', 'East Up Advance'),
    buildSignal('08', 'healthy', 'red', 'East Down Home'),
    buildSignal('09', 'healthy', 'red', 'East Up Shunt-Starter'),
    buildSignal('10', 'healthy', 'red', 'East Down Starter'),
    buildSignal('11', 'healthy', 'red', 'Up Loop Reception'),
    buildSignal('12', 'healthy', 'red', 'Up Main Reception'),
    buildSignal('13', 'healthy', 'red', 'Down Main Reception'),
    buildSignal('14', 'healthy', 'red', 'Down Loop Reception'),
    buildSignal('15', 'healthy', 'red', 'West Up Outer'),
    buildSignal('16', 'healthy', 'green', 'West Down Outer'),
  ]

  const axles = [
    buildAxleCounter('AX-01', 'West Yard Entry Block'),
    buildAxleCounter('AX-02', 'East Yard Exit Block'),
  ]

  const gates = [
    buildGate('LC-21', 'West Approach KM 412/6', 'closed'),
    buildGate('LC-22', 'East Approach KM 414/2', 'closed'),
  ]

  const others = [
    buildOtherGear('CO-01', 'Calling-On Signal CO-01', 'Calling-On Aspect', 'West Home Mast', 'CO Voltage', 'V DC', 24, [
      { label: 'Aspect Voltage', value: '24.1', unit: 'V DC', nominal: '22 – 26 V', status: 'healthy' },
      { label: 'Circuit Continuity', value: 'INTACT', unit: 'Digital', nominal: 'INTACT', status: 'healthy' },
    ]),
    buildOtherGear('CO-02', 'Calling-On Signal CO-02', 'Calling-On Aspect', 'East Home Mast', 'CO Voltage', 'V DC', 24, [
      { label: 'Aspect Voltage', value: '23.9', unit: 'V DC', nominal: '22 – 26 V', status: 'healthy' },
      { label: 'Circuit Continuity', value: 'INTACT', unit: 'Digital', nominal: 'INTACT', status: 'healthy' },
    ]),
    buildOtherGear('RO-01', 'Route Indicator RO-01', 'Junction Route Feather', 'S-01 Mast', 'Route LEDs', 'mA', 155, [
      { label: 'LED Array Current', value: '156', unit: 'mA', nominal: '130 – 180 mA', status: 'healthy' },
      { label: 'UECR Proving', value: 'UP', unit: 'Digital', nominal: 'UP', status: 'healthy' },
    ]),
    buildOtherGear('RO-02', 'Route Indicator RO-02', 'Junction Route Feather', 'S-02 Mast', 'Route LEDs', 'mA', 152, [
      { label: 'LED Array Current', value: '152', unit: 'mA', nominal: '130 – 180 mA', status: 'healthy' },
      { label: 'UECR Proving', value: 'UP', unit: 'Digital', nominal: 'UP', status: 'healthy' },
    ]),
    buildOtherGear('SH-01', 'Shunt Signal SH-01', 'Position Light Shunt', 'West Siding Neck', 'Shunt Lamp', 'V AC', 110, [
      { label: 'Lamp Supply', value: '109.4', unit: 'V AC', nominal: '100 – 118 V', status: 'healthy' },
      { label: 'Aspect', value: 'ON (Horizontal)', unit: 'Proved', nominal: 'Interlocked', status: 'healthy' },
    ]),
    buildOtherGear('SH-02', 'Shunt Signal SH-02', 'Position Light Shunt', 'Up Crossover', 'Shunt Lamp', 'V AC', 110, [
      { label: 'Lamp Supply', value: '110.1', unit: 'V AC', nominal: '100 – 118 V', status: 'healthy' },
      { label: 'Aspect', value: 'ON (Horizontal)', unit: 'Proved', nominal: 'Interlocked', status: 'healthy' },
    ]),
    buildOtherGear('SH-03', 'Shunt Signal SH-03', 'Position Light Shunt', 'Down Crossover', 'Shunt Lamp', 'V AC', 110, [
      { label: 'Lamp Supply', value: '108.8', unit: 'V AC', nominal: '100 – 118 V', status: 'healthy' },
      { label: 'Aspect', value: 'OFF (Diagonal)', unit: 'Proved', nominal: 'Interlocked', status: 'healthy' },
    ]),
    buildOtherGear('SH-04', 'Shunt Signal SH-04', 'Position Light Shunt', 'East Siding Neck', 'Shunt Lamp', 'V AC', 110, [
      { label: 'Lamp Supply', value: '110.6', unit: 'V AC', nominal: '100 – 118 V', status: 'healthy' },
      { label: 'Aspect', value: 'ON (Horizontal)', unit: 'Proved', nominal: 'Interlocked', status: 'healthy' },
    ]),
    buildOtherGear('IPS-01', 'Integrated Power Supply IPS-01', 'SMR / Inverter Rack', 'Relay Room', 'DC Bus Voltage', 'V DC', 110, [
      { label: 'AC Mains Input', value: '231.4', unit: 'V AC', nominal: '190 – 260 V', status: 'healthy' },
      { label: 'Battery Bank', value: '114.2', unit: 'V DC', nominal: '108 – 122 V', status: 'healthy' },
      { label: 'Rack Temp.', value: '29.4', unit: '°C', nominal: '< 45 °C', status: 'healthy' },
    ]),
    buildOtherGear('SPD-01', 'Surge Protection Device SPD-01', 'Class B+C Arrester', 'Power Room', 'Leakage Current', 'mA', 0.4, [
      { label: 'Health Flag', value: 'GREEN (OK)', unit: 'Digital', nominal: 'OK', status: 'healthy' },
      { label: 'Leakage Current', value: '0.38', unit: 'mA', nominal: '< 1.0 mA', status: 'healthy' },
    ]),
    buildOtherGear('ELD-01', 'Earth Leakage Detector ELD-01', '110V DC Bus Monitor', 'Relay Room', 'Insulation Res.', 'kΩ', 84, [
      { label: 'Earth Resistance', value: '84.5', unit: 'kΩ', nominal: '> 20 kΩ', status: 'healthy' },
      { label: 'Leakage Current', value: '1.3', unit: 'mA', nominal: '< 15 mA', status: 'healthy' },
    ]),
  ]

  return [...points, ...tracks, ...signals, ...axles, ...gates, ...others]
}

const dmnjDailyStats: DailyAlertStat[] = [
  { date: '17 Dec', failure: 0, predictive: 0 },
  { date: '18 Dec', failure: 0, predictive: 1 },
  { date: '19 Dec', failure: 1, predictive: 2 },
  { date: '20 Dec', failure: 0, predictive: 1 },
  { date: '21 Dec', failure: 0, predictive: 0 },
  { date: '22 Dec', failure: 0, predictive: 0 },
  { date: '23 Dec', failure: 1, predictive: 0 },
  { date: '24 Dec', failure: 0, predictive: 1 },
  { date: '25 Dec', failure: 1, predictive: 1 },
  { date: '26 Dec', failure: 0, predictive: 0 },
  { date: '27 Dec', failure: 0, predictive: 0 },
  { date: '28 Dec', failure: 0, predictive: 0 },
  { date: '29 Dec', failure: 0, predictive: 0 },
  { date: '30 Dec', failure: 1, predictive: 3 },
]

const defaultGateways: GatewayUnit[] = [
  {
    id: 'GW-DMNJ-01',
    name: 'DMNJ Primary Edge Gateway',
    zone: 'Relay Room Rack A',
    protocol: 'MQTT/TLS + Modbus RTU',
    uptimePct: 99.94,
    rssiDbm: -61,
    batteryV: 12.6,
    tempC: 31.2,
    packetsPerMin: 248,
    assetsLinked: 63,
    status: 'healthy',
  },
  {
    id: 'NODE-W-14',
    name: 'West Cabin Field Concentrator',
    zone: 'Location Box W-14',
    protocol: 'RS-485 / LoRa Mesh',
    uptimePct: 99.71,
    rssiDbm: -68,
    batteryV: 12.4,
    tempC: 34.8,
    packetsPerMin: 96,
    assetsLinked: 22,
    status: 'healthy',
  },
  {
    id: 'NODE-E-21',
    name: 'East Cabin Field Concentrator',
    zone: 'Location Box E-21',
    protocol: 'RS-485 / LoRa Mesh',
    uptimePct: 98.92,
    rssiDbm: -74,
    batteryV: 12.1,
    tempC: 36.1,
    packetsPerMin: 89,
    assetsLinked: 21,
    status: 'predictive',
  },
]

export function createInitialStations(): StationConfig[] {
  const now = Date.now()
  const dmnjAlerts: AlertItem[] = [
    {
      id: 'ALT-1001',
      assetId: 'T-20',
      displayId: 'T-20',
      stationCode: 'DMNJ',
      severity: 'failure',
      causeCode: 'TC TR UP TPR DN',
      causeSummary:
        'Track Relay (TR) is picked up while Track Proving Relay (TPR) contact reports dropped.',
      recommendation:
        'Verify TPR coil feed at Location Box E-19, inspect contact fingers, and test insulation resistance.',
      openedAtMs: now - 23 * 60_000,
      openMinutesInitial: 23,
      status: 'open',
      assignedTo: 'JE (Sig) West',
    },
    {
      id: 'ALT-1002',
      assetId: 'PT-102A',
      displayId: 'PT-102A',
      stationCode: 'DMNJ',
      severity: 'predictive',
      causeCode: 'PT R TIME HIGH',
      causeSummary:
        'Point 102A reverse throw time averaged 5.82s over the last 6 operations (limit 4.5s).',
      recommendation:
        'Schedule slide chair lubrication, inspect obstruction clearance, and check friction clutch slip current.',
      openedAtMs: now - 52 * 60_000,
      openMinutesInitial: 52,
      status: 'open',
      assignedTo: 'ESM Point Team',
    },
    {
      id: 'ALT-1003',
      assetId: 'T-12',
      displayId: 'T-12',
      stationCode: 'DMNJ',
      severity: 'predictive',
      causeCode: 'TC BALST/SLPR RES LOW',
      causeSummary:
        'Ballast resistance dropped to 1.60 Ω/km against nominal > 2.5 Ω/km on Down Main Platform 2.',
      recommendation:
        'Check drainage around sleepers near KM 413/4 and inspect glued insulated rail joint.',
      openedAtMs: now - (3 * 60 + 8) * 60_000,
      openMinutesInitial: 188,
      status: 'open',
      assignedTo: 'SSE (Sig) DMNJ',
    },
    {
      id: 'ALT-1004',
      assetId: 'S-06',
      displayId: 'S-06',
      stationCode: 'DMNJ',
      severity: 'predictive',
      causeCode: 'SIG RG VOLT/CURR LOW',
      causeSummary:
        'Signal S-06 red aspect voltage declined to 88.2 V AC and LED current to 118 mA.',
      recommendation:
        'Inspect step-down transformer tap at Location Box E-12 and verify cable terminal tightness.',
      openedAtMs: now - (6 * 60 + 55) * 60_000,
      openMinutesInitial: 415,
      status: 'open',
      assignedTo: 'JE (Sig) East',
    },
  ]

  // Build Ajmer (AII) with 1 predictive fault on PT-104A
  const aiiAssets = buildDMNJAssets().map((a) => {
    if (a.id === 'T-20') return buildTrackCircuit('T-20', 'healthy', 'Platform 2 Loop (E)')
    if (a.id === 'T-12') return buildTrackCircuit('T-12', 'healthy', 'Platform 2 Down Main (W)')
    if (a.id === 'S-06') return buildSignal('06', 'healthy', 'red', 'Down Loop Starter')
    if (a.id === 'PT-102A') return buildPointMachine('102A', 'healthy', 'normal', 'Up Loop Entry Switch')
    if (a.id === 'PT-104A')
      return buildPointMachine(
        '104A',
        'predictive',
        'reverse',
        'East Main Crossover',
        'PT PEAK CURR HIGH',
        'Peak motor current reached 6.7 A during reverse throw. Check dry slide chairs.',
      )
    return a
  })

  // Build Kishangarh (KSG) all healthy
  const ksgAssets = buildDMNJAssets().map((a) => {
    if (a.id === 'T-20') return buildTrackCircuit('T-20', 'healthy', 'Platform 2 Loop (E)')
    if (a.id === 'T-12') return buildTrackCircuit('T-12', 'healthy', 'Platform 2 Down Main (W)')
    if (a.id === 'S-06') return buildSignal('06', 'healthy', 'red', 'Down Loop Starter')
    if (a.id === 'PT-102A') return buildPointMachine('102A', 'healthy', 'normal', 'Up Loop Entry Switch')
    return a
  })

  return [
    {
      code: 'DMNJ',
      name: 'Demo Nagar Jn',
      hindiName: 'डेमो नगर जं.',
      zone: 'NWR',
      division: 'Ajmer (AII)',
      gatewayName: '1 station gateway',
      totalSensors: 533,
      iotUnits: 45,
      assets: buildDMNJAssets(),
      alerts: dmnjAlerts,
      dailyStats: dmnjDailyStats,
      gateways: defaultGateways,
    },
    {
      code: 'AII',
      name: 'Ajmer Junction',
      hindiName: 'अजमेर जं.',
      zone: 'NWR',
      division: 'Ajmer (AII)',
      gatewayName: '2 station gateways',
      totalSensors: 562,
      iotUnits: 48,
      assets: aiiAssets,
      alerts: [
        {
          id: 'ALT-2001',
          assetId: 'PT-104A',
          displayId: 'PT-104A',
          stationCode: 'AII',
          severity: 'predictive',
          causeCode: 'PT PEAK CURR HIGH',
          causeSummary: 'Peak current spiked to 6.7 A on reverse throw.',
          recommendation: 'Clean & lubricate slide chairs on East Main Crossover.',
          openedAtMs: now - 41 * 60_000,
          openMinutesInitial: 41,
          status: 'open',
          assignedTo: 'ESM Team AII',
        },
      ],
      dailyStats: dmnjDailyStats.map((d, i) => ({
        ...d,
        failure: i === 5 ? 1 : 0,
        predictive: i === 13 ? 1 : d.predictive > 0 ? 1 : 0,
      })),
      gateways: defaultGateways.map((g) => ({
        ...g,
        id: g.id.replace('DMNJ', 'AII'),
        name: g.name.replace('DMNJ', 'AII'),
        status: 'healthy',
      })),
    },
    {
      code: 'KSG',
      name: 'Kishangarh',
      hindiName: 'किशनगढ़',
      zone: 'NWR',
      division: 'Ajmer (AII)',
      gatewayName: '1 station gateway',
      totalSensors: 510,
      iotUnits: 42,
      assets: ksgAssets,
      alerts: [],
      dailyStats: dmnjDailyStats.map((d, i) => ({
        ...d,
        failure: 0,
        predictive: i === 2 || i === 8 ? 1 : 0,
      })),
      gateways: defaultGateways.map((g) => ({
        ...g,
        id: g.id.replace('DMNJ', 'KSG'),
        name: g.name.replace('DMNJ', 'KSG'),
        status: 'healthy',
      })),
    },
  ]
}

export const FAULT_PRESETS = [
  {
    code: 'TC TR UP TPR DN',
    category: 'track' as const,
    severity: 'failure' as const,
    summary: 'Track Relay UP while Track Proving Relay (TPR) dropped.',
    recommendation: 'Inspect TPR relay coil feed and location box terminals.',
  },
  {
    code: 'TC BALST/SLPR RES LOW',
    category: 'track' as const,
    severity: 'predictive' as const,
    summary: 'Ballast / sleeper resistance trending below 1.8 Ω/km.',
    recommendation: 'Check drainage, wet ballast, and glued rail joint insulation.',
  },
  {
    code: 'PT R TIME HIGH',
    category: 'point' as const,
    severity: 'predictive' as const,
    summary: 'Point reverse throw time exceeded 4.5s threshold.',
    recommendation: 'Lubricate slide chairs and verify obstruction clearance.',
  },
  {
    code: 'PT MOTOR STALL CURR',
    category: 'point' as const,
    severity: 'failure' as const,
    summary: 'Point motor drew sustained stall current (> 7.5 A) without locking.',
    recommendation: 'Block point immediately and inspect for stone/foreign obstruction.',
  },
  {
    code: 'SIG RG VOLT/CURR LOW',
    category: 'signal' as const,
    severity: 'predictive' as const,
    summary: 'Signal red aspect voltage/current dropped below healthy band.',
    recommendation: 'Inspect transformer tap and LED unit health.',
  },
  {
    code: 'AX RESET REQUIRED',
    category: 'axle' as const,
    severity: 'failure' as const,
    summary: 'Axle counter in/out balance mismatch detected on block section.',
    recommendation: 'Follow joint reset procedure after verifying track is clear.',
  },
]

export function formatOpenDuration(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} min`
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h} h ${String(m).padStart(2, '0')} min`
}
