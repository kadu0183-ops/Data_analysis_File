const DB_NAME = "WheelAnalyticsDB";
const DB_VERSION = 1;
const STORE = "measurements";
const IMPORT_STORE = "imports";
const METRICS = ["sH", "sD", "sD1", "sF", "qR", "D", "T", "Sl", "A", "cA", "Hl", "L", "sS", "dD", "Wt", "Wf", "Wr", "M"];
// Correlação entre a métrica exibida e as tags reais encontradas nos XMLs Loram/MiniProf.
// Mantém aliases apenas quando representam o mesmo parâmetro técnico.
const METRIC_TAG_ALIASES = {
  sH: ["sH"],
  sD: ["sD"],
  sD1: ["sD1"],
  sF: ["sF"],
  qR: ["qR"],
  D: ["D"],
  T: ["T"],
  Sl: ["Sl", "SL"],
  A: ["A"],
  cA: ["cA"],
  Hl: ["Hl", "HL", "HI", "H1", "ho", "Ho"],
  L: ["L"],
  sS: ["sS", "sM", "Fl"],
  dD: ["dD"],
  Wt: ["Wt"],
  Wf: ["Wf"],
  Wr: ["Wr"],
  M: ["M", "S1"],
};
const METRIC_INFO = {
  sH: {
    pt: "Altura do Friso / Aba",
    en: "Flange Height",
    description: "Distância vertical entre o topo do friso e o ponto da superfície de rodagem definido pelo parâmetro L2.",
    application: "Parâmetro geométrico MPRC usado para controle de flange alto e risco de escalamento.",
    unit: "mm",
    group: "mprc",
  },
  sD: {
    pt: "Espessura do Friso / Aba",
    en: "Flange Thickness",
    description: "Distância horizontal da espessura do friso medida na altura de referência L3.",
    application: "Parâmetro geométrico MPRC usado para controle de flange fino.",
    unit: "mm",
    group: "mprc",
  },
  sD1: {
    pt: "Espessura Secundária do Friso",
    en: "Secondary Flange Thickness",
    description: "Medição complementar de espessura do friso quando o método/configuração permite exibição simultânea.",
    application: "Apoia comparação de métodos ou aplicações especiais.",
    unit: "mm",
    group: "mprc",
  },
  sF: {
    pt: "Parâmetro complementar do Friso",
    en: "Flange Form Parameter",
    description: "Parâmetro geométrico complementar calculado a partir do perfil do friso.",
    application: "Usar como apoio de análise, não como critério principal de condenação sem norma cadastrada.",
    unit: "mm",
    group: "mprc",
  },
  qR: {
    pt: "Desnível / Inclinação do Friso",
    en: "Flange Slope",
    description: "Desnível ou Ângulo do flanco do friso calculado entre pontos definidos por L1, L3/L4 conforme método selecionado.",
    application: "Avalia o formato/inclinação do flange e a interação roda-trilho.",
    unit: "mm/graus",
    group: "mprc",
  },
  D: {
    pt: "Diâmetro da Roda",
    en: "Wheel Diameter",
    description: "Diâmetro calculado da roda. No MPRC, D pode ser calculado por D = 2*T + L10.",
    application: "Controle de desgaste geral, vida remanescente e planejamento de reperfilamento/substituição.",
    unit: "mm",
    group: "mprc",
  },
  T: {
    pt: "Espessura da Bandagem / Aro",
    en: "Rim Thickness",
    description: "Espessura da bandagem/aro usada no cálculo do diâmetro. No manual aparece como T/sT conforme seção de bandagem.",
    application: "Parâmetro usado para os limites Loram/FRA de Rim Thickness; não confundir com Wt.",
    unit: "mm",
    group: "mprc",
  },
  Sl: {
    pt: "Inclinação da Banda de Rodagem",
    en: "Tread Slope",
    description: "Inclinação da superfície de contato/banda de rodagem quando disponível no XML.",
    application: "Apoia análise do comportamento dinâmico e desgaste do perfil.",
    unit: "mm/graus",
    group: "mprc",
  },
  A: {
    pt: "Inclinação do Perfil",
    en: "Profile Angle",
    description: "Ângulo de inclinação do perfil em um ponto definido pela coordenada L8.",
    application: "Parâmetro angular de perfil calculado pelo MPRC.",
    unit: "graus",
    group: "mprc",
  },
  cA: {
    pt: "Ângulo / Conicidade Complementar",
    en: "Complementary Angle / Conicity",
    description: "Parâmetro angular complementar exportado pelo software de medição.",
    application: "Usar como apoio de análise quando houver referência técnica cadastrada.",
    unit: "graus",
    group: "mprc",
  },
  Hl: {
    pt: "Cavidade / Cava da Banda",
    en: "Hollow Wear",
    description: "Diferença entre máximo e mínimo dentro dos limites de busca P7/P8 na banda de rodagem.",
    application: "Indica hollow wear/desgaste irregular na superfície de rolamento.",
    unit: "mm",
    group: "mprc",
  },
  L: {
    pt: "Largura da Roda / Aro",
    en: "Rim Width",
    description: "Largura da roda calculada entre as superfícies interna e externa.",
    application: "Controle dimensional da largura do aro/roda.",
    unit: "mm",
    group: "mprc",
  },
  sS: {
    pt: "Fluxo de Metal / Parâmetro Complementar",
    en: "Metal Flow / Complementary Parameter",
    description: "Parâmetro exportado por algumas configurações como sS, sM ou Fl; interpretar conforme perfil/esquema utilizado.",
    application: "Apoio de análise do perfil; não usado como critério Loram/FRA neste sistema.",
    unit: "mm",
    group: "mprc",
  },
  dD: {
    pt: "Diferença de Diâmetros",
    en: "Diameter Difference",
    description: "Diferença entre o diâmetro no ponto D1 e o diâmetro no ponto D2.",
    application: "Controle de diferença dimensional entre pontos de medição; usado como critério auxiliar de criticidade.",
    unit: "mm",
    group: "mprc",
  },
  Wt: {
    pt: "Desgaste Vertical",
    en: "Vertical Wear",
    description: "Diferença entre a altura do friso medida e a altura do friso do perfil de referência selecionado.",
    application: "Acompanha evolução do desgaste vertical. Não é Rim Thickness; para bandagem/aro use T.",
    unit: "mm",
    group: "wear",
  },
  Wf: {
    pt: "Desgaste Horizontal",
    en: "Horizontal Wear",
    description: "Diferença entre a espessura do friso medida e a espessura do friso de referência na altura L3.",
    application: "Acompanha desgaste lateral/horizontal do friso em relação ao perfil de referência.",
    unit: "mm",
    group: "wear",
  },
  Wr: {
    pt: "Desgaste Angular",
    en: "Angular Wear",
    description: "Distância ao longo da normal à tangente em um ponto na altura L5 da superfície de rodagem entre perfil medido e referência.",
    application: "Acompanha desgaste angular do perfil em relação à referência.",
    unit: "mm",
    group: "wear",
  },
  M: {
    pt: "Inclinação 1 / S1",
    en: "Slope 1 / S1",
    description: "No XML atual este campo é alimentado por S1 quando M não existe. S1 é inclinação calculada entre pontos definidos por L6 e L6+10 mm.",
    application: "Parâmetro angular/percentual de perfil; não é distância back-to-back neste conjunto de XMLs.",
    unit: "%",
    group: "mprc",
  },
};

// Cadastro centralizado dos limites técnicos usados nas linhas e legendas dos gráficos.
const TECHNICAL_LIMITS = {
  D: {
    note: "Limite normativo não cadastrado para esta métrica. D deve ser avaliado por diâmetro nominal e desgaste acumulado.",
  },
  T: {
    legend: ["40 in+: Normal > 26,99 mm", "Loram: ≤ 26,99 mm", "FRA: ≤ 25,40 mm", "36-38 in: Loram ≤ 23,81 / FRA ≤ 17,46", "30-33 in: Loram ≤ 20,64 / FRA ≤ 19,05"],
    lines: [
      { value: 26.99, level: "attention", label: "Loram 40 in+ ≤ 26,99 mm" },
      { value: 25.4, level: "critical", label: "FRA 40 in+ ≤ 25,40 mm" },
    ],
  },
  sH: {
    legend: ["Normal: < 36,51 mm", "Loram: ≥ 36,51 mm (1 7/16 in)", "FRA: ≥ 38,10 mm (1 1/2 in)"] ,
    lines: [
      { value: 36.51, level: "attention", label: "Loram ≥ 36,51 mm" },
      { value: 38.1, level: "critical", label: "FRA ≥ 38,10 mm" },
    ],
  },
  sD: {
    legend: ["Normal: > 25,00 mm", "Loram: ≤ 25,00 mm (63/64 in)", "FRA: ≤ 23,81 mm (15/16 in)"] ,
    lines: [
      { value: 25.00, level: "attention", label: "Loram ≤ 25,00 mm" },
      { value: 23.81, level: "critical", label: "FRA ≤ 23,81 mm" },
    ],
  },
  sF: {
    legend: ["Normal: 1,5 a 3,0 mm", "Atenção: 1,0 a 1,5 mm", "Crítico: < 1,0 mm"],
    lines: [
      { value: 1, level: "critical", label: "Crítico < 1,0 mm" },
      { value: 1.5, level: "attention", label: "Atenção 1,0 a 1,5 mm" },
      { value: 3, level: "normal", label: "Normal até 3,0 mm" },
    ],
  },
  Hl: {
    legend: ["Normal: < 3,00 mm", "Atenção: 3,00 a 3,99 mm", "Crítico/FRA: ≥ 4,00 mm"],
    lines: [
      { value: 3, level: "attention", label: "Atenção ≥ 3,00 mm" },
      { value: 4, level: "critical", label: "FRA ≥ 4,00 mm" },
    ],
  },
  Wt: {
    note: "Wt no XML RIFTEK/Loram é desgaste vertical relativo ao perfil de referência. Para condenação de bandagem/aro use T.",
  },
  Wf: {
    note: "Limite normativo não cadastrado para esta métrica. Wf depende da diferença entre lados e tendência estável.",
    legend: ["Normal: tendência estável", "Atenção: diferença entre lados > 2 mm", "Crítico: diferença entre lados > 4 mm"],
  },
  dD: {
    legend: ["Normal: ≤ 1,0 mm", "Atenção: 1,0 a 2,0 mm", "Crítico: > 2,0 mm"],
    lines: [
      { value: 1, level: "normal", label: "Normal ≤ 1,0 mm" },
      { value: 2, level: "critical", label: "Crítico > 2,0 mm" },
    ],
  },
  A: {
    legend: ["Normal: 45° a 70°", "Atenção: 40° a 45°", "Crítico: < 40°"],
    lines: [
      { value: 40, level: "critical", label: "Crítico < 40°" },
      { value: 45, level: "attention", label: "Atenção 40° a 45°" },
      { value: 70, level: "normal", label: "Normal até 70°" },
    ],
  },
  S1: {
    legend: ["Nominal: 1525 mm", "Normal: 1524 a 1526 mm", "Atenção: 1523 a 1524 mm ou 1526 a 1527 mm", "Crítico: < 1523 mm ou > 1527 mm"],
    lines: [
      { value: 1523, level: "critical", label: "Crítico < 1523 mm" },
      { value: 1524, level: "normal", label: "Normal min. 1524 mm" },
      { value: 1525, level: "nominal", label: "Nominal 1525 mm" },
      { value: 1526, level: "attention", label: "Atenção > 1526 mm" },
      { value: 1527, level: "critical", label: "Crítico > 1527 mm" },
    ],
  },
  M: {
    legend: ["Nominal: 1525 mm", "Normal: 1524 a 1526 mm", "Atenção: 1523 a 1524 mm ou 1526 a 1527 mm", "Crítico: < 1523 mm ou > 1527 mm"],
    lines: [
      { value: 1523, level: "critical", label: "Crítico < 1523 mm" },
      { value: 1524, level: "normal", label: "Normal min. 1524 mm" },
      { value: 1525, level: "nominal", label: "Nominal 1525 mm" },
      { value: 1526, level: "attention", label: "Atenção > 1526 mm" },
      { value: 1527, level: "critical", label: "Crítico > 1527 mm" },
    ],
  },
};

const state = {
  db: null,
  rows: [],
  filtered: [],
  selectedMetric: "D",
  selectedMetrics: ["D"],
  selectedId: "",
  profileSortMode: "date",
  selectedYears: new Set(),
  selectedWearRateIds: new Set(),
  selectedProfileIds: [],
  measurementsSort: { field: "", direction: "" },
  wearRateTableSort: { field: "", direction: "" },
  wearRateAverageSort: { field: "number", direction: "asc" },
  chartPoints: {
    timeline: [],
    profile: [],
    wearRate: [],
  },
};

const CHART_TEXT_COLOR = "#25313d";
const CHART_LINE_COLORS = ["#0f766e", "#2563eb", "#b45309", "#be123c", "#7c3aed", "#15803d", "#0891b2", "#a16207"];

const el = {
  folderInput: document.querySelector("#folderInput"),
  fileInput: document.querySelector("#fileInput"),
  exportJsonBtn: document.querySelector("#exportJsonBtn"),
  exportCsvBtn: document.querySelector("#exportCsvBtn"),
  exportJsonlBtn: document.querySelector("#exportJsonlBtn"),
  exportPowerBiBtn: document.querySelector("#exportPowerBiBtn"),
  printReportBtn: document.querySelector("#printReportBtn"),
  dedupeBtn: document.querySelector("#dedupeBtn"),
  clearDbBtn: document.querySelector("#clearDbBtn"),
  statusBox: document.querySelector("#statusBox"),
  totalCount: document.querySelector("#totalCount"),
  filteredCount: document.querySelector("#filteredCount"),
  alertCount: document.querySelector("#alertCount"),
  periodText: document.querySelector("#periodText"),
  criticalCount: document.querySelector("#criticalCount"),
  warningCount: document.querySelector("#warningCount"),
  calculationScope: document.querySelector("#calculationScope"),
  minDiameterText: document.querySelector("#minDiameterText"),
  maxWearText: document.querySelector("#maxWearText"),
  maxHollowText: document.querySelector("#maxHollowText"),
  cardDetailBox: document.querySelector("#cardDetailBox"),
  showFleetMap: document.querySelector("#showFleetMap"),
  fleetMapMode: document.querySelector("#fleetMapMode"),
  fleetMapPanel: document.querySelector("#fleetMapPanel"),
  statusLogicLegend: document.querySelector("#statusLogicLegend"),
  latestInspectionText: document.querySelector("#latestInspectionText"),
  executiveRiskLabel: document.querySelector("#executiveRiskLabel"),
  executiveSummary: document.querySelector("#executiveSummary"),
  criticalRanking: document.querySelector("#criticalRanking"),
  fleetHeatmap: document.querySelector("#fleetHeatmap"),
  remainingLife: document.querySelector("#remainingLife"),
  aiDiagnostics: document.querySelector("#aiDiagnostics"),
  fleetMap: document.querySelector("#fleetMap"),
  excludedDateFilter: document.querySelector("#excludedDateFilter"),
  dateStartFilter: document.querySelector("#dateStartFilter"),
  dateEndFilter: document.querySelector("#dateEndFilter"),
  yearFilter: document.querySelector("#yearFilter"),
  seriesFilter: document.querySelector("#seriesFilter"),
  seriesReferenceMode: document.querySelector("#seriesReferenceMode"),
  numberFilter: document.querySelector("#numberFilter"),
  referenceFilter: document.querySelector("#referenceFilter"),
  axleFilter: document.querySelector("#axleFilter"),
  wheelFilter: document.querySelector("#wheelFilter"),
  sideFilter: document.querySelector("#sideFilter"),
  statusFilter: document.querySelector("#statusFilter"),
  fileFilter: document.querySelector("#fileFilter"),
  metricSelect: document.querySelector("#metricSelect"),
  metricMin: document.querySelector("#metricMin"),
  metricMax: document.querySelector("#metricMax"),
  diameterMin: document.querySelector("#diameterMin"),
  diameterMax: document.querySelector("#diameterMax"),
  onlyAlerts: document.querySelector("#onlyAlerts"),
  showChartValues: document.querySelector("#showChartValues"),
  showTimelineLegend: document.querySelector("#showTimelineLegend"),
  showLimitLines: document.querySelector("#showLimitLines"),
  showProfileAreaDelta: document.querySelector("#showProfileAreaDelta"),
  wearRateSortField: document.querySelector("#wearRateSortField"),
  wearRateSort: document.querySelector("#wearRateSort"),
  resetFiltersBtn: document.querySelector("#resetFiltersBtn"),
  clearSelectionBtn: document.querySelector("#clearSelectionBtn"),
  clearWearRateSelectionBtn: document.querySelector("#clearWearRateSelectionBtn"),
  appLogo: document.querySelector("#appLogo"),
  timelineCanvas: document.querySelector("#timelineCanvas"),
  timelineLegend: document.querySelector("#timelineLegend"),
  profileCanvas: document.querySelector("#profileCanvas"),
  profileAreaInfo: document.querySelector("#profileAreaInfo"),
  wearRateCanvas: document.querySelector("#wearRateCanvas"),
  wearRateBody: document.querySelector("#wearRateBody"),
  wearRateAverageBody: document.querySelector("#wearRateAverageBody"),
  limitInfo: document.querySelector("#limitInfo"),
  timelineLabel: document.querySelector("#timelineLabel"),
  wearRateLabel: document.querySelector("#wearRateLabel"),
  profileSortMode: document.querySelector("#profileSortMode"),
  profileSelect: document.querySelector("#profileSelect"),
  selectedInfo: document.querySelector("#selectedInfo"),
  chartTooltip: document.querySelector("#chartTooltip"),
  aiPrompt: document.querySelector("#aiPrompt"),
  copyPromptBtn: document.querySelector("#copyPromptBtn"),
  searchInput: document.querySelector("#searchInput"),
  measurementsDateFilter: document.querySelector("#measurementsDateFilter"),
  measurementsBody: document.querySelector("#measurementsBody"),
  measurementsHead: document.querySelector("#measurementsHead"),
  measurementsTableWrap: document.querySelector(".measurements-panel .table-wrap"),
  metricLegend: document.querySelector("#metricLegend"),
  technicalLegendSection: document.querySelector("#technicalLegendSection"),
  duplicateCount: document.querySelector("#duplicateCount"),
};

init();

async function init() {
  state.db = await openDatabase();
  state.rows = await loadAllRows();
  hydrateMetricOptions();
  renderMetricLegend();
  bindEvents();
  loadLogo();
  refreshFilters();
  applyFilters();
  syncMeasurementsTableHeight();
  setStatus(`${state.rows.length} medições carregadas da base local.`);
}

function hydrateMetricOptions() {
  Array.from(el.metricSelect.options).forEach((option) => {
    const info = METRIC_INFO[option.value];
    if (info) {
      option.textContent = `${option.value} - ${info.pt}`;
      option.title = `${info.en} | ${info.description} | Finalidade: ${info.application}`;
    }
  });
}

