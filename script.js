const STORAGE_KEY = "contaredes_data_v1";
const GENERAL_TYPE_ID = "type-general";

const DEFAULT_TYPES = [
  { id: "type-shorts", name: "Shorts" },
  { id: "type-reels", name: "Reels" },
  { id: "type-tiktok", name: "TikTok" },
  { id: "type-youtube-largo", name: "Videos largos YouTube" },
  { id: "type-telegram", name: "Telegram" },
  { id: "type-whatsapp", name: "WhatsApp" },
  { id: "type-publicaciones", name: "Publicaciones" },
  { id: "type-threads", name: "Threads" },
  { id: "type-kick", name: "Kick" },
  { id: "type-zoom", name: "Zoom" },
  { id: "type-carruseles", name: "Carruseles" },
  { id: "type-historias", name: "Historias" },
  { id: "type-otros", name: "Otros" }
];

const CHART_PALETTE = [
  "#0f766e",
  "#2563eb",
  "#f59e0b",
  "#dc2626",
  "#0ea5e9",
  "#14b8a6",
  "#8b5cf6",
  "#ef4444",
  "#84cc16",
  "#f97316",
  "#06b6d4",
  "#e11d48"
];

const state = {
  editingAccountId: null,
  editingTypeId: null,
  editingGroupKey: null,
  currentRecordCounts: {},
  charts: {},
  exportSelection: [],
  compareSelection: [],
  references: {
    stats: {
      day: getTodayValue(),
      week: getWeekInputValue(new Date()),
      month: getMonthInputValue(new Date())
    },
    compare: {
      day: getTodayValue(),
      week: getWeekInputValue(new Date()),
      month: getMonthInputValue(new Date())
    }
  }
};

const elements = {};
let data = loadData();

document.addEventListener("DOMContentLoaded", init);

function init() {
  cacheElements();
  bindEvents();
  applyTheme();
  setInitialControlValues();
  renderAll();
}

function cacheElements() {
  elements.sectionTitle = document.getElementById("sectionTitle");
  elements.currentDate = document.getElementById("currentDate");
  elements.darkModeToggle = document.getElementById("darkModeToggle");
  elements.navButtons = Array.from(document.querySelectorAll(".nav-btn"));
  elements.sections = Array.from(document.querySelectorAll(".section"));

  elements.dashboardToday = document.getElementById("dashboardToday");
  elements.dashboardWeek = document.getElementById("dashboardWeek");
  elements.dashboardMonth = document.getElementById("dashboardMonth");
  elements.dashboardAccounts = document.getElementById("dashboardAccounts");
  elements.dashboardRecords = document.getElementById("dashboardRecords");
  elements.dashboardPeriod = document.getElementById("dashboardPeriod");
  elements.dashboardAccountSummary = document.getElementById("dashboardAccountSummary");

  elements.exportScope = document.getElementById("exportScope");
  elements.exportSingleWrap = document.getElementById("exportSingleWrap");
  elements.exportSingleAccount = document.getElementById("exportSingleAccount");
  elements.exportMultipleWrap = document.getElementById("exportMultipleWrap");
  elements.exportMultipleAccounts = document.getElementById("exportMultipleAccounts");
  elements.exportButton = document.getElementById("exportButton");
  elements.importFileInput = document.getElementById("importFileInput");
  elements.importMode = document.getElementById("importMode");
  elements.importButton = document.getElementById("importButton");
  elements.ioFeedback = document.getElementById("ioFeedback");

  elements.accountForm = document.getElementById("accountForm");
  elements.accountName = document.getElementById("accountName");
  elements.accountFormTitle = document.getElementById("accountFormTitle");
  elements.accountCancelEdit = document.getElementById("accountCancelEdit");
  elements.accountsList = document.getElementById("accountsList");

  elements.typeForm = document.getElementById("typeForm");
  elements.typeName = document.getElementById("typeName");
  elements.typeFormTitle = document.getElementById("typeFormTitle");
  elements.typeCancelEdit = document.getElementById("typeCancelEdit");
  elements.typesList = document.getElementById("typesList");

  elements.recordAccount = document.getElementById("recordAccount");
  elements.recordDate = document.getElementById("recordDate");
  elements.recordCounters = document.getElementById("recordCounters");
  elements.recordTotal = document.getElementById("recordTotal");
  elements.recordSaveBtn = document.getElementById("recordSaveBtn");
  elements.recordResetBtn = document.getElementById("recordResetBtn");
  elements.recordCancelEdit = document.getElementById("recordCancelEdit");
  elements.recordEditBadge = document.getElementById("recordEditBadge");
  elements.recordsTableBody = document.getElementById("recordsTableBody");
  elements.recordFilterAccount = document.getElementById("recordFilterAccount");
  elements.recordFilterDate = document.getElementById("recordFilterDate");

  elements.goalForm = document.getElementById("goalForm");
  elements.goalAccount = document.getElementById("goalAccount");
  elements.goalTypeInputs = document.getElementById("goalsTypeInputs");
  elements.goalSubmitBtn = elements.goalForm.querySelector('button[type="submit"]');
  elements.goalsProgress = document.getElementById("goalsProgress");

  elements.statsPeriod = document.getElementById("statsPeriod");
  elements.statsReferenceContainer = document.getElementById("statsReferenceContainer");
  elements.statsAccount = document.getElementById("statsAccount");
  elements.statsTypeFilter = document.getElementById("statsTypeFilter");
  elements.statsTotals = document.getElementById("statsTotals");
  elements.bestDayCard = document.getElementById("bestDayCard");
  elements.worstDayCard = document.getElementById("worstDayCard");

  elements.comparePeriod = document.getElementById("comparePeriod");
  elements.compareReferenceContainer = document.getElementById("compareReferenceContainer");
  elements.compareAccounts = document.getElementById("compareAccounts");

  elements.dailyChart = document.getElementById("dailyChart");
  elements.weeklyChart = document.getElementById("weeklyChart");
  elements.monthlyChart = document.getElementById("monthlyChart");
  elements.compareChart = document.getElementById("compareChart");
}

function bindEvents() {
  elements.navButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveSection(button.dataset.section));
  });

  elements.darkModeToggle.addEventListener("click", () => {
    data.preferences.darkMode = !data.preferences.darkMode;
    saveData();
    applyTheme();
    renderTimeCharts();
    renderCompareChart();
  });

  elements.dashboardPeriod.addEventListener("change", renderDashboard);

  elements.exportScope.addEventListener("change", renderExportControls);
  elements.exportButton.addEventListener("click", exportData);
  elements.importButton.addEventListener("click", importData);
  elements.exportMultipleAccounts.addEventListener("change", (event) => {
    if (event.target.matches('input[type="checkbox"][name="exportAccount"]')) {
      state.exportSelection = Array.from(
        elements.exportMultipleAccounts.querySelectorAll('input[name="exportAccount"]:checked')
      ).map((checkbox) => checkbox.value);
    }
  });

  elements.accountForm.addEventListener("submit", handleAccountSubmit);
  elements.accountCancelEdit.addEventListener("click", resetAccountForm);
  elements.accountsList.addEventListener("click", handleAccountListActions);

  elements.typeForm.addEventListener("submit", handleTypeSubmit);
  elements.typeCancelEdit.addEventListener("click", resetTypeForm);
  elements.typesList.addEventListener("click", handleTypeListActions);

  elements.recordCounters.addEventListener("click", handleCounterAction);
  elements.recordSaveBtn.addEventListener("click", handleSaveRecord);
  elements.recordResetBtn.addEventListener("click", resetRecordCounters);
  elements.recordCancelEdit.addEventListener("click", exitRecordEditMode);
  elements.recordFilterAccount.addEventListener("change", renderRecordsTable);
  elements.recordFilterDate.addEventListener("input", renderRecordsTable);
  elements.recordsTableBody.addEventListener("click", handleRecordTableActions);

  elements.goalForm.addEventListener("submit", handleGoalSubmit);
  elements.goalAccount.addEventListener("change", () => {
    renderGoalInputs();
    renderGoalsProgress();
  });

  elements.statsPeriod.addEventListener("change", () => {
    renderStatsReferenceInput();
    renderStatsTotals();
  });
  elements.statsAccount.addEventListener("change", () => {
    renderStatsTotals();
    renderTimeCharts();
  });
  elements.statsTypeFilter.addEventListener("change", () => {
    renderStatsTotals();
    renderTimeCharts();
    renderCompareChart();
  });

  elements.comparePeriod.addEventListener("change", () => {
    renderCompareReferenceInput();
    renderCompareChart();
  });

  elements.compareAccounts.addEventListener("change", (event) => {
    if (event.target.matches('input[type="checkbox"][name="compareAccount"]')) {
      state.compareSelection = Array.from(
        elements.compareAccounts.querySelectorAll('input[name="compareAccount"]:checked')
      ).map((checkbox) => checkbox.value);
      renderCompareChart();
    }
  });
}

