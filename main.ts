// WHITEOUT POST — dossier entrypoint, authored from scratch.
// Node standard library only. Run: node main.ts
// Writes a JSON dossier to $MAKEFUN_OUTPUT_DIR or ./output and exits 0.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const TITLE =
  "WHITEOUT POST: last mail plane over the drowning fjords — 9 sorties, 24 stages, 4 storm fronts, 18 refits, 22 feats, 8 stations remember you";
const here = dirname(fileURLToPath(import.meta.url));

const sorties = [
  "First Light over Skjold", "The Drowning Road", "Aurora Freight",
  "Bingo Fuel at Brenn", "The Hoist at Kvalvik", "Icing over the Teeth",
  "Radio Silence", "Four Fronts Converge", "Last Mail Home",
];
const stagesPerSortie = [3, 3, 2, 3, 3, 2, 3, 3, 2]; // sums to 24
const stageKinds = ["departure", "gate-run", "mail-drop", "rescue", "icing", "front-race", "landing"];
const stages: Array<Record<string, unknown>> = [];
{
  let id = 0;
  stagesPerSortie.forEach((count, sortie) => {
    for (let k = 0; k < count; k++) {
      id += 1;
      stages.push({
        id, sortie: sortie + 1, sortieName: sorties[sortie],
        kind: stageKinds[(id * 3 + sortie) % stageKinds.length],
        gates: 3 + (id % 4), windKt: 6 + ((id * 7) % 23),
        icingRisk: id % 3 === 0 ? 0.65 : 0.2, distanceM: 2400 + id * 140,
      });
    }
  });
}
const stormFronts = [
  { name: "Front A · Sleet Wall", speed: 0.010, rain: 0.8 },
  { name: "Front B · Violet Squall", speed: 0.016, rain: 0.55 },
  { name: "Front C · The Drowner", speed: 0.007, rain: 1.0 },
  { name: "Front D · Aurora Gale", speed: 0.021, rain: 0.35 },
];
const refits = [
  ["De-ice boots", "Wing", 120], ["Heated pitot", "Wing", 80],
  ["Long-range tank", "Fuel", 200], ["Primer pump", "Engine", 90],
  ["Turbo-normaliser", "Engine", 260], ["Feathering prop", "Engine", 170],
  ["Tail skid plate", "Tail", 70], ["Rudder trim tab", "Tail", 95],
  ["Crystal radio", "Radio", 140], ["Hand-crank set", "Radio", 60],
  ["Hoist winch", "Rescue", 180], ["Cargo sling", "Rescue", 110],
  ["Flare rack ×12", "Rescue", 75], ["Ski floats", "Gear", 150],
  ["Studded tyres", "Gear", 85], ["Cabin heater", "Crew", 65],
  ["Brass compass", "Nav", 55], ["Storm chart table", "Nav", 130],
].map(([name, bay, cost], i) => ({ id: i + 1, name, bay, costCredits: cost }));
const feats = [
  "First Sack Delivered", "Gate Dancer (10 clean)", "Graze Artist ×5",
  "Bingo, Landed Anyway", "Go-Around Wisely", "Hoist Hero", "Sling Master",
  "Flare in the White", "De-Iced at the Teeth", "Radio Saint (all answered)",
  "Station Favourite ×3", "Front Racer", "Aurora Witness", "Night Mail",
  "Taildragger Landing", "Engine-Out Glide", "Fuel Miser",
  "Stormnes Promise Kept", "All 9 Sorties", "24 Stages Clear",
  "No Letter Lost", "Last Mail Home",
].map((name, i) => ({ id: i + 1, name }));
const stations = [
  ["Skjold", "home field", 62], ["Vikna", "causeway post", 48],
  ["Havbris", "harbour radio", 55], ["Nordlys", "aurora cinema", 40],
  ["Brenn", "fuel cache", 71], ["Kvalvik", "fishing fleet", 58],
  ["Tannfjell", "serum clinic", 44], ["Stormnes", "last light", 36],
].map(([name, role, trust]) => ({ name, role, startingTrust: trust, remembersRadioChoices: true }));