function renderMetricLegend() {
  if (!el.metricLegend) return;
  const metricRows = (metrics) => metrics.map((metric) => {
    const info = METRIC_INFO[metric];
    if (!info) return "";
    return `
      <article>
        <strong>${escapeHtml(metric)}</strong>
        <div>
          <em>${escapeHtml(info.pt)} (${escapeHtml(info.en)})</em>
          <span>${escapeHtml(info.description || "-")}</span>
          <b>${escapeHtml(info.application || "-")}</b>
        </div>
      </article>
    `;
  }).join("");

  const mprcMetrics = METRICS.filter((metric) => METRIC_INFO[metric]?.group !== "wear");
  const wearMetrics = METRICS.filter((metric) => METRIC_INFO[metric]?.group === "wear");

  el.metricLegend.innerHTML = `
    <div class="legend-subtitle">Parâmetros geométricos MPRC / XML</div>
    <div class="legend-head">
      <span>Parâmetro</span>
      <span>Informações técnicas</span>
    </div>
    ${metricRows(mprcMetrics)}
    <div class="legend-subtitle">Parâmetros de desgaste MPRC por comparação com referência</div>
    <div class="legend-head">
      <span>Parâmetro</span>
      <span>Informações técnicas</span>
    </div>
    ${metricRows(wearMetrics)}
    <div class="legend-subtitle">Critérios Loram/FRA usados pelo Wheel Analytics</div>
    <article>
      <strong>T</strong>
      <div><em>Rim Thickness / Espessura da bandagem</em><span>40 in+: Loram = 26,99 mm e FRA = 25,40 mm; 36-38 in: Loram ≤ 23,81 mm e FRA ≤ 17,46 mm; 30-33 in: Loram ≤ 20,64 mm e FRA ≤ 19,05 mm.</span><b>Usado para criticidade de bandagem/aro.</b></div>
    </article>
    <article>
      <strong>sD</strong>
      <div><em>Flange Thickness / Espessura do friso</em><span>Loram ≤ 25,00 mm (63/64 in). FRA ≤ 23,81 mm (15/16 in).</span><b>Usado para identificar flange fino.</b></div>
    </article>
    <article>
      <strong>sH</strong>
      <div><em>Flange Height / Altura do friso</em><span>Loram ≥ 36,51 mm (1 7/16 in). FRA ≥ 38,10 mm (1 1/2 in).</span><b>Usado para identificar flange alto.</b></div>
    </article>
    <article>
      <strong>Hl</strong>
      <div><em>Tread Hollow / Cava da banda</em><span>Loram/FRA: 4,00 mm. O sistema usa 3,00 mm como atenção e 4,00 mm como crítico.</span><b>Usado para hollow wear.</b></div>
    </article>
  `;
}

function loadLogo() {
  if (!el.appLogo) return;
  el.appLogo.hidden = false;
}

function bindEvents() {
  el.folderInput?.addEventListener("change", importFiles);
  el.fileInput?.addEventListener("change", importFiles);
  el.exportJsonBtn.addEventListener("click", () => download("wheel-measurements.json", JSON.stringify(state.filtered, null, 2)));
  el.exportCsvBtn.addEventListener("click", () => download("wheel-measurements.csv", toCsv(state.filtered)));
  el.exportJsonlBtn.addEventListener("click", () => download("wheel-ai-context.jsonl", toJsonl(state.filtered)));
  el.exportPowerBiBtn?.addEventListener("click", () => download("wheel-powerbi.csv", toPowerBiCsv(state.filtered)));
  el.printReportBtn?.addEventListener("click", printExecutiveReport);
  el.dedupeBtn.addEventListener("click", removeDuplicateRows);
  el.clearDbBtn.addEventListener("click", clearDatabase);
  el.copyPromptBtn.addEventListener("click", copyPrompt);
  el.resetFiltersBtn.addEventListener("click", resetFilters);
  el.clearSelectionBtn.addEventListener("click", clearSelection);
  el.clearWearRateSelectionBtn?.addEventListener("click", clearWearRateSelection);
  el.showChartValues.addEventListener("input", redrawCharts);
  el.showTimelineLegend.addEventListener("input", drawTimeline);
  el.showLimitLines.addEventListener("input", redrawCharts);
  el.showProfileAreaDelta.addEventListener("input", drawProfile);
  el.wearRateSortField?.addEventListener("input", handleWearRateSortControlChange);
  el.wearRateSort?.addEventListener("input", handleWearRateSortControlChange);
  bindWearRateHeaderSort();
  el.showFleetMap?.addEventListener("input", updateFleetMapVisibility);
  el.fleetMapMode?.addEventListener("input", () => renderFleetMap(state.filtered));
  document.querySelectorAll("[data-card-detail]").forEach((card) => {
    card.addEventListener("click", () => renderCardDetail(card.dataset.cardDetail));
  });

  [
    el.excludedDateFilter,
    el.dateStartFilter,
    el.dateEndFilter,
    el.seriesFilter,
    el.seriesReferenceMode,
    el.numberFilter,
    el.referenceFilter,
    el.axleFilter,
    el.wheelFilter,
    el.sideFilter,
    el.statusFilter,
    el.fileFilter,
    el.metricSelect,
    el.metricMin,
    el.metricMax,
    el.diameterMin,
    el.diameterMax,
    el.onlyAlerts,
    el.searchInput,
  ].filter(Boolean).forEach((node) => node.addEventListener("input", applyFilters));

  el.measurementsDateFilter?.addEventListener("input", renderTable);

  el.profileSortMode?.addEventListener("input", handleProfileSortModeChange);
  el.profileSelect.addEventListener("input", handleProfileSelectionChange);
  el.timelineCanvas.addEventListener("mousemove", (event) => handleChartHover(event, "timeline"));
  el.profileCanvas.addEventListener("mousemove", (event) => handleChartHover(event, "profile"));
  el.wearRateCanvas?.addEventListener("mousemove", (event) => handleChartHover(event, "wearRate"));
  el.timelineCanvas.addEventListener("click", handleTimelineClick);
  el.wearRateCanvas?.addEventListener("click", handleWearRateClick);
  el.timelineCanvas.addEventListener("mouseleave", hideChartTooltip);
  el.profileCanvas.addEventListener("mouseleave", hideChartTooltip);
  el.wearRateCanvas?.addEventListener("mouseleave", hideChartTooltip);
  window.addEventListener("resize", syncMeasurementsTableHeight);
}

function syncMeasurementsTableHeight() {
  if (!el.measurementsTableWrap || !el.technicalLegendSection) return;
  const legendHeight = Math.round(el.technicalLegendSection.getBoundingClientRect().height);
  if (legendHeight > 0) {
    el.measurementsTableWrap.style.setProperty("--measurements-table-height", `${legendHeight}px`);
  }
}

function redrawCharts() {
  drawTimeline();
  drawProfile();
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
        store.createIndex("series", "series", { unique: false });
        store.createIndex("reference", "reference", { unique: false });
      }
      if (!db.objectStoreNames.contains(IMPORT_STORE)) {
        db.createObjectStore(IMPORT_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getStore(name, mode = "readonly") {
  return state.db.transaction(name, mode).objectStore(name);
}

function loadAllRows() {
  return new Promise((resolve, reject) => {
    const req = getStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.map(normalizeRowMetrics).sort(sortByDateTime));
    req.onerror = () => reject(req.error);
  });
}

function normalizeRowMetrics(row) {
  row.metrics = row.metrics || {};
  row.metricSources = row.metricSources || {};
  METRICS.forEach((metric) => {
    if (!row.metricSources[metric]) {
      row.metricSources[metric] = row.metrics[metric] === null || row.metrics[metric] === undefined ? "missing" : "xml";
    }
  });
  applyCalculatedHollowWear(row);
  row.status = row.status || "ok"; // status tecnico sera recalculado somente apos aplicar filtros
  row.duplicateKey = row.duplicateKey || buildDuplicateKey(row);
  return row;
}

async function importFiles(event) {
  const selectedFiles = Array.from(event.target.files || []);
  const files = selectedFiles.filter((file) => file.name && file.name.toLowerCase().endsWith(".xml"));

  if (!files.length) {
    setStatus("Nenhum arquivo XML encontrado na seleção. Use 'Importar arquivos XML' ou 'Importar pasta'.");
    if (event?.target) event.target.value = "";
    return;
  }

  setStatus(`Importando ${files.length} arquivo(s) XML...`);
  const allRows = [];
  const errors = [];

  for (const file of files) {
    try {
      const text = await readFileAsText(file);
      const parsed = parseWheelXml(text, file);
      if (!parsed.length) {
        errors.push(`${file.name}: nenhum registro <Wheel> encontrado ou XML inválido`);
        continue;
      }
      allRows.push(...parsed);
    } catch (error) {
      console.error("Falha ao importar XML", file.name, error);
      errors.push(`${file.name}: ${error?.message || error}`);
    }
  }

  if (!allRows.length) {
    setStatus(`Nenhuma medição importada. ${errors.slice(0, 3).join(" | ")}`);
    if (event?.target) event.target.value = "";
    return;
  }

  try {
    const uniqueRows = filterNewUniqueRows(allRows, state.rows);
    await saveRows(uniqueRows.rows.map(stripTransientFields));
    await saveImport(files, uniqueRows.rows.length);
    state.rows = await loadAllRows();
    refreshFilters();
    applyFilters();
    const errorText = errors.length ? ` ${errors.length} arquivo(s) com alerta.` : "";
    setStatus(`${uniqueRows.rows.length} medições importadas. ${uniqueRows.duplicates} duplicidades ignoradas.${errorText}`);
  } catch (error) {
    console.error("Falha ao salvar medições", error);
    setStatus(`Erro ao salvar as medições no navegador: ${error?.message || error}`);
  } finally {
    if (event?.target) event.target.value = "";
  }
}

function readFileAsText(file) {
  if (file && typeof file.text === "function") return file.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Falha na leitura do arquivo"));
    reader.readAsText(file, "UTF-8");
  });
}

function stripTransientFields(row) {
  const clean = { ...row };
  delete clean.health;
  delete clean.criticality;
  delete clean.diagnosis;
  clean.status = "ok";
  return clean;
}

function parseWheelXml(text, file) {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  const parserError = doc.querySelector("parsererror");
  if (parserError) return [];

  const wheels = Array.from(doc.getElementsByTagName("Wheel"));
  return wheels.map((wheel, index) => {
    const wp = firstChildByTag(wheel, "WParameter");
    const cp = firstChildByTag(wheel, "CalcParameter");
    const profile = firstChildByTag(wheel, "Profile");
    const key = wheel.getAttribute("Key") || `${file.name}-${index}`;
    const row = {
      id: stableId(file.webkitRelativePath || file.name, key, index),
      sourceFile: file.name,
      sourcePath: file.webkitRelativePath || file.name,
      importedAt: new Date().toISOString(),
      key,
      date: textOf(wp, "Date"),
      time: textOf(wp, "Time"),
      series: fixText(textOf(wp, "Series")) || "(sem série)",
      number: fixText(textOf(wp, "Number")),
      section: fixText(textOf(wp, "Section")),
      bogie: fixText(textOf(wp, "Bogie")),
      axle: textOf(wp, "Axle"),
      wheelpair: textOf(wp, "Wheelpair"),
      wheelno: textOf(wp, "Wheelno"),
      side: textOf(wp, "Side"),
      mileage: toNumber(textOf(wp, "Mileage")),
      reference: fixText(textOf(wp, "Reference")) || "(sem referência)",
      measureScheme: fixText(textOf(wp, "MeasureScheme")),
      measureType: fixText(textOf(wp, "MeasureType")),
      serialIkp: fixText(textOf(wp, "SerialIkp")),
      metrics: {},
      metricSources: {},
      duplicateKey: "",
      profile: {
        xBeg: toNumber(textOf(profile, "XBeg")),
        xStep: toNumber(textOf(profile, "XStep")),
        y: parseProfile(textOf(profile, "YStr")),
      },
    };

    METRICS.forEach((metric) => {
      row.metrics[metric] = readMetricNumber(cp, metric);
      row.metricSources[metric] = row.metrics[metric] === null ? "missing" : "xml";
    });
    applyCalculatedHollowWear(row);
    row.status = "ok"; // nao calcula criticidade durante importacao
    row.duplicateKey = buildDuplicateKey(row);
    row.search = [
      row.sourceFile,
      row.key,
      row.series,
      row.number,
      row.reference,
      row.axle,
      row.wheelno,
      row.side,
    ].join(" ").toLowerCase();
    return row;
  });
}

function firstChildByTag(parent, tagName) {
  if (!parent) return null;
  const direct = Array.from(parent.children || []).find((node) => node.tagName === tagName);
  if (direct) return direct;
  const matches = parent.getElementsByTagName ? parent.getElementsByTagName(tagName) : [];
  return matches && matches.length ? matches[0] : null;
}

function textOf(parent, tagName) {
  const node = firstChildByTag(parent, tagName);
  return node ? String(node.textContent || "").trim() : "";
}

function textsOf(parent, tagName) {
  if (!parent || !parent.getElementsByTagName) return [];
  return Array.from(parent.getElementsByTagName(tagName)).map((node) => String(node.textContent || "").trim());
}

function readMetricNumber(parent, metric) {
  const tags = METRIC_TAG_ALIASES[metric] || [metric];
  for (const tagName of tags) {
    const values = textsOf(parent, tagName);
    for (const value of values) {
      const number = toNumber(value);
      if (number !== null) return number;
    }
  }
  return null;
}

function fixText(value) {
  return (value || "")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00b5), "õ")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00a3), "ã")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00ba), "ú")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00a1), "á")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00a9), "é")
    .replaceAll(String.fromCharCode(0x00c3, 0x0192, 0x00c2, 0x00aa), "ê")
    .trim();
}

function toNumber(value) {
  if (!value || value === "NaN") return null;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function parseProfile(value) {
  if (!value) return [];
  return value.split(";").map(toNumber).filter((number) => number !== null);
}

function applyCalculatedHollowWear(row) {
  const current = row.metrics?.Hl;
  if (current !== null && current !== undefined && Number(current) > 0) return;
  const calculated = calculateReferenceHollowWear(row.profile);
  if (!calculated) return;
  row.metrics.Hl = calculated.value;
  row.metricSources.Hl = "calculated";
  row.calculatedMetrics = {
    ...(row.calculatedMetrics || {}),
    Hl: calculated,
  };
}

function calculateReferenceHollowWear(profile) {
  const y = profile?.y || [];
  if (y.length < 30) return null;

  const valid = y.map((value, index) => ({ value: toFiniteNumber(value), index }))
    .filter((point) => Number.isFinite(point.value));
  if (valid.length < 30) return null;

  const startIndex = Math.floor(valid.length * 0.35);
  const endIndex = Math.ceil(valid.length * 0.65);
  const segment = valid.slice(startIndex, endIndex);
  if (segment.length < 10) return null;

  const first = segment[0];
  const last = segment[segment.length - 1];
  const span = last.index - first.index;
  if (span <= 0) return null;

  let maxDepth = 0;
  let maxPoint = first;
  segment.forEach((point) => {
    const ratio = (point.index - first.index) / span;
    const reference = first.value + (last.value - first.value) * ratio;
    const depth = reference - point.value;
    if (depth > maxDepth) {
      maxDepth = depth;
      maxPoint = point;
    }
  });

  const scale = profileCoordinateUnit({ profile }, { profile }) === "um" ? 1000 : 1;
  const value = maxDepth / scale;
  if (!Number.isFinite(value) || value <= 0) return null;

  return {
    value,
    method: "reference_chord",
    source: "Perfil YStr",
    startIndex: first.index,
    endIndex: last.index,
    pointIndex: maxPoint.index,
  };
}


// Limites Loram/FRA conforme Wheel Inspection Conversion Chart enviado pelo usuário.
// Valores convertidos de polegadas para milímetros.
const INCH_TO_MM = 25.4;
const LORAM_FRA_LIMITS = {
  flangeHeight: { loram: 36.5125, fra: 38.1 },          // 1 7/16 in.; 1 1/2 in.
  flangeThickness: { loram: 25.003125, fra: 23.8125 }, // 63/64 in.; 15/16 in.
  treadHollow: { loram: 4, fra: 4 },
  rimThickness: {
    large40plus: { loram: 26.9875, fra: 25.4, label: '40 in. ou maior' },        // 17/16; 16/16
    medium36to38: { loram: 23.8125, fra: 17.4625, label: '36 a 38 in.' },       // 15/16; 11/16
    small30to33: { loram: 20.6375, fra: 19.05, label: '30 a 33 in.' },          // 13/16; 12/16
  },
  diameter: { min: 1194, attention: 1210 },
  diameterDifference: { loram: 1, fra: 2 },
};

// Health baseado nos itens de condenação da tabela: Bandagem/Aro (T), sD, sH e Hollow.
const HEALTH_WEIGHTS = {
  T: 35,
  sD: 25,
  sH: 20,
  Hl: 10,
  dD: 10,
};

const CRITICAL_METRICS = ["T", "sD", "sH", "Hl", "dD"];
const HARD_CONDEMNATION_METRICS = ["T", "sD", "sH", "Hl"];
const NOMINAL_LIMITS = {
  minDiameter: LORAM_FRA_LIMITS.diameter.min,
  attentionDiameter: LORAM_FRA_LIMITS.diameter.attention,
};

function classifyRow(row, contextRows = null) {
  return buildHealthAnalysis(row, contextRows || [row]).status;
}

function buildHealthAnalysis(row, contextRows = state.filtered?.length ? state.filtered : state.rows) {
  const metrics = row.metrics || {};
  const severities = {
    T: metricSeverity("T", metrics.T, row),
    sD: metricSeverity("sD", metrics.sD, row),
    sH: metricSeverity("sH", metrics.sH, row),
    Hl: metricSeverity("Hl", metrics.Hl, row),
    dD: metricSeverity("dD", metrics.dD, row),
  };
  const trend = trendInfoForRow(row, contextRows);
  const penalties = { ok: 0, warn: 0.5, bad: 1, missing: 0.35 };
  const score = Math.max(0, Math.min(100, Math.round(
    100 - Object.entries(HEALTH_WEIGHTS).reduce((total, [metric, weight]) => {
      const severity = severities[metric] || "missing";
      return total + weight * (penalties[severity] ?? 0.35);
    }, 0)
  )));
  const hardBad = HARD_CONDEMNATION_METRICS.some((metric) => severities[metric] === "bad");
  let classLabel = "Excelente";
  let status = "ok";
  if (hardBad || score < 40) {
    classLabel = "Condenado";
    status = "bad";
  } else if (score < 60 || Object.values(severities).includes("bad")) {
    classLabel = "Crítico";
    status = "bad";
  } else if (score < 75 || Object.values(severities).includes("warn")) {
    classLabel = "Atenção";
    status = "warn";
  } else if (score < 90) {
    classLabel = "Normal";
    status = "ok";
  }

  const diagnosis = buildDiagnosis(row, severities, trend, score, classLabel);
  const remaining = calculateRemainingLife(row, contextRows);
  return {
    score,
    status,
    classLabel,
    severities,
    trend,
    remaining,
    diagnosis,
    reasons: topWeightedReasons(row, severities, trend),
  };
}

function enrichRowsWithScopedAnalysis(rows) {
  rows.forEach((row) => {
    row.health = buildHealthAnalysis(row, rows);
    row.status = row.health.status;
  });
  return rows;
}

function metricSeverity(metric, rawValue, row = null) {
  const value = Number(rawValue);
  if (!Number.isFinite(value)) return "missing";
  switch (metric) {
    case "T": {
      const limits = rimThicknessLimitsForRow(row);
      if (value <= limits.fra) return "bad";
      if (value <= limits.loram) return "warn";
      return "ok";
    }
    case "sH":
      // Flange Height: Loram 4-22 = 1 7/16 in.; FRA 8-22 = 1 1/2 in.
      if (value >= LORAM_FRA_LIMITS.flangeHeight.fra) return "bad";
      if (value >= LORAM_FRA_LIMITS.flangeHeight.loram) return "warn";
      return "ok";
    case "sD":
      // Flange Thickness: Loram 7-0 = 63/64 in.; FRA 8-0 = 15/16 in.
      if (value <= LORAM_FRA_LIMITS.flangeThickness.fra) return "bad";
      if (value <= LORAM_FRA_LIMITS.flangeThickness.loram) return "warn";
      return "ok";
    case "Hl":
      if (value >= LORAM_FRA_LIMITS.treadHollow.fra) return "bad";
      if (value >= 3) return "warn";
      return "ok";
    case "dD":
      if (Math.abs(value) > LORAM_FRA_LIMITS.diameterDifference.fra) return "bad";
      if (Math.abs(value) > LORAM_FRA_LIMITS.diameterDifference.loram) return "warn";
      return "ok";
    case "D":
      // Diâmetro é usado para vida remanescente e cartões; não vem da tabela Loram/FRA enviada.
      if (value < NOMINAL_LIMITS.minDiameter) return "bad";
      if (value < NOMINAL_LIMITS.attentionDiameter) return "warn";
      return "ok";
    case "Wt":
      // Wt nos XML RIFTEK é desgaste vertical relativo ao perfil de referência, não espessura de bandagem.
      if (Math.abs(value) > 8) return "warn";
      return "ok";
    case "sF":
      if (value < 1) return "bad";
      if (value < 1.5 || value > 3) return "warn";
      return "ok";
    case "A":
      if (value < 40) return "bad";
      if (value < 45 || value > 70) return "warn";
      return "ok";
    default:
      return "ok";
  }
}

function rimThicknessLimitsForRow(row) {
  const dMm = Number(row?.metrics?.D);
  const diameterIn = Number.isFinite(dMm) ? dMm / INCH_TO_MM : null;
  if (diameterIn !== null && diameterIn < 34) return LORAM_FRA_LIMITS.rimThickness.small30to33;
  if (diameterIn !== null && diameterIn < 40) return LORAM_FRA_LIMITS.rimThickness.medium36to38;
  return LORAM_FRA_LIMITS.rimThickness.large40plus;
}

function trendInfoForRow(row, contextRows) {
  const metric = state.selectedMetric || "D";
  return trendInfoForMetric(row, contextRows, metric);
}

function trendInfoForMetric(row, contextRows, metric = "D") {
  const unit = metricUnit(metric) || "mm";
  const peers = (contextRows || []).filter((item) =>
    wheelIdentityKey(item) === wheelIdentityKey(row) &&
    Number.isFinite(Number(item.metrics?.[metric])) &&
    item.date
  );
  if (peers.length < 2) return { rate: null, monthlyRate: null, label: `Sem histórico para ${metric}`, severity: "missing", metric };
  const ordered = peers.slice().sort(sortByDateTime);
  const index = ordered.findIndex((item) => item.id === row.id);
  if (index <= 0) return { rate: null, monthlyRate: null, label: "Sem medição anterior", severity: "missing", metric };
  const prev = ordered[index - 1];
  const days = daysBetween(prev.date, row.date);
  if (!days || days <= 0) return { rate: null, monthlyRate: null, label: "Período inválido", severity: "missing", metric };
  const previousValue = Number(prev.metrics?.[metric]);
  const currentValue = Number(row.metrics?.[metric]);
  const direction = trendRiskDirection(metric);

  // Para métricas com limite absoluto, como dD, a tendência precisa considerar
  // a aproximação ao limite pelo módulo do valor. Ex.: dD -1,9 para -2,2
  // representa piora (+0,3 em |dD|), e não melhora.
  const previousCalcValue = direction === "absolute" ? Math.abs(previousValue) : previousValue;
  const currentCalcValue = direction === "absolute" ? Math.abs(currentValue) : currentValue;
  const rate = (currentCalcValue - previousCalcValue) / days;
  const monthlyRate = rate * 30.4375;
  const riskRate = direction === "decrease" ? -monthlyRate : direction === "increase" ? monthlyRate : monthlyRate;
  const severity = riskRate > trendBadLimit(metric) ? "bad" : riskRate > trendWarnLimit(metric) ? "warn" : "ok";
  const label = trendLabel(metric, monthlyRate, unit, severity);
  return { rate, monthlyRate, label, severity, previousId: prev.id, previousDate: prev.date, previousValue, currentValue, previousCalcValue, currentCalcValue, metric };
}

function trendRiskDirection(metric) {
  if (["D", "T", "sD"].includes(metric)) return "decrease";
  if (["sH", "Hl", "Wt"].includes(metric)) return "increase";
  if (["dD"].includes(metric)) return "absolute";
  return "absolute";
}

function trendWarnLimit(metric) {
  return { D: 0.6, T: 0.6, sD: 0.3, sH: 0.3, Hl: 0.15, Wt: 0.4, dD: 0.25 }[metric] ?? 0.5;
}

function trendBadLimit(metric) {
  return { D: 1.5, T: 1.5, sD: 0.8, sH: 0.8, Hl: 0.4, Wt: 1.0, dD: 0.6 }[metric] ?? 1.2;
}

function trendLabel(metric, monthlyRate, unit, severity) {
  if (!Number.isFinite(monthlyRate)) return `Sem tendência para ${metric}`;
  const abs = fmt(Math.abs(monthlyRate));
  const signed = fmt(monthlyRate);
  const direction = trendRiskDirection(metric);
  if (Math.abs(monthlyRate) < 0.0001) return `Estável 0 ${unit}/mês`;
  if (direction === "decrease") {
    return monthlyRate < 0 ? `Perda ${abs} ${unit}/mês` : `Ganho ${abs} ${unit}/mês`;
  }
  if (direction === "increase") {
    return monthlyRate > 0 ? `Aumento ${abs} ${unit}/mês` : `Redução ${abs} ${unit}/mês`;
  }
  return monthlyRate > 0 ? `Aumento |${metric}| ${abs} ${unit}/mês` : `Redução |${metric}| ${abs} ${unit}/mês`;
}

function trendSeverity(row, contextRows) {
  return trendInfoForRow(row, contextRows).severity;
}

function daysBetween(dateA, dateB) {
  const a = new Date(`${dateA}T00:00:00`);
  const b = new Date(`${dateB}T00:00:00`);
  const days = (b - a) / 86400000;
  return Number.isFinite(days) ? days : null;
}

function topWeightedReasons(row, severities, trend) {
  const labels = {
    T: "Espessura da bandagem/aro",
    sD: "Espessura friso",
    sH: "Altura friso",
    Hl: "Hollow",
    dD: "Dif. diâmetro",
  };
  return Object.entries(HEALTH_WEIGHTS)
    .map(([metric, weight]) => ({ metric, weight, severity: severities[metric] || "missing" }))
    .filter((item) => item.severity !== "ok")
    .sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity) || b.weight - a.weight)
    .slice(0, 4)
    .map((item) => {
      if (item.metric === "trendD") return `${labels[item.metric]}: ${trend.label}`;
      const value = row.metrics?.[item.metric];
      return `${labels[item.metric]} ${fmt(value)} (${severityLabel(item.severity)})`;
    });
}

