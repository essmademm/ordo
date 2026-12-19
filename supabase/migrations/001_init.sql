-- =====================================================================
-- Ordo — база данных (Supabase / PostgreSQL)
-- Запуск: Supabase → SQL Editor → вставить файл целиком → Run.
-- Все таблицы закрыты правилами Row Level Security: каждый видит только то, что ему положено.
-- =====================================================================

-- ---------- Справочники ----------
create table if not exists faculties (
  id text primary key,
  name text not null
);
insert into faculties (id, name) values
  ('ala-eng', 'Инженерии и информатики'),
  ('ala-eco', 'Экономики и управления'),
  ('ala-hum', 'Социальных и гуманитарных наук'),
  ('ala-med', 'Медицинский факультет'),
  ('ala-col', 'IT & Business College')
on conflict (id) do update set name = excluded.name;

create table if not exists subjects (
  id text primary key,
  name text not null,          -- официальное название, не переводится
  name_ru text,
  area text,                   -- cs, math, eco, hum, med, lang
  course smallint              -- 0 = любой курс
);
insert into subjects (id, name, name_ru, area, course) values
  ('python','Programming in Python','Программирование на Python','cs',1),
  ('cpp','Programming in C++','Программирование на C++','cs',1),
  ('java','Programming in Java','Программирование на Java','cs',2),
  ('dsa','Data Structures and Algorithms','Структуры данных и алгоритмы','cs',2),
  ('discrete','Discrete Mathematics','Дискретная математика','math',1),
  ('calc','Calculus','Математический анализ','math',1),
  ('db','Database Systems','Базы данных','cs',2),
  ('web','Web Development','Веб-разработка','cs',2),
  ('micro','Microeconomics','Микроэкономика','eco',1),
  ('acc','Accounting','Бухгалтерский учёт','eco',1),
  ('psych','Psychology','Психология','hum',1),
  ('ling','Linguistics','Лингвистика','hum',1),
  ('anat','Human Anatomy','Анатомия человека','med',1),
  ('biochem','Biochemistry','Биохимия','med',2),
  ('uiux','UI/UX Design','Дизайн интерфейсов','cs',1),
  ('mkt','Marketing','Маркетинг','eco',1),
  ('en','English','Английский','lang',0), ('ru','Russian','Русский','lang',0), ('ky','Kyrgyz','Кыргызский','lang',0),
  ('tr','Turkish','Турецкий','lang',0), ('zh','Chinese','Китайский','lang',0), ('de','German','Немецкий','lang',0),
  ('fr','French','Французский','lang',0), ('ko','Korean','Корейский','lang',0)
on conflict (id) do update set name = excluded.name, name_ru = excluded.name_ru, area = excluded.area, course = excluded.course;

-- ---------- Регистрация только с почтой Ala-Too ----------
create or replace function public.check_email_domain() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(split_part(new.email, '@', 2)) <> 'alatoo.edu.kg' then
    raise exception 'Регистрация открыта только для почты @alatoo.edu.kg';
  end if;
  return new;
end $$;
drop trigger if exists ordo_email_domain on auth.users;
create trigger ordo_email_domain before insert on auth.users for each row execute function public.check_email_domain();

-- ---------- Профиль студента ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  faculty_id text references faculties(id),
  program text,
  course smallint check (course between 1 and 6),
  avatar_url text,
  data jsonb not null default '{}'::jsonb,   -- о себе, предметы, навыки, опыт, языки, ссылки
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_faculty_idx on profiles (faculty_id);
alter table profiles enable row level security;
drop policy if exists "profiles: читать могут вошедшие" on profiles;
create policy "profiles: читать могут вошедшие" on profiles for select to authenticated using (true);
drop policy if exists "profiles: свой профиль" on profiles;
create policy "profiles: свой профиль" on profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles: менять свой" on profiles;
create policy "profiles: менять свой" on profiles for update to authenticated using (id = auth.uid());

-- ---------- Режим репетитора ----------
create table if not exists tutor_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft','active','off')),
  gpa numeric(3,2) check (gpa between 0 and 4),
  show_gpa boolean not null default false,       -- GPA скрыт по умолчанию
  verified_at timestamptz,                       -- ставит только модератор (проверка транскрипта)
  data jsonb not null default '{}'::jsonb,       -- предметы, цена, формат, о себе, опыт, результаты тестов
  updated_at timestamptz not null default now()
);
alter table tutor_profiles enable row level security;
drop policy if exists "tutor: своя анкета" on tutor_profiles;
create policy "tutor: своя анкета" on tutor_profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Студент не может сам отметить себя проверенным
create or replace function public.keep_verified() returns trigger language plpgsql as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.verified_at := case when tg_op = 'UPDATE' then old.verified_at else null end;
  end if;
  return new;
end $$;
drop trigger if exists ordo_keep_verified on tutor_profiles;
create trigger ordo_keep_verified before insert or update on tutor_profiles for each row execute function public.keep_verified();

-- Публичная витрина репетиторов: только активные, GPA — только если репетитор его открыл
create or replace view public_tutors as
  select id, data, (verified_at is not null) as verified, case when show_gpa then gpa end as gpa
  from tutor_profiles where status = 'active';
grant select on public_tutors to authenticated;

