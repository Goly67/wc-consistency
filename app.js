const STORAGE_KEY = "workoutReminder.local.v1";

const planOptions = [
  "Day 1 - Chest + Arms",
  "Day 2 - Back + Shoulders",
  "Day 3 - Legs + Core",
  "Day 4 - Full Body Combo",
  "Rest Day"
];

const defaultSections = [
  {
    id: "diet",
    title: "Diet",
    items: [
      "Breakfast: rice plus fried egg or chicken plus milk",
      "Morning snack: banana plus bread or peanuts",
      "Lunch: plenty of rice plus fish or chicken plus vegetables",
      "Afternoon snack: yogurt or sweet pastry plus avocado",
      "Dinner: rice plus meat, eat enough",
      "Bedtime snack: milk plus bread",
      "Protein in meals: chicken, eggs, fish, shrimp, tofu, or dairy",
      "Carbs in meals: white rice, sweet potato, banana, bread, or noodles",
      "Healthy fat: avocado, peanuts, coconut oil, or nuts",
      "Cooked with coconut oil when possible",
      "Chose thick soup or concentrated juice over plain water",
      "Drank electrolyte drink after sweating"
    ]
  },
  {
    id: "workout",
    title: "Workout",
    items: [
      "Push-ups: 3 to 4 sets x 8 to 12 reps",
      "Diamond push-ups: 3 to 4 sets x 8 to 12 reps",
      "Tricep dips on chair edge: 3 to 4 sets x 8 to 12 reps",
      "Bicep curls with 5L water jug or filled backpack: 3 to 4 sets x 8 to 12 reps",
      "Under-table rows: 3 to 4 sets x 8 to 12 reps",
      "Pike push-ups: 3 to 4 sets x 8 to 12 reps",
      "Lateral raises with water bottles: 3 to 4 sets x 8 to 12 reps",
      "Bodyweight squats or jump squats: 3 to 4 sets x 8 to 12 reps",
      "Wall sit: 3 to 4 sets x 30 to 60 seconds",
      "Walking lunges or reverse lunges: 3 to 4 sets x 8 to 12 reps each leg",
      "Plank: 3 to 4 sets x 20 to 60 seconds",
      "Moved slowly with full control",
      "Rested 60 to 90 seconds between sets",
      "Kept cardio to 5 to 10 minutes brisk walking"
    ]
  },
  {
    id: "nutrition",
    title: "Workout Nutrition",
    items: [
      "Ate carbs one hour before training",
      "Did not train on an empty stomach",
      "Ate protein within 30 minutes after training",
      "Ate fast carbs within 30 minutes after training",
      "Training day extra: half bowl of rice or one extra snack"
    ]
  },
  {
    id: "rest",
    title: "Rest And Lifestyle",
    items: [
      "Slept 7.5 to 9 hours last night",
      "Maintained good posture",
      "Avoided sitting too long",
      "Drank enough water throughout the day",
      "Adjusted clothing for AC and outdoor heat changes"
    ]
  },
  {
    id: "avoid",
    title: "Avoided Today",
    items: [
      "Did not do heavy cardio or long-distance running",
      "Did not skip meals",
      "Did not train the same muscle group two days in a row",
      "Did not stay up late",
      "Did not drink only plain water after heavy sweating",
      "Did not rush heavy weights"
    ]
  }
];

const defaultSchedule = [
  { day: "Sunday", plan: "Rest Day", time: "09:00", notes: "Weekly weigh-in and light stretch" },
  { day: "Monday", plan: "Day 1 - Chest + Arms", time: "18:30", notes: "Push-ups, dips, curls" },
  { day: "Tuesday", plan: "Day 2 - Back + Shoulders", time: "18:30", notes: "Rows, pike push-ups, raises" },
  { day: "Wednesday", plan: "Rest Day", time: "19:00", notes: "Walk or mobility" },
  { day: "Thursday", plan: "Day 3 - Legs + Core", time: "18:30", notes: "Squats, wall sit, lunges, plank" },
  { day: "Friday", plan: "Day 4 - Full Body Combo", time: "18:30", notes: "Pick favorites from Days 1 to 3" },
  { day: "Saturday", plan: "Rest Day", time: "09:30", notes: "Meal prep and recovery" }
];