function buildDiagnosis(row, severities, trend, score, classLabel) {
  const notes = [];
  if (severities.T === "bad") notes.push("bandagem/aro no limite FRA");
  else if (severities.T === "warn") notes.push("bandagem/aro no limite Loram");
  if (severities.sD === "bad") notes.push("friso com espessura crítica");
  else if (severities.sD === "warn") notes.push("friso em faixa de atenção");
  if (severities.sH === "bad") notes.push("altura do friso crítica");
  else if (severities.sH === "warn") notes.push("altura do friso em atenção");
  if (severities.Hl === "bad") notes.push("hollow wear elevado");
  else if (severities.Hl === "warn") notes.push("início de cavidade na banda");
  if (severities.dD === "bad") notes.push("diferença de diâmetro crítica");
  else if (severities.dD === "warn") notes.push("diferença de diâmetro em atenção");
  if (trend.severity === "bad") notes.push("perda de diâmetro acelerada");
  else if (trend.severity === "warn") notes.push("tendência de desgaste acima do esperado");
  if (!notes.length) return `${classLabel}: perfil sem desvio relevante nos filtros atuais.`;
  return `${classLabel}: ${notes.join("; ")}.`;
}

function severityWeight(severity) {
  return { bad: 3, warn: 2, missing: 1, ok: 0 }[severity] ?? 0;
}

function severityLabel(severity) {
  return { bad: "crítico", warn: "atenção", missing: "sem dado", ok: "normal" }[severity] || severity;
}

function riskScore(row) {
  const analysis = row.health || buildHealthAnalysis(row);
  return riskScoreFromAnalysis(analysis);
}

function riskScoreFromAnalysis(analysis) {
  if (!analysis) return 0;
  return 100 - Number(analysis.score || 0) + (analysis.classLabel === "Condenado" ? 50 : analysis.status === "bad" ? 25 : 0);
}

function buildDuplicateKey(row) {
  const metricPart = ["sH", "sD", "D", "T", "dD", "Wt", "Wf"]
    .map((metric) => normalizedMetric(row.metrics?.[metric]))
    .join("|");
  return [
    normalizedText(row.date),
    normalizedText(row.time),
    normalizedText(row.series),
    normalizedText(row.number),
    normalizedText(row.axle),
    normalizedText(row.wheelpair),
    normalizedText(row.wheelno),
    normalizedText(row.side),
    normalizedText(row.reference),
    metricPart,
  ].join("::");
}

function normalizedText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function normalizedMetric(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return Number(value).toFixed(3);
}

function filterNewUniqueRows(newRows, existingRows) {
  const seen = new Set(existingRows.map((row) => row.duplicateKey || buildDuplicateKey(row)));
  const rows = [];
  let duplicates = 0;

  newRows.forEach((row) => {
    row.duplicateKey = row.duplicateKey || buildDuplicateKey(row);
    if (seen.has(row.duplicateKey)) {
      duplicates += 1;
      return;
    }
    seen.add(row.duplicateKey);
    rows.push(row);
  });

  return { rows, duplicates };
}

function stableId(path, key, index) {
  return `${path}::${key}::${index}`;
}

function saveRows(rows) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    rows.forEach((row) => store.put(row));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

function saveImport(files, rowCount) {
  return new Promise((resolve, reject) => {
    const tx = state.db.transaction(IMPORT_STORE, "readwrite");
    tx.objectStore(IMPORT_STORE).put({
      id: new Date().toISOString(),
      files: files.map((file) => file.webkitRelativePath || file.name),
      rowCount,
    });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

async function removeDuplicateRows() {
  const duplicateGroups = getDuplicateGroups(state.rows);
  const duplicateIds = duplicateGroups.flatMap((group) => group.slice(1).map((row) => row.id));

  if (!duplicateIds.length) {
    setStatus("Nenhuma duplicidade encontrada na base local.");
    return;
  }

  const confirmed = confirm(`Remover ${duplicateIds.length} medições duplicadas da base local?`);
  if (!confirmed) return;

  await new Promise((resolve, reject) => {
    const tx = state.db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    duplicateIds.forEach((id) => store.delete(id));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });

  state.rows = await loadAllRows();
  refreshFilters();
  applyFilters();
  setStatus(`${duplicateIds.length} medições duplicadas removidas da base local.`);
}

function getDuplicateGroups(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const key = row.duplicateKey || buildDuplicateKey(row);
    const group = groups.get(key) || [];
    group.push(row);
    groups.set(key, group);
  });
  return Array.from(groups.values()).filter((group) => group.length > 1);
}

async function clearDatabase() {
  const confirmed = confirm("Limpar todas as medições salvas na base local?");
  if (!confirmed) return;
  await new Promise((resolve, reject) => {
    const tx = state.db.transaction([STORE, IMPORT_STORE], "readwrite");
    tx.objectStore(STORE).clear();
    tx.objectStore(IMPORT_STORE).clear();
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  state.rows = [];
  refreshFilters();
  applyFilters();
  setStatus("Base local limpa.");
}

function refreshFilters() {
  fillSelect(el.seriesFilter, state.rows.map((row) => row.series), "Todas");
  fillSelect(el.numberFilter, state.rows.map((row) => row.number), "Todos");
  fillSelect(el.referenceFilter, state.rows.map((row) => row.reference), "Todas");
  fillSelect(el.axleFilter, state.rows.map((row) => row.axle), "Todos");
  fillSelect(el.wheelFilter, state.rows.map((row) => row.wheelno), "Todas");
  fillSelect(el.fileFilter, state.rows.map((row) => row.sourceFile), "Todos");
  renderYearFilter();
  fillDateSelect();
  fillMeasurementsDateSelect(state.rows);
}

function fillDateSelect() {
  if (!el.excludedDateFilter) return;
  const current = getSelectedValues(el.excludedDateFilter);
  const rows = getRowsForSelectedYears();
  const dates = Array.from(new Set(rows.map((row) => row.date).filter(Boolean))).sort();
  el.excludedDateFilter.innerHTML = dates
    .map((date) => `<option value="${escapeHtml(date)}">${formatDate(date)}</option>`)
    .join("");
  setMultiSelectValues(el.excludedDateFilter, current.filter((date) => dates.includes(date)));
}

function fillMeasurementsDateSelect(rows = state.filtered) {
  if (!el.measurementsDateFilter) return;
  const current = getSelectedValues(el.measurementsDateFilter);
  const dates = Array.from(new Set((rows || []).map((row) => row.date).filter(Boolean))).sort();
  el.measurementsDateFilter.innerHTML = dates
    .map((date) => `<option value="${escapeHtml(date)}">${formatDate(date)}</option>`)
    .join("");
  setMultiSelectValues(el.measurementsDateFilter, current.filter((date) => dates.includes(date)));
}

function renderYearFilter() {
  if (!el.yearFilter) return;
  const years = getAvailableYears(state.rows);
  state.selectedYears = new Set(Array.from(state.selectedYears).filter((year) => years.includes(year)));
  const allActive = !state.selectedYears.size || state.selectedYears.size === years.length;
  el.yearFilter.innerHTML = [
    `<button type="button" data-year="all" class="${allActive ? "active" : ""}">Todos</button>`,
    ...years.map((year) => `<button type="button" data-year="${escapeHtml(year)}" class="${state.selectedYears.has(year) ? "active" : ""}">${escapeHtml(year)}</button>`),
  ].join("");

  el.yearFilter.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => toggleYearFilter(button.dataset.year, years));
  });
}

// Mantém a multiseleção de anos independente dos selects nativos.
function getAvailableYears(rows) {
  return Array.from(new Set(rows.map((row) => yearOf(row.date)).filter(Boolean))).sort();
}

function getRowsForSelectedYears() {
  if (!state.selectedYears.size) return state.rows;
  return state.rows.filter((row) => {
    const year = yearOf(row.date);
    return year ? state.selectedYears.has(year) : false;
  });
}

function toggleYearFilter(year, years) {
  if (year === "all") {
    state.selectedYears = state.selectedYears.size === years.length ? new Set() : new Set(years);
  } else if (state.selectedYears.has(year)) {
    state.selectedYears.delete(year);
  } else {
    state.selectedYears.add(year);
  }
  renderYearFilter();
  fillDateSelect();
  applyFilters();
}