function setInitialControlValues() {
  elements.recordDate.value = getTodayValue();
  elements.recordFilterDate.value = "";
  elements.dashboardPeriod.value = "day";
  elements.statsPeriod.value = "day";
  elements.comparePeriod.value = "day";
}

function renderAll() {
  renderCurrentDate();
  renderAccountSelectors();
  renderTypeSelectors();
  renderAccountsList();
  renderTypesList();
  ensureCurrentRecordCounts();
  renderRecordCounters();
  renderRecordsTable();
  renderDashboard();
  renderExportControls();
  renderGoalInputs();
  renderGoalsProgress();
  renderStatsReferenceInput();
  renderStatsTotals();
  renderCompareReferenceInput();
  renderCompareAccounts();
  renderTimeCharts();
  renderCompareChart();
  updateAvailability();
}

function renderCurrentDate() {
  elements.currentDate.textContent = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function setActiveSection(sectionName) {
  elements.sections.forEach((section) => {
    section.classList.toggle("active", section.id === `section-${sectionName}`);
  });
  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === sectionName);
  });
  const active = elements.navButtons.find((button) => button.dataset.section === sectionName);
  if (active) {
    elements.sectionTitle.textContent = active.textContent;
  }
}

function applyTheme() {
  document.body.classList.toggle("dark", Boolean(data.preferences.darkMode));
  elements.darkModeToggle.textContent = data.preferences.darkMode ? "Modo claro" : "Modo oscuro";
}

function renderAccountSelectors() {
  const accountOptions = data.accounts.map((account) => ({ value: account.id, label: account.name }));

  populateSelect(elements.recordAccount, accountOptions, { emptyLabel: "Crea una cuenta primero" });
  populateSelect(elements.goalAccount, accountOptions, { emptyLabel: "Crea una cuenta primero" });
  populateSelect(elements.statsAccount, accountOptions, { includeAll: true, allLabel: "Todas las cuentas" });
  populateSelect(elements.recordFilterAccount, accountOptions, {
    includeAll: true,
    allLabel: "Todas las cuentas"
  });
  populateSelect(elements.exportSingleAccount, accountOptions, { emptyLabel: "No hay cuentas" });
}

function renderTypeSelectors() {
  const typeOptions = data.contentTypes.map((type) => ({ value: type.id, label: type.name }));
  populateSelect(elements.statsTypeFilter, typeOptions, { includeAll: true, allLabel: "Todos los tipos" });
}

function populateSelect(selectElement, options, config = {}) {
  const previousValue = selectElement.value;
  const includeAll = Boolean(config.includeAll);
  const allLabel = config.allLabel || "Todos";
  const emptyLabel = config.emptyLabel || "Sin elementos";

  selectElement.innerHTML = "";
  if (includeAll) {
    selectElement.append(new Option(allLabel, "all"));
  }
  if (!options.length && !includeAll) {
    const emptyOption = new Option(emptyLabel, "");
    emptyOption.selected = true;
    selectElement.append(emptyOption);
    selectElement.disabled = true;
    return;
  }
  options.forEach((option) => selectElement.append(new Option(option.label, option.value)));
  selectElement.disabled = false;

  const allowedValues = Array.from(selectElement.options).map((option) => option.value);
  if (allowedValues.includes(previousValue)) {
    selectElement.value = previousValue;
  } else if (includeAll) {
    selectElement.value = "all";
  } else if (options.length) {
    selectElement.value = options[0].value;
  }
}