let state = loadState();
let currentDate = getTodayKey();
ensureToday();

const els = {
  todayLabel: document.querySelector("#todayLabel"),
  nextWorkoutTitle: document.querySelector("#nextWorkoutTitle"),
  nextWorkoutMeta: document.querySelector("#nextWorkoutMeta"),
  enableReminders: document.querySelector("#enableReminders"),
  checklist: document.querySelector("#checklist"),
  dailyDone: document.querySelector("#dailyDone"),
  dailyTotal: document.querySelector("#dailyTotal"),
  dailyPercent: document.querySelector("#dailyPercent"),
  todayWorkout: document.querySelector("#todayWorkout"),
  todayWeight: document.querySelector("#todayWeight"),
  todayMood: document.querySelector("#todayMood"),
  scheduleList: document.querySelector("#scheduleList"),
  resetSchedule: document.querySelector("#resetSchedule"),
  weekStats: document.querySelector("#weekStats"),
  monthStats: document.querySelector("#monthStats"),
  weeklyNote: document.querySelector("#weeklyNote"),
  monthlyNote: document.querySelector("#monthlyNote"),
  saveReportNote: document.querySelector("#saveReportNote"),
  historyList: document.querySelector("#historyList"),
  exportData: document.querySelector("#exportData"),
  importData: document.querySelector("#importData"),
  clearToday: document.querySelector("#clearToday"),
  clearAll: document.querySelector("#clearAll"),
  dataPreview: document.querySelector("#dataPreview"),
  itemDialog: document.querySelector("#itemDialog"),
  dialogTitle: document.querySelector("#dialogTitle"),
  dialogItemId: document.querySelector("#dialogItemId"),
  dialogSection: document.querySelector("#dialogSection"),
  dialogText: document.querySelector("#dialogText"),
  dialogSave: document.querySelector("#dialogSave"),
  sectionTemplate: document.querySelector("#sectionTemplate"),
  itemTemplate: document.querySelector("#itemTemplate")
};

render();
bindEvents();
startReminderLoop();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return createDefaultState();

  try {
    const parsed = JSON.parse(saved);
    return migrateState(parsed);
  } catch {
    return createDefaultState();
  }
}

function createDefaultState() {
  return {
    version: 1,
    lastOpenedDate: "",
    sections: defaultSections.map((section) => ({
      id: section.id,
      title: section.title,
      items: section.items.map((text) => ({ id: makeId(), text }))
    })),
    schedule: structuredClone(defaultSchedule),
    daily: {},
    reports: { weekly: {}, monthly: {} },
    remindersEnabled: false,
    lastReminderKey: ""
  };
}

function migrateState(input) {
  const fresh = createDefaultState();
  return {
    ...fresh,
    ...input,
    sections: Array.isArray(input.sections) ? input.sections : fresh.sections,
    schedule: Array.isArray(input.schedule) ? input.schedule : fresh.schedule,
    daily: input.daily && typeof input.daily === "object" ? input.daily : {},
    reports: input.reports && typeof input.reports === "object" ? input.reports : fresh.reports
  };
}

function ensureToday() {
  const dateKey = getTodayKey();
  if (currentDate !== dateKey) currentDate = dateKey;
  const localSchedule = getScheduleForDate(new Date());

  if (!state.daily[currentDate]) {
    state.daily[currentDate] = {
      checked: {},
      workout: localSchedule.plan,
      workoutManuallySet: false,
      weight: "",
      mood: "",
      snapshotDone: 0,
      snapshotTotal: countItems()
    };
  }

  syncTodayWorkoutFromLocalDate();
  state.lastOpenedDate = currentDate;
  updateTodaySnapshot();
  saveState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  const date = new Date();
  els.todayLabel.textContent = date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  renderWorkoutOptions();
  renderDialogSections();
  renderChecklist();
  renderSchedule();
  renderReports();
  renderNextWorkout();
  renderDataPreview();
}

