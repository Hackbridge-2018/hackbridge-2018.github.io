// Hackbridge platform settings. This is the only file to change when the project changes.
// The publishable key is meant to be public: it only allows what the database rules allow.
// NEVER put the Supabase secret / service_role key in this file or anywhere in the website.
// Committee preview of team features before launch: open hackbridge.tech/hackathon/?preview=teams once
// (it stays on in that browser); open ?preview=off to turn it off again.
const HB_PREVIEW_TEAMS = (() => { try { // storage can be blocked (private mode, embedded previews)
  const p = new URLSearchParams(location.search).get('preview');
  if (p === 'teams') localStorage.setItem('hb_preview_teams', '1'); else if (p === 'off') localStorage.removeItem('hb_preview_teams');
  return localStorage.getItem('hb_preview_teams') === '1'; } catch { return false; } })();
// Test environment: anywhere except hackbridge.tech itself (localhost, this computer's Wi-Fi address opened on a
// phone, a preview host) the site talks to the STAGING database, never the live one, shows a TEST banner, and has
// every team feature switched on.
const HB_STAGING = !/(^|\.)hackbridge\.tech$/.test(location.hostname);
const STAGING = { url: "https://jaqayhfauuvgirpdzdzm.supabase.co", key: "sb_publishable_wKnb_9uYQRnzWnjiojjq7A_P8J8cCS7" };
if (HB_STAGING) addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('afterbegin',
  '<div style="position:fixed;left:12px;bottom:12px;z-index:99;pointer-events:none;background:#ffd166;color:#111;font:600 12px/1 system-ui;letter-spacing:.08em;padding:8px 10px">TEST · staging database</div>'));
window.HB_CONFIG = {
  SUPABASE_URL: HB_STAGING ? STAGING.url : "https://dbxkcmfdztvanpipnarh.supabase.co",
  SUPABASE_KEY: HB_STAGING ? STAGING.key : "sb_publishable_JUHqYeA1wnXSXudTtobWGA_7SC5LZ7T",
  TRACKS: ["World Model", "AI for Science", "AI for Business", "Personal Agent"],
  // Positions a student can be hiring-matched for (multi-select on the CV upload page).
  POSITIONS: ["Robotics", "Auto research", "Agent applications", "Fintech", "Machine learning research", "Software engineering", "Data science", "Quant / trading", "Hardware & chips", "Product & design"],
  // Teammate matching and teams (Find teammates, Connect, Requests, Team registration, the Teams board).
  // false = buttons show "opening soon". Set to true on launch day.
  // Committee preview before then: see ?preview=teams at the top of this file.
  TEAMS_OPEN: true,   // opened to everyone 13 Dec 2026. Set to false to show "opening soon" again.
  TEAM_SAID: 4,  // team size the pages advertise ("2–4", "3 / 4")
  TEAM_STATUS: { pending: 'Under review', accepted: 'Accepted', waitlist: 'Waitlist', unsuccessful: 'Unsuccessful' }, // team status labels; only a team's own members see theirs
  TEAM_MAX: 4,   // real limit, enforced by the database (supabase/team_status.sql)
  MAX_CV_MB: 10,
  RETENTION_YEARS: 10,
  PRIVACY_URL: "../privacy/",          // link to your privacy notice once it is online, e.g. "../privacy/"
  CONTACT_EMAIL: "hackbridge@cambridgesu.co.uk"
};