function renderAccountsList() {
  if (!data.accounts.length) {
    elements.accountsList.innerHTML = '<li class="muted">No hay cuentas todavía.</li>';
    return;
  }
  elements.accountsList.innerHTML = data.accounts
    .map((account) => {
      return `
        <li>
          <span>${escapeHtml(account.name)}</span>
          <div class="item-actions">
            <button class="btn btn-secondary" data-action="edit-account" data-id="${account.id}" type="button">Editar</button>
            <button class="btn btn-danger" data-action="delete-account" data-id="${account.id}" type="button">Eliminar</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function handleAccountSubmit(event) {
  event.preventDefault();
  const name = sanitizeName(elements.accountName.value);
  if (!name) {
    return;
  }
  const duplicated = data.accounts.some((account) => {
    return account.name.toLowerCase() === name.toLowerCase() && account.id !== state.editingAccountId;
  });
  if (duplicated) {
    alert("Ya existe una cuenta con ese nombre.");
    return;
  }
  if (state.editingAccountId) {
    const account = data.accounts.find((item) => item.id === state.editingAccountId);
    if (account) {
      account.name = name;
      account.updatedAt = Date.now();
    }
  } else {
    data.accounts.push({ id: generateId(), name, createdAt: Date.now() });
  }
  saveData();
  resetAccountForm();
  renderAll();
}

function handleAccountListActions(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const accountId = button.dataset.id;
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) {
    return;
  }
  if (button.dataset.action === "edit-account") {
    state.editingAccountId = account.id;
    elements.accountName.value = account.name;
    elements.accountFormTitle.textContent = "Editar cuenta";
    elements.accountCancelEdit.hidden = false;
    return;
  }

  const confirmed = confirm(`Se eliminará la cuenta "${account.name}" con sus registros y objetivos. ¿Continuar?`);
  if (!confirmed) {
    return;
  }
  data.accounts = data.accounts.filter((item) => item.id !== accountId);
  data.records = data.records.filter((record) => record.accountId !== accountId);
  delete data.goals[accountId];
  state.compareSelection = state.compareSelection.filter((id) => id !== accountId);
  saveData();
  resetAccountForm();
  renderAll();
}

function resetAccountForm() {
  state.editingAccountId = null;
  elements.accountForm.reset();
  elements.accountFormTitle.textContent = "Nueva cuenta";
  elements.accountCancelEdit.hidden = true;
}

function renderTypesList() {
  if (!data.contentTypes.length) {
    elements.typesList.innerHTML = '<li class="muted">No hay tipos de contenido.</li>';
    return;
  }
  elements.typesList.innerHTML = data.contentTypes
    .map((type) => {
      return `
        <li>
          <span>${escapeHtml(type.name)}</span>
          <div class="item-actions">
            <button class="btn btn-secondary" data-action="edit-type" data-id="${type.id}" type="button">Editar</button>
            <button class="btn btn-danger" data-action="delete-type" data-id="${type.id}" type="button">Eliminar</button>
          </div>
        </li>
      `;
    })
    .join("");
}

function handleTypeSubmit(event) {
  event.preventDefault();
  const name = sanitizeName(elements.typeName.value);
  if (!name) {
    return;
  }
  const duplicated = data.contentTypes.some((type) => {
    return type.name.toLowerCase() === name.toLowerCase() && type.id !== state.editingTypeId;
  });
  if (duplicated) {
    alert("Ese tipo de contenido ya existe.");
    return;
  }
  if (state.editingTypeId) {
    const currentType = data.contentTypes.find((type) => type.id === state.editingTypeId);
    if (currentType) {
      currentType.name = name;
      currentType.updatedAt = Date.now();
    }
  } else {
    data.contentTypes.push({ id: generateId(), name, createdAt: Date.now() });
  }
  saveData();
  resetTypeForm();
  renderAll();
}

function handleTypeListActions(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const typeId = button.dataset.id;
  const currentType = data.contentTypes.find((type) => type.id === typeId);
  if (!currentType) {
    return;
  }

  if (button.dataset.action === "edit-type") {
    state.editingTypeId = currentType.id;
    elements.typeName.value = currentType.name;
    elements.typeFormTitle.textContent = "Editar tipo de contenido";
    elements.typeCancelEdit.hidden = false;
    return;
  }

  const confirmed = confirm(
    `Se eliminará el tipo "${currentType.name}" de registros y objetivos. ¿Continuar?`
  );
  if (!confirmed) {
    return;
  }

  data.contentTypes = data.contentTypes.filter((type) => type.id !== typeId);
  data.records = data.records.filter((record) => record.typeId !== typeId);
  Object.keys(data.goals).forEach((accountId) => {
    if (data.goals[accountId] && data.goals[accountId][typeId]) {
      delete data.goals[accountId][typeId];
    }
  });
  delete state.currentRecordCounts[typeId];
  saveData();
  resetTypeForm();
  renderAll();
}

function resetTypeForm() {
  state.editingTypeId = null;
  elements.typeForm.reset();
  elements.typeFormTitle.textContent = "Nuevo tipo de contenido";
  elements.typeCancelEdit.hidden = true;
}

function ensureCurrentRecordCounts() {
  const nextCounts = {};
  data.contentTypes.forEach((type) => {
    nextCounts[type.id] = Math.max(0, Number(state.currentRecordCounts[type.id]) || 0);
  });
  state.currentRecordCounts = nextCounts;
}

function resetRecordCounters() {
  state.currentRecordCounts = {};
  data.contentTypes.forEach((type) => {
    state.currentRecordCounts[type.id] = 0;
  });
  renderRecordCounters();
}

function renderRecordCounters() {
  if (!data.contentTypes.length) {
    elements.recordCounters.innerHTML = '<p class="muted">Agrega tipos de contenido para registrar producción.</p>';
    elements.recordTotal.textContent = "0";
    return;
  }
  ensureCurrentRecordCounts();
  elements.recordCounters.innerHTML = data.contentTypes
    .map((type) => {
      const value = state.currentRecordCounts[type.id] || 0;
      return `
        <div class="counter-row">
          <strong>${escapeHtml(type.name)}</strong>
          <button class="counter-btn" data-action="dec" data-type-id="${type.id}" type="button">-</button>
          <span class="counter-value">${value}</span>
          <button class="counter-btn" data-action="inc" data-type-id="${type.id}" type="button">+</button>
        </div>
      `;
    })
    .join("");
  elements.recordTotal.textContent = String(getCountsTotal(state.currentRecordCounts));
}

function handleCounterAction(event) {
  const button = event.target.closest("button[data-action][data-type-id]");
  if (!button) {
    return;
  }
  const typeId = button.dataset.typeId;
  if (!Object.prototype.hasOwnProperty.call(state.currentRecordCounts, typeId)) {
    state.currentRecordCounts[typeId] = 0;
  }
  if (button.dataset.action === "inc") {
    state.currentRecordCounts[typeId] += 1;
  } else {
    state.currentRecordCounts[typeId] = Math.max(0, state.currentRecordCounts[typeId] - 1);
  }
  renderRecordCounters();
}

function handleSaveRecord() {
  if (!data.accounts.length || !data.contentTypes.length) {
    alert("Necesitas al menos una cuenta y un tipo de contenido.");
    return;
  }
  const accountId = elements.recordAccount.value;
  const date = elements.recordDate.value;
  if (!accountId || !date) {
    alert("Selecciona una cuenta y una fecha.");
    return;
  }

  const counts = {};
  data.contentTypes.forEach((type) => {
    const value = Math.max(0, Number(state.currentRecordCounts[type.id]) || 0);
    if (value > 0) {
      counts[type.id] = value;
    }
  });
  if (!Object.keys(counts).length) {
    alert("Debes registrar al menos 1 contenido.");
    return;
  }

  const targetKey = getGroupKey(accountId, date);
  const replaceKey = state.editingGroupKey || targetKey;
  data.records = data.records.filter((record) => getGroupKey(record.accountId, record.date) !== replaceKey);

  Object.entries(counts).forEach(([typeId, quantity]) => {
    data.records.push({
      id: generateId(),
      accountId,
      date,
      typeId,
      quantity,
      createdAt: Date.now()
    });
  });

  saveData();
  exitRecordEditMode();
  renderAll();
}

function handleRecordTableActions(event) {
  const button = event.target.closest("button[data-action][data-group-key]");
  if (!button) {
    return;
  }
  const groupKey = button.dataset.groupKey;
  const group = getRecordGroupByKey(groupKey);
  if (!group) {
    return;
  }
  if (button.dataset.action === "edit-record") {
    state.editingGroupKey = group.key;
    elements.recordAccount.value = group.accountId;
    elements.recordDate.value = group.date;
    state.currentRecordCounts = {};
    data.contentTypes.forEach((type) => {
      state.currentRecordCounts[type.id] = group.counts[type.id] || 0;
    });
    elements.recordEditBadge.hidden = false;
    elements.recordEditBadge.textContent = `Editando: ${formatDate(group.date)}`;
    elements.recordSaveBtn.textContent = "Actualizar registro";
    elements.recordCancelEdit.hidden = false;
    renderRecordCounters();
    setActiveSection("records");
    return;
  }

  const confirmed = confirm("¿Eliminar este registro?");
  if (!confirmed) {
    return;
  }
  data.records = data.records.filter((record) => getGroupKey(record.accountId, record.date) !== group.key);
  saveData();
  if (state.editingGroupKey === group.key) {
    exitRecordEditMode();
  }
  renderAll();
}

function exitRecordEditMode() {
  state.editingGroupKey = null;
  elements.recordEditBadge.hidden = true;
  elements.recordSaveBtn.textContent = "Guardar registro";
  elements.recordCancelEdit.hidden = true;
  resetRecordCounters();
}

function renderRecordsTable() {
  const accountFilter = elements.recordFilterAccount.value || "all";
  const dateFilter = elements.recordFilterDate.value;
  const groups = buildRecordGroups(accountFilter, dateFilter);

  if (!groups.length) {
    elements.recordsTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="muted">No hay registros para ese filtro.</td>
      </tr>
    `;
    return;
  }

  elements.recordsTableBody.innerHTML = groups
    .map((group) => {
      return `
        <tr>
          <td>${escapeHtml(formatDate(group.date))}</td>
          <td>${escapeHtml(getAccountName(group.accountId))}</td>
          <td>${group.total}</td>
          <td>${escapeHtml(formatRecordDetail(group.counts))}</td>
          <td class="actions-cell">
            <button class="btn btn-secondary" data-action="edit-record" data-group-key="${group.key}" type="button">Editar</button>
            <button class="btn btn-danger" data-action="delete-record" data-group-key="${group.key}" type="button">Eliminar</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function buildRecordGroups(accountFilter = "all", dateFilter = "") {
  const groups = new Map();
  data.records.forEach((record) => {
    if (accountFilter !== "all" && record.accountId !== accountFilter) {
      return;
    }
    if (dateFilter && record.date !== dateFilter) {
      return;
    }
    const key = getGroupKey(record.accountId, record.date);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        accountId: record.accountId,
        date: record.date,
        counts: {},
        total: 0
      });
    }
    const group = groups.get(key);
    group.counts[record.typeId] = (group.counts[record.typeId] || 0) + record.quantity;
    group.total += record.quantity;
  });

  return Array.from(groups.values()).sort((left, right) => {
    if (left.date === right.date) {
      return left.accountId.localeCompare(right.accountId);
    }
    return left.date < right.date ? 1 : -1;
  });
}

function getRecordGroupByKey(groupKey) {
  return buildRecordGroups("all", "").find((group) => group.key === groupKey) || null;
}

function getGroupKey(accountId, date) {
  return `${accountId}::${date}`;
}

function formatRecordDetail(counts) {
  const parts = Object.entries(counts || {})
    .filter(([, value]) => Number(value) > 0)
    .map(([typeId, value]) => `${getTypeName(typeId)}: ${value}`);
  return parts.length ? parts.join(" | ") : "Sin detalle";
}

function renderDashboard() {
  const today = getTodayValue();
  const week = getWeekInputValue(new Date());
  const month = getMonthInputValue(new Date());

  elements.dashboardToday.textContent = String(getTotalForPeriod("day", today, "all", "all"));
  elements.dashboardWeek.textContent = String(getTotalForPeriod("week", week, "all", "all"));
  elements.dashboardMonth.textContent = String(getTotalForPeriod("month", month, "all", "all"));
  elements.dashboardAccounts.textContent = String(data.accounts.length);
  elements.dashboardRecords.textContent = String(data.records.length);

  if (!data.accounts.length) {
    elements.dashboardAccountSummary.innerHTML = '<p class="muted">Crea una cuenta para ver el resumen.</p>';
    return;
  }

  const period = elements.dashboardPeriod.value || "day";
  const reference = getCurrentReference(period);
  const rows = data.accounts
    .map((account) => ({
      id: account.id,
      name: account.name,
      total: getTotalForPeriod(period, reference, account.id, "all")
    }))
    .sort((left, right) => right.total - left.total);

  const maxTotal = Math.max(...rows.map((row) => row.total), 1);
  elements.dashboardAccountSummary.innerHTML = rows
    .map((row) => {
      const percentage = Math.round((row.total / maxTotal) * 100);
      return `
        <div class="account-summary-item">
          <div class="account-summary-row">
            <strong>${escapeHtml(row.name)}</strong>
            <span>${row.total}</span>
          </div>
          <div class="summary-track">
            <div class="summary-fill" style="width:${percentage}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderExportControls() {
  const scope = elements.exportScope.value || "all";
  elements.exportSingleWrap.hidden = scope !== "single";
  elements.exportMultipleWrap.hidden = scope !== "multiple";

  if (!data.accounts.length) {
    elements.exportMultipleAccounts.innerHTML = '<p class="muted">No hay cuentas para exportar.</p>';
    state.exportSelection = [];
    return;
  }

  const validIds = new Set(data.accounts.map((account) => account.id));
  state.exportSelection = state.exportSelection.filter((id) => validIds.has(id));
  if (!state.exportSelection.length) {
    state.exportSelection = data.accounts.map((account) => account.id);
  }

  if (scope === "multiple") {
    elements.exportMultipleAccounts.innerHTML = data.accounts
      .map((account) => {
        const checked = state.exportSelection.includes(account.id) ? "checked" : "";
        return `
          <label class="check-item">
            <input type="checkbox" name="exportAccount" value="${account.id}" ${checked}>
            <span>${escapeHtml(account.name)}</span>
          </label>
        `;
      })
      .join("");
  }
}

function getSelectedExportAccountIds() {
  const scope = elements.exportScope.value || "all";
  if (scope === "all") {
    return data.accounts.map((account) => account.id);
  }
  if (scope === "single") {
    return elements.exportSingleAccount.value ? [elements.exportSingleAccount.value] : [];
  }
  return state.exportSelection;
}

function exportData() {
  const selectedAccountIds = getSelectedExportAccountIds();
  if (!selectedAccountIds.length) {
    showIoFeedback("Selecciona al menos una cuenta para exportar.", "error");
    return;
  }

  const accountSet = new Set(selectedAccountIds);
  const payload = {
    meta: {
      app: "ContaRedes",
      version: 2,
      exportedAt: new Date().toISOString()
    },
    accounts: data.accounts.filter((account) => accountSet.has(account.id)).map((account) => ({ ...account })),
    contentTypes: data.contentTypes.map((type) => ({ ...type })),
    records: data.records
      .filter((record) => accountSet.has(record.accountId))
      .map((record) => ({ ...record })),
    goals: buildExportGoals(accountSet)
  };

  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  downloadJsonFile(payload, `contaredes-export-${stamp}.json`);
  showIoFeedback(`Exportación completada: ${selectedAccountIds.length} cuenta(s).`, "success");
}

function buildExportGoals(accountSet) {
  const goals = {};
  Object.entries(data.goals || {}).forEach(([accountId, accountGoals]) => {
    if (!accountSet.has(accountId)) {
      return;
    }
    goals[accountId] = {};
    Object.entries(accountGoals || {}).forEach(([typeId, target]) => {
      goals[accountId][typeId] = { ...target };
    });
  });
  return goals;
}

function downloadJsonFile(payload, fileName) {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function importData() {
  const file = elements.importFileInput.files[0];
  if (!file) {
    showIoFeedback("Selecciona un archivo JSON para importar.", "error");
    return;
  }

  let rawPayload;
  try {
    rawPayload = JSON.parse(await file.text());
  } catch (error) {
    showIoFeedback("El archivo no es un JSON válido.", "error");
    return;
  }

  const validation = validateImportPayload(rawPayload);
  if (!validation.ok) {
    showIoFeedback(validation.message, "error");
    return;
  }

  const incomingData = normalizeData(rawPayload);
  const mode = elements.importMode.value || "merge";

  if (mode === "replace") {
    const confirmed = confirm(
      "Se reemplazarán todos los datos actuales. Esta acción no se puede deshacer. ¿Continuar?"
    );
    if (!confirmed) {
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    data = incomingData;
    saveData();
    renderAll();
    showIoFeedback("Importación completada. Los datos fueron reemplazados.", "success");
    elements.importFileInput.value = "";
    return;
  }

  const summary = mergeImportedData(incomingData);
  saveData();
  renderAll();
  showIoFeedback(
    `Importación fusionada: +${summary.addedAccounts} cuentas, +${summary.addedRecords} entradas, ${summary.mergedRecords} entradas fusionadas.`,
    "success"
  );
  elements.importFileInput.value = "";
}

function validateImportPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return { ok: false, message: "La estructura del JSON no es válida." };
  }
  if (!Array.isArray(payload.accounts)) {
    return { ok: false, message: "Falta la lista de cuentas en el JSON." };
  }
  if (!Array.isArray(payload.contentTypes)) {
    return { ok: false, message: "Falta la lista de tipos de contenido en el JSON." };
  }
  if (!Array.isArray(payload.records)) {
    return { ok: false, message: "Falta la lista de registros en el JSON." };
  }

  const invalidAccount = payload.accounts.some((account) => !String(account?.name || "").trim());
  if (invalidAccount) {
    return { ok: false, message: "Hay cuentas sin nombre en el archivo importado." };
  }
  const invalidType = payload.contentTypes.some((type) => !String(type?.name || "").trim());
  if (invalidType) {
    return { ok: false, message: "Hay tipos de contenido inválidos en el archivo importado." };
  }
  const invalidRecord = payload.records.some((record) => {
    const accountId = record?.accountId || record?.cuentaId;
    const date = record?.date || record?.fecha;
    return !accountId || !date;
  });
  if (invalidRecord) {
    return { ok: false, message: "Hay registros con estructura inválida en el archivo importado." };
  }
  return { ok: true };
}

function mergeImportedData(incoming) {
  const summary = {
    addedAccounts: 0,
    addedRecords: 0,
    mergedRecords: 0
  };

  const accountMap = new Map(data.accounts.map((account) => [account.name.trim().toLowerCase(), account.id]));
  const typeMap = new Map(data.contentTypes.map((type) => [type.name.trim().toLowerCase(), type.id]));

  const accountIdMap = new Map();
  incoming.accounts.forEach((incomingAccount) => {
    const key = incomingAccount.name.trim().toLowerCase();
    if (accountMap.has(key)) {
      accountIdMap.set(incomingAccount.id, accountMap.get(key));
      return;
    }
    const newAccount = { id: generateId(), name: incomingAccount.name, createdAt: Date.now() };
    data.accounts.push(newAccount);
    accountMap.set(key, newAccount.id);
    accountIdMap.set(incomingAccount.id, newAccount.id);
    summary.addedAccounts += 1;
  });

  const typeIdMap = new Map();
  incoming.contentTypes.forEach((incomingType) => {
    const key = incomingType.name.trim().toLowerCase();
    if (typeMap.has(key)) {
      typeIdMap.set(incomingType.id, typeMap.get(key));
      return;
    }
    const newType = { id: generateId(), name: incomingType.name, createdAt: Date.now() };
    data.contentTypes.push(newType);
    typeMap.set(key, newType.id);
    typeIdMap.set(incomingType.id, newType.id);
  });

  const existingRecordMap = new Map();
  data.records.forEach((record) => {
    existingRecordMap.set(`${record.accountId}|${record.date}|${record.typeId}`, record);
  });

  incoming.records.forEach((incomingRecord) => {
    const mappedAccountId = accountIdMap.get(incomingRecord.accountId);
    const mappedTypeId = typeIdMap.get(incomingRecord.typeId);
    if (!mappedAccountId || !mappedTypeId) {
      return;
    }
    const quantity = Math.max(0, Number(incomingRecord.quantity) || 0);
    if (quantity === 0) {
      return;
    }
    const key = `${mappedAccountId}|${incomingRecord.date}|${mappedTypeId}`;
    const existing = existingRecordMap.get(key);
    if (existing) {
      existing.quantity += quantity;
      existing.updatedAt = Date.now();
      summary.mergedRecords += 1;
      return;
    }
    const newRecord = {
      id: generateId(),
      accountId: mappedAccountId,
      date: incomingRecord.date,
      typeId: mappedTypeId,
      quantity,
      createdAt: Date.now()
    };
    data.records.push(newRecord);
    existingRecordMap.set(key, newRecord);
    summary.addedRecords += 1;
  });

  Object.entries(incoming.goals || {}).forEach(([incomingAccountId, accountGoals]) => {
    const mappedAccountId = accountIdMap.get(incomingAccountId);
    if (!mappedAccountId || !accountGoals) {
      return;
    }
    if (!data.goals[mappedAccountId]) {
      data.goals[mappedAccountId] = {};
    }
    Object.entries(accountGoals).forEach(([incomingTypeId, incomingTarget]) => {
      const mappedTypeId = typeIdMap.get(incomingTypeId);
      if (!mappedTypeId) {
        return;
      }
      const current = data.goals[mappedAccountId][mappedTypeId] || { daily: 0, weekly: 0, monthly: 0 };
      data.goals[mappedAccountId][mappedTypeId] = {
        daily: Math.max(current.daily, Number(incomingTarget.daily) || 0),
        weekly: Math.max(current.weekly, Number(incomingTarget.weekly) || 0),
        monthly: Math.max(current.monthly, Number(incomingTarget.monthly) || 0)
      };
    });
  });

  return summary;
}

function showIoFeedback(message, type) {
  elements.ioFeedback.hidden = false;
  elements.ioFeedback.textContent = message;
  elements.ioFeedback.className = `io-feedback ${type === "error" ? "error" : "success"}`;
}

function renderGoalInputs() {
  const accountId = elements.goalAccount.value;
  if (!accountId || !data.accounts.length) {
    elements.goalTypeInputs.innerHTML = '<p class="muted">Selecciona una cuenta para configurar objetivos.</p>';
    return;
  }
  if (!data.contentTypes.length) {
    elements.goalTypeInputs.innerHTML = '<p class="muted">No hay tipos de contenido.</p>';
    return;
  }

  elements.goalTypeInputs.innerHTML = data.contentTypes
    .map((type) => {
      const target = getGoal(accountId, type.id);
      return `
        <div class="goal-type-row">
          <strong>${escapeHtml(type.name)}</strong>
          <label>
            Diario
            <input type="number" min="0" value="${target.daily}" data-goal-input="1" data-type-id="${type.id}" data-period="daily">
          </label>
          <label>
            Semanal
            <input type="number" min="0" value="${target.weekly}" data-goal-input="1" data-type-id="${type.id}" data-period="weekly">
          </label>
          <label>
            Mensual
            <input type="number" min="0" value="${target.monthly}" data-goal-input="1" data-type-id="${type.id}" data-period="monthly">
          </label>
        </div>
      `;
    })
    .join("");
}

function handleGoalSubmit(event) {
  event.preventDefault();
  const accountId = elements.goalAccount.value;
  if (!accountId) {
    alert("Selecciona una cuenta.");
    return;
  }

  const nextGoals = {};
  const inputs = Array.from(elements.goalTypeInputs.querySelectorAll('input[data-goal-input="1"]'));
  inputs.forEach((input) => {
    const typeId = input.dataset.typeId;
    const period = input.dataset.period;
    if (!nextGoals[typeId]) {
      nextGoals[typeId] = { daily: 0, weekly: 0, monthly: 0 };
    }
    nextGoals[typeId][period] = Math.max(0, Number(input.value) || 0);
  });

  data.goals[accountId] = nextGoals;
  saveData();
  renderGoalsProgress();
  renderDashboard();
  renderStatsTotals();
}

function renderGoalsProgress() {
  const accountId = elements.goalAccount.value;
  if (!accountId || !data.accounts.length) {
    elements.goalsProgress.innerHTML = '<p class="muted">Sin cuentas disponibles para mostrar progreso.</p>';
    return;
  }
  if (!data.contentTypes.length) {
    elements.goalsProgress.innerHTML = '<p class="muted">Sin tipos de contenido.</p>';
    return;
  }

  elements.goalsProgress.innerHTML = data.contentTypes
    .map((type) => {
      const goal = getGoal(accountId, type.id);
      const producedDaily = getTotalForPeriod("day", getTodayValue(), accountId, type.id);
      const producedWeekly = getTotalForPeriod("week", getWeekInputValue(new Date()), accountId, type.id);
      const producedMonthly = getTotalForPeriod("month", getMonthInputValue(new Date()), accountId, type.id);

      return `
        <article class="progress-card">
          <h4>${escapeHtml(type.name)}</h4>
          ${buildProgressRow("Diario", producedDaily, goal.daily)}
          ${buildProgressRow("Semanal", producedWeekly, goal.weekly)}
          ${buildProgressRow("Mensual", producedMonthly, goal.monthly)}
        </article>
      `;
    })
    .join("");
}

function buildProgressRow(label, current, target) {
  const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const text = target > 0 ? `${current}/${target}` : `${current}/sin objetivo`;
  return `
    <div class="progress-head">
      <span>${label}</span>
      <span>${percentage}% (${text})</span>
    </div>
    <div class="progress-track">
      <div class="progress-fill" style="width:${percentage}%"></div>
    </div>
  `;
}

function getGoal(accountId, typeId) {
  const accountGoals = data.goals[accountId] || {};
  const target = accountGoals[typeId] || { daily: 0, weekly: 0, monthly: 0 };
  return {
    daily: Math.max(0, Number(target.daily) || 0),
    weekly: Math.max(0, Number(target.weekly) || 0),
    monthly: Math.max(0, Number(target.monthly) || 0)
  };
}

function renderStatsReferenceInput() {
  const period = elements.statsPeriod.value || "day";
  const container = elements.statsReferenceContainer;
  const currentValue = state.references.stats[period] || getCurrentReference(period);
  state.references.stats[period] = currentValue;
  container.innerHTML = "";

  const label = document.createElement("label");
  label.className = "inline-control";
  label.textContent = period === "day" ? "Fecha" : period === "week" ? "Semana" : "Mes";

  const input = document.createElement("input");
  input.type = period === "day" ? "date" : period === "week" ? "week" : "month";
  input.value = currentValue;
  input.addEventListener("change", () => {
    state.references.stats[period] = input.value;
    renderStatsTotals();
  });

  label.append(input);
  container.append(label);
}

function renderStatsTotals() {
  const period = elements.statsPeriod.value || "day";
  const reference = state.references.stats[period] || getCurrentReference(period);
  const typeFilter = elements.statsTypeFilter.value || "all";

  if (!data.accounts.length) {
    elements.statsTotals.innerHTML = '<p class="muted">No hay cuentas para analizar.</p>';
    return;
  }

  const total = getTotalForPeriod(period, reference, "all", typeFilter);
  const byAccount = data.accounts
    .map((account) => ({
      name: account.name,
      total: getTotalForPeriod(period, reference, account.id, typeFilter)
    }))
    .sort((left, right) => right.total - left.total);

  const byType = data.contentTypes
    .map((type) => ({
      name: type.name,
      total: getTotalForPeriod(period, reference, "all", type.id)
    }))
    .filter((item) => item.total > 0)
    .sort((left, right) => right.total - left.total);

  const accountRows = byAccount
    .map((row) => {
      return `
        <div class="stats-item">
          <span>${escapeHtml(row.name)}</span>
          <strong>${row.total}</strong>
        </div>
      `;
    })
    .join("");

  const typeRows =
    typeFilter === "all"
      ? byType
          .map((row) => {
            return `
              <div class="stats-item">
                <span>${escapeHtml(`Tipo: ${row.name}`)}</span>
                <strong>${row.total}</strong>
              </div>
            `;
          })
          .join("")
      : "";

  elements.statsTotals.innerHTML = `
    <div class="stats-item">
      <span>${escapeHtml(`Total (${formatReference(period, reference)})`)}</span>
      <strong>${total}</strong>
    </div>
    ${accountRows}
    ${typeRows}
  `;
}

function renderCompareReferenceInput() {
  const period = elements.comparePeriod.value || "day";
  const container = elements.compareReferenceContainer;
  const currentValue = state.references.compare[period] || getCurrentReference(period);
  state.references.compare[period] = currentValue;
  container.innerHTML = "";

  const label = document.createElement("label");
  label.className = "inline-control";
  label.textContent = period === "day" ? "Fecha" : period === "week" ? "Semana" : "Mes";

  const input = document.createElement("input");
  input.type = period === "day" ? "date" : period === "week" ? "week" : "month";
  input.value = currentValue;
  input.addEventListener("change", () => {
    state.references.compare[period] = input.value;
    renderCompareChart();
  });

  label.append(input);
  container.append(label);
}

function renderCompareAccounts() {
  if (!data.accounts.length) {
    elements.compareAccounts.innerHTML = '<p class="muted">No hay cuentas para comparar.</p>';
    state.compareSelection = [];
    return;
  }

  const validIds = new Set(data.accounts.map((account) => account.id));
  state.compareSelection = state.compareSelection.filter((id) => validIds.has(id));
  if (!state.compareSelection.length) {
    state.compareSelection = data.accounts.map((account) => account.id);
  }

  elements.compareAccounts.innerHTML = data.accounts
    .map((account) => {
      const checked = state.compareSelection.includes(account.id) ? "checked" : "";
      return `
        <label class="check-item">
          <input type="checkbox" name="compareAccount" value="${account.id}" ${checked}>
          <span>${escapeHtml(account.name)}</span>
        </label>
      `;
    })
    .join("");
}

function renderTimeCharts() {
  if (typeof Chart === "undefined") {
    return;
  }

  const accountId = elements.statsAccount.value || "all";
  const typeFilter = elements.statsTypeFilter.value || "all";

  const daily = buildSeries("day", 30, accountId, typeFilter);
  const weekly = buildSeries("week", 12, accountId, typeFilter);
  const monthly = buildSeries("month", 12, accountId, typeFilter);

  upsertChart("daily", elements.dailyChart, {
    type: "line",
    data: {
      labels: daily.labels,
      datasets: buildChartDatasets(daily.datasets, "line")
    },
    options: getChartOptions(true)
  });

  upsertChart("weekly", elements.weeklyChart, {
    type: "bar",
    data: {
      labels: weekly.labels,
      datasets: buildChartDatasets(weekly.datasets, "bar")
    },
    options: getChartOptions(true)
  });

  upsertChart("monthly", elements.monthlyChart, {
    type: "bar",
    data: {
      labels: monthly.labels,
      datasets: buildChartDatasets(monthly.datasets, "bar")
    },
    options: getChartOptions(true)
  });

  renderBestAndWorstDay(accountId, typeFilter);
}

function buildSeries(period, points, accountId, typeFilter) {
  const keys = [];
  const labels = [];
  const now = new Date();

  for (let i = points - 1; i >= 0; i -= 1) {
    if (period === "day") {
      const date = new Date(now);
      date.setDate(now.getDate() - i);
      const key = toDateInputValue(date);
      keys.push(key);
      labels.push(formatShortDate(date));
    }
    if (period === "week") {
      const date = new Date(now);
      date.setDate(now.getDate() - i * 7);
      const key = getWeekInputValue(date);
      keys.push(key);
      labels.push(key);
    }
    if (period === "month") {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = getMonthInputValue(date);
      keys.push(key);
      labels.push(formatMonthKey(key));
    }
  }

  const keySet = new Set(keys);
  const matrix = new Map();
  const activeTypeIds = new Set();

  data.records.forEach((record) => {
    if (accountId !== "all" && record.accountId !== accountId) {
      return;
    }
    if (typeFilter !== "all" && record.typeId !== typeFilter) {
      return;
    }
    const key = getPeriodKey(record.date, period);
    if (!keySet.has(key)) {
      return;
    }
    activeTypeIds.add(record.typeId);
    const bucket = matrix.get(key) || {};
    bucket[record.typeId] = (bucket[record.typeId] || 0) + record.quantity;
    matrix.set(key, bucket);
  });

  let typeIds = [];
  if (typeFilter === "all") {
    typeIds = data.contentTypes.map((type) => type.id).filter((typeId) => activeTypeIds.has(typeId));
    if (!typeIds.length) {
      typeIds = data.contentTypes.map((type) => type.id);
    }
  } else {
    typeIds = [typeFilter];
  }

  const datasets = typeIds.map((typeId, index) => {
    const color = getTypeColor(typeId, index);
    return {
      typeId,
      label: getTypeName(typeId),
      color,
      values: keys.map((key) => (matrix.get(key)?.[typeId] || 0))
    };
  });

  return { labels, datasets };
}

function buildChartDatasets(seriesDatasets, chartType) {
  return seriesDatasets.map((dataset) => {
    if (chartType === "line") {
      return {
        label: dataset.label,
        data: dataset.values,
        borderColor: dataset.color,
        backgroundColor: withAlpha(dataset.color, "22"),
        fill: false,
        tension: 0.3
      };
    }
    return {
      label: dataset.label,
      data: dataset.values,
      backgroundColor: withAlpha(dataset.color, "aa"),
      borderColor: dataset.color,
      borderWidth: 1
    };
  });
}

function getTypeColor(typeId, fallbackIndex = 0) {
  const index = data.contentTypes.findIndex((type) => type.id === typeId);
  const paletteIndex = index >= 0 ? index : fallbackIndex;
  return CHART_PALETTE[paletteIndex % CHART_PALETTE.length];
}

function withAlpha(hexColor, alphaHex) {
  return `${hexColor}${alphaHex}`;
}

function renderCompareChart() {
  if (typeof Chart === "undefined") {
    return;
  }

  const period = elements.comparePeriod.value || "day";
  const reference = state.references.compare[period] || getCurrentReference(period);
  const typeFilter = elements.statsTypeFilter.value || "all";
  const selectedAccountIds = state.compareSelection.filter((id) => {
    return data.accounts.some((account) => account.id === id);
  });

  const labels = selectedAccountIds.map((id) => getAccountName(id));
  const values = selectedAccountIds.map((id) => getTotalForPeriod(period, reference, id, typeFilter));
  const colors = selectedAccountIds.map((_, index) => CHART_PALETTE[index % CHART_PALETTE.length]);

  upsertChart("compare", elements.compareChart, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label:
            typeFilter === "all"
              ? `Comparación (${formatReference(period, reference)})`
              : `Comparación ${getTypeName(typeFilter)} (${formatReference(period, reference)})`,
          data: values,
          backgroundColor: colors.map((color) => withAlpha(color, "bb")),
          borderColor: colors,
          borderWidth: 1
        }
      ]
    },
    options: getChartOptions(true)
  });
}

