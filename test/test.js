import assert from "node:assert/strict";
import * as b from "../src/bldc.js";
const nah = (a, e, tol = 1e-3) => assert.ok(Math.abs(a - e) <= tol * Math.max(1, Math.abs(e)), `${a} ≠ ${e}`);

// Beispiel aus https://bldcmotor.de/formeln/: Kv 100, R 0,1 Ω, I0 1 A, 24 V, 20 A
nah(b.kt(100), 0.095493);
const p = b.betriebspunkt({ kv: 100, r: 0.1, i0: 1, u: 24, i: 20 });
nah(p.n, 2200); nah(p.m, 1.81437); nah(p.pMech, 418); nah(p.eta, 0.87083); nah(p.pCu, 40);
nah(b.strom(100, 1.5, 1), 16.708);
nah(b.elFrequenz(2200, 7), 256.667);
nah(b.widerstandBeiTemperatur(0.1, 100), 0.1312);
const f = b.fahrwiderstand({ masse: 100, steigung: 0.05, v: 20 / 3.6 });
nah(f.f, 65.979); nah(f.p, 366.55);
nah(b.spannungsabfall(1, 20, 2.5), 0.2848);
const d = b.motorBezeichnung("2207 1750KV 12N14P");
assert.equal(d.kv, 1750); assert.equal(d.polpaare, 7); nah(d.statorVolumen, 2.6609);
assert.equal(b.hallFolge(["100", "110", "010", "011", "001", "101"]).richtung, "vorwärts");
assert.equal(b.hallFolge(["100", "000", "010"]).gueltig, false);
assert.equal(b.wicklung(0.42, 0.43, 0.42).auffaellig, false);
assert.equal(b.wicklung(0.42, 0.30, 0.42).auffaellig, true);
console.log("Alle Tests bestanden.");
