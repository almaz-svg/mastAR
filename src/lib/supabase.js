import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error("Supabase env variables are missing!");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── AUTH helpers ───────────────────────────────────────────────────────────

/** Регистрация */
export async function signUp(email, password, meta = {}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: meta },
  });
  return { data, error };
}

/** Вход */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

/** Выход */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/** Текущий пользователь */
export async function getUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Слушатель изменений сессии */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
}

// ─── DB helpers ─────────────────────────────────────────────────────────────

/** Получить всех мастеров */
export async function getMasters(filters = {}) {
  let query = supabase
    .from("masters")
    .select("*")
    .order("rating", { ascending: false });

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.city)     query = query.eq("city", filters.city);
  if (filters.search)   query = query.ilike("name", `%${filters.search}%`);

  const { data, error } = await query;
  return { data, error };
}

/** Получить профиль мастера по ID */
export async function getMasterById(id) {
  const { data, error } = await supabase
    .from("masters")
    .select("*, reviews(*)")
    .eq("id", id)
    .single();
  return { data, error };
}

/** Создать заявку на услугу */
export async function createOrder(order) {
  const { data, error } = await supabase
    .from("orders")
    .insert([order])
    .select()
    .single();
  return { data, error };
}

/** Получить заявки текущего пользователя */
export async function getMyOrders(userId) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, masters(name, avatar, category)")
    .eq("client_id", userId)
    .order("created_at", { ascending: false });
  return { data, error };
}

/** Добавить отзыв */
export async function addReview(review) {
  const { data, error } = await supabase
    .from("reviews")
    .insert([review])
    .select()
    .single();
  return { data, error };
}

/** Обновить статус заказа */
export async function updateOrderStatus(orderId, newStatus) {
  const { data, error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId)
    .select()
    .single();
  return { data, error };
}

/** Получить заказы, отправленные мастеру (по userId мастера) */
export async function getMasterOrders(userId) {
  const { data: masterData, error: mError } = await supabase
    .from("masters")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (mError || !masterData) {
    return { data: [], error: mError };
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, client:profiles(name, phone, email)")
    .eq("master_id", masterData.id)
    .order("created_at", { ascending: false });
  return { data, error };
}
