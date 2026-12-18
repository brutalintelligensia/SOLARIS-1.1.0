import type { Panel, Battery, Inverter } from '../data/equipment'

export type Inputs = {
  panel: Panel; battery: Battery; inverter: Inverter
  panelCount: number; series: number; batteryCount: number
  loadKw: number; dailyHours: number; location: string
  tilt: number; shading: number; ambient: number; reserve: number
}
export type Hour = { hour: string; pv: number; load: number; battery: number; grid: number; export: number; soc: number }
export type Result = {
  hours: Hour[]; pvKwh: number; loadKwh: number; unmetKwh: number; gridKwh: number
  exportKwh: number; batteryEnergy: number; usableBatteryKwh: number; autonomyHours: number
  peakPv: number; inverterUtil: number; warnings: string[]
}
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const profiles: Record<string, { peak: number }> = {
  Lagos: { peak: 5.0 }, Abuja: { peak: 5.4 }, Kaduna: { peak: 5.7 }, Kano: { peak: 5.9 },
  'Port Harcourt': { peak: 4.7 }, Ibadan: { peak: 5.2 }, Benin: { peak: 5.0 }, Enugu: { peak: 5.1 }, Custom: { peak: 5.0 }
}
const solarShape = [0,0,0,0,0,0.02,0.08,0.2,0.42,0.65,0.83,0.96,1,0.98,0.88,0.68,0.43,0.2,0.06,0,0,0,0,0]
const loadShape = Array.from({ length: 24 }, (_, h) => h >= 6 && h <= 9 ? 1.15 : h >= 18 && h <= 23 ? 1.35 : 0.72)

