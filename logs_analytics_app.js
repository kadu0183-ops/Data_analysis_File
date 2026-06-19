const FLOAT_RECORD_LEN = 39;
    const STRING_RECORD_LEN = 113;
    const decoderLatin1 = new TextDecoder("latin1");
    const decoderAscii = new TextDecoder("ascii");
    const state = {
      files: [],
      tags: [],
      rows: [],
      summaryRows: [],
      selectedTags: new Set(),
      selectedGroups: new Set(),
      focusedSummaryTag: "",
      chartFocusTags: new Set(),
      groupSelectionReady: false,
      language: ["pt", "en"].includes(localStorage.getItem("dailyLogLanguage")) ? localStorage.getItem("dailyLogLanguage") : "pt",
      renderToken: 0,
      summarySort: { field: "tag", direction: "asc" },
      floatCache: {
        fileIndexesKey: "",
        sampleStep: null,
        buffers: new Map(),
        fileRecordCounts: new Map(),
        recordCount: 0,
        rows: [],
        loadedIndexes: new Set()
      }
    };

    const els = {
      files: document.getElementById("files"),
      mainFile: document.getElementById("mainFile"),
      tagFile: document.getElementById("tagFile"),
      mode: document.getElementById("mode"),
      legendMode: document.getElementById("legendMode"),
      legendToggle: document.getElementById("legendToggle"),
      search: document.getElementById("search"),
      groups: document.getElementById("groups"),
      tags: document.getElementById("tags"),
      selectAllGroups: document.getElementById("selectAllGroups"),
      clearGroups: document.getElementById("clearGroups"),
      selectAllTags: document.getElementById("selectAllTags"),
      clearTags: document.getElementById("clearTags"),
      sampleStep: document.getElementById("sampleStep"),
      ignoreNonPositiveAverage: document.getElementById("ignoreNonPositiveAverage"),
      render: document.getElementById("render"),
      status: document.getElementById("status"),
      chart: document.getElementById("chart"),
      table: document.getElementById("table"),
      summary: document.getElementById("summary"),
      languageToggle: document.getElementById("languageToggle"),
      downloadCsv: document.getElementById("downloadCsv"),
      metricFile: document.getElementById("metricFile"),
      metricKind: document.getElementById("metricKind"),
      metricRecords: document.getElementById("metricRecords"),
      metricPoints: document.getElementById("metricPoints")
    };

    const translations = {
      pt: {
        subtitle: "Versão HTML para gráficos de logs. Os arquivos são lidos localmente no navegador.",
        downloadCsv: "Baixar CSV filtrado",
        filesLabel: "Arquivos DAT, CSV ou TXT",
        filesHelp: "Selecione pelo menos um Float.DAT e, se possível, o Tagname.DAT correspondente.",
        mainFileLabel: "Arquivo principal",
        mainFileHelp: "Use Ctrl ou Shift para selecionar mais de um arquivo.",
        tagFileLabel: "Tabela de tags",
        tagFileHelp: "Selecione uma ou mais tabelas Tagname.DAT.",
        modeLabel: "Visualização",
        modeLine: "Linhas",
        modePoints: "Pontos",
        modeTable: "Tabela",
        legendLabel: "Legenda",
        legendHide: "Ocultar legenda",
        legendAuto: "Automática",
        legendSide: "Lateral",
        legendAria: "Modo da legenda do gráfico",
        legendHiddenShort: "Oculta",
        legendAutoShort: "Auto",
        legendSideShort: "Lateral",
        legendHideTitle: "Ocultar legenda do gráfico",
        legendAutoTitle: "Mostrar legenda apenas quando houver poucas séries",
        legendSideTitle: "Mostrar legenda na lateral direita",
        searchLabel: "Buscar tag/texto",
        groupsLabel: "Grupos",
        selectAll: "Selecionar todos",
        clear: "Limpar",
        itemsLabel: "Itens",
        sampleStepLabel: "Amostragem: ler 1 a cada N registros por tag",
        ignoreAverageLabel: "Desconsiderar valores 0 e negativos na média",
        renderDashboard: "Gerar dashboard",
        waitingFiles: "Aguardando arquivos.",
        metricFile: "Arquivo",
        metricKind: "Tipo",
        metricRecords: "Registros",
        metricPoints: "Pontos",
        languageButton: "English",
        noTagname: "Nenhum Tagname.DAT",
        noRows: "Nenhuma linha para exibir.",
        noPoints: "Nenhum ponto para exibir.",
        periodSummary: "Resumo do período",
        showFocused: "Mostrar só focada",
        clearSelection: "Limpar seleção",
        columnItem: "Item",
        columnStart: "Início",
        columnEnd: "Fim",
        columnMin: "Mínimo",
        columnMax: "Máximo",
        columnAverage: "Média",
        columnPoints: "Pontos",
        averageWithoutNonPositive: "Média calculada sem valores 0 e negativos.",
        averageAllValues: "Média calculada com todos os valores exibidos.",
        dateTimeAxis: "Data/Hora",
        tagAxis: "Tag",
        valueAxis: "Valor",
        hoverValue: "Valor",
        hoverStatus: "Status",
        otherKind: "Outro",
        mixedKind: "Misto",
        noModule: "Sem modulo",
        noGroup: "Sem grupo",
        filesCount: count => `${count} arquivo(s) carregado(s).`,
        filesLabelCount: count => `${count} arquivos`,
        groupItems: count => `${count} itens`,
        groupItemsVisible: (visible, total) => `${visible}/${total} itens`,
        groupTitle: (group, countLabel) => `${group} - ${countLabel} itens`,
        readingRecords: (current, total) => `Lendo registros: ${current} de ${total}...`,
        selectAtLeastOneItem: "Selecione pelo menos um item.",
        loadingItems: (items, files) => `Carregando ${items} item(ns) em ${files} Float.DAT...`,
        readyPoints: points => `Pronto: ${points} pontos exibidos.`,
        selectMainFiles: "Selecione um ou mais arquivos principais.",
        loadingFile: "Carregando arquivo...",
        readingFloat: "Lendo Float.DAT no navegador. Arquivos grandes podem levar alguns segundos...",
        tagTableLoaded: "Tabela de tags carregada.",
        textDataLoaded: "Dados de texto carregados.",
        tableLoaded: "Tabela carregada.",
        selectSameType: "Selecione arquivos principais do mesmo tipo para combinar."
      },
      en: {
        subtitle: "HTML version for DailyLog charts. Files are read locally in the browser.",
        downloadCsv: "Download filtered CSV",
        filesLabel: "DAT, CSV or TXT files",
        filesHelp: "Select at least one Float.DAT and, when possible, the matching Tagname.DAT.",
        mainFileLabel: "Main file",
        mainFileHelp: "Use Ctrl or Shift to select more than one file.",
        tagFileLabel: "Tag table",
        tagFileHelp: "Select one or more Tagname.DAT tables.",
        modeLabel: "View",
        modeLine: "Lines",
        modePoints: "Points",
        modeTable: "Table",
        legendLabel: "Legend",
        legendHide: "Hide legend",
        legendAuto: "Automatic",
        legendSide: "Side",
        legendAria: "Chart legend mode",
        legendHiddenShort: "Hidden",
        legendAutoShort: "Auto",
        legendSideShort: "Side",
        legendHideTitle: "Hide chart legend",
        legendAutoTitle: "Show legend only when there are few series",
        legendSideTitle: "Show legend on the right side",
        searchLabel: "Search tag/text",
        groupsLabel: "Groups",
        selectAll: "Select all",
        clear: "Clear",
        itemsLabel: "Items",
        sampleStepLabel: "Sampling: read 1 every N records per tag",
        ignoreAverageLabel: "Ignore zero and negative values in the average",
        renderDashboard: "Generate dashboard",
        waitingFiles: "Waiting for files.",
        metricFile: "File",
        metricKind: "Type",
        metricRecords: "Records",
        metricPoints: "Points",
        languageButton: "Português",
        noTagname: "No Tagname.DAT",
        noRows: "No rows to display.",
        noPoints: "No points to display.",
        periodSummary: "Period summary",
        showFocused: "Show focused only",
        clearSelection: "Clear selection",
        columnItem: "Item",
        columnStart: "Start",
        columnEnd: "End",
        columnMin: "Minimum",
        columnMax: "Maximum",
        columnAverage: "Average",
        columnPoints: "Points",
        averageWithoutNonPositive: "Average calculated without zero and negative values.",
        averageAllValues: "Average calculated with all displayed values.",
        dateTimeAxis: "Date/Time",
        tagAxis: "Tag",
        valueAxis: "Value",
        hoverValue: "Value",
        hoverStatus: "Status",
        otherKind: "Other",
        mixedKind: "Mixed",
        noModule: "No module",
        noGroup: "No group",
        filesCount: count => `${count} file(s) loaded.`,
        filesLabelCount: count => `${count} files`,
        groupItems: count => `${count} items`,
        groupItemsVisible: (visible, total) => `${visible}/${total} items`,
        groupTitle: (group, countLabel) => `${group} - ${countLabel} items`,
        readingRecords: (current, total) => `Reading records: ${current} of ${total}...`,
        selectAtLeastOneItem: "Select at least one item.",
        loadingItems: (items, files) => `Loading ${items} item(s) in ${files} Float.DAT...`,
        readyPoints: points => `Ready: ${points} points displayed.`,
        selectMainFiles: "Select one or more main files.",
        loadingFile: "Loading file...",
        readingFloat: "Reading Float.DAT in the browser. Large files may take a few seconds...",
        tagTableLoaded: "Tag table loaded.",
        textDataLoaded: "Text data loaded.",
        tableLoaded: "Table loaded.",
        selectSameType: "Select main files of the same type to combine."
      }
    };

    function t(key, ...args) {
      const value = translations[state.language][key] ?? translations.pt[key] ?? key;
      return typeof value === "function" ? value(...args) : value;
    }

    function currentLocale() {
      return state.language === "en" ? "en-US" : "pt-BR";
    }

    function translateStaticText() {
      document.documentElement.lang = state.language === "en" ? "en" : "pt-BR";
      document.querySelectorAll("[data-i18n]").forEach(element => {
        element.textContent = t(element.dataset.i18n);
      });
      document.querySelectorAll("[data-i18n-title]").forEach(element => {
        element.title = t(element.dataset.i18nTitle);
      });
      document.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
        element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
      });
      els.languageToggle.textContent = t("languageButton");
      const statusKey = els.status.dataset.statusKey;
      if (statusKey) els.status.textContent = t(statusKey);
    }

    function setLanguage(language) {
      state.language = language;
      localStorage.setItem("dailyLogLanguage", language);
      translateStaticText();
      refreshTagControls();
      if (state.summaryRows.length) renderSummary(state.summaryRows);
      refreshCurrentPlot();
    }

    function setStatus(message, warn = false, statusKey = "") {
      els.status.textContent = message;
      els.status.dataset.statusKey = statusKey;
      els.status.className = warn ? "status warn" : "status";
    }

    function detectKind(name) {
      const lower = name.toLowerCase();
      if (lower.includes("tagname") && lower.endsWith(".dat")) return "Tagname DAT";
      if (lower.includes("float") && lower.endsWith(".dat")) return "Float DAT";
      if (lower.includes("string") && lower.endsWith(".dat")) return "String DAT";
      if (lower.endsWith(".csv")) return "CSV";
      if (lower.endsWith(".txt")) return "TXT";
      if (lower.endsWith(".dat")) return "DAT";
      return t("otherKind");
    }

    function formatNumber(value) {
      return Number(value || 0).toLocaleString(currentLocale());
    }

    function basename(name) {
      return name.split(/[\\/]/).pop();
    }

    function sourceGroupFromName(name) {
      const found = basename(name || "").match(/\b(GC\d+[A-Z]?)\b/i);
      return found ? found[1].toUpperCase() : "";
    }

    function selectedSelectValues(select) {
      return [...select.selectedOptions].map(option => option.value).filter(value => value !== "");
    }

    function selectedFileIndexes(select) {
      return selectedSelectValues(select).map(Number).filter(Number.isFinite);
    }

    function selectedMainEntries(kind = null) {
      return selectedFileIndexes(els.mainFile)
        .map(index => ({ index, entry: state.files[index] }))
        .filter(item => item.entry && (!kind || item.entry.kind === kind));
    }

    function fileListLabel(items) {
      if (!items.length) return "-";
      if (items.length === 1) return basename(items[0].entry.file.name);
      return t("filesLabelCount", items.length);
    }

    function bytesToText(buffer) {
      return decoderLatin1.decode(buffer).replace(/\x00/g, "");
    }

    function findRecordsOffset(bytes) {
      for (let i = 0; i < bytes.length - 8; i += 1) {
        if (bytes[i] === 50 && bytes[i + 1] === 48) {
          const chunk = decoderAscii.decode(bytes.slice(i, i + 8));
          if (/^20\d{6}$/.test(chunk)) return Math.max(0, i - 1);
        }
      }
      return -1;
    }

    function parseTimestamp(record) {
      const date = decoderAscii.decode(record.slice(0, 8));
      const time = decoderAscii.decode(record.slice(8, 16));
      const millisRaw = decoderAscii.decode(record.slice(16, 19)).trim();
      if (!/^20\d{6}$/.test(date) || !/^\d{2}:\d{2}:\d{2}$/.test(time)) return null;
      const millis = String(Number(millisRaw || "0")).padStart(3, "0");
      const iso = `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T${time}.${millis}`;
      const parsed = new Date(iso);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    function tagOperationalGroup(tag) {
      const name = String(tag || "").replace(/^\[[^\]]+\]/, "");
      const bug = name.match(/^BUG\d+/);
      if (bug) return "BUG";
      const module = name.match(/^MOD(\d)/);
      if (module) return `MOD${module[1]}`;
      const prefix = name.match(/^([A-Z]+)\d*/);
      return prefix ? prefix[1] : "GDMS";
    }

    function tagIdentity(tag) {
      return `${tag.source_group || ""}|${tag.tag_index}|${tag.tag}`;
    }

    function parseTagFile(buffer) {
      const text = bytesToText(buffer);
      const pattern = /(\[[A-Z0-9]+R?\][A-Z0-9_.\/\[\]]+|L\\[A-Z0-9\\]+)\s+(\d{1,4})(-?\d)\s+(-?\d)/g;
      const byIdentity = new Map();
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const tag = match[1];
        const groupMatch = tag.match(/^\[([^\]]+)\]/);
        const item = {
          tag,
          tag_index: Number(match[2]),
          tag_type: Number(match[3]),
          data_type: Number(match[4]),
          source_group: groupMatch ? groupMatch[1] : "GDMS",
          group: tagOperationalGroup(tag)
        };
        byIdentity.set(tagIdentity(item), item);
      }
      return [...byIdentity.values()].sort((a, b) => a.tag.localeCompare(b.tag) || a.tag_index - b.tag_index);
    }

    function tagsForSource(tags, sourceGroup) {
      const source = String(sourceGroup || "").toUpperCase();
      const exact = source ? tags.filter(tag => String(tag.source_group || "").toUpperCase() === source) : [];
      return exact.length ? exact : tags;
    }

    function enrichRows(rows, tags, sourceGroup = "") {
      const sourceTags = tagsForSource(tags, sourceGroup);
      const map = new Map(sourceTags.map(tag => [tag.tag_index, tag]));
      return rows.map(row => {
        const found = map.get(row.tag_index);
        const tag = found ? found.tag : String(row.tag_index);
        const signal = tag.replace(/^\[[^\]]+\]/, "").replace(/^MOD\d+_/, "");
        const module = (tag.match(/MOD\d+/) || [t("noModule")])[0];
        return {
          ...row,
          tag,
          tag_key: tag,
          group: found ? found.group : t("noGroup"),
          source_group: found ? found.source_group : sourceGroup,
          module,
          signal
        };
      });
    }

    function parseFloatFile(buffer, selectedIndexes, sampleStep, progressEvery = 250000) {
      const bytes = new Uint8Array(buffer);
      const view = new DataView(buffer);
      const offset = findRecordsOffset(bytes);
      if (offset < 0) return { rows: [], count: 0 };
      const count = Math.max(0, Math.floor((bytes.length - offset) / FLOAT_RECORD_LEN));
      const selected = new Set(selectedIndexes);
      const seenByTag = new Map();
      const rows = [];

      for (let i = 0; i < count; i += 1) {
        let start = offset + i * FLOAT_RECORD_LEN;
        if ([10, 13, 32].includes(bytes[start])) start += 1;
        const record = bytes.slice(start, start + FLOAT_RECORD_LEN);
        const tagText = decoderAscii.decode(record.slice(19, 24)).trim();
        const tagIndex = Number(tagText);
        if (!Number.isFinite(tagIndex)) continue;
        if (selected.size && !selected.has(tagIndex)) continue;
        const seen = seenByTag.get(tagIndex) || 0;
        seenByTag.set(tagIndex, seen + 1);
        if (seen % sampleStep !== 0) continue;
        const timestamp = parseTimestamp(record);
        if (!timestamp) continue;
        const value = view.getFloat64(start + 24, true);
        if (!Number.isFinite(value)) continue;
        rows.push({
          timestamp,
          tag_index: tagIndex,
          value,
          status: decoderLatin1.decode(record.slice(32, 33)).trim()
        });
        if (i > 0 && i % progressEvery === 0) setStatus(t("readingRecords", formatNumber(i), formatNumber(count)));
      }
      return { rows, count };
    }

    function parseStringFile(buffer, sampleStep) {
      const bytes = new Uint8Array(buffer);
      const offset = findRecordsOffset(bytes);
      if (offset < 0) return { rows: [], count: 0 };
      const count = Math.max(0, Math.floor((bytes.length - offset) / STRING_RECORD_LEN));
      const seenByTag = new Map();
      const rows = [];

      for (let i = 0; i < count; i += 1) {
        let start = offset + i * STRING_RECORD_LEN;
        if ([10, 13, 32].includes(bytes[start])) start += 1;
        const record = bytes.slice(start, start + STRING_RECORD_LEN);
        const tagIndex = Number(decoderAscii.decode(record.slice(19, 24)).trim());
        if (!Number.isFinite(tagIndex)) continue;
        const seen = seenByTag.get(tagIndex) || 0;
        seenByTag.set(tagIndex, seen + 1);
        if (seen % sampleStep !== 0) continue;
        const timestamp = parseTimestamp(record);
        if (!timestamp) continue;
        const value = decoderLatin1.decode(record.slice(24, 106)).replace(/\x00/g, "").trim();
        if (value) rows.push({ timestamp, tag_index: tagIndex, value, status: decoderLatin1.decode(record.slice(106, 107)).trim() });
      }
      return { rows, count };
    }

    function splitTableLine(line) {
      if (line.includes(";")) return line.split(";");
      if (line.includes("\t")) return line.split("\t");
      if (line.includes("|")) return line.split("|");
      return line.split(",");
    }

    function parseTable(buffer, maxRows = 10000) {
      const text = bytesToText(buffer);
      const lines = text.split(/\r?\n/).filter(Boolean).slice(0, maxRows + 1);
      if (!lines.length) return [];
      const headers = splitTableLine(lines[0]).map((item, index) => item.trim() || `col_${index + 1}`);
      return lines.slice(1).map(line => {
        const parts = splitTableLine(line);
        const row = {};
        headers.forEach((header, index) => {
          const raw = (parts[index] || "").trim();
          const numeric = Number(raw.replace(",", "."));
          row[header] = raw !== "" && Number.isFinite(numeric) ? numeric : raw;
        });
        return row;
      });
    }

    function selectedCheckboxValues(container) {
      return [...container.querySelectorAll("input:checked")].map(input => input.value);
    }

    function rememberSelectedGroups() {
      const visibleGroups = new Set([...els.groups.querySelectorAll("input")].map(input => input.value));
      const next = new Set([...state.selectedGroups].filter(group => !visibleGroups.has(group)));
      selectedCheckboxValues(els.groups).forEach(group => next.add(group));
      state.selectedGroups = next;
      state.groupSelectionReady = true;
    }

    function rememberSelectedTags() {
      els.tags.querySelectorAll("input").forEach(input => {
        if (input.checked) state.selectedTags.add(input.value);
        else state.selectedTags.delete(input.value);
      });
    }

    function tagsInGroups(groups) {
      const active = new Set(groups);
      return new Set(state.tags.filter(tag => active.has(tag.group)).map(tag => tag.tag));
    }

    function keepOnlyTagsInGroups(groups) {
      const allowedTags = tagsInGroups(groups);
      state.selectedTags.forEach(tag => {
        if (!allowedTags.has(tag)) state.selectedTags.delete(tag);
      });
    }

    async function selectAllGroups(selectAll) {
      const groups = [...new Set(state.tags.map(tag => tag.group))].sort();
      state.selectedGroups = new Set(selectAll ? groups : []);
      state.groupSelectionReady = true;
      if (!selectAll) state.selectedTags.clear();
      else keepOnlyTagsInGroups(groups);
      refreshTagControls();
      await applyFloatSelection();
    }

    async function applyGroupSelection() {
      rememberSelectedGroups();
      keepOnlyTagsInGroups(state.selectedGroups);
      refreshTagControls();
      await applyFloatSelection();
    }

    async function selectVisibleTags(selectAll) {
      if (selectAll) state.selectedTags.clear();
      els.tags.querySelectorAll("input").forEach(input => {
        input.checked = selectAll;
        if (selectAll) state.selectedTags.add(input.value);
        else state.selectedTags.delete(input.value);
      });
      await applyFloatSelection();
    }

    function resetFloatCache() {
      state.floatCache = {
        fileIndexesKey: "",
        sampleStep: null,
        buffers: new Map(),
        fileRecordCounts: new Map(),
        recordCount: 0,
        rows: [],
        loadedIndexes: new Set()
      };
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function renderCheckboxes(container, values, selectedValues) {
      const selected = new Set(selectedValues);
      container.innerHTML = values.map(value => {
        const item = typeof value === "object" ? value : { value, label: value, title: value };
        const safeValue = escapeHtml(item.value);
        const safeLabel = escapeHtml(item.label);
        const safeTitle = escapeHtml(item.title || item.label || item.value);
        const checked = selected.has(item.value) ? "checked" : "";
        return `<label title="${safeTitle}"><input type="checkbox" value="${safeValue}" ${checked}> <span title="${safeTitle}">${safeLabel}</span></label>`;
      }).join("");
    }

    function optionHtml(value, label, title = label) {
      return `<option value="${escapeHtml(value)}" title="${escapeHtml(title)}">${escapeHtml(label)}</option>`;
    }

    function updateSelectTooltip(select) {
      const selected = [...select.selectedOptions].map(option => option.textContent.trim()).filter(Boolean);
      const fallback = [...select.options].map(option => option.textContent.trim()).filter(Boolean);
      select.title = (selected.length ? selected : fallback).join("\n");
    }

    function refreshTagControls() {
      const search = els.search.value.trim().toLowerCase();
      const allGroups = [...new Set(state.tags.map(tag => tag.group))].sort();
      if (!state.groupSelectionReady) {
        state.selectedGroups = new Set(allGroups);
        state.groupSelectionReady = true;
      }

      const matchingTags = search
        ? state.tags.filter(tag => tag.tag.toLowerCase().includes(search) || tag.group.toLowerCase().includes(search))
        : state.tags;
      const activeGroups = allGroups.filter(group => state.selectedGroups.has(group));
      const groupOptions = allGroups.map(group => {
        const total = state.tags.filter(tag => tag.group === group).length;
        const visible = matchingTags.filter(tag => tag.group === group).length;
        const countLabel = search ? t("groupItemsVisible", visible, total) : t("groupItems", total);
        return {
          value: group,
          label: `${group} (${countLabel})`,
          title: t("groupTitle", group, countLabel)
        };
      });
      renderCheckboxes(els.groups, groupOptions, activeGroups);

      let filtered = matchingTags.filter(tag => activeGroups.includes(tag.group));
      const defaults = filtered.filter(tag => /SPD_R|MILEPOST|ODOM_MILES/.test(tag.tag)).slice(0, 6).map(tag => tag.tag);
      if (!state.selectedTags.size) {
        (defaults.length ? defaults : filtered.slice(0, 6).map(tag => tag.tag)).forEach(tag => state.selectedTags.add(tag));
      }
      renderCheckboxes(els.tags, filtered.slice(0, 500).map(tag => ({
        value: tag.tag,
        label: tag.tag,
        title: `${tag.tag} | Grupo: ${tag.group}`
      })), [...state.selectedTags]);
    }

    async function loadSelectedTagFile() {
      const selectedTagFiles = selectedFileIndexes(els.tagFile)
        .map(index => state.files[index])
        .filter(Boolean);
      if (!selectedTagFiles.length) {
        state.tags = [];
        state.selectedTags.clear();
        state.selectedGroups.clear();
        state.groupSelectionReady = false;
        refreshTagControls();
        return;
      }
      const byIdentity = new Map();
      for (const fileEntry of selectedTagFiles) {
        const buffer = await fileEntry.file.arrayBuffer();
        parseTagFile(buffer).forEach(tag => byIdentity.set(tagIdentity(tag), tag));
      }
      state.tags = [...byIdentity.values()].sort((a, b) => a.tag.localeCompare(b.tag) || a.tag_index - b.tag_index);
      state.selectedTags.clear();
      state.selectedGroups.clear();
      state.groupSelectionReady = false;
      refreshTagControls();
    }

    function updateFileSelects() {
      els.mainFile.innerHTML = state.files.map((entry, index) => {
        const label = `${entry.file.name} | ${entry.kind} | ${(entry.file.size / 1024 / 1024).toFixed(1)} MB`;
        return optionHtml(index, label, label);
      }).join("");
      const tagOptions = state.files
        .map((entry, index) => ({ entry, index }))
        .filter(item => item.entry.kind === "Tagname DAT");
      els.tagFile.innerHTML = tagOptions.length
        ? tagOptions.map(item => {
          const label = `${item.entry.file.name} | ${item.entry.kind} | ${(item.entry.file.size / 1024 / 1024).toFixed(1)} MB`;
          return optionHtml(item.index, label, label);
        }).join("")
        : optionHtml("", t("noTagname"));
      const floatIndexes = state.files
        .map((entry, index) => entry.kind === "Float DAT" ? index : null)
        .filter(Number.isFinite);
      [...els.mainFile.options].forEach(option => {
        option.selected = floatIndexes.length ? floatIndexes.includes(Number(option.value)) : option.index === 0;
      });
      [...els.tagFile.options].forEach(option => {
        option.selected = tagOptions.some(item => item.index === Number(option.value));
      });
      updateSelectTooltip(els.mainFile);
      updateSelectTooltip(els.tagFile);
    }

    function renderMetrics(file, kind, records, points) {
      els.metricFile.textContent = typeof file === "string" ? file : (file ? basename(file.name) : "-");
      els.metricKind.textContent = kind || "-";
      els.metricRecords.textContent = records === null ? "-" : formatNumber(records);
      els.metricPoints.textContent = points === null ? "-" : formatNumber(points);
    }

    function renderTable(rows) {
      els.chart.innerHTML = "";
      if (!rows.length) {
        els.table.innerHTML = `<p class='muted'>${t("noRows")}</p>`;
        return;
      }
      const columns = Object.keys(rows[0]).slice(0, 12);
      const htmlRows = rows.slice(0, 2000).map(row => `<tr>${columns.map(col => {
        const value = row[col] instanceof Date ? row[col].toLocaleString(currentLocale()) : row[col];
        return `<td>${String(value ?? "")}</td>`;
      }).join("")}</tr>`).join("");
      els.table.innerHTML = `<div class="table-wrap"><table><thead><tr>${columns.map(col => `<th>${col}</th>`).join("")}</tr></thead><tbody>${htmlRows}</tbody></table></div>`;
    }

    function renderSummary(rows) {
      if (!rows.length || !("value" in rows[0])) {
        els.summary.innerHTML = "";
        return;
      }

      const byTag = new Map();
      rows.forEach(row => {
        if (!Number.isFinite(row.value)) return;
        const key = row.tag || String(row.tag_index || "Item");
        const current = byTag.get(key) || {
          tag: key,
          min: row.value,
          max: row.value,
          sum: 0,
          count: 0,
          avgSum: 0,
          avgCount: 0,
          start: row.timestamp,
          end: row.timestamp
        };
        current.min = Math.min(current.min, row.value);
        current.max = Math.max(current.max, row.value);
        current.sum += row.value;
        current.count += 1;
        if (!els.ignoreNonPositiveAverage.checked || row.value > 0) {
          current.avgSum += row.value;
          current.avgCount += 1;
        }
        if (row.timestamp < current.start) current.start = row.timestamp;
        if (row.timestamp > current.end) current.end = row.timestamp;
        byTag.set(key, current);
      });

      const summaryRows = [...byTag.values()].map(item => ({
        ...item,
        average: item.avgCount ? item.avgSum / item.avgCount : null
      }));
      const direction = state.summarySort.direction === "asc" ? 1 : -1;
      summaryRows.sort((a, b) => {
        const field = state.summarySort.field;
        const av = a[field];
        const bv = b[field];
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;
        if (typeof av === "string") return av.localeCompare(String(bv)) * direction;
        if (av instanceof Date) return (av - bv) * direction;
        return (av - bv) * direction;
      });

      const sortMark = field => {
        if (state.summarySort.field !== field) return "";
        return state.summarySort.direction === "asc" ? " ▲" : " ▼";
      };

      const rowsHtml = summaryRows
        .map(item => `
          <tr class="summary-row ${state.chartFocusTags.has(item.tag) ? "selected" : ""} ${state.focusedSummaryTag === item.tag ? "focused" : ""}" data-summary-tag="${encodeURIComponent(item.tag)}">
            <td>${item.tag}</td>
            <td>${item.start instanceof Date ? item.start.toLocaleString(currentLocale()) : ""}</td>
            <td>${item.end instanceof Date ? item.end.toLocaleString(currentLocale()) : ""}</td>
            <td>${item.min.toLocaleString(currentLocale(), { maximumFractionDigits: 4 })}</td>
            <td>${item.max.toLocaleString(currentLocale(), { maximumFractionDigits: 4 })}</td>
            <td>${item.average === null ? "-" : item.average.toLocaleString(currentLocale(), { maximumFractionDigits: 4 })}</td>
            <td>${formatNumber(item.count)}</td>
          </tr>
        `)
        .join("");

      els.summary.innerHTML = `
        <div class="row summary-title">
          <h2>${t("periodSummary")}</h2>
          <button class="secondary small-button" id="showFocusedSummary" type="button">${t("showFocused")}</button>
          <button class="secondary small-button" id="clearSummarySelection" type="button">${t("clearSelection")}</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th><button class="sort-header" data-summary-sort="tag" type="button">${t("columnItem")}${sortMark("tag")}</button></th>
                <th><button class="sort-header" data-summary-sort="start" type="button">${t("columnStart")}${sortMark("start")}</button></th>
                <th><button class="sort-header" data-summary-sort="end" type="button">${t("columnEnd")}${sortMark("end")}</button></th>
                <th><button class="sort-header" data-summary-sort="min" type="button">${t("columnMin")}${sortMark("min")}</button></th>
                <th><button class="sort-header" data-summary-sort="max" type="button">${t("columnMax")}${sortMark("max")}</button></th>
                <th><button class="sort-header" data-summary-sort="average" type="button">${t("columnAverage")}${sortMark("average")}</button></th>
                <th><button class="sort-header" data-summary-sort="count" type="button">${t("columnPoints")}${sortMark("count")}</button></th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <p class="muted">${els.ignoreNonPositiveAverage.checked ? t("averageWithoutNonPositive") : t("averageAllValues")}</p>
      `;
    }

    function chartLegendLayout(traceCount) {
      const mode = els.legendMode.value;
      const showSideLegend = mode === "side" || (mode === "auto" && traceCount <= 14);
      if (!showSideLegend) {
        return {
          showlegend: false,
          margin: { t: 24, r: 20, b: 60, l: 70 }
        };
      }
      return {
        showlegend: true,
        margin: { t: 24, r: 260, b: 60, l: 70 },
        legend: {
          orientation: "v",
          x: 1.02,
          xanchor: "left",
          y: 1,
          yanchor: "top",
          font: { size: 10 },
          bgcolor: "rgba(255,255,255,0.88)",
          bordercolor: "#dbe2ea",
          borderwidth: 1,
          itemwidth: 30
        }
      };
    }

    function refreshCurrentPlot() {
      const entries = selectedMainEntries("Float DAT");
      if (entries.length && state.floatCache.rows.length) {
        renderActiveFloatRows(entries, state.floatCache.recordCount);
      } else if (state.rows.length && els.mode.value !== "table") {
        renderPlot(state.rows, els.mode.value);
      }
    }

    function setLegendMode(mode) {
      els.legendMode.value = mode;
      els.legendToggle.querySelectorAll("[data-legend-mode]").forEach(button => {
        const active = button.dataset.legendMode === mode;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
      refreshCurrentPlot();
    }

    async function showOnlySummaryTag(tag) {
      if (!tag) return;
      state.focusedSummaryTag = tag;
      state.chartFocusTags.clear();
      state.chartFocusTags.add(tag);
      refreshCurrentPlot();
    }

    function toggleSummaryTagSelection(tag) {
      if (!tag) return;
      state.focusedSummaryTag = tag;
      if (state.chartFocusTags.has(tag)) {
        state.chartFocusTags.delete(tag);
      } else {
        state.chartFocusTags.add(tag);
      }
      refreshCurrentPlot();
    }

    function renderPlot(rows, mode) {
      els.table.innerHTML = "";
      if (!rows.length) {
        Plotly.purge(els.chart);
        els.chart.innerHTML = `<p class='muted'>${t("noPoints")}</p>`;
        return;
      }

      if (mode === "heatmap") {
        const tags = [...new Set(rows.map(row => row.tag))];
        const times = [...new Set(rows.map(row => row.timestamp.toISOString()))];
        const sums = new Map();
        const counts = new Map();
        rows.forEach(row => {
          const minute = row.timestamp.toISOString().slice(0, 16);
          const key = `${row.tag}|${minute}`;
          sums.set(key, (sums.get(key) || 0) + row.value);
          counts.set(key, (counts.get(key) || 0) + 1);
        });
        const x = [...new Set([...sums.keys()].map(key => key.split("|")[1]))].sort();
        const z = tags.map(tag => x.map(minute => {
          const key = `${tag}|${minute}`;
          return counts.has(key) ? sums.get(key) / counts.get(key) : null;
        }));
        Plotly.newPlot(els.chart, [{ type: "heatmap", x, y: tags, z, colorscale: "Viridis" }], {
          margin: { t: 24, r: 20, b: 60, l: 180 },
          xaxis: { title: t("dateTimeAxis") },
          yaxis: { title: t("tagAxis"), automargin: true }
        }, { responsive: true });
        return;
      }

      const traces = [...new Set(rows.map(row => row.tag))].map(tag => {
        const data = rows.filter(row => row.tag === tag);
        return {
          type: "scatter",
          mode: mode === "points" ? "markers" : "lines",
          name: tag,
          x: data.map(row => row.timestamp),
          y: data.map(row => row.value),
          text: data.map(row => `${t("hoverStatus")}: ${row.status || ""}`),
          hovertemplate: `%{x}<br>%{fullData.name}<br>${t("hoverValue")}: %{y}<br>%{text}<extra></extra>`
        };
      });
      Plotly.newPlot(els.chart, traces, {
        ...chartLegendLayout(traces.length),
        xaxis: { title: t("dateTimeAxis") },
        yaxis: { title: t("valueAxis") }
      }, { responsive: true });
    }

    function selectedTagsForSource(sourceGroup = "") {
      const selected = new Set(state.selectedTags);
      return tagsForSource(state.tags, sourceGroup).filter(tag => selected.has(tag.tag));
    }

    function selectedTagIndexes(sourceGroup = "") {
      return [...new Set(selectedTagsForSource(sourceGroup).map(tag => tag.tag_index).filter(Number.isFinite))];
    }

    function renderActiveFloatRows(entries, recordCount) {
      const activeTags = new Set(state.selectedTags);
      const summaryRows = state.floatCache.rows
        .filter(row => activeTags.has(row.tag_key || row.tag))
        .sort((a, b) => a.timestamp - b.timestamp);
      const availableSummaryTags = new Set(summaryRows.map(row => row.tag_key || row.tag));
      state.chartFocusTags.forEach(tag => {
        if (!availableSummaryTags.has(tag)) state.chartFocusTags.delete(tag);
      });
      const chartRows = state.chartFocusTags.size
        ? summaryRows.filter(row => state.chartFocusTags.has(row.tag_key || row.tag))
        : summaryRows;
      const rows = chartRows;
      state.rows = rows;
      state.summaryRows = summaryRows;
      renderMetrics(fileListLabel(entries), "Float DAT", recordCount, rows.length);
      if (els.mode.value === "table") renderTable(rows);
      else renderPlot(rows, els.mode.value);
      renderSummary(summaryRows);
      return rows.length;
    }

    async function applyFloatSelection({ forceReload = false } = {}) {
      rememberSelectedTags();
      const entries = selectedMainEntries("Float DAT");
      if (!entries.length) return false;

      const sampleStep = Math.max(1, Number(els.sampleStep.value || 1));
      const selectedIndexes = entries.flatMap(item => selectedTagIndexes(sourceGroupFromName(item.entry.file.name)));
      const token = ++state.renderToken;
      const fileIndexesKey = entries.map(item => item.index).sort((a, b) => a - b).join("|");

      if (!selectedIndexes.length) {
        state.rows = [];
        state.summaryRows = [];
        renderMetrics(fileListLabel(entries), "Float DAT", state.floatCache.recordCount || null, 0);
        renderTable([]);
        renderSummary([]);
        setStatus(t("selectAtLeastOneItem"));
        return true;
      }

      const cacheChanged =
        state.floatCache.fileIndexesKey !== fileIndexesKey ||
        state.floatCache.sampleStep !== sampleStep;

      if (forceReload || cacheChanged) {
        resetFloatCache();
        state.floatCache.fileIndexesKey = fileIndexesKey;
        state.floatCache.sampleStep = sampleStep;
      }

      const missingSelections = entries.flatMap(item => {
        const sourceGroup = sourceGroupFromName(item.entry.file.name);
        return selectedTagIndexes(sourceGroup)
          .filter(index => !state.floatCache.loadedIndexes.has(`${item.index}|${index}`))
          .map(index => ({ item, sourceGroup, index }));
      });
      if (missingSelections.length) {
        setStatus(t("loadingItems", missingSelections.length, entries.length));
        await new Promise(requestAnimationFrame);
        if (token !== state.renderToken) return true;
        for (const item of entries) {
          const sourceGroup = sourceGroupFromName(item.entry.file.name);
          const fileMissingIndexes = selectedTagIndexes(sourceGroup).filter(index => !state.floatCache.loadedIndexes.has(`${item.index}|${index}`));
          if (!fileMissingIndexes.length) continue;
          if (!state.floatCache.buffers.has(item.index)) {
            state.floatCache.buffers.set(item.index, await item.entry.file.arrayBuffer());
          }
          if (token !== state.renderToken) return true;
          const parsed = parseFloatFile(state.floatCache.buffers.get(item.index), fileMissingIndexes, sampleStep);
          const enriched = enrichRows(parsed.rows, state.tags, sourceGroup).map(row => ({
            ...row,
            source_file: basename(item.entry.file.name)
          }));
          state.floatCache.rows.push(...enriched);
          state.floatCache.fileRecordCounts.set(item.index, parsed.count);
          fileMissingIndexes.forEach(index => state.floatCache.loadedIndexes.add(`${item.index}|${index}`));
        }
        state.floatCache.recordCount = [...state.floatCache.fileRecordCounts.values()].reduce((sum, count) => sum + count, 0);
      }

      if (token !== state.renderToken) return true;
      const points = renderActiveFloatRows(entries, state.floatCache.recordCount);
      setStatus(t("readyPoints", formatNumber(points)));
      return true;
    }

    function rowsToCsv(rows) {
      if (!rows.length) return "";
      const columns = Object.keys(rows[0]);
      const escape = value => {
        const text = value instanceof Date ? value.toISOString() : String(value ?? "");
        return `"${text.replace(/"/g, '""')}"`;
      };
      return [columns.join(","), ...rows.map(row => columns.map(col => escape(row[col])).join(","))].join("\n");
    }

    function downloadCsv() {
      const csv = rowsToCsv(state.rows);
      if (!csv) return;
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "dados_filtrados.csv";
      link.click();
      URL.revokeObjectURL(url);
    }

    async function renderDashboard() {
      rememberSelectedTags();
      const selectedEntries = selectedMainEntries();
      if (!selectedEntries.length) {
        setStatus(t("selectMainFiles"), true);
        return;
      }

      setStatus(t("loadingFile"));
      const sampleStep = Math.max(1, Number(els.sampleStep.value || 1));
      const floatEntries = selectedEntries.filter(item => item.entry.kind === "Float DAT");
      const nonFloatEntries = selectedEntries.filter(item => item.entry.kind !== "Float DAT");

      if (floatEntries.length && !nonFloatEntries.length) {
        setStatus(t("readingFloat"));
        resetFloatCache();
        state.floatCache.fileIndexesKey = floatEntries.map(item => item.index).sort((a, b) => a - b).join("|");
        state.floatCache.sampleStep = sampleStep;
        await applyFloatSelection({ forceReload: false });
        return;
      }

      if (selectedEntries.every(item => item.entry.kind === "Tagname DAT")) {
        const byIdentity = new Map();
        for (const item of selectedEntries) {
          const buffer = await item.entry.file.arrayBuffer();
          parseTagFile(buffer).forEach(tag => byIdentity.set(tagIdentity(tag), tag));
        }
        const tags = [...byIdentity.values()].sort((a, b) => a.tag.localeCompare(b.tag) || a.tag_index - b.tag_index);
        state.rows = tags;
        state.summaryRows = [];
        renderMetrics(fileListLabel(selectedEntries), "Tagname DAT", tags.length, tags.length);
        renderTable(tags);
        renderSummary([]);
        setStatus(t("tagTableLoaded"));
        return;
      }

      if (selectedEntries.every(item => item.entry.kind === "String DAT")) {
        let recordCount = 0;
        let rows = [];
        for (const item of selectedEntries) {
          const parsed = parseStringFile(await item.entry.file.arrayBuffer(), sampleStep);
          recordCount += parsed.count;
          rows.push(...enrichRows(parsed.rows, state.tags, sourceGroupFromName(item.entry.file.name)).map(row => ({
            ...row,
            source_file: basename(item.entry.file.name)
          })));
        }
        state.rows = rows;
        state.summaryRows = [];
        const search = els.search.value.trim().toLowerCase();
        if (search) state.rows = state.rows.filter(row => String(row.value).toLowerCase().includes(search) || String(row.tag).toLowerCase().includes(search));
        renderMetrics(fileListLabel(selectedEntries), "String DAT", recordCount, state.rows.length);
        renderTable(state.rows.sort((a, b) => a.timestamp - b.timestamp));
        renderSummary([]);
        setStatus(t("textDataLoaded"));
        return;
      }

      if (selectedEntries.every(item => item.entry.kind === "CSV" || item.entry.kind === "TXT")) {
        let rows = [];
        for (const item of selectedEntries) {
          rows.push(...parseTable(await item.entry.file.arrayBuffer()).map(row => ({
            ...row,
            source_file: basename(item.entry.file.name)
          })));
        }
        state.rows = rows;
        state.summaryRows = [];
        renderMetrics(fileListLabel(selectedEntries), "CSV/TXT", state.rows.length, state.rows.length);
        renderTable(state.rows);
        renderSummary([]);
        setStatus(t("tableLoaded"));
        return;
      }

      state.rows = [];
      state.summaryRows = [];
      renderMetrics(fileListLabel(selectedEntries), t("mixedKind"), null, 0);
      renderTable([]);
      renderSummary([]);
      setStatus(t("selectSameType"), true);
    }

    els.files.addEventListener("change", async () => {
      state.files = [...els.files.files].map(file => ({ file, kind: detectKind(file.name) }));
      resetFloatCache();
      updateFileSelects();
      await loadSelectedTagFile();
      setStatus(t("filesCount", state.files.length));
    });

    els.mainFile.addEventListener("change", () => {
      updateSelectTooltip(els.mainFile);
      resetFloatCache();
      state.rows = [];
      state.summaryRows = [];
      state.focusedSummaryTag = "";
      state.chartFocusTags.clear();
      renderMetrics(null, null, null, null);
      renderSummary([]);
    });
    els.tagFile.addEventListener("change", async () => {
      updateSelectTooltip(els.tagFile);
      resetFloatCache();
      state.focusedSummaryTag = "";
      state.chartFocusTags.clear();
      await loadSelectedTagFile();
    });
    els.mode.addEventListener("change", () => {
      refreshCurrentPlot();
    });
    els.legendMode.addEventListener("change", () => {
      setLegendMode(els.legendMode.value);
    });
    els.legendToggle.addEventListener("click", event => {
      const button = event.target.closest("[data-legend-mode]");
      if (!button) return;
      setLegendMode(button.dataset.legendMode);
    });
    els.search.addEventListener("input", refreshTagControls);
    els.groups.addEventListener("change", applyGroupSelection);
    els.selectAllGroups.addEventListener("click", async () => {
      await selectAllGroups(true);
    });
    els.clearGroups.addEventListener("click", async () => {
      await selectAllGroups(false);
    });
    els.tags.addEventListener("change", async () => {
      rememberSelectedTags();
      await applyFloatSelection();
    });
    els.selectAllTags.addEventListener("click", async () => {
      await selectVisibleTags(true);
    });
    els.clearTags.addEventListener("click", async () => {
      await selectVisibleTags(false);
    });
    els.sampleStep.addEventListener("change", async () => {
      resetFloatCache();
      await applyFloatSelection();
    });
    els.ignoreNonPositiveAverage.addEventListener("change", () => {
      renderSummary(state.summaryRows);
    });
    els.summary.addEventListener("click", event => {
      const button = event.target.closest("[data-summary-sort]");
      if (!button) return;
      const field = button.dataset.summarySort;
      if (state.summarySort.field === field) {
        state.summarySort.direction = state.summarySort.direction === "asc" ? "desc" : "asc";
      } else {
        state.summarySort.field = field;
        state.summarySort.direction = "asc";
      }
      renderSummary(state.summaryRows);
    });
    els.summary.addEventListener("click", async event => {
      if (event.target.closest("#showFocusedSummary")) {
        await showOnlySummaryTag(state.focusedSummaryTag);
        return;
      }
      if (event.target.closest("#clearSummarySelection")) {
        state.focusedSummaryTag = "";
        state.chartFocusTags.clear();
        refreshCurrentPlot();
        return;
      }
      if (event.target.closest("[data-summary-sort]")) return;
      const row = event.target.closest("[data-summary-tag]");
      if (!row) return;
      const tag = decodeURIComponent(row.dataset.summaryTag);
      if (event.ctrlKey || event.metaKey) {
        toggleSummaryTagSelection(tag);
        return;
      }
      state.focusedSummaryTag = state.focusedSummaryTag === tag ? "" : tag;
      renderSummary(state.summaryRows);
    });
    els.summary.addEventListener("dblclick", async event => {
      if (event.target.closest("[data-summary-sort]")) return;
      const row = event.target.closest("[data-summary-tag]");
      if (!row) return;
      await showOnlySummaryTag(decodeURIComponent(row.dataset.summaryTag));
    });
    els.render.addEventListener("click", renderDashboard);
    els.languageToggle.addEventListener("click", () => {
      setLanguage(state.language === "pt" ? "en" : "pt");
    });
    els.downloadCsv.addEventListener("click", downloadCsv);
    window.addEventListener("message", event => {
      if (!event.data || event.data.type !== "hub-language") return;
      setLanguage(event.data.language === "en" ? "en" : "pt");
    });
    translateStaticText();
    renderMetrics(null, null, null, null);