function bindEvents() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((item) => item.classList.remove("is-active"));
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("is-active"));
      tab.classList.add("is-active");
      document.querySelector(`#${tab.dataset.view}View`).classList.add("is-active");
      renderReports();
      renderDataPreview();
    });
  });

  els.todayWorkout.addEventListener("change", () => {
    const todayEntry = getToday();
    todayEntry.workout = els.todayWorkout.value;
    todayEntry.workoutManuallySet = true;
    saveAndRender();
  });

  els.todayWeight.addEventListener("input", () => {
    getToday().weight = els.todayWeight.value;
    updateTodaySnapshot();
    saveState();
    renderReports();
    renderDataPreview();
  });

  els.todayMood.addEventListener("input", () => {
    getToday().mood = els.todayMood.value;
    saveState();
    renderDataPreview();
  });

  els.itemDialog.addEventListener("close", () => {
    if (els.itemDialog.returnValue === "save") saveDialogItem();
  });

  els.resetSchedule.addEventListener("click", () => {
    if (!confirm("Reset the weekly schedule to the starter plan?")) return;
    state.schedule = structuredClone(defaultSchedule);
    syncTodayWorkoutFromLocalDate();
    saveAndRender();
  });

  els.saveReportNote.addEventListener("click", () => {
    const weekKey = getWeekKey(new Date());
    const monthKey = getMonthKey(new Date());
    state.reports.weekly[weekKey] = els.weeklyNote.value;
    state.reports.monthly[monthKey] = els.monthlyNote.value;
    saveAndRender();
  });

  els.exportData.addEventListener("click", exportData);
  els.importData.addEventListener("change", importData);

  els.clearToday.addEventListener("click", () => {
    if (!confirm("Clear today's checklist, weight, and mood?")) return;
    delete state.daily[currentDate];
    ensureToday();
    saveAndRender();
  });

  els.clearAll.addEventListener("click", () => {
    if (!confirm("Clear every saved workout reminder record on this browser?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultState();
    ensureToday();
    saveAndRender();
  });

  els.enableReminders.addEventListener("click", async () => {
    if (!("Notification" in window)) {
      alert("This browser does not support notifications.");
      return;
    }
    const permission = await Notification.requestPermission();
    state.remindersEnabled = permission === "granted";
    saveAndRender();
  });
}

function renderWorkoutOptions() {
  els.todayWorkout.innerHTML = "";
  planOptions.forEach((plan) => {
    const option = document.createElement("option");
    option.value = plan;
    option.textContent = plan;
    els.todayWorkout.append(option);
  });

  const entry = getToday();
  els.todayWorkout.value = entry.workout || planOptions[0];
  els.todayWeight.value = entry.weight || "";
  els.todayMood.value = entry.mood || "";
}

function renderDialogSections() {
  els.dialogSection.innerHTML = "";
  state.sections.forEach((section) => {
    const option = document.createElement("option");
    option.value = section.id;
    option.textContent = section.title;
    els.dialogSection.append(option);
  });
}

function renderChecklist() {
  els.checklist.innerHTML = "";
  const todayEntry = getToday();

  state.sections.forEach((section) => {
    const sectionNode = els.sectionTemplate.content.firstElementChild.cloneNode(true);
    sectionNode.querySelector("h3").textContent = section.title;
    sectionNode.querySelector(".add-item").addEventListener("click", () => openItemDialog(section.id));
    const itemsNode = sectionNode.querySelector(".section-items");

    section.items.forEach((item) => {
      const itemNode = els.itemTemplate.content.firstElementChild.cloneNode(true);
      const checkbox = itemNode.querySelector("input");
      const labelText = itemNode.querySelector(".check-row span");

      checkbox.checked = Boolean(todayEntry.checked[item.id]);
      labelText.textContent = item.text;
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          todayEntry.checked[item.id] = true;
        } else {
          delete todayEntry.checked[item.id];
        }
        updateTodaySnapshot();
        saveState();
        renderDailySummary();
        renderReports();
        renderDataPreview();
      });

      itemNode.querySelector(".edit-item").addEventListener("click", () => openItemDialog(section.id, item.id));
      itemNode.querySelector(".delete-item").addEventListener("click", () => deleteItem(section.id, item.id));
      itemsNode.append(itemNode);
    });

    els.checklist.append(sectionNode);
  });

  renderDailySummary();
}

