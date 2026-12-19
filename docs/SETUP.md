# Подключение сервера (Supabase) и публикация

## 1. Проект Supabase
1. supabase.com → **New project** → название `ordo`, регион **Frankfurt (eu-central-1)**.
2. **SQL Editor** → вставить файл `supabase/migrations/001_init.sql` целиком → **Run**. Создадутся таблицы, правила доступа и хранилища файлов.
3. **Authentication → Sign In / Providers → Email**: включены *Enable Email provider* и *Confirm email*. *Email OTP Length* = **6**.
4. **Authentication → Emails → Templates**:
   - *Confirm signup* → вставить `supabase/templates/confirm-signup.html` (в письме будет код `{{ .Token }}`, а не ссылка).
   - *Reset password* → вставить `supabase/templates/reset-password.html`.
5. **Authentication → URL Configuration → Site URL** = адрес приложения на GitHub Pages.
6. **Project Settings → API**: скопировать *Project URL* и ключ *anon public*.

> Ключ `anon public` можно хранить в коде: доступ к данным ограничивают правила RLS. Ключ `service_role` никогда не добавляйте в код и не отправляйте в чаты.

## 2. Ключи в приложении
Вариант А — вписать в `config.js` (`supabaseUrl`, `supabaseAnonKey`).
Вариант Б — GitHub → Settings → Secrets and variables → Actions → добавить `SUPABASE_URL` и `SUPABASE_ANON_KEY`. Сборка подставит их сама.

## 3. Почта
Встроенная почта Supabase отправляет несколько писем в час — для демо достаточно. Для большего потока: **Authentication → Emails → SMTP Settings** → подключить Resend (бесплатно 3 000 писем в месяц).

## 4. GitHub Pages
Settings → Pages → Source: **GitHub Actions**. После каждого слияния в `main` workflow `CI/CD` прогоняет тесты и публикует сайт.

## 5. Модерация транскриптов
Файлы лежат в закрытом хранилище `transcripts`. Модератор проверяет документ в Supabase → Storage и отмечает репетитора проверенным:
```sql
update tutor_profiles set verified_at = now() where id = '<uuid студента>';
```
(выполнять в SQL Editor — у студентов нет права менять это поле.)
