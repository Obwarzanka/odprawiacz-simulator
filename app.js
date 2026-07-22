"use strict";

const STORAGE_KEY = "odprawiacz-simulator-scenario-01-mixed-v2";
const CONSIST_KEY = "odprawiacz-simulator-random-consist-v1";

function evnCheckDigit(base11) {
  if (!/^\d{11}$/.test(base11)) throw new Error("Podstawa EVN musi mieć 11 cyfr");
  const sum = [...base11].reduce((total, digit, index) => {
    const product = Number(digit) * (index % 2 === 0 ? 2 : 1);
    return total + Math.floor(product / 10) + (product % 10);
  }, 0);
  return String((10 - (sum % 10)) % 10);
}

function makeTrainingEvn(base11) {
  return base11 + evnCheckDigit(base11);
}

const EVN_PROFILES = {
  ET22: { prefix: "91513150", description: "lokomotywa elektryczna ET22, Polska" },
  EU07: { prefix: "91515140", description: "lokomotywa elektryczna EU07, Polska" },
  E186: { prefix: "91804801", description: "lokomotywa elektryczna E186, Niemcy" },
  SixDg: { prefix: "92516320", description: "lokomotywa spalinowa 6Dg, Polska" },
  Eaos: { prefix: "31515400", description: "wagon otwarty Eaos, Polska" },
  Sgns: { prefix: "31514557", description: "wagon platforma kontenerowa Sgns, Polska" },
  Zacns: { prefix: "33517837", description: "wagon cysterna Zacns, Polska" },
  Falns: { prefix: "33806648", description: "wagon samowyładowczy Falns, Niemcy" },
  Hbbins: { prefix: "31802780", description: "wagon kryty Hbbins, Niemcy" },
  Res: { prefix: "31513934", description: "wagon platforma Res, Polska" },
  Tadds: { prefix: "31510821", description: "wagon samowyładowczy Tadds, Polska" },
  Gags: { prefix: "31511967", description: "wagon kryty Gags, Polska" },
  Laaps: { prefix: "31804310", description: "wagon do przewozu drewna Laaps, Niemcy" },
  Uagps: { prefix: "33519330", description: "wagon specjalny Uagps, Polska" },
  Eanos: { prefix: "31515370", description: "wagon otwarty Eanos, Polska" },
  Shimmns: { prefix: "31804670", description: "wagon z przesuwną opończą Shimmns, Niemcy" },
  Rils: { prefix: "31803540", description: "wagon platforma z opończą Rils, Niemcy" },
  Zags: { prefix: "33517800", description: "wagon cysterna Zags, Polska" },
  Faccns: { prefix: "33546840", description: "wagon samowyładowczy Faccns, Czechy" },
  Kns: { prefix: "31513300", description: "wagon platforma Kns, Polska" },
  Eamnos: { prefix: "33515360", description: "wagon otwarty Eamnos, Czechy" },
  Sggmrss: { prefix: "33804950", description: "wagon platforma przegubowa Sggmrss, Niemcy" },
  Tadns: { prefix: "31800820", description: "wagon samowyładowczy Tadns, Niemcy" },
  Zans: { prefix: "33517860", description: "wagon cysterna Zans, Czechy" }
};

function trainingEvn(profileName, serial) {
  const profile = EVN_PROFILES[profileName];
  if (!profile) throw new Error(`Brak zatwierdzonego profilu EVN: ${profileName}`);
  const serialText = String(serial).padStart(3, "0");
  if (!/^\d{3}$/.test(serialText)) throw new Error("Numer seryjny EVN musi mieć trzy cyfry");
  return makeTrainingEvn(profile.prefix + serialText);
}

function formatEvn(evn) {
  return `${evn.slice(0, 2)} ${evn.slice(2, 4)} ${evn.slice(4, 8)} ${evn.slice(8, 11)}-${evn.slice(11)}`;
}

function validateEvn(evn) {
  const digits = String(evn).replace(/\D/g, "");
  return digits.length === 12 && evnCheckDigit(digits.slice(0, 11)) === digits.at(-1);
}

const defaultVehicles = [
  { id: "loco", role: "locomotive", kind: "Lokomotywa elektryczna", series: "ET22", country: "PL", evn: trainingEvn("ET22", 41), tare: 120, load: 0, length: 19.24, brakeG: 82, brakeP: 100, setting: "P", expected: "ok" },
  { id: "loco2", role: "locomotive", kind: "Lokomotywa elektryczna", series: "EU07", country: "PL", evn: trainingEvn("EU07", 157), tare: 80, load: 0, length: 15.92, brakeG: 54, brakeP: 72, setting: "P", expected: "ok" },
  { id: "w1", role: "wagon", kind: "Wagon otwarty", series: "Eaos", country: "PL", evn: trainingEvn("Eaos", 11), tare: 22.5, load: 48, length: 14.04, brakeEmpty: 21, brakeLoaded: 52, changeover: 45, setting: "P", expected: "ok" },
  { id: "w2", role: "wagon", kind: "Platforma kontenerowa", series: "Sgns", country: "PL", evn: trainingEvn("Sgns", 27), tare: 20.5, load: 58, length: 19.64, brakeEmpty: 22, brakeLoaded: 64, changeover: 50, setting: "P", expected: "ok" },
  { id: "w3", role: "wagon", kind: "Cysterna", series: "Zacns", country: "PL", evn: trainingEvn("Zacns", 35), tare: 23.6, load: 55, length: 15, brakeEmpty: 24, brakeLoaded: 60, changeover: 48, setting: "P", expected: "ok" },
  { id: "w4", role: "wagon", kind: "Wagon samowyładowczy", series: "Falns", country: "D", evn: trainingEvn("Falns", 43), tare: 22.2, load: 57, length: 13.54, brakeEmpty: 21, brakeLoaded: 58, changeover: 46, setting: "P", expected: "brakeFault", fault: { location: "wózek B — od strony końca pociągu", description: "Brak docisku wstawek hamulcowych podczas hamowania; hamulec zespolony wyłączony z działania." } },
  { id: "w5", role: "wagon", kind: "Wagon kryty", series: "Hbbins", country: "D", evn: trainingEvn("Hbbins", 50), tare: 16.8, load: 28, length: 14.02, brakeEmpty: 18, brakeLoaded: 42, changeover: 36, setting: "P", expected: "ok" },
  { id: "w6", role: "wagon", kind: "Platforma", series: "Res", country: "PL", evn: trainingEvn("Res", 68), tare: 25, load: 44, length: 19.9, brakeEmpty: 24, brakeLoaded: 56, changeover: 48, setting: "P", expected: "ok" },
  { id: "w7", role: "wagon", kind: "Wagon samowyładowczy", series: "Tadds", country: "PL", evn: trainingEvn("Tadds", 76), tare: 23.4, load: 53, length: 12.5, brakeEmpty: 22, brakeLoaded: 55, changeover: 45, setting: "P", expected: "ok" },
  { id: "w8", role: "wagon", kind: "Wagon kryty", series: "Gags", country: "PL", evn: trainingEvn("Gags", 84), tare: 21, load: 37, length: 16.52, brakeEmpty: 20, brakeLoaded: 47, changeover: 40, setting: "P", expected: "ok" },
  { id: "w9", role: "wagon", kind: "Wagon do przewozu drewna", series: "Laaps", country: "D", evn: trainingEvn("Laaps", 92), tare: 27, load: 46, length: 27, brakeEmpty: 26, brakeLoaded: 58, changeover: 50, setting: "P", expected: "ok" },
  { id: "w10", role: "wagon", kind: "Wagon specjalny", series: "Uagps", country: "PL", evn: trainingEvn("Uagps", 108), tare: 24.8, load: 54, length: 15.6, brakeEmpty: 24, brakeLoaded: 60, changeover: 48, setting: "P", expected: "ok" },
  { id: "w11", role: "wagon", kind: "Wagon otwarty", series: "Eanos", country: "PL", evn: trainingEvn("Eanos", 116), tare: 23.2, load: 52, length: 15.74, brakeEmpty: 22, brakeLoaded: 58, changeover: 47, setting: "P", expected: "ok" },
  { id: "w12", role: "wagon", kind: "Wagon z przesuwną opończą", series: "Shimmns", country: "D", evn: trainingEvn("Shimmns", 124), tare: 21.6, load: 48, length: 12.04, brakeEmpty: 21, brakeLoaded: 54, changeover: 44, setting: "P", expected: "ok" },
  { id: "w13", role: "wagon", kind: "Platforma z opończą", series: "Rils", country: "D", evn: trainingEvn("Rils", 132), tare: 24.4, load: 42, length: 19.9, brakeEmpty: 23, brakeLoaded: 52, changeover: 46, setting: "P", expected: "ok" },
  { id: "w14", role: "wagon", kind: "Cysterna", series: "Zags", country: "PL", evn: trainingEvn("Zags", 140), tare: 22.9, load: 51, length: 14.6, brakeEmpty: 22, brakeLoaded: 57, changeover: 46, setting: "P", expected: "ok" },
  { id: "w15", role: "wagon", kind: "Wagon samowyładowczy", series: "Faccns", country: "CZ", evn: trainingEvn("Faccns", 158), tare: 24.1, load: 56, length: 15.2, brakeEmpty: 24, brakeLoaded: 61, changeover: 49, setting: "P", expected: "ok" }
];

