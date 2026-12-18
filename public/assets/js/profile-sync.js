// セッション中のデモプロフィールを各メイン画面のヘッダーへ反映します。
document.addEventListener('DOMContentLoaded', () => {
  const fallback = { username: '佐藤健太' };
  let profile = fallback;
  try { profile = { ...fallback, ...(JSON.parse(sessionStorage.getItem('courtcycleDemoProfile') || 'null') || {}) }; } catch { /* 初期値を使用 */ }
  document.querySelectorAll('.user-name').forEach((element) => { element.textContent = profile.username; });
  document.querySelectorAll('.profile-button').forEach((element) => { element.textContent = profile.username.trim().charAt(0) || '人'; });
});