function renderBestAndWorstDay(accountId, typeFilter) {
  const dailyMap = new Map();
  data.records.forEach((record) => {
    if (accountId !== "all" && record.accountId !== accountId) {
      return;
    }
    if (typeFilter !== "all" && record.typeId !== typeFilter) {
      return;
    }
    dailyMap.set(record.date, (dailyMap.get(record.date) || 0) + record.quantity);
  });

  const entries = Array.from(dailyMap.entries()).filter(([, total]) => total > 0);
  if (!entries.length) {
    elements.bestDayCard.textContent = "Sin datos";
    elements.worstDayCard.textContent = "Sin datos";
    return;
  }

  let best = entries[0];
  let worst = entries[0];
  entries.forEach((entry) => {
    if (entry[1] > best[1]) {
      best = entry;
    }
    if (entry[1] < worst[1]) {
      worst = entry;
    }
  });

  elements.bestDayCard.textContent = `${formatDate(best[0])} (${best[1]})`;
  elements.worstDayCard.textContent = `${formatDate(worst[0])} (${worst[1]})`;
}

function upsertChart(key, canvasElement, config) {
  if (!canvasElement) {
    return;
  }
  const context = canvasElement.getContext("2d");
  if (!context) {
    return;
  }

  if (state.charts[key]) {
    state.charts[key].data = config.data;
    state.charts[key].options = config.options;
    state.charts[key].update();
    return;
  }
  state.charts[key] = new Chart(context, config);
}