function fillSelect(select, values, allLabel) {
  if (!select) return;
  const current = getSelectedValues(select);
  const unique = Array.from(new Set(values.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), "pt-BR"));
  const allOption = select.multiple ? "" : `<option value="">${allLabel}</option>`;
  select.innerHTML = `${allOption}${unique.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
  setMultiSelectValues(select, current.filter((value) => unique.includes(value)));
}

function applyFilters() {
  state.selectedMetrics = getSelectedMetrics();
  state.selectedMetric = state.selectedMetrics[0] || "D";
  const query = el.searchInput.value.trim().toLowerCase();
  const selectedDates = new Set(getSelectedValues(el.excludedDateFilter));
  const dateStart = "";
  const dateEnd = "";
  const metricMin = parseFilterNumber(el.metricMin.value);
  const metricMax = parseFilterNumber(el.metricMax.value);
  const diameterMin = parseFilterNumber(el.diameterMin.value);
  const diameterMax = parseFilterNumber(el.diameterMax.value);
  const numberValues = getSelectedValues(el.numberFilter);
  const axleValues = getSelectedValues(el.axleFilter);
  const wheelValues = getSelectedValues(el.wheelFilter);
  const sideValues = getSelectedValues(el.sideFilter);
  const statusValues = getSelectedValues(el.statusFilter);
  const fileValues = [];
  const scopedRows = state.rows.filter((row) => {
    const diameter = row.metrics.D;
    if (!matchesSelectedDate(row, selectedDates)) return false;
    if (!matchesDateRange(row, dateStart, dateEnd)) return false;
    if (!matchesSelectedYears(row)) return false;
    if (!matchesSeriesReference(row)) return false;
    if (!matchesAny(row.number, numberValues)) return false;
    if (!matchesAny(row.axle, axleValues)) return false;
    if (!matchesAny(row.wheelno, wheelValues)) return false;
    if (!matchesAny(row.side, sideValues)) return false;
    if (!matchesAny(row.sourceFile, fileValues)) return false;
    if (!matchesMetricRange(row, metricMin, metricMax)) return false;
    if (diameterMin !== null && (diameter === null || diameter < diameterMin)) return false;
    if (diameterMax !== null && (diameter === null || diameter > diameterMax)) return false;
    if (query && !row.search.includes(query)) return false;
    return true;
  });
  enrichRowsWithScopedAnalysis(scopedRows);
  state.filtered = scopedRows.filter((row) => {
    if (!matchesAny(row.status, statusValues)) return false;
    if (el.onlyAlerts.checked && row.status === "ok") return false;
    return true;
  });

  if (state.selectedId && !state.filtered.some((row) => row.id === state.selectedId)) {
    state.selectedId = "";
  }
  pruneProfileSelection();
  pruneWearRateSelection();
  state.filtered = sortRowsByWearRate(state.filtered);
  fillMeasurementsDateSelect(state.filtered);

  renderSummary();
  renderExecutivePanels();
  renderTable();
  refreshProfileOptions();
  drawTimeline();
  drawProfile();
  renderPrompt();
}

function getSelectedMetrics() {
  const selected = getSelectedValues(el.metricSelect).filter((metric) => METRICS.includes(metric));
  return selected.length ? selected : ["D"];
}

function matchesMetricRange(row, metricMin, metricMax) {
  if (metricMin === null && metricMax === null) return true;
  return state.selectedMetrics.some((metric) => {
    const value = row.metrics?.[metric];
    if (value === null || value === undefined) return false;
    if (metricMin !== null && value < metricMin) return false;
    if (metricMax !== null && value > metricMax) return false;
    return true;
  });
}

function matchesSelectedYears(row) {
  if (!state.selectedYears.size) return true;
  const year = yearOf(row.date);
  return year ? state.selectedYears.has(year) : false;
}

function matchesSelectedDate(row, selectedDates) {
  if (!selectedDates.size) return true;
  return selectedDates.has(String(row.date || ""));
}

function matchesDateRange(row, startDate, endDate) {
  const date = String(row.date || "");
  if (!date) return !(startDate || endDate);
  if (startDate && date < startDate) return false;
  if (endDate && date > endDate) return false;
  return true;
}

function matchesSeriesReference(row) {
  const series = getSelectedValues(el.seriesFilter);
  const reference = getSelectedValues(el.referenceFilter);
  const mode = el.seriesReferenceMode.value;

  if (!series.length && !reference.length) return true;
  if (series.length && !reference.length) return matchesAny(row.series, series);
  if (!series.length && reference.length) return matchesAny(row.reference, reference);

  const seriesMatch = matchesAny(row.series, series);
  const referenceMatch = matchesAny(row.reference, reference);
  return mode === "or" ? seriesMatch || referenceMatch : seriesMatch && referenceMatch;
}

function matchesAny(value, selectedValues) {
  if (!selectedValues.length) return true;
  return selectedValues.includes(String(value ?? ""));
}

function getSelectedValues(select) {
  if (!select) return [];
  return Array.from(select.selectedOptions || [])
    .map((option) => option.value)
    .filter((value) => value !== "");
}

function setMultiSelectValues(select, values) {
  if (!select) return;
  const selected = new Set(values);
  Array.from(select.options).forEach((option) => {
    option.selected = selected.has(option.value);
  });
}

function parseFilterNumber(value) {
  if (value === "") return null;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function renderSummary() {
  const filteredRows = state.filtered.slice();
  const dates = filteredRows.map((row) => row.date).filter(Boolean).sort();
  const duplicateCount = getDuplicateGroups(state.rows).reduce((total, group) => total + group.length - 1, 0);
  const diameters = filteredRows.map((row) => row.metrics?.D).filter((value) => Number.isFinite(Number(value))).map(Number);
  const wearValues = filteredRows.map((row) => row.metrics?.Wt).filter((value) => Number.isFinite(Number(value))).map(Number);
  const hollowValues = filteredRows.map((row) => row.metrics?.Hl).filter((value) => Number.isFinite(Number(value))).map(Number);
  el.totalCount.textContent = state.rows.length.toLocaleString("pt-BR");
  el.filteredCount.textContent = filteredRows.length.toLocaleString("pt-BR");
  el.alertCount.textContent = filteredRows.filter((row) => row.status !== "ok").length.toLocaleString("pt-BR");
  if (el.criticalCount) el.criticalCount.textContent = filteredRows.filter((row) => row.status === "bad").length.toLocaleString("pt-BR");
  if (el.warningCount) el.warningCount.textContent = filteredRows.filter((row) => row.status === "warn").length.toLocaleString("pt-BR");
  if (el.minDiameterText) el.minDiameterText.textContent = diameters.length ? `${fmt(Math.min(...diameters))} mm` : "-";
  if (el.maxWearText) el.maxWearText.textContent = wearValues.length ? `${fmt(Math.max(...wearValues))} mm` : "-";
  if (el.maxHollowText) el.maxHollowText.textContent = hollowValues.length ? `${fmt(Math.max(...hollowValues))} mm` : "-";
  if (el.latestInspectionText) el.latestInspectionText.textContent = dates.length ? formatDate(dates[dates.length - 1]) : "-";
  el.periodText.textContent = dates.length ? `${formatDate(dates[0])} - ${formatDate(dates[dates.length - 1])}` : "-";
  el.duplicateCount.textContent = duplicateCount.toLocaleString("pt-BR");
}

function renderCardDetail(type) {
  if (!el.cardDetailBox) return;
  const rows = state.filtered || [];

  if (type === "critical") {
    const criticalRows = rows
      .filter((row) => row.status === "bad" || row.health?.classLabel === "Condenado" || row.health?.classLabel === "Crítico")
      .sort((a, b) => riskScore(b) - riskScore(a) || sortByDateTime(b, a));
    el.cardDetailBox.hidden = false;
    if (!criticalRows.length) {
      el.cardDetailBox.innerHTML = `<strong>Crítico/Condenado</strong><span>Nenhum registro crítico ou condenado dentro dos filtros atuais.</span>`;
      return;
    }

    const topRows = criticalRows.slice(0, 12);
    const topIds = topRows.slice(0, 6).map((row) => row.id);
    const first = topRows[0];
    const firstAnalysis = first.health || buildHealthAnalysis(first, rows);
    const firstReasons = topRiskReasons(first).slice(0, 3).join("; ") || firstAnalysis.diagnosis || "-";

    state.selectedId = first.id;
    if (!state.selectedProfileIds.includes(first.id)) state.selectedProfileIds = [first.id];
    setProfileSelectValues(state.selectedProfileIds);

    el.cardDetailBox.innerHTML = `
      <strong>Crítico/Condenado: ${criticalRows.length.toLocaleString("pt-BR")} registro(s)</strong>
      <span>Pior registro: ${escapeHtml(rowIdentity(first))} | ${formatDate(first.date)} ${escapeHtml(first.time || "")}</span>
      <span>Status: ${escapeHtml(firstAnalysis.classLabel)} | Health ${firstAnalysis.score}% | Risco ${riskScore(first)} | ${escapeHtml(firstReasons)}</span>
      <div class="card-detail-actions">
        <button type="button" data-critical-action="top">Adicionar top 6 ao gráfico</button>
        <button type="button" data-critical-action="csv">Exportar críticos CSV</button>
        <button type="button" data-critical-action="clear">Limpar seleção</button>
      </div>
      <div class="card-detail-list">
        ${topRows.map((row, index) => {
          const analysis = row.health || buildHealthAnalysis(row, rows);
          const reasons = topRiskReasons(row).slice(0, 2).join("; ") || analysis.diagnosis || "-";
          return `<button type="button" data-card-row-id="${escapeHtml(row.id)}">
            <b>${index + 1}. ${escapeHtml(rowIdentity(row))}</b>
            <span>${formatDate(row.date)} ${escapeHtml(row.time || "")} | ${escapeHtml(analysis.classLabel)} | Health ${analysis.score}% | Risco ${riskScore(row)}</span>
            <small>${escapeHtml(reasons)}</small>
          </button>`;
        }).join("")}
      </div>
    `;
    el.cardDetailBox.querySelector('[data-critical-action="top"]')?.addEventListener("click", () => {
      state.selectedProfileIds = topIds;
      state.selectedId = topIds[0] || "";
      setProfileSelectValues(state.selectedProfileIds);
      renderTable();
      drawTimeline();
      drawProfile();
    });
    el.cardDetailBox.querySelector('[data-critical-action="csv"]')?.addEventListener("click", () => {
      download("wheel-critical-condemned.csv", toCsv(criticalRows));
    });
    el.cardDetailBox.querySelector('[data-critical-action="clear"]')?.addEventListener("click", () => {
      state.selectedProfileIds = [];
      state.selectedId = "";
      setProfileSelectValues(state.selectedProfileIds);
      renderTable();
      drawTimeline();
      drawProfile();
    });
    el.cardDetailBox.querySelectorAll("[data-card-row-id]").forEach((node) => {
      node.addEventListener("click", () => toggleProfileSelection(node.dataset.cardRowId));
    });
    renderTable();
    drawTimeline();
    drawProfile();
    return;
  }

  const pick = type === "minD" ? minMetricRow(rows, "D")
    : type === "maxWear" ? maxMetricRow(rows, "Wt")
    : type === "maxHollow" ? maxMetricRow(rows, "Hl")
    : null;
  if (!pick) {
    el.cardDetailBox.hidden = false;
    el.cardDetailBox.innerHTML = `<strong>Sem dados</strong><span>Nenhum registro filtrado possui valor válido para este cartão.</span>`;
    return;
  }
  const titles = { minD: "Menor diâmetro", maxWear: "Maior desgaste vertical", maxHollow: "Maior Hollow Wear" };
  const metric = type === "minD" ? "D" : type === "maxWear" ? "Wt" : "Hl";
  const analysis = pick.health || buildHealthAnalysis(pick, rows);
  state.selectedId = pick.id;
  if (!state.selectedProfileIds.includes(pick.id)) state.selectedProfileIds = [pick.id];
  setProfileSelectValues(state.selectedProfileIds);
  el.cardDetailBox.hidden = false;
  el.cardDetailBox.innerHTML = `
    <strong>${escapeHtml(titles[type])}: ${fmt(pick.metrics?.[metric])} ${escapeHtml(metricUnit(metric))}</strong>
    <span>${escapeHtml(rowIdentity(pick))} | ${formatDate(pick.date)} ${escapeHtml(pick.time || "")}</span>
    <span>Status: ${escapeHtml(analysis.classLabel)} | Health ${analysis.score}% | ${escapeHtml(analysis.diagnosis || "-")}</span>
  `;
  renderTable();
  drawTimeline();
  drawProfile();
}


function renderExecutivePanels() {
  const rows = state.filtered.slice();
  const latestRows = latestRowsForFilteredScope(rows);
  renderCalculationScope(rows, latestRows);
  renderExecutiveSummary(latestRows, rows);
  renderCriticalRanking(latestRows, rows);
  renderRemainingLife(latestRows, rows);
  renderDiagnostics(latestRows, rows);
  renderFleetHeatmap(latestRows);
  renderFleetMap(latestRows);
  updateFleetMapVisibility();
  renderStatusLogicLegend();
}

function latestRowsForFilteredScope(rows) {
  if (!rows?.length) return [];
  const validDates = rows.map((row) => row.date).filter(Boolean).sort();
  if (!validDates.length) return rows;
  const latestDate = validDates.at(-1);
  return rows.filter((row) => row.date === latestDate);
}

function renderCalculationScope(rows, latestRows = latestRowsForFilteredScope(rows)) {
  if (!el.calculationScope) return;
  const parts = [];
  const dates = rows.map((row) => row.date).filter(Boolean).sort();
  const latestDates = latestRows.map((row) => row.date).filter(Boolean).sort();
  if (dates.length) parts.push(`Período filtrado: ${formatDate(dates[0])} a ${formatDate(dates[dates.length - 1])}`);
  if (latestDates.length) parts.push(`Dashboard executivo usando Última data: ${formatDate(latestDates.at(-1))}`);
  const series = getSelectedValues(el.seriesFilter);
  const refs = getSelectedValues(el.referenceFilter);
  const numbers = getSelectedValues(el.numberFilter);
  const axles = getSelectedValues(el.axleFilter);
  if (series.length) parts.push(`Série: ${series.join(", ")}`);
  if (refs.length) parts.push(`Referência: ${refs.join(", ")}`);
  if (numbers.length) parts.push(`Número/vagão: ${numbers.join(", ")}`);
  if (axles.length) parts.push(`Eixo: ${axles.join(", ")}`);
  el.calculationScope.textContent = `${rows.length.toLocaleString("pt-BR")} registros usados nos cálculos${parts.length ? " | " + parts.join(" | ") : " | sem filtros ativos"}.`;
}

function renderExecutiveSummary(rows, contextRows = rows) {
  if (!el.executiveSummary) return;
  rows = rows || [];
  const total = rows.length;
  const bad = rows.filter((row) => row.status === "bad").length;
  const warn = rows.filter((row) => row.status === "warn").length;
  const ok = rows.filter((row) => row.status === "ok").length;
  const risk = total ? Math.round(((bad * 100 + warn * 45) / total)) : 0;
  if (el.executiveRiskLabel) {
    el.executiveRiskLabel.textContent = total ? `Índice de risco ${risk}%` : "Sem dados";
    el.executiveRiskLabel.className = risk >= 60 ? "risk-bad" : risk >= 25 ? "risk-warn" : "risk-ok";
  }
  const latest = rows.slice().sort(sortByDateTime).at(-1);
  const minD = minMetricRow(rows, "D");
  const maxHl = maxMetricRow(rows, "Hl");
  el.executiveSummary.innerHTML = [
    summaryPill("OK", ok, "ok"),
    summaryPill("Atenção", warn, "warn"),
    summaryPill("Crítico/Condenado", bad, "bad"),
    summaryPill("Health médio", averageHealthScore(rows), averageHealthScore(rows) < 60 ? "bad" : averageHealthScore(rows) < 75 ? "warn" : "ok"),
    summaryPill("Base executiva", latest ? `${formatDate(latest.date)}` : "-", "neutral"),
    summaryPill("Menor diâmetro", minD ? `${fmt(minD.metrics.D)} mm` : "-", "neutral"),
    summaryPill("Maior hollow", maxHl ? `${fmt(maxHl.metrics.Hl)} mm` : "-", "neutral"),
  ].join("");
}

function averageHealthScore(rows) {
  const values = rows.map((row) => row.health?.score).filter((value) => Number.isFinite(Number(value))).map(Number);
  return values.length ? `${Math.round(values.reduce((a, b) => a + b, 0) / values.length)}%` : "-";
}

function summaryPill(label, value, level) {
  return `<article class="summary-pill ${escapeHtml(level)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`;
}

function renderCriticalRanking(rows, contextRows = rows) {
  if (!el.criticalRanking) return;
  rows = rows || [];
  const ranked = rows.slice()
    .map((row) => ({ row, analysis: buildHealthAnalysis(row, contextRows) }))
    .sort((a, b) => riskScoreFromAnalysis(b.analysis) - riskScoreFromAnalysis(a.analysis) || sortByDateTime(b.row, a.row))
    .slice(0, 10);
  el.criticalRanking.innerHTML = ranked.length ? ranked.map(({ row, analysis }, index) => {
    const reason = (analysis.reasons?.length ? analysis.reasons : [analysis.diagnosis || "Sem desvio técnico relevante"]).join("; ");
    const selected = state.selectedProfileIds.includes(row.id) ? " selected" : "";
    return `<article class="ranking-item ${escapeHtml(analysis.status)}${selected}" data-id="${escapeHtml(row.id)}" title="Clique para adicionar/remover este perfil no gráfico da roda">
      <strong>${index + 1}. ${escapeHtml(rowIdentity(row))}</strong>
      <span>${escapeHtml(reason)}</span>
      <small>Ranking Última data | Risco ${riskScoreFromAnalysis(analysis)} | Health ${analysis.score ?? "-"}% | ${formatDate(row.date)} ${escapeHtml(row.time)}</small>
    </article>`;
  }).join("") : emptyMessage("Sem medições na Última data dos filtros.");
  el.criticalRanking.querySelectorAll("[data-id]").forEach((node) => {
    node.addEventListener("click", () => toggleProfileSelection(node.dataset.id));
  });
}

function topRiskReasons(row) {
  const analysis = row.health || buildHealthAnalysis(row);
  return analysis.reasons?.length ? analysis.reasons : [analysis.diagnosis || "Sem desvio técnico relevante"];
}

function renderFleetHeatmap(rows) {
  if (!el.fleetHeatmap) return;
  const groups = groupRows(rows, fleetGroupKey);
  const cards = Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true })).map(([asset, list]) => {
    const cells = list.slice().sort(sortWheelPosition).map((row) => `<button class="heat-cell ${escapeHtml(row.status)}" title="${escapeHtml(rowIdentity(row))}" data-id="${escapeHtml(row.id)}">${escapeHtml(shortWheelPosition(row))}</button>`).join("");
    return `<article><h3>${escapeHtml(asset)}</h3><div>${cells}</div></article>`;
  });
  el.fleetHeatmap.innerHTML = cards.length ? cards.join("") : emptyMessage("Sem frota filtrada.");
  el.fleetHeatmap.querySelectorAll("[data-id]").forEach((node) => node.addEventListener("click", () => toggleProfileSelection(node.dataset.id)));
}

function renderRemainingLife(rows, contextRows = rows) {
  if (!el.remainingLife) return;
  const metric = state.selectedMetric || "D";
  const unit = metricUnit(metric) || "mm";
  const latestByWheel = latestRowsByIdentity(rows);
  const items = Array.from(latestByWheel.values()).map((row) => ({ row, prediction: remainingLifePrediction(row, contextRows, metric) }))
    .sort((a, b) => (a.prediction.days ?? Infinity) - (b.prediction.days ?? Infinity))
    .slice(0, 10);
  el.remainingLife.innerHTML = items.length ? `
    <div class="life-context">Métrica selecionada: <strong>${escapeHtml(metric)}</strong> - ${escapeHtml(metricLabel(metric))}. Ranking, diagnóstico e prazo exibem somente a Última data disponível nos filtros; a tendência usa o histórico filtrado da mesma roda.</div>
    ${renderCriticalDeadline(items[0])}
    <table class="mini-table"><thead><tr><th>Roda</th><th>${escapeHtml(metric)} atual</th><th>Taxa</th><th>Limite</th><th>Prazo</th><th>Ação</th></tr></thead><tbody>${items.map(({ row, prediction }, index) => `
    <tr class="${index === 0 ? "critical-row" : ""}" data-id="${escapeHtml(row.id)}"><td>${escapeHtml(rowIdentity(row))}</td><td>${fmt(row.metrics?.[metric])}</td><td>${Number.isFinite(Number(prediction.rate)) ? fmt(prediction.rate) : "-"} ${escapeHtml(unit)}/dia</td><td>${escapeHtml(prediction.targetLabel || "-")}</td><td>${formatDeadlineText(prediction, row)}</td><td>${escapeHtml(prediction.action)}</td></tr>`).join("")}</tbody></table>` : emptyMessage("Sem dados para prazo limite.");
  el.remainingLife.querySelectorAll("[data-id]").forEach((node) => node.addEventListener("click", () => selectMeasurement(node.dataset.id)));
}


