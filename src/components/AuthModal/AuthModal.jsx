import { useState } from "react";
import { signIn, signUp } from "../../lib/supabase";
import Icon from "../../components/Icon/Icon";
import "./AuthModal.css";

export default function AuthModal({ onClose, onAuth }) {
  const [tab,      setTab]      = useState("login");
  const [role,     setRole]     = useState("client");
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  async function handleSubmit() {
    if (!email || !password) return;
    setLoading(true);
    setError("");

    try {
      if (tab === "login") {
        const { data, error } = await signIn(email, password);
        if (error) throw error;
        const user = data.user;
        onAuth({
          id:    user.id,
          name:  user.user_metadata?.name || email.split("@")[0],
          email: user.email,
          role:  user.user_metadata?.role || "client",
        });
      } else {
        if (!name.trim()) { setError("Введите ваше имя"); setLoading(false); return; }
        if (password.length < 6) { setError("Пароль минимум 6 символов"); setLoading(false); return; }

        const { data, error } = await signUp(email, password, { name: name.trim(), role });
        if (error) throw error;

        // Email confirmation required — user exists but no session yet
        if (!data.session) {
          setError("Письмо отправлено на " + email + ". Подтвердите email и войдите.");
          setLoading(false);
          return;
        }

        // Auto-confirmed (email confirmation disabled in Supabase settings)
        if (data.user) {
          onAuth({
            id:    data.user.id,
            name:  name.trim(),
            email: data.user.email,
            role,
          });
        }
      }
    } catch (err) {
      const msg = err?.message || "Ошибка. Попробуйте снова";
      if (msg.includes("Invalid login")) setError("Неверный email или пароль");
      else if (msg.includes("already registered")) setError("Этот email уже зарегистрирован");
      else setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSubmit();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="auth-modal__top">
          <div className="auth-modal__emoji"><Icon name="wave" size={36} color="var(--accent)" /></div>
          <h2 className="auth-modal__title">
            {tab === "login" ? "Добро пожаловать" : "Создать аккаунт"}
          </h2>
          <p className="auth-modal__subtitle">
            {tab === "login" ? "Войдите в свой аккаунт" : "Зарегистрируйтесь бесплатно"}
          </p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === "login" ? "auth-tab--active" : ""}`}
            onClick={() => { setTab("login"); setError(""); }}
          >
            Войти
          </button>
          <button
            className={`auth-tab ${tab === "register" ? "auth-tab--active" : ""}`}
            onClick={() => { setTab("register"); setError(""); }}
          >
            Регистрация
          </button>
        </div>

        <div className="auth-modal__form">
          {tab === "register" && (
            <div>
              <label className="form-label">Ваше имя</label>
              <input
                className="input"
                placeholder="Иван Иванов"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
          )}

          <div>
            <label className="form-label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Пароль</label>
            <input
              className="input"
              type="password"
              placeholder="Минимум 6 символов"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {tab === "register" && (
            <div>
              <label className="form-label">Я хочу</label>
              <div className="role-selector">
                <button
                  className={`role-btn ${role === "client" ? "role-btn--active" : ""}`}
                  onClick={() => setRole("client")}
                  type="button"
                >
                  <Icon name="cart" size={16} /> Найти мастера
                </button>
                <button
                  className={`role-btn ${role === "master" ? "role-btn--active" : ""}`}
                  onClick={() => setRole("master")}
                  type="button"
                >
                  <Icon name="wrench" size={16} /> Стать мастером
                </button>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="auth-modal__error">
              {error}
            </div>
          )}

          <button
            className="btn btn--primary btn--lg btn--full"
            onClick={handleSubmit}
            disabled={loading || !email || !password}
          >
            {loading ? (
              <span className="auth-modal__spinner" />
            ) : tab === "login" ? "Войти" : "Создать аккаунт"}
          </button>
        </div>

        <p className="auth-modal__agree">
          Входя, вы соглашаетесь с{" "}
          <span className="auth-modal__agree-link">Правилами использования</span>
        </p>
      </div>
    </div>
  );
}
