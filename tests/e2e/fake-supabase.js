// Поддельный Supabase в памяти браузера: проверяет код api.js без настоящего сервера.
// Хранилище общее для вкладок через localStorage ('fake-sb'), чтобы два пользователя могли переписываться.
(() => {
  const load = () => JSON.parse(localStorage.getItem('fake-sb') || '{"users":{},"tables":{},"codes":{},"session":null}');
  const store = f => { const d = load(); const r = f(d); localStorage.setItem('fake-sb', JSON.stringify(d)); return r; };
  const ok = data => Promise.resolve({data, error:null}), fail = m => Promise.resolve({data:null, error:{message:m}});
  const now = () => new Date().toISOString();
  class Q {
    constructor(t) { this.t = t; this.f = []; this.op = 'select'; this.one = false; }
    select() { return this; } eq(k, v) { this.f.push(r => r[k] === v); return this; } gt(k, v) { this.f.push(r => (r[k] || '') > v); return this; }
    order() { return this; } limit() { return this; } maybeSingle() { this.one = true; return this; }
    upsert(row) { this.op = 'upsert'; this.row = row; return this; } insert(row) { this.op = 'insert'; this.row = row; return this; }
    update(row) { this.op = 'update'; this.row = row; return this; } delete() { this.op = 'delete'; return this; }
    then(res, rej) { return this.run().then(res, rej); }
    run() { return Promise.resolve(store(d => {
      const T = d.tables[this.t] = d.tables[this.t] || [];
      const sess = d.session; const uid = sess && sess.user.id;
      if (this.op === 'select') { let rows = T.filter(r => this.f.every(f => f(r)));
        if (this.t === 'messages' || this.t === 'requests') rows = rows.filter(r => r.from_id === uid || r.to_id === uid);
        if (this.t === 'public_tutors') rows = (d.tables.tutor_profiles || []).filter(r => r.status === 'active').map(r => ({id:r.id, data:r.data, verified:false, gpa:r.show_gpa ? r.gpa : null}));
        return {data:this.one ? rows[0] || null : rows, error:null}; }
      if (this.op === 'insert') { const rows = [].concat(this.row).map(r => Object.assign({id:r.id || Date.now() + Math.random(), created_at:now(), updated_at:now(), from_id:uid}, r)); T.push(...rows); return {data:rows, error:null}; }
      if (this.op === 'upsert') { for (const r of [].concat(this.row)) { const i = T.findIndex(x => x.id === r.id); if (i >= 0) T[i] = Object.assign(T[i], r); else T.push(Object.assign({created_at:now()}, r)); } return {data:null, error:null}; }
      if (this.op === 'update') { for (const r of T.filter(r => this.f.every(f => f(r)))) Object.assign(r, this.row, {updated_at:now()}); return {data:null, error:null}; }
      if (this.op === 'delete') { d.tables[this.t] = T.filter(r => !this.f.every(f => f(r))); return {data:null, error:null}; }
    })); }
  }
  window.supabase = {createClient: () => ({
    auth: {
      async signUp({email, password, options}) { return store(d => { if (d.users[email]) return {error:{message:'User already registered'}}; d.users[email] = {id:'u-' + Math.random().toString(36).slice(2), email, password, user_metadata:options.data, created_at:now(), email_confirmed_at:null}; d.codes[email] = '123456'; return {data:{}, error:null}; }); },
      async resend({email}) { store(d => { d.codes[email] = '123456'; }); return {error:null}; },
      async verifyOtp({email, token, type}) { return store(d => { const u = d.users[email]; if (!u || d.codes[email] !== token) return {data:{}, error:{message:'Token has expired or is invalid'}}; u.email_confirmed_at = now(); d.session = {user:u}; return {data:{user:u, session:d.session}, error:null}; }); },
      async signInWithPassword({email, password}) { return store(d => { const u = d.users[email]; if (!u || u.password !== password) return {data:{}, error:{message:'Invalid login credentials'}}; if (!u.email_confirmed_at) return {data:{}, error:{message:'Email not confirmed'}}; d.session = {user:u}; return {data:{user:u, session:d.session}, error:null}; }); },
      async resetPasswordForEmail(email) { store(d => { d.codes[email] = '123456'; }); return {error:null}; },
      async updateUser({password}) { return store(d => { d.session.user.password = password; d.users[d.session.user.email].password = password; return {data:{}, error:null}; }); },
      async getUser() { return {data:{user:load().session?.user}, error:null}; },
      async getSession() { return {data:{session:load().session}, error:null}; },
      async signOut() { store(d => { d.session = null; }); return {error:null}; }
    },
    from: t => new Q(t),
    rpc: () => ok({users:1, tutors:0, requests:0, messages:0, by_faculty:[], demand:[], supply:[], by_day:[]}),
    storage: {from: b => ({upload: () => ok({}), getPublicUrl: p => ({data:{publicUrl:'data:image/png;base64,iVBORw0KGgo='}})})}
  })};
})();