/** Simplified hourly energy balance. Values are estimates, not a validated PV design. */
export function simulate(x: Inputs): Result {
  const warnings: string[] = []
  const profile = profiles[x.location] ?? profiles.Lagos
  const valid = Number.isFinite(x.panelCount) && x.panelCount > 0 && Number.isFinite(x.series) && x.series > 0 &&
    Number.isFinite(x.batteryCount) && x.batteryCount > 0 && x.loadKw > 0 && x.dailyHours > 0
  if (!valid) {
    return { hours: [], pvKwh: 0, loadKwh: 0, unmetKwh: 0, gridKwh: 0, exportKwh: 0, batteryEnergy: 0, usableBatteryKwh: 0, autonomyHours: 0, peakPv: 0, inverterUtil: 0, warnings: ['Enter positive values for panel count, string size, battery count, load and operating hours.'] }
  }

  const pvKw = x.panelCount * x.panel.watts / 1000
  const nominalBatteryKwh = x.battery.voltage * x.battery.capacityAh * x.batteryCount / 1000
  const minSoc = Math.max(1 - clamp(x.battery.usableDoD, 0, 1), clamp(x.reserve, 0, 95) / 100)
  const usableBatteryKwh = nominalBatteryKwh * (1 - minSoc)
  const dailyLoadKwh = x.loadKw * clamp(x.dailyHours, 1, 24)
  // A simple temperature derate; module temperature is not modelled explicitly.
  const temperatureFactor = clamp(1 + (x.panel.tempCoeff / 100) * (x.ambient + 20 - 25), 0.7, 1.05)
  const shadeFactor = 1 - clamp(x.shading, 0, 90) / 100
  const dailyPvKwh = pvKw * profile.peak * temperatureFactor * shadeFactor * 0.82
  const solarTotal = solarShape.reduce((sum, value) => sum + value, 0)
  const loadTotal = loadShape.reduce((sum, value) => sum + value, 0)
  let storedKwh = nominalBatteryKwh * 0.75
  storedKwh = clamp(storedKwh, nominalBatteryKwh * minSoc, nominalBatteryKwh)
  const hours: Hour[] = []
  let gridKwh = 0, exportKwh = 0, peakPv = 0
  const inverterEfficiency = clamp(x.inverter.efficiency, 0.5, 1)
  const chargeEfficiency = Math.sqrt(clamp(x.battery.roundTrip, 0.5, 1))
  const dischargeEfficiency = chargeEfficiency
  const chargeLimitKw = x.battery.maxChargeA * x.battery.voltage * x.batteryCount / 1000
  const dischargeLimitKw = x.battery.maxDischargeA * x.battery.voltage * x.batteryCount / 1000
  const minStoredKwh = nominalBatteryKwh * minSoc

  for (let h = 0; h < 24; h++) {
    const pv = dailyPvKwh * solarShape[h] / solarTotal // one-hour interval, therefore kWh also equals average kW
    const load = dailyLoadKwh * loadShape[h] / loadTotal
    peakPv = Math.max(peakPv, pv)
    const pvToLoad = Math.min(pv * inverterEfficiency, load)
    let remainingPv = Math.max(0, pv * inverterEfficiency - pvToLoad)
    let remainingLoad = Math.max(0, load - pvToLoad)
    let battery = 0, grid = 0, exported = 0

    if (remainingPv > 0) {
      const headroom = Math.max(0, nominalBatteryKwh - storedKwh)
      const chargeInput = Math.min(remainingPv, chargeLimitKw, headroom / Math.max(chargeEfficiency, 0.01))
      storedKwh += chargeInput * chargeEfficiency
      remainingPv -= chargeInput
      exported = remainingPv
    }
    if (remainingLoad > 0) {
      const available = Math.max(0, storedKwh - minStoredKwh)
      const batteryOutput = Math.min(remainingLoad, dischargeLimitKw, available * dischargeEfficiency)
      battery = batteryOutput
      storedKwh -= batteryOutput / Math.max(dischargeEfficiency, 0.01)
      remainingLoad -= batteryOutput
      grid = remainingLoad // Grid is assumed available; this is not an outage simulation.
    }
    gridKwh += grid
    exportKwh += exported
    hours.push({ hour: `${String(h).padStart(2, '0')}:00`, pv: +pv.toFixed(3), load: +load.toFixed(3), battery: +battery.toFixed(3), grid: +grid.toFixed(3), export: +exported.toFixed(3), soc: +(storedKwh / Math.max(nominalBatteryKwh, 0.001) * 100).toFixed(1) })
  }

  const actualPv = hours.reduce((sum, h) => sum + h.pv, 0)
  const actualLoad = hours.reduce((sum, h) => sum + h.load, 0)
  if (pvKw > x.inverter.ratedKw * 1.5) warnings.push('PV array exceeds 150% of inverter rated AC power. Check the exact inverter DC oversizing allowance.')
  if (x.inverter.batteryVoltage !== x.battery.voltage && !(x.inverter.batteryVoltage === 48 && x.battery.voltage === 51.2)) warnings.push('Battery nominal voltage class may not match inverter requirements. Confirm supported voltage and BMS communication.')
  if (x.loadKw > x.inverter.ratedKw) warnings.push('Connected load exceeds inverter rated output power.')
  if (x.panelCount % x.series !== 0) warnings.push('Panel count should be a positive multiple of panels per series string.')
  if (x.series * x.panel.vmp < x.inverter.mpptMin && x.inverter.mpptMin > 0) warnings.push('Estimated string Vmp is below the inverter MPPT operating range.')
  if (x.series * x.panel.vmp > x.inverter.mpptMax && x.inverter.mpptMax > 0) warnings.push('Estimated string Vmp is above the inverter MPPT operating range.')
  if (x.series * x.panel.voc > x.inverter.maxPvVoltage && x.inverter.maxPvVoltage > 0) warnings.push('String Voc exceeds the selected inverter maximum PV voltage before cold-weather correction.')
  if (x.tilt < 0 || x.tilt > 90) warnings.push('Panel tilt must be between 0° and 90°.')
  if (x.loadKw > dischargeLimitKw) warnings.push('Connected load exceeds the battery bank discharge-power rating; grid support may be required.')
  if (x.batteryCount < 1) warnings.push('At least one battery is required.')
  if (x.panel.verified === false || x.battery.verified === false || x.inverter.verified === false) warnings.push('One or more selected equipment profiles are unverified examples. Confirm exact datasheets before design or procurement.')

  return {
    hours, pvKwh: +actualPv.toFixed(2), loadKwh: +actualLoad.toFixed(2), unmetKwh: 0,
    gridKwh: +gridKwh.toFixed(2), exportKwh: +exportKwh.toFixed(2), batteryEnergy: +nominalBatteryKwh.toFixed(2),
    usableBatteryKwh: +usableBatteryKwh.toFixed(2), autonomyHours: +(usableBatteryKwh / Math.max(x.loadKw, 0.1)).toFixed(1),
    peakPv: +peakPv.toFixed(2), inverterUtil: +(x.loadKw / x.inverter.ratedKw * 100).toFixed(1), warnings
  }
}
export const locations = Object.keys(profiles)
