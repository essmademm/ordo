// ================= РЕКОМЕНДАЦИИ (ML): контентная модель на векторах признаков =================
// Каждый студент и репетитор превращается в вектор признаков (предметы, интересы, навыки, факультет, курс).
// Веса признаков считаются по IDF: редкий общий признак значит больше, чем популярный.
// Похожесть — косинусная мера. Итоговая оценка = похожесть + сигналы качества (рейтинг, отзывы).
// Модель не выдумывает процент совпадения: в интерфейсе показывается только понятная причина.
const Reco = {
  features(p) {
    const f = [];
    for (const s of p.subjects || []) f.push('s:' + s);
    for (const s of p.need || []) f.push('n:' + s);
    for (const s of p.can || []) f.push('c:' + s);
    for (const i of p.interests || []) f.push('i:' + i);
    for (const k of p.skills || []) f.push('k:' + String(k).toLowerCase());
    if (p.fac) f.push('f:' + p.fac);
    if (p.course) f.push('y:' + p.course);
    return f;
  },
  // Для поиска «учителя под ученика» предметы, которые нужны ученику, сопоставляются с предметами репетитора
  asTutor(x) { return [...(x.subjects || []).flatMap(s => ['n:' + s, 's:' + s]), 'f:' + x.fac]; },
  asPeer(x) { return [...(x.can || []).map(s => 'n:' + s), ...(x.need || []).map(s => 'c:' + s), ...(x.interests || []).map(i => 'i:' + i), ...(x.skills || []).map(k => 'k:' + String(k).toLowerCase()), 'f:' + x.fac, 'y:' + x.course]; },
  idf(docs) { const df = {}, n = docs.length || 1; for (const d of docs) for (const t of new Set(d)) df[t] = (df[t] || 0) + 1; const w = {}; for (const [t, c] of Object.entries(df)) w[t] = Math.log(1 + n / c); return w; },
  vec(tokens, idf) { const v = {}; for (const t of tokens) v[t] = (v[t] || 0) + (idf[t] || 1); return v; },
  cos(a, b) { let dot = 0, na = 0, nb = 0; for (const [k, x] of Object.entries(a)) { na += x * x; if (b[k]) dot += x * b[k]; } for (const x of Object.values(b)) nb += x * x; return na && nb ? dot / Math.sqrt(na * nb) : 0; },
  // Возвращает похожесть (0..1) каждого кандидата на пользователя
  rank(user, items, toTokens) {
    const docs = items.map(toTokens), idf = this.idf([this.features(user), ...docs]), u = this.vec(this.features(user), idf);
    return items.map((x, i) => this.cos(u, this.vec(docs[i], idf)));
  }
};
if (typeof module !== 'undefined') module.exports = Reco;
