-- ════════════════════════════════════════════════════════════
-- MASTAR — Supabase Database Schema
-- Запустите этот SQL в Supabase Dashboard → SQL Editor
-- ════════════════════════════════════════════════════════════

-- 1. PROFILES — расширенный профиль пользователя
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL DEFAULT '',
  phone       TEXT DEFAULT '',
  avatar_url  TEXT DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'master')),
  city        TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Каждый видит только свой профиль, но все могут читать мастеров
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);


-- 2. MASTERS — карточки мастеров (заполняется вручную или мастером)
CREATE TABLE IF NOT EXISTS public.masters (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  category     TEXT NOT NULL,
  city         TEXT NOT NULL DEFAULT 'Алматы',
  price        INTEGER NOT NULL DEFAULT 0,
  price_unit   TEXT DEFAULT 'час',
  rating       NUMERIC(3,2) DEFAULT 5.0,
  reviews_count INTEGER DEFAULT 0,
  experience   INTEGER DEFAULT 1,
  avatar       TEXT DEFAULT '',
  about        TEXT DEFAULT '',
  skills       TEXT[] DEFAULT '{}',
  response_time TEXT DEFAULT '1 час',
  is_available BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.masters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "masters_select_all" ON public.masters
  FOR SELECT USING (true);

CREATE POLICY "masters_insert_own" ON public.masters
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "masters_update_own" ON public.masters
  FOR UPDATE USING (auth.uid() = user_id);


-- 3. ORDERS — заявки на услуги
CREATE TABLE IF NOT EXISTS public.orders (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  master_id    UUID REFERENCES public.masters(id) ON DELETE SET NULL,
  task         TEXT NOT NULL,
  date         DATE NOT NULL,
  time_slot    TEXT NOT NULL,
  contact      TEXT NOT NULL,
  status       TEXT DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'in_progress', 'done', 'cancelled')),
  price        INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Клиент видит свои заявки, мастер — заявки к нему
CREATE POLICY "orders_client_select" ON public.orders
  FOR SELECT USING (
    auth.uid() = client_id OR
    auth.uid() = (SELECT user_id FROM public.masters WHERE id = master_id)
  );

CREATE POLICY "orders_insert" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "orders_update_master" ON public.orders
  FOR UPDATE USING (
    auth.uid() = (SELECT user_id FROM public.masters WHERE id = master_id)
  );


-- 4. REVIEWS — отзывы
CREATE TABLE IF NOT EXISTS public.reviews (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  master_id  UUID REFERENCES public.masters(id) ON DELETE CASCADE,
  client_id  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id   UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text       TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reviews_select_all" ON public.reviews
  FOR SELECT USING (true);

CREATE POLICY "reviews_insert_auth" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = client_id);


-- 5. Триггер: создать profile автоматически при регистрации
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 6. Триггер: обновить рейтинг мастера после отзыва
CREATE OR REPLACE FUNCTION public.update_master_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.masters
  SET
    rating        = (SELECT ROUND(AVG(rating)::NUMERIC, 2) FROM public.reviews WHERE master_id = NEW.master_id),
    reviews_count = (SELECT COUNT(*) FROM public.reviews WHERE master_id = NEW.master_id)
  WHERE id = NEW.master_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_master_rating();
