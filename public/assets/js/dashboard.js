(() => {
  'use strict';
  const STORAGE_KEY = 'courcycle.dashboard.goal.v1';
  const EVALUATION_STORAGE_KEY = 'courcycle.skillEvaluations.v1';
  const MEASUREMENT_STORAGE_KEY = 'courcycle.skillMeasurements.v1';
  const EVALUATION_SKILLS = [['forehand', 'フォアハンド'], ['backhand', 'バックハンド'], ['serve', 'サーブ'], ['returnScore', 'リターン'], ['volley', 'ボレー'], ['smash', 'スマッシュ'], ['mental', 'メンタル']];
  const MEASUREMENT_SKILLS = { FOREHAND: 'フォアハンド', BACKHAND: 'バックハンド', FIRST_SERVE: 'ファーストサーブ', SECOND_SERVE: 'セカンドサーブ', RETURN: 'リターン', VOLLEY: 'ボレー', SMASH: 'スマッシュ' };
  const samplePracticeData = [
    { date: '12/08', title: 'セカンドサーブ練習', detail: '120分 / サーブ', badge: '課題練習', minutes: 120 },
    { date: '12/05', title: 'ストローク基礎', detail: '90分 / ラリー', badge: '基礎練習', minutes: 90 },
    { date: '12/02', title: 'リターン練習', detail: '60分 / リターン', badge: '実戦練習', minutes: 60 },
    { date: '11/29', title: 'フットワーク', detail: '90分 / 動き', badge: '基礎練習', minutes: 90 },
    { date: '11/25', title: 'サーブフォーム確認', detail: '120分 / サーブ', badge: '課題練習', minutes: 120 },
    { date: '11/21', title: 'ボレー練習', detail: '90分 / ネット', badge: '実戦練習', minutes: 90 },
    { date: '11/18', title: 'ラリー練習', detail: '90分 / ラリー', badge: '基礎練習', minutes: 90 },
    { date: '11/14', title: '試合形式練習', detail: '60分 / 実戦', badge: '実戦練習', minutes: 60 }
  ];
  const sampleMatchData = [
    { result: 'win' }, { result: 'win' }, { result: 'loss' }, { result: 'win' }, { result: 'win' },
    { result: 'loss' }, { result: 'win' }, { result: 'loss' }, { result: 'win' }, { result: 'loss' }
  ];
  const practiceRecords = [
    { date: '12/08', title: 'セカンドサーブ練習', detail: '120分 / サーブ', badge: '課題練習' },
    { date: '12/05', title: 'ストローク基礎', detail: '90分 / ラリー', badge: '基礎練習' },
    { date: '12/02', title: 'リターン練習', detail: '60分 / リターン', badge: '実戦練習' }
  ];
  const matchRecords = [
    { date: '12/07', title: '市民大会 秋季大会', detail: '準々決勝 / 6-4, 3-6, 10-8', result: '勝利', className: 'win' },
    { date: '11/23', title: '週末オープン', detail: '1回戦 / 4-6, 4-6', result: '敗戦', className: 'loss' },
    { date: '11/16', title: '練習試合', detail: '試合終了 / 6-2, 6-3', result: '勝利', className: 'win' }
  ];
  const $ = (selector) => document.querySelector(selector);
  const PRACTICE_STORAGE_KEY = 'courcycle.practiceRecords.v1';
  const MATCH_STORAGE_KEY = 'courcycle.matchRecords.v1';
  const showToast = (message) => { const toast = $('#toast'); toast.textContent = message; toast.classList.add('is-visible'); window.setTimeout(() => toast.classList.remove('is-visible'), 2600); };
  function readPracticeRecords() { try { const records = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || '[]'); return Array.isArray(records) ? records : []; } catch { return []; } }
  function readMatchRecords() { try { const raw = localStorage.getItem(MATCH_STORAGE_KEY); if (raw === null) return null; const records = JSON.parse(raw); return Array.isArray(records) ? records : []; } catch { return []; } }
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  let currentGoalId = null;
  const goalStore = () => window.CourtCycleGoals;
  const getGoals = () => goalStore().read();
  function goalCard(goal, archived = false) {
    const rate = Math.max(0, Math.min(100, Number(goal.rate)));
    const achieved = rate >= 100 ? '<span class="goal-achieved">達成済み</span>' : '';
    const archivedDate = archived && goal.archivedAt ? `<small>アーカイブ日：${new Date(goal.archivedAt).toLocaleDateString('ja-JP')}</small>` : '';
    const actions = archived
      ? `<button class="icon-button" type="button" data-goal-restore="${goal.id}" aria-label="${escapeHTML(goal.title)}を取り組み中に戻す">↩ 復元</button><button class="icon-button danger" type="button" data-goal-delete="${goal.id}" aria-label="${escapeHTML(goal.title)}を削除する">🗑 削除</button>`
      : `<button class="icon-button" type="button" data-goal-edit="${goal.id}" aria-label="${escapeHTML(goal.title)}を編集する">✎ 編集</button><button class="icon-button" type="button" data-goal-archive="${goal.id}" aria-label="${escapeHTML(goal.title)}をアーカイブする">▣ アーカイブ</button><button class="icon-button danger" type="button" data-goal-delete="${goal.id}" aria-label="${escapeHTML(goal.title)}を削除する">🗑 削除</button>`;
    return `<article class="goal-item"><div class="goal-item__body"><div class="goal-item__title"><strong>${escapeHTML(goal.title)}</strong>${achieved}</div><p>${escapeHTML(goal.focus)}</p>${archivedDate}<div class="goal-item__progress"><div class="progress-meta"><span>達成率</span><strong>${rate}%</strong></div><div class="progress-track" role="progressbar" aria-label="${escapeHTML(goal.title)}の達成率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate}"><span style="width:${rate}%"></span></div></div></div><div class="goal-item__actions">${actions}</div></article>`;
  }
  function renderGoalList() {
    const active = goalStore().active();
    const archived = goalStore().archived();
    $('#active-goal-count').textContent = active.length;
    $('#archived-goal-count').textContent = archived.length;
    $('#active-goals').innerHTML = active.length ? active.map((goal) => goalCard(goal)).join('') : '<p class="goal-empty">取り組み中の目標はありません。「＋ 目標を追加」から登録してください。</p>';
    $('#archived-goals').innerHTML = archived.length ? archived.map((goal) => goalCard(goal, true)).join('') : '<p class="goal-empty">アーカイブされた目標はありません。</p>';
  }
  function openGoalDialog(goal = null) { currentGoalId = goal?.id || null; $('#goal-id').value = currentGoalId || ''; $('#goal-input').value = goal?.title || goal?.name || ''; $('#focus-input').value = goal?.focus || ''; $('#start-input').value = goal?.startDate || new Date().toISOString().slice(0, 10); $('#due-input').value = goal?.dueDate || ''; $('#rate-input').value = goal?.rate ?? goal?.progress ?? 0; $('#note-input').value = goal?.note || ''; $('#form-error').hidden = true; $('#goal-dialog').showModal(); $('#goal-input').focus(); }
  function closeGoalDialog() { $('#goal-dialog').close(); }
  function renderRecords() {
    const stored = readPracticeRecords().sort((a,b) => b.practiceDate.localeCompare(a.practiceDate));
    const records = stored.length ? stored.slice(0,3).map((record) => ({ date: record.practiceDate.slice(5).replace('-', '/'), title: record.title, detail: `${record.durationMinutes}分 / ${record.skillType}`, badge: record.achievementLevel ? `達成度 ${record.achievementLevel}/5` : '未評価' })) : practiceRecords;
    $('#practice-list').innerHTML = records.length ? records.map((record) => `<div class="record-item"><span class="record-date">2026/${record.date}</span><div><strong>${record.title}</strong><small>${record.detail}</small></div><span class="record-count">${record.badge}</span></div>`).join('') : '<p class="empty-state">未登録</p>';
    const count = $('#practice-record-count'); if (count) count.textContent = `${stored.length || practiceRecords.length}件`;
    const note = $('.data-note'); if (note && stored.length) note.textContent = '練習記録画面で登録したデータを表示しています。';
    const savedMatches = readMatchRecords();
    const matchStored = savedMatches ? savedMatches.sort((a,b) => String(b.matchDate).localeCompare(String(a.matchDate))) : [];
    const matchItems = savedMatches !== null ? matchStored.slice(0,3).map((record) => ({ date: record.matchDate.replace(/-/g,'/'), title: record.matchName, detail: `${record.matchFormat} / ${record.score}`, result: record.result === 'win' ? '勝利' : record.result === 'loss' ? '敗戦' : 'その他', className: record.result })) : matchRecords;
    $('#match-list').innerHTML = matchItems.length ? matchItems.map((record) => `<div class="record-item"><span class="record-date">${escapeHTML(record.date)}</span><div><strong>${escapeHTML(record.title)}</strong><small>${escapeHTML(record.detail)}</small></div><span class="result ${escapeHTML(record.className)}">${escapeHTML(record.result)}</span></div>`).join('') : '<p class="empty-state">未登録</p>';
    const matchCount = $('#match-record-count'); if (matchCount) matchCount.textContent = `${savedMatches !== null ? matchStored.length : matchRecords.length}件`;
  }
  function renderActivityMetrics() {
    const storedMatches = readMatchRecords();
    const matches = storedMatches !== null ? storedMatches : sampleMatchData;
    const wins = matches.filter((match) => match.result === 'win').length;
    const losses = matches.filter((match) => match.result === 'loss').length;
    const minutes = samplePracticeData.reduce((total, record) => total + record.minutes, 0);
    const decided = wins + losses;
    $('#match-win-rate').textContent = decided ? `${(wins / decided * 100).toFixed(1)}%` : '未集計';
    $('#match-record').textContent = `${wins}勝${losses}敗`;
    const stored = readPracticeRecords(); const month = new Date().toISOString().slice(0,7); const current = stored.filter((record) => record.practiceDate.startsWith(month)); const storedMinutes = current.reduce((sum, record) => sum + Number(record.durationMinutes || 0), 0);
    $('#practice-count').textContent = `${stored.length ? current.length : samplePracticeData.length}回`;
    $('#practice-hours').textContent = `${Math.round((stored.length ? storedMinutes : minutes) / 60)}時間`;
    const serveRecords = readArray(MEASUREMENT_STORAGE_KEY).filter((item) => (item.skillType === 'FIRST_SERVE' || item.skillType === 'SECOND_SERVE') && measurementRate(item) !== null).sort((a, b) => String(b.measurementDate).localeCompare(String(a.measurementDate)));
    $('#dashboard-serve-rate').textContent = serveRecords.length ? `${measurementRate(serveRecords[0]).toFixed(1)}%` : '未測定';
  }
  function readArray(key) { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }
  function latestEvaluation() { return readArray(EVALUATION_STORAGE_KEY).filter((item) => item && item.evaluationDate).sort((a, b) => String(b.evaluationDate).localeCompare(String(a.evaluationDate)))[0] || null; }
  function renderRadar() {
    const svg = $('#skill-radar-chart'); const item = latestEvaluation(); const cx = 210; const cy = 170; const radius = 112; const count = EVALUATION_SKILLS.length;
    const point = (value, index, scale = 1) => { const angle = -Math.PI / 2 + (Math.PI * 2 * index / count); return [cx + Math.cos(angle) * radius * scale * (value / 5), cy + Math.sin(angle) * radius * scale * (value / 5)]; };
    const axisPoint = (index, scale = 1) => { const angle = -Math.PI / 2 + (Math.PI * 2 * index / count); return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale]; };
    let markup = '<title id="radar-title">技術力自己評価のレーダーチャート</title><desc id="radar-description">フォアハンド、バックハンド、サーブ、リターン、ボレー、スマッシュ、メンタルの自己評価</desc>';
    [1, 2, 3, 4, 5].forEach((level) => markup += `<polygon points="${EVALUATION_SKILLS.map((_, i) => axisPoint(i, level / 5).join(',')).join(' ')}" fill="none" stroke="#D6E3DA"/>`);
    EVALUATION_SKILLS.forEach(([, label], index) => { const p = axisPoint(index, 1); const lp = axisPoint(index, 1.18); markup += `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#D6E3DA"/><text x="${lp[0]}" y="${lp[1]}" text-anchor="middle" dominant-baseline="middle" fill="#26332C" font-size="13" font-weight="700">${label}</text>`; });
    const values = item ? EVALUATION_SKILLS.map(([key]) => { const value = Number(item[key]); return Number.isFinite(value) && value >= 1 && value <= 5 ? value : null; }) : [];
    if (values.length && values.every((value) => value !== null)) markup += `<polygon points="${values.map((value, index) => point(value, index).join(',')).join(' ')}" fill="rgba(40,120,91,.25)" stroke="#28785B" stroke-width="3"/>`;
    values.forEach((value, index) => { if (value === null) return; const p = point(value, index); markup += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#C8E65C" stroke="#205740" stroke-width="2"><title>${EVALUATION_SKILLS[index][1]} ${value} / 5</title></circle>`; });
    if (!item) { markup += '<text x="210" y="175" text-anchor="middle" fill="#52645A" font-size="16">未評価</text>'; $('#skill-radar-date').textContent = '未評価'; $('#skill-radar-status').textContent = '技術力分析で自己評価を登録すると表示されます。'; } else { $('#skill-radar-date').textContent = `${item.evaluationDate} の最新評価`; $('#skill-radar-status').textContent = values.some((value) => value === null) ? '未評価の項目は表示していません。' : '技術力分析の最新の自己評価を表示しています。'; }
    svg.innerHTML = markup;
  }
  function measurementRate(item) { const attempts = Number(item.attemptCount); const successes = Number(item.successCount); return Number.isFinite(attempts) && attempts > 0 && Number.isFinite(successes) ? Math.max(0, Math.min(100, successes / attempts * 100)) : null; }
  function renderChart() {
    const selected = $('#growth-measure-select').value; const label = MEASUREMENT_SKILLS[selected]; const records = readArray(MEASUREMENT_STORAGE_KEY).filter((item) => item && item.measurementDate && item.skillType === selected && measurementRate(item) !== null);
    const byMonth = new Map(); records.forEach((item) => { const key = String(item.measurementDate).slice(0, 7); const current = byMonth.get(key) || { attempts: 0, successes: 0 }; current.attempts += Number(item.attemptCount); current.successes += Number(item.successCount); byMonth.set(key, current); });
    const data = [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, totals]) => ({ month, value: totals.successes / totals.attempts * 100 }));
    $('#growth-table-caption').textContent = `${label}の成功率（月別）`;
    const svg = $('#growth-chart'); const width = 720; const height = 260; const plot = { left: 42, right: 18, top: 20, bottom: 44 }; const innerW = width - plot.left - plot.right; const innerH = height - plot.top - plot.bottom; const x = (i) => plot.left + (data.length < 2 ? innerW / 2 : innerW * i / (data.length - 1)); const y = (value) => plot.top + innerH * (1 - value / 100);
    let markup = `<title id="chart-title">${label}の成功率の推移</title><desc id="chart-description">測定データを測定年月ごとに集計した成功率</desc>`;
    [0, 25, 50, 75, 100].forEach((value) => { const yy = y(value); markup += `<line x1="${plot.left}" y1="${yy}" x2="${width - plot.right}" y2="${yy}" stroke="#D6E3DA"/><text x="${plot.left - 10}" y="${yy + 4}" text-anchor="end" fill="#52645A" font-size="11">${value}%</text>`; });
    if (!data.length) { markup += '<text x="360" y="135" text-anchor="middle" fill="#52645A" font-size="16">測定データがありません</text>'; $('#growth-table-body').innerHTML = '<tr><td colspan="2">測定データがありません</td></tr>'; } else { if (data.length > 1) markup += `<polyline points="${data.map((item, i) => `${x(i)},${y(item.value)}`).join(' ')}" fill="none" stroke="#28785B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; data.forEach((item, i) => { markup += `<circle cx="${x(i)}" cy="${y(item.value)}" r="6" fill="#C8E65C" stroke="#205740" stroke-width="2"/><text x="${x(i)}" y="${y(item.value) - 14}" text-anchor="middle" fill="#26332C" font-size="12" font-weight="700">${item.value.toFixed(1)}%</text><text x="${x(i)}" y="${height - 12}" text-anchor="middle" fill="#52645A" font-size="11">${item.month}</text>`; }); $('#growth-table-body').innerHTML = data.map((item) => `<tr><th scope="row">${item.month}</th><td>${item.value.toFixed(1)}%</td></tr>`).join(''); }
    svg.innerHTML = markup;
  }
  function setupSidebar() { const toggle = $('.dashboard-menu-toggle'); const sidebar = $('#dashboard-sidebar'); const overlay = $('[data-sidebar-overlay]'); const close = () => { sidebar.classList.remove('is-open'); overlay.hidden = true; toggle.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'サイドメニューを開く'); }; toggle.addEventListener('click', () => { const open = !sidebar.classList.contains('is-open'); sidebar.classList.toggle('is-open', open); overlay.hidden = !open; toggle.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'サイドメニューを閉じる' : 'サイドメニューを開く'); }); $('[data-sidebar-close]').addEventListener('click', close); overlay.addEventListener('click', close); document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); }); window.matchMedia('(min-width: 768px)').addEventListener('change', close); }
  function setupGoal() {
    $('#goal-add').addEventListener('click', () => openGoalDialog());
    document.querySelectorAll('[data-dialog-close]').forEach((button) => button.addEventListener('click', closeGoalDialog));
    document.querySelectorAll('[data-goal-tab]').forEach((button) => button.addEventListener('click', () => {
      const tab = button.dataset.goalTab;
      document.querySelectorAll('[data-goal-tab]').forEach((item) => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', String(active)); });
      document.querySelectorAll('[data-goal-panel]').forEach((panel) => { panel.hidden = panel.dataset.goalPanel !== tab; });
    }));
    document.addEventListener('click', (event) => {
      const edit = event.target.closest('[data-goal-edit]');
      const archive = event.target.closest('[data-goal-archive]');
      const restore = event.target.closest('[data-goal-restore]');
      const remove = event.target.closest('[data-goal-delete]');
      if (edit) openGoalDialog(getGoals().find((goal) => goal.id === edit.dataset.goalEdit));
      if (archive && confirm('この目標をアーカイブしますか？アーカイブした目標は後から復元できます。')) { goalStore().archive(archive.dataset.goalArchive); renderGoalList(); showToast('目標をアーカイブしました。'); }
      if (restore && confirm('この目標を取り組み中の一覧に戻しますか？')) { goalStore().restore(restore.dataset.goalRestore); renderGoalList(); showToast('目標を復元しました。'); }
      if (remove && confirm('この目標を削除しますか？削除した目標は復元できません。')) { goalStore().remove(remove.dataset.goalDelete); renderGoalList(); showToast('目標を削除しました。'); }
    });
    $('#goal-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const title = $('#goal-input').value.trim(), focus = $('#focus-input').value.trim(), startDate = $('#start-input').value, dueDate = $('#due-input').value, rate = Number($('#rate-input').value), note = $('#note-input').value.trim();
      const error = $('#form-error');
      if (!title || title.length > 100 || !focus || focus.length > 200 || !startDate || (dueDate && dueDate < startDate) || !Number.isInteger(rate) || rate < 0 || rate > 100 || note.length > 500) { error.textContent = '目標名・重点課題・設定日を入力し、期限は設定日以降、達成率は0〜100の整数で入力してください。'; error.hidden = false; return; }
      const old = getGoals().find((goal) => goal.id === currentGoalId);
      goalStore().save({ ...old, id: currentGoalId || goalStore().createId(), title, name: title, focus, startDate, dueDate, rate, progress: rate, note, status: old?.status || goalStore().ACTIVE, archivedAt: old?.archivedAt || null });
      closeGoalDialog(); renderGoalList(); showToast('目標を保存しました。');
    });
  }
  function setupPlannedLinks() { document.querySelectorAll('[data-planned]').forEach((element) => element.addEventListener('click', (event) => { event.preventDefault(); showToast('この画面は実装予定です。'); })); }
  document.addEventListener('DOMContentLoaded', () => { renderGoalList(); renderRecords(); renderActivityMetrics(); renderRadar(); renderChart(); $('#growth-measure-select').addEventListener('change', renderChart); setupSidebar(); setupGoal(); setupPlannedLinks(); });
})();
