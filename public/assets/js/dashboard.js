(() => {
  'use strict';
  const STORAGE_KEY = 'courcycle.dashboard.goal.v1';
  const sampleGoal = { name: '市民大会ベスト8進出', focus: 'セカンドサーブの安定性向上', rate: 60 };
  let growthData = [60, 65, 63, 72, 75, 80];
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

  function getGoal() { try { const saved = localStorage.getItem(STORAGE_KEY); return saved ? { ...sampleGoal, ...JSON.parse(saved) } : sampleGoal; } catch { return sampleGoal; } }
  function renderGoal(goal) {
    const rate = Math.max(0, Math.min(100, Number(goal.rate)));
    $('#goal-name').textContent = goal.name;
    $('#goal-focus').textContent = goal.focus;
    $('#goal-rate').textContent = `${rate}%`;
    $('#goal-progress-bar').style.width = `${rate}%`;
    const progress = $('.progress-track'); progress.setAttribute('aria-valuenow', String(rate));
    $('#goal-progress-note').textContent = rate >= 100 ? '目標達成です。次の一歩を設定しましょう。' : `あと${100 - rate}%で目標達成です。継続して記録しましょう。`;
  }
  function openGoalDialog() { const goal = getGoal(); $('#goal-input').value = goal.name; $('#focus-input').value = goal.focus; $('#rate-input').value = goal.rate; $('#form-error').hidden = true; $('#goal-dialog').showModal(); $('#goal-input').focus(); }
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
  }
  function syncSkillMeasurement() {
    try {
      const records = JSON.parse(localStorage.getItem('courcycle.skillMeasurements.v1') || '[]');
      const serves = records.filter((item) => item.skillType === 'FIRST_SERVE' || item.skillType === 'SECOND_SERVE')
        .sort((a, b) => String(b.measurementDate).localeCompare(String(a.measurementDate)));
      if (!serves.length) return;
      const latest = serves[0];
      const rate = Number((latest.successCount / latest.attemptCount * 100).toFixed(1));
      const metric = $('#dashboard-serve-rate');
      if (metric) metric.textContent = `${rate}%`;
      growthData = [...growthData.slice(0, -1), rate];
    } catch { /* 技術測定が未登録の場合はサンプル表示を維持 */ }
  }
  function renderChart() {
    const svg = $('#growth-chart'); const width = 720; const height = 260; const plot = { left: 42, right: 18, top: 20, bottom: 44 }; const innerW = width - plot.left - plot.right; const innerH = height - plot.top - plot.bottom;
    const x = (i) => plot.left + (innerW * i / (growthData.length - 1)); const y = (v) => plot.top + innerH * (1 - v / 100);
    let markup = '';
    [0, 25, 50, 75, 100].forEach((value) => { const yy = y(value); markup += `<line x1="${plot.left}" y1="${yy}" x2="${width - plot.right}" y2="${yy}" stroke="#D6E3DA" stroke-width="1"/><text x="${plot.left - 10}" y="${yy + 4}" text-anchor="end" fill="#52645A" font-size="11">${value}%</text>`; });
    const points = growthData.map((value, i) => `${x(i)},${y(value)}`).join(' '); markup += `<polyline points="${points}" fill="none" stroke="#28785B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    growthData.forEach((value, i) => { markup += `<circle cx="${x(i)}" cy="${y(value)}" r="6" fill="#C8E65C" stroke="#205740" stroke-width="2"/><text x="${x(i)}" y="${y(value) - 14}" text-anchor="middle" fill="#26332C" font-size="12" font-weight="700">${value}%</text><text x="${x(i)}" y="${height - 12}" text-anchor="middle" fill="#52645A" font-size="11">${i + 1}か月目</text>`; });
    svg.insertAdjacentHTML('beforeend', markup); $('#growth-table-body').innerHTML = growthData.map((value, i) => `<tr><th scope="row">${i + 1}か月目</th><td>${value}%</td></tr>`).join('');
  }
  function setupSidebar() { const toggle = $('.dashboard-menu-toggle'); const sidebar = $('#dashboard-sidebar'); const overlay = $('[data-sidebar-overlay]'); const close = () => { sidebar.classList.remove('is-open'); overlay.hidden = true; toggle.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'サイドメニューを開く'); }; toggle.addEventListener('click', () => { const open = !sidebar.classList.contains('is-open'); sidebar.classList.toggle('is-open', open); overlay.hidden = !open; toggle.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'サイドメニューを閉じる' : 'サイドメニューを開く'); }); $('[data-sidebar-close]').addEventListener('click', close); overlay.addEventListener('click', close); document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); }); window.matchMedia('(min-width: 768px)').addEventListener('change', close); }
  function setupGoal() { document.querySelectorAll('[data-goal-edit]').forEach((button) => button.addEventListener('click', openGoalDialog)); document.querySelectorAll('[data-dialog-close]').forEach((button) => button.addEventListener('click', closeGoalDialog)); $('#goal-form').addEventListener('submit', (event) => { event.preventDefault(); const name = $('#goal-input').value.trim(); const focus = $('#focus-input').value.trim(); const rate = Number($('#rate-input').value); const error = $('#form-error'); if (!name || !focus || !Number.isInteger(rate) || rate < 0 || rate > 100) { error.textContent = '目標と重点課題を入力し、達成率は0〜100の整数で入力してください。'; error.hidden = false; return; } const goal = { name, focus, rate }; localStorage.setItem(STORAGE_KEY, JSON.stringify(goal)); renderGoal(goal); closeGoalDialog(); showToast('目標を保存しました。'); }); $('[data-goal-delete]').addEventListener('click', () => { if (!confirm('登録した目標を削除しますか？')) return; localStorage.removeItem(STORAGE_KEY); renderGoal(sampleGoal); showToast('目標を削除しました。サンプルデータに戻しました。'); }); }
  function setupPlannedLinks() { document.querySelectorAll('[data-planned]').forEach((element) => element.addEventListener('click', (event) => { event.preventDefault(); showToast('この画面は実装予定です。'); })); }
  document.addEventListener('DOMContentLoaded', () => { renderGoal(getGoal()); renderRecords(); syncSkillMeasurement(); renderActivityMetrics(); renderChart(); setupSidebar(); setupGoal(); setupPlannedLinks(); });
})();
