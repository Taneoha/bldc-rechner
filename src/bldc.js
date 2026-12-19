/**
 * bldc-rechner – Formeln und Prüfwerkzeuge für bürstenlose Gleichstrommotoren (BLDC).
 * Erklärungen und Online-Rechner: https://bldcmotor.de/
 * Einheiten: SI, Drehzahl in U/min (rpm), Widerstände Phase–Phase.
 * Lizenz: MIT
 */

const K_RPM = 60 / (2 * Math.PI); // 9,549…

/** Drehmomentkonstante kt [Nm/A] aus Kv [rpm/V]. https://bldcmotor.de/kv-wert/ */
export const kt = (kv) => K_RPM / kv;

/** Spannungskonstante ke [V pro 1000 rpm] aus Kv. */
export const keProKrpm = (kv) => 1000 / kv;

/** Leerlaufdrehzahl [rpm] ≈ Kv × U. */
export const leerlaufdrehzahl = (kv, u) => kv * u;

/** Drehzahl unter Last [rpm] ≈ Kv × (U − I × R). */
export const drehzahl = (kv, u, i, r) => kv * (u - i * r);

/** Drehmoment [Nm] = kt × (I − I0). */
export const drehmoment = (kv, i, i0 = 0) => kt(kv) * Math.max(0, i - i0);

/** Nötiger Motorstrom [A] für ein Drehmoment M [Nm]. */
export const strom = (kv, m, i0 = 0) => m / kt(kv) + i0;

/** Mechanische Leistung [W] aus Drehmoment [Nm] und Drehzahl [rpm]. */
export const leistung = (m, n) => m * n / K_RPM;

/** Kupferverlust [W] ≈ I² × R (R Phase–Phase, Blockkommutierung). */
export const kupferverlust = (i, r) => i * i * r;

/** Motorkonstante Km [Nm/√W] = kt / √R. https://bldcmotor.de/motor-datenbank/#km */
export const km = (kv, r) => kt(kv) / Math.sqrt(r);

/**
 * Betriebspunkt nach dem Gleichstrom-Ersatzmodell.
 * @returns {{n:number, m:number, pMech:number, pEl:number, eta:number, pCu:number}}
 */
export function betriebspunkt({ kv, r, i0 = 0, u, i }) {
  const n = drehzahl(kv, u, i, r);
  const m = drehmoment(kv, i, i0);
  const pMech = leistung(m, n);
  const pEl = u * i;
  return { n, m, pMech, pEl, eta: pEl > 0 ? pMech / pEl : 0, pCu: kupferverlust(i, r) };
}

/** Elektrische Frequenz [Hz] aus Drehzahl [rpm] und Polpaaren. */
export const elFrequenz = (n, polpaare) => n * polpaare / 60;

/** eRPM = rpm × Polpaare. */
export const eRpm = (n, polpaare) => n * polpaare;

/** Widerstand bei Temperatur T [°C] (Kupfer, α = 0,0039/K). */
export const widerstandBeiTemperatur = (r20, t) => r20 * (1 + 0.0039 * (t - 20));

/** Getriebe: Abtriebsmoment und -drehzahl. */
export const getriebe = (m, n, i, eta = 1) => ({ m: m * i * eta, n: n / i });

/** Fahrwiderstand [N] und Leistung [W]. Steigung s als Anteil (0,05 = 5 %), v in m/s. */
export function fahrwiderstand({ masse, steigung = 0, v, cr = 0.006, cwA = 0.6, rho = 1.2, g = 9.81 }) {
  const a = Math.atan(steigung);
  const f = masse * g * Math.sin(a) + masse * g * cr * Math.cos(a) + 0.5 * rho * cwA * v * v;
  return { f, p: f * v };
}

/** Akku-Energie [Wh] und Laufzeit [h] bei mittlerer Leistung [W]. */
export const akku = (u, ah, p) => ({ wh: u * ah, h: p > 0 ? u * ah / p : Infinity });

/** Spannungsabfall [V] in einer Kupferleitung (einfache Länge L in m, Querschnitt A in mm²). */
export const spannungsabfall = (l, i, a, rho = 0.0178) => 2 * l * i * rho / a;

/**
 * Drohnenmotor-Bezeichnung zerlegen, z. B. "2207 1750KV 12N14P".
 * https://bldcmotor.de/drohnenmotor/#decoder
 */
export function motorBezeichnung(text) {
  const t = String(text).toUpperCase();
  const st = t.match(/\b(\d{2})(\d{2}(?:\.\d)?)\b/);
  const kv = t.match(/(\d{2,5})\s*KV\b/);
  const np = t.match(/(\d{1,2})N(\d{1,2})P/);
  const out = {};
  if (st) {
    out.statorDurchmesser = +st[1];
    out.statorHoehe = +st[2];
    out.statorVolumen = Math.PI * (out.statorDurchmesser / 2) ** 2 * out.statorHoehe / 1000; // cm³
  }
  if (kv) out.kv = +kv[1];
  if (np) { out.nuten = +np[1]; out.magnete = +np[2]; out.polpaare = +np[2] / 2; }
  return out;
}

/**
 * Hall-Folge prüfen. Eingabe: Liste von Zuständen als Strings "101", "100" …
 * https://bldcmotor.de/hall-sensoren/#testen
 */
export function hallFolge(zustaende) {
  const z = zustaende.map((s) => String(s).trim()).filter((s) => /^[01]{3}$/.test(s));
  const vorwaerts = ["100", "110", "010", "011", "001", "101"];
  const befunde = [];
  for (let b = 0; b < 3; b++) {
    const werte = new Set(z.map((s) => s[b]));
    if (z.length >= 3 && werte.size === 1) befunde.push(`Signal ${"ABC"[b]} wechselt nie (dauernd ${[...werte][0]})`);
  }
  const hat000 = z.includes("000"), hat111 = z.includes("111");
  let typ = "120°";
  if (hat000 && hat111) typ = "60°";
  else if (hat000 || hat111) befunde.push("Ungültiger Zustand 000 oder 111 für 120°-Sensoren");
  let richtung = null;
  if (typ === "120°" && z.length >= 2) {
    let v = 0, r = 0, spr = 0;
    for (let k = 1; k < z.length; k++) {
      const a = vorwaerts.indexOf(z[k - 1]), b = vorwaerts.indexOf(z[k]);
      if (a < 0 || b < 0 || a === b) continue;
      const d = (b - a + 6) % 6;
      if (d === 1) v++; else if (d === 5) r++; else spr++;
    }
    richtung = v > r ? "vorwärts" : r > v ? "rückwärts" : null;
    if (spr) befunde.push(`${spr} übersprungene Schritte`);
  }
  return { typ, richtung, gueltig: befunde.length === 0, befunde };
}

/**
 * Wicklung aus drei Phase–Phase-Messungen bewerten.
 * https://bldcmotor.de/bldc-motor-pruefen/#wicklung
 */
export function wicklung(ruv, rvw, rwu) {
  const w = [ruv, rvw, rwu];
  const mittel = (ruv + rvw + rwu) / 3;
  const abweichung = Math.max(...w.map((x) => Math.abs(x - mittel))) / mittel;
  return { mittel, abweichung, strangStern: mittel / 2, strangDreieck: mittel * 1.5, auffaellig: abweichung > 0.05 };
}
