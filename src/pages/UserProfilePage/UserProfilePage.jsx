import { useState, useEffect } from "react";
import { getMyOrders, getMasterOrders, updateOrderStatus, supabase } from "../../lib/supabase";
import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import Icon from "../../components/Icon/Icon";
import "./UserProfilePage.css";

export default function UserProfilePage({ user, onLogout }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.ru;

  const [name, setName]   = useState(user.name);
  const [phone, setPhone] = useState("");
  const [about, setAbout] = useState("");

  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [masterProfile, setMasterProfile] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const avatarUrl = `https://i.pravatar.cc/88?u=${user.email}`;

  useEffect(() => {
    async function loadData() {
      setLoadingOrders(true);
      try {
        if (user.role === "master") {
          // Fetch master profile for rating/review stats
          const { data: masterData } = await supabase
            .from("masters")
            .select("rating, reviews_count")
            .eq("user_id", user.id)
            .maybeSingle();
          if (masterData) {
            setMasterProfile(masterData);
          }

          const { data: ordersData } = await getMasterOrders(user.id);
          setOrders(ordersData || []);
        } else {
          const { data: ordersData } = await getMyOrders(user.id);
          setOrders(ordersData || []);
        }
      } catch (err) {
        console.error("Error loading profile data:", err);
      } finally {
        setLoadingOrders(false);
      }
    }
    if (user?.id) {
      loadData();
    }
  }, [user]);

  async function handleStatusUpdate(orderId, newStatus) {
    setUpdatingId(orderId);
    try {
      const { error } = await updateOrderStatus(orderId, newStatus);
      if (error) throw error;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      alert("Не удалось обновить статус заказа: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case "pending": return "status-badge--pending";
      case "accepted": return "status-badge--accepted";
      case "in_progress": return "status-badge--in-progress";
      case "done": return "status-badge--done";
      case "cancelled": return "status-badge--cancelled";
      default: return "";
    }
  }

  function getStatusText(status) {
    if (status === "in_progress") return tr.profile.statusInProgress;
    return tr.profile[`status${status.charAt(0).toUpperCase() + status.slice(1)}`] || status;
  }

  const stats = user.role === "master"
    ? [
        { value: orders.length.toString(), label: tr.profile.orderHistory || "Заказов" },
        { value: masterProfile?.reviews_count?.toString() || "0", label: tr.masterProfile.reviews || "Отзывов" },
        { value: masterProfile?.rating ? Number(masterProfile.rating).toFixed(1) : "5.0", label: "Рейтинг" },
      ]
    : [
        { value: orders.length.toString(), label: tr.profile.orderHistory || "Заказов" },
        { value: `${orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + (o.price || 0), 0).toLocaleString()} ₸`, label: "Потрачено" },
        { value: orders.filter(o => o.status === 'accepted' || o.status === 'in_progress').length.toString(), label: "Активные" },
      ];

  return (
    <div className="user-profile-page">
      <div className="container">
        <div className="user-profile-page__inner">

          <div className="user-profile-card">
            {/* Обложка */}
            <div className="user-profile-card__cover" />

            <div className="user-profile-card__body">
              {/* Аватар + кнопка редактировать */}
              <div className="user-profile-card__top-row">
                <div className="user-profile-card__avatar-wrap">
                  <img
                    className="user-profile-card__avatar"
                    src={avatarUrl}
                    alt={user.name}
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=88&background=EBF0FD&color=1A56DB`;
                    }}
                  />
                </div>
                <button className="btn btn--outline btn--sm"><Icon name="edit" size={14} /> {tr.profile.editName || "Редактировать"}</button>
              </div>

              {/* Имя, email, роль */}
              <h2 className="user-profile-card__name">{user.name}</h2>
              <p className="user-profile-card__email">{user.email}</p>
              <span className={`badge ${user.role === "master" ? "badge--green" : "badge--blue"}`}>
                {user.role === "master" ? <><Icon name="wrench" size={14} /> Мастер</> : <><Icon name="cart" size={14} /> Клиент</>}
              </span>

              <hr className="divider" />

              {/* Статистика */}
              <div className="user-profile-card__stats">
                {stats.map((stat) => (
                  <div key={stat.label} className="user-stat">
                    <div className="user-stat__value">{stat.value}</div>
                    <div className="user-stat__label">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Вкладки */}
              <div className="profile-tabs">
                <button
                  className={`profile-tab-btn ${activeTab === "orders" ? "profile-tab-btn--active" : ""}`}
                  onClick={() => setActiveTab("orders")}
                >
                  <Icon name="folder" size={15} /> {user.role === "master" ? tr.profile.tabReceivedOrders : tr.profile.tabOrders}
                </button>
                <button
                  className={`profile-tab-btn ${activeTab === "info" ? "profile-tab-btn--active" : ""}`}
                  onClick={() => setActiveTab("info")}
                >
                  <Icon name="user" size={15} /> {tr.profile.tabPersonal}
                </button>
              </div>

              {/* Содержимое вкладок */}
              {activeTab === "info" ? (
                <div className="user-profile-card__form-section anim-fade-up">
                  <div className="user-profile-card__form-title">{tr.profile.tabPersonal}</div>
                  <div className="user-profile-card__form">
                    <div>
                      <label className="form-label">{tr.auth.name}</label>
                      <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">Email</label>
                      <input className="input" value={user.email} readOnly style={{ opacity: 0.65 }} />
                    </div>
                    <div>
                      <label className="form-label">{tr.order.phone}</label>
                      <input
                        className="input"
                        placeholder="+7 (___) ___ __ __"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label">{lang === "kz" ? "Өзім туралы" : lang === "en" ? "About me" : "О себе"}</label>
                      <textarea
                        className="input"
                        rows={3}
                        placeholder={lang === "kz" ? "Өзіңіз туралы айтыңыз..." : lang === "en" ? "Tell us about yourself..." : "Расскажите о себе..."}
                        value={about}
                        onChange={(e) => setAbout(e.target.value)}
                      />
                    </div>
                    <button className="btn btn--primary" style={{ alignSelf: "flex-start" }}>
                      {tr.profile.save}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="orders-section anim-fade-up">
                  {loadingOrders ? (
                    <div className="orders-loading">
                      <span className="order-modal__spinner" style={{ borderTopColor: "var(--accent)" }} />
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="orders-empty">
                      <div className="orders-empty__icon"><Icon name="package" size={48} color="var(--muted)" /></div>
                      <div className="orders-empty__text">{tr.profile.noOrders}</div>
                    </div>
                  ) : (
                    <div className="orders-list">
                      {orders.map((order) => (
                        <div key={order.id} className="order-item-card">
                          <div className="order-item-card__header">
                            <span className="order-item-card__id">
                              ID: #{order.id.slice(0, 8)}
                            </span>
                            <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                              {getStatusText(order.status)}
                            </span>
                          </div>

                          <div className="order-item-card__body">
                            {user.role === "master" ? (
                              <div className="order-contact-info">
                                <div className="order-contact-title">{tr.profile.orderClient}:</div>
                                <div className="order-contact-name">{order.client?.name || "Клиент"}</div>
                                <div className="order-contact-phone">
                                  <Icon name="phone" size={14} /> {tr.profile.clientPhone}: <strong>{order.contact}</strong>
                                </div>
                              </div>
                            ) : (
                              <div className="order-master-info">
                                <div className="order-contact-title">{tr.profile.orderMaster}:</div>
                                <div className="order-master-details">
                                  <img
                                    className="order-master-avatar"
                                    src={order.masters?.avatar}
                                    alt={order.masters?.name}
                                    onError={(e) => {
                                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(order.masters?.name || "M")}&size=32&background=EBF0FD&color=1A56DB`;
                                    }}
                                  />
                                  <div className="order-master-meta">
                                    <div className="order-master-name">{order.masters?.name || "Мастер"}</div>
                                    <div className="order-master-category">{order.masters?.category}</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="order-details-text">
                              <strong>{lang === "kz" ? "Тапсырма" : lang === "en" ? "Task" : "Задача"}:</strong> {order.task}
                            </div>

                            <div className="order-details-meta-row">
                              <div>
                                <Icon name="calendar" size={14} /> {tr.profile.orderDate}: <strong>{new Date(order.date).toLocaleDateString(lang)}</strong> ({order.time_slot})
                              </div>
                              <div className="order-price-tag">
                                {tr.profile.orderPrice}: <strong>{order.price?.toLocaleString()} ₸</strong>
                              </div>
                            </div>

                            {order.status === "accepted" && (
                              <div className="order-badge-paid-label">
                                <Icon name="credit-card" size={14} /> {lang === "kz" ? "Қолданба арқылы төленді" : lang === "en" ? "Paid in Application" : "Оплачено через приложение"}
                              </div>
                            )}
                          </div>

                          {/* Master Actions */}
                          {user.role === "master" && (order.status === "accepted" || order.status === "in_progress") && (
                            <div className="order-item-card__actions">
                              {order.status === "accepted" && (
                                <>
                                  <button
                                    className="btn btn--primary btn--sm"
                                    disabled={updatingId === order.id}
                                    onClick={() => handleStatusUpdate(order.id, "in_progress")}
                                  >
                                    <Icon name="rocket" size={14} /> {tr.profile.startWork}
                                  </button>
                                  <button
                                    className="btn btn--outline btn--sm btn--danger"
                                    disabled={updatingId === order.id}
                                    onClick={() => handleStatusUpdate(order.id, "cancelled")}
                                  >
                                    ✕ {tr.profile.cancelOrder}
                                  </button>
                                </>
                              )}
                              {order.status === "in_progress" && (
                                <button
                                  className="btn btn--primary btn--sm"
                                  style={{ background: "var(--green)" }}
                                  disabled={updatingId === order.id}
                                  onClick={() => handleStatusUpdate(order.id, "done")}
                                >
                                  <Icon name="check" size={14} /> {tr.profile.completeWork}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <hr className="divider" />

              <button className="btn btn--ghost btn--danger" onClick={onLogout}>
                <Icon name="logout" size={16} /> Выйти из аккаунта
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

