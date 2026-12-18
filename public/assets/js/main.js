// CourtCycle 共通JavaScript：スマートフォン用メニューの開閉を担当します。
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#global-nav');

  // デモログアウト時は保存した認証状態だけを破棄します。利用者の記録データは変更しません。
  document.querySelectorAll('.sidebar-link--logout').forEach((link) => {
    link.addEventListener('click', () => sessionStorage.removeItem('courtcycleDemoAuthenticated'));
  });

  if (!toggle || !navigation) return;

  const closeMenu = () => {
    toggle.classList.remove('is-open');
    navigation.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'メニューを開く');
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('is-open');
    navigation.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
  });

  // メニュー内のリンクを選んだら、スマートフォンではメニューを閉じます。
  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  // Escキーでも閉じられるようにして、キーボード操作に対応します。
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      closeMenu();
      toggle.focus();
    }
  });

  // 画面をPC幅に広げたとき、開いたままのモバイルメニューをリセットします。
  window.matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });
});
