/**
 * Simplified Thermodynamic Properties for R-134a
 * Note: These are approximations for educational purposes.
 */

export interface StatePoint {
  p: number; // Pressure (kPa)
  t: number; // Temperature (C)
  h: number; // Enthalpy (kJ/kg)
  s: number; // Entropy (kJ/kg-K)
  phase: 'liquid' | 'vapor' | 'saturated';
}

// Simplified saturation pressure for R-134a (Antoine-like approximation)
// ln(P) = A - B / (T + C)
export function getSaturationPressure(tCelsius: number): number {
  const T = tCelsius + 273.15;
  // Approximated constants for R-134a
  const A = 14.41;
  const B = 2094;
  const C = -33.06;
  return Math.exp(A - B / (T + C)) * 100; // Result in kPa
}

// Simplified saturation temperature for R-134a
export function getSaturationTemperature(pKpa: number): number {
  const P = pKpa / 100;
  const A = 14.41;
  const B = 2094;
  const C = -33.06;
  const T = B / (A - Math.log(P)) - C;
  return T - 273.15;
}

// Approximated Enthalpy of Saturated Liquid (hf)
export function getEnthalpyLiquid(tCelsius: number): number {
  // Linear approximation: hf = 200 + 1.35 * T
  return 200 + 1.35 * tCelsius;
}

// Approximated Enthalpy of Saturated Vapor (hg)
export function getEnthalpyVapor(tCelsius: number): number {
  // Linear approximation: hg = 400 + 0.5 * T
  return 400 + 0.5 * tCelsius;
}

// Approximated Entropy of Saturated Vapor (sg)
export function getEntropyVapor(tCelsius: number): number {
  // sg = 1.7 + 0.001 * T
  return 1.7 + 0.001 * tCelsius;
}

// Approximated Entropy of Saturated Liquid (sf)
export function getEntropyLiquid(tCelsius: number): number {
  // sf = 1.0 + 0.004 * T
  return 1.0 + 0.004 * tCelsius;
}

export function calculateCycle(tEvap: number, tCond: number, isentropicEff: number = 0.85) {
  const pEvap = getSaturationPressure(tEvap);
  const pCond = getSaturationPressure(tCond);

  // State 1: Evaporator Outlet (Saturated Vapor)
  const h1 = getEnthalpyVapor(tEvap);
  const s1 = getEntropyVapor(tEvap);

  // State 2: Compressor Outlet (Superheated Vapor)
  const cpVapor = 1.0; 
  const h2s = h1 + cpVapor * (tCond - tEvap); 
  const h2 = h1 + (h2s - h1) / isentropicEff;
  const t2 = tCond + (h2 - getEnthalpyVapor(tCond)) / cpVapor;
  const s2 = s1 + cpVapor * Math.log((t2 + 273.15) / (tCond + 273.15));

  // State 3: Condenser Outlet (Saturated Liquid)
  const h3 = getEnthalpyLiquid(tCond);
  const s3 = getEntropyLiquid(tCond);
  const t3 = tCond;

  // State 4: Expansion Valve Outlet (Saturated Mixture)
  const h4 = h3;
  const t4 = tEvap;
  // Quality x = (h4 - hf) / (hg - hf)
  const hf4 = getEnthalpyLiquid(tEvap);
  const hg4 = getEnthalpyVapor(tEvap);
  const x4 = (h4 - hf4) / (hg4 - hf4);
  const sf4 = getEntropyLiquid(tEvap);
  const sg4 = getEntropyVapor(tEvap);
  const s4 = sf4 + x4 * (sg4 - sf4);

  const qIn = h1 - h4; 
  const wIn = h2 - h1; 
  const qOut = h2 - h3; 
  const cop = qIn / wIn;

  return {
    states: [
      { p: pEvap, t: tEvap, h: h1, s: s1, label: '1: Saída Evap' },
      { p: pCond, t: t2, h: h2, s: s2, label: '2: Saída Comp' },
      { p: pCond, t: t3, h: h3, s: s3, label: '3: Saída Cond' },
      { p: pEvap, t: t4, h: h4, s: s4, label: '4: Saída Válv' },
    ],
    pEvap,
    pCond,
    qIn,
    wIn,
    qOut,
    cop,
  };
}

// Generate saturation curve for P-h and T-s diagrams
export function getSaturationCurve() {
  const curve = [];
  for (let t = -40; t <= 100; t += 2) {
    const p = getSaturationPressure(t);
    const hf = getEnthalpyLiquid(t);
    const hg = getEnthalpyVapor(t);
    const sf = getEntropyLiquid(t);
    const sg = getEntropyVapor(t);
    curve.push({ t, p, hf, hg, sf, sg });
  }
  return curve;
}
