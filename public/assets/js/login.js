// ログイン画面のデモ認証と入力チェックを担当します。
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#login-form');
  const email = document.querySelector('#email');
  const password = document.querySelector('#password');
  const passwordToggle = document.querySelector('#password-toggle');
  const loginError = document.querySelector('#login-error');
  const emailError = document.querySelector('#email-error');
  const passwordError = document.querySelector('#password-error');

  if (!form || !email || !password || !passwordToggle) return;

  const TEST_EMAIL = 'test1@example.com';
  const TEST_PASSWORD = 'CourtCycle2026!';
  const AUTH_KEY = 'courtcycleDemoAuthenticated';

  const setFieldError = (field, message, target) => {
    field.closest('.form-field').classList.toggle('has-error', Boolean(message));
    target.textContent = message;
  };

  const validate = () => {
    let valid = true;
    const normalizedEmail = email.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail) {
      setFieldError(email, 'メールアドレスを入力してください。', emailError);
      valid = false;
    } else if (normalizedEmail.length > 254) {
      setFieldError(email, 'メールアドレスは254文字以内で入力してください。', emailError);
      valid = false;
    } else if (!emailPattern.test(normalizedEmail)) {
      setFieldError(email, 'メールアドレスの形式が正しくありません。', emailError);
      valid = false;
    } else {
      setFieldError(email, '', emailError);
    }

    if (!password.value) {
      setFieldError(password, 'パスワードを入力してください。', passwordError);
      valid = false;
    } else {
      setFieldError(password, '', passwordError);
    }

    return valid;
  };

  passwordToggle.addEventListener('click', () => {
    const isPassword = password.type === 'password';
    password.type = isPassword ? 'text' : 'password';
    passwordToggle.textContent = isPassword ? '非表示' : '表示';
    passwordToggle.setAttribute('aria-label', isPassword ? 'パスワードを非表示' : 'パスワードを表示');
    passwordToggle.setAttribute('aria-pressed', String(isPassword));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    loginError.hidden = true;
    loginError.textContent = '';

    if (!validate()) return;

    if (email.value.trim().toLowerCase() === TEST_EMAIL && password.value === TEST_PASSWORD) {
      // 認証状態だけを保存し、パスワードは保存しません。
      sessionStorage.setItem(AUTH_KEY, 'true');
      window.location.href = 'dashboard.html';
      return;
    }

    loginError.textContent = 'メールアドレスまたはパスワードが正しくありません。';
    loginError.hidden = false;
    password.focus();
  });

  [email, password].forEach((field) => {
    field.addEventListener('input', () => {
      loginError.hidden = true;
      loginError.textContent = '';
      validate();
    });
  });
});