-- ---------- Личное состояние (сохранённое, уведомления, история) ----------
create table if not exists user_state (
  id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table user_state enable row level security;
drop policy if exists "state: только своё" on user_state;
create policy "state: только своё" on user_state for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ---------- Публикации студентов: события, объявления, проекты ----------
create table if not exists posts (
  id text primary key,
  kind text not null check (kind in ('event','item','project')),
  owner_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists posts_kind_idx on posts (kind, created_at desc);
alter table posts enable row level security;
drop policy if exists "posts: читать могут вошедшие" on posts;
create policy "posts: читать могут вошедшие" on posts for select to authenticated using (true);
drop policy if exists "posts: свои" on posts;
create policy "posts: свои" on posts for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- ---------- Сообщения ----------
create table if not exists messages (
  id bigserial primary key,
  from_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  to_id uuid not null references profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_to_idx on messages (to_id, created_at);
alter table messages enable row level security;
drop policy if exists "messages: участники" on messages;
create policy "messages: участники" on messages for select to authenticated using (auth.uid() in (from_id, to_id));
drop policy if exists "messages: отправка от себя" on messages;
create policy "messages: отправка от себя" on messages for insert to authenticated with check (from_id = auth.uid());

-- ---------- Заявки: занятие, обмен знаниями, команда ----------
create table if not exists requests (
  id text primary key,
  kind text not null check (kind in ('lesson','swap','team')),
  from_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  to_id uuid not null references profiles(id) on delete cascade,
  from_name text,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'sent' check (status in ('sent','accepted','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists requests_to_idx on requests (to_id, updated_at);
create index if not exists requests_from_idx on requests (from_id, updated_at);
alter table requests enable row level security;
drop policy if exists "requests: участники" on requests;
create policy "requests: участники" on requests for select to authenticated using (auth.uid() in (from_id, to_id));
drop policy if exists "requests: создать от себя" on requests;
create policy "requests: создать от себя" on requests for insert to authenticated with check (from_id = auth.uid());
drop policy if exists "requests: ответ получателя" on requests;
create policy "requests: ответ получателя" on requests for update to authenticated using (to_id = auth.uid());

-- ---------- Отзывы: только после принятой заявки на занятие ----------
create table if not exists reviews (
  id bigserial primary key,
  request_id text not null unique references requests(id) on delete cascade,
  tutor_id uuid not null references profiles(id) on delete cascade,
  author_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  author_name text,
  rating smallint not null check (rating between 1 and 5),
  text text check (char_length(text) <= 500),
  created_at timestamptz not null default now()
);
alter table reviews enable row level security;
drop policy if exists "reviews: читать могут вошедшие" on reviews;
create policy "reviews: читать могут вошедшие" on reviews for select to authenticated using (true);
drop policy if exists "reviews: только после занятия" on reviews;
create policy "reviews: только после занятия" on reviews for insert to authenticated with check (
  author_id = auth.uid() and exists (
    select 1 from requests r where r.id = request_id and r.kind = 'lesson'
      and r.from_id = auth.uid() and r.to_id = tutor_id and r.status = 'accepted'));

-- ---------- Аналитика: события использования (без личного содержимого) ----------
create table if not exists analytics_events (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table analytics_events enable row level security;
drop policy if exists "analytics: запись своих событий" on analytics_events;
create policy "analytics: запись своих событий" on analytics_events for insert to authenticated with check (user_id = auth.uid());

-- Агрегированная статистика для страницы «Аналитика платформы»
create or replace function public.ordo_stats() returns json language sql security definer set search_path = public stable as $$
  select json_build_object(
    'users', (select count(*) from profiles),
    'tutors', (select count(*) from tutor_profiles where status = 'active'),
    'requests', (select count(*) from requests),
    'messages', (select count(*) from messages),
    'by_faculty', coalesce((select json_agg(json_build_object('key', faculty_id, 'n', n)) from (select faculty_id, count(*) n from profiles group by 1) t), '[]'),
    'demand', coalesce((select json_agg(json_build_object('key', s, 'n', n)) from (select jsonb_array_elements_text(data->'need') s, count(*) n from profiles group by 1) t), '[]'),
    'supply', coalesce((select json_agg(json_build_object('key', s, 'n', n)) from (select jsonb_array_elements_text(data->'subjects') s, count(*) n from tutor_profiles where status = 'active' group by 1) t), '[]'),
    'by_day', coalesce((select json_agg(json_build_object('key', d, 'n', n)) from (select to_char(created_at, 'YYYY-MM-DD') d, count(*) n from requests where created_at > now() - interval '30 days' group by 1) t), '[]'),
    'views', coalesce((select json_agg(json_build_object('key', r, 'n', n)) from (select props->>'route' r, count(*) n from analytics_events where name = 'view' and created_at > now() - interval '30 days' group by 1) t), '[]')
  ) where auth.role() = 'authenticated';
$$;
grant execute on function public.ordo_stats() to authenticated;

-- ---------- Автообновление updated_at ----------
create or replace function public.touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists ordo_touch_requests on requests;
create trigger ordo_touch_requests before update on requests for each row execute function public.touch();

-- ---------- Файлы: аватары и фото публичные, транскрипты закрытые ----------
insert into storage.buckets (id, name, public, file_size_limit) values
  ('avatars', 'avatars', true, 2097152),
  ('posts', 'posts', true, 5242880),
  ('transcripts', 'transcripts', false, 10485760)
on conflict (id) do nothing;
drop policy if exists "files: читать публичные" on storage.objects;
create policy "files: читать публичные" on storage.objects for select using (bucket_id in ('avatars','posts'));
drop policy if exists "files: аватар — свой" on storage.objects;
create policy "files: аватар — свой" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and name = auth.uid()::text || '.jpg') with check (bucket_id = 'avatars' and name = auth.uid()::text || '.jpg');
drop policy if exists "files: фото — своя папка" on storage.objects;
create policy "files: фото — своя папка" on storage.objects for all to authenticated
  using (bucket_id = 'posts' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'posts' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "files: транскрипт — только владелец" on storage.objects;
create policy "files: транскрипт — только владелец" on storage.objects for all to authenticated
  using (bucket_id = 'transcripts' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'transcripts' and (storage.foldername(name))[1] = auth.uid()::text);
