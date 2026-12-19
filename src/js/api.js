// ================= BACKEND: Supabase (Auth + Postgres + Storage) =================
// Если в config.js не указан Supabase, приложение работает в локальном режиме (данные в браузере).
// Таблицы и правила доступа: supabase/migrations/*.sql
let REMOTE_POSTS = [];          // события, объявления и проекты других студентов
const REMOTE_REVIEWS = {};      // tutor_id -> [[rating, who, text]]
const Api = {
  on: false, sb: null, pushT: null, pollT: null, since: null, busyPush: false,

  init() {
    const c = window.ORDO_CONFIG || {};
    if (!c.supabaseUrl || !c.supabaseAnonKey || !window.supabase) return false;
    this.sb = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, {auth:{persistSession:true, autoRefreshToken:true, storageKey:'ordo-auth'}});
    this.on = true; return true;
  },
  site() { return location.origin + location.pathname; },
  err(e) { const m = e?.message || String(e);
    if (/Invalid login credentials/i.test(m)) return 'Неверная почта или пароль';
    if (/Email not confirmed/i.test(m)) return 'Почта не подтверждена. Введи код из письма';
    if (/already registered|already exists/i.test(m)) return 'Аккаунт с этой почтой уже есть. Войди в него';
    if (/Token has expired|invalid/i.test(m) && /token|otp/i.test(m)) return 'Код неверный или устарел. Запроси новый';
    if (/rate limit|too many/i.test(m)) return 'Слишком много попыток. Подожди минуту и попробуй снова';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'Нет соединения с сервером. Проверь интернет';
    return m; },

  // ---------- Аккаунт ----------
  async signUp(email, password, meta) { const {error} = await this.sb.auth.signUp({email, password, options:{data:meta, emailRedirectTo:this.site()}}); if (error) throw new Error(this.err(error)); },
  async resend(email) { const {error} = await this.sb.auth.resend({type:'signup', email, options:{emailRedirectTo:this.site()}}); if (error) throw new Error(this.err(error)); },
  async verify(email, token, type = 'signup') { const {data, error} = await this.sb.auth.verifyOtp({email, token, type}); if (error) throw new Error(this.err(error)); await this.load(data.user); return data.user; },
  async signIn(email, password) { const {data, error} = await this.sb.auth.signInWithPassword({email, password}); if (error) throw new Error(this.err(error)); await this.load(data.user); },
  async sendReset(email) { const {error} = await this.sb.auth.resetPasswordForEmail(email, {redirectTo:this.site()}); if (error) throw new Error(this.err(error)); },
  async confirmReset(email, token, password) { const {error} = await this.sb.auth.verifyOtp({email, token, type:'recovery'}); if (error) throw new Error(this.err(error)); const r = await this.sb.auth.updateUser({password}); if (r.error) throw new Error(this.err(r.error)); const {data} = await this.sb.auth.getUser(); await this.load(data.user); },
  async setPassword(password) { const {error} = await this.sb.auth.updateUser({password}); if (error) throw new Error(this.err(error)); },
  async signOut() { clearInterval(this.pollT); try { await this.sb.auth.signOut(); } catch (e) {} },
  async restore() {
    // Переход по ссылке из письма: Supabase кладёт токен в адрес (#access_token=...&type=signup|recovery)
    const h = new URLSearchParams(location.hash.slice(1)), fromLink = h.has('access_token') || h.has('error_description');
    const {data, error} = await this.sb.auth.getSession();
    if (fromLink) {
      if (h.has('error_description') || error) UI.linkErr = /expired/i.test(h.get('error_code') || h.get('error_description') || '') ? 'Ссылка из письма устарела. Войди или запроси новое письмо' : 'Ссылка из письма не сработала. Попробуй войти';
      else if (data.session) UI.linkOk = h.get('type') === 'recovery' ? 'recovery' : 'signup';
      history.replaceState(null, '', location.pathname + (UI.linkOk === 'recovery' ? '#newpw' : '#'));
    }
    if (data.session?.user) { try { await this.load(data.session.user); } catch (e) { console.warn(e); } }
    else if (me() && me().cloud) DB.session = null;
  },

  // ---------- Загрузка своего профиля ----------
  async load(user) {
    const id = user.id, md = user.user_metadata || {};
    const [p, tu, st] = await Promise.all([
      this.sb.from('profiles').select('*').eq('id', id).maybeSingle(),
      this.sb.from('tutor_profiles').select('*').eq('id', id).maybeSingle(),
      this.sb.from('user_state').select('state').eq('id', id).maybeSingle()]);
    const prev = DB.users[id] || {};
    const profile = p.data ? Object.assign({}, p.data.data || {}, {name:p.data.full_name, uni:'ala', fac:p.data.faculty_id, program:p.data.program, course:p.data.course, avatar:p.data.avatar_url})
      : {name:md.full_name || user.email.split('@')[0], uni:'ala', fac:md.faculty_id, program:md.program, course:+md.course || 1, subjects:[], need:[], can:[], interests:[], skills:[], format:['online', 'offline']};
    DB.users[id] = {id, email:user.email, cloud:true, verified:!!user.email_confirmed_at, created:Date.parse(user.created_at) || Date.now(),
      profile, tutor:tu.data ? Object.assign({}, tu.data.data || {}, {status:tu.data.status, gpa:tu.data.gpa ?? '', transcript:tu.data.data?.transcript, verified:!!tu.data.verified_at}) : (prev.tutor || {status:'none'}),
      privacy:{showGpa:!!tu.data?.show_gpa}, state:Object.assign(freshState(), st.data?.state || prev.state || {})};
    DB.session = id;
    if (!p.data) { await this.push(); this.track('sign_up', {faculty:profile.fac}); }
    this.since = st.data?.state?.syncedAt || new Date(Date.now() - 7 * 864e5).toISOString();
    await this.fetchPeople();
    this.startPoll();
  },

  // ---------- Сохранение (с задержкой, чтобы не слать запрос на каждый клик) ----------
  schedulePush() { clearTimeout(this.pushT); this.pushT = setTimeout(() => this.push(), 900); },
  async push() {
    const u = me(); if (!u || !u.cloud || this.busyPush) return; this.busyPush = true;
    try {
      const {name, fac, program, course, avatar, uni, ...rest} = u.profile;
      const tests = Object.fromEntries(Object.entries(u.state?.tests || {}).filter(([, v]) => v.score >= 60).map(([k, v]) => [k, v.score]));
      const {status = 'none', gpa, transcript, verified, ...tdata} = u.tutor || {};
      const jobs = [
        this.sb.from('profiles').upsert({id:u.id, full_name:name, faculty_id:fac, program, course, avatar_url:avatar && !avatar.startsWith('data:') ? avatar : null, data:rest, updated_at:new Date().toISOString()}),
        this.sb.from('user_state').upsert({id:u.id, state:Object.assign({}, u.state, {syncedAt:this.since}), updated_at:new Date().toISOString()})];
      if (status !== 'none') jobs.push(this.sb.from('tutor_profiles').upsert({id:u.id, status, gpa:gpa === '' || gpa == null ? null : +gpa, show_gpa:!!u.privacy?.showGpa, data:Object.assign(tdata, {transcript, tests}), updated_at:new Date().toISOString()}));
      const res = await Promise.all(jobs); const bad = res.find(r => r.error);
      if (bad) { console.warn(bad.error); toast('Не удалось сохранить на сервере: ' + this.err(bad.error), 'err'); }
    } catch (e) { toast(this.err(e), 'err'); }
    this.busyPush = false;
  },

  // ---------- Другие студенты, репетиторы и их публикации ----------
  async fetchPeople() {
    const [ps, ts, posts, rv] = await Promise.all([
      this.sb.from('profiles').select('id,full_name,faculty_id,program,course,avatar_url,data').limit(500),
      this.sb.from('public_tutors').select('*').limit(500),
      this.sb.from('posts').select('*').order('created_at', {ascending:false}).limit(200),
      this.sb.from('reviews').select('tutor_id,rating,text,author_name').limit(1000)]);
    const tutors = Object.fromEntries((ts.data || []).map(t => [t.id, t]));
    for (const r of ps.data || []) {
      if (r.id === DB.session) continue;
      const t = tutors[r.id];
      DB.users[r.id] = {id:r.id, remote:true, profile:Object.assign({}, r.data || {}, {name:r.full_name, uni:'ala', fac:r.faculty_id, program:r.program, course:r.course, avatar:r.avatar_url}),
        tutor:t ? Object.assign({}, t.data || {}, {status:'active', gpa:t.gpa, verified:t.verified}) : {status:'none'}, privacy:{showGpa:t?.gpa != null}, state:{tests:Object.fromEntries(Object.entries(t?.data?.tests || {}).map(([k, v]) => [k, {score:v}]))}};
    }
    REMOTE_POSTS = (posts.data || []).filter(x => x.owner_id !== DB.session).map(x => Object.assign({}, x.data, {id:x.id, kind:x.kind, who:x.owner_id, remote:true}));
    for (const k of Object.keys(REMOTE_REVIEWS)) delete REMOTE_REVIEWS[k];
    for (const r of rv.data || []) (REMOTE_REVIEWS[r.tutor_id] = REMOTE_REVIEWS[r.tutor_id] || []).push([r.rating, r.author_name || 'Студент', r.text || '']);
  },
  async publish(kind, obj) { const {photo, img, ...data} = obj; const {error} = await this.sb.from('posts').upsert({id:obj.id, kind, owner_id:DB.session, data:Object.assign(data, {photo:photo && !photo.startsWith('data:') ? photo : null, img:img && !img.startsWith('data:') ? img : null})}); if (error) toast(this.err(error), 'err'); },
  async unpublish(id) { await this.sb.from('posts').delete().eq('id', id); },

  // ---------- Сообщения и заявки между реальными пользователями ----------
  async sendMessage(to, body) { const {error} = await this.sb.from('messages').insert({from_id:DB.session, to_id:to, body}); if (error) toast(this.err(error), 'err'); else this.track('message_sent'); },
  async sendRequest(r, to) { const {error} = await this.sb.from('requests').insert({id:r.id, kind:r.kind, from_id:DB.session, to_id:to, from_name:PR().name, payload:r, status:'sent'}); if (error) toast(this.err(error), 'err'); else this.track('request_sent', {kind:r.kind}); },
  async setRequest(id, status) { const {error} = await this.sb.from('requests').update({status, updated_at:new Date().toISOString()}).eq('id', id); if (error) toast(this.err(error), 'err'); },
  async review(r, rating, text) { const {error} = await this.sb.from('reviews').insert({request_id:r.id, tutor_id:r.to, author_id:DB.session, author_name:PR().name.split(' ')[0] + ' · ' + sName(r.subj), rating, text}); if (error) toast(this.err(error), 'err'); },

  startPoll() { clearInterval(this.pollT); this.poll(); this.pollT = setInterval(() => this.poll(), 5000); },
  async poll() {
    if (!me()?.cloud || document.hidden) return;
    const s = ST(), meId = DB.session, since = this.since; let changed = false;
    const [msgs, inc, out] = await Promise.all([
      this.sb.from('messages').select('*').eq('to_id', meId).gt('created_at', since).order('created_at'),
      this.sb.from('requests').select('*').eq('to_id', meId).gt('updated_at', since),
      this.sb.from('requests').select('id,status,kind,payload,to_id').eq('from_id', meId).gt('updated_at', since)]);
    for (const m of msgs.data || []) {
      const c = s.chats[m.from_id] = s.chats[m.from_id] || {msgs:[], ts:0, unread:0, ctx:'friend'};
      if (c.msgs.some(x => x.rid === m.id)) continue;
      c.msgs.push({me:false, text:m.body, ts:Date.parse(m.created_at), rid:m.id}); c.ts = Date.now();
      if (curRoute !== 'chat-' + m.from_id) { c.unread = (c.unread || 0) + 1; notify('message', `${who(m.from_id).name}: ${m.body.slice(0, 60)}`, 'chat-' + m.from_id); }
      changed = true;
    }
    for (const r of inc.data || []) {
      if (s.requests.some(x => x.id === r.id)) continue;
      s.requests.unshift(Object.assign({}, r.payload, {id:r.id, dir:'in', from:r.from_id, status:r.status, ts:Date.parse(r.created_at)}));
      notify('request', `Новая заявка от ${r.from_name || 'студента'}`, 'chats'); changed = true;
    }
    for (const r of out.data || []) {
      const mine = s.requests.find(x => x.id === r.id); if (!mine || mine.status === r.status || ['done', 'reviewed'].includes(mine.status)) continue;
      mine.status = r.status; changed = true;
      if (r.kind === 'team' && r.status === 'accepted') s.joined[r.payload.to] = true;
      notify(r.kind === 'team' ? 'team' : 'request', r.status === 'accepted' ? `${who(r.to_id).name} принял(а) твою заявку` : `${who(r.to_id).name} отклонил(а) заявку`, 'chats');
    }
    const all = [...(msgs.data || []), ...(inc.data || []), ...(out.data || [])].map(x => x.updated_at || x.created_at).filter(Boolean).sort();
    if (all.length) this.since = all[all.length - 1];
    if (changed) { save(); softRender(); }
  },

  // ---------- Файлы ----------
  async upload(bucket, path, blob) { const {error} = await this.sb.storage.from(bucket).upload(path, blob, {upsert:true, contentType:blob.type}); if (error) throw new Error(this.err(error)); return bucket === 'avatars' || bucket === 'posts' ? this.sb.storage.from(bucket).getPublicUrl(path).data.publicUrl + '?v=' + Date.now() : path; },

  // ---------- Аналитика ----------
  track(name, props = {}) { if (!this.on || !DB.session || me()?.demo) return; this.sb.from('analytics_events').insert({user_id:DB.session, name, props}).then(() => {}, () => {}); },
  async stats() { const {data, error} = await this.sb.rpc('ordo_stats'); if (error) throw new Error(this.err(error)); return data; }
};
const dataUrlToBlob = d => { const [h, b] = d.split(','); const bin = atob(b); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], {type:h.match(/:(.*?);/)[1]}); };
