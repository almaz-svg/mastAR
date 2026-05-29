import { useState, useEffect } from "react";
import { onAuthStateChange, signOut as sbSignOut } from "./lib/supabase";

// Стили
import "./styles/global.css";

// Контексты
import { LangContext, ThemeContext, FavContext } from "./context";

// Компоненты
import Navbar     from "./components/Navbar/Navbar";
import Footer     from "./components/Footer/Footer";
import AuthModal  from "./components/AuthModal/AuthModal";
import OrderModal from "./components/OrderModal/OrderModal";
import ChatModal  from "./components/ChatModal/ChatModal";
import Toast      from "./components/Toast/Toast";
import BottomNav  from "./components/BottomNav/BottomNav";
import Icon       from "./components/Icon/Icon";

// Страницы
import HomePage          from "./pages/HomePage/HomePage";
import MastersPage       from "./pages/MastersPage/MastersPage";
import MasterProfilePage from "./pages/MasterProfilePage/MasterProfilePage";
import UserProfilePage   from "./pages/UserProfilePage/UserProfilePage";

// i18n
import { TRANSLATIONS } from "./i18n";

export default function App() {
  // ── Routing ──
  const [page, setPage] = useState("home");

  // ── User ──
  const [user, setUser] = useState(null);

  // ── Lang ──
  const [lang, setLang] = useState(() => localStorage.getItem("mastar_lang") || "ru");
  useEffect(() => { localStorage.setItem("mastar_lang", lang); }, [lang]);

  // ── Supabase auth listener ──
  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((sbUser) => {
      if (sbUser) {
        setUser({
          id:    sbUser.id,
          name:  sbUser.user_metadata?.name || sbUser.email.split("@")[0],
          email: sbUser.email,
          role:  sbUser.user_metadata?.role || "client",
        });
      } else {
        setUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Theme ──
  const [theme, setTheme] = useState(() => localStorage.getItem("mastar_theme") || "light");
  useEffect(() => {
    localStorage.setItem("mastar_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // ── Favorites ──
  const [favs, setFavs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mastar_favs") || "[]"); } catch { return []; }
  });
  const toggleFav = (masterId) => {
    setFavs((prev) => {
      const next = prev.includes(masterId) ? prev.filter((id) => id !== masterId) : [...prev, masterId];
      localStorage.setItem("mastar_favs", JSON.stringify(next));
      return next;
    });
  };

  // ── Modals ──
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [orderMaster,   setOrderMaster]   = useState(null);
  const [chatMaster,    setChatMaster]    = useState(null);

  // ── Page data ──
  const [selectedMaster,  setSelectedMaster]  = useState(null);
  const [initialCategory, setInitialCategory] = useState("");

  // ── Toast ──
  const [toast, setToast] = useState(null);
  function showToast(message, icon = null) { setToast({ message, icon: icon || <Icon name="check" size={20} color="var(--green, #22C55E)" /> }); }

  // ── i18n helper ──
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.ru;

  /* ─── Handlers ─── */

  function navigate(targetPage) {
    if (targetPage === "profile" && !user) { setShowAuthModal(true); return; }
    if (targetPage === "favorites" && !user) { setShowAuthModal(true); return; }
    setPage(targetPage);
    window.scrollTo(0, 0);
  }

  function handleSearch() { setInitialCategory(""); navigate("masters"); }
  function handleCategoryClick(categoryId) { setInitialCategory(categoryId); navigate("masters"); }
  function handleViewMaster(master) { setSelectedMaster(master); navigate("masterProfile"); }

  function handleOrderClick(master) {
    if (!user) { setShowAuthModal(true); return; }
    setOrderMaster(master);
  }

  function handleChatClick(master) {
    if (!user) { setShowAuthModal(true); return; }
    setChatMaster(master);
  }

  function handleAuthSuccess(userData) {
    setUser(userData);
    setShowAuthModal(false);
    showToast(`${tr.auth.welcome} ${userData.name}!`, <Icon name="party" size={20} color="var(--accent)" />);
  }

  async function handleLogout() {
    await sbSignOut();
    setUser(null);
    navigate("home");
    showToast(lang === "kz" ? "Жүйеден шықтыңыз" : lang === "en" ? "Logged out" : "Вы вышли из аккаунта", <Icon name="wave" size={20} />);
  }

  function handleOrderSuccess() {
    setOrderMaster(null);
    showToast(tr.order.success);
  }

  /* ─── Render ─── */

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <ThemeContext.Provider value={{ theme, setTheme }}>
        <FavContext.Provider value={{ favs, toggleFav }}>
          <div>
            <Navbar
              currentPage={page}
              user={user}
              onNavigate={navigate}
              onOpenAuth={() => setShowAuthModal(true)}
              onLogout={handleLogout}
            />

            {page === "home" && (
              <HomePage
                onSearch={handleSearch}
                onCategoryClick={handleCategoryClick}
                onViewMaster={handleViewMaster}
                onOrder={handleOrderClick}
              />
            )}

            {page === "masters" && (
              <MastersPage
                initialCategory={initialCategory}
                onViewMaster={handleViewMaster}
                onOrder={handleOrderClick}
              />
            )}

            {page === "masterProfile" && selectedMaster && (
              <MasterProfilePage
                master={selectedMaster}
                onBack={() => navigate("masters")}
                onOrder={handleOrderClick}
                onChat={handleChatClick}
              />
            )}

            {page === "profile" && user && (
              <UserProfilePage
                user={user}
                onLogout={handleLogout}
                onViewMaster={handleViewMaster}
              />
            )}

            {page === "favorites" && (
              <UserProfilePage
                user={user}
                onLogout={handleLogout}
                onViewMaster={handleViewMaster}
                initialTab="favorites"
              />
            )}

            <Footer />

            {/* Mobile bottom nav */}
            <BottomNav currentPage={page} onNavigate={navigate} />

            {/* Modals */}
            {showAuthModal && (
              <AuthModal
                onClose={() => setShowAuthModal(false)}
                onAuth={handleAuthSuccess}
              />
            )}

            {orderMaster && (
              <OrderModal
                master={orderMaster}
                user={user}
                onClose={() => setOrderMaster(null)}
                onSuccess={handleOrderSuccess}
              />
            )}

            {chatMaster && (
              <ChatModal
                master={chatMaster}
                onClose={() => setChatMaster(null)}
              />
            )}

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                icon={toast.icon}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </FavContext.Provider>
      </ThemeContext.Provider>
    </LangContext.Provider>
  );
}