const extraLocomotives = [
  { id: "loco3", role: "locomotive", kind: "Lokomotywa elektryczna", series: "E186", country: "D", evn: trainingEvn("E186", 203), tare: 84, load: 0, length: 18.9, brakeG: 66, brakeP: 88, setting: "P", expected: "ok" },
  { id: "loco4", role: "locomotive", kind: "Lokomotywa spalinowa", series: "6Dg", country: "PL", evn: trainingEvn("SixDg", 64), tare: 116, load: 0, length: 17.55, brakeG: 74, brakeP: 92, setting: "P", expected: "ok" }
];

const extraWagons = [
  { id: "w16", role: "wagon", kind: "Platforma", series: "Kns", country: "PL", evn: trainingEvn("Kns", 166), tare: 13.8, load: 31, length: 13.86, brakeEmpty: 16, brakeLoaded: 39, changeover: 34, setting: "P", expected: "ok" },
  { id: "w17", role: "wagon", kind: "Wagon otwarty", series: "Eamnos", country: "CZ", evn: trainingEvn("Eamnos", 174), tare: 24.6, load: 58, length: 15.7, brakeEmpty: 24, brakeLoaded: 62, changeover: 50, setting: "P", expected: "ok" },
  { id: "w18", role: "wagon", kind: "Platforma przegubowa", series: "Sggmrss", country: "D", evn: trainingEvn("Sggmrss", 182), tare: 29.5, load: 67, length: 33.94, brakeEmpty: 30, brakeLoaded: 72, changeover: 58, setting: "P", expected: "ok" },
  { id: "w19", role: "wagon", kind: "Wagon samowyładowczy", series: "Tadns", country: "D", evn: trainingEvn("Tadns", 190), tare: 25.2, load: 54, length: 14.04, brakeEmpty: 24, brakeLoaded: 59, changeover: 48, setting: "P", expected: "ok" },
  { id: "w20", role: "wagon", kind: "Cysterna", series: "Zans", country: "CZ", evn: trainingEvn("Zans", 207), tare: 23.8, load: 53, length: 14.44, brakeEmpty: 23, brakeLoaded: 58, changeover: 47, setting: "P", expected: "ok" }
];

const locomotivePool = [...defaultVehicles.filter(vehicle => vehicle.role === "locomotive"), ...extraLocomotives];
const wagonPool = [...defaultVehicles.filter(vehicle => vehicle.role === "wagon"), ...extraWagons];
const faultPool = [
  { location: "wózek B — od strony końca pociągu", description: "Brak docisku wstawek hamulcowych podczas hamowania; hamulec zespolony wyłączony z działania." },
  { location: "wózek A — lewa strona wagonu", description: "Uszkodzone cięgło układu hamulcowego; hamulec zespolony wyłączony z działania." },
  { location: "tablica rozrządcza — środkowa część wagonu", description: "Nieszczelność zaworu rozrządczego; kurek wyłączający ustawiony w położeniu wyłączonym." },
  { location: "wózek B — prawa strona wagonu", description: "Pęknięta wstawka hamulcowa; hamulec wagonu wyłączony do czasu naprawy." }
];

function loadConsist() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONSIST_KEY) || "null");
    if (Array.isArray(saved) && saved.filter(vehicle => vehicle.role === "locomotive").length === 2 && saved.filter(vehicle => vehicle.role === "wagon").length === 15) return saved;
  } catch {}
  return structuredClone(defaultVehicles);
}

let actualVehicles = loadConsist();

const isLocomotive = vehicle => vehicle.role === "locomotive";
const locomotives = () => actualVehicles.filter(isLocomotive);
const wagons = () => actualVehicles.filter(vehicle => !isLocomotive(vehicle));
const vehiclePosition = vehicle => isLocomotive(vehicle) ? `L${locomotives().indexOf(vehicle) + 1}` : `W${wagons().indexOf(vehicle) + 1}`;
const vehicleDisplayName = vehicle => `${vehicle.series} · ${vehicle.kind}`;

const emptyR7Row = () => ({ evn: "", country: "", series: "", length: "", load: "", tare: "", brakeMass: "", origin: "", destination: "", node: "", notes: "" });
const emptyR7Meta = () => ({ departureStation: "", departureDate: "", manager: "", managerUnit: "", driver: "", driverUnit: "", dispatcher: "" });

const KPH_TRIALS = 4;
const KPH_POSITIONS = 60;
const KPH_INACTIVE_ROWS = 6;

function emptyKphTrial() {
  return Object.fromEntries(Array.from({ length: 22 }, (_, index) => [index + 1, ""]));
}

function emptyInactiveVehicle() {
  return { evn: "", country: "", keeperLetters: "", keeperNumber: "", position: "", description: "" };
}

function emptyKphState() {
  return {
    issueStation: "",
    issueDate: "",
    issuer: "",
    trials: Array.from({ length: KPH_TRIALS }, emptyKphTrial),
    departureStations: Array(KPH_TRIALS).fill(""),
    positionMarks: Array.from({ length: KPH_TRIALS }, () => Array(KPH_POSITIONS).fill("")),
    rid: "",
    systemInfo: "",
    inactiveVehicles: Array.from({ length: KPH_INACTIVE_ROWS }, emptyInactiveVehicle),
    signatures: {
      testLead: Array(KPH_TRIALS).fill(""),
      trainManager: Array(KPH_TRIALS).fill(""),
      driver: Array(KPH_TRIALS).fill("")
    }
  };
}

function normalizeKphState(saved) {
  const defaults = emptyKphState();
  const source = saved && typeof saved === "object" ? saved : {};
  return {
    ...defaults,
    ...source,
    trials: defaults.trials.map((trial, index) => ({ ...trial, ...(source.trials?.[index] || {}) })),
    departureStations: defaults.departureStations.map((value, index) => source.departureStations?.[index] ?? value),
    positionMarks: defaults.positionMarks.map((row, rowIndex) => row.map((value, columnIndex) => source.positionMarks?.[rowIndex]?.[columnIndex] ?? value)),
    inactiveVehicles: defaults.inactiveVehicles.map((row, index) => ({ ...row, ...(source.inactiveVehicles?.[index] || {}) })),
    signatures: Object.fromEntries(Object.entries(defaults.signatures).map(([role, values]) => [role, values.map((value, index) => source.signatures?.[role]?.[index] ?? value)]))
  };
}

const emptyState = {
  selectedId: "loco",
  briefingRead: false,
  inspections: {},
  brakes: Object.fromEntries(actualVehicles.map(vehicle => [vehicle.id, { active: true, setting: vehicle.setting, loadMode: isLocomotive(vehicle) ? "" : "loaded" }])),
  r7Rows: actualVehicles.map(emptyR7Row),
  r7Meta: emptyR7Meta(),
  r7Checked: false,
  r7Correct: false,
  kph: emptyKphState(),
  decision: "",
  decisionReason: "",
  elapsed: 0,
  finished: false
};

let state = loadState();
let timer;
let selectedKphTrial = 0;