// Deterministic headless simulation: fly every stage, burn fuel, race fronts.
function simulate() {
  let fuel = 92, delivered = 0, grazes = 0, rescues = 0, icingEvents = 0;
  const log: string[] = [];
  for (const st of stages as Array<any>) {
    fuel -= 3.1 + st.windKt * 0.05;
    if (fuel < 28) { log.push(`stage ${st.id}: bingo fuel, go-around to Brenn cache`); fuel += 34; }
    if (st.kind === "mail-drop") delivered += 2;
    if (st.kind === "rescue") rescues += 1;
    if (st.icingRisk > 0.5) { icingEvents += 1; log.push(`stage ${st.id}: icing, de-ice boots cycled`); }
    if (st.id % 5 === 0) grazes += 1;
    if (st.kind === "landing") fuel = 92; // turnaround refuel
  }
  return { fuelRemainingPct: Math.round(fuel * 10) / 10, mailDelivered: delivered,
           rescues, nearMissGrazes: grazes, icingEvents, log };
}

const gamePath = join(here, "game", "index.html");
const gameHtml = existsSync(gamePath) ? readFileSync(gamePath, "utf8") : "";
const systems = {
  missionChecklist: true, fuelAndBingoGoAround: true,
  componentDamage: ["wing", "engine", "tail", "radio"],
  instruments: ["altimeter", "heading tape", "airspeed", "variometer", "artificial horizon"],
  routeChartFrontRace: true, radioDecisionsWithPersistentTrust: true,
  flightRecorderAndLogbookDebrief: true,
  rescueOps: ["hoist", "de-ice", "cargo sling", "flare"],
  nearMissGraze: true, icingWeather: true, hangarRefitsBetweenSorties: true,
  keyboardFlightGatesLanding: true, demoAutopilot: true,
};
const counts = {
  sorties: sorties.length, stages: stages.length, stormFronts: stormFronts.length,
  refits: refits.length, feats: feats.length, stations: stations.length,
};
const expected = { sorties: 9, stages: 24, stormFronts: 4, refits: 18, feats: 22, stations: 8 };
for (const [k, v] of Object.entries(expected)) {
  if ((counts as any)[k] !== v) throw new Error(`count mismatch: ${k}=${(counts as any)[k]} expected ${v}`);
}

const dossier = {
  title: TITLE,
  competition: "best-flight-game-20261220-1200",
  bountyUrl: "https://make.fun/c/best-flight-game-20261220-1200",
  referral: "na41kg1z",
  entrypoint: "game/index.html",
  howToPlay: [
    "Arrows/WASD fly and throttle, Q/E heading, Space drop mail",
    "R answer radio, 1/2/3 choose (stations remember), B bingo/go-around",
    "H hoist, J de-ice, K cargo sling, L flare, V cockpit/chase, G hangar",
    "Enter: debrief -> hangar refits -> next sortie. ?demo=1 autopilot, ?scene=chase|cockpit|hangar|debrief",
  ],
  counts, sorties, stages, stormFronts, refits, feats, stations, systems,
  simulation: simulate(),
  gameFileBytes: Buffer.byteLength(gameHtml),
  screenshots: ["screenshots/1-chase.jpg", "screenshots/2-cockpit.jpg",
                "screenshots/3-hangar.jpg", "screenshots/4-debrief.jpg"],
  generatedAt: "2026-12-21T00:00:00.000Z",
};

const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "dossier.json");
writeFileSync(outPath, JSON.stringify(dossier, null, 2) + "\n");
console.log(`WHITEOUT POST dossier written: ${outPath}`);
console.log(`counts ${JSON.stringify(counts)} · simulation ${JSON.stringify(dossier.simulation)}`);
