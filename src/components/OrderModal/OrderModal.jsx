import { useState } from "react";
import StarRating from "../StarRating/StarRating";
import Icon from "../Icon/Icon";
import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import { createOrder } from "../../lib/supabase";
import "./OrderModal.css";

const TIME_SLOTS = ["timeMorning", "timeAfternoon", "timeEvening"];

export default function OrderModal({ master, user, onClose, onSuccess }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang]?.order || TRANSLATIONS.ru.order;

  // Booking details
  const [task,     setTask]     = useState("");
  const [date,     setDate]     = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [contact,  setContact]  = useState(user?.phone || "");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [done,     setDone]     = useState(false);

  // Payment details
  const [step, setStep] = useState("form"); // 'form' | 'payment'
  const [payMethod, setPayMethod] = useState("card"); // 'card' | 'kaspi'
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isFlipped, setIsFlipped] = useState(false);

  const isValid = task.trim() && date && timeSlot && contact.trim();

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(" ") || "";
    setCardNumber(formatted);
  };

  const handleCardExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 3) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setCardExpiry(value);
  };

  const getCardType = (num) => {
    const clean = num.replace(/\D/g, "");
    if (clean.startsWith("4")) return "Visa";
    if (clean.startsWith("5")) return "MasterCard";
    if (clean.startsWith("6")) return "Maestro";
    return "MIR";
  };

  const isCardValid =
    cardNumber.replace(/\s/g, "").length === 16 &&
    cardName.trim().length >= 3 &&
    cardExpiry.length === 5 &&
    cardCvv.length === 3;

  const isPaymentValid = payMethod === "kaspi" || isCardValid;

  async function handleSubmit() {
    if (!isValid || !isPaymentValid) return;
    setLoading(true);
    setError("");

    // Simulate payment loading state for 1.5 seconds
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      const orderData = {
        master_id: master.supabaseId || master.id || null,
        client_id: user?.id || null,
        task:      task.trim(),
        date,
        time_slot: timeSlot,
        contact:   contact.trim(),
        status:    "accepted", // Paid order is automatically accepted
        price:     master.price || 0,
      };

      // Create in Supabase if master.supabaseId is valid, else simulate database write
      const hasSupabaseId = typeof master.supabaseId === "string" && master.supabaseId.length > 10;
      if (hasSupabaseId || (typeof master.id === "string" && master.id.length > 10)) {
        const dbOrderData = {
          ...orderData,
          master_id: hasSupabaseId ? master.supabaseId : master.id,
        };
        const { error: dbError } = await createOrder(dbOrderData);
        if (dbError) throw dbError;
      }

      setDone(true);
      setTimeout(() => onSuccess(), 2500);
    } catch (err) {
      setError(err?.message || "Ошибка при обработке платежа. Попробуйте снова.");
    } finally {
      setLoading(false);
    }
  }

  // ── Success screen ──
  if (done) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box order-modal--success" onClick={(e) => e.stopPropagation()}>
          <div className="order-success__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                 strokeLinecap="round" strokeLinejoin="round" width="44" height="44">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <h2 className="order-success__title">{tr.paymentSuccess}</h2>
          <p className="order-success__text">
            {lang === "kz"
              ? `${master.name} сізге ${master.responseTime} ішінде хабарласады`
              : lang === "en"
              ? `${master.name} will contact you within ${master.responseTime}`
              : `${master.name} свяжется с вами в течение ${master.responseTime}`}
          </p>
          <div className="order-success__id">
            <Icon name="money" size={18} /> {master.price?.toLocaleString()}₸ — {lang === "kz" ? "Оплачено" : lang === "en" ? "Paid" : "Оплачено"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-box--wide" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* Master mini-header */}
        <div className="order-modal__master">
          <img
            className="order-modal__avatar"
            src={master.avatar}
            alt={master.name}
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(master.name)}&size=48&background=EBF0FD&color=1A56DB`;
            }}
          />
          <div>
            <div className="order-modal__master-name">{master.name}</div>
            <div className="order-modal__master-meta">
              <StarRating rating={master.rating} size={12} />
              {master.rating} · {master.price?.toLocaleString()}₸/{master.priceUnit}
            </div>
          </div>
        </div>

        {step === "form" ? (
          <>
            <h2 className="order-modal__title">{tr.title}</h2>
            <div className="order-modal__form">
              {/* Task */}
              <div>
                <label className="form-label">
                  {lang === "kz" ? "Тапсырма сипаттамасы *" : lang === "en" ? "Task description *" : "Описание задачи *"}
                </label>
                <textarea
                  className="input"
                  rows={3}
                  placeholder={tr.descPlaceholder}
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                />
              </div>

              {/* Date */}
              <div>
                <label className="form-label">
                  {lang === "kz" ? "Күні *" : lang === "en" ? "Date *" : "Дата *"}
                </label>
                <input
                  className="input"
                  type="date"
                  value={date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              {/* Time slots */}
              <div>
                <label className="form-label">
                  {lang === "kz" ? "Ыңғайлы уақыт *" : lang === "en" ? "Preferred time *" : "Удобное время *"}
                </label>
                <div className="order-modal__time-slots">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      className={`time-slot-btn ${timeSlot === slot ? "time-slot-btn--active" : ""}`}
                      onClick={() => setTimeSlot(slot)}
                      type="button"
                    >
                      {tr[slot]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="form-label">{tr.phone} *</label>
                <input
                  className="input"
                  placeholder="+7 (___) ___ __ __"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>

              <button
                className="btn btn--primary btn--lg btn--full"
                onClick={() => setStep("payment")}
                disabled={!isValid}
                style={{ marginTop: "8px" }}
              >
                {lang === "kz" ? "Төлемге өту →" : lang === "en" ? "Proceed to Payment →" : "Перейти к оплате →"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <button
                onClick={() => setStep("form")}
                className="btn btn--ghost btn--sm"
                style={{ padding: "4px 8px", fontSize: "16px", color: "var(--text)" }}
              >
                ←
              </button>
              <h2 className="order-modal__title" style={{ marginBottom: 0 }}>{tr.paymentTitle}</h2>
            </div>

            {/* Cash Warning Box */}
            <div className="payment-warning-box">
              <span className="payment-warning-box__icon"><Icon name="warning" size={20} color="#D97706" /></span>
              <span className="payment-warning-box__text">{tr.paymentWarning}</span>
            </div>

            {/* Payment Method Tabs */}
            <div className="payment-method-selector">
              <button
                type="button"
                className={`payment-method-btn ${payMethod === "card" ? "payment-method-btn--active" : ""}`}
                onClick={() => setPayMethod("card")}
              >
                <span className="payment-method-btn__icon"><Icon name="credit-card" size={20} /></span>
                <span>{lang === "kz" ? "Карта" : lang === "en" ? "Card" : "Карта"}</span>
              </button>
              <button
                type="button"
                className={`payment-method-btn ${payMethod === "kaspi" ? "payment-method-btn--active" : ""}`}
                onClick={() => setPayMethod("kaspi")}
              >
                <span className="payment-method-btn__icon"><Icon name="kaspi" size={20} /></span>
                <span>Kaspi QR</span>
              </button>
            </div>

            {payMethod === "card" ? (
              <div className="anim-fade-up">
                {/* Credit Card Graphic Preview */}
                <div className="card-wrapper">
                  <div className={`card-preview ${isFlipped ? "card-preview--flipped" : ""}`}>
                    {/* Front */}
                    <div className="card-face">
                      <div className="card-glow"></div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div className="card-chip"></div>
                        <div className="card-type">{getCardType(cardNumber)}</div>
                      </div>
                      <div className="card-number-display">
                        {cardNumber || "•••• •••• •••• ••••"}
                      </div>
                      <div className="card-info-row">
                        <div>
                          <div className="card-info-label">Card Holder</div>
                          <div className="card-info-value">{cardName.toUpperCase() || "VALUED CUSTOMER"}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div className="card-info-label">Expires</div>
                          <div className="card-info-value">{cardExpiry || "MM/YY"}</div>
                        </div>
                      </div>
                    </div>
                    {/* Back */}
                    <div className="card-face card-face--back">
                      <div className="card-glow"></div>
                      <div className="card-magnetic-strip"></div>
                      <div className="card-signature-area">
                        <div className="card-cvv-display">{cardCvv || "•••"}</div>
                      </div>
                      <div className="card-back-text">
                        SIMULATED MAST AR TRANSACTION. SECURITY VERIFIED BY MAST AR. DO NOT USE REAL CARD DATA.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Inputs */}
                <div className="payment-form">
                  <div>
                    <label className="form-label">{tr.cardNo}</label>
                    <input
                      className="input"
                      placeholder="4400 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      onFocus={() => setIsFlipped(false)}
                    />
                  </div>
                  <div>
                    <label className="form-label">{tr.cardHolder}</label>
                    <input
                      className="input"
                      placeholder="IVAN IVANOV"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.replace(/[^A-Za-z\s]/g, ""))}
                      onFocus={() => setIsFlipped(false)}
                    />
                  </div>
                  <div className="payment-form__row">
                    <div>
                      <label className="form-label">{tr.cardExpiry}</label>
                      <input
                        className="input"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleCardExpiryChange}
                        onFocus={() => setIsFlipped(false)}
                      />
                    </div>
                    <div>
                      <label className="form-label">{tr.cardCvv}</label>
                      <input
                        className="input"
                        type="password"
                        placeholder="•••"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                        onFocus={() => setIsFlipped(true)}
                        onBlur={() => setIsFlipped(false)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="qr-container anim-fade-up">
                <div className="qr-kaspi-header">
                  <Icon name="kaspi" size={20} /> Kaspi Pay
                </div>
                <div className="qr-box">
                  {/* Styled simulated QR code */}
                  <svg viewBox="0 0 100 100" fill="currentColor">
                    <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" />
                    <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" />
                    <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" />
                    <path d="M40,10 h10 v10 h-10 z M50,20 h10 v10 h-10 z M40,40 h20 v20 h-20 z" />
                    <path d="M70,40 h10 v10 h-10 z M90,50 h10 v20 h-10 z" />
                    <path d="M40,70 h10 v20 h-10 z M60,80 h20 v10 h-20 z" />
                    <path d="M80,80 h10 v10 h-10 z" />
                  </svg>
                </div>
                <p className="qr-subtitle">{tr.scanQr}</p>
              </div>
            )}

            {error && (
              <div style={{
                background: "#FEF2F2", border: "1px solid #FECACA",
                color: "#DC2626", borderRadius: "8px",
                padding: "10px 14px", fontSize: "13px", fontWeight: 600,
                marginBottom: "16px"
              }}>
                {error}
              </div>
            )}

            <button
              className="btn btn--primary btn--lg btn--full"
              onClick={handleSubmit}
              disabled={loading || !isPaymentValid}
            >
              {loading ? (
                <span className="order-modal__spinner" />
              ) : payMethod === "card" ? (
                `${tr.payBtn} (${master.price?.toLocaleString()} ₸)`
              ) : (
                lang === "kz" ? "Төленді" : lang === "en" ? "I have paid" : "Я оплатил(а)"
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
