(function () {
  'use strict';
  const notice = document.createElement('aside');
  notice.className = 'site-disclaimer';
  notice.setAttribute('role', 'note');
  notice.innerHTML = '<div class="site-disclaimer__inner"><strong>架空サイト・職業訓練 制作実習作品</strong><p>本サイトは職業訓練の制作実習で作成した学習用Webアプリです。実在する企業・店舗・施設・サービスとは関係ありません。</p></div>';
  const skipLink = document.querySelector('.skip-link');
  const firstHeader = document.querySelector('header');
  (skipLink || firstHeader || document.body).insertAdjacentElement('afterend', notice);

  const formNotice = document.createElement('aside');
  formNotice.className = 'demo-notice demo-notice--global';
  formNotice.setAttribute('role', 'note');
  formNotice.innerHTML = '<strong>制作実習・デモ用フォーム</strong><p>このフォームは制作実習用です。実際のアカウント登録・認証は行われません。実際の氏名、メールアドレス、パスワードなどの個人情報は入力しないでください。</p>';
  const main = document.querySelector('main');
  if (main && document.querySelector('form')) main.insertAdjacentElement('afterbegin', formNotice);

  const footerText = '<div class="site-footer__disclaimer"><div class="site-footer__disclaimer-inner"><strong>本サイトは架空のWebアプリです</strong><p>本サイトは職業訓練の制作実習として制作した学習用サイトです。掲載されているサービスは架空のものであり、実際の営業やサービス提供は行っておりません。</p></div></div>';
  document.querySelectorAll('footer').forEach((footer) => {
    if (!footer.querySelector('.site-footer__disclaimer')) footer.insertAdjacentHTML('afterbegin', footerText);
  });
  if (!document.querySelector('footer')) {
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = footerText;
    document.body.appendChild(footer);
  }
}());
