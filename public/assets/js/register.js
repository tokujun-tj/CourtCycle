// デモ用新規登録の入力チェックとプロフィール保存を担当します。
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#register-form');
  const submitButton = document.querySelector('#register-submit');
  const successMessage = document.querySelector('#register-success');
  const registerError = document.querySelector('#register-error');
  if (!form || !submitButton || !successMessage || !registerError) return;

  const DEMO_PROFILE_KEY = 'courtcycleDemoProfile';
  const TEST_EMAIL = 'test1@example.com';
  const fields = {
    username: document.querySelector('#username'), email: document.querySelector('#email'),
    password: document.querySelector('#password'), passwordConfirm: document.querySelector('#password-confirm'),
    level: document.querySelector('#tennis-level'), history: document.querySelector('#tennis-history')
  };
  const errors = {
    username: document.querySelector('#username-error'), email: document.querySelector('#email-error'),
    password: document.querySelector('#password-error'), passwordConfirm: document.querySelector('#password-confirm-error'),
    level: document.querySelector('#tennis-level-error'), history: document.querySelector('#tennis-history-error')
  };

  const setFieldError = (field, target, message) => {
    field.closest('.form-field').classList.toggle('has-error', Boolean(message));
    target.textContent = message;
  };

  const validate = () => {
    let valid = true;
    const username = fields.username.value.trim();
    const email = fields.email.value.trim().toLowerCase();
    const password = fields.password.value;
    const history = fields.history.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let profile = null;
    try {
      const savedProfile = sessionStorage.getItem(DEMO_PROFILE_KEY);
      profile = savedProfile ? JSON.parse(savedProfile) : null;
    } catch (error) {
      profile = null;
    }

    if (!username) { setFieldError(fields.username, errors.username, 'ユーザー名を入力してください。'); valid = false; }
    else if (username.length > 50) { setFieldError(fields.username, errors.username, 'ユーザー名は50文字以内で入力してください。'); valid = false; }
    else { setFieldError(fields.username, errors.username, ''); }

    if (!email) { setFieldError(fields.email, errors.email, 'メールアドレスを入力してください。'); valid = false; }
    else if (email.length > 254) { setFieldError(fields.email, errors.email, 'メールアドレスは254文字以内で入力してください。'); valid = false; }
    else if (!emailPattern.test(email)) { setFieldError(fields.email, errors.email, 'メールアドレスの形式が正しくありません。'); valid = false; }
    else if (email === TEST_EMAIL || (profile && profile.email === email)) { setFieldError(fields.email, errors.email, 'このメールアドレスは既存のデモ用アカウントと重複しています。'); valid = false; }
    else { setFieldError(fields.email, errors.email, ''); }

    if (!password) { setFieldError(fields.password, errors.password, 'パスワードを入力してください。'); valid = false; }
    else if (password.length < 8 || password.length > 64) { setFieldError(fields.password, errors.password, 'パスワードは8文字以上64文字以内で入力してください。'); valid = false; }
    else { setFieldError(fields.password, errors.password, ''); }

    if (!fields.passwordConfirm.value) { setFieldError(fields.passwordConfirm, errors.passwordConfirm, 'パスワード確認を入力してください。'); valid = false; }
    else if (fields.passwordConfirm.value !== password) { setFieldError(fields.passwordConfirm, errors.passwordConfirm, 'パスワードが一致しません。'); valid = false; }
    else { setFieldError(fields.passwordConfirm, errors.passwordConfirm, ''); }

    if (!fields.level.value) { setFieldError(fields.level, errors.level, 'テニスレベルを選択してください。'); valid = false; }
    else { setFieldError(fields.level, errors.level, ''); }

    if (history && (!/^\d+$/.test(history) || Number(history) > 100)) { setFieldError(fields.history, errors.history, 'テニス歴は0～100年の整数で入力してください。'); valid = false; }
    else { setFieldError(fields.history, errors.history, ''); }
    return valid;
  };

  const bindPasswordToggle = (input, button, label) => button.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? '非表示' : '表示';
    button.setAttribute('aria-label', `${label}を${show ? '非表示' : '表示'}`);
    button.setAttribute('aria-pressed', String(show));
  });
  bindPasswordToggle(fields.password, document.querySelector('#password-toggle'), 'パスワード');
  bindPasswordToggle(fields.passwordConfirm, document.querySelector('#password-confirm-toggle'), 'パスワード確認');

  Object.values(fields).forEach((field) => field.addEventListener('input', () => { registerError.hidden = true; validate(); }));
  fields.level.addEventListener('change', () => { registerError.hidden = true; validate(); });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    registerError.hidden = true;
    if (!validate()) return;
    submitButton.disabled = true;
    try {
      sessionStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify({ username: fields.username.value.trim(), email: fields.email.value.trim().toLowerCase(), tennisLevel: fields.level.value, tennisHistory: fields.history.value === '' ? null : Number(fields.history.value), registeredAt: new Date().toISOString() }));
      form.hidden = true;
      successMessage.hidden = false;
      successMessage.focus();
    } catch (error) {
      submitButton.disabled = false;
      registerError.textContent = '登録情報を保存できませんでした。ブラウザのセッション設定を確認してください。';
      registerError.hidden = false;
    }
  });
});