function renderDailySummary() {
  updateTodaySnapshot();
  const entry = getToday();
  const percent = entry.snapshotTotal ? Math.round((entry.snapshotDone / entry.snapshotTotal) * 100) : 0;
  els.dailyDone.textContent = entry.snapshotDone;
  els.dailyTotal.textContent = entry.snapshotTotal;
  els.dailyPercent.textContent = `${percent}%`;
}

function openItemDialog(sectionId, itemId = "") {
  const section = state.sections.find((entry) => entry.id === sectionId);
  const item = section?.items.find((entry) => entry.id === itemId);
  els.dialogTitle.textContent = item ? "Edit item" : "Add item";
  els.dialogItemId.value = itemId;
  els.dialogSection.value = sectionId;
  els.dialogText.value = item?.text || "";
  els.itemDialog.showModal();
}

function saveDialogItem() {
  const itemId = els.dialogItemId.value;
  const sectionId = els.dialogSection.value;
  const text = els.dialogText.value.trim();
  if (!text) return;

  const targetSection = state.sections.find((section) => section.id === sectionId);
  if (!targetSection) return;

  if (itemId) {
    const originalSection = state.sections.find((section) =>
      section.items.some((item) => item.id === itemId)
    );
    const item = originalSection.items.find((entry) => entry.id === itemId);
    item.text = text;
    if (originalSection.id !== sectionId) {
      originalSection.items = originalSection.items.filter((entry) => entry.id !== itemId);
      targetSection.items.push(item);
    }
  } else {
    targetSection.items.push({ id: makeId(), text });
  }

  updateTodaySnapshot();
  saveAndRender();
}

function deleteItem(sectionId, itemId) {
  if (!confirm("Delete this checklist item?")) return;
  const section = state.sections.find((entry) => entry.id === sectionId);
  if (!section) return;
  section.items = section.items.filter((item) => item.id !== itemId);
  Object.values(state.daily).forEach((day) => {
    if (day.checked) delete day.checked[itemId];
  });
  updateTodaySnapshot();
  saveAndRender();
}

function renderSchedule() {
  els.scheduleList.innerHTML = "";

  state.schedule.forEach((row, index) => {
    const wrapper = document.createElement("article");
    wrapper.className = "schedule-row";

    const day = document.createElement("div");
    day.className = "day-name";
    day.textContent = row.day;

    const planLabel = makeLabel("Plan");
    const planSelect = document.createElement("select");
    planOptions.forEach((plan) => {
      const option = document.createElement("option");
      option.value = plan;
      option.textContent = plan;
      planSelect.append(option);
    });
    planSelect.value = row.plan;
    planSelect.addEventListener("change", () => {
      state.schedule[index].plan = planSelect.value;
      if (getDayName(new Date()) === row.day) {
        const todayEntry = getToday();
        todayEntry.workout = planSelect.value;
        todayEntry.workoutManuallySet = false;
      }
      saveAndRender();
    });
    planLabel.append(planSelect);

    const timeLabel = makeLabel("Time");
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.value = row.time;
    timeInput.addEventListener("input", () => {
      state.schedule[index].time = timeInput.value;
      saveAndRender();
    });
    timeLabel.append(timeInput);

    const notesLabel = makeLabel("Notes");
    const notesInput = document.createElement("input");
    notesInput.type = "text";
    notesInput.value = row.notes;
    notesInput.maxLength = 90;
    notesInput.addEventListener("input", () => {
      state.schedule[index].notes = notesInput.value;
      saveState();
      renderNextWorkout();
      renderDataPreview();
    });
    notesLabel.append(notesInput);

    wrapper.append(day, planLabel, timeLabel, notesLabel);
    els.scheduleList.append(wrapper);
  });
}