function deadlineDateFromRow(row, days) {
  const base = toTimestamp(row);
  if (!Number.isFinite(base) || !Number.isFinite(Number(days))) return "";
  const date = new Date(base + Number(days) * 86400000);
  if (!Number.isFinite(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatDeadlineText(prediction, row) {
  if (!prediction) return "-";
  if (prediction.days === null || prediction.days === undefined || !Number.isFinite(Number(prediction.days))) {
    return escapeHtml(prediction.action || "sem previsão");
  }
  if (Number(prediction.days) <= 0) return "limite atingido";
  const prazo = prediction.deadlineDate || deadlineDateFromRow(row, prediction.days);
  const prazoLabel = prazo ? formatDate(prazo) : "data não calculada";
  const todayIso = new Date().toISOString().slice(0, 10);
  if (prazo && prazo < todayIso) return `prazo vencido <small>${escapeHtml(prazoLabel)}</small>`;
  return `${escapeHtml(prazoLabel)} <small>${Math.ceil(Number(prediction.days))} dias</small>`;
}

function renderCriticalDeadline(item) {
  if (!item) return "";
  const { row, prediction } = item;
  const prazo = formatDeadlineText(prediction, row);
  return `<div class="life-critical"><strong>Item mais crítico:</strong> ${escapeHtml(rowIdentity(row))} | Prazo: ${prazo} | Ação: ${escapeHtml(prediction?.action || "-")}</div>`;
}

function renderDiagnostics(rows, contextRows = rows) {
  if (!el.aiDiagnostics) return;
  const diagnostics = buildDiagnostics(rows, contextRows).slice(0, 12);
  el.aiDiagnostics.innerHTML = diagnostics.length ? diagnostics.map((item) => {
    const ids = (item.rowIds || []).filter(Boolean);
    const selected = ids.length && ids.every((id) => state.selectedProfileIds.includes(id)) ? " selected" : "";
    const clickable = ids.length ? " clickable" : "";
    const dataIds = ids.map(escapeHtml).join(",");
    const hint = ids.length ? `<small>${ids.length > 1 ? ids.length + " perfis vinculados" : "Clique para adicionar/remover no gráfico da roda"}</small>` : "";
    return `<article class="diagnostic ${escapeHtml(item.level)}${clickable}${selected}" data-ids="${dataIds}" title="${ids.length ? "Clique para adicionar/remover perfis no gráfico da roda" : "Diagnóstico geral"}"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.text)}</span>${hint}</article>`;
  }).join("") : emptyMessage("Sem diagnóstico com os filtros atuais.");
  el.aiDiagnostics.querySelectorAll("[data-ids]").forEach((node) => {
    const ids = String(node.dataset.ids || "").split(",").filter(Boolean);
    if (!ids.length) return;
    node.addEventListener("click", () => toggleProfileSelections(ids));
  });
}

function updateFleetMapVisibility() {
  if (!el.fleetMapPanel) return;
  const show = !el.showFleetMap || el.showFleetMap.checked;
  el.fleetMapPanel.hidden = !show;
}

function renderStatusLogicLegend() {
  if (!el.statusLogicLegend) return;
  el.statusLogicLegend.innerHTML = `
    <h3>Lógica dos critérios de status, health e criticidade</h3>
    <div class="criteria-grid">
      <article><strong>Fonte MPRC</strong><span>O MPRC calcula os parâmetros geométricos após o escaneamento do perfil. sH, sD, qR, T, D, L, Hl, Wt, Wf, Wr e dD vêm do XML ou são derivados dele.</span></article>
      <article><strong>Flange Height / sH</strong><span>Atenção Loram ≥ 36,51 mm (1 7/16 in). Condenado/FRA ≥ 38,10 mm (1 1/2 in).</span></article>
      <article><strong>Flange Thickness / sD</strong><span>Atenção Loram ≤ 25,00 mm (63/64 in). Condenado/FRA ≤ 23,81 mm (15/16 in).</span></article>
      <article><strong>Rim Thickness / T</strong><span>Usa T do XML como espessura da bandagem/aro. 40 in+: Loram = 26,99 mm; FRA = 25,40 mm. 36-38 in: Loram ≤ 23,81 mm; FRA ≤ 17,46 mm. 30-33 in: Loram ≤ 20,64 mm; FRA ≤ 19,05 mm.</span></article>
      <article><strong>Tread Hollow / Hl</strong><span>Hl é cava/hollow calculado pela diferença entre máximo e mínimo nos limites P7/P8. Atenção ≥ 3,00 mm. Condenado/FRA ≥ 4,00 mm.</span></article>
      <article><strong>dD</strong><span>Diferença entre os diâmetros D1 e D2. O sistema usa atenção acima de 1,00 mm e crítico acima de 2,00 mm como critério auxiliar.</span></article>
      <article><strong>Health Score</strong><span>T 35%, sD 25%, sH 20%, Hl 10%, dD 10%. Excelente =90, Normal =75, Atenção =60, Crítico =40, Condenado &lt;40 ou qualquer limite FRA atingido.</span></article>
      <article><strong>Wt, Wf e Wr</strong><span>São desgastes por comparação com perfil de referência: Wt vertical, Wf horizontal e Wr angular. Não usar Wt como espessura de bandagem; para isso use T.</span></article>
    </div>
  `;
}

function renderFleetMap(rows) {
  if (!el.fleetMap) return;
  const mode = el.fleetMapMode?.value === "reference" ? "reference" : "series";
  const primaryLabel = mode === "reference" ? "Referência" : "Série";
  const secondaryLabel = mode === "reference" ? "Série" : "Referência";
  const primaryKey = (row) => cleanFleetValue(mode === "reference" ? row.reference : row.series, mode === "reference" ? "(sem referência)" : "(sem série)");
  const secondaryKey = (row) => cleanFleetValue(mode === "reference" ? row.series : row.reference, mode === "reference" ? "(sem série)" : "(sem referência)");
  const groups = groupRows(rows, primaryKey);
  el.fleetMap.innerHTML = Object.entries(groups)
    .sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true }))
    .map(([primary, list]) => {
      const status = fleetStatusSummary(list);
      const secondaryGroups = groupRows(list, secondaryKey);
      const secondaryHtml = Object.entries(secondaryGroups)
        .sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true }))
        .map(([secondary, secondaryRows]) => {
          const wagons = groupRows(secondaryRows, (row) => cleanFleetValue(row.number || row.measureScheme, "(sem vagão/número)"));
          const wagonHtml = Object.entries(wagons)
            .sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true }))
            .map(([wagon, wagonRows]) => {
              const summary = fleetStatusSummary(wagonRows);
              const best = mostCriticalRows(wagonRows, 1)[0];
              const selectAttr = best ? ` data-id="${escapeHtml(best.id)}" title="Clique para visualizar esta roda no gráfico"` : "";
              return `<button type="button" class="fleet-map-row fleet-map-row-btn status-${summary.level}"${selectAttr}>
                <strong>${escapeHtml(wagon)}</strong>
                <span>${wagonRows.length} registros - ${summary.text}</span>
                <em>${summary.bad} críticos/cond.</em>
              </button>`;
            })
            .join("");
          const secondarySummary = fleetStatusSummary(secondaryRows);
          return `<details class="fleet-map-secondary" open>
            <summary>${secondaryLabel}: ${escapeHtml(secondary)} <span>${secondaryRows.length} medições - ${secondarySummary.text}</span></summary>
            <div class="fleet-map-children">${wagonHtml}</div>
          </details>`;
        })
        .join("");
      return `<details class="fleet-map-primary" open>
        <summary>${primaryLabel}: ${escapeHtml(primary)} <span>${list.length} medições - ${status.text}</span></summary>
        ${secondaryHtml}
      </details>`;
    })
    .join("") || emptyMessage("Sem dados para mapa da frota.");

  el.fleetMap.querySelectorAll("[data-id]").forEach((node) => {
    node.addEventListener("click", () => toggleProfileSelection(node.dataset.id));
  });
}

function cleanFleetValue(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function fleetStatusSummary(rows) {
  const bad = rows.filter((row) => row.status === "bad" || row.criticality === "Condenado" || row.criticality === "Crítico").length;
  const warn = rows.filter((row) => row.status === "warn" || row.criticality === "Atenção").length;
  const normal = Math.max(0, rows.length - bad - warn);
  const level = bad ? "bad" : warn ? "warn" : "ok";
  const text = `${normal} normais - ${warn} atenção - ${bad} críticos`;
  return { bad, warn, normal, level, text };
}

function mostCriticalRows(rows, limit = 6) {
  return [...rows]
    .sort((a, b) => riskScore(b) - riskScore(a) || sortByDateTime(b, a))
    .slice(0, limit);
}

function buildDiagnostics(rows, contextRows = rows) {
  const out = [];
  const analyzed = rows.map((row) => ({ row, analysis: buildHealthAnalysis(row, contextRows) }));
  const bad = analyzed.filter((item) => item.analysis.status === "bad").sort((a, b) => riskScoreFromAnalysis(b.analysis) - riskScoreFromAnalysis(a.analysis) || sortByDateTime(b.row, a.row)).map((item) => item.row);
  const warn = analyzed.filter((item) => item.analysis.status === "warn").sort((a, b) => riskScoreFromAnalysis(b.analysis) - riskScoreFromAnalysis(a.analysis) || sortByDateTime(b.row, a.row)).map((item) => item.row);
  if (bad.length) out.push({ level: "bad", title: "Rodas críticas", text: `${bad.length} medições com parâmetros fora da faixa. Clique para sobrepor as até 6 mais críticas no gráfico da roda.`, rowIds: bad.slice(0, 6).map((row) => row.id) });
  if (warn.length) out.push({ level: "warn", title: "Rodas em atenção", text: `${warn.length} medições exigem acompanhamento de tendência. Clique para comparar as até 6 principais.`, rowIds: warn.slice(0, 6).map((row) => row.id) });
  const hl = maxMetricRow(rows, "Hl");
  if (hl && Number(hl.metrics.Hl) >= 3) out.push({ level: metricSeverity("Hl", hl.metrics.Hl), title: "Hollow wear", text: `${rowIdentity(hl)} possui Hl=${fmt(hl.metrics.Hl)} mm. Verificar desgaste irregular de banda, suspensão e contato roda-trilho.`, rowIds: [hl.id] });
  const dD = rows.filter((row) => Math.abs(Number(row.metrics?.dD)) > 1).sort((a,b)=>Math.abs(b.metrics.dD)-Math.abs(a.metrics.dD))[0];
  if (dD) out.push({ level: metricSeverity("dD", dD.metrics.dD), title: "Diferença de diâmetro", text: `${rowIdentity(dD)} possui dD=${fmt(dD.metrics.dD)} mm. Avaliar par do eixo e possibilidade de esforço adicional.`, rowIds: [dD.id] });
  const thin = rows.filter((row) => Number(row.metrics?.sD) <= LORAM_FRA_LIMITS.flangeThickness.loram).sort((a,b)=>a.metrics.sD-b.metrics.sD)[0];
  if (thin) out.push({ level: metricSeverity("sD", thin.metrics.sD), title: "Friso fino", text: `${rowIdentity(thin)} possui sD=${fmt(thin.metrics.sD)} mm. Controlar desgaste lateral do friso.`, rowIds: [thin.id] });
  const high = rows.filter((row) => Number(row.metrics?.sH) >= LORAM_FRA_LIMITS.flangeHeight.loram).sort((a,b)=>b.metrics.sH-a.metrics.sH)[0];
  if (high) out.push({ level: metricSeverity("sH", high.metrics.sH), title: "Friso alto", text: `${rowIdentity(high)} possui sH=${fmt(high.metrics.sH)} mm. Avaliar evolução do perfil e contato com trilho.`, rowIds: [high.id] });
  const fastest = fastestWearTrend(contextRows, "D");
  if (fastest && fastest.rate < -0.005) out.push({ level: fastest.rate < -0.02 ? "bad" : "warn", title: "Perda acelerada de diâmetro", text: `${rowIdentity(fastest.row)} apresenta tendência de ${fmt(fastest.rate)} mm/dia em D.`, rowIds: [fastest.row.id] });
  if (!out.length && rows.length) out.push({ level: "ok", title: "Sem anomalia principal", text: "Nenhum desvio dominante foi identificado nos filtros atuais. Manter acompanhamento periódico." });
  return out;
}

function calculateRemainingLife(row, rows = state.filtered?.length ? state.filtered : state.rows) {
  const prediction = remainingLifePrediction(row, rows, state.selectedMetric || "D");
  return {
    rate: prediction.rate,
    months: prediction.months,
    action: prediction.action,
    limitDiameter: prediction.limit,
    metric: prediction.metric,
    targetLabel: prediction.targetLabel,
  };
}

function remainingLifePrediction(row, rows, metric = state.selectedMetric || "D") {
  const current = Number(row.metrics?.[metric]);
  const target = remainingTargetForMetric(row, metric);
  const trend = latestTrendForRowMetric(row, metric, rows);
  const unit = metricUnit(metric) || "mm";
  if (!Number.isFinite(current)) return { rate: null, days: null, months: null, action: `validar ${metric}`, metric, limit: target?.value ?? null, targetLabel: target?.label || "" };
  if (!target || !Number.isFinite(Number(target.value))) {
    return { rate: trend?.rate ?? null, days: null, months: null, action: `sem limite de vida para ${metric}`, metric, limit: null, targetLabel: "sem limite cadastrado" };
  }

  const direction = target.direction;
  const currentForLimit = direction === "absolute" ? Math.abs(current) : current;
  const distance = direction === "decrease" ? currentForLimit - target.value : target.value - currentForLimit;

  if (distance <= 0) {
    return { rate: trend?.rate ?? null, days: 0, months: 0, deadlineDate: row.date || "", action: "limite atingido", metric, limit: target.value, targetLabel: target.label, unit, distance: 0, rateTowardLimit: 0 };
  }
  if (!trend || !Number.isFinite(trend.rate)) {
    return { rate: null, days: null, months: null, action: "sem histórico suficiente", metric, limit: target.value, targetLabel: target.label, unit, distance };
  }

  // Taxa positiva = aproximação ao limite. Para dD a taxa já é calculada sobre |dD|.
  const rateTowardLimit = direction === "decrease" ? -trend.rate : trend.rate;
  if (rateTowardLimit <= 0) {
    return { rate: trend.rate, days: null, months: null, action: "sem tendência de aproximação", metric, limit: target.value, targetLabel: target.label, unit, distance, rateTowardLimit };
  }

  // Prazo limite = distância até o limite técnico da métrica selecionada / taxa de aproximação.
  // Base técnica: Número + Eixo + Roda + Lado, sempre após filtros ativos de data e seleção.
  const days = Math.max(distance / rateTowardLimit, 0);
  const months = days / 30.4375;
  const action = days <= 30 ? "planejar troca" : days <= 90 ? "programar intervenção" : days <= 180 ? "acompanhar mensalmente" : "monitorar";
  const deadlineDate = deadlineDateFromRow(row, days);
  return { rate: trend.rate, months, days, deadlineDate, action, metric, limit: target.value, targetLabel: target.label, unit, distance, rateTowardLimit };
}

function remainingTargetForMetric(row, metric) {
  switch (metric) {
    case "D":
      return { value: NOMINAL_LIMITS.minDiameter || 1194, direction: "decrease", label: `D mínimo ${fmt(NOMINAL_LIMITS.minDiameter || 1194)} mm` };
    case "T": {
      const limits = rimThicknessLimitsForRow(row);
      return { value: limits?.fra ?? 25.4, direction: "decrease", label: `T FRA ${fmt(limits?.fra ?? 25.4)} mm` };
    }
    case "sD":
      return { value: LORAM_FRA_LIMITS.flangeThickness.fra, direction: "decrease", label: `sD FRA ${fmt(LORAM_FRA_LIMITS.flangeThickness.fra)} mm` };
    case "sH":
      return { value: LORAM_FRA_LIMITS.flangeHeight.fra, direction: "increase", label: `sH FRA ${fmt(LORAM_FRA_LIMITS.flangeHeight.fra)} mm` };
    case "Hl":
      return { value: LORAM_FRA_LIMITS.treadHollow.fra, direction: "increase", label: `Hl FRA ${fmt(LORAM_FRA_LIMITS.treadHollow.fra)} mm` };
    case "dD":
      return { value: LORAM_FRA_LIMITS.diameterDifference.fra, direction: "absolute", label: `|dD| FRA ${fmt(LORAM_FRA_LIMITS.diameterDifference.fra)} mm` };
    case "Wt":
      return { value: 8, direction: "increase", label: "Wt referência interna 8 mm" };
    default:
      return null;
  }
}

function latestTrendForRowMetric(row, metric, rows = state.filtered) {
  const trend = trendInfoForMetric(row, rows, metric);
  if (!Number.isFinite(trend.rate)) return null;
  return trend;
}

function latestWearRateForRow(row, metric = "D", rows = state.filtered) {
  return calculateWearRatePoints(rows, metric, { preserveSort: true }).filter((point) => point.row.id === row.id).at(-1) || null;
}

function fastestWearTrend(rows, metric) {
  return calculateWearRatePoints(rows, metric, { preserveSort: true }).filter((point) => Number.isFinite(point.rate)).sort((a,b)=>a.rate-b.rate)[0] || null;
}

function latestRowsByIdentity(rows) {
  return rows.slice().sort(sortByDateTime).reduce((acc, row) => {
    acc.set(wheelIdentityKey(row), row);
    return acc;
  }, new Map());
}

function minMetricRow(rows, metric) {
  return rows.filter((row) => Number.isFinite(Number(row.metrics?.[metric]))).sort((a, b) => Number(a.metrics[metric]) - Number(b.metrics[metric]))[0] || null;
}

function maxMetricRow(rows, metric) {
  return rows.filter((row) => Number.isFinite(Number(row.metrics?.[metric]))).sort((a, b) => Number(b.metrics[metric]) - Number(a.metrics[metric]))[0] || null;
}

function groupRows(rows, getKey) {
  return rows.reduce((acc, row) => {
    const key = getKey(row) || "(sem grupo)";
    (acc[key] ||= []).push(row);
    return acc;
  }, {});
}

function fleetGroupKey(row) {
  return row.series && row.series !== "(sem série)" ? row.series : row.reference || row.measureScheme || "(sem frota)";
}

function wheelIdentityKey(row) {
  // Chave técnica da roda para tendência, vida remanescente e saúde:
  // Número + Eixo + Roda + Lado.
  // Não usa série/referência para evitar separar artificialmente o histórico da mesma roda
  // após os filtros aplicados.
  return [
    normalizedText(row?.number) || "sem-numero",
    normalizedText(row?.axle) || "sem-eixo",
    normalizedText(row?.wheelno || row?.wheelpair) || "sem-roda",
    normalizedText(row?.side) || "sem-lado",
  ].join("|");
}

function rowIdentity(row) {
  return `${fleetGroupKey(row)} | ${row.number || "sem nº"} | E${row.axle || "-"} R${row.wheelno || row.wheelpair || "-"} L${row.side || "-"}`;
}

function shortWheelPosition(row) {
  return `E${row.axle || "-"}R${row.wheelno || row.wheelpair || "-"}L${row.side || "-"}`;
}

function sortWheelPosition(a, b) {
  return String(shortWheelPosition(a)).localeCompare(String(shortWheelPosition(b)), "pt-BR", { numeric: true });
}

function emptyMessage(text) {
  return `<p class="empty-message">${escapeHtml(text)}</p>`;
}

function renderTable() {
  const rows = sortMeasurementsRows(getVisibleTableRows()).slice(0, 500);
  const metrics = state.selectedMetrics.length ? state.selectedMetrics : ["D"];
  renderMeasurementsHead(metrics);
  el.measurementsBody.innerHTML = rows.map((row) => {
    const m = row.metrics;
    const analysis = row.health || buildHealthAnalysis(row, state.filtered);
    const isProfileSelected = state.selectedProfileIds.includes(row.id);
    return `<tr data-id="${escapeHtml(row.id)}" class="${row.id === state.selectedId ? "selected" : ""}${isProfileSelected ? " profile-selected" : ""}">
      <td><span class="badge ${row.status}" title="${escapeHtml(analysis.diagnosis)}">${statusLabel(row.status)}</span></td>
      <td><strong class="health-score ${healthClass(analysis.score)}">${analysis.score}%</strong></td>
      <td><span class="badge ${row.status}">${escapeHtml(analysis.classLabel)}</span></td>
      <td>${formatRemainingLife(analysis.remaining)}</td>
      <td>${formatMonthlyRate(analysis.trend?.monthlyRate)}</td>
      <td>${escapeHtml(analysis.trend?.label || "-")}</td>
      <td title="${escapeHtml(analysis.diagnosis)}">${escapeHtml(shortDiagnosis(analysis.diagnosis))}</td>
      <td>${formatDate(row.date)}</td>
      <td>${escapeHtml(row.time)}</td>
      <td>${escapeHtml(row.series)}</td>
      <td>${escapeHtml(row.number)}</td>
      <td>${escapeHtml(row.axle)}</td>
      <td>${escapeHtml(row.wheelno)}</td>
      <td>${escapeHtml(row.side)}</td>
      <td>${escapeHtml(row.reference)}</td>
      ${metrics.map((metric) => renderMetricCell(row, metric)).join("")}
    </tr>`;
  }).join("");

  el.measurementsBody.querySelectorAll("tr").forEach((tr) => {
    tr.addEventListener("click", () => selectMeasurement(tr.dataset.id));
  });
  bindMeasurementsHeaderSort();
  updateMeasurementsSortIndicators();
}

function renderMetricCell(row, metric) {
  const value = row.metrics?.[metric];
  const title = metricSourceDescription(row, metric);
  const calculated = Boolean(title);
  return `
    <td>
      <span>${fmt(value)}</span>
      ${calculated ? `<span class="metric-source calculated" title="${escapeHtml(title)}">calc</span>` : ""}
    </td>
  `;
}

function metricSourceDescription(row, metric) {
  if (row.metricSources?.[metric] !== "calculated") return "";
  const details = row.calculatedMetrics?.[metric];
  return `Valor calculado por referência do perfil (${details?.source || "perfil"}). Método: ${details?.method || "referencia"}.`;
}

function renderMeasurementsHead(metrics) {
  if (!el.measurementsHead) return;
  el.measurementsHead.innerHTML = `
    <th data-measurements-sort="status" aria-sort="none">Status</th>
    <th data-measurements-sort="health" aria-sort="none">Health</th>
    <th data-measurements-sort="criticality" aria-sort="none">Criticidade</th>
    <th data-measurements-sort="life" aria-sort="none">Tempo limite</th>
    <th data-measurements-sort="trend" aria-sort="none">Taxa ${escapeHtml(state.selectedMetric || "D")}</th>
    <th data-measurements-sort="trendLabel" aria-sort="none">Tendência</th>
    <th data-measurements-sort="diagnosis" aria-sort="none">Diagnóstico</th>
    <th data-measurements-sort="date" aria-sort="none">Data</th>
    <th data-measurements-sort="time" aria-sort="none">Hora</th>
    <th data-measurements-sort="series" aria-sort="none">Série</th>
    <th data-measurements-sort="number" aria-sort="none">Número</th>
    <th data-measurements-sort="axle" aria-sort="none">Eixo</th>
    <th data-measurements-sort="wheelno" aria-sort="none">Roda</th>
    <th data-measurements-sort="side" aria-sort="none">Lado</th>
    <th data-measurements-sort="reference" aria-sort="none">Ref.</th>
    ${metrics.map((metric) => `<th data-measurements-sort="metric:${escapeHtml(metric)}" aria-sort="none" title="${escapeHtml(metricLabel(metric))}">${escapeHtml(metric)}</th>`).join("")}
  `;
}

function bindMeasurementsHeaderSort() {
  if (!el.measurementsHead) return;
  el.measurementsHead.querySelectorAll("[data-measurements-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.measurementsSort;
      state.measurementsSort = {
        field,
        direction: nextSortDirection(state.measurementsSort, field),
      };
      renderSummary();
      renderTable();
    });
  });
}