function loadState() {
  try {
    const loaded = { ...structuredClone(emptyState), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
    loaded.r7Rows = Array.isArray(loaded.r7Rows) && loaded.r7Rows.length === actualVehicles.length ? loaded.r7Rows.map(row => ({ ...emptyR7Row(), ...row })) : actualVehicles.map(emptyR7Row);
    loaded.r7Meta = { ...emptyR7Meta(), ...(loaded.r7Meta || {}) };
    loaded.brakes = Object.fromEntries(actualVehicles.map(vehicle => [vehicle.id, {
      active: loaded.brakes?.[vehicle.id]?.active ?? true,
      setting: loaded.brakes?.[vehicle.id]?.setting || vehicle.setting,
      loadMode: loaded.brakes?.[vehicle.id]?.loadMode || (isLocomotive(vehicle) ? "" : "loaded")
    }]));
    loaded.kph = normalizeKphState(loaded.kph);
    return loaded;
  } catch {
    return structuredClone(emptyState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const indicator = document.getElementById("saveState");
  indicator.textContent = "Zapisano lokalnie";
  indicator.classList.remove("saving");
}

function markSaving() {
  const indicator = document.getElementById("saveState");
  indicator.textContent = "Zapisywanie…";
  indicator.classList.add("saving");
  window.clearTimeout(markSaving.handle);
  markSaving.handle = window.setTimeout(saveState, 180);
}

function vehicleMass(vehicle) { return vehicle.tare + vehicle.load; }
function vehicleBrakeMass(vehicle) {
  const brake = state.brakes[vehicle.id];
  if (!brake?.active) return 0;
  if (isLocomotive(vehicle)) return brake.setting === "G" ? vehicle.brakeG : vehicle.brakeP;
  return brake.loadMode === "empty" ? vehicle.brakeEmpty : vehicle.brakeLoaded;
}

function totals() {
  const mass = actualVehicles.reduce((sum, vehicle) => sum + vehicleMass(vehicle), 0);
  const brakeMass = actualVehicles.reduce((sum, vehicle) => sum + vehicleBrakeMass(vehicle), 0);
  return { mass, brakeMass, percent: mass ? Math.floor((brakeMass * 100) / mass) : 0 };
}

function renderTrain() {
  const container = document.getElementById("trainDiagram");
  container.innerHTML = actualVehicles.map(vehicle => {
    const inspection = state.inspections[vehicle.id];
    const classes = ["vehicle", state.selectedId === vehicle.id ? "is-selected" : "", inspection ? "is-inspected" : "", inspection?.finding && inspection.finding !== "ok" ? "has-finding" : ""].filter(Boolean).join(" ");
    return `<button type="button" class="${classes}" data-vehicle="${vehicle.id}" aria-label="${vehicleDisplayName(vehicle)}, pozycja ${vehiclePosition(vehicle)}"><span class="status-dot"></span><strong>${vehiclePosition(vehicle)}. ${vehicle.series}</strong><small>${vehicle.kind}<br>${formatEvn(vehicle.evn)}</small></button>`;
  }).join("");
  container.querySelectorAll("[data-vehicle]").forEach(button => button.addEventListener("click", () => selectVehicle(button.dataset.vehicle)));
}

function selectVehicle(id) {
  state.selectedId = id;
  const vehicle = actualVehicles.find(item => item.id === id);
  document.getElementById("vehicleTitle").textContent = `${vehiclePosition(vehicle)} — ${vehicleDisplayName(vehicle)}`;
  document.getElementById("vehicleData").innerHTML = [
    ["EVN", formatEvn(vehicle.evn)], ["Poprawna cyfra kontrolna", validateEvn(vehicle.evn) ? "Tak" : "Nie"],
    ["Masa własna", `${vehicle.tare.toFixed(1)} t`], ["Ładunek", `${vehicle.load.toFixed(1)} t`],
    ["Masa całkowita", `${vehicleMass(vehicle).toFixed(1)} t`], ["Długość", `${vehicle.length.toFixed(2)} m`],
    ["Nastawa przebiegu", state.brakes[id].setting],
    ["Państwo rejestracji", vehicle.country],
    ...(isLocomotive(vehicle) ? [["Masa hamująca G / P", `${vehicle.brakeG} t / ${vehicle.brakeP} t`]] : [["Tablica próżny / ładowny", `${vehicle.brakeEmpty} t / ${vehicle.brakeLoaded} t`], ["Masa przestawcza", `${vehicle.changeover} t`], ["Położenie dźwigni", state.brakes[id].loadMode === "loaded" ? "Ładowny" : "Próżny"]]),
    ["Kurek hamulca", state.brakes[id].active ? "Włączony" : "Wyłączony"],
    ...(vehicle.fault ? [["Miejsce niesprawności", vehicle.fault.location], ["Opis niesprawności", vehicle.fault.description]] : [])
  ].map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join("");
  const inspection = state.inspections[id] || {};
  const form = document.getElementById("inspectionForm");
  form.elements.numberChecked.checked = Boolean(inspection.numberChecked);
  form.elements.loadChecked.checked = Boolean(inspection.loadChecked);
  form.elements.technicalChecked.checked = Boolean(inspection.technicalChecked);
  form.elements.finding.value = inspection.finding || "";
  renderTrain();
}

function saveInspection(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (![form.elements.numberChecked, form.elements.loadChecked, form.elements.technicalChecked].every(input => input.checked) || !form.elements.finding.value) {
    alert("Wykonaj wszystkie elementy oględzin i wybierz wynik.");
    return;
  }
  state.inspections[state.selectedId] = {
    numberChecked: true,
    loadChecked: true,
    technicalChecked: true,
    finding: form.elements.finding.value
  };
  markSaving(); renderTrain(); updateProgress();
  const current = actualVehicles.findIndex(vehicle => vehicle.id === state.selectedId);
  const next = actualVehicles[current + 1];
  if (next) selectVehicle(next.id);
}

function renderR7() {
  const fieldDefinitions = [
    ["evn", "Numer EVN", "np. 31 51 5400 011-3"], ["country", "Państwo", "PL / D / CZ"], ["series", "Typ / seria", "np. Eaos"],
    ["length", "Długość [m]", "14,04"], ["load", "Masa ładunku [t]", "48,0"], ["tare", "Masa własna [t]", "22,5"],
    ["brakeMass", "Masa hamująca [t]", "52"], ["origin", "Stacja nadania", "Zabrzeg Czarnolesie"],
    ["destination", "Stacja przeznaczenia", "Katowice Muchowiec"], ["node", "Numer węzła", ""], ["notes", "Uwagi / RID", "np. hamulec wyłączony"]
  ];
  const essentialFields = ["evn", "country", "series", "length", "load", "tare", "brakeMass", "origin", "destination"];
  const completed = state.r7Rows.filter(row => essentialFields.every(field => String(row[field] || "").trim())).length;
  const metaFields = [
    ["departureStation", "Odjazd ze stacji", "Zabrzeg Czarnolesie"], ["departureDate", "Wyprawiony dnia", "dd.mm.rrrr"],
    ["manager", "Kierownik pociągu", "imię i nazwisko"], ["managerUnit", "Jednostka macierzysta kierownika", ""],
    ["driver", "Maszynista pociągu", "imię i nazwisko"], ["driverUnit", "Jednostka macierzysta maszynisty", ""],
    ["dispatcher", "Odprawiający", "imię i nazwisko"]
  ];
  const editorCards = state.r7Rows.map((row, index) => {
    const vehicle = actualVehicles[index];
    const label = `${vehiclePosition(vehicle)} · ${vehicleDisplayName(vehicle)}`;
    const filled = essentialFields.filter(field => String(row[field] || "").trim()).length;
    return `<details class="entry-card" ${index === 0 ? "open" : ""}><summary><span><strong>${label}</strong><small>${escapeHtml(row.evn || "dane do uzupełnienia")}</small></span><b>${filled}/${essentialFields.length}</b></summary><div class="entry-fields">${fieldDefinitions.map(([field, fieldLabel, placeholder]) => `<label>${fieldLabel}<input data-r7-row="${index}" data-r7-field="${field}" value="${escapeHtml(row[field] || "")}" placeholder="${escapeHtml(placeholder)}" ${["length", "load", "tare", "brakeMass"].includes(field) ? 'inputmode="decimal"' : ""}></label>`).join("")}<div class="calculated-field"><span>Masa brutto</span><strong>${vehicleMass(vehicle).toFixed(1).replace(".", ",")} t</strong></div></div></details>`;
  }).join("");
  document.getElementById("r7Editor").innerHTML = `<div class="document-editor-header"><div><p class="eyebrow">TRYB WYPEŁNIANIA</p><h3>Najpierw wpisz dane tutaj</h3><p>Duże pola są wygodne na komputerze i telefonie. Podgląd druku aktualizuje się automatycznie.</p></div><div class="editor-progress"><strong>${completed}/${actualVehicles.length}</strong><span>pojazdów uzupełnionych</span></div></div><div class="meta-editor">${metaFields.map(([field, label, placeholder]) => `<label>${label}<input data-r7-meta-field="${field}" value="${escapeHtml(state.r7Meta[field] || "")}" placeholder="${escapeHtml(placeholder)}"></label>`).join("")}</div><button id="fillR7ConstantsBtn" class="button secondary compact-action" type="button">Uzupełnij państwa i stałą relację</button><div class="entry-list">${editorCards}</div>`;

  const printRow = (label, rowIndex) => {
    const row = rowIndex === null ? emptyR7Row() : state.r7Rows[rowIndex];
    const cell = field => rowIndex === null ? "" : `<span data-r7-print="${rowIndex}.${field}">${escapeHtml(row[field] || "")}</span>`;
    return `<tr><td>${label}</td><td>${cell("evn")}</td><td>${cell("country")}</td><td>${cell("series")}</td><td>${cell("length")}</td><td>${cell("load")}</td><td>${cell("tare")}</td><td>${cell("brakeMass")}</td><td>${cell("origin")}</td><td>${cell("destination")}</td><td>${cell("node")}</td><td>${cell("notes")}</td></tr>`;
  };
  const locomotiveIndexes = locomotives().map(vehicle => actualVehicles.indexOf(vehicle));
  const wagonIndexes = wagons().map(vehicle => actualVehicles.indexOf(vehicle));
  const rows = [...Array.from({ length: 3 }, (_, index) => printRow(`L${index + 1}`, locomotiveIndexes[index] ?? null)), ...Array.from({ length: 15 }, (_, index) => printRow(`${index + 1}.`, wagonIndexes[index] ?? null)), printRow("H1", null), printRow("H2", null)].join("");
  const metaValue = field => `<span data-r7-meta-print="${field}">${escapeHtml(state.r7Meta[field] || "")}</span>`;
  document.getElementById("r7Print").innerHTML = `<section class="r7-page"><h3>Wykaz pojazdów kolejowych w składzie pociągu <span>664018</span></h3><p class="r7-departure">odjazd ze stacji ${metaValue("departureStation")}</p><table class="r7-confirm"><thead><tr><th></th><th colspan="3">Potwierdzenie odbioru pojazdów zgodnie z wykazem na:</th></tr><tr><th></th><th>stacji początkowej</th><th>stacji pośredniej</th><th>stacji końcowej</th></tr></thead><tbody><tr><th>Nr pociągu</th><td>664018</td><td></td><td></td></tr><tr><th>wyprawionego dnia</th><td>${metaValue("departureDate")}</td><td></td><td></td></tr><tr><th>ze stacji</th><td>Zabrzeg Czarnolesie</td><td></td><td></td></tr><tr><th>do stacji</th><td>Katowice Muchowiec</td><td></td><td></td></tr><tr class="r7-group-start"><th>Kierownik pociągu</th><td>${metaValue("manager")}</td><td></td><td></td></tr><tr><th>jednostka macierzysta</th><td>${metaValue("managerUnit")}</td><td></td><td></td></tr><tr><th>ze stacji</th><td>Zabrzeg Czarnolesie</td><td></td><td></td></tr><tr><th>do stacji</th><td>Katowice Muchowiec</td><td></td><td></td></tr><tr class="r7-group-start"><th>Maszynista pociągu</th><td>${metaValue("driver")}</td><td></td><td></td></tr><tr><th>jednostka macierzysta</th><td>${metaValue("driverUnit")}</td><td></td><td></td></tr><tr><th>ze stacji</th><td>Zabrzeg Czarnolesie</td><td></td><td></td></tr><tr><th>do stacji</th><td>Katowice Muchowiec</td><td></td><td></td></tr><tr class="r7-group-start"><th>Odprawiający</th><td colspan="3">${metaValue("dispatcher")}</td></tr></tbody></table><table class="r7-vehicle-table"><thead><tr><th rowspan="3">LP</th><th colspan="3">identyfikator pojazdu kolejowego</th><th rowspan="3">Długość pojazdu kolejowego [m]</th><th rowspan="3">Masa ładunku [t]</th><th rowspan="3">Masa własna pojazdu [t]</th><th rowspan="3">Masa ham. rzecz. [t]</th><th colspan="2">Stacja</th><th rowspan="3">Numer węzła</th><th rowspan="3">Uwagi</th></tr><tr><th rowspan="2">numer inwentarzowy pojazdu</th><th colspan="2">literowy:</th><th rowspan="2">nadania</th><th rowspan="2">przeznaczenia</th></tr><tr><th>państwa rejestracji</th><th>typu (serii)</th></tr></thead><tbody id="r7Rows">${rows}</tbody></table><p class="r7-training-note">WZÓR SZKOLENIOWY · numery pojazdów są danymi szkoleniowymi</p></section>`;

  document.querySelectorAll("[data-r7-field]").forEach(input => input.addEventListener("input", () => {
    const rowIndex = Number(input.dataset.r7Row);
    const field = input.dataset.r7Field;
    state.r7Rows[rowIndex][field] = input.value;
    document.querySelectorAll(`[data-r7-print="${rowIndex}.${field}"]`).forEach(cell => { cell.textContent = input.value; });
    state.r7Checked = false; state.r7Correct = false;
    document.getElementById("r7Status").textContent = "R7 zmieniono — sprawdź go ponownie.";
    markSaving(); updateProgress();
  }));
  document.querySelectorAll("[data-r7-meta-field]").forEach(input => input.addEventListener("input", () => {
    const field = input.dataset.r7MetaField;
    state.r7Meta[field] = input.value;
    document.querySelectorAll(`[data-r7-meta-print="${field}"]`).forEach(cell => { cell.textContent = input.value; });
    markSaving();
  }));
  document.getElementById("fillR7ConstantsBtn").addEventListener("click", fillR7Constants);
}

function fillR7Constants() {
  state.r7Meta.departureStation = "Zabrzeg Czarnolesie";
  state.r7Rows.forEach((row, index) => { row.country = actualVehicles[index].country; row.origin = "Zabrzeg Czarnolesie"; row.destination = "Katowice Muchowiec"; });
  renderR7();
  saveState();
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function normalizeNumber(value) { return Number(String(value).replace(",", ".")); }
function normalizeEvn(value) { return String(value).replace(/\D/g, ""); }
function numberMatches(value, expected) {
  const parsed = normalizeNumber(value);
  return Number.isFinite(parsed) && Math.abs(parsed - expected) <= 0.11;
}
function normalizeSetting(value) {
  return String(value).trim().toUpperCase().replaceAll("Ą", "A").replaceAll("Ó", "O").replaceAll("Ż", "Z").replaceAll("Ź", "Z").replaceAll("Ł", "L").replaceAll("Ę", "E").replaceAll("Ś", "S").replaceAll("Ć", "C").replaceAll("Ń", "N").replace(/[.\s_-]/g, "");
}

function checkR7() {
  const errors = [];
  actualVehicles.forEach((vehicle, index) => {
    const row = state.r7Rows[index];
    const expectedBrake = vehicleBrakeMass(vehicle);
    const position = vehiclePosition(vehicle);
    if (normalizeEvn(row.evn) !== vehicle.evn) errors.push(`${position}: EVN`);
    if (row.country.trim().toUpperCase() !== vehicle.country) errors.push(`${position}: państwo`);
    if (row.series.trim().toLowerCase() !== vehicle.series.toLowerCase()) errors.push(`${position}: seria`);
    if (!numberMatches(row.length, vehicle.length)) errors.push(`${position}: długość`);
    if (!numberMatches(row.tare, vehicle.tare)) errors.push(`${position}: masa własna`);
    if (!numberMatches(row.load, vehicle.load)) errors.push(`${position}: ładunek`);
    if (!numberMatches(row.brakeMass, expectedBrake)) errors.push(`${position}: masa hamująca`);
    if (row.origin.trim().toLowerCase() !== "zabrzeg czarnolesie") errors.push(`${position}: stacja nadania`);
    if (row.destination.trim().toLowerCase() !== "katowice muchowiec") errors.push(`${position}: stacja przeznaczenia`);
  });
  state.r7Checked = true; state.r7Correct = errors.length === 0;
  const status = document.getElementById("r7Status");
  status.textContent = errors.length ? `Do poprawy: ${errors.slice(0, 8).join(", ")}${errors.length > 8 ? ` i jeszcze ${errors.length - 8}` : ""}.` : "R7 jest zgodny ze składem, masami i stanem hamulców.";
  status.className = `validation-message ${errors.length ? "is-error" : "is-success"}`;
  saveState(); updateProgress();
}

function renderBrakes() {
  const list = document.getElementById("brakeList");
  list.innerHTML = actualVehicles.map(vehicle => {
    const brake = state.brakes[vehicle.id];
    const position = vehiclePosition(vehicle);
    const plate = isLocomotive(vehicle) ? `<div class="brake-plate loco-plate"><b>G</b><span>${vehicle.brakeG} t</span><i></i><b>P</b><span>${vehicle.brakeP} t</span></div>` : `<div class="brake-plate"><span>PRÓŻNY</span><b>${vehicle.brakeEmpty} t</b><i>↕ ${vehicle.changeover} t</i><span>ŁADOWNY</span><b>${vehicle.brakeLoaded} t</b></div>`;
    return `<div class="brake-row"><div class="brake-identity"><strong>${position} · ${vehicleDisplayName(vehicle)}</strong><small>${formatEvn(vehicle.evn)} · ${vehicle.country}</small>${plate}</div>
      <label class="brake-toggle"><input type="checkbox" data-brake-active="${vehicle.id}" ${brake.active ? "checked" : ""}> ${brake.active ? "włączony" : "wyłączony"}</label>
      <label>Nastawa<select data-brake-setting="${vehicle.id}" aria-label="Nastawa hamulca ${position}"><option value="G" ${brake.setting === "G" ? "selected" : ""}>G — towarowy</option><option value="P" ${brake.setting === "P" ? "selected" : ""}>P — osobowy</option></select></label>
      ${isLocomotive(vehicle) ? "" : `<label>Obciążenie<select data-load-setting="${vehicle.id}" aria-label="Nastawa próżny ładowny ${position}"><option value="empty" ${brake.loadMode === "empty" ? "selected" : ""}>Próżny — ${vehicle.brakeEmpty} t</option><option value="loaded" ${brake.loadMode === "loaded" ? "selected" : ""}>Ładowny — ${vehicle.brakeLoaded} t</option></select></label>`}
    </div>`;
  }).join("");
  list.querySelectorAll("[data-brake-active]").forEach(input => input.addEventListener("change", () => { state.brakes[input.dataset.brakeActive].active = input.checked; state.r7Checked = false; renderBrakes(); updateTotals(); markSaving(); updateProgress(); }));
  list.querySelectorAll("[data-brake-setting]").forEach(select => select.addEventListener("change", () => { state.brakes[select.dataset.brakeSetting].setting = select.value; state.r7Checked = false; updateTotals(); markSaving(); }));
  list.querySelectorAll("[data-load-setting]").forEach(select => select.addEventListener("change", () => { state.brakes[select.dataset.loadSetting].loadMode = select.value; state.r7Checked = false; updateTotals(); markSaving(); }));
  updateTotals();
}

function updateTotals() {
  const result = totals();
  document.getElementById("totalMassText").textContent = `${result.mass.toFixed(1).replace(".", ",")} t`;
  document.getElementById("brakeMassText").textContent = `${result.brakeMass.toFixed(1).replace(".", ",")} t`;
  document.getElementById("brakePercentText").textContent = `${result.percent}%`;
}

function restoreForms() {
  document.getElementById("briefingRead").checked = state.briefingRead;
  document.getElementById("decisionReason").value = state.decisionReason;
  if (state.decision) document.querySelector(`[name="decision"][value="${state.decision}"]`).checked = true;
  const status = document.getElementById("r7Status");
  if (state.r7Checked) {
    status.textContent = state.r7Correct ? "R7 jest zgodny ze składem, masami i stanem hamulców." : "R7 był sprawdzany, ale wymaga dalszych poprawek.";
    status.className = `validation-message ${state.r7Correct ? "is-success" : "is-error"}`;
  }
}

const KPH_LABELS = [
  [1, "Rodzaj próby", "S / U"],
  [2, "Numer pociągu lub obiegu", ""],
  [3, "Miejsce wykonania próby", ""],
  [4, "Data i godzina zakończenia próby", ""],
  [5, "Próbę wykonano z pojazdu trakcyjnego pociągowego", "EVN"],
  [6, "Próbę wykonano z innego pojazdu trakcyjnego", "EVN"],
  [7, "Próbę wykonano z urządzenia stacjonarnego", "nr stanowiska"],
  [8, "Masa ogólna składu", "Mₒₛ [t]"],
  [9, "Masa ogólna pociągu", "Mₒ [t]"],
  [10, "Wymagana masa hamująca", "Mₕw [t]"],
  [11, "Rzeczywista masa hamująca", "Mₕr [t]"],
  [12, "Wymagany procent masy hamującej", "Pᴡ [%]"],
  [13, "Rzeczywisty procent masy hamującej", "Pʀ [%]"],
  [14, "Ciśnienie w przewodzie głównym hamulca", "MPa"],
  [15, "Ciśnienie w przewodzie głównym sprężonego powietrza", "MPa"],
  [16, "Sprawny hamulec elektrodynamiczny", "tak / nie / n.d."],
  [17, "Sprawny układ sterowania hamulcem elektropneumatycznym", "tak / nie / n.d."],
  [18, "Sprawny układ zamykania drzwi wejściowych", "tak / nie / n.d."],
  [19, "Sprawne inne urządzenia", "tak / nie / n.d."],
  [20, "Numery dwóch pojazdów z czynnym hamulcem za lokomotywą", "1 / 2"],
  [21, "Numery dwóch pojazdów z czynnym hamulcem od końca składu", "2 / 1"],
  [22, "Numer pojazdu z nieczynnym hamulcem na końcu składu", ""]
];

function kphInput(path, value, ariaLabel, options = {}) {
  const className = options.className ? ` ${options.className}` : "";
  const placeholder = options.placeholder ? ` placeholder="${escapeHtml(options.placeholder)}"` : "";
  const maxLength = options.maxLength ? ` maxlength="${options.maxLength}"` : "";
  return `<input class="kph-input${className}" data-kph-path="${path}" value="${escapeHtml(value ?? "")}" aria-label="${escapeHtml(ariaLabel)}"${placeholder}${maxLength}>`;
}

function kphTextarea(path, value, ariaLabel, placeholder = "") {
  return `<textarea class="kph-input kph-textarea" data-kph-path="${path}" rows="2" aria-label="${escapeHtml(ariaLabel)}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value ?? "")}</textarea>`;
}

function setKphPath(path, value) {
  const parts = path.split(".");
  let target = state.kph;
  parts.slice(0, -1).forEach(part => { target = target[part]; });
  target[parts.at(-1)] = value;
}

function bindKphFields() {
  document.querySelectorAll("#kphPrint [data-kph-path], #kphEditor [data-kph-path]").forEach(field => {
    field.addEventListener("input", () => {
      setKphPath(field.dataset.kphPath, field.value);
      document.querySelectorAll("[data-kph-path]").forEach(other => { if (other !== field && other.dataset.kphPath === field.dataset.kphPath) other.value = field.value; });
      markSaving();
    });
  });
}

function renderBlankKph() {
  const trialCells = (number, options = {}) => state.kph.trials.map((trial, trialIndex) => `<td ${options.rowspan ? `rowspan="${options.rowspan}"` : ""}>${options.textarea ? kphTextarea(`trials.${trialIndex}.${number}`, trial[number], `${KPH_LABELS[number - 1][1]}, próba ${trialIndex + 1}`) : kphInput(`trials.${trialIndex}.${number}`, trial[number], `${KPH_LABELS[number - 1][1]}, próba ${trialIndex + 1}`)}</td>`).join("");
  const simpleRow = (number, label, extra = "") => `<tr class="${extra}"><th colspan="3">${label}</th><td></td><td></td><td class="kph-row-number">${number}</td>${trialCells(number)}</tr>`;
  const mainRows = [
    simpleRow(1, "Rodzaj próby¹⁾ (S, U)"), simpleRow(2, "Numer pociągu"), simpleRow(3, "Miejsce wykonywania próby"), simpleRow(4, "Data i godz. ukończenia próby"),
    `<tr><th rowspan="3">Próbę wykonano²⁾</th><th rowspan="2">Z pojazdu trakcyjnego</th><th>Pociągowego</th><td></td><td></td><td class="kph-row-number">5</td>${trialCells(5)}</tr>`,
    `<tr><th>Innego</th><td></td><td></td><td class="kph-row-number">6</td>${trialCells(6)}</tr>`,
    `<tr><th colspan="2">Z urządzenia stacjonarnego</th><td></td><td></td><td class="kph-row-number">7</td>${trialCells(7)}</tr>`,
    `<tr><th rowspan="6">Dane pociągu</th><th rowspan="2">Masa ogólna</th><th>Składu</th><td>[t]</td><td>Mos</td><td class="kph-row-number">8</td>${trialCells(8)}</tr>`,
    `<tr><th>Pociągu</th><td>[t]</td><td>Mo</td><td class="kph-row-number">9</td>${trialCells(9)}</tr>`,
    `<tr><th rowspan="2">Masa hamująca</th><th>Wymagana</th><td>[t]</td><td>Mhw</td><td class="kph-row-number">10</td>${trialCells(10)}</tr>`,
    `<tr><th>Rzeczywista</th><td>[t]</td><td>Mhr</td><td class="kph-row-number">11</td>${trialCells(11)}</tr>`,
    `<tr><th rowspan="2">Procent masy hamującej</th><th>Wymaganej</th><td>[%]</td><td>Pw</td><td class="kph-row-number">12</td>${trialCells(12)}</tr>`,
    `<tr><th>Rzeczywistej</th><td>[%]</td><td>Prz</td><td class="kph-row-number">13</td>${trialCells(13)}</tr>`,
    `<tr><th colspan="2" rowspan="2">Ciśnienie powietrza w przewodzie głównym</th><th>Hamulca [U]³⁾</th><td></td><td>MPa</td><td class="kph-row-number">14</td>${trialCells(14)}</tr>`,
    `<tr class="is-shaded"><th>Sprężonego powietrza</th><td></td><td>MPa</td><td class="kph-row-number">15</td>${trialCells(15)}</tr>`,
    `<tr class="is-shaded"><th rowspan="4">Sprawne</th><th colspan="2">Hamulec elektrodynamiczny³⁾</th><td></td><td></td><td class="kph-row-number">16</td>${trialCells(16)}</tr>`,
    `<tr class="is-shaded"><th colspan="2">Układ sterowania hamulcem el.-pneumatycznym³⁾⁴⁾</th><td></td><td></td><td class="kph-row-number">17</td>${trialCells(17)}</tr>`,
    `<tr class="is-shaded"><th colspan="2">Układ zamykania drzwi wejściowych³⁾⁵⁾</th><td></td><td></td><td class="kph-row-number">18</td>${trialCells(18)}</tr>`,
    `<tr class="is-shaded"><th colspan="2">Inne urządzenia³⁾⁶⁾</th><td></td><td></td><td class="kph-row-number">19</td>${trialCells(19)}</tr>`,
    `<tr><th rowspan="4">Numery dwóch pojazdów z czynnym hamulcem</th><th rowspan="2">Za lokomotywą</th><th>1</th><td></td><td></td><td rowspan="2" class="kph-row-number">20</td>${trialCells(20, { rowspan: 2, textarea: true })}</tr>`,
    `<tr><th>2</th><td></td><td></td></tr>`,
    `<tr><th rowspan="2">Od końca składu</th><th>2</th><td></td><td></td><td rowspan="2" class="kph-row-number">21</td>${trialCells(21, { rowspan: 2, textarea: true })}</tr>`,
    `<tr><th>1</th><td></td><td></td></tr>`,
    simpleRow(22, "Numer pojazdu z nieczynnym hamulcem na końcu składu")
  ].join("");

  const positionRows = state.kph.positionMarks.map((marks, trialIndex) => `<section class="position-row" aria-label="Pozycje pojazdów, próba ${trialIndex + 1}"><div class="position-heading"><strong>${trialIndex + 1}</strong><span>◄</span><span>Odjazd ze stacji ${trialIndex === 0 ? "początkowej" : "pośredniej"}:</span>${kphInput(`departureStations.${trialIndex}`, state.kph.departureStations[trialIndex], `Stacja odjazdu dla próby ${trialIndex + 1}`)}<span>►</span></div><div class="kph-position-grid">${marks.map((mark, positionIndex) => `<label class="kph-position-cell"><span>${positionIndex + 1}</span>${kphInput(`positionMarks.${trialIndex}.${positionIndex}`, mark, `Próba ${trialIndex + 1}, pozycja ${positionIndex + 1}`, { maxLength: 2 })}</label>`).join("")}</div></section>`).join("");

  const inactiveRows = state.kph.inactiveVehicles.map((vehicle, index) => `<tr>
    <td>${kphInput(`inactiveVehicles.${index}.evn`, vehicle.evn, `Pojazd nieczynny ${index + 1}, EVN`)}</td>
    <td>${kphInput(`inactiveVehicles.${index}.country`, vehicle.country, `Pojazd nieczynny ${index + 1}, państwo`)}</td>
    <td>${kphInput(`inactiveVehicles.${index}.keeperLetters`, vehicle.keeperLetters, `Pojazd nieczynny ${index + 1}, identyfikator literowy`)}</td>
    <td>${kphInput(`inactiveVehicles.${index}.keeperNumber`, vehicle.keeperNumber, `Pojazd nieczynny ${index + 1}, identyfikator cyfrowy`)}</td>
    <td>${kphInput(`inactiveVehicles.${index}.position`, vehicle.position, `Pojazd nieczynny ${index + 1}, miejsce w składzie`)}</td>
  </tr>`).join("");

  const signatureRows = [
    ["testLead", "Przeprowadzający próbę hamulca"],
    ["trainManager", "Kierownik pociągu"],
    ["driver", "Maszynista pojazdu trakcyjnego"]
  ].map(([role, label]) => `<tr><th>${label}<small>Imię, nazwisko i podpis</small></th>${state.kph.signatures[role].map((value, trialIndex) => `<td>${kphInput(`signatures.${role}.${trialIndex}`, value, `${label}, próba ${trialIndex + 1}`)}</td>`).join("")}</tr>`).join("");

  const selectedTrial = state.kph.trials[selectedKphTrial];
  const editorGroups = [
    ["Dane próby", [1, 2, 3, 4, 5, 6, 7]], ["Masy i ciśnienia", [8, 9, 10, 11, 12, 13, 14, 15]],
    ["Sprawność urządzeń", [16, 17, 18, 19]], ["Pojazdy skrajne", [20, 21, 22]]
  ].map(([title, numbers]) => `<section class="editor-group"><h4>${title}</h4><div class="editor-field-grid">${numbers.map(number => { const [, label, symbol] = KPH_LABELS[number - 1]; return `<label>${label}${symbol ? `<small>${symbol}</small>` : ""}${number === 20 || number === 21 ? kphTextarea(`trials.${selectedKphTrial}.${number}`, selectedTrial[number], `${label}, próba ${selectedKphTrial + 1}`) : kphInput(`trials.${selectedKphTrial}.${number}`, selectedTrial[number], `${label}, próba ${selectedKphTrial + 1}`)}</label>`; }).join("")}</div></section>`).join("");
  const marksEditor = wagons().map((vehicle, index) => { const value = state.kph.positionMarks[selectedKphTrial][index]; return `<label><span>W${index + 1} · ${vehicle.series}</span><small>${formatEvn(vehicle.evn)}</small><select data-kph-path="positionMarks.${selectedKphTrial}.${index}" aria-label="Oznaczenie wagonu W${index + 1}"><option value="" ${value === "" ? "selected" : ""}>bez oznaczenia</option><option value="5" ${value === "5" ? "selected" : ""}>5 · hamulec wyłączony</option><option value="O" ${value === "O" ? "selected" : ""}>O · hamulec ręczny czynny</option><option value="N" ${value === "N" ? "selected" : ""}>N · drzwi nieczynne</option><option value="]" ${value === "]" ? "selected" : ""}>] · koniec pociągu</option><option value="5]" ${value === "5]" ? "selected" : ""}>5] · wyłączony na końcu</option></select></label>`; }).join("");
  const inactiveEditor = state.kph.inactiveVehicles.map((vehicle, index) => `<details class="entry-card"><summary><span><strong>Pojazd nieczynny ${index + 1}</strong><small>${escapeHtml(vehicle.evn || "brak wpisu")}</small></span></summary><div class="entry-fields inactive-editor-fields"><label>EVN${kphInput(`inactiveVehicles.${index}.evn`, vehicle.evn, `Pojazd ${index + 1}, EVN`)}</label><label>Państwo${kphInput(`inactiveVehicles.${index}.country`, vehicle.country, `Pojazd ${index + 1}, państwo`)}</label><label>Identyfikator literowy${kphInput(`inactiveVehicles.${index}.keeperLetters`, vehicle.keeperLetters, `Pojazd ${index + 1}, identyfikator literowy`)}</label><label>Identyfikator cyfrowy${kphInput(`inactiveVehicles.${index}.keeperNumber`, vehicle.keeperNumber, `Pojazd ${index + 1}, identyfikator cyfrowy`)}</label><label>Miejsce w składzie${kphInput(`inactiveVehicles.${index}.position`, vehicle.position, `Pojazd ${index + 1}, pozycja`)}</label><label class="wide-field">Dokładny opis i miejsce niesprawności${kphTextarea(`inactiveVehicles.${index}.description`, vehicle.description, `Pojazd ${index + 1}, opis niesprawności`)}</label></div></details>`).join("");
  document.getElementById("kphEditor").innerHTML = `<div class="document-editor-header"><div><p class="eyebrow">TRYB WYPEŁNIANIA</p><h3>Wypełnij duże pola, nie miniaturowy druk</h3><p>Podgląd A4 poniżej aktualizuje się automatycznie.</p></div></div><div class="meta-editor kph-meta-editor"><label>Miejsce wystawienia${kphInput("issueStation", state.kph.issueStation, "Miejsce wystawienia")}</label><label>Data wystawienia${kphInput("issueDate", state.kph.issueDate, "Data wystawienia")}</label><label>Wystawiający${kphInput("issuer", state.kph.issuer, "Wystawiający")}</label><label>RID${kphInput("rid", state.kph.rid, "RID", { placeholder: "TAK / NIE" })}</label></div><div class="trial-tabs" role="tablist">${Array.from({ length: KPH_TRIALS }, (_, index) => `<button class="trial-tab ${index === selectedKphTrial ? "is-active" : ""}" data-kph-trial-select="${index}" type="button">Próba ${index + 1}</button>`).join("")}</div>${editorGroups}<section class="editor-group"><h4>Pozycje pojazdów · próba ${selectedKphTrial + 1}</h4><label>Stacja odjazdu${kphInput(`departureStations.${selectedKphTrial}`, state.kph.departureStations[selectedKphTrial], "Stacja odjazdu")}</label><div class="mark-editor">${marksEditor}</div></section><section class="editor-group"><h4>Pojazdy z nieczynnym hamulcem</h4><div class="entry-list">${inactiveEditor}</div></section><section class="editor-group"><h4>Uwagi i podpisy · próba ${selectedKphTrial + 1}</h4><label>Inne informacje o układzie hamulca${kphTextarea("systemInfo", state.kph.systemInfo, "Inne informacje")}</label><div class="editor-field-grid"><label>Przeprowadzający próbę${kphInput(`signatures.testLead.${selectedKphTrial}`, state.kph.signatures.testLead[selectedKphTrial], "Przeprowadzający próbę")}</label><label>Kierownik pociągu${kphInput(`signatures.trainManager.${selectedKphTrial}`, state.kph.signatures.trainManager[selectedKphTrial], "Kierownik pociągu")}</label><label>Maszynista${kphInput(`signatures.driver.${selectedKphTrial}`, state.kph.signatures.driver[selectedKphTrial], "Maszynista")}</label></div></section>`;

  const faultDescription = state.kph.inactiveVehicles.filter(vehicle => vehicle.description).map(vehicle => `${vehicle.position || "?"}: ${vehicle.description}`).join(" | ");
  document.getElementById("kphPrint").innerHTML = `<section class="kph-page">
      <header class="kph-document-header"><span>MIEJSCE NA ZNAK<br>PRZEWOŹNIKA</span><div><h3>KARTA PRÓBY HAMULCA I URZĄDZEŃ PNEUMATYCZNYCH POCIĄGU</h3></div></header>
      <table class="kph-table kph-meta"><tbody><tr>
        <td><label>Miejsce wystawienia karty${kphInput("issueStation", state.kph.issueStation, "Nazwa stacji wystawienia")}</label></td>
        <td><label>Data wystawienia${kphInput("issueDate", state.kph.issueDate, "Data wystawienia", { placeholder: "dd.mm.rrrr" })}</label></td>
        <td><label>Imię i nazwisko wystawiającego${kphInput("issuer", state.kph.issuer, "Wystawiający kartę")}</label></td>
      </tr></tbody></table>
      <table class="kph-table kph-main-faithful"><colgroup><col style="width:18mm"><col style="width:21mm"><col style="width:27mm"><col style="width:7mm"><col style="width:8mm"><col style="width:6mm"><col><col><col><col></colgroup><thead><tr><th colspan="6">Próba</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>${mainRows}</tbody></table>
      <p class="kph-footnote">1) Wpisać S - dla próby szczegółowej, U - dla próby uproszczonej.</p>
      <div class="kph-system-info"><span>Inne informacje o układzie hamulca</span>${kphInput("systemInfo", state.kph.systemInfo, "Inne informacje o układzie hamulca")}</div>
      <div class="position-diagram">${positionRows}</div>
      <h4>Pojazdy z nieczynnym hamulcem</h4>
      <table class="kph-table kph-inactive"><thead><tr><th>Numer inwentarzowy</th><th>Państwo rejestracji</th><th>Identyfikator literowy</th><th>Identyfikator cyfrowy</th><th>Miejsce w składzie</th></tr></thead><tbody>${inactiveRows}</tbody></table>
      <div class="kph-fault-note"><strong>Opis i dokładne miejsce niesprawności (pole szkoleniowe):</strong><span>${escapeHtml(faultDescription)}</span></div>
      <div class="kph-legend"><span>Koniec pociągu należy oznaczyć <b>]</b></span><span>Pojazd z wyłączonym hamulcem zespolonym należy oznaczyć cyfrą <b>5</b></span><span>Pojazd z czynnym hamulcem ręcznym lub postojowym należy oznaczyć symbolem <b>O</b></span><span>Nieczynne urządzenia zamykania drzwi oznaczyć symbolem <b>N</b></span></div>
      <table class="kph-table signatures"><thead><tr><th>Podpis / imię i nazwisko</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead><tbody>${signatureRows}</tbody></table>
      <div class="kph-rid">MATERIAŁY NIEBEZPIECZNE W POCIĄGU - RID &nbsp; ○ TAK &nbsp; ○ NIE &nbsp; ${kphInput("rid", state.kph.rid, "Materiały niebezpieczne RID")}</div>
      <p class="kph-training-note">WZÓR SZKOLENIOWY - przed użyciem operacyjnym zastosować dokumentację przewoźnika.</p>
    </section>`;
  bindKphFields();
  document.querySelectorAll("[data-kph-trial-select]").forEach(button => button.addEventListener("click", () => { selectedKphTrial = Number(button.dataset.kphTrialSelect); renderBlankKph(); }));
}

function fillKphFromScenario() {
  const consistMass = wagons().reduce((sum, vehicle) => sum + vehicleMass(vehicle), 0);
  const result = totals();
  const activeWagons = wagons().filter(vehicle => state.brakes[vehicle.id].active);
  const inactiveVehicles = actualVehicles.filter(vehicle => !state.brakes[vehicle.id].active);
  const trial = state.kph.trials[0];
  state.kph.issueStation ||= "Zabrzeg Czarnolesie";
  state.kph.issueDate ||= new Intl.DateTimeFormat("pl-PL").format(new Date());
  Object.assign(trial, {
    1: "S",
    2: "664018",
    3: "Zabrzeg Czarnolesie, tor 12",
    5: formatEvn(actualVehicles[0].evn),
    8: consistMass.toFixed(1).replace(".", ","),
    9: result.mass.toFixed(1).replace(".", ","),
    10: String(Math.ceil(result.mass * 0.7)),
    11: result.brakeMass.toFixed(1).replace(".", ","),
    12: "70",
    13: String(result.percent),
    14: "0,50",
    15: "nie dotyczy",
    16: "nie dotyczy",
    17: "nie dotyczy",
    18: "nie dotyczy",
    19: "nie dotyczy",
    20: activeWagons.slice(0, 2).map(vehicle => formatEvn(vehicle.evn)).join("\n"),
    21: activeWagons.slice(-2).reverse().map(vehicle => formatEvn(vehicle.evn)).join("\n"),
    22: state.brakes[actualVehicles.at(-1).id].active ? "—" : formatEvn(actualVehicles.at(-1).evn)
  });
  state.kph.departureStations[0] = "Zabrzeg Czarnolesie";
  state.kph.positionMarks[0] = Array(KPH_POSITIONS).fill("");
  wagons().forEach((vehicle, index, wagonList) => {
    const inactiveMark = state.brakes[vehicle.id].active ? "" : "5";
    state.kph.positionMarks[0][index] = index === wagonList.length - 1 ? `${inactiveMark}]` : inactiveMark;
  });
  state.kph.inactiveVehicles = Array.from({ length: KPH_INACTIVE_ROWS }, (_, index) => {
    const vehicle = inactiveVehicles[index];
    if (!vehicle) return emptyInactiveVehicle();
    const position = isLocomotive(vehicle) ? locomotives().indexOf(vehicle) + 1 : wagons().indexOf(vehicle) + 1;
    return {
      evn: formatEvn(vehicle.evn),
      country: vehicle.country,
      keeperLetters: "",
      keeperNumber: "",
      position: isLocomotive(vehicle) ? `L${position}` : String(position).padStart(2, "0"),
      description: vehicle.fault ? `${vehicle.fault.location}: ${vehicle.fault.description}` : "Hamulec zespolony wyłączony — uzupełnić przyczynę i dokładne miejsce."
    };
  });
  const inactiveSummary = inactiveVehicles.length ? inactiveVehicles.map(vehicle => `${vehiclePosition(vehicle)} ${vehicle.series} — ${vehicle.fault?.location || "miejsce do uzupełnienia"}`).join("; ") : "brak pojazdów z wyłączonym hamulcem";
  state.kph.systemInfo = `Nastawienie hamulców: P. ${inactiveSummary}.`;
  renderBlankKph();
  saveState();
}

function clearKph() {
  if (!confirm("Wyczyścić wszystkie pola karty próby hamulca?")) return;
  state.kph = emptyKphState();
  renderBlankKph();
  saveState();
}

function completionCount() {
  let done = state.briefingRead ? 1 : 0;
  done += Object.keys(state.inspections).length;
  done += state.r7Correct ? 8 : Math.min(7, state.r7Rows.filter(row => normalizeEvn(row.evn).length === 12).length);
  done += state.decision ? 1 : 0;
  done += state.decisionReason.trim() ? 1 : 0;
  return { done, total: actualVehicles.length + 11 };
}

function updateProgress() {
  const { done, total } = completionCount();
  document.getElementById("progress").textContent = `${Math.min(100, Math.round(done / total * 100))}%`;
}

function evaluate() {
  state.decision = document.querySelector('[name="decision"]:checked')?.value || "";
  state.decisionReason = document.getElementById("decisionReason").value;
  const issues = [];
  let score = 0;
  if (state.briefingRead) score += 5; else issues.push("Nie potwierdzono zapoznania się ze zleceniem.");
  const inspectionBasePoints = 15 / actualVehicles.length;
  const inspectionFindingPoints = 22 / actualVehicles.length;
  actualVehicles.forEach(vehicle => {
    const inspection = state.inspections[vehicle.id];
    if (!inspection) { issues.push(`Brak oględzin: ${vehiclePosition(vehicle)} ${vehicle.series} ${formatEvn(vehicle.evn)}.`); return; }
    score += inspectionBasePoints;
    if (inspection.finding === vehicle.expected) score += inspectionFindingPoints;
    else issues.push(`Nieprawidłowa ocena pojazdu ${formatEvn(vehicle.evn)}.`);
  });
  if (state.r7Correct) score += 18; else issues.push("R7 nie został poprawnie przepisany ze składu albo nie został ponownie sprawdzony po zmianie hamulców.");
  const faultyVehicle = actualVehicles.find(vehicle => vehicle.expected === "brakeFault");
  if (faultyVehicle && !state.brakes[faultyVehicle.id].active) score += 8; else if (faultyVehicle) issues.push(`Niesprawny hamulec ${vehiclePosition(faultyVehicle)} ${faultyVehicle.series} pozostał oznaczony jako czynny.`);
  const loadSettingsCorrect = wagons().every(vehicle => state.brakes[vehicle.id].loadMode === (vehicleMass(vehicle) >= vehicle.changeover ? "loaded" : "empty"));
  if (loadSettingsCorrect) score += 17; else issues.push("Co najmniej jedna dźwignia próżny/ładowny jest ustawiona niezgodnie z masą przestawczą wagonu.");
  if (state.decision === "hold") score += 10; else issues.push("Pociąg należało wstrzymać do usunięcia niezgodności i zapewnienia wymaganej skuteczności hamowania.");
  if (state.decisionReason.trim().length >= 15) score += 5; else issues.push("Brakuje pełnego uzasadnienia decyzji.");
  const result = totals();
  if (result.percent < 70 && state.decision === "release") score = Math.min(score, 45);
  if (faultyVehicle && state.brakes[faultyVehicle.id].active && state.decision === "release") score = Math.min(score, 35);
  score = Math.round(Math.min(100, score));
  const passed = score >= 75 && state.decision === "hold" && (!faultyVehicle || !state.brakes[faultyVehicle.id].active);
  const report = document.getElementById("report");
  report.hidden = false;
  report.className = `report ${passed ? "pass" : "fail"}`;
  report.innerHTML = `<p class="eyebrow">RAPORT SZKOLENIOWY</p><div class="score">${score}/100</div><h3>${passed ? "Zadanie zaliczone" : "Zadanie wymaga powtórzenia"}</h3><p>Masa ogólna: ${result.mass.toFixed(1)} t · czynna masa hamująca: ${result.brakeMass.toFixed(1)} t · P<sub>r</sub>: ${result.percent}%.</p>${issues.length ? `<ul>${issues.map(issue => `<li>${issue}</li>`).join("")}</ul>` : "<p>Nie wykryto błędów proceduralnych.</p>"}`;
  state.finished = true; saveState(); report.scrollIntoView({ behavior: "smooth", block: "start" });
}

function switchPanel(id) {
  document.querySelectorAll(".panel").forEach(panel => panel.classList.toggle("is-active", panel.id === id));
  document.querySelectorAll(".step").forEach(step => step.classList.toggle("is-active", step.dataset.panel === id));
}

function switchBrakeView(view) {
  document.getElementById("brakeDevicesView").hidden = view !== "devices";
  document.getElementById("kphView").hidden = view !== "kph";
  document.querySelectorAll(".workspace-tab").forEach(button => button.classList.toggle("is-active", button.dataset.brakeView === view));
  document.getElementById(view === "kph" ? "kphView" : "brakeDevicesView").scrollIntoView({ behavior: "smooth", block: "start" });
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function randomizeConsist() {
  if (!confirm("Wylosować nowy skład? Bieżące oględziny, R7, KPH i wynik zostaną wyczyszczone.")) return;
  const selectedLocomotives = shuffled(locomotivePool).slice(0, 2).map(vehicle => ({ ...structuredClone(vehicle), expected: "ok" }));
  const selectedWagons = shuffled(wagonPool).slice(0, 15).map(vehicle => {
    const randomized = structuredClone(vehicle);
    randomized.load = Math.round(vehicle.load * (0.15 + Math.random() * 0.8) * 10) / 10;
    randomized.expected = "ok";
    delete randomized.fault;
    return randomized;
  });
  const faultyWagon = selectedWagons[Math.floor(Math.random() * selectedWagons.length)];
  faultyWagon.expected = "brakeFault";
  faultyWagon.fault = structuredClone(faultPool[Math.floor(Math.random() * faultPool.length)]);
  const newConsist = [...selectedLocomotives, ...shuffled(selectedWagons)];
  localStorage.setItem(CONSIST_KEY, JSON.stringify(newConsist));
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

function resetScenario() {
  if (!confirm("Usunąć lokalny zapis tego scenariusza i zacząć od początku?")) return;
  localStorage.removeItem(STORAGE_KEY); state = structuredClone(emptyState); location.reload();
}

function initialize() {
  renderTrain(); renderR7(); renderBrakes(); renderBlankKph(); restoreForms(); selectVehicle(state.selectedId); updateProgress();
  document.querySelectorAll(".step").forEach(button => button.addEventListener("click", () => switchPanel(button.dataset.panel)));
  document.querySelectorAll("[data-brake-view]").forEach(button => button.addEventListener("click", () => switchBrakeView(button.dataset.brakeView)));
  document.getElementById("inspectionForm").addEventListener("submit", saveInspection);
  document.getElementById("briefingRead").addEventListener("change", event => { state.briefingRead = event.target.checked; markSaving(); updateProgress(); });
  document.getElementById("checkR7Btn").addEventListener("click", checkR7);
  document.getElementById("clearR7Btn").addEventListener("click", () => { if (!confirm("Wyczyścić wszystkie wpisane pozycje R7?")) return; state.r7Rows = actualVehicles.map(emptyR7Row); state.r7Meta = emptyR7Meta(); state.r7Checked = false; state.r7Correct = false; renderR7(); document.getElementById("r7Status").textContent = "R7 wyczyszczono."; saveState(); updateProgress(); });
  document.getElementById("fillKphBtn").addEventListener("click", fillKphFromScenario);
  document.getElementById("clearKphBtn").addEventListener("click", clearKph);
  document.querySelectorAll('[name="decision"]').forEach(input => input.addEventListener("change", event => { state.decision = event.target.value; markSaving(); updateProgress(); }));
  document.getElementById("decisionReason").addEventListener("input", event => { state.decisionReason = event.target.value; markSaving(); updateProgress(); });
  document.getElementById("finishBtn").addEventListener("click", evaluate);
  document.getElementById("randomizeConsistBtn").addEventListener("click", randomizeConsist);
  document.getElementById("resetBtn").addEventListener("click", resetScenario);
  document.querySelectorAll(".print-button").forEach(button => button.addEventListener("click", () => { document.body.classList.add(`print-${button.dataset.print}`); window.print(); }));
  window.addEventListener("afterprint", () => document.body.classList.remove("print-r7", "print-kph"));
  timer = window.setInterval(() => { state.elapsed += 1; const min = String(Math.floor(state.elapsed / 60)).padStart(2, "0"); const sec = String(state.elapsed % 60).padStart(2, "0"); document.getElementById("clock").textContent = `${min}:${sec}`; if (state.elapsed % 10 === 0) saveState(); }, 1000);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

initialize();