function getChartOptions(showLegend) {
  const style = getComputedStyle(document.body);
  const textColor = style.getPropertyValue("--muted").trim() || "#64748b";
  const borderColor = style.getPropertyValue("--border").trim() || "#d1d5db";

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: showLegend,
        labels: {
          color: textColor
        }
      }
    },
    scales: {
      x: {
        ticks: { color: textColor },
        grid: { color: borderColor }
      },
      y: {
        beginAtZero: true,
        ticks: { color: textColor, precision: 0 },
        grid: { color: borderColor }
      }
    }
  };
}

function updateAvailability() {
  const hasAccounts = data.accounts.length > 0;
  const hasTypes = data.contentTypes.length > 0;

  elements.recordSaveBtn.disabled = !hasAccounts || !hasTypes;
  elements.recordResetBtn.disabled = !hasTypes;

  elements.goalSubmitBtn.disabled = !hasAccounts || !hasTypes;
  elements.goalAccount.disabled = !hasAccounts;

  elements.exportButton.disabled = !hasAccounts;
  elements.exportScope.disabled = !hasAccounts;
  elements.exportSingleAccount.disabled = !hasAccounts;

  elements.statsTypeFilter.disabled = !hasTypes;
}

function getTotalForPeriod(period, reference, accountId = "all", typeId = "all") {
  if (!reference) {
    return 0;
  }
  return data.records.reduce((sum, record) => {
    if (accountId !== "all" && record.accountId !== accountId) {
      return sum;
    }
    if (typeId !== "all" && record.typeId !== typeId) {
      return sum;
    }
    if (!recordMatchesPeriod(record.date, period, reference)) {
      return sum;
    }
    return sum + record.quantity;
  }, 0);
}