function updateMeasurementsSortIndicators() {
  if (!el.measurementsHead) return;
  el.measurementsHead.querySelectorAll("[data-measurements-sort]").forEach((th) => {
    const active = th.dataset.measurementsSort === state.measurementsSort.field && state.measurementsSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.measurementsSort.direction) : "none");
  });
}

function sortMeasurementsRows(rows) {
  const { field, direction } = state.measurementsSort;
  if (!field || !direction) return rows;
  const multiplier = direction === "desc" ? -1 : 1;
  return rows.slice().sort((a, b) => compareMeasurementRows(a, b, field) * multiplier || sortByDateTime(a, b));
}

function compareMeasurementRows(a, b, field) {
  if (field.startsWith("metric:")) {
    return compareNullableNumbers(a.metrics?.[field.slice(7)], b.metrics?.[field.slice(7)]);
  }

  if (field === "date") return toDateValue(a.date) - toDateValue(b.date);
  if (field === "time") return String(a.time || "").localeCompare(String(b.time || ""));
  if (field === "status") return statusSortValue(a.status) - statusSortValue(b.status);
  if (field === "health") return compareNullableNumbers(a.health?.score, b.health?.score);
  if (field === "criticality") return String(a.health?.classLabel || "").localeCompare(String(b.health?.classLabel || ""), "pt-BR");
  if (field === "life") return compareNullableNumbers(a.health?.remaining?.months, b.health?.remaining?.months);
  if (field === "trend") return compareNullableNumbers(a.health?.trend?.monthlyRate, b.health?.trend?.monthlyRate);
  if (field === "trendLabel") return String(a.health?.trend?.label || "").localeCompare(String(b.health?.trend?.label || ""), "pt-BR");
  if (field === "diagnosis") return String(a.health?.diagnosis || "").localeCompare(String(b.health?.diagnosis || ""), "pt-BR");

  return String(a[field] || "").localeCompare(String(b[field] || ""), "pt-BR", { numeric: true });
}

function compareNullableNumbers(a, b) {
  const aValue = Number(a);
  const bValue = Number(b);
  if (!Number.isFinite(aValue) && !Number.isFinite(bValue)) return 0;
  if (!Number.isFinite(aValue)) return 1;
  if (!Number.isFinite(bValue)) return -1;
  return aValue - bValue;
}

function statusSortValue(status) {
  return { bad: 0, warn: 1, ok: 2 }[status] ?? 3;
}

function healthClass(score) {
  const value = Number(score);
  if (!Number.isFinite(value)) return "warn";
  if (value < 60) return "bad";
  if (value < 75) return "warn";
  return "ok";
}

function formatRemainingLife(remaining) {
  if (!remaining) return "-";
  if (remaining.months === null || remaining.months === undefined || !Number.isFinite(Number(remaining.months))) return remaining.action || "-";
  const target = remaining.targetLabel ? ` até ${remaining.targetLabel}` : "";
  return `${fmt(remaining.months)} meses${target}`;
}

function formatMonthlyRate(rate) {
  if (!Number.isFinite(Number(rate))) return "-";
  return `${fmt(rate)} mm/mês`;
}

function shortDiagnosis(text) {
  const value = String(text || "-");
  return value.length > 80 ? `${value.slice(0, 77)}...` : value;
}

function getVisibleTableRows() {
  const selectedIds = state.selectedWearRateIds;
  const tableDates = new Set(getSelectedValues(el.measurementsDateFilter));
  const rows = selectedIds.size ? state.filtered.filter((row) => selectedIds.has(row.id)) : state.filtered.slice();
  const dateFilteredRows = tableDates.size ? rows.filter((row) => tableDates.has(row.date)) : rows;
  return sortRowsByWearRate(dateFilteredRows);
}

// A ordenacao por taxa usa o ponto de taxa calculado do ultimo periodo de cada medicao.
function sortRowsByWearRate(rows) {
  const direction = el.wearRateSort?.value || "";
  if (!direction) return rows;
  const pointByRow = getWearRatePointByRowId(state.filtered, state.selectedMetric);
  const multiplier = direction === "asc" ? 1 : -1;

  return rows.slice().sort((a, b) => {
    const aPoint = pointByRow.get(a.id);
    const bPoint = pointByRow.get(b.id);
    if (!aPoint && !bPoint) return sortByDateTime(a, b);
    if (!aPoint) return 1;
    if (!bPoint) return -1;
    return compareWearRatePoints(aPoint, bPoint, getWearRateSortField()) * multiplier || sortByDateTime(a, b);
  });
}

function getWearRatePointByRowId(rows, metric) {
  return calculateWearRatePoints(rows, metric, { preserveSort: true }).reduce((acc, point) => {
    acc.set(point.row.id, point);
    return acc;
  }, new Map());
}

function refreshProfileOptions() {
  const rows = sortProfileRows(state.filtered).slice(0, 200);
  pruneProfileSelection(rows);
  el.profileSelect.innerHTML = rows.map((row) => {
    const label = profileOptionLabel(row);
    return `<option value="${escapeHtml(row.id)}" title="${escapeHtml(profileOptionTitle(row))}">${escapeHtml(label)}</option>`;
  }).join("");
  setProfileSelectValues(state.selectedProfileIds);
}

function handleProfileSortModeChange() {
  state.profileSortMode = el.profileSortMode?.value || "date";
  refreshProfileOptions();
  drawProfile();
}

function sortProfileRows(rows) {
  const mode = el.profileSortMode?.value || state.profileSortMode || "date";
  state.profileSortMode = mode;
  const sorted = rows.slice();
  if (mode === "reference") {
    return sorted.sort((a, b) =>
      normalizedText(a.reference).localeCompare(normalizedText(b.reference), "pt-BR", { numeric: true }) ||
      normalizedText(a.number).localeCompare(normalizedText(b.number), "pt-BR", { numeric: true }) ||
      sortByDateTime(a, b)
    );
  }
  return sorted.sort(sortByDateTime);
}

function profileOptionLabel(row) {
  return [
    `${row.date || "-"} ${row.time || "-"}`,
    `número ${row.number || "-"}`,
    `ref. ${row.reference || "-"}`,
    `eixo ${row.axle || "-"}`,
    `roda ${row.wheelno || row.wheelpair || "-"}`,
    `lado ${row.side || "-"}`,
  ].join(" | ");
}

function profileOptionTitle(row) {
  return [
    `Data: ${row.date || "-"}`,
    `Hora: ${row.time || "-"}`,
    `Número: ${row.number || "-"}`,
    `Série: ${row.series || "-"}`,
    `Referência: ${row.reference || "-"}`,
    `Eixo: ${row.axle || "-"}`,
    `Roda: ${row.wheelno || row.wheelpair || "-"}`,
    `Lado: ${row.side || "-"}`,
  ].join("\n");
}

function pruneProfileSelection(rows = state.filtered) {
  const availableIds = new Set(rows.map((row) => row.id));
  state.selectedProfileIds = state.selectedProfileIds.filter((id) => availableIds.has(id));
  if (state.selectedId && !availableIds.has(state.selectedId)) {
    state.selectedId = "";
  }
}

function drawTimeline() {
  el.timelineLabel.textContent = metricLabel(state.selectedMetric);
  const points = state.filtered
    .map((row) => ({ row, value: row.metrics[state.selectedMetric], date: new Date(`${row.date}T${row.time || "00:00:00"}`).getTime() }))
    .filter((point) => point.value !== null && Number.isFinite(point.date))
    .sort((a, b) => a.date - b.date);
  const selectedIndex = state.selectedId ? points.findIndex((p) => p.row.id === state.selectedId) : -1;
  const metadata = points.map((p) => ({
    id: p.row.id,
    title: `${state.selectedMetric}: ${fmt(p.value)}`,
    lines: [
      `${formatShortDate(p.row.date)} ${p.row.time}`,
      `${p.row.series} | Número ${p.row.number || "-"} | ${p.row.reference}`,
      `Eixo ${p.row.axle || "-"} | Roda ${p.row.wheelno || "-"} | Lado ${p.row.side || "-"}`,
      metricSourceDescription(p.row, state.selectedMetric) || "",
    ].filter(Boolean),
    xLabel: formatShortDate(p.row.date),
    lineKey: chartGroupKey(p.row),
    lineLabel: chartGroupLabel(p.row),
  }));
  state.chartPoints.timeline = drawLineChart(
    el.timelineCanvas,
    points.map((p) => p.date),
    points.map((p) => p.value),
    metricLabel(state.selectedMetric),
    selectedIndex,
    metadata,
    {
      limitLines: getVisibleLimitLines(state.selectedMetric),
    }
  );
  renderTimelineLegend(state.chartPoints.timeline);
  renderLimitInfo(state.selectedMetric);
}

function drawWearRate() {
  if (!el.wearRateCanvas) return;
  const metric = state.selectedMetric;
  const points = calculateWearRatePoints(state.filtered, metric);
  el.wearRateLabel.textContent = `${metricLabel(metric)} - data crescente`;
  renderWearRateBase(points, metric);
  state.chartPoints.wearRate = drawLineChart(
    el.wearRateCanvas,
    points.map((point) => point.date),
    points.map((point) => point.rate),
    `Taxa de desgaste ${metric}`,
    -1,
    points.map((point) => ({
      id: point.row.id,
      title: `${metric}: ${fmt(point.rate)} ${metricUnit(metric)}/dia`,
      lines: [
        `${formatShortDate(point.previous.date)} ${point.previous.time} -> ${formatShortDate(point.row.date)} ${point.row.time}`,
        `${point.row.series} | Número ${point.row.number || "-"} | ${point.row.reference}`,
        `Eixo ${point.row.axle || "-"} | Roda ${point.row.wheelno || "-"} | Lado ${point.row.side || "-"}`,
        `Valor anterior: ${fmt(point.previousValue)} ${metricUnit(metric)}`,
        `Valor atual: ${fmt(point.currentValue)} ${metricUnit(metric)}`,
        `Periodo: ${fmt(point.days)} dias`,
        `Media do produto: ${fmt(point.averageRate)} ${metricUnit(metric)}/dia`,
        metricSourceDescription(point.previous, metric) ? `Anterior: ${metricSourceDescription(point.previous, metric)}` : "",
        metricSourceDescription(point.row, metric) ? `Atual: ${metricSourceDescription(point.row, metric)}` : "",
      ].filter(Boolean),
      xLabel: formatShortDate(point.row.date),
      lineKey: chartGroupKey(point.row),
      selected: state.selectedWearRateIds.has(point.row.id),
    }))
  );
}

function calculateWearRatePoints(rows, metric, options = {}) {
  const groups = new Map();
  rows.forEach((row) => {
    const value = row.metrics?.[metric];
    const timestamp = toTimestamp(row);
    if (value === null || !Number.isFinite(timestamp)) return;
    const key = componentKey(row);
    const group = groups.get(key) || [];
    group.push({ row, value, timestamp });
    groups.set(key, group);
  });

  const points = [];
  groups.forEach((group) => {
    group.sort((a, b) => a.timestamp - b.timestamp);
    for (let index = 1; index < group.length; index += 1) {
      const previous = group[index - 1];
      const current = group[index];
      const days = (current.timestamp - previous.timestamp) / 86400000;
      if (days <= 0) continue;
      if (current.value > previous.value) continue;
      const wear = previous.value - current.value;
      if (wear <= 0) continue;
      points.push({
        row: current.row,
        previous: previous.row,
        date: current.timestamp,
        previousValue: previous.value,
        currentValue: current.value,
        days,
        wear,
        rate: wear / days,
      });
    }
  });

  enrichWearRateAverages(points);
  return options.preserveSort ? sortWearRatePoints(points, "") : sortWearRatePoints(points, el.wearRateSort?.value || "");
}

function enrichWearRateAverages(points) {
  const averages = new Map(calculateWearRateProductAverages(points).map((item) => [productKey(item), item]));
  points.forEach((point) => {
    const average = averages.get(productKey(point.row));
    point.averageRate = average?.averageRate ?? null;
    point.averageCount = average?.count ?? 0;
  });
}

function renderWearRateBase(points, metric) {
  if (!el.wearRateBody) return;
  const rows = points
    .filter((point) => isNonZeroNumber(point.rate))
    .sort(sortWearRateBase)
    .slice(0, 160);
  renderWearRateAverageBase(points, metric);

  if (!rows.length) {
    el.wearRateBody.innerHTML = `<tr><td colspan="9">Sem taxas diferentes de zero para os filtros atuais.</td></tr>`;
    updateRateSortIndicators();
    return;
  }

  el.wearRateBody.innerHTML = rows.map((point) => `
    <tr data-id="${escapeHtml(point.row.id)}" class="${state.selectedWearRateIds.has(point.row.id) ? "selected" : ""}">
      <td>${escapeHtml(point.row.number || "-")}</td>
      <td>${escapeHtml(point.row.axle || "-")}</td>
      <td>${escapeHtml(point.row.wheelno || "-")}</td>
      <td>${escapeHtml(point.row.side || "-")}</td>
      <td>${formatShortDate(point.previous.date)} - ${formatShortDate(point.row.date)}<small>${fmt(point.days)} dias</small></td>
      <td>${fmt(point.previousValue)} ${metricUnit(metric)}</td>
      <td>${fmt(point.currentValue)} ${metricUnit(metric)}</td>
      <td>${fmt(point.wear)} ${metricUnit(metric)}</td>
      <td><strong>${fmt(point.rate)}</strong> ${metricUnit(metric)}/dia</td>
    </tr>
  `).join("");

  el.wearRateBody.querySelectorAll("tr[data-id]").forEach((tr) => {
    tr.addEventListener("click", () => selectMeasurement(tr.dataset.id));
  });
  updateRateSortIndicators();
}

