# bldc-rechner

Formeln und Prüfwerkzeuge für bürstenlose Gleichstrommotoren (BLDC) als kleine JavaScript-Bibliothek ohne Abhängigkeiten – dieselben Rechnungen, die auf **[bldcmotor.de](https://bldcmotor.de/)** in den Online-Rechnern stecken.

*English summary below.*

## Was drin ist

| Funktion | Zweck | Erklärung |
|---|---|---|
| `kt(kv)`, `km(kv, r)` | Drehmomentkonstante, Motorkonstante | [Kv-Wert](https://bldcmotor.de/kv-wert/), [Km](https://bldcmotor.de/motor-datenbank/#km) |
| `betriebspunkt({kv, r, i0, u, i})` | Drehzahl, Drehmoment, Leistung, Wirkungsgrad | [Kennlinie](https://bldcmotor.de/kennlinie-berechnen/) |
| `strom`, `drehmoment`, `drehzahl`, `leistung` | Einzelformeln | [Formelsammlung](https://bldcmotor.de/formeln/) |
| `elFrequenz`, `eRpm` | Elektrische Frequenz, eRPM | [Formeln](https://bldcmotor.de/formeln/#frequenz) |
| `fahrwiderstand({masse, steigung, v})` | Kraft und Leistung für Fahrzeuge | [Antriebsrechner](https://bldcmotor.de/antrieb-berechnen/) |
| `akku`, `spannungsabfall`, `getriebe` | Versorgung und Mechanik | [Alle Rechner](https://bldcmotor.de/rechner/) |
| `motorBezeichnung("2207 1750KV 12N14P")` | Drohnenmotor entschlüsseln | [Drohnenmotor](https://bldcmotor.de/drohnenmotor/) |
| `hallFolge(["100","110",…])` | Hall-Sensoren prüfen | [Hall-Sensoren](https://bldcmotor.de/hall-sensoren/) |
| `wicklung(ruv, rvw, rwu)` | Wicklung aus drei Messungen bewerten | [Motor prüfen](https://bldcmotor.de/bldc-motor-pruefen/) |

## Beispiel

```js
import { betriebspunkt, km } from "./src/bldc.js";

const p = betriebspunkt({ kv: 100, r: 0.1, i0: 1, u: 24, i: 20 });
// { n: 2200, m: 1.814, pMech: 418, pEl: 480, eta: 0.871, pCu: 40 }

km(380, 0.205); // 0.0555 Nm/√W – T-Motor MN3508 KV380
```

Tests: `npm test`

## Arduino- und ESP32-Beispiele

Im Ordner [`examples/`](examples/): ESC per Servo-Signal, SimpleFOC im Open-Loop-Betrieb und VESC über UART. Ausführlich erklärt unter [BLDC mit Arduino und ESP32](https://bldcmotor.de/bldc-arduino-esp32/).

## Modell und Grenzen

Die Formeln nutzen das einfache Gleichstrom-Ersatzmodell aus Kv, Wicklungswiderstand (Phase–Phase) und Leerlaufstrom. Es passt gut zur Blockkommutierung und ist eine Näherung für FOC. Temperatur, Sättigung und Controllerverhalten verändern die Werte im echten Betrieb.

## English

Dependency-free JavaScript helpers for brushless DC motors: torque constant, motor constant Km, operating point from Kv/R/I0, electrical frequency, vehicle road load, battery and cable calculations, drone motor name decoder, Hall sensor sequence check and winding resistance check. Function names are German; see the table above. Online calculators (German): [bldcmotor.de](https://bldcmotor.de/).

## Lizenz

MIT – siehe [LICENSE](LICENSE).
