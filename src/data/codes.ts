// Keep historical aliases. Missing entries indicate incomplete coverage, not invalid syntax.
export const states: Readonly<Record<string, string>> = {
  PN: 'Maharashtra', TZ: 'Tamil Nadu',
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  DD: 'Daman and Diu', DN: 'Dadra and Nagar Haveli', DL: 'Delhi', GA: 'Goa',
  GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh', JK: 'Jammu and Kashmir',
  JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep',
  MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya',
  MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha', OD: 'Odisha', PY: 'Puducherry',
  PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TG: 'Telangana',
  TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh', UR: 'Uttarakhand',
  UA: 'Uttarakhand', UK: 'Uttarakhand', WB: 'West Bengal'
}

// ASI 2024–25 manual §3.3.3.1 plus OPC.
export const types: Readonly<Record<string, string>> = {
  PLC: 'Public limited', PTC: 'Private limited', OPC: 'One-person company',
  GOI: 'Union government', SGC: 'State government', NPL: 'Non-profit',
  FLC: 'Foreign public limited', FTC: 'Foreign private limited',
  ULL: 'Public unlimited', ULT: 'Private unlimited',
  GAP: 'Public guarantee and association', GAT: 'Private guarantee and association'
}

