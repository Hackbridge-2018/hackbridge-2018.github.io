// Shared Supabase client and small helpers. Needs supabase-js and config.js loaded first.
(function () {
  // The Supabase library comes from a CDN. If it did not arrive (network, content blocker), say so
  // instead of leaving "Loading…" on screen for ever.
  if (!window.supabase) {
    const m = document.getElementById("startMsg") || document.getElementById("gateText");
    if (m) m.textContent = "This page could not load fully. Check your connection, turn off any content blocker, then refresh.";
    return;
  }
  const C = window.HB_CONFIG;
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" }
  });

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.toString() : ""; } catch { return ""; } };
  // Some browsers (an extension, antivirus web protection, strict privacy settings) accept the login
  // but don't let the site keep it, so every later request goes out logged out. Check the saved login is there.
  const kept = () => { try { return !!localStorage.getItem(sb.auth.storageKey); } catch { return false; } };
  const NOT_KEPT = "Your code worked, but your browser isn't letting this site keep you logged in. This is usually an extension, antivirus web protection or strict privacy settings. Please try another browser (e.g. Chrome, Edge or Firefox), or turn these off for hackbridge.tech, then log in again.";

  const fmtDate = (d) => d && !isNaN(new Date(d)) ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  // Email + one-time code login (no link to click, so it works when the email is opened on another device).
  // Renders into `box`; on success the new session arrives through onSession.
  function mountLogin(box) {
    box.innerHTML = '<form class="stack" novalidate>'
      + '<label class="f">Email<input type="email" name="email" autocomplete="email" required></label>'
      // data-luma: also ask for the Luma email when it differs from the login email (account page only)
      + (box.dataset.luma !== undefined ? '<label class="chk"><input type="checkbox" name="diff"><span>I applied on Luma with a different email</span></label>'
        + '<label class="f" hidden>Luma email<input type="email" name="luma" autocomplete="off" maxlength="200"><span class="hint">We\'ll use this to match your account to your application.</span></label>' : '')
      + '<label class="f" hidden>Code from the email<input type="text" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>'
      + '<button class="btn solid" type="submit">Email me a code</button>'
      + '<button class="btn sm" type="button" data-back hidden>Use a different email</button>'
      + '<p class="msg" role="status" hidden></p></form>';
    const f = box.querySelector("form"), em = f.email, code = f.code, btn = f.querySelector("[type=submit]"),
      back = f.querySelector("[data-back]"), m = f.querySelector(".msg");
    const diff = f.diff, luma = f.luma;
    if (diff) diff.addEventListener("change", () => { luma.closest("label").hidden = !diff.checked; if (diff.checked) luma.focus(); });
    const lumaEmail = () => diff && diff.checked ? luma.value.trim().toLowerCase() : "";
    const say = (t, k) => { m.hidden = !t; m.textContent = t || ""; m.className = "msg" + (k ? " " + k : ""); };
    let sent = false;
    const step = (s) => { sent = s; code.closest("label").hidden = !s; back.hidden = !s; em.readOnly = s;
      btn.textContent = s ? "Log in" : "Email me a code"; if (diff) { diff.disabled = s; luma.readOnly = s; } (s ? code : em).focus(); };
    back.addEventListener("click", () => { code.value = ""; say(""); step(false); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = em.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email)) { say("Please enter a valid email.", "bad"); em.focus(); return; }
      if (!sent && diff && diff.checked && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(lumaEmail())) { say("Please enter the email you used on Luma.", "bad"); luma.focus(); return; }
      btn.disabled = true;
      if (!sent) {
        const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
        if (error) say("Could not send the code: " + error.message, "bad");
        else { step(true); say(`We sent a code to ${email}. It can take a minute; check spam too.`, "ok"); }
      } else {
        const token = code.value.replace(/\D/g, "");
        const { data, error } = token.length >= 6 ? await sb.auth.verifyOtp({ email, token, type: "email" }) : { error: 1 };
        if (!error && !kept()) { say(NOT_KEPT, "bad"); btn.disabled = false; return; }
        // Remember the Luma email on their profile (only they and the committee can see it).
        const le = lumaEmail(), uid = data?.user?.id || data?.session?.user?.id;
        if (!error && le && le !== email && uid) await sb.from("profiles").update({ luma_email: le }).eq("id", uid);
        if (error) { say("That code didn't work. Check it, or go back and ask for a new one." + (error.code ? ` (${error.code})` : ""), "bad"); code.focus(); } // the code helps us when students report it
        // A plain login (no Join / Teams / Recruiting link and no #tab asked for) goes to the hackathon Home.
        else if (box.dataset.home !== undefined && !location.search && !location.hash) { location.href = "../hackathon/#home"; return; }
      }
      btn.disabled = false;
    });
  }

  // Calls back with the session (or null) once on load and on every change.
  function onSession(cb) {
    let last;
    const fire = (s) => { if (s && !kept()) s = null; const id = s?.user?.id || null; if (id !== last) { last = id; cb(s); } };
    sb.auth.getSession().then(({ data }) => fire(data.session));
    sb.auth.onAuthStateChange((_e, s) => fire(s));
  }

  async function logout() { await sb.auth.signOut(); location.hash = ""; location.reload(); }

  window.HB = { sb, C, esc, safeUrl, fmtDate, mountLogin, onSession, logout };
})();