function renderReports() {
  const weekKey = getWeekKey(new Date());
  const monthKey = getMonthKey(new Date());
  els.weeklyNote.value = state.reports.weekly[weekKey] || "";
  els.monthlyNote.value = state.reports.monthly[monthKey] || "";

  const weekDays = getEntriesInRange(startOfWeek(new Date()), endOfWeek(new Date()));
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const monthEnd = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
  const monthDays = getEntriesInRange(monthStart, monthEnd);

  renderStats(els.weekStats, buildStats(weekDays));
  renderStats(els.monthStats, buildStats(monthDays));
  renderHistory();
}

function renderStats(container, stats) {
  container.innerHTML = "";
  [
    ["Days logged", stats.days],
    ["Checklist done", `${stats.percent}%`],
    ["Workouts", stats.workouts],
    ["Weight change", stats.weightChange]
  ].forEach(([label, value]) => {
    const stat = document.createElement("div");
    stat.className = "stat";
    stat.innerHTML = `<strong>${escapeHtml(String(value))}</strong><span>${escapeHtml(label)}</span>`;
    container.append(stat);
  });
}

function renderHistory() {
  els.historyList.innerHTML = "";
  const entries = Object.entries(state.daily)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 14);

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.textContent = "No saved days yet.";
    els.historyList.append(empty);
    return;
  }

  entries.forEach(([date, entry]) => {
    const percent = entry.snapshotTotal
      ? Math.round((entry.snapshotDone / entry.snapshotTotal) * 100)
      : 0;
    const row = document.createElement("article");
    row.className = "history-day";
    row.innerHTML = `
      <time datetime="${escapeHtml(date)}">${escapeHtml(formatShortDate(date))}</time>
      <span>${escapeHtml(entry.workout || "Workout")} - ${percent}% done</span>
      <strong>${escapeHtml(entry.weight ? `${entry.weight} kg` : "")}</strong>
    `;
    els.historyList.append(row);
  });
}

function renderNextWorkout() {
  const next = getNextWorkout();
  els.nextWorkoutTitle.textContent = next.plan;
  els.nextWorkoutMeta.textContent = `${next.day} at ${next.time || "any time"} - ${next.notes || "No notes"}`;
  els.enableReminders.textContent = state.remindersEnabled ? "Reminders enabled" : "Enable reminders";
}

function renderDataPreview() {
  els.dataPreview.value = JSON.stringify(state, null, 2);
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `workout-reminder-${currentDate}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = migrateState(JSON.parse(String(reader.result)));
      ensureToday();
      saveAndRender();
    } catch {
      alert("That backup file could not be imported.");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function buildStats(entries) {
  const days = entries.length;
  const totals = entries.reduce(
    (acc, [, entry]) => {
      acc.done += Number(entry.snapshotDone || 0);
      acc.total += Number(entry.snapshotTotal || 0);
      if (entry.workout && entry.workout !== "Rest Day") acc.workouts += 1;
      return acc;
    },
    { done: 0, total: 0, workouts: 0 }
  );
  const weights = entries
    .map(([, entry]) => Number(entry.weight))
    .filter((value) => Number.isFinite(value) && value > 0);
  const weightChange =
    weights.length >= 2 ? `${(weights[weights.length - 1] - weights[0]).toFixed(1)} kg` : "Pending";

  return {
    days,
    percent: totals.total ? Math.round((totals.done / totals.total) * 100) : 0,
    workouts: totals.workouts,
    weightChange
  };
}

function getEntriesInRange(start, end) {
  const startKey = toDateKey(start);
  const endKey = toDateKey(end);
  return Object.entries(state.daily)
    .filter(([date]) => date >= startKey && date <= endKey)
    .sort(([a], [b]) => a.localeCompare(b));
}

function startReminderLoop() {
  window.setInterval(() => {
    const latestDate = getTodayKey();
    if (latestDate !== currentDate) {
      ensureToday();
      render();
    }

    if (!state.remindersEnabled || !("Notification" in window) || Notification.permission !== "granted") return;
    const now = new Date();
    const row = getScheduleForDate(now);
    const key = `${toDateKey(now)}-${row.time}-${row.plan}`;
    if (!row.time || state.lastReminderKey === key) return;

    const [hours, minutes] = row.time.split(":").map(Number);
    if (now.getHours() === hours && now.getMinutes() === minutes) {
      new Notification("Workout Reminder", { body: `${row.plan}: ${row.notes || "Time to train."}` });
      state.lastReminderKey = key;
      saveState();
    }
  }, 30000);
}

function getNextWorkout() {
  const now = new Date();
  const currentDayIndex = now.getDay();

  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    const row = getScheduleForDate(date);
    if (!row) continue;
    if (offset === 0 && row.time) {
      const [hours, minutes] = row.time.split(":").map(Number);
      const scheduled = new Date(now);
      scheduled.setHours(hours, minutes, 0, 0);
      if (scheduled < now) continue;
    }
    return { ...row, day: offset === 0 ? "Today" : row.day, dayIndex: currentDayIndex + offset };
  }

  return { ...state.schedule[currentDayIndex], day: "Today" };
}

function getScheduleForDate(date) {
  const dayName = getDayName(date);
  return (
    state.schedule.find((row) => row.day === dayName) ||
    defaultSchedule.find((row) => row.day === dayName) ||
    defaultSchedule[date.getDay()]
  );
}

function syncTodayWorkoutFromLocalDate() {
  const todayEntry = getToday();
  if (!todayEntry) return;

  if (typeof todayEntry.workoutManuallySet !== "boolean") {
    todayEntry.workoutManuallySet = false;
  }

  if (!todayEntry.workoutManuallySet) {
    todayEntry.workout = getScheduleForDate(new Date()).plan;
  }
}

function updateTodaySnapshot() {
  const entry = getToday();
  const validIds = new Set(state.sections.flatMap((section) => section.items.map((item) => item.id)));
  Object.keys(entry.checked || {}).forEach((id) => {
    if (!validIds.has(id)) delete entry.checked[id];
  });
  entry.snapshotDone = Object.values(entry.checked || {}).filter(Boolean).length;
  entry.snapshotTotal = countItems();
}

function countItems() {
  return state.sections.reduce((total, section) => total + section.items.length, 0);
}

function getToday() {
  return state.daily[currentDate];
}

function saveAndRender() {
  updateTodaySnapshot();
  saveState();
  render();
}

function makeLabel(text) {
  const label = document.createElement("label");
  label.textContent = text;
  return label;
}

function makeId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getTodayKey() {
  return toDateKey(new Date());
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDayName(date) {
  return date.toLocaleDateString(undefined, { weekday: "long" });
}

function startOfWeek(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - copy.getDay());
  return copy;
}

function endOfWeek(date) {
  const copy = startOfWeek(date);
  copy.setDate(copy.getDate() + 6);
  return copy;
}

function getWeekKey(date) {
  return toDateKey(startOfWeek(date));
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatShortDate(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
