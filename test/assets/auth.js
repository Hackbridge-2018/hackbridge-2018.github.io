// Shared Supabase client and small helpers. Needs supabase-js and config.js loaded first.
(function () {
  const C = window.HB_CONFIG;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" }
  });

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.toString() : ""; } catch { return ""; } };
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  async function sendLoginLink(email) {
    const redirect = location.origin + location.pathname;
    return sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect, shouldCreateUser: true } });
  }

  // Calls back with the session (or null) once on load and on every change.
  function onSession(cb) {
    let last;
    const fire = (s) => { const id = s?.user?.id || null; if (id !== last) { last = id; cb(s); } };
    sb.auth.getSession().then(({ data }) => fire(data.session));
    sb.auth.onAuthStateChange((_e, s) => fire(s));
  }

  async function logout() { await sb.auth.signOut(); location.hash = ""; location.reload(); }

  window.HB = { sb, C, esc, safeUrl, fmtDate, sendLoginLink, onSession, logout };
})();
