// Hackbridge platform settings. This is the only file to change when the project changes.
// The publishable key is meant to be public: it only allows what the database rules allow.
// NEVER put the Supabase secret / service_role key in this file or anywhere in the website.
// Committee preview of team features before launch: open hackbridge.tech/hackathon/?preview=teams once
// (it stays on in that browser); open ?preview=off to turn it off again.
{ const p = new URLSearchParams(location.search).get('preview');
  if (p === 'teams') localStorage.setItem('hb_preview_teams', '1'); else if (p === 'off') localStorage.removeItem('hb_preview_teams'); }
window.HB_CONFIG = {
  SUPABASE_URL: "https://dbxkcmfdztvanpipnarh.supabase.co",
  SUPABASE_KEY: "sb_publishable_JUHqYeA1wnXSXudTtobWGA_7SC5LZ7T",
  TRACKS: ["World Model", "AI for Science", "AI for Business", "Personal Agent"],
  // Positions a student can be hiring-matched for (multi-select on the CV upload page).
  POSITIONS: ["Robotics", "Auto research", "Agent applications", "Fintech", "Machine learning research", "Software engineering", "Data science", "Quant / trading", "Hardware & chips", "Product & design"],
  // Teammate matching and teams (Find teammates, Connect, Requests, Team registration, the Teams board).
  // false = buttons show "opening soon". Set to true on launch day.
  // Committee preview before then: see ?preview=teams at the top of this file.
  TEAMS_OPEN: false || localStorage.getItem('hb_preview_teams') === '1',
  MAX_CV_MB: 10,
  RETENTION_YEARS: 10,
  PRIVACY_URL: "../privacy/",          // link to your privacy notice once it is online, e.g. "../privacy/"
  CONTACT_EMAIL: "hackbridge@cambridgesu.co.uk"
};