function recordMatchesPeriod(recordDate, period, reference) {
  if (!recordDate || !reference) {
    return false;
  }
  if (period === "day") {
    return recordDate === reference;
  }
  if (period === "week") {
    const date = parseDateInput(recordDate);
    return date ? getWeekInputValue(date) === reference : false;
  }
  return recordDate.slice(0, 7) === reference;
}

function getPeriodKey(recordDate, period) {
  if (period === "day") {
    return recordDate;
  }
  if (period === "week") {
    const date = parseDateInput(recordDate);
    return date ? getWeekInputValue(date) : "";
  }
  return recordDate.slice(0, 7);
}

function getCountsTotal(counts) {
  return Object.values(counts).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

function getCurrentReference(period) {
  if (period === "day") {
    return getTodayValue();
  }
  if (period === "week") {
    return getWeekInputValue(new Date());
  }
  return getMonthInputValue(new Date());
}

function getAccountName(accountId) {
  const account = data.accounts.find((item) => item.id === accountId);
  return account ? account.name : "Cuenta eliminada";
}

function getTypeName(typeId) {
  const type = data.contentTypes.find((item) => item.id === typeId);
  return type ? type.name : "Tipo eliminado";
}

function formatReference(period, reference) {
  if (!reference) {
    return "sin fecha";
  }
  if (period === "day") {
    return formatDate(reference);
  }
  if (period === "week") {
    return `Semana ${reference}`;
  }
  return formatMonthKey(reference);
}

function formatMonthKey(value) {
  const [yearString, monthString] = String(value).split("-");
  const year = Number(yearString);
  const month = Number(monthString);
  if (!year || !month) {
    return value;
  }
  return new Date(year, month - 1, 1).toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric"
  });
}

