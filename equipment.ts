export type Panel = {
  id: string; brand: string; model: string; watts: number; voc: number; vmp: number; isc: number; imp: number;
  efficiency: number; tempCoeff: number; technology: string; verified: boolean
}
export type Battery = {
  id: string; brand: string; model: string; chemistry: string; voltage: number; capacityAh: number;
  maxChargeA: number; maxDischargeA: number; usableDoD: number; roundTrip: number; verified: boolean
}
export type Inverter = {
  id: string; brand: string; model: string; category: string; ratedKw: number; batteryVoltage: number;
  maxPvVoltage: number; mpptMin: number; mpptMax: number; efficiency: number; phases: string; verified: boolean
}
export type Controller = {
  id: string; brand: string; model: string; type: string; batteryVoltage: number; maxPvVoltage: number;
  maxChargeA: number; efficiency: number; verified: boolean
}
export const panels: Panel[] = [
  {id:'jk-580',brand:'Jinko Solar',model:'Tiger Neo 580W (example)',watts:580,voc:52.1,vmp:43.4,isc:14.2,imp:13.37,efficiency:22.45,tempCoeff:-0.29,technology:'N-type TOPCon',verified:false},
  {id:'longi-585',brand:'LONGi',model:'Hi-MO 7 585W (example)',watts:585,voc:52.3,vmp:43.8,isc:14.1,imp:13.36,efficiency:22.6,tempCoeff:-0.28,technology:'N-type bifacial',verified:false},
  {id:'ja-550',brand:'JA Solar',model:'DeepBlue 4.0 550W (example)',watts:550,voc:49.9,vmp:41.8,isc:14.0,imp:13.16,efficiency:21.3,tempCoeff:-0.30,technology:'Monocrystalline',verified:false},
  {id:'trina-600',brand:'Trina Solar',model:'Vertex 600W (example)',watts:600,voc:52.8,vmp:44.6,isc:14.4,imp:13.46,efficiency:22.2,tempCoeff:-0.29,technology:'N-type TOPCon',verified:false},
  {id:'canadian-550',brand:'Canadian Solar',model:'TOPHiKu 550W (example)',watts:550,voc:49.8,vmp:41.7,isc:14.0,imp:13.19,efficiency:21.5,tempCoeff:-0.29,technology:'TOPCon',verified:false}
]
export const batteries: Battery[] = [
  {id:'lfp-48-100',brand:'Generic LiFePO4',model:'48V 100Ah rack battery',chemistry:'LiFePO4',voltage:51.2,capacityAh:100,maxChargeA:100,maxDischargeA:100,usableDoD:0.90,roundTrip:0.94,verified:false},
  {id:'lfp-48-200',brand:'Generic LiFePO4',model:'48V 200Ah battery',chemistry:'LiFePO4',voltage:51.2,capacityAh:200,maxChargeA:150,maxDischargeA:150,usableDoD:0.90,roundTrip:0.94,verified:false},
  {id:'pylon-48',brand:'Pylontech',model:'US-series 48V class (generic profile)',chemistry:'LiFePO4',voltage:48,maxChargeA:50,maxDischargeA:50,capacityAh:100,usableDoD:0.90,roundTrip:0.93,verified:false},
  {id:'agm-12',brand:'Generic AGM',model:'12V 200Ah deep-cycle',chemistry:'AGM lead-acid',voltage:12,capacityAh:200,maxChargeA:40,maxDischargeA:60,usableDoD:0.50,roundTrip:0.82,verified:false},
  {id:'gel-12',brand:'Generic GEL',model:'12V 200Ah deep-cycle',chemistry:'Gel lead-acid',voltage:12,capacityAh:200,maxChargeA:35,maxDischargeA:50,usableDoD:0.50,roundTrip:0.80,verified:false}
]
export const inverters: Inverter[] = [
  {id:'deye-5',brand:'Deye',model:'SUN-5K-SG03LP1 (family example)',category:'Hybrid',ratedKw:5,batteryVoltage:48,maxPvVoltage:500,mpptMin:150,mpptMax:425,efficiency:0.97,phases:'Single phase',verified:false},
  {id:'deye-8',brand:'Deye',model:'8kW hybrid (generic profile)',category:'Hybrid',ratedKw:8,batteryVoltage:48,maxPvVoltage:500,mpptMin:150,mpptMax:425,efficiency:0.97,phases:'Single phase',verified:false},
  {id:'growatt-5',brand:'Growatt',model:'5kW hybrid (generic profile)',category:'Hybrid',ratedKw:5,batteryVoltage:48,maxPvVoltage:500,mpptMin:120,mpptMax:450,efficiency:0.97,phases:'Single phase',verified:false},
  {id:'victron-5',brand:'Victron Energy',model:'MultiPlus-II 48/5000 class',category:'Inverter/charger',ratedKw:4,batteryVoltage:48,maxPvVoltage:0,mpptMin:0,mpptMax:0,efficiency:0.95,phases:'Single phase',verified:false},
  {id:'solis-6',brand:'Solis',model:'6kW hybrid (generic profile)',category:'Hybrid',ratedKw:6,batteryVoltage:48,maxPvVoltage:600,mpptMin:90,mpptMax:520,efficiency:0.97,phases:'Single phase',verified:false}
]
export const controllers: Controller[] = [
  {id:'vic-mppt',brand:'Victron Energy',model:'SmartSolar MPPT (generic profile)',type:'MPPT',batteryVoltage:48,maxPvVoltage:250,maxChargeA:100,efficiency:0.98,verified:false},
  {id:'epever-mppt',brand:'EPEVER',model:'Tracer AN (generic profile)',type:'MPPT',batteryVoltage:48,maxPvVoltage:150,maxChargeA:60,efficiency:0.97,verified:false},
  {id:'srne-mppt',brand:'SRNE',model:'MPPT controller (generic profile)',type:'MPPT',batteryVoltage:48,maxPvVoltage:250,maxChargeA:80,efficiency:0.97,verified:false},
  {id:'morningstar-pwm',brand:'Morningstar',model:'PWM controller (generic profile)',type:'PWM',batteryVoltage:12,maxPvVoltage:50,maxChargeA:30,efficiency:0.88,verified:false}
]