(() => {
  'use strict';

  const STORAGE_KEY = 'courcycle.dashboard.goal.v1';
  const ACTIVE = 'ACTIVE';
  const ARCHIVED = 'ARCHIVED';

  const toText = (value) => String(value ?? '').trim();
  const toRate = (value) => {
    const rate = Number(value);
    return Number.isFinite(rate) ? Math.max(0, Math.min(100, Math.round(rate))) : 0;
  };

  function createId() {
    if (window.crypto?.randomUUID) return `goal-${window.crypto.randomUUID()}`;
    return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function normalize(raw, fallbackId) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const rate = toRate(source.rate ?? source.progress);
    return {
      id: toText(source.id) || fallbackId || createId(),
      title: toText(source.title || source.name),
      name: toText(source.title || source.name),
      focus: toText(source.focus),
      startDate: toText(source.startDate),
      dueDate: toText(source.dueDate),
      rate,
      progress: rate,
      note: toText(source.note),
      status: source.status === ARCHIVED ? ARCHIVED : ACTIVE,
      archivedAt: source.status === ARCHIVED && source.archivedAt ? source.archivedAt : null
    };
  }

  function read() {
    let parsed;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return [];
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
    const source = Array.isArray(parsed) ? parsed : [parsed];
    const usedIds = new Set();
    const goals = source.filter((item) => item && typeof item === 'object').map((item, index) => {
      const goal = normalize(item, `goal-legacy-${index + 1}`);
      if (usedIds.has(goal.id)) goal.id = createId();
      usedIds.add(goal.id);
      return goal;
    });
    if (!Array.isArray(parsed) || goals.some((goal, index) => JSON.stringify(goal) !== JSON.stringify(source[index]))) write(goals);
    return goals;
  }

  function write(goals) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  }

  function save(goal) {
    const goals = read();
    const normalized = normalize(goal, goal?.id || createId());
    const index = goals.findIndex((item) => item.id === normalized.id);
    if (index >= 0) goals[index] = { ...goals[index], ...normalized };
    else goals.push(normalized);
    write(goals);
    return normalized;
  }

  function remove(id) {
    write(read().filter((goal) => goal.id !== id));
  }

  function archive(id) {
    const archivedAt = new Date().toISOString();
    write(read().map((goal) => goal.id === id ? { ...goal, status: ARCHIVED, archivedAt } : goal));
  }

  function restore(id) {
    write(read().map((goal) => goal.id === id ? { ...goal, status: ACTIVE, archivedAt: null } : goal));
  }

  window.CourtCycleGoals = {
    STORAGE_KEY, ACTIVE, ARCHIVED, createId, read, write, save, remove, archive, restore,
    active: () => read().filter((goal) => goal.status !== ARCHIVED),
    archived: () => read().filter((goal) => goal.status === ARCHIVED).sort((a, b) => String(b.archivedAt).localeCompare(String(a.archivedAt)))
  };
})();
