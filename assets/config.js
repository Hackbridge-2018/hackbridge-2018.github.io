// Hackbridge platform settings. This is the only file to change when the project changes.
// The publishable key is meant to be public: it only allows what the database rules allow.
// NEVER put the Supabase secret / service_role key in this file or anywhere in the website.
window.HB_CONFIG = {
  SUPABASE_URL: "https://dbxkcmfdztvanpipnarh.supabase.co",
  SUPABASE_KEY: "sb_publishable_JUHqYeA1wnXSXudTtobWGA_7SC5LZ7T",
  TRACKS: ["World Model", "AI for Science", "AI for Business"],
  // Positions a student can be hiring-matched for (multi-select on the CV upload page).
  POSITIONS: ["Robotics", "Auto research", "Agent applications", "Fintech", "Machine learning research", "Software engineering", "Data science", "Quant / trading", "Hardware & chips", "Product & design"],
  // Teammate matching (Find teammates, Connect, Requests). false = buttons show "opening soon". Set to true on launch day.
  TEAMS_OPEN: false,
  MAX_CV_MB: 10,
  RETENTION_YEARS: 10,
  PRIVACY_URL: "../privacy/",          // link to your privacy notice once it is online, e.g. "../privacy/"
  CONTACT_EMAIL: "hackbridge@cambridgesu.co.uk"
};