function renderWearRateAverageBase(points, metric) {
  if (!el.wearRateAverageBody) return;
  const rows = calculateWearRateProductAverages(points)
    .sort(sortWearRateAverageBase)
    .slice(0, 160);

  if (!rows.length) {
    el.wearRateAverageBody.innerHTML = `<tr><td colspan="10">Sem médias calculadas para os filtros atuais.</td></tr>`;
    updateRateSortIndicators();
    return;
  }

  el.wearRateAverageBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.number || "-")}</td>
      <td>${escapeHtml(row.axle || "-")}</td>
      <td>${escapeHtml(row.wheelno || "-")}</td>
      <td>${escapeHtml(row.side || "-")}</td>
      <td>${escapeHtml(row.series || "-")}</td>
      <td>${escapeHtml(row.reference || "-")}</td>
      <td>${formatDate(row.startDate)} - ${formatDate(row.endDate)}<small>${fmt(row.days)} dias</small></td>
      <td>${row.count}</td>
      <td>${fmt(row.totalWear)} ${metricUnit(metric)}</td>
      <td><strong>${fmt(row.averageRate)}</strong> ${metricUnit(metric)}/dia</td>
    </tr>
  `).join("");
  updateRateSortIndicators();
}

function calculateWearRateProductAverages(points) {
  const groups = new Map();
  points.filter((point) => isNonZeroNumber(point.rate)).forEach((point) => {
    const key = productKey(point.row);
    const group = groups.get(key) || [];
    group.push(point);
    groups.set(key, group);
  });

  return Array.from(groups.values()).map((group) => {
    const first = group[0];
    const startPoint = group.reduce((earliest, point) => toTimestamp(point.previous) < toTimestamp(earliest.previous) ? point : earliest, first);
    const endPoint = group.reduce((latest, point) => point.date > latest.date ? point : latest, first);
    const start = toTimestamp(startPoint.previous);
    const end = endPoint.date;
    const days = (end - start) / 86400000;
    const totalWear = group.reduce((sum, point) => sum + point.wear, 0);
    return {
      number: first.row.number || "(sem número)",
      axle: first.row.axle || "",
      wheelno: first.row.wheelno || "",
      side: first.row.side || "",
      series: distinctText(group.map((point) => point.row.series)),
      reference: distinctText(group.map((point) => point.row.reference)),
      startDate: startPoint.previous.date,
      endDate: endPoint.row.date,
      days,
      count: group.length,
      totalWear,
      averageRate: days > 0 ? totalWear / days : null,
    };
  }).filter((row) => isNonZeroNumber(row.averageRate));
}

function productKey(row) {
  // Mesma chave técnica usada nos cálculos: Número + Eixo + Roda + Lado.
  return [
    normalizedText(row?.number) || "sem-numero",
    normalizedText(row?.axle) || "sem-eixo",
    normalizedText(row?.wheelno || row?.wheelpair) || "sem-roda",
    normalizedText(row?.side) || "sem-lado",
  ].join("::");
}

function distinctText(values) {
  const unique = Array.from(new Set(values.filter(Boolean)));
  if (!unique.length) return "";
  if (unique.length === 1) return unique[0];
  return `${unique.length} valores`;
}

function sortWearRateBase(a, b) {
  const direction = state.wearRateTableSort.direction || el.wearRateSort?.value || "";
  if (direction) {
    const multiplier = direction === "asc" ? 1 : -1;
    const field = state.wearRateTableSort.field || getWearRateSortField();
    return compareWearRatePoints(a, b, field) * multiplier || a.date - b.date;
  }

  const numberDiff = String(a.row.number || "").localeCompare(String(b.row.number || ""), "pt-BR", { numeric: true });
  if (numberDiff !== 0) return numberDiff;

  const axleDiff = String(a.row.axle || "").localeCompare(String(b.row.axle || ""), "pt-BR", { numeric: true });
  if (axleDiff !== 0) return axleDiff;

  return a.date - b.date;
}

function sortWearRateAverageBase(a, b) {
  const { field, direction } = state.wearRateAverageSort;
  const multiplier = direction === "desc" ? -1 : 1;
  const result = compareWearRateAverageRows(a, b, field);
  return result * multiplier || compareWearRateAverageRows(a, b, "number");
}

function compareWearRateAverageRows(a, b, field) {
  if (["number", "axle", "wheelno", "side", "series", "reference"].includes(field)) {
    return String(a[field] || "").localeCompare(String(b[field] || ""), "pt-BR", { numeric: true });
  }

  if (field === "period") {
    return toDateValue(a.startDate) - toDateValue(b.startDate) || toDateValue(a.endDate) - toDateValue(b.endDate);
  }

  const aValue = Number(a[field]);
  const bValue = Number(b[field]);
  if (!Number.isFinite(aValue) && !Number.isFinite(bValue)) return 0;
  if (!Number.isFinite(aValue)) return 1;
  if (!Number.isFinite(bValue)) return -1;
  return aValue - bValue;
}

function bindWearRateHeaderSort() {
  document.querySelectorAll("[data-rate-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.rateSort;
      const direction = nextSortDirection(state.wearRateTableSort, field);
      state.wearRateTableSort = { field, direction };
      syncWearRateSortControls(field, direction);
        });
  });

  document.querySelectorAll("[data-rate-average-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const field = th.dataset.rateAverageSort;
      state.wearRateAverageSort = {
        field,
        direction: nextSortDirection(state.wearRateAverageSort, field),
      };
        });
  });
  updateRateSortIndicators();
}

function handleWearRateSortControlChange() {
  state.wearRateTableSort = {
    field: el.wearRateSortField?.value || "",
    direction: el.wearRateSort?.value || "",
  };
  applyFilters();
}

function nextSortDirection(current, field) {
  if (current.field !== field) return "asc";
  return current.direction === "asc" ? "desc" : "asc";
}

function syncWearRateSortControls(field, direction) {
  if (el.wearRateSortField && Array.from(el.wearRateSortField.options).some((option) => option.value === field)) {
    el.wearRateSortField.value = field;
  }
  if (el.wearRateSort) {
    el.wearRateSort.value = direction;
  }
}

function updateRateSortIndicators() {
  document.querySelectorAll("[data-rate-sort]").forEach((th) => {
    const active = th.dataset.rateSort === state.wearRateTableSort.field && state.wearRateTableSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.wearRateTableSort.direction) : "none");
  });

  document.querySelectorAll("[data-rate-average-sort]").forEach((th) => {
    const active = th.dataset.rateAverageSort === state.wearRateAverageSort.field && state.wearRateAverageSort.direction;
    th.setAttribute("aria-sort", active ? sortAriaValue(state.wearRateAverageSort.direction) : "none");
  });
}

function sortAriaValue(direction) {
  return direction === "desc" ? "descending" : "ascending";
}

function sortWearRatePoints(points, direction = "") {
  if (direction) {
    const multiplier = direction === "asc" ? 1 : -1;
    const field = getWearRateSortField();
    return points.sort((a, b) => compareWearRatePoints(a, b, field) * multiplier || a.date - b.date);
  }

  return points.sort((a, b) => {
    const dateDiff = a.date - b.date;
    if (dateDiff !== 0) return dateDiff;
    return a.rate - b.rate;
  });
}

function getWearRateSortField() {
  return el.wearRateSortField?.value || "rate";
}

function compareWearRatePoints(a, b, field) {
  if (["number", "axle", "wheelno", "side"].includes(field)) {
    return String(a.row?.[field] || "").localeCompare(String(b.row?.[field] || ""), "pt-BR", { numeric: true });
  }

  const aValue = wearRateSortValue(a, field);
  const bValue = wearRateSortValue(b, field);
  if (aValue === null && bValue === null) return 0;
  if (aValue === null) return 1;
  if (bValue === null) return -1;
  return aValue - bValue;
}

function wearRateSortValue(point, field) {
  const value = {
    rate: point.rate,
    averageRate: point.averageRate,
    date: point.date,
    wear: point.wear,
    days: point.days,
    previousValue: point.previousValue,
    currentValue: point.currentValue,
  }[field];
  return Number.isFinite(Number(value)) ? Number(value) : null;
}

function chartGroupKey(row) {
  return [
    normalizedText(row.number) || "sem-numero",
    normalizedText(row.axle) || "sem-eixo",
  ].join("::");
}

function chartGroupLabel(row) {
  return `Número ${row.number || "-"} / Eixo ${row.axle || "-"}`;
}

function componentKey(row) {
  // Chave técnica para cálculo de taxa/tendência:
  // Número + Eixo + Roda + Lado, respeitando somente o conjunto já filtrado por data/filtros.
  return [
    normalizedText(row?.number) || "sem-numero",
    normalizedText(row?.axle) || "sem-eixo",
    normalizedText(row?.wheelno || row?.wheelpair) || "sem-roda",
    normalizedText(row?.side) || "sem-lado",
  ].join("::");
}

function toTimestamp(row) {
  return new Date(`${row.date}T${row.time || "00:00:00"}`).getTime();
}

function toDateValue(value) {
  const timestamp = new Date(`${value || ""}T00:00:00`).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

function metricUnit(metric) {
  return METRIC_INFO[metric]?.unit || "un";
}

function drawProfile() {
  const profileRows = getSelectedProfileRows();
  updateSelectedInfo(profileRows);
  renderProfileAreaInfoFormatted(profileRows);

  if (!profileRows.length) {
    state.chartPoints.profile = drawLineChart(el.profileCanvas, [], [], "Perfil YStr");
    return;
  }

  state.chartPoints.profile = drawMultiProfileChart(el.profileCanvas, profileRows);
}

function drawLineChart(canvas, xs, ys, label, selectedIndex = -1, metadata = [], options = {}) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fbfcfd";
  ctx.fillRect(0, 0, width, height);

  const data = xs
    .map((x, index) => ({
      x,
      y: ys[index],
      metadata: metadata[index] || {},
      originalIndex: index,
    }))
    .filter((point) => Number.isFinite(point.x) && isNonZeroNumber(point.y));

  if (!data.length) {
    ctx.fillStyle = CHART_TEXT_COLOR;
    ctx.font = "16px Segoe UI";
    ctx.fillText("Sem dados diferentes de zero", 30, 44);
    return [];
  }

  const chartXs = data.map((point) => point.x);
  const limitLines = options.limitLines || [];
  const chartYs = data.map((point) => point.y).concat(limitLines.map((line) => line.value));
  const pad = { left: 58, right: 18, top: 28, bottom: 86 };
  const minX = Math.min(...chartXs);
  const maxX = Math.max(...chartXs);
  const scaleY = getValueScale(chartYs);
  const minY = scaleY.min;
  const maxY = scaleY.max;
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const sx = (x) => pad.left + ((x - minX) / rangeX) * (width - pad.left - pad.right);
  const sy = (y) => height - pad.bottom - ((y - minY) / rangeY) * (height - pad.top - pad.bottom);
  const hoverPoints = data.map((point) => ({
    x: sx(point.x),
    y: sy(point.y),
    value: point.y,
    id: point.metadata.id || "",
    xLabel: point.metadata.xLabel || "",
    title: point.metadata.title || `${label}: ${fmt(point.y)}`,
    lines: point.metadata.lines || [`Valor: ${fmt(point.y)}`],
    lineKey: point.metadata.lineKey || "default",
    lineLabel: point.metadata.lineLabel || "",
    selected: Boolean(point.metadata.selected),
    originalIndex: point.originalIndex,
  }));
  const lineGroups = groupChartPoints(hoverPoints);

  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "12px Segoe UI";
  ctx.fillText(`${label} min ${fmt(minY)} max ${fmt(maxY)}`, pad.left, 16);
  ctx.fillText(fmt(minY), 8, height - pad.bottom);
  ctx.fillText(fmt(maxY), 8, pad.top + 6);
  drawLimitLines(ctx, limitLines, sy, width, pad);
  drawXAxisLabels(ctx, hoverPoints, width, height, pad);

  lineGroups.forEach((group, index) => {
    ctx.strokeStyle = CHART_LINE_COLORS[index % CHART_LINE_COLORS.length];
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    group.points.forEach((point, pointIndex) => {
      if (pointIndex === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
  });

  if (data.length < 220) {
    lineGroups.forEach((group, index) => {
      ctx.fillStyle = CHART_LINE_COLORS[index % CHART_LINE_COLORS.length];
      group.points.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    });
  }

  if (shouldShowChartValues(hoverPoints.length)) {
    drawPointValueLabels(ctx, hoverPoints);
  }
  drawSelectedChartPoints(ctx, hoverPoints);

  const selectedPoint = data.find((point) => point.originalIndex === selectedIndex);
  if (selectedPoint) {
    const px = sx(selectedPoint.x);
    const py = sy(selectedPoint.y);
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return hoverPoints;
}

function groupChartPoints(points) {
  const groups = new Map();
  points.forEach((point) => {
    const key = point.lineKey || "default";
    if (!groups.has(key)) groups.set(key, { label: point.lineLabel || key, points: [] });
    groups.get(key).points.push(point);
  });
  groups.forEach((group) => group.points.sort((a, b) => a.x - b.x));
  return Array.from(groups.entries()).map(([key, group]) => ({ key, label: group.label, points: group.points }));
}

function drawSelectedChartPoints(ctx, points) {
  const selected = points.filter((point) => point.selected);
  if (!selected.length) return;

  ctx.save();
  selected.forEach((point) => {
    ctx.strokeStyle = "#f97316";
    ctx.fillStyle = "rgba(249, 115, 22, 0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function renderTimelineLegend(points) {
  if (!el.timelineLegend) return;
  const groups = groupChartPoints(points).filter((group) => group.label);
  const shouldShow = Boolean(el.showTimelineLegend?.checked) && groups.length;
  el.timelineLegend.hidden = !shouldShow;
  if (!shouldShow) {
    el.timelineLegend.innerHTML = "";
    return;
  }

  el.timelineLegend.innerHTML = groups.map((group, index) => `
    <span class="timeline-legend-item">
      <i style="background:${CHART_LINE_COLORS[index % CHART_LINE_COLORS.length]}"></i>
      ${escapeHtml(group.label)}
    </span>
  `).join("");
}

function getVisibleLimitLines(metric) {
  if (!el.showLimitLines?.checked) return [];
  return (TECHNICAL_LIMITS[metric]?.lines || []).filter((line) => Number.isFinite(Number(line.value)));
}

function drawLimitLines(ctx, lines, sy, width, pad) {
  if (!lines.length) return;
  ctx.save();
  ctx.font = "10px Segoe UI";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  lines.forEach((line) => {
    const y = sy(Number(line.value));
    ctx.strokeStyle = limitColor(line.level);
    ctx.fillStyle = limitColor(line.level);
    ctx.lineWidth = 1.4;
    ctx.setLineDash(line.level === "nominal" ? [2, 4] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText(line.label, width - pad.right - 4, y - 3);
  });
  ctx.restore();
}

function renderLimitInfo(metric) {
  if (!el.limitInfo) return;
  const enabled = Boolean(el.showLimitLines?.checked);
  const limit = TECHNICAL_LIMITS[metric] || null;
  el.limitInfo.hidden = !enabled;
  if (!enabled) {
    el.limitInfo.innerHTML = "";
    return;
  }

  if (!limit || !limit.lines?.length) {
    el.limitInfo.innerHTML = `<strong>${escapeHtml(metricLabel(metric))}</strong><span>${escapeHtml(limit?.note || "Limite normativo não cadastrado para esta métrica")}</span>`;
    return;
  }

  el.limitInfo.innerHTML = `
    <strong>${escapeHtml(metricLabel(metric))}</strong>
    <div class="limit-list">
      ${(limit.legend || []).map((item, index) => `
        <span class="limit-item">
          <i class="limit-swatch" style="background:${limitColor(index === 0 ? "normal" : index === 1 ? "attention" : "critical")}"></i>
          ${escapeHtml(item)}
        </span>
      `).join("")}
    </div>
  `;
}

function limitColor(level) {
  return {
    nominal: "#2563eb",
    normal: "#15803d",
    attention: "#b45309",
    critical: "#b91c1c",
  }[level] || CHART_TEXT_COLOR;
}

function shouldShowChartValues(pointCount) {
  return Boolean(el.showChartValues?.checked) && pointCount <= 80;
}

function drawPointValueLabels(ctx, points) {
  ctx.save();
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  points.forEach((point) => {
    drawLabelBubble(ctx, fmt(point.value), point.x, point.y - 7);
  });
  ctx.restore();
}

function drawLabelBubble(ctx, text, x, y) {
  const width = ctx.measureText(text).width + 8;
  const height = 16;
  const safeX = Math.min(ctx.canvas.width - width / 2 - 2, Math.max(width / 2 + 2, x));
  const safeY = Math.min(ctx.canvas.height - 2, Math.max(height + 2, y));
  const left = safeX - width / 2;
  const top = safeY - height;
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.strokeRect(left, top, width, height);
  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.fillText(text, safeX, safeY - 3);
}

function drawXAxisLabels(ctx, points, width, height, pad) {
  const labeledPoints = points.filter((point) => point.xLabel).sort((a, b) => a.x - b.x);
  if (!labeledPoints.length) return;

  const maxLabels = Math.min(6, labeledPoints.length);
  const step = Math.max(1, Math.ceil(labeledPoints.length / maxLabels));
  const labels = labeledPoints.filter((_, index) => index % step === 0);
  const last = labeledPoints[labeledPoints.length - 1];
  if (labels[labels.length - 1] !== last) labels.push(last);

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  labels.forEach((point) => {
    const x = Math.min(width - pad.right - 18, Math.max(pad.left + 18, point.x));
    ctx.save();
    ctx.translate(x, height - 12);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(point.xLabel, 0, 0);
    ctx.restore();
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawMultiProfileChart(canvas, rows) {
  const series = rows
    .map((row, seriesIndex) => ({
      row,
      color: profileColor(seriesIndex),
      points: (row.profile?.y || [])
        .map((value, index) => ({ value, originalIndex: index }))
        .filter((point) => isNonZeroNumber(point.value)),
    }))
    .filter((item) => item.points.length);

  if (!series.length) {
    return drawLineChart(canvas, [], [], "Perfil YStr");
  }

  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fbfcfd";
  ctx.fillRect(0, 0, width, height);

  const pad = { left: 58, right: 18, top: 24, bottom: 42 };
  const maxLen = Math.max(...series.map((item) => item.points.length));
  const allY = series.flatMap((item) => item.points.map((point) => point.value));
  const minX = 0;
  const maxX = Math.max(1, maxLen - 1);
  const scaleY = getValueScale(allY);
  const minY = scaleY.min;
  const maxY = scaleY.max;
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const sx = (x) => pad.left + ((x - minX) / rangeX) * (width - pad.left - pad.right);
  const sy = (y) => height - pad.bottom - ((y - minY) / rangeY) * (height - pad.top - pad.bottom);
  const hoverPoints = [];

  ctx.strokeStyle = "#d8e0e7";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, height - pad.bottom);
  ctx.lineTo(width - pad.right, height - pad.bottom);
  ctx.stroke();

  ctx.fillStyle = CHART_TEXT_COLOR;
  ctx.font = "12px Segoe UI";
  ctx.fillText(`Perfil YStr min ${fmt(minY)} max ${fmt(maxY)}`, pad.left, 16);
  ctx.fillText(fmt(minY), 8, height - pad.bottom);
  ctx.fillText(fmt(maxY), 8, pad.top + 6);

  series.forEach((item) => {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = state.selectedProfileIds.includes(item.row.id) ? 2.8 : 1.8;
    ctx.beginPath();
    item.points.forEach((point, index) => {
      const value = point.value;
      const px = sx(index);
      const py = sy(value);
      if (index === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      hoverPoints.push({
        x: px,
        y: py,
        value,
        id: item.row.id,
        title: `Perfil: ${fmt(value)}`,
        lines: [
          `Ponto ${point.originalIndex + 1}`,
          `Data ${item.row.date || "-"} | Hora ${item.row.time || "-"}`,
          `Número ${item.row.number || "-"} | Série ${item.row.series || "-"}`,
          `Referência ${item.row.reference || "-"}`,
          `Eixo ${item.row.axle || "-"} | Roda ${item.row.wheelno || item.row.wheelpair || "-"} | Lado ${item.row.side || "-"}`,
        ],
      });
    });
    ctx.stroke();
  });

  series.slice(0, 5).forEach((item, index) => {
    const x = pad.left + index * 155;
    const y = height - 18;
    ctx.fillStyle = item.color;
    ctx.fillRect(x, y - 9, 18, 3);
    ctx.fillStyle = CHART_TEXT_COLOR;
    ctx.font = "11px Segoe UI";
    ctx.fillText(`${item.row.number || item.row.series || "-"} E${item.row.axle || "-"} R${item.row.wheelno || "-"} L${item.row.side || "-"}`, x + 24, y - 4);
  });

  if (shouldShowChartValues(hoverPoints.length)) {
    drawPointValueLabels(ctx, hoverPoints);
  }

  return hoverPoints;
}

function profileColor(index) {
  return ["#0f766e", "#b45309", "#2563eb", "#be123c", "#7c3aed", "#15803d", "#a16207", "#0891b2"][index % 8];
}

function renderProfileAreaInfo(rows) {
  if (!el.profileAreaInfo) return;
  const enabled = Boolean(el.showProfileAreaDelta?.checked);
  el.profileAreaInfo.hidden = !enabled;
  if (!enabled) {
    el.profileAreaInfo.innerHTML = "";
    return;
  }

  if (rows.length < 2) {
    el.profileAreaInfo.innerHTML = `<strong>Diferença de área do perfil</strong><p>Selecione ao menos dois perfis. O primeiro perfil selecionado será usado como referência.</p>`;
    return;
  }

  const reference = rows[0];
  const comparisons = rows.slice(1).map((row) => calculateProfileAreaDifference(reference, row)).filter(Boolean);
  if (!comparisons.length) {
    el.profileAreaInfo.innerHTML = `<strong>Diferença de área do perfil</strong><p>Não há pontos suficientes ou passo XStep válido para calcular a área.</p>`;
    return;
  }

  el.profileAreaInfo.innerHTML = `
    <strong>Diferença de área do perfil</strong>
    <p>Referência: ${escapeHtml(profileAreaLabel(reference))}</p>
    <div class="profile-area-table-wrap">
      <table class="profile-area-table">
        <thead>
          <tr>
            <th>Comparado</th>
            <th>área absoluta</th>
            <th>área assinada</th>
            <th>Pontos</th>
            <th>Passo X</th>
          </tr>
        </thead>
        <tbody>
          ${comparisons.map((item) => `
            <tr>
              <td>${escapeHtml(profileAreaLabel(item.row))}</td>
              <td><strong>${fmt(item.absoluteArea)}</strong> ${item.unit}</td>
              <td>${fmt(item.signedArea)} ${item.unit}</td>
              <td>${item.points}</td>
              <td>${fmt(item.xStep)} ${item.xUnit}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProfileAreaInfoFormatted(rows) {
  if (!el.profileAreaInfo) return;
  const enabled = Boolean(el.showProfileAreaDelta?.checked);
  el.profileAreaInfo.hidden = !enabled;
  if (!enabled) {
    el.profileAreaInfo.innerHTML = "";
    return;
  }

  if (rows.length < 2) {
    el.profileAreaInfo.innerHTML = `<strong>Diferen&ccedil;a de &aacute;rea do perfil</strong><p>Selecione ao menos dois perfis. O primeiro perfil selecionado ser&aacute; usado como refer&ecirc;ncia.</p>`;
    return;
  }

  const reference = rows[0];
  const comparisons = rows.slice(1).map((row) => calculateProfileAreaDifference(reference, row)).filter(Boolean);
  if (!comparisons.length) {
    el.profileAreaInfo.innerHTML = `<strong>Diferen&ccedil;a de &aacute;rea do perfil</strong><p>N&atilde;o h&aacute; pontos suficientes ou passo XStep v&aacute;lido para calcular a &aacute;rea.</p>`;
    return;
  }

  el.profileAreaInfo.innerHTML = `
    <strong title="área calculada pela diferença geométrica entre os perfis comparados.">Diferen&ccedil;a de &aacute;rea do perfil</strong>
    <p>Refer&ecirc;ncia: ${escapeHtml(profileAreaLabel(reference))}</p>
    <div class="profile-area-table-wrap">
      <table class="profile-area-table">
        <thead>
          <tr>
            <th>Comparado</th>
            <th>&Aacute;rea absoluta</th>
            <th>&Aacute;rea assinada</th>
            <th>Pontos</th>
            <th>Passo X</th>
            <th>Aviso</th>
          </tr>
        </thead>
        <tbody>
          ${comparisons.map((item) => renderProfileAreaRow(item)).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderProfileAreaRow(item) {
  const absoluteArea = format_area(item.absoluteArea, item.rawUnit);
  const signedArea = format_area(item.signedArea, item.rawUnit);
  logProfileAreaDebug(item, absoluteArea, signedArea);

  return `
    <tr>
      <td>${escapeHtml(profileAreaLabel(item.row))}</td>
      <td><span>&Aacute;rea Absoluta:</span><strong title="área calculada pela diferença geométrica entre os perfis comparados.">${absoluteArea.text}</strong></td>
      <td><span>&Aacute;rea Assinada:</span><strong title="área calculada pela diferença geométrica entre os perfis comparados.">${signedArea.text}</strong></td>
      <td>${item.points}</td>
      <td>${formatProfileStep(item.xStep, item.rawUnit)}</td>
      <td>${absoluteArea.warning || signedArea.warning ? `<span class="area-warning">Poss&iacute;vel erro de unidade ou escala detectado.</span>` : ""}</td>
    </tr>
  `;
}

function formatProfileStep(step, rawUnit) {
  const value = Number(step);
  if (!Number.isFinite(value)) return "-";
  const converted = rawUnit === "um2" ? value / 1000 : value;
  return `${converted.toLocaleString("pt-BR", { maximumFractionDigits: 3 })} mm`;
}

function formatArea(area, forcedUnit = "") {
  const original = Number(area);
  if (!Number.isFinite(original)) {
    return { text: "-", original, converted: null, detectedUnit: forcedUnit || "unknown", warning: false };
  }

  const detectedUnit = forcedUnit || detectRawAreaUnit(original);
  const converted = detectedUnit === "um2" ? original / 1000000 : original;
  return {
    text: `${converted.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mm²`,
    original,
    converted,
    detectedUnit,
    warning: Math.abs(converted) > 50000,
  };
}

function format_area(area, forcedUnit = "") {
  return formatArea(area, forcedUnit);
}

function detectRawAreaUnit(area) {
  const value = Math.abs(Number(area));
  if (!Number.isFinite(value)) return "unknown";
  return value > 50000 ? "um2" : "mm2";
}

function logProfileAreaDebug(item, absoluteArea, signedArea) {
  console.debug("Diferença de área do Perfil", {
    comparado: profileAreaLabel(item.row),
    areaAbsolutaOriginal: absoluteArea.original,
    areaAbsolutaConvertida: absoluteArea.converted,
    areaAssinadaOriginal: signedArea.original,
    areaAssinadaConvertida: signedArea.converted,
    unidadeDetectada: absoluteArea.detectedUnit,
  });
}

function calculateProfileAreaDifference(reference, row) {
  const refY = reference.profile?.y || [];
  const rowY = row.profile?.y || [];
  const points = Math.min(refY.length, rowY.length);
  const xStep = profileXStep(reference, row);
  if (points < 2 || !Number.isFinite(xStep) || xStep <= 0) return null;

  let absoluteArea = 0;
  let signedArea = 0;
  for (let index = 1; index < points; index += 1) {
    const previousDelta = toFiniteNumber(reference.profile.y[index - 1]) - toFiniteNumber(row.profile.y[index - 1]);
    const currentDelta = toFiniteNumber(reference.profile.y[index]) - toFiniteNumber(row.profile.y[index]);
    if (!Number.isFinite(previousDelta) || !Number.isFinite(currentDelta)) continue;
    absoluteArea += ((Math.abs(previousDelta) + Math.abs(currentDelta)) / 2) * xStep;
    signedArea += ((previousDelta + currentDelta) / 2) * xStep;
  }

  return {
    row,
    absoluteArea,
    signedArea,
    points,
    xStep,
    rawUnit: profileAreaRawUnit(reference, row),
    unit: "mm²",
    xUnit: "mm",
  };
}

function profileAreaRawUnit(reference, row) {
  return profileCoordinateUnit(reference, row) === "um" ? "um2" : "mm2";
}

function profileCoordinateUnit(reference, row) {
  const values = [
    reference.profile?.xStep,
    row.profile?.xStep,
    ...(reference.profile?.y || []).slice(0, 20),
    ...(row.profile?.y || []).slice(0, 20),
  ].map((value) => Math.abs(toFiniteNumber(value))).filter(Number.isFinite);
  const maxValue = values.length ? Math.max(...values) : 0;
  return maxValue > 1000 ? "um" : "mm";
}

function profileXStep(reference, row) {
  const refStep = toFiniteNumber(reference.profile?.xStep);
  const rowStep = toFiniteNumber(row.profile?.xStep);
  if (refStep > 0 && rowStep > 0) return (refStep + rowStep) / 2;
  if (refStep > 0) return refStep;
  if (rowStep > 0) return rowStep;
  return 1;
}

function profileAreaLabel(row) {
  return `${row.date || "-"} ${row.time || "-"} | Número ${row.number || "-"} | Ref. ${row.reference || "-"} | E${row.axle || "-"} R${row.wheelno || row.wheelpair || "-"} L${row.side || "-"}`;
}

function selectMeasurement(id) {
  state.selectedId = id || "";
  const selected = state.filtered.find((row) => row.id === state.selectedId);
  if (selected) {
    if (!state.selectedProfileIds.includes(selected.id)) {
      state.selectedProfileIds = [selected.id];
    }
    setProfileSelectValues(state.selectedProfileIds);
  }
  renderTable();
  renderExecutivePanels();
  drawTimeline();
  drawProfile();
  renderPrompt();
}

function clearSelection() {
  state.selectedId = "";
  state.selectedProfileIds = [];
  setProfileSelectValues([]);
  renderTable();
  drawTimeline();
  drawProfile();
  renderPrompt();
}

function handleProfileSelectionChange() {
  state.selectedProfileIds = getSelectedProfileIds();
  if (state.selectedProfileIds.length === 1) {
    state.selectedId = state.selectedProfileIds[0];
  } else if (!state.selectedProfileIds.includes(state.selectedId)) {
    state.selectedId = state.selectedProfileIds[state.selectedProfileIds.length - 1] || "";
  }
  renderTable();
  drawTimeline();
  drawProfile();
  renderPrompt();
}

function getSelectedProfileIds() {
  return Array.from(el.profileSelect.selectedOptions).map((option) => option.value);
}

function setProfileSelectValues(ids) {
  const selected = new Set(ids);
  Array.from(el.profileSelect.options).forEach((option) => {
    option.selected = selected.has(option.value);
  });
}

function getSelectedProfileRows() {
  return state.selectedProfileIds
    .map((id) => state.filtered.find((row) => row.id === id))
    .filter(Boolean);
}

function updateSelectedInfo(rows) {
  if (!rows.length) {
    el.selectedInfo.textContent = "Nenhuma medição selecionada";
    return;
  }
  if (rows.length > 1) {
    el.selectedInfo.textContent = `${rows.length} perfis selecionados`;
    return;
  }
  const row = rows[0];
  el.selectedInfo.textContent = profileOptionLabel(row);
}

function handleChartHover(event, chartName) {
  const point = getNearestChartPoint(event, chartName, 14);
  if (!point) {
    hideChartTooltip();
    return;
  }

  showChartTooltip(event.clientX, event.clientY, point);
}

function handleTimelineClick(event) {
  const point = getNearestChartPoint(event, "timeline", 14);
  if (!point?.id) return;
  toggleProfileFromTimeline(point.id);
}

function toggleProfileFromTimeline(id) {
  toggleProfileSelection(id);
}

function toggleProfileSelection(id) {
  if (!id) return;
  const row = state.filtered.find((item) => item.id === id);
  if (!row) return;

  if (state.selectedProfileIds.includes(id)) {
    state.selectedProfileIds = state.selectedProfileIds.filter((profileId) => profileId !== id);
    if (state.selectedId === id) {
      state.selectedId = state.selectedProfileIds[state.selectedProfileIds.length - 1] || "";
    }
  } else {
    state.selectedProfileIds = [...state.selectedProfileIds, id];
    state.selectedId = id;
  }

  syncProfileSelectionUI();
}

function toggleProfileSelections(ids) {
  const validIds = Array.from(new Set(ids)).filter((id) => state.filtered.some((row) => row.id === id));
  if (!validIds.length) return;
  const allSelected = validIds.every((id) => state.selectedProfileIds.includes(id));
  if (allSelected) {
    state.selectedProfileIds = state.selectedProfileIds.filter((id) => !validIds.includes(id));
  } else {
    const merged = [...state.selectedProfileIds];
    validIds.forEach((id) => {
      if (!merged.includes(id)) merged.push(id);
    });
    state.selectedProfileIds = merged;
    state.selectedId = validIds[validIds.length - 1];
  }
  if (!state.selectedProfileIds.includes(state.selectedId)) {
    state.selectedId = state.selectedProfileIds[state.selectedProfileIds.length - 1] || "";
  }
  syncProfileSelectionUI();
}

function syncProfileSelectionUI() {
  setProfileSelectValues(state.selectedProfileIds);
  renderTable();
  renderExecutivePanels();
  drawTimeline();
  drawProfile();
  renderPrompt();
}

function handleWearRateClick(event) {
  if (!el.wearRateCanvas) return;
  const point = getNearestChartPoint(event, "wearRate", 14);
  if (!point?.id) return;
  if (state.selectedWearRateIds.has(point.id)) {
    state.selectedWearRateIds.delete(point.id);
  } else {
    state.selectedWearRateIds.add(point.id);
  }
  renderSummary();
  renderExecutivePanels();
  renderTable();
}

// Selecionar pontos da taxa filtra apenas a tabela principal, mantendo o gráfico completo.
function clearWearRateSelection() {
  state.selectedWearRateIds.clear();
  renderSummary();
  renderExecutivePanels();
  renderTable();
}

function pruneWearRateSelection() {
  if (!state.selectedWearRateIds.size) return;
  const availableIds = new Set(state.filtered.map((row) => row.id));
  Array.from(state.selectedWearRateIds).forEach((id) => {
    if (!availableIds.has(id)) state.selectedWearRateIds.delete(id);
  });
}

function getNearestChartPoint(event, chartName, maxDistance) {
  const points = state.chartPoints[chartName] || [];
  if (!points.length) return null;

  const rect = event.currentTarget.getBoundingClientRect();
  const scaleX = event.currentTarget.width / rect.width;
  const scaleY = event.currentTarget.height / rect.height;
  const mouseX = (event.clientX - rect.left) * scaleX;
  const mouseY = (event.clientY - rect.top) * scaleY;
  const nearest = findNearestPoint(points, mouseX, mouseY);
  return nearest && nearest.distance <= maxDistance ? nearest.point : null;
}

function findNearestPoint(points, mouseX, mouseY) {
  return points.reduce((best, point) => {
    const distance = Math.hypot(point.x - mouseX, point.y - mouseY);
    if (!best || distance < best.distance) {
      return { point, distance };
    }
    return best;
  }, null);
}

function showChartTooltip(clientX, clientY, point) {
  el.chartTooltip.innerHTML = `<strong>${escapeHtml(point.title)}</strong>${point.lines.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}`;
  el.chartTooltip.hidden = false;

  const offset = 14;
  const tooltipRect = el.chartTooltip.getBoundingClientRect();
  let left = clientX + offset;
  let top = clientY + offset;

  if (left + tooltipRect.width > window.innerWidth - 8) {
    left = clientX - tooltipRect.width - offset;
  }
  if (top + tooltipRect.height > window.innerHeight - 8) {
    top = clientY - tooltipRect.height - offset;
  }

  el.chartTooltip.style.left = `${Math.max(8, left)}px`;
  el.chartTooltip.style.top = `${Math.max(8, top)}px`;
}

function hideChartTooltip() {
  el.chartTooltip.hidden = true;
}

function renderPrompt() {
  const metric = state.selectedMetric;
  const summary = summarize(state.filtered, metric);
  const selected = state.filtered.find((row) => row.id === state.selectedId);
  const sample = state.filtered.slice(0, 20).map(toAiRecord);
  el.aiPrompt.value = [
    "Modelo sugerido: AI",
    "",
    "Tarefa: analise as medições de wheelset abaixo, identifique anomalias, tendências de desgaste, diferenças por lado/eixo e prioridades de inspeção.",
    "",
    `Resumo filtrado: ${JSON.stringify(summary, null, 2)}`,
    "",
    `Medicao selecionada: ${selected ? JSON.stringify(toAiRecord(selected), null, 2) : "nenhuma"}`,
    "",
    "Amostra JSONL:",
    sample.map((record) => JSON.stringify(record)).join("\n"),
  ].join("\n");
}

function summarize(rows, metric) {
  const values = rows.map((row) => row.metrics[metric]).filter((value) => value !== null);
  const dates = rows.map((row) => row.date).filter(Boolean).sort();
  const info = METRIC_INFO[metric] || null;
  const calculatedCount = rows.filter((row) => row.metricSources?.[metric] === "calculated").length;
  return {
    total_registros: rows.length,
    periodo: dates.length ? { inicio: dates[0], fim: dates[dates.length - 1] } : null,
    metrica: metric,
    nome_tecnico_ingles: info?.en || null,
    nome_tecnico_portugues: info?.pt || null,
    aplicacao_tecnica: info?.application || null,
    unidade: info?.unit || null,
    minimo: values.length ? Math.min(...values) : null,
    media: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null,
    maximo: values.length ? Math.max(...values) : null,
    valores_calculados_por_referencia: calculatedCount,
    alertas: rows.filter((row) => row.status !== "ok").length,
    series: countBy(rows, "series"),
    lados: countBy(rows, "side"),
  };
}

function metricLabel(metric) {
  const info = METRIC_INFO[metric];
  if (!info) return metric;
  return `${metric} - ${info.pt}`;
}

function countBy(rows, field) {
  return rows.reduce((acc, row) => {
    const key = row[field] || "(vazio)";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function toAiRecord(row) {
  return {
    id: row.id,
    duplicateKey: row.duplicateKey || buildDuplicateKey(row),
    data: row.date,
    hora: row.time,
    serie: row.series,
    numero: row.number,
    eixo: row.axle,
    roda: row.wheelno,
    lado: row.side,
    referencia: row.reference,
    status: statusLabel(row.status),
    metricas: row.metrics,
    origem_metricas: row.metricSources || {},
    metricas_calculadas: row.calculatedMetrics || {},
    legenda_metricas: metricLegendForRow(row),
  };
}

function metricLegendForRow(row) {
  return Object.entries(METRIC_INFO).reduce((acc, [metric, info]) => {
    acc[metric] = {
      nome_tecnico_ingles: info.en,
      nome_tecnico_portugues: info.pt,
      aplicacao_tecnica: info.application,
      valor_medido: row.metrics?.[metric] ?? null,
      origem: row.metricSources?.[metric] || null,
      unidade: info.unit,
    };
    return acc;
  }, {});
}


function toPowerBiCsv(rows) {
  const headers = [
    "Data", "Hora", "Ano", "Equipamento", "Serie", "Referencia", "VagaoNumero", "Eixo", "Rodeiro", "Roda", "Lado", "Status", "Criticidade", "Arquivo",
    "sH", "sD", "sD1", "sF", "qR", "D", "T", "A", "cA", "Hl", "L", "dD", "Wt", "Wf", "Wr",
    "Taxa_D_mm_dia", "Vida_Remanescente_meses", "Acao_Recomendada"
  ];
  const lines = rows.map((row) => {
    const prediction = remainingLifePrediction(row, rows);
    const trend = latestWearRateForRow(row, "D", rows);
    const values = {
      Data: row.date,
      Hora: row.time,
      Ano: yearOf(row.date),
      Equipamento: fleetGroupKey(row),
      Serie: row.series,
      Referencia: row.reference,
      VagaoNumero: row.number,
      Eixo: row.axle,
      Rodeiro: row.wheelpair,
      Roda: row.wheelno,
      Lado: row.side,
      Status: statusLabel(row.status),
      Criticidade: riskScore(row),
      Arquivo: row.sourceFile,
      Taxa_D_mm_dia: trend?.rate ?? "",
      Vida_Remanescente_meses: prediction.months ?? "",
      Acao_Recomendada: prediction.action,
    };
    METRICS.forEach((metric) => { values[metric] = row.metrics?.[metric] ?? ""; });
    return headers.map((header) => csvCell(values[header])).join(",");
  });
  return [headers.join(","), ...lines].join("\n");
}

function printExecutiveReport() {
  renderExecutivePanels();
  document.body.classList.add("printing-report");
  window.print();
  setTimeout(() => document.body.classList.remove("printing-report"), 500);
}

function toJsonl(rows) {
  return rows.map((row) => JSON.stringify(toAiRecord(row))).join("\n");
}

function toCsv(rows) {
  const headers = ["id", "duplicateKey", "sourceFile", "date", "time", "series", "number", "axle", "wheelno", "side", "reference", "status", ...METRICS];
  const lines = rows.map((row) => headers.map((header) => {
    if (header === "duplicateKey") return csvCell(row.duplicateKey || buildDuplicateKey(row));
    return csvCell(METRICS.includes(header) ? row.metrics[header] : row[header]);
  }).join(","));
  return [headers.join(","), ...lines].join("\n");
}

function csvCell(value) {
  if (value === null || value === undefined) return "";
  const text = String(value).replaceAll('"', '""');
  return `"${text}"`;
}

function download(fileName, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function copyPrompt() {
  await navigator.clipboard.writeText(el.aiPrompt.value);
  setStatus("Prompt copiado para a area de transferencia.");
}

function resetFilters() {
  setMultiSelectValues(el.seriesFilter, []);
  el.seriesReferenceMode.value = "and";
  setMultiSelectValues(el.numberFilter, []);
  setMultiSelectValues(el.referenceFilter, []);
  setMultiSelectValues(el.axleFilter, []);
  setMultiSelectValues(el.wheelFilter, []);
  setMultiSelectValues(el.sideFilter, []);
  setMultiSelectValues(el.statusFilter, []);
  setMultiSelectValues(el.fileFilter, []);
  setMultiSelectValues(el.excludedDateFilter, []);
  setMultiSelectValues(el.measurementsDateFilter, []);
  if (el.dateStartFilter) el.dateStartFilter.value = "";
  if (el.dateEndFilter) el.dateEndFilter.value = "";
  setMultiSelectValues(el.metricSelect, ["D"]);
  state.selectedMetrics = ["D"];
  state.selectedMetric = "D";
  state.selectedYears = new Set();
  renderYearFilter();
  fillDateSelect();
  state.selectedWearRateIds.clear();
  el.metricMin.value = "";
  el.metricMax.value = "";
  el.diameterMin.value = "";
  el.diameterMax.value = "";
  el.onlyAlerts.checked = false;
  if (el.wearRateSortField) el.wearRateSortField.value = "rate";
  if (el.wearRateSort) el.wearRateSort.value = "";
  state.measurementsSort = { field: "", direction: "" };
  state.wearRateTableSort = { field: "", direction: "" };
  state.wearRateAverageSort = { field: "number", direction: "asc" };
  el.searchInput.value = "";
  state.selectedId = "";
  applyFilters();
}

function sortByDateTime(a, b) {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
}

function statusLabel(status) {
  return { ok: "OK", warn: "Atenção", bad: "Crítico" }[status] || status;
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function yearOf(value) {
  if (!value || typeof value !== "string") return "";
  const [year] = value.split("-");
  return year || "";
}

function formatShortDate(value) {
  if (!value) return "";
  const [year, month] = value.split("-");
  return `${month}/${year}`;
}

function fmt(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  return Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 3 });
}

function isNonZeroNumber(value) {
  return value !== null && value !== undefined && Number.isFinite(Number(value)) && Number(value) !== 0;
}

function getValueScale(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min !== max) return { min, max };

  const padding = Math.max(Math.abs(min) * 0.05, 1);
  return { min: min - padding, max: max + padding };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setStatus(message) {
  el.statusBox.textContent = message;
}