function formatDate(value) {
  const date = parseDateInput(value);
  return date ? date.toLocaleDateString("es-ES") : value;
}

function formatShortDate(date) {
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" });
}

function getTodayValue() {
  return toDateInputValue(new Date());
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getWeekInputValue(date) {
  const info = getISOWeekData(date);
  return `${info.year}-W${String(info.week).padStart(2, "0")}`;
}

function getISOWeekData(sourceDate) {
  const date = new Date(Date.UTC(sourceDate.getFullYear(), sourceDate.getMonth(), sourceDate.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return { year: date.getUTCFullYear(), week };
}

function parseDateInput(value) {
  const parts = String(value).split("-");
  if (parts.length !== 3) {
    return null;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) {
    return null;
  }
  return new Date(year, month - 1, day);
}

function sanitizeName(value) {
  return String(value || "").trim();
}

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
}

function createDefaultData() {
  return {
    accounts: [],
    contentTypes: DEFAULT_TYPES.map((type) => ({ ...type })),
    records: [],
    goals: {},
    preferences: {
      darkMode: false
    }
  };
}

function loadData() {
  const fallback = createDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    return normalizeData(JSON.parse(raw));
  } catch (error) {
    console.error("No se pudo cargar localStorage:", error);
    return fallback;
  }
}

function normalizeData(input) {
  const safe = input && typeof input === "object" ? input : {};
  const accounts = normalizeAccounts(safe.accounts);
  const contentTypes = normalizeTypes(safe.contentTypes);
  const resolver = createTypeResolver(contentTypes);

  const accountIds = new Set(accounts.map((account) => account.id));
  const records = [];
  const rawRecords = Array.isArray(safe.records) ? safe.records : [];

  rawRecords.forEach((rawRecord) => {
    const accountId = String(rawRecord.accountId || rawRecord.cuentaId || "");
    const date = String(rawRecord.date || rawRecord.fecha || "");
    if (!accountId || !date || !accountIds.has(accountId)) {
      return;
    }

    if (rawRecord.typeId || rawRecord.tipo || rawRecord.type) {
      const typeId = resolver.resolve(rawRecord.typeId || rawRecord.tipo || rawRecord.type);
      const quantity = Math.max(0, Number(rawRecord.quantity ?? rawRecord.cantidad) || 0);
      if (typeId && quantity > 0) {
        records.push({
          id: String(rawRecord.id || generateId()),
          accountId,
          date,
          typeId,
          quantity,
          createdAt: Number(rawRecord.createdAt) || Date.now()
        });
      }
      return;
    }

    if (rawRecord.counts && typeof rawRecord.counts === "object" && !Array.isArray(rawRecord.counts)) {
      Object.entries(rawRecord.counts).forEach(([legacyType, value]) => {
        const quantity = Math.max(0, Number(value) || 0);
        if (quantity === 0) {
          return;
        }
        const typeId = resolver.resolve(legacyType) || resolver.general();
        records.push({
          id: generateId(),
          accountId,
          date,
          typeId,
          quantity,
          createdAt: Date.now()
        });
      });
      return;
    }

    const legacyTotal = Math.max(0, Number(rawRecord.total ?? rawRecord.quantity ?? rawRecord.cantidad) || 0);
    if (legacyTotal > 0) {
      records.push({
        id: generateId(),
        accountId,
        date,
        typeId: resolver.general(),
        quantity: legacyTotal,
        createdAt: Date.now()
      });
    }
  });

  const goals = normalizeGoals(safe.goals, accounts, resolver);
  const preferences = safe.preferences && typeof safe.preferences === "object" ? safe.preferences : {};

  return {
    accounts,
    contentTypes: resolver.list(),
    records,
    goals,
    preferences: {
      darkMode: Boolean(preferences.darkMode)
    }
  };
}

function normalizeAccounts(source) {
  if (!Array.isArray(source)) {
    return [];
  }
  const seen = new Set();
  return source
    .map((account) => {
      const name = sanitizeName(account?.name);
      return {
        id: String(account?.id || generateId()),
        name,
        createdAt: Number(account?.createdAt) || Date.now()
      };
    })
    .filter((account) => {
      const key = account.name.toLowerCase();
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}

function normalizeTypes(source) {
  const raw = Array.isArray(source) ? source : DEFAULT_TYPES;
  const seen = new Set();
  return raw
    .map((type) => ({
      id: String(type?.id || generateId()),
      name: sanitizeName(type?.name)
    }))
    .filter((type) => {
      const key = type.name.toLowerCase();
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
}

function createTypeResolver(typeList) {
  const byId = new Map();
  const byName = new Map();

  function sync() {
    byId.clear();
    byName.clear();
    typeList.forEach((type) => {
      byId.set(type.id, type);
      byName.set(type.name.trim().toLowerCase(), type);
    });
  }
  sync();

  function ensureByName(name) {
    const normalizedName = sanitizeName(name);
    if (!normalizedName) {
      return null;
    }
    const key = normalizedName.toLowerCase();
    if (byName.has(key)) {
      return byName.get(key).id;
    }
    const newType = { id: generateId(), name: normalizedName };
    typeList.push(newType);
    sync();
    return newType.id;
  }

  function resolve(rawValue) {
    const value = sanitizeName(rawValue);
    if (!value) {
      return null;
    }
    if (byId.has(value)) {
      return value;
    }
    const key = value.toLowerCase();
    if (byName.has(key)) {
      return byName.get(key).id;
    }
    if (value.startsWith("type-")) {
      const fallbackName = value.replace(/^type-/, "").replace(/-/g, " ");
      const newType = { id: value, name: fallbackName || value };
      typeList.push(newType);
      sync();
      return newType.id;
    }
    return ensureByName(value);
  }

  function general() {
    if (byId.has(GENERAL_TYPE_ID)) {
      return GENERAL_TYPE_ID;
    }
    if (byName.has("general")) {
      return byName.get("general").id;
    }
    typeList.push({ id: GENERAL_TYPE_ID, name: "General" });
    sync();
    return GENERAL_TYPE_ID;
  }

  return {
    resolve,
    ensureByName,
    general,
    list() {
      return typeList;
    }
  };
}

function normalizeGoals(rawGoals, accounts, resolver) {
  const result = {};
  const accountIds = new Set(accounts.map((account) => account.id));

  if (Array.isArray(rawGoals)) {
    rawGoals.forEach((entry) => {
      const accountId = String(entry.accountId || entry.cuentaId || "");
      if (!accountIds.has(accountId)) {
        return;
      }
      const typeId = resolver.resolve(entry.typeId || entry.tipo) || resolver.general();
      assignGoal(result, accountId, typeId, entry);
    });
    return result;
  }

  if (!rawGoals || typeof rawGoals !== "object") {
    return result;
  }

  Object.entries(rawGoals).forEach(([accountId, accountGoals]) => {
    if (!accountIds.has(accountId) || !accountGoals || typeof accountGoals !== "object") {
      return;
    }

    if (hasPeriodFields(accountGoals)) {
      assignGoal(result, accountId, resolver.general(), accountGoals);
      return;
    }

    Object.entries(accountGoals).forEach(([typeKey, target]) => {
      if (!target || typeof target !== "object" || !hasPeriodFields(target)) {
        return;
      }
      const typeId = resolver.resolve(typeKey) || resolver.general();
      assignGoal(result, accountId, typeId, target);
    });
  });

  return result;
}

function assignGoal(bucket, accountId, typeId, source) {
  if (!bucket[accountId]) {
    bucket[accountId] = {};
  }
  bucket[accountId][typeId] = {
    daily: Math.max(0, Number(source.daily ?? source.diario) || 0),
    weekly: Math.max(0, Number(source.weekly ?? source.semanal) || 0),
    monthly: Math.max(0, Number(source.monthly ?? source.mensual) || 0)
  };
}

function hasPeriodFields(source) {
  return (
    source.daily !== undefined ||
    source.weekly !== undefined ||
    source.monthly !== undefined ||
    source.diario !== undefined ||
    source.semanal !== undefined ||
    source.mensual !== undefined
  );
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
