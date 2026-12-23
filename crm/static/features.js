/* Additional CRM workspace tools. All communications remain manual; no dialer or sender is included. */
(function () {
  "use strict";

  var CORE_KEY = "wigan-crm-static-v1";
  var FEATURES_KEY = "wigan-crm-features-v1";
  var FIELD_LABELS = {
    identity: "Business identity",
    trading_status: "Trading status",
    trade: "Trade / services",
    area: "Service area",
    address: "Address / postcode",
    phone: "Primary phone",
    phone2: "Secondary phone",
    email: "Public email",
    website: "Website",
    contact_person: "Public contact person"
  };
  var CONTACT_FIELDS = ["name", "trade", "area", "address", "postcode", "phone", "phone2", "email", "website", "contact_person"];
  var PIPELINE = ["New", "Attempted", "Left voicemail", "Spoke - interested", "Follow-up due", "Quote sent", "Won", "Lost", "Do not call"];
  var VERIFICATION_STATUSES = ["Verified", "Corroborated", "Unverified", "Missing", "Conflict"];
  var PANEL_IDS = ["pipeline", "lists", "calendar", "verification", "prospects", "offers", "campaigns", "import"];
  var OFFER_CATALOG = [
    { id: "website", name: "Website design / rebuild", category: "Current SiteBuildUp service", price: "£795–£995+ (live pages differ; confirm quote)", source: "https://www.sitebuildup.co.uk/services/website-design", detail: "Responsive, conversion-focused website with enquiry capture and on-page SEO.", groups: ["all"], reasons: ["No website listed", "Website appears down", "Low technical score", "Social-only presence"] },
    { id: "seo", name: "SEO & marketing", category: "Current SiteBuildUp service", price: "From £499/month on the current page; confirm tier and term", source: "https://www.sitebuildup.co.uk/services/seo-marketing", detail: "Local search visibility, qualified traffic and marketing reporting.", groups: ["local", "trades", "retail", "professional"], reasons: ["Local service-area business", "Existing website to grow", "Technical audit flags opportunities"] },
    { id: "crm", name: "CRM setup & customer management", category: "Current SiteBuildUp service", price: "£555 CRM setup listing; custom CRM from £1,497 elsewhere — confirm scope", source: "https://www.sitebuildup.co.uk/services", detail: "CRM configuration, data migration, sales pipeline, workflow automation and reporting.", groups: ["all"], reasons: ["Lead follow-up is manual", "Many enquiries or repeat customers", "Needs pipeline visibility"] },
    { id: "business-automation", name: "Business automation", category: "Current SiteBuildUp service", price: "From £895 (scope-dependent; confirm quote)", source: "https://www.sitebuildup.co.uk/services/business-automation", detail: "Reduce repetitive admin with connected workflows, notifications and reporting.", groups: ["trades", "appointments", "professional", "operations"], reasons: ["Quotes, bookings or admin need repeat handling", "Potential to reduce manual work"] },
    { id: "booking", name: "Booking system & reminders", category: "Current SiteBuildUp service", price: "From £395; advanced packages cost more (confirm quote)", source: "https://www.sitebuildup.co.uk/services", detail: "Calendar, customer management and booking/reminder integrations.", groups: ["appointments", "trades", "retail"], reasons: ["Appointments or scheduled visits", "Missed calls / booking friction"] },
    { id: "ai-automation", name: "AI automation", category: "Current SiteBuildUp service", price: "£1,495–£1,497 on current pages; confirm scope", source: "https://www.sitebuildup.co.uk/services/ai-automation", detail: "Assist with repetitive information handling and customer-service workflows.", groups: ["appointments", "professional", "operations"], reasons: ["High-volume repetitive enquiries", "Document or enquiry triage may save staff time"] },
    { id: "chatbot", name: "AI chatbot / inbound enquiry assistant", category: "Current SiteBuildUp service", price: "£395–£495 on current pages; confirm chatbot scope", source: "https://www.sitebuildup.co.uk/services", detail: "A website assistant for FAQs and inbound lead capture; not an outbound calling system.", groups: ["all"], reasons: ["Website visitors need quick answers", "Enquiry capture outside office hours"] },
    { id: "ecommerce", name: "E-commerce development", category: "Current SiteBuildUp service", price: "From £1,995", source: "https://www.sitebuildup.co.uk/services/e-commerce", detail: "Online catalogue, payments and order flows for businesses selling products online.", groups: ["retail"], reasons: ["Retail or product-led business", "Could sell online"] },
    { id: "mobile-app", name: "Mobile app development", category: "Current SiteBuildUp service", price: "£1,595 catalogue add-on; £2,495–£6,995+ elsewhere — confirm platform and scope", source: "https://www.sitebuildup.co.uk/services/mobile-apps", detail: "iOS / Android product for repeat use, customer portals or field teams.", groups: ["appointments", "retail", "operations"], reasons: ["Repeat customer engagement", "Field-team or member workflows"] },
    { id: "hosting", name: "Managed hosting & support", category: "Current SiteBuildUp service", price: "From £20/month on service catalogue", source: "https://www.sitebuildup.co.uk/services", detail: "Hosting, SSL, backups, updates and ongoing support for a website or app.", groups: ["all"], reasons: ["Existing website needs reliable care", "Hosting / maintenance is unclear"] },
    { id: "landing-page", name: "Campaign landing page", category: "Current SiteBuildUp service", price: "From £395/page", source: "https://www.sitebuildup.co.uk/services", detail: "A focused page for one service, location or campaign with a clear enquiry action.", groups: ["local", "trades", "professional"], reasons: ["Promoting a priority service or area"] },
    { id: "brand", name: "Branding & design", category: "Current SiteBuildUp service", price: "From £315", source: "https://www.sitebuildup.co.uk/services", detail: "Brand identity, visual assets and consistent customer-facing materials.", groups: ["all"], reasons: ["New or inconsistent online presence"] },
    { id: "automation-workflows", name: "Automation workflows & integrations", category: "Current SiteBuildUp service", price: "From £315; advanced workflows cost more", source: "https://www.sitebuildup.co.uk/services", detail: "Connect forms, email, calendars and existing tools to reduce repetitive admin.", groups: ["trades", "appointments", "professional", "operations"], reasons: ["Repeated admin across multiple tools", "Manual hand-offs between enquiry and job"] },
    { id: "backend-api", name: "Backend, database & API development", category: "Current SiteBuildUp service", price: "From £795 (catalogue; scope-dependent)", source: "https://www.sitebuildup.co.uk/services", detail: "Secure data, APIs, authentication and integrations for a website or application.", groups: ["operations", "professional"], reasons: ["Needs secure customer data or custom integrations"] },
    { id: "frontend", name: "Frontend / web-app development", category: "Current SiteBuildUp service", price: "From £595 (catalogue; scope-dependent)", source: "https://www.sitebuildup.co.uk/services", detail: "Custom interfaces, portals and app-like web experiences.", groups: ["operations", "professional", "retail"], reasons: ["Customer or staff portal opportunity"] },
    { id: "membership-portal", name: "Membership / customer portal", category: "Current SiteBuildUp service", price: "From £1,195; advanced packages cost more", source: "https://www.sitebuildup.co.uk/services", detail: "Secure account access, member content, subscriptions or a customer portal.", groups: ["appointments", "professional", "retail"], reasons: ["Repeat customers or members need self-service"] },
    { id: "google-ads", name: "Google Ads management", category: "Current SiteBuildUp service", price: "£240/month listed; ad spend separate", source: "https://www.sitebuildup.co.uk/services", detail: "Paid search setup, optimisation and reporting; media spend is separate.", groups: ["local", "trades", "retail", "professional"], reasons: ["Wants to test demand or promote priority services"] },
    { id: "social-media", name: "Social media management", category: "Current SiteBuildUp service", price: "£280/month listed; confirm current package", source: "https://www.sitebuildup.co.uk/services", detail: "Content planning, publishing and performance reporting for selected platforms.", groups: ["retail", "appointments", "local"], reasons: ["Social-only presence or inconsistent posting"] },
    { id: "content", name: "Content creation & custom graphics", category: "Current SiteBuildUp service", price: "From £40 per item in catalogue; confirm scope", source: "https://www.sitebuildup.co.uk/services", detail: "Photography, design and social/campaign assets to support a consistent online presence.", groups: ["retail", "appointments", "local"], reasons: ["Needs fresh visuals or campaign content"] },
    { id: "maintenance", name: "Website maintenance & support", category: "Current SiteBuildUp service", price: "£20–£60/month listed across tiers; confirm package", source: "https://www.sitebuildup.co.uk/services", detail: "Updates, backups, bug fixes, security monitoring and ongoing support.", groups: ["all"], reasons: ["Existing website needs ongoing care"] },
    { id: "review-reputation", name: "Local profile & review workflow", category: "Suggested service to add", price: "Quote only — proposed, not confirmed on the site", source: "https://www.sitebuildup.co.uk/services", detail: "Google Business Profile setup/optimisation plus a compliant, opt-in review-request process; never fabricate or incentivise reviews.", groups: ["local", "trades", "appointments"], reasons: ["Local discovery matters", "Profile or review presence needs verification"] },
    { id: "quote-followup", name: "Quote follow-up automation", category: "Suggested service to add", price: "Quote only — proposed, not confirmed on the site", source: "https://www.sitebuildup.co.uk/services/business-automation", detail: "A consent-aware quote pipeline with reminders and reporting; no automatic cold calls or unsolicited messages.", groups: ["trades", "professional"], reasons: ["Quotes need manual chasing", "Several enquiry channels"] },
    { id: "accessibility-performance", name: "Accessibility & performance improvement", category: "Suggested service to add", price: "Quote only — proposed, not confirmed on the site", source: "https://www.sitebuildup.co.uk/services/website-design", detail: "Improve page speed, accessibility, mobile usability and conversion paths.", groups: ["all"], reasons: ["Website audit identifies usability or performance gaps"] }
  ];
  var contactsCache = [];
  var offerContactId = null;
  var clientPageLeadId = null;
  var clientPageLead = null;
  var showAllOffers = false;
  var leadOfferFetchWrapped = false;
  var csvRows = [];
  var csvFileName = "leads.csv";
  var calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  var notificationTimer = null;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function uid(prefix) {
    var value = window.crypto && crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2));
    return (prefix || "crm") + "-" + value;
  }

  function parseJson(raw, fallback) {
    try {
      var value = JSON.parse(raw);
      return value && typeof value === "object" ? value : fallback;
    } catch (e) { return fallback; }
  }

  function defaultFeatureState() {
    return { version: 1, savedLists: [], verifications: [], proposals: [], prospects: [], leadOffers: {}, campaigns: [], importRuns: [], preferences: {} };
  }

  function readFeatureState() {
    var raw = null;
    try { raw = localStorage.getItem(FEATURES_KEY); } catch (e) {}
    var value = parseJson(raw, {});
    var result = defaultFeatureState();
    ["savedLists", "verifications", "proposals", "prospects", "campaigns", "importRuns"].forEach(function (key) {
      result[key] = Array.isArray(value[key]) ? value[key] : [];
    });
    result.leadOffers = value.leadOffers && typeof value.leadOffers === "object" ? value.leadOffers : {};
    result.preferences = value.preferences && typeof value.preferences === "object" ? value.preferences : {};
    if (value.legacyLocalBackup && typeof value.legacyLocalBackup === "object") result.legacyLocalBackup = value.legacyLocalBackup;
    return result;
  }

  function writeFeatureState(value) {
    try {
      localStorage.setItem(FEATURES_KEY, JSON.stringify(value));
      return true;
    } catch (e) {
      notice("Could not save workspace tools in this browser. Check available storage.", true);
      return false;
    }
  }

  function api(url, options) {
    return fetch(url, options || {}).then(function (response) {
      if (!response.ok) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          throw new Error(body && body.error || response.statusText || "Request failed");
        });
      }
      return response.json();
    });
  }

  function notice(message, isError) {
    var el = document.getElementById("crm-workspace-notice");
    if (el) {
      el.textContent = message;
      el.classList.toggle("error", Boolean(isError));
      el.classList.remove("hidden");
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(function () { el.classList.add("hidden"); }, isError ? 9000 : 4200);
    } else {
      var toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = message;
        toast.classList.remove("hidden");
        clearTimeout(toast._crmTimer);
        toast._crmTimer = setTimeout(function () { toast.classList.add("hidden"); }, 3500);
      }
    }
  }

  function csvCell(value) {
    return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
  }

  function downloadText(content, filename, mime) {
    var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function readCsv(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    var input = String(text || "").replace(/^\uFEFF/, "");
    for (var i = 0; i < input.length; i++) {
      var ch = input[i];
      if (quoted) {
        if (ch === '"' && input[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(cell); cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && input[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some(function (value) { return String(value).trim() !== ""; })) rows.push(row);
        row = [];
      } else {
        cell += ch;
      }
    }
    row.push(cell);
    if (row.some(function (value) { return String(value).trim() !== ""; })) rows.push(row);
    if (rows.length < 2) return [];
    var headers = rows.shift().map(function (value) { return normalHeader(value); });
    return rows.map(function (values) {
      var object = {};
      headers.forEach(function (header, index) { if (header) object[header] = String(values[index] == null ? "" : values[index]).trim(); });
      return object;
    });
  }

  function normalHeader(value) {
    return String(value || "").toLowerCase().replace(/\uFEFF/g, "").replace(/[^a-z0-9]+/g, "").trim();
  }

  function pick(row, aliases) {
    for (var i = 0; i < aliases.length; i++) {
      var key = normalHeader(aliases[i]);
      if (row[key] != null && String(row[key]).trim()) return String(row[key]).trim();
    }
    return "";
  }

  function csvLead(row) {
    var mapped = {
      name: pick(row, ["name", "business", "business name", "business_name", "company", "company name", "company_name"]),
      contact_person: pick(row, ["contact person", "contact_person", "person", "decision maker"]),
      trade: pick(row, ["trade", "sector", "industry", "service", "services"]),
      area: pick(row, ["area", "town", "location", "service area", "borough"]),
      address: pick(row, ["address", "street address", "street"]),
      postcode: pick(row, ["postcode", "postal code", "zip"]),
      phone: pick(row, ["phone", "telephone", "phone number", "telephone number"]),
      phone2: pick(row, ["phone2", "phone 2", "secondary phone", "mobile", "mobile phone"]),
      email: pick(row, ["email", "email address", "e-mail"]),
      website: pick(row, ["website", "url", "domain", "web address"]),
      source: pick(row, ["source", "source name"]),
      needs: pick(row, ["needs", "website need", "opportunity"]),
      notes_summary: pick(row, ["notes summary", "account notes", "lead notes"]),
      next_follow_up: pick(row, ["next follow up", "next_follow_up", "follow up", "followup date"])
    };
    if (!mapped.name) return null;
    if (!PIPELINE.includes(pick(row, ["status"]))) mapped.status = "New";
    else mapped.status = pick(row, ["status"]);
    var priority = pick(row, ["priority"]);
    mapped.priority = ["Hot", "Warm", "Cold"].includes(priority) ? priority : "Warm";
    // TPS/CTPS values from arbitrary CSVs are intentionally not trusted/imported.
    mapped.tps_status = "Unscreened";
    return mapped;
  }

  function normPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("0044") === 0) return "0" + digits.slice(4);
    if (digits.indexOf("44") === 0 && digits.length >= 11) return "0" + digits.slice(2);
    return digits;
  }

  function normalisedPostcode(value) {
    var matches = String(value || "").toUpperCase().match(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g);
    return matches && matches.length ? matches[matches.length - 1].replace(/\s+/g, "") : "";
  }

  function normName(value) {
    return String(value || "").toLowerCase()
      .replace(/\b(limited|ltd|plc|llp|incorporated|inc)\b/g, " ")
      .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
  }

  function normDomain(value) {
    var text = String(value || "").trim();
    if (!text) return "";
    try {
      var url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
      return url.hostname.toLowerCase().replace(/^www\./, "");
    } catch (e) { return text.toLowerCase().replace(/^www\./, "").split(/[/?#]/)[0]; }
  }

  function tokenSimilarity(a, b) {
    var aa = new Set(normName(a).split(" ").filter(Boolean));
    var bb = new Set(normName(b).split(" ").filter(Boolean));
    if (!aa.size || !bb.size) return 0;
    var common = 0;
    aa.forEach(function (word) { if (bb.has(word)) common++; });
    return common / (aa.size + bb.size - common);
  }

  function duplicateMatch(candidate, existing) {
    var candidatePhones = [normPhone(candidate.phone), normPhone(candidate.phone2)].filter(Boolean);
    var cDomain = normDomain(candidate.website);
    var cName = normName(candidate.name);
    var cPostcode = normalisedPostcode(candidate.postcode || candidate.address);
    var cAddress = normName(candidate.address);
    for (var i = 0; i < existing.length; i++) {
      var lead = existing[i];
      var phones = [normPhone(lead.phone), normPhone(lead.phone2)].filter(Boolean);
      if (candidatePhones.some(function (phone) { return phones.includes(phone); })) return { lead: lead, reason: "Exact phone match", certainty: "likely duplicate" };
      if (cDomain && normDomain(lead.website) === cDomain) return { lead: lead, reason: "Exact website domain", certainty: "likely duplicate" };
      var nameSame = cName && cName === normName(lead.name);
      var leadPostcode = normalisedPostcode(lead.postcode || lead.address);
      var postcodeSame = cPostcode && cPostcode === leadPostcode;
      var areaSame = normName(candidate.area) && normName(candidate.area) === normName(lead.area);
      var addressSame = cAddress && cAddress === normName(lead.address);
      if (nameSame && (postcodeSame || areaSame || addressSame)) return { lead: lead, reason: postcodeSame ? "Same name and postcode" : addressSame ? "Same name and address" : "Same name and area", certainty: "likely duplicate" };
      if (nameSame && (!cPostcode || !leadPostcode)) return { lead: lead, reason: "Same normalized name; location/postcode is incomplete", certainty: "review possible match" };
      var similarity = tokenSimilarity(candidate.name, lead.name);
      if (similarity >= 0.82 && ((areaSame && normName(candidate.trade) === normName(lead.trade)) || postcodeSame || addressSame)) {
        return { lead: lead, reason: "Similar name and location", certainty: "review possible match" };
      }
    }
    return null;
  }

  function noticeError(error, prefix) {
    notice((prefix || "Action failed") + ": " + (error && error.message ? error.message : String(error)), true);
  }

  function loadContacts() {
    return api("/api/contacts?sort=name%20ASC").then(function (rows) {
      contactsCache = Array.isArray(rows) ? rows : [];
      return contactsCache;
    });
  }

  function contactById(id) {
    var key = String(id);
    return contactsCache.find(function (lead) { return String(lead.id) === key; }) || null;
  }

  function openLead(id) {
    var lead = contactById(id);
    var name = lead && lead.name || "";
    var leadsTab = document.querySelector('.tab[data-view="leads"]');
    if (!leadsTab) return;
    leadsTab.click();
    var clear = document.getElementById("f-clear");
    if (clear) clear.click();
    setTimeout(function () {
      var search = document.getElementById("f-search");
      if (search) {
        search.value = name;
        search.dispatchEvent(new Event("input", { bubbles: true }));
      }
      setTimeout(function () {
        var row = document.querySelector('#leads-table tbody tr[data-id="' + String(id).replace(/[^0-9]/g, "") + '"]');
        if (row) row.click();
      }, 180);
    }, 80);
  }

  function setupWorkspace() {
    var app = document.getElementById("crm-app");
    var nav = document.querySelector(".tabs");
    if (!app || !nav || document.getElementById("view-workspace")) return;
    var tab = document.createElement("button");
    tab.id = "tab-workspace";
    tab.className = "tab";
    tab.type = "button";
    tab.setAttribute("data-view", "workspace");
    tab.textContent = "Pipeline & tools";
    nav.appendChild(tab);

    var view = document.createElement("main");
    view.id = "view-workspace";
    view.className = "view";
    view.innerHTML = '<section class="card"><div class="card-head"><div><h2>Pipeline &amp; CRM tools</h2><p class="muted">Organise work, follow up, verify records and track campaigns. All contact actions remain manual.</p></div></div><div id="crm-workspace-notice" class="crm-workspace-notice hidden" role="status" aria-live="polite"></div><div class="crm-safety-note"><b>Calling safety remains unchanged:</b> this workspace does not screen numbers, provide a dialer, send campaigns, or expose a webhook. The existing manual TPS/CTPS status and dial gate still apply.</div><div class="crm-subnav" role="tablist" aria-label="Workspace tools"><button type="button" class="chip active" data-panel="pipeline">Pipeline</button><button type="button" class="chip" data-panel="lists">Saved lists</button><button type="button" class="chip" data-panel="calendar">Follow-up calendar</button><button type="button" class="chip" data-panel="verification">Verification</button><button type="button" class="chip" data-panel="prospects">Prospects</button><button type="button" class="chip" data-panel="offers">Service catalogue</button><button type="button" class="chip" data-panel="campaigns">Campaigns</button><button type="button" class="chip" data-panel="import">CSV import</button></div></section>' +
      '<section class="crm-panel" data-workspace-panel="pipeline"><div class="card"><div class="card-head"><div><h2>Lead pipeline</h2><p class="muted">Move leads between sales stages; the separate TPS/CTPS dial-action gate is not affected.</p></div><button type="button" class="btn ghost sm" id="crm-pipeline-refresh">Refresh</button></div><div id="crm-pipeline-summary" class="crm-stat-strip"></div><div id="crm-pipeline-board" class="crm-pipeline-board"></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="lists"><div class="card"><div class="card-head"><div><h2>Saved lead lists</h2><p class="muted">Create named lists and add/remove leads manually. Lists sync to your private workspace.</p></div></div><form id="crm-list-form" class="crm-inline-form"><label>List name <input id="crm-list-name" required maxlength="80" placeholder="e.g. Plumbers to review"></label><button type="submit" class="btn primary sm">Create list</button></form><div class="crm-two-col"><div><label class="crm-label" for="crm-list-contact">Add leads</label><select id="crm-list-contact" class="crm-select" multiple size="9"></select><button type="button" class="btn ghost sm" id="crm-list-add">Add selected to list</button></div><div><label class="crm-label" for="crm-list-select">Saved list</label><select id="crm-list-select" class="crm-select"></select><div id="crm-list-summary" class="crm-list-summary"></div><div class="crm-button-row"><button type="button" class="btn ghost sm" id="crm-list-export">Export list CSV</button><button type="button" class="btn danger sm" id="crm-list-delete">Delete list</button></div><div id="crm-list-members" class="crm-record-list"></div></div></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="calendar"><div class="card"><div class="card-head"><div><h2>Follow-up calendar &amp; reminders</h2><p class="muted">Dates come from each lead’s Next follow-up field. Browser reminders work only while this page is open and permission is granted.</p></div><div class="crm-button-row"><button type="button" class="btn ghost sm" id="crm-reminders">Enable browser reminders</button><button type="button" class="btn ghost sm" id="crm-export-ics">Download .ics</button></div></div><div id="crm-calendar-notice" class="muted small"></div><div class="crm-calendar-controls"><button type="button" class="btn ghost sm" id="crm-cal-prev" aria-label="Previous month">‹</button><h3 id="crm-calendar-title"></h3><button type="button" class="btn ghost sm" id="crm-cal-next" aria-label="Next month">›</button><button type="button" class="btn ghost sm" id="crm-cal-today">Today</button></div><div id="crm-calendar" class="crm-calendar"></div><h3>Upcoming and overdue</h3><div id="crm-upcoming" class="crm-record-list"></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="verification"><div class="card"><div class="card-head"><div><h2>Source-backed verification</h2><p class="muted">Record one field at a time with an evidence link, checked date and confidence. A 90-day view marks freshness; old technical website audits remain separate.</p></div></div><div class="crm-safety-note">Existing website/SEO scans are technical checks, not verification of business identity or contact details. Public-directory details stay unverified unless corroborated.</div><form id="crm-verification-form" class="crm-form-grid"><label>Lead <select id="crm-ver-contact" required></select></label><label>Field <select id="crm-ver-field" required></select></label><label>Finding status <select id="crm-ver-status" required></select></label><label>Observed value <input id="crm-ver-value" maxlength="500" placeholder="What the source says"></label><label>Source type <select id="crm-ver-source-type"><option>Business website</option><option>Companies House</option><option>Official council/register</option><option>Trade body</option><option>Independent directory</option><option>Other</option></select></label><label>Evidence URL * <input id="crm-ver-source-url" type="url" required placeholder="https://…"></label><label class="crm-span-2">Notes / limitations <input id="crm-ver-notes" maxlength="500" placeholder="e.g. directory says Not Verified; source conflict"></label><label class="crm-span-2">Proposed CRM value (optional; never applied automatically) <input id="crm-ver-proposed" maxlength="500" placeholder="Leave blank to record evidence only"></label><div class="crm-span-2"><button type="submit" class="btn primary sm">Record finding / stage proposal</button></div></form><div class="crm-stat-strip" id="crm-verification-summary"></div><h3>Pending change review</h3><div id="crm-proposals" class="crm-record-list"></div><h3>Lead audit coverage &amp; freshness</h3><div class="table-wrap"><table class="crm-table"><thead><tr><th>Lead</th><th>Latest check</th><th>Fresh fields</th><th>Result</th><th>Log a check</th></tr></thead><tbody id="crm-verification-leads"></tbody></table></div><h3>Verification history</h3><div class="table-wrap"><table class="crm-table"><thead><tr><th>Checked</th><th>Lead</th><th>Field</th><th>Status</th><th>Finding</th><th>Evidence</th></tr></thead><tbody id="crm-verification-history"></tbody></table></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="prospects"><div class="card"><div class="card-head"><div><h2>Prospective Wigan businesses</h2><p class="muted">Keep newly discovered businesses in a review queue until you approve adding them. Directory-only records remain unverified and do not overwrite existing leads.</p></div></div><form id="crm-prospect-form" class="crm-form-grid"><label>Business name <input id="crm-prospect-name" required maxlength="180"></label><label>Trade / service <input id="crm-prospect-trade" maxlength="100"></label><label>Area <input id="crm-prospect-area" maxlength="100" value="Wigan"></label><label>Phone (if published) <input id="crm-prospect-phone" maxlength="40"></label><label>Phone 2 (if published) <input id="crm-prospect-phone2" maxlength="40"></label><label>Public email <input id="crm-prospect-email" type="email" maxlength="254"></label><label>Address (if published) <input id="crm-prospect-address" maxlength="200"></label><label>Website <input id="crm-prospect-website" type="url" maxlength="300"></label><label>Source URL <input id="crm-prospect-source" type="url" required maxlength="500" placeholder="https://…"></label><label>Source checked on <input id="crm-prospect-checked" type="date" required></label><label class="crm-span-2">Notes / confidence <input id="crm-prospect-notes" maxlength="500" placeholder="What the source says; note any uncertainty or related brands"></label><div class="crm-span-2"><button type="submit" class="btn primary sm">Stage prospect for review</button></div></form><div class="crm-stat-strip" id="crm-prospect-summary"></div><div id="crm-prospect-list" class="crm-record-list"></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="offers"><div class="card"><div class="card-head"><div><h2>SiteBuildUp service catalogue</h2><p class="muted">Live site listings are shown separately from suggested offers. Price labels are indicative only: the public homepage, service pages and package catalogue do not always agree.</p></div></div><div class="crm-safety-note">Current catalogue includes Website Design, Mobile Apps, AI Automation, SEO &amp; Marketing, E-Commerce and Business Automation, with additional listings for CRM, booking systems, AI chatbots, workflows, hosting/support and more. Proposed concepts below are ideas to consider adding—not services currently advertised or priced.</div><div id="crm-service-catalog" class="crm-service-catalog"></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="campaigns"><div class="card"><div class="card-head"><div><h2>Campaign tracking</h2><p class="muted">Record campaign membership and manual outcomes only. This tool does not send email/SMS or place calls.</p></div></div><form id="crm-campaign-form" class="crm-form-grid"><label>Campaign name <input id="crm-campaign-name" required maxlength="100" placeholder="e.g. Website refresh outreach"></label><label>Channel <select id="crm-campaign-channel"><option>Manual calls</option><option>Email (manual)</option><option>SMS (manual)</option><option>Networking / event</option><option>Other</option></select></label><label>Start date <input id="crm-campaign-start" type="date"></label><label>End date <input id="crm-campaign-end" type="date"></label><label class="crm-span-2">Notes <input id="crm-campaign-notes" maxlength="500" placeholder="Goal, audience, or internal notes"></label><div class="crm-span-2"><button type="submit" class="btn primary sm">Create campaign</button></div></form><div class="crm-two-col"><div><label class="crm-label" for="crm-campaign-select">Campaign</label><select id="crm-campaign-select" class="crm-select"></select><div id="crm-campaign-summary" class="crm-list-summary"></div></div><div><label class="crm-label" for="crm-campaign-contact">Add a lead</label><select id="crm-campaign-contact" class="crm-select"></select><button type="button" class="btn ghost sm" id="crm-campaign-add">Add to campaign</button></div></div><div id="crm-campaign-members" class="crm-record-list"></div></div></section>' +
      '<section class="crm-panel hidden" data-workspace-panel="import"><div class="card"><div class="card-head"><div><h2>Import leads safely</h2><p class="muted">CSV preview uses phone, website domain, business name and location to flag likely duplicates. Nothing is added until you review and apply the selected rows.</p></div></div><div class="crm-safety-note">Imported leads are set to <b>Unscreened</b>. TPS/CTPS values from an arbitrary CSV are ignored; manually screen and record them before dialing.</div><label class="crm-file-label">Choose leads CSV <input id="crm-csv-file" type="file" accept=".csv,text/csv"></label><div id="crm-csv-meta" class="muted small"></div><div class="table-wrap"><table class="crm-table"><thead><tr><th>Business</th><th>Phone</th><th>Area</th><th>Match check</th><th>Import action</th></tr></thead><tbody id="crm-csv-preview"><tr><td colspan="5" class="empty">Choose a CSV to preview.</td></tr></tbody></table></div><div class="crm-button-row"><button type="button" class="btn primary sm" id="crm-csv-apply" disabled>Apply selected new leads</button><button type="button" class="btn ghost sm" id="crm-csv-clear">Clear preview</button></div><h3>Restore a private migration package</h3><p class="muted small">Use a local JSON package exported from the old CRM. Import is allowed only into an empty workspace; it does not overwrite an existing cloud workspace.</p><label class="crm-file-label">Choose migration JSON <input id="crm-migration-file" type="file" accept="application/json,.json"></label><div id="crm-migration-status" class="muted small"></div><p class="muted small">For a one-time legacy export from your local checkout, run <code>node crm/scripts/export-legacy-data.mjs</code>. The legacy data folder is ignored by Git and must never be committed.</p></div></section>';
    app.insertBefore(view, document.getElementById("modal-backdrop"));
    tab.addEventListener("click", function () { openWorkspace("pipeline"); });
    view.querySelectorAll("[data-panel]").forEach(function (button) {
      button.addEventListener("click", function () { openPanel(button.getAttribute("data-panel")); });
    });
    bindPipeline();
    bindLists();
    bindCalendar();
    bindVerification();
    bindProspects();
    bindServiceCatalogue();
    bindLeadOffers();
    bindClientPage();
    bindCampaigns();
    bindImport();
  }

  function openWorkspace(panel) {
    document.querySelectorAll(".view").forEach(function (view) { view.classList.toggle("active", view.id === "view-workspace"); });
    document.querySelectorAll(".tab").forEach(function (tab) { tab.classList.toggle("active", tab.id === "tab-workspace"); });
    var tab = document.getElementById("tab-workspace");
    if (tab) tab.classList.add("active");
    try { history.replaceState(null, "", "#workspace"); } catch (e) {}
    openPanel(panel || "pipeline");
    refreshWorkspace().catch(function (error) { noticeError(error, "Could not load workspace"); });
  }

  function openPanel(panel) {
    if (!PANEL_IDS.includes(panel)) panel = "pipeline";
    document.querySelectorAll("[data-workspace-panel]").forEach(function (el) {
      el.classList.toggle("hidden", el.getAttribute("data-workspace-panel") !== panel);
    });
    document.querySelectorAll(".crm-subnav [data-panel]").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-panel") === panel);
    });
    if (panel === "calendar") renderCalendar();
    if (panel === "verification") renderVerification();
    if (panel === "prospects") renderProspects();
    if (panel === "offers") renderServiceCatalogue();
    if (panel === "campaigns") renderCampaigns();
    if (panel === "lists") renderLists();
    if (panel === "pipeline") renderPipeline();
  }

  async function refreshWorkspace() {
    await loadContacts();
    renderPipeline();
    renderLists();
    renderCalendar();
    renderVerification();
    renderProspects();
    renderServiceCatalogue();
    renderCampaigns();
    updateImportMeta();
  }

  function bindPipeline() {
    var refresh = document.getElementById("crm-pipeline-refresh");
    refresh.addEventListener("click", function () { refreshWorkspace().catch(function (e) { noticeError(e, "Refresh failed"); }); });
    var board = document.getElementById("crm-pipeline-board");
    board.addEventListener("change", function (event) {
      var select = event.target.closest("select[data-stage-id]");
      if (!select) return;
      moveLead(select.getAttribute("data-stage-id"), select.value);
    });
    board.addEventListener("click", function (event) {
      var lead = event.target.closest("[data-open-lead]");
      if (lead) openLead(lead.getAttribute("data-open-lead"));
    });
    board.addEventListener("dragstart", function (event) {
      var card = event.target.closest("[data-drag-id]");
      if (!card) return;
      event.dataTransfer.setData("text/plain", card.getAttribute("data-drag-id"));
      event.dataTransfer.effectAllowed = "move";
    });
    board.addEventListener("dragover", function (event) {
      if (event.target.closest("[data-drop-status]")) event.preventDefault();
    });
    board.addEventListener("drop", function (event) {
      var lane = event.target.closest("[data-drop-status]");
      if (!lane) return;
      event.preventDefault();
      var id = event.dataTransfer.getData("text/plain");
      if (id) moveLead(id, lane.getAttribute("data-drop-status"));
    });
  }

  async function moveLead(id, status) {
    if (!PIPELINE.includes(status)) return;
    try {
      await api("/api/contacts/" + encodeURIComponent(id), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: status })
      });
      await loadContacts();
      renderPipeline();
      notice("Pipeline stage updated. Call screening status was not changed.");
    } catch (error) { noticeError(error, "Could not move lead"); }
  }

  function renderPipeline() {
    var board = document.getElementById("crm-pipeline-board");
    var summary = document.getElementById("crm-pipeline-summary");
    if (!board || !summary) return;
    var byStatus = {};
    contactsCache.forEach(function (lead) { var key = lead.status || "New"; byStatus[key] = (byStatus[key] || 0) + 1; });
    summary.innerHTML = PIPELINE.map(function (status) {
      return '<div class="crm-stat"><span>' + esc(status) + '</span><b>' + (byStatus[status] || 0) + "</b></div>";
    }).join("");
    board.innerHTML = PIPELINE.map(function (status) {
      var items = contactsCache.filter(function (lead) { return (lead.status || "New") === status; });
      return '<section class="crm-lane" data-drop-status="' + esc(status) + '"><h3>' + esc(status) + ' <span>' + items.length + '</span></h3><div class="crm-lane-items">' +
        (items.length ? items.slice(0, 60).map(function (lead) {
          var id = String(lead.id);
          return '<article class="crm-lead-card" draggable="true" data-drag-id="' + esc(id) + '"><button type="button" class="crm-lead-name" data-open-lead="' + esc(id) + '">' + esc(lead.name) + '</button><div class="muted small">' + esc(lead.trade || "") + (lead.area ? " · " + esc(lead.area) : "") + '</div><div class="crm-lead-meta">' + (lead.next_follow_up ? "Follow-up " + esc(lead.next_follow_up) : "No follow-up") + '</div><label class="crm-stage-label">Move to <select data-stage-id="' + esc(id) + '">' + PIPELINE.map(function (option) { return '<option ' + (option === status ? "selected" : "") + '>' + esc(option) + "</option>"; }).join("") + "</select></label></article>";
        }).join("") : '<p class="empty">No leads in this stage.</p>') +
        (items.length > 60 ? '<p class="muted small">Showing first 60 of ' + items.length + '.</p>' : "") + '</div></section>';
    }).join("");
  }

  function bindLists() {
    document.getElementById("crm-list-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("crm-list-name").value.trim();
      if (!name) return;
      var state = readFeatureState();
      if (state.savedLists.some(function (item) { return item.name.toLowerCase() === name.toLowerCase(); })) {
        notice("A saved list with that name already exists.", true); return;
      }
      var item = { id: uid("list"), name: name, contact_ids: [], created_at: new Date().toISOString() };
      state.savedLists.push(item);
      state.preferences.selectedList = item.id;
      writeFeatureState(state);
      document.getElementById("crm-list-name").value = "";
      renderLists();
    });
    document.getElementById("crm-list-select").addEventListener("change", function () {
      var state = readFeatureState(); state.preferences.selectedList = this.value; writeFeatureState(state); renderLists();
    });
    document.getElementById("crm-list-add").addEventListener("click", function () {
      var select = document.getElementById("crm-list-contact");
      var ids = Array.prototype.slice.call(select.selectedOptions).map(function (option) { return option.value; });
      var state = readFeatureState();
      var list = state.savedLists.find(function (item) { return item.id === document.getElementById("crm-list-select").value; });
      if (!list) { notice("Create or select a saved list first.", true); return; }
      list.contact_ids = Array.from(new Set((list.contact_ids || []).concat(ids)));
      state.preferences.selectedList = list.id;
      writeFeatureState(state); renderLists(); notice("Added " + ids.length + " lead(s) to " + list.name + ".");
    });
    document.getElementById("crm-list-members").addEventListener("click", function (event) {
      var remove = event.target.closest("[data-remove-list-contact]");
      var open = event.target.closest("[data-list-open]");
      if (remove) {
        var state = readFeatureState();
        var list = state.savedLists.find(function (item) { return item.id === document.getElementById("crm-list-select").value; });
        if (list) list.contact_ids = (list.contact_ids || []).filter(function (id) { return String(id) !== remove.getAttribute("data-remove-list-contact"); });
        writeFeatureState(state); renderLists();
      } else if (open) openLead(open.getAttribute("data-list-open"));
    });
    document.getElementById("crm-list-export").addEventListener("click", exportSelectedList);
    document.getElementById("crm-list-delete").addEventListener("click", function () {
      var state = readFeatureState();
      var id = document.getElementById("crm-list-select").value;
      var list = state.savedLists.find(function (item) { return item.id === id; });
      if (!list || !window.confirm("Delete saved list ‘" + list.name + "’? Leads themselves will not be deleted.")) return;
      state.savedLists = state.savedLists.filter(function (item) { return item.id !== id; });
      state.preferences.selectedList = state.savedLists[0] ? state.savedLists[0].id : "";
      writeFeatureState(state); renderLists();
    });
  }

  function renderLists() {
    var listSelect = document.getElementById("crm-list-select");
    var contactSelect = document.getElementById("crm-list-contact");
    if (!listSelect || !contactSelect) return;
    var state = readFeatureState();
    var selected = state.preferences.selectedList || listSelect.value;
    listSelect.innerHTML = state.savedLists.map(function (item) {
      return '<option value="' + esc(item.id) + '" ' + (item.id === selected ? "selected" : "") + '>' + esc(item.name) + "</option>";
    }).join("");
    if (!state.savedLists.length) listSelect.innerHTML = '<option value="">Create a list first</option>';
    contactSelect.innerHTML = contactsCache.map(function (lead) {
      return '<option value="' + esc(lead.id) + '">' + esc(lead.name) + ' · ' + esc(lead.area || lead.trade || "") + "</option>";
    }).join("");
    var current = state.savedLists.find(function (item) { return item.id === listSelect.value; });
    var members = current ? (current.contact_ids || []).map(function (id) { return contactById(id); }).filter(Boolean) : [];
    var summary = document.getElementById("crm-list-summary");
    summary.textContent = current ? members.length + " lead(s) · created " + dateTime(current.created_at) : "No list selected.";
    document.getElementById("crm-list-members").innerHTML = members.length ? members.map(function (lead) {
      return '<div class="crm-record"><div><button type="button" class="crm-record-link" data-list-open="' + esc(lead.id) + '">' + esc(lead.name) + '</button><div class="muted small">' + esc(lead.trade || "") + ' · ' + esc(lead.area || "") + '</div></div><button type="button" class="btn xs ghost" data-remove-list-contact="' + esc(lead.id) + '">Remove</button></div>';
    }).join("") : '<div class="empty">' + (current ? "No leads in this list yet." : "Create a list to get started.") + "</div>";
  }

  function exportSelectedList() {
    var state = readFeatureState();
    var list = state.savedLists.find(function (item) { return item.id === document.getElementById("crm-list-select").value; });
    if (!list) { notice("Select a saved list first.", true); return; }
    var members = (list.contact_ids || []).map(function (id) { return contactById(id); }).filter(Boolean);
    var columns = ["name", "contact_person", "trade", "area", "address", "postcode", "phone", "phone2", "email", "website", "source", "status", "priority", "next_follow_up"];
    var lines = [columns.map(csvCell).join(",")].concat(members.map(function (lead) { return columns.map(function (key) { return csvCell(lead[key]); }).join(","); }));
    downloadText("\uFEFF" + lines.join("\r\n"), list.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".csv", "text/csv;charset=utf-8");
  }

  function bindCalendar() {
    document.getElementById("crm-cal-prev").addEventListener("click", function () { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() - 1, 1); renderCalendar(); });
    document.getElementById("crm-cal-next").addEventListener("click", function () { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + 1, 1); renderCalendar(); });
    document.getElementById("crm-cal-today").addEventListener("click", function () { calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1); renderCalendar(); });
    document.getElementById("crm-calendar").addEventListener("click", function (event) {
      var button = event.target.closest("[data-calendar-lead]");
      if (button) openLead(button.getAttribute("data-calendar-lead"));
    });
    document.getElementById("crm-upcoming").addEventListener("click", function (event) {
      var open = event.target.closest("[data-upcoming-open]");
      if (open) openLead(open.getAttribute("data-upcoming-open"));
      var save = event.target.closest("[data-followup-save]");
      if (save) {
        var id = save.getAttribute("data-followup-save");
        var input = document.querySelector('[data-followup-date="' + id + '"]');
        updateFollowup(id, input ? input.value : "");
      }
    });
    document.getElementById("crm-reminders").addEventListener("click", enableReminders);
    document.getElementById("crm-export-ics").addEventListener("click", exportCalendar);
  }

  function localDateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function dateTime(value) {
    if (!value) return "—";
    var date = new Date(value);
    return isNaN(date.getTime()) ? String(value).slice(0, 10) : date.toLocaleDateString();
  }

  function activeFollowups() {
    return contactsCache.filter(function (lead) {
      return lead.next_follow_up && lead.status !== "Won" && lead.status !== "Lost" && lead.status !== "Do not call";
    }).sort(function (a, b) { return String(a.next_follow_up).localeCompare(String(b.next_follow_up)); });
  }

  function renderCalendar() {
    var grid = document.getElementById("crm-calendar");
    var title = document.getElementById("crm-calendar-title");
    var upcoming = document.getElementById("crm-upcoming");
    if (!grid || !title || !upcoming) return;
    title.textContent = calendarCursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    var eventsByDate = {};
    activeFollowups().forEach(function (lead) {
      var key = String(lead.next_follow_up).slice(0, 10);
      if (!eventsByDate[key]) eventsByDate[key] = [];
      eventsByDate[key].push(lead);
    });
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var first = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), 1);
    var start = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay());
    var cells = days.map(function (day) { return '<div class="crm-calendar-weekday">' + day + "</div>"; }).join("");
    for (var i = 0; i < 42; i++) {
      var date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      var key = localDateKey(date);
      var eventList = eventsByDate[key] || [];
      var classes = ["crm-calendar-day"];
      if (date.getMonth() !== calendarCursor.getMonth()) classes.push("outside-month");
      if (key === localDateKey(new Date())) classes.push("today");
      cells += '<div class="' + classes.join(" ") + '"><span class="crm-calendar-date">' + date.getDate() + '</span><div class="crm-calendar-events">' + eventList.slice(0, 3).map(function (lead) {
        return '<button type="button" class="crm-calendar-event" data-calendar-lead="' + esc(lead.id) + '" title="' + esc(lead.name) + '">' + esc(lead.name) + "</button>";
      }).join("") + (eventList.length > 3 ? '<span class="muted small">+' + (eventList.length - 3) + " more</span>" : "") + "</div></div>";
    }
    grid.innerHTML = cells;
    var list = activeFollowups();
    var today = localDateKey(new Date());
    upcoming.innerHTML = list.length ? list.map(function (lead) {
      var overdue = String(lead.next_follow_up).slice(0, 10) <= today;
      return '<div class="crm-record crm-upcoming-item">' +
        '<div><button type="button" class="crm-record-link" data-upcoming-open="' + esc(lead.id) + '">' + esc(lead.name) + '</button>' +
        '<div class="muted small">' + esc(lead.trade || "") + ' · ' + esc(lead.area || "") + ' · <span class="' + (overdue ? "crm-overdue" : "") + '">' + esc(lead.next_follow_up) + (overdue ? " · due" : "") + '</span></div></div>' +
        '<div class="crm-inline-date"><input type="date" data-followup-date="' + esc(lead.id) + '" value="' + esc(String(lead.next_follow_up).slice(0, 10)) + '"><button type="button" class="btn xs ghost" data-followup-save="' + esc(lead.id) + '">Save</button></div></div>';
    }).join("") : '<div class="empty">No follow-ups are scheduled.</div>';
    updateReminderButton();
  }

  async function updateFollowup(id, date) {
    try {
      await api("/api/contacts/" + encodeURIComponent(id), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ next_follow_up: date || "" })
      });
      await loadContacts(); renderCalendar(); notice(date ? "Follow-up date saved." : "Follow-up cleared.");
    } catch (error) { noticeError(error, "Could not save follow-up"); }
  }

  function updateReminderButton() {
    var button = document.getElementById("crm-reminders");
    var text = document.getElementById("crm-calendar-notice");
    if (!button || !text) return;
    var prefs = readFeatureState().preferences;
    if (!("Notification" in window)) {
      button.disabled = true; text.textContent = "Browser notifications are not supported here. Follow-ups remain visible in the app."; return;
    }
    if (Notification.permission === "granted" && prefs.remindersEnabled) {
      button.textContent = "Browser reminders enabled"; text.textContent = "A single privacy-safe reminder is shown for due follow-ups while this app is open.";
    } else if (Notification.permission === "denied") {
      button.textContent = "Notifications blocked"; text.textContent = "Notifications are blocked in browser settings; the calendar still works.";
    } else {
      button.textContent = "Enable browser reminders"; text.textContent = "Optional. No email or push service is used; the app must remain open.";
    }
  }

  async function enableReminders() {
    if (!("Notification" in window)) { notice("This browser does not support notifications.", true); return; }
    try {
      var permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
      if (permission !== "granted") { notice("Notification permission was not granted.", true); return; }
      var state = readFeatureState(); state.preferences.remindersEnabled = true; writeFeatureState(state);
      updateReminderButton(); checkDueReminder();
      if (!notificationTimer) notificationTimer = setInterval(checkDueReminder, 60000);
    } catch (error) { noticeError(error, "Could not enable reminders"); }
  }

  function checkDueReminder() {
    var state = readFeatureState();
    if (!state.preferences.remindersEnabled || !("Notification" in window) || Notification.permission !== "granted") return;
    var today = localDateKey(new Date());
    if (state.preferences.lastReminderDate === today) return;
    var due = activeFollowups().filter(function (lead) { return String(lead.next_follow_up).slice(0, 10) <= today; });
    if (!due.length) return;
    state.preferences.lastReminderDate = today;
    writeFeatureState(state);
    var notification = new Notification("SiteBuildUp CRM follow-ups", {
      body: due.length + " follow-up" + (due.length === 1 ? "" : "s") + " due. Open the CRM calendar to review.",
      tag: "crm-followups-" + today
    });
    notification.onclick = function () { window.focus(); openWorkspace("calendar"); notification.close(); };
  }

  function icsEscape(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }

  function exportCalendar() {
    var now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    var events = activeFollowups().map(function (lead) {
      var date = String(lead.next_follow_up).slice(0, 10).replace(/-/g, "");
      var nextDate = new Date(Number(date.slice(0, 4)), Number(date.slice(4, 6)) - 1, Number(date.slice(6, 8)) + 1);
      var end = localDateKey(nextDate).replace(/-/g, "");
      return ["BEGIN:VEVENT", "UID:" + String(lead.id) + "@sitebuildup-crm", "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + date, "DTEND;VALUE=DATE:" + end, "SUMMARY:" + icsEscape("CRM follow-up: " + lead.name), "DESCRIPTION:" + icsEscape([lead.trade, lead.area].filter(Boolean).join(" · ")), "END:VEVENT"].join("\r\n");
    });
    var calendar = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SiteBuildUp//CRM Followups//EN", "CALSCALE:GREGORIAN"].concat(events, ["END:VCALENDAR"]).join("\r\n");
    downloadText(calendar, "sitebuildup-crm-followups.ics", "text/calendar;charset=utf-8");
  }

  function bindVerification() {
    var form = document.getElementById("crm-verification-form");
    document.getElementById("crm-ver-contact").addEventListener("change", function () { renderVerification(); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      saveVerification();
    });
    document.getElementById("crm-verification-leads").addEventListener("click", function (event) {
      var open = event.target.closest("[data-ver-open]");
      var add = event.target.closest("[data-ver-select]");
      if (open) openLead(open.getAttribute("data-ver-open"));
      if (add) { document.getElementById("crm-ver-contact").value = add.getAttribute("data-ver-select"); document.getElementById("crm-ver-value").focus(); }
    });
    document.getElementById("crm-proposals").addEventListener("click", function (event) {
      var apply = event.target.closest("[data-proposal-apply]");
      var reject = event.target.closest("[data-proposal-reject]");
      if (apply) applyProposal(apply.getAttribute("data-proposal-apply"));
      if (reject) rejectProposal(reject.getAttribute("data-proposal-reject"));
    });
  }

  function allowedProposalField(field) { return CONTACT_FIELDS.includes(field); }

  async function saveVerification() {
    var contactId = document.getElementById("crm-ver-contact").value;
    var field = document.getElementById("crm-ver-field").value;
    var status = document.getElementById("crm-ver-status").value;
    var contact = contactById(contactId);
    if (!contact) { notice("Choose a lead first.", true); return; }
    var source = document.getElementById("crm-ver-source-url").value.trim();
    if (!/^https?:\/\//i.test(source) || !safeHttpUrl(source)) { notice("A valid http(s) evidence URL is required for each finding.", true); return; }
    var notes = document.getElementById("crm-ver-notes").value.trim();
    var observed = document.getElementById("crm-ver-value").value.trim();
    var proposed = document.getElementById("crm-ver-proposed").value.trim();
    var record = {
      id: uid("verification"),
      contact_id: contact.id,
      field: field,
      status: status,
      observed_value: observed,
      source_url: source,
      source_type: document.getElementById("crm-ver-source-type").value,
      notes: notes,
      checked_at: new Date().toISOString()
    };
    var state = readFeatureState();
    state.verifications.unshift(record);
    if (proposed) {
      if (!allowedProposalField(field)) {
        state.verifications.shift();
        notice("This audit-only field cannot directly change a CRM contact field.", true); return;
      }
      state.proposals.unshift({
        id: uid("proposal"), contact_id: contact.id, field: field,
        previous_value: String(contact[field] || ""), proposed_value: proposed,
        source_url: source, source_type: record.source_type, verification_id: record.id,
        status: "pending", created_at: new Date().toISOString()
      });
    }
    writeFeatureState(state);
    document.getElementById("crm-ver-value").value = "";
    document.getElementById("crm-ver-source-url").value = "";
    document.getElementById("crm-ver-notes").value = "";
    document.getElementById("crm-ver-proposed").value = "";
    renderVerification();
    notice(proposed ? "Finding recorded; proposed change is waiting for your review." : "Finding recorded in verification history.");
  }

  function latestVerificationByField(records, contactId) {
    var result = {};
    records.filter(function (row) { return String(row.contact_id) === String(contactId); }).forEach(function (row) {
      if (!result[row.field] || String(row.checked_at) > String(result[row.field].checked_at)) result[row.field] = row;
    });
    return result;
  }

  function freshness(lead, state) {
    var latest = latestVerificationByField(state.verifications, lead.id);
    var required = Object.keys(FIELD_LABELS);
    var now = Date.now();
    var days = Number(state.preferences.freshnessDays || 90);
    var freshCount = 0;
    var staleCount = 0;
    var hasConflict = false;
    var latestDate = "";
    required.forEach(function (field) {
      var record = latest[field];
      if (!record) return;
      if (!latestDate || record.checked_at > latestDate) latestDate = record.checked_at;
      if (record.status === "Conflict") hasConflict = true;
      var age = Math.floor((now - Date.parse(record.checked_at)) / 86400000);
      if (!isNaN(age) && age >= 0 && age <= days) freshCount++;
      else staleCount++;
    });
    var label = "Not audited";
    if (hasConflict) label = "Conflict to review";
    else if (freshCount === required.length) label = "Current · " + days + "d";
    else if (freshCount > 0) label = "In progress · " + freshCount + "/" + required.length;
    else if (staleCount > 0) label = "Stale · refresh";
    return { latest: latestDate, fresh: freshCount, total: required.length, label: label };
  }

  function renderVerification() {
    var contactSelect = document.getElementById("crm-ver-contact");
    var fieldSelect = document.getElementById("crm-ver-field");
    var statusSelect = document.getElementById("crm-ver-status");
    if (!contactSelect || !fieldSelect || !statusSelect) return;
    var currentId = contactSelect.value;
    contactSelect.innerHTML = contactsCache.map(function (lead) { return '<option value="' + esc(lead.id) + '">' + esc(lead.name) + ' · ' + esc(lead.area || "") + "</option>"; }).join("");
    if (contactsCache.some(function (lead) { return String(lead.id) === currentId; })) contactSelect.value = currentId;
    fieldSelect.innerHTML = Object.keys(FIELD_LABELS).map(function (field) { return '<option value="' + field + '">' + esc(FIELD_LABELS[field]) + "</option>"; }).join("");
    statusSelect.innerHTML = VERIFICATION_STATUSES.map(function (status) { return '<option>' + esc(status) + "</option>"; }).join("");
    var state = readFeatureState();
    var expected = Object.keys(FIELD_LABELS).length;
    var counts = { Verified: 0, Corroborated: 0, Unverified: 0, Missing: 0, Conflict: 0 };
    state.verifications.forEach(function (record) { if (counts[record.status] != null) counts[record.status]++; });
    document.getElementById("crm-verification-summary").innerHTML = '<div class="crm-stat"><span>Leads</span><b>' + contactsCache.length + '</b></div><div class="crm-stat"><span>Required fields / lead</span><b>' + expected + '</b></div>' + VERIFICATION_STATUSES.map(function (status) { return '<div class="crm-stat"><span>' + esc(status) + '</span><b>' + counts[status] + "</b></div>"; }).join("");
    var rows = contactsCache.map(function (lead) {
      var fresh = freshness(lead, state);
      var cls = fresh.label.indexOf("Conflict") >= 0 ? "crm-overdue" : fresh.label.indexOf("Stale") >= 0 ? "crm-stale" : "";
      return '<tr><td><button type="button" class="crm-record-link" data-ver-open="' + esc(lead.id) + '">' + esc(lead.name) + '</button><div class="muted small">' + esc(lead.trade || "") + ' · ' + esc(lead.area || "") + '</div></td><td>' + esc(dateTime(fresh.latest)) + '</td><td>' + fresh.fresh + '/' + fresh.total + '</td><td class="' + cls + '">' + esc(fresh.label) + '</td><td><button type="button" class="btn xs ghost" data-ver-select="' + esc(lead.id) + '">Record</button></td></tr>';
    }).join("");
    document.getElementById("crm-verification-leads").innerHTML = rows || '<tr><td colspan="5" class="empty">Import leads to begin the audit.</td></tr>';
    var pending = state.proposals.filter(function (proposal) { return proposal.status === "pending"; });
    document.getElementById("crm-proposals").innerHTML = pending.length ? pending.map(function (proposal) {
      var lead = contactById(proposal.contact_id);
      var sourceUrl = safeHttpUrl(proposal.source_url);
      return '<div class="crm-record crm-proposal"><div><b>' + esc(lead ? lead.name : "Unknown lead") + ' · ' + esc(FIELD_LABELS[proposal.field] || proposal.field) + '</b><div class="muted small">Current: ' + esc(proposal.previous_value || "(blank)") + ' → Proposed: ' + esc(proposal.proposed_value) + '</div>' + (sourceUrl ? '<a class="small" href="' + esc(sourceUrl) + '" target="_blank" rel="noopener noreferrer">Evidence ↗</a>' : "") + '</div><div class="crm-button-row"><button type="button" class="btn xs primary" data-proposal-apply="' + esc(proposal.id) + '">Apply</button><button type="button" class="btn xs ghost" data-proposal-reject="' + esc(proposal.id) + '">Reject</button></div></div>';
    }).join("") : '<div class="empty">No proposed changes waiting for review.</div>';
    var history = state.verifications.slice().sort(function (a, b) { return String(b.checked_at).localeCompare(String(a.checked_at)); }).slice(0, 200);
    document.getElementById("crm-verification-history").innerHTML = history.length ? history.map(function (record) {
      var lead = contactById(record.contact_id);
      var sourceUrl = safeHttpUrl(record.source_url);
      return '<tr><td>' + esc(dateTime(record.checked_at)) + '</td><td>' + esc(lead ? lead.name : "Unknown lead") + '</td><td>' + esc(FIELD_LABELS[record.field] || record.field) + '</td><td><span class="crm-status crm-status-' + esc(record.status.toLowerCase()) + '">' + esc(record.status) + '</span></td><td>' + esc(record.observed_value || record.notes || "—") + '</td><td>' + (sourceUrl ? '<a href="' + esc(sourceUrl) + '" target="_blank" rel="noopener noreferrer">Source ↗</a>' : '<span class="crm-overdue">No valid evidence URL</span>') + '</td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty">No verification history yet.</td></tr>';
  }

  async function applyProposal(id) {
    var state = readFeatureState();
    var proposal = state.proposals.find(function (item) { return item.id === id && item.status === "pending"; });
    if (!proposal) return;
    if (!allowedProposalField(proposal.field)) { notice("This proposal is not an editable contact field.", true); return; }
    var lead = contactById(proposal.contact_id);
    if (!lead) { notice("The lead is no longer in the workspace.", true); return; }
    if (String(lead[proposal.field] || "") !== String(proposal.previous_value || "")) {
      notice("The lead changed since this proposal was staged. Recheck the current value before applying.", true); return;
    }
    if (!window.confirm("Apply “" + proposal.proposed_value + "” to “" + lead.name + "” → " + (FIELD_LABELS[proposal.field] || proposal.field) + "?")) return;
    try {
      await api("/api/contacts/" + encodeURIComponent(lead.id), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify((function () { var patch = {}; patch[proposal.field] = proposal.proposed_value; return patch; })())
      });
      state = readFeatureState();
      var current = state.proposals.find(function (item) { return item.id === id; });
      if (current) { current.status = "applied"; current.applied_at = new Date().toISOString(); }
      writeFeatureState(state);
      await loadContacts(); renderVerification(); notice("Proposed value applied; the source and review decision remain in history.");
    } catch (error) { noticeError(error, "Could not apply proposal"); }
  }

  function rejectProposal(id) {
    var state = readFeatureState();
    var proposal = state.proposals.find(function (item) { return item.id === id && item.status === "pending"; });
    if (!proposal) return;
    if (!window.confirm("Reject this proposed change? The finding remains in verification history.")) return;
    proposal.status = "rejected";
    proposal.rejected_at = new Date().toISOString();
    writeFeatureState(state); renderVerification();
  }

  function bindProspects() {
    var form = document.getElementById("crm-prospect-form");
    var list = document.getElementById("crm-prospect-list");
    if (!form || !list) return;
    var checkedInput = document.getElementById("crm-prospect-checked");
    if (checkedInput && !checkedInput.value) checkedInput.value = localDateValue();
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("crm-prospect-name").value.trim();
      var sourceUrl = document.getElementById("crm-prospect-source").value.trim();
      var sourceChecked = document.getElementById("crm-prospect-checked").value;
      if (!name || !/^https?:\/\//i.test(sourceUrl) || !sourceChecked) { notice("Add a business name, valid http(s) source link and source check date.", true); return; }
      var prospect = {
        id: uid("prospect"), name: name,
        trade: document.getElementById("crm-prospect-trade").value.trim(),
        area: document.getElementById("crm-prospect-area").value.trim(),
        phone: document.getElementById("crm-prospect-phone").value.trim(),
        phone2: document.getElementById("crm-prospect-phone2").value.trim(),
        email: document.getElementById("crm-prospect-email").value.trim(),
        address: document.getElementById("crm-prospect-address").value.trim(),
        website: document.getElementById("crm-prospect-website").value.trim(),
        source_url: sourceUrl, source_type: "Public source", source_checked_at: sourceChecked,
        notes: document.getElementById("crm-prospect-notes").value.trim(),
        confidence: "Unverified — review before use", status: "pending",
        created_at: new Date().toISOString()
      };
      var state = readFeatureState();
      var existing = duplicateMatch(prospect, contactsCache);
      var staged = state.prospects.some(function (item) {
        return item.status === "pending" && normName(item.name) === normName(prospect.name);
      });
      if (staged) { notice("That business is already in the pending prospect queue.", true); return; }
      if (existing) {
        prospect.match_contact_id = existing.lead.id;
        prospect.match_reason = existing.reason;
        prospect.confidence = "Possible existing lead — review match";
      }
      state.prospects.unshift(prospect);
      writeFeatureState(state);
      form.reset();
      document.getElementById("crm-prospect-area").value = "Wigan";
      document.getElementById("crm-prospect-checked").value = localDateValue();
      renderProspects();
      notice(existing ? "Prospect staged with a possible existing-lead match for review." : "Prospect staged; it has not been added to leads.");
    });
    list.addEventListener("click", function (event) {
      var add = event.target.closest("[data-prospect-add]");
      var reject = event.target.closest("[data-prospect-reject]");
      if (add) approveProspect(add.getAttribute("data-prospect-add"));
      if (reject) rejectProspect(add && add.getAttribute("data-prospect-add") || reject.getAttribute("data-prospect-reject"));
    });
  }

  function renderProspects() {
    var list = document.getElementById("crm-prospect-list");
    var summary = document.getElementById("crm-prospect-summary");
    if (!list || !summary) return;
    var state = readFeatureState();
    var pending = state.prospects.filter(function (prospect) { return prospect.status === "pending"; });
    var added = state.prospects.filter(function (prospect) { return prospect.status === "added"; }).length;
    var rejected = state.prospects.filter(function (prospect) { return prospect.status === "rejected"; }).length;
    summary.innerHTML = '<div class="crm-stat"><span>Pending review</span><b>' + pending.length + '</b></div><div class="crm-stat"><span>Added after approval</span><b>' + added + '</b></div><div class="crm-stat"><span>Rejected / parked</span><b>' + rejected + '</b></div>';
    list.innerHTML = state.prospects.length ? state.prospects.map(function (prospect) {
      var match = prospect.match_contact_id ? contactById(prospect.match_contact_id) : duplicateMatch(prospect, contactsCache);
      var source = safeHttpUrl(prospect.source_url);
      var matchText = prospect.match_reason || (match ? match.reason + ' → ' + match.lead.name + ' (#' + match.lead.id + ')' : "No likely match found by current name/phone/domain checks");
      var statusText = prospect.status === "pending" ? (prospect.confidence || "Pending review") : prospect.status === "added" ? "Added to leads after approval" : "Rejected / parked";
      return '<article class="crm-record crm-prospect-card"><div><b>' + esc(prospect.name) + '</b><div class="muted small">' + esc(prospect.trade || "Trade not recorded") + ' · ' + esc(prospect.area || "Area not recorded") + ' · ' + esc(statusText) + ' · ' + esc(prospect.source_checked_at ? "Source checked " + String(prospect.source_checked_at).slice(0, 10) : "Source check date missing") + '</div><div class="crm-prospect-fields">' + (prospect.phone ? 'Phone: ' + esc(prospect.phone) + ' · ' : "") + (prospect.phone2 ? 'Phone 2: ' + esc(prospect.phone2) + ' · ' : "") + (prospect.email ? 'Email: ' + esc(prospect.email) + ' · ' : "") + (prospect.website ? 'Website: ' + esc(prospect.website) + '<br>' : "") + (prospect.address ? 'Address: ' + esc(prospect.address) + '<br>' : "") + (prospect.notes ? esc(prospect.notes) + '<br>' : "") + '<span class="crm-duplicate">Match check: ' + esc(matchText) + '</span></div>' + (source ? '<a href="' + esc(source) + '" target="_blank" rel="noopener noreferrer">Evidence source ↗</a>' : '<span class="crm-overdue">Source URL missing</span>') + '</div><div class="crm-prospect-actions">' + (prospect.status === "pending" ? '<button type="button" class="btn xs primary" data-prospect-add="' + esc(prospect.id) + '">Approve &amp; add</button><button type="button" class="btn xs ghost" data-prospect-reject="' + esc(prospect.id) + '">Reject</button>' : '<span class="crm-status">' + esc(prospect.status) + '</span>') + '</div></article>';
    }).join("") : '<div class="empty">No prospects staged. Add a candidate above; it will not enter the lead list until you approve it.</div>';
  }

  async function approveProspect(id) {
    var state = readFeatureState();
    var prospect = state.prospects.find(function (item) { return item.id === id && item.status === "pending"; });
    if (!prospect) return;
    var match = duplicateMatch(prospect, contactsCache);
    if (match && !window.confirm("Possible match: “" + match.lead.name + "” (#" + match.lead.id + ") — " + match.reason + ". Add “" + prospect.name + "” as a separate lead anyway?")) return;
    if (!window.confirm("Add “" + prospect.name + "” to the CRM? Its public details will be saved as a new, Unscreened lead; TPS/CTPS has not been checked.")) return;
    var payload = {
      name: prospect.name, trade: prospect.trade || "", area: prospect.area || "Wigan",
      address: prospect.address || "", phone: prospect.phone || "", phone2: prospect.phone2 || "", email: prospect.email || "",
      website: prospect.website || "", source: prospect.source_url || "Public source — verify",
      needs: "New prospect — verify public details", status: "New", priority: "Warm",
      tps_status: "Unscreened"
    };
    try {
      var created = await api("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      state = readFeatureState();
      var current = state.prospects.find(function (item) { return item.id === id; });
      if (current) { current.status = "added"; current.added_contact_id = created.id; current.added_at = new Date().toISOString(); }
      writeFeatureState(state);
      await loadContacts();
      renderProspects(); renderPipeline(); renderLists(); renderCalendar(); renderVerification(); renderCampaigns();
      notice("Prospect approved and added as Unscreened. The lead was not called or screened.");
    } catch (error) { noticeError(error, "Could not add prospect"); }
  }

  function rejectProspect(id) {
    var state = readFeatureState();
    var prospect = state.prospects.find(function (item) { return item.id === id && item.status === "pending"; });
    if (!prospect || !window.confirm("Reject or park “" + prospect.name + "”? It will remain in the history but will not be added.")) return;
    prospect.status = "rejected";
    prospect.rejected_at = new Date().toISOString();
    writeFeatureState(state); renderProspects();
  }

  function localDateValue() {
    var date = new Date();
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function safeHttpUrl(value) {
    try {
      var parsed = new URL(String(value || ""), window.location.href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch (e) { return ""; }
  }

  function inferLeadGroup(lead) {
    var text = [lead.name, lead.trade, lead.needs].join(" ").toLowerCase();
    if (/salon|barber|beauty|hair|dentist|dental|physio|clinic|health|therapy|wellness|spa|fitness|gym|appointment/.test(text)) return "appointments";
    if (/shop|retail|e-?commerce|store|boutique|restaurant|cafe|coffee|pub|bar|food|bakery|florist/.test(text)) return "retail";
    if (/plumb|heating|gas|electric|roof|builder|joiner|plaster|decorat|drain|landscap|garden|clean|locksmith|pest|repair|construction|trade/.test(text)) return "trades";
    if (/solicitor|legal|account|consult|financial|insurance|mortgage|estate agent|architect|professional/.test(text)) return "professional";
    if (/logistic|transport|manufactur|warehouse|fleet|operations|garage|mot|engineering/.test(text)) return "operations";
    return "local";
  }

  function leadAudit(lead) {
    var rows = window.__CRM_DATA__ && Array.isArray(window.__CRM_DATA__.audits) ? window.__CRM_DATA__.audits : [];
    return rows.find(function (row) { return String(row.contact_id) === String(lead.id); }) || null;
  }

  function offerRecommendations(lead) {
    var group = inferLeadGroup(lead);
    var needs = String(lead.needs || "").toLowerCase();
    var rawWebsite = String(lead.website || "").trim();
    var website = rawWebsite && !/listed on|facebook|no website|not listed/i.test(rawWebsite) ? rawWebsite : "";
    var audit = leadAudit(lead);
    var reachable = audit && (audit.reachable === true || audit.reachable === 1 || audit.reachable === "1" || audit.reachable === "true");
    var score = audit && Number(audit.score);
    var issues = audit ? String(audit.issues || "").toLowerCase() : "";
    return OFFER_CATALOG.map(function (offer) {
      var points = 0;
      var reasons = [];
      if (offer.groups.indexOf("all") >= 0) points += 1;
      if (offer.groups.indexOf(group) >= 0) points += 4;
      if (offer.groups.indexOf("local") >= 0) points += 2;
      if (offer.id === "website") {
        if (!website || /no website|facebook|social only/.test(needs)) { points += 10; reasons.push("No website is recorded, or the lead notes a social-only presence."); }
        if (/website down|unreachable|down/.test(needs)) { points += 6; reasons.push("Lead notes mention a site problem; manually verify before claiming it is offline."); }
        if (audit && !reachable) { points += 3; reasons.push("Stored automated check could not confirm reachability; this may be blocking, not proof of downtime."); }
        if (audit && reachable && Number.isFinite(score) && score < 50) { points += 8; reasons.push("The stored technical score is below 50; review the findings with the owner."); }
        else if (audit && reachable && Number.isFinite(score) && score < 75) { points += 5; reasons.push("The stored technical score suggests an improvement conversation; it is not a ranking score."); }
      }
      if (offer.id === "seo") {
        if (group === "trades" || group === "local") points += 3;
        if (website) points += 2;
        if (audit && reachable && Number.isFinite(score) && score < 75) { points += 3; reasons.push("A stored technical audit may support a site-quality discussion; it does not prove search rankings."); }
        if (!website) points -= 2;
      }
      if (offer.id === "crm") { points += 3; reasons.push("Lead follow-up and pipeline visibility may be useful; qualify what tools they already use."); }
      if (offer.id === "booking" && group === "appointments") { points += 7; reasons.push("Appointment-led businesses may benefit from self-service scheduling and reminders."); }
      if (offer.id === "booking" && group === "trades") { points += 3; reasons.push("A booking or site-visit request flow may help; confirm how jobs are currently scheduled."); }
      if (offer.id === "ecommerce" && group === "retail") { points += 8; reasons.push("This appears to be a product-led business; ask whether online ordering is a goal."); }
      if (offer.id === "mobile-app" && ["appointments", "retail", "operations"].includes(group)) { points += 2; reasons.push("A customer or staff app may fit repeat-use workflows; validate demand before proposing it."); }
      if (offer.id === "business-automation" && ["trades", "professional", "operations"].includes(group)) { points += 3; reasons.push("Quote, job or admin workflows may contain repetitive steps worth mapping."); }
      if (offer.id === "automation-workflows" && ["trades", "appointments", "professional", "operations"].includes(group)) { points += 2; reasons.push("Connecting enquiry, calendar and follow-up tools may reduce hand-offs."); }
      if (offer.id === "ai-automation" && ["appointments", "professional", "operations"].includes(group)) { points += 2; reasons.push("Only consider AI for a defined, repetitive task after checking data and human-review needs."); }
      if (offer.id === "chatbot" && website) { points += 2; reasons.push("An inbound FAQ/enquiry assistant could support site visitors; do not use it for unsolicited outbound contact."); }
      if (offer.id === "review-reputation" && ["trades", "appointments", "local"].includes(group)) { points += 2; reasons.push("Local profile and review visibility may matter; first verify the current profile and use opt-in review requests."); }
      if (offer.id === "quote-followup" && ["trades", "professional"].includes(group)) { points += 3; reasons.push("Quote follow-up is a common manual workflow; ask permission and confirm contact preferences."); }
      if (offer.id === "hosting" || offer.id === "maintenance") {
        if (website) { points += 2; reasons.push("The lead has a website; ask who currently handles updates, backups and support."); }
        else points -= 2;
      }
      if (offer.id === "accessibility-performance" && audit && /mobile|performance|speed|accessib|contrast/.test(issues)) { points += 4; reasons.push("Stored audit issues mention performance or accessibility-related checks; verify manually."); }
      if (offer.id === "social-media" && group === "retail") { points += 2; reasons.push("Consistent social content may support local campaigns; qualify audience and capacity first."); }
      return Object.assign({}, offer, { score: points, reason: reasons[0] || offer.detail });
    }).sort(function (a, b) { return b.score - a.score || a.name.localeCompare(b.name); });
  }

  function offerCard(offer, selected, checkbox, reason, role) {
    var proposed = offer.category.indexOf("Suggested") === 0;
    return '<article class="crm-offer-card' + (selected ? " is-selected" : "") + '">' +
      '<header>' + (checkbox ? '<input type="checkbox" data-offer-check="' + esc(offer.id) + '" ' + (selected ? "checked" : "") + ' aria-label="Save ' + esc(offer.name) + ' for this lead">' : "") +
      '<div><strong>' + esc(offer.name) + '</strong><div class="crm-offer-meta"><span class="crm-offer-badge' + (proposed ? " proposed" : "") + '">' + esc(proposed ? "Idea to consider adding" : "Listed on SiteBuildUp") + '</span>' + (role ? '<span class="crm-offer-badge ' + esc(role.className) + '">' + esc(role.label) + '</span>' : "") + '</div></div></header>' +
      '<div class="crm-offer-price">' + esc(offer.price) + '</div><p>' + esc(offer.detail) + '</p>' +
      (reason ? '<div class="crm-offer-reason">Lead fit: ' + esc(reason) + '</div>' : "") +
      (offer.source ? '<a href="' + esc(safeHttpUrl(offer.source)) + '" target="_blank" rel="noopener noreferrer">View service information ↗</a>' : "") +
      '</article>';
  }

  function bindLeadOffers() {
    var container = document.getElementById("crm-offer-recommendations");
    if (!container) return;
    document.getElementById("crm-offer-catalog-toggle").addEventListener("click", function () {
      showAllOffers = !showAllOffers;
      this.textContent = showAllOffers ? "Show recommended only" : "Show all services";
      renderLeadOffers();
    });
    container.addEventListener("change", function (event) {
      var checkbox = event.target.closest("[data-offer-check]");
      if (checkbox) checkbox.closest(".crm-offer-card").classList.toggle("is-selected", checkbox.checked);
    });
    document.getElementById("crm-offers-save").addEventListener("click", function () {
      if (offerContactId == null) { notice("Open a lead before saving service ideas.", true); return; }
      var selected = Array.prototype.slice.call(container.querySelectorAll("[data-offer-check]:checked")).map(function (input) { return input.getAttribute("data-offer-check"); });
      var state = readFeatureState();
      state.leadOffers[String(offerContactId)] = selected;
      writeFeatureState(state);
      notice(selected.length ? "Saved " + selected.length + " service idea(s) to this lead." : "Saved an empty selection; no service ideas are attached.");
      renderLeadOffers();
    });
    document.getElementById("crm-offers-copy").addEventListener("click", function () {
      var lead = offerContactId == null ? null : contactById(offerContactId);
      if (!lead) { notice("Open a lead first.", true); return; }
      var selected = Array.prototype.slice.call(container.querySelectorAll("[data-offer-check]:checked")).map(function (input) { return input.getAttribute("data-offer-check"); });
      var picks = selected.length ? OFFER_CATALOG.filter(function (offer) { return selected.includes(offer.id); }) : offerRecommendations(lead).slice(0, 3);
      var text = "SiteBuildUp service ideas for " + lead.name + ":\n" + picks.map(function (offer) { return "- " + offer.name + " — " + offer.price; }).join("\n") + "\n\nFor discussion only; qualify the need and confirm current package/pricing before quoting.";
      copyToClipboard(text).then(function () { notice("Offer summary copied. Nothing was sent."); }).catch(function () { notice("Could not copy the offer summary.", true); });
    });
    if (!leadOfferFetchWrapped && window.fetch) {
      leadOfferFetchWrapped = true;
      var previousFetch = window.fetch;
      window.fetch = function (input, options) {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        var method = String(options && options.method || "GET").toUpperCase();
        var match = method === "GET" && url.match(/^\/api\/contacts\/(\d+)(?:\?|$)/);
        var result = previousFetch.apply(this, arguments);
        if (match) {
          offerContactId = match[1];
          return result.then(function (response) { setTimeout(renderLeadOffers, 0); return response; });
        }
        return result;
      };
    }
  }

  function renderLeadOffers() {
    var panel = document.getElementById("crm-lead-offers");
    var container = document.getElementById("crm-offer-recommendations");
    if (!panel || !container) return;
    var lead = offerContactId == null ? null : contactById(offerContactId);
    panel.classList.toggle("hidden", !lead);
    if (!lead) { container.innerHTML = ""; return; }
    var state = readFeatureState();
    var selected = (state.leadOffers[String(lead.id)] || []).map(String);
    var recs = offerRecommendations(lead);
    var selectedOffers = OFFER_CATALOG.filter(function (offer) { return selected.includes(offer.id); });
    var visible = showAllOffers ? recs : recs.slice(0, 3);
    selectedOffers.forEach(function (offer) { if (!visible.some(function (item) { return item.id === offer.id; })) visible.push(offer); });
    container.innerHTML = visible.map(function (offer) {
      var rank = recs.findIndex(function (item) { return item.id === offer.id; });
      var ranked = rank >= 0 ? recs[rank] : offer;
      var role = rank === 0 ? { label: "Primary suggestion", className: "primary-fit" }
        : rank > 0 && rank < 3 ? { label: "Potential add-on", className: "addon-fit" } : null;
      return offerCard(offer, selected.includes(offer.id), true, ranked.reason, role);
    }).join("");
  }

  function clientFact(label, value) {
    return '<div class="client-fact"><dt>' + esc(label) + '</dt><dd>' + value + "</dd></div>";
  }

  function clientLink(value, label) {
    var url = safeHttpUrl(value);
    return url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label || value) + ' ↗</a>' : esc(value || "Not recorded");
  }

  function auditReachable(audit) {
    return Boolean(audit && (audit.reachable === true || audit.reachable === 1 || audit.reachable === "1" || audit.reachable === "true"));
  }

  function auditReachabilityText(audit) {
    if (auditReachable(audit)) return "Responded in the stored scan";
    var error = String(audit && audit.error || "");
    if (/403|429|rate.?limit|blocked|timeout|timed out|remote.?disconnected|503|530/i.test(error)) {
      return "Access not confirmed — may be blocked or rate-limited";
    }
    return "Marked unreachable in the stored scan; not proof the site is offline";
  }

  function clientAuditIssues(value) {
    if (Array.isArray(value)) return value.map(String);
    var text = String(value || "").trim();
    if (!text) return [];
    try {
      var parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch (error) {}
    return [text];
  }

  function renderClientAudit(lead) {
    var audit = leadAudit(lead);
    var data = window.__CRM_DATA__ || {};
    var rows = Array.isArray(data.audits) ? data.audits : [];
    var total = Array.isArray(data.contacts) ? data.contacts.length : contactsCache.length;
    var auditedIds = new Set(rows.map(function (row) { return String(row.contact_id); }));
    var auditedCount = auditedIds.size;
    var coverage = document.getElementById("client-audit-coverage");
    coverage.textContent = "Stored technical audit rows: " + auditedCount + " of " + total + " leads. " +
      (audit ? "This client has a stored audit row." : "No technical audit row is recorded for this client.");

    var status = document.getElementById("client-audit-status");
    var facts = document.getElementById("client-audit-facts");
    var issueBox = document.getElementById("client-audit-issues");
    var caveat = document.getElementById("client-audit-caveat");
    if (!audit) {
      status.className = "client-audit-status missing";
      status.textContent = "No stored audit";
      facts.innerHTML = '<div class="empty">No technical audit details are recorded for this client. The CRM will not infer or fill missing results.</div>';
      issueBox.innerHTML = '<div class="empty">No stored issue details.</div>';
      caveat.textContent = "This client is not counted as audited. A new website review needs a real check date and evidence; no audit has been run by opening this page.";
      return;
    }

    var reachable = auditReachable(audit);
    status.className = "client-audit-status " + (reachable ? "ready" : "caution");
    status.textContent = reachable ? "Stored scan responded" : "Stored scan inconclusive";
    var checkedAt = audit.checked_at || audit.checked_on || audit.audit_date || audit.last_checked || "";
    var score = audit.score != null && String(audit.score).trim() !== "" && Number.isFinite(Number(audit.score))
      ? String(audit.score) + "/100 — legacy score; method not included in export" : "Not recorded";
    facts.innerHTML = [
      clientFact("Reachability", esc(auditReachabilityText(audit))),
      clientFact("Website checked", clientLink(audit.url, audit.url || "Not recorded")),
      clientFact("Separate audit evidence URL", clientLink(audit.source_url, audit.source_url || "Not recorded")),
      clientFact("Check date", esc(checkedAt ? dateTime(checkedAt) : "Not recorded in legacy export")),
      clientFact("Stored technical score", esc(score)),
      clientFact("Detected platform / technology", esc(audit.tech || "Not recorded")),
      clientFact("Word count", esc(audit.word_count == null ? "Not recorded" : String(audit.word_count))),
      clientFact("Visible copyright year", esc(audit.copyright_year || "Not recorded")),
      clientFact("Last archive record", esc(audit.last_archive || "Not recorded")),
      clientFact("Trading signal", esc(audit.trading_signal || "Not recorded")),
      clientFact("Stored scan error / limitation", esc(audit.error || "No error text stored"))
    ].join("");

    var issues = clientAuditIssues(audit.issues);
    issueBox.innerHTML = issues.length
      ? issues.map(function (issue) { return '<div class="client-audit-issue">' + esc(issue) + "</div>"; }).join("")
      : '<div class="empty">No issue text was stored. That is not the same as a verified clean audit.</div>';
    caveat.textContent = (!checkedAt || !audit.source_url)
      ? "This is a legacy technical record. Its check date and/or separate evidence URL is missing; recheck before making claims to the client. A failed fetch can mean blocking or rate limiting, not a confirmed outage."
      : "A stored technical score is not a Google ranking. Confirm the site and findings again before quoting or making performance claims.";
  }

  function renderClientOffers(lead) {
    var container = document.getElementById("client-page-offers");
    if (!container) return;
    var state = readFeatureState();
    var selected = (state.leadOffers[String(lead.id)] || []).map(String);
    var recs = offerRecommendations(lead);
    var visible = recs.slice(0, 3);
    OFFER_CATALOG.forEach(function (offer) {
      if (selected.includes(offer.id) && !visible.some(function (item) { return item.id === offer.id; })) visible.push(offer);
    });
    container.innerHTML = visible.map(function (offer) {
      var rank = recs.findIndex(function (item) { return item.id === offer.id; });
      var ranked = rank >= 0 ? recs[rank] : offer;
      var role = selected.includes(offer.id)
        ? { label: "Saved for this client", className: "addon-fit" }
        : rank === 0 ? { label: "Primary suggestion", className: "primary-fit" }
          : rank > 0 && rank < 3 ? { label: "Potential add-on", className: "addon-fit" } : null;
      return offerCard(offer, selected.includes(offer.id), true, ranked.reason, role);
    }).join("");
  }

  function renderClientEvidence(lead) {
    var state = readFeatureState();
    var verifications = Array.isArray(state.verifications) ? state.verifications : [];
    var data = window.__CRM_DATA__ || {};
    var contacts = Array.isArray(data.contacts) ? data.contacts : contactsCache;
    var contactIds = new Set(contacts.map(function (contact) { return String(contact.id); }));
    var coveredIds = new Set(verifications.map(function (record) { return String(record.contact_id); })
      .filter(function (id) { return id !== "undefined" && id !== "null" && contactIds.has(id); }));
    var coverage = document.getElementById("client-verification-coverage");
    if (coverage) coverage.textContent = "Contacts with at least one source-backed finding: " + coveredIds.size + " of " + contacts.length +
      ". This counts documented findings, not completed reviews; missing records or fields are not verified. " +
      (verifications.some(function (record) { return String(record.contact_id) === String(lead.id); })
        ? "This client has documented findings."
        : "This client has no source-backed findings recorded.");
    var findings = verifications.filter(function (record) { return String(record.contact_id) === String(lead.id); })
      .sort(function (a, b) { return String(b.checked_at || "").localeCompare(String(a.checked_at || "")); });
    var findingRoot = document.getElementById("client-page-verifications");
    findingRoot.innerHTML = findings.length ? findings.map(function (record) {
      var source = safeHttpUrl(record.source_url);
      var statusClass = String(record.status || "unverified").toLowerCase().replace(/[^a-z0-9-]/g, "");
      return '<article class="client-evidence-card"><div><b>' + esc(FIELD_LABELS[record.field] || record.field || "Business detail") + '</b> <span class="crm-status crm-status-' + esc(statusClass) + '">' + esc(record.status || "Unverified") + '</span></div>' +
        '<div>' + esc(record.observed_value || "No observed value recorded") + '</div>' +
        '<div class="muted">Checked: ' + esc(dateTime(record.checked_at)) + ' · Source type: ' + esc(record.source_type || "Not recorded") + '</div>' +
        (source ? '<div><a href="' + esc(source) + '" target="_blank" rel="noopener noreferrer">Evidence source ↗</a></div>' : '<div class="muted">No valid evidence URL recorded.</div>') +
        (record.notes ? '<div class="muted">Limitations: ' + esc(record.notes) + '</div>' : "") + '</article>';
    }).join("") : '<div class="empty">No source-backed business findings are recorded for this client yet.</div>';

    var proposals = state.proposals.filter(function (proposal) { return String(proposal.contact_id) === String(lead.id); })
      .sort(function (a, b) { return String(b.created_at || "").localeCompare(String(a.created_at || "")); });
    var proposalRoot = document.getElementById("client-page-proposals");
    proposalRoot.innerHTML = proposals.length ? proposals.map(function (proposal) {
      var source = safeHttpUrl(proposal.source_url);
      var stateLabel = String(proposal.status || "pending");
      return '<article class="client-evidence-card"><div><b>' + esc(FIELD_LABELS[proposal.field] || proposal.field || "Field") + '</b> <span class="crm-status">' + esc(stateLabel) + '</span></div>' +
        '<div>Current: ' + esc(proposal.previous_value || "(blank)") + ' → Proposed: ' + esc(proposal.proposed_value || "(blank)") + '</div>' +
        '<div class="muted">Staged: ' + esc(dateTime(proposal.created_at)) + (proposal.applied_at ? ' · Applied: ' + esc(dateTime(proposal.applied_at)) : "") + '</div>' +
        (source ? '<div><a href="' + esc(source) + '" target="_blank" rel="noopener noreferrer">Evidence source ↗</a></div>' : '<div class="muted">No valid evidence URL recorded.</div>') + '</article>';
    }).join("") : '<div class="empty">No proposed CRM changes are recorded for this client.</div>';
  }

  function clientServiceFit(recommendations, id, saved) {
    if (saved && saved.indexOf(id) >= 0) return "Saved for client";
    var rank = recommendations.findIndex(function (offer) { return offer.id === id; });
    if (rank === 0) return "Primary prompt";
    if (rank > 0 && rank < 3) return "Potential add-on";
    return "Catalogue option";
  }

  function renderClientQuickbar(lead) {
    var root = document.getElementById("client-service-quickbar");
    if (!root) return;
    var audit = leadAudit(lead);
    var recs = offerRecommendations(lead);
    var featureState = readFeatureState();
    var saved = featureState.leadOffers[String(lead.id)] || [];
    var clientFindings = (Array.isArray(featureState.verifications) ? featureState.verifications : []).filter(function (record) {
      return String(record.contact_id) === String(lead.id);
    });
    var sourceBackedFindings = clientFindings.filter(function (record) { return Boolean(safeHttpUrl(record.source_url)); });
    var evidenceStatus = !clientFindings.length ? "No findings recorded" : sourceBackedFindings.length
      ? sourceBackedFindings.length + (sourceBackedFindings.length === 1 ? " sourced finding" : " sourced findings")
      : clientFindings.length + (clientFindings.length === 1 ? " finding without source" : " findings without sources");
    var auditCheckedAt = audit && (audit.checked_at || audit.checked_on || audit.audit_date || audit.last_checked);
    var auditStatus = !audit ? "No stored scan" : "Stored · " + (auditReachable(audit) ? "responded" : "inconclusive") + " · " + (auditCheckedAt ? dateTime(auditCheckedAt) : "date missing");
    var auditDetail = audit
      ? auditReachabilityText(audit) + ". Check date: " + (auditCheckedAt ? dateTime(auditCheckedAt) : "not recorded") + (audit.source_url ? "" : ". Separate evidence URL is not recorded.")
      : "No technical audit row is recorded for this client.";
    var evidenceDetail = "Open the source-backed checks section to inspect evidence, dates and limitations. Findings do not equal a completed client review.";
    var auditTraceable = audit && auditCheckedAt && safeHttpUrl(audit.source_url);
    var items = [
      { id: "evidence", label: "Business checks", status: evidenceStatus, href: "#client-evidence-section", detail: evidenceDetail, kind: sourceBackedFindings.length ? "caution" : "missing" },
      { id: "audit", label: "Website audit", status: auditStatus, href: "#client-audit-section", detail: auditDetail, kind: audit ? (auditReachable(audit) && auditTraceable ? "confirmed" : "caution") : "missing" },
      { id: "seo", label: "SEO & marketing", status: clientServiceFit(recs, "seo", saved), href: "#client-service-section", detail: (recs.find(function (offer) { return offer.id === "seo"; }) || {}).reason || "Qualify search and marketing goals first.", kind: "service" },
      { id: "website", label: "Website design / rebuild", status: clientServiceFit(recs, "website", saved), href: "#client-service-section", detail: (recs.find(function (offer) { return offer.id === "website"; }) || {}).reason || "Qualify website goals first.", kind: "service" },
      { id: "crm", label: "CRM setup", status: clientServiceFit(recs, "crm", saved), href: "#client-service-section", detail: (recs.find(function (offer) { return offer.id === "crm"; }) || {}).reason || "Ask what customer-management tools are already used.", kind: "service" },
      { id: "more", label: "Other services", status: OFFER_CATALOG.length + " catalogue options", href: "#client-service-section", detail: "Browse the catalogue; some items are proposed ideas and require qualification.", kind: "more" }
    ];
    root.innerHTML = '<div class="client-service-quickbar-head"><b>Client quick view</b><span>Audit status, business checks and service-fit prompts</span></div>' +
      '<div class="client-service-quick-links">' + items.map(function (item) {
        return '<a class="client-service-quick-link client-service-quick-' + esc(item.kind) + '" data-service-id="' + esc(item.id) + '" href="' + esc(item.href) + '" title="' + esc(item.detail) + '" aria-label="' + esc(item.label + ": " + item.status + ". " + item.detail) + '"><span>' + esc(item.label) + '</span><b>' + esc(item.status) + '</b></a>';
      }).join("") + '</div><p class="client-service-quickbar-note">These are prompts from recorded CRM fields, not confirmed needs, a diagnosis or a quote. Verify findings and qualify existing tools, scope and pricing.</p>';
  }

  function renderClientProfile(lead) {
    clientPageLead = lead;
    clientPageLeadId = String(lead.id);
    document.getElementById("client-page-name").textContent = lead.name || "Client";
    document.getElementById("client-page-meta").textContent = [lead.trade, lead.area, lead.website].filter(Boolean).join(" · ") || "No trade, area or website recorded";
    document.getElementById("client-page-badges").innerHTML = [
      '<span class="chip">' + esc(lead.status || "New") + '</span>',
      '<span class="chip">' + esc(lead.priority || "Warm") + ' priority</span>',
      '<span class="chip">' + esc(lead.tps_status || "Unscreened") + ' · manual screen</span>'
    ].join("");
    renderClientAudit(lead);
    renderClientQuickbar(lead);
    renderClientOffers(lead);
    renderClientEvidence(lead);
  }

  function openClientPage(id) {
    return api("/api/contacts/" + encodeURIComponent(String(id))).then(function (result) {
      if (!result || !result.contact) throw new Error("The client record was not found.");
      if (!contactById(result.contact.id)) contactsCache.push(result.contact);
      renderClientProfile(result.contact);
      var backdrop = document.getElementById("modal-backdrop");
      var detail = document.getElementById("modal-detail");
      if (backdrop) backdrop.classList.add("hidden");
      if (detail) detail.classList.add("hidden");
      document.querySelectorAll(".view").forEach(function (view) { view.classList.toggle("active", view.id === "view-client-profile"); });
      document.querySelectorAll(".tabs .tab").forEach(function (tab) { tab.classList.toggle("active", tab.getAttribute("data-view") === "leads"); });
      return result.contact;
    }).catch(function (error) {
      noticeError(error, "Could not open client page");
      return null;
    });
  }

  function bindClientPage() {
    var open = document.getElementById("crm-open-client-page");
    if (open) open.addEventListener("click", function () {
      if (offerContactId == null) { notice("Open a lead before opening its client page.", true); return; }
      openClientPage(offerContactId);
    });
    var back = document.getElementById("client-page-back");
    if (back) back.addEventListener("click", function () {
      var tab = document.querySelector('.tab[data-view="leads"]');
      if (tab) tab.click();
    });
    var openLeadButton = document.getElementById("client-page-open-lead");
    if (openLeadButton) openLeadButton.addEventListener("click", function () {
      if (clientPageLeadId != null) openLead(clientPageLeadId);
    });

    var offers = document.getElementById("client-page-offers");
    if (offers) offers.addEventListener("change", function (event) {
      var checkbox = event.target.closest("[data-offer-check]");
      if (checkbox) checkbox.closest(".crm-offer-card").classList.toggle("is-selected", checkbox.checked);
    });
    var save = document.getElementById("client-page-save-offers");
    if (save) save.addEventListener("click", function () {
      if (clientPageLeadId == null) return;
      var selected = Array.prototype.slice.call(document.querySelectorAll("#client-page-offers [data-offer-check]:checked"))
        .map(function (input) { return input.getAttribute("data-offer-check"); });
      var state = readFeatureState();
      state.leadOffers[String(clientPageLeadId)] = selected;
      writeFeatureState(state);
      if (clientPageLead) renderClientOffers(clientPageLead);
      notice(selected.length ? "Saved " + selected.length + " service idea(s) to this client." : "Saved an empty selection; no service ideas are attached.");
    });
    var copy = document.getElementById("client-page-copy-offers");
    if (copy) copy.addEventListener("click", function () {
      if (!clientPageLead) { notice("Open a client page first.", true); return; }
      var selected = Array.prototype.slice.call(document.querySelectorAll("#client-page-offers [data-offer-check]:checked"))
        .map(function (input) { return input.getAttribute("data-offer-check"); });
      var picks = selected.length ? OFFER_CATALOG.filter(function (offer) { return selected.includes(offer.id); }) : offerRecommendations(clientPageLead).slice(0, 3);
      var text = "Service possibilities for " + clientPageLead.name + ":\n" + picks.map(function (offer) { return "- " + offer.name + " — " + offer.price; }).join("\n") + "\n\nIdeas to qualify, not confirmed needs. Confirm current scope and pricing before quoting.";
      copyToClipboard(text).then(function () { notice("Offer summary copied. Nothing was sent."); }).catch(function () { notice("Could not copy the offer summary.", true); });
    });
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var input = document.createElement("textarea"); input.value = text; input.style.position = "fixed"; input.style.opacity = "0";
      document.body.appendChild(input); input.select();
      try { if (!document.execCommand("copy")) throw new Error("Copy failed"); resolve(); } catch (error) { reject(error); }
      input.remove();
    });
  }

  function bindServiceCatalogue() {}

  function renderServiceCatalogue() {
    var root = document.getElementById("crm-service-catalog");
    if (!root) return;
    root.innerHTML = OFFER_CATALOG.map(function (offer) {
      return offerCard(offer, false, false, "");
    }).join("");
  }

  function bindCampaigns() {
    document.getElementById("crm-campaign-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var name = document.getElementById("crm-campaign-name").value.trim();
      if (!name) return;
      var state = readFeatureState();
      var campaign = {
        id: uid("campaign"), name: name,
        channel: document.getElementById("crm-campaign-channel").value,
        start_date: document.getElementById("crm-campaign-start").value,
        end_date: document.getElementById("crm-campaign-end").value,
        notes: document.getElementById("crm-campaign-notes").value.trim(),
        members: [], created_at: new Date().toISOString()
      };
      state.campaigns.unshift(campaign); state.preferences.selectedCampaign = campaign.id; writeFeatureState(state);
      this.reset(); renderCampaigns(); notice("Campaign created. No messages or calls were sent.");
    });
    document.getElementById("crm-campaign-select").addEventListener("change", function () {
      var state = readFeatureState(); state.preferences.selectedCampaign = this.value; writeFeatureState(state); renderCampaigns();
    });
    document.getElementById("crm-campaign-add").addEventListener("click", function () {
      var state = readFeatureState();
      var campaign = state.campaigns.find(function (item) { return item.id === document.getElementById("crm-campaign-select").value; });
      var contactId = document.getElementById("crm-campaign-contact").value;
      if (!campaign || !contactId) { notice("Choose a campaign and a lead first.", true); return; }
      if ((campaign.members || []).some(function (member) { return String(member.contact_id) === String(contactId); })) { notice("That lead is already in this campaign.", true); return; }
      campaign.members = campaign.members || [];
      campaign.members.push({ contact_id: contactId, outcome: "Planned", notes: "", added_at: new Date().toISOString() });
      writeFeatureState(state); renderCampaigns();
    });
    document.getElementById("crm-campaign-members").addEventListener("change", function (event) {
      var select = event.target.closest("select[data-campaign-outcome]");
      if (!select) return;
      var state = readFeatureState(); var campaign = state.campaigns.find(function (item) { return item.id === document.getElementById("crm-campaign-select").value; });
      if (!campaign) return;
      var member = (campaign.members || []).find(function (item) { return String(item.contact_id) === select.getAttribute("data-campaign-outcome"); });
      if (member) { member.outcome = select.value; member.updated_at = new Date().toISOString(); writeFeatureState(state); renderCampaigns(); }
    });
    document.getElementById("crm-campaign-members").addEventListener("click", function (event) {
      var open = event.target.closest("[data-campaign-open]");
      var remove = event.target.closest("[data-campaign-remove]");
      if (open) openLead(open.getAttribute("data-campaign-open"));
      if (remove) {
        var state = readFeatureState(); var campaign = state.campaigns.find(function (item) { return item.id === document.getElementById("crm-campaign-select").value; });
        if (campaign && window.confirm("Remove this lead from the campaign? The lead record will remain unchanged.")) {
          campaign.members = (campaign.members || []).filter(function (member) { return String(member.contact_id) !== remove.getAttribute("data-campaign-remove"); });
          writeFeatureState(state); renderCampaigns();
        }
      }
    });
  }

  function renderCampaigns() {
    var select = document.getElementById("crm-campaign-select");
    var contactSelect = document.getElementById("crm-campaign-contact");
    if (!select || !contactSelect) return;
    var state = readFeatureState();
    var selected = state.preferences.selectedCampaign || select.value;
    select.innerHTML = state.campaigns.map(function (campaign) { return '<option value="' + esc(campaign.id) + '" ' + (campaign.id === selected ? "selected" : "") + '>' + esc(campaign.name) + "</option>"; }).join("");
    if (!state.campaigns.length) select.innerHTML = '<option value="">Create a campaign first</option>';
    contactSelect.innerHTML = contactsCache.map(function (lead) { return '<option value="' + esc(lead.id) + '">' + esc(lead.name) + ' · ' + esc(lead.area || "") + "</option>"; }).join("");
    var campaign = state.campaigns.find(function (item) { return item.id === select.value; });
    var members = campaign ? (campaign.members || []) : [];
    var responded = members.filter(function (member) { return member.outcome === "Responded" || member.outcome === "Converted"; }).length;
    var converted = members.filter(function (member) { return member.outcome === "Converted"; }).length;
    document.getElementById("crm-campaign-summary").textContent = campaign ? campaign.channel + " · " + members.length + " lead(s) · " + responded + " response(s) · " + converted + " conversion(s)" : "No campaign selected.";
    document.getElementById("crm-campaign-members").innerHTML = campaign && members.length ? members.map(function (member) {
      var lead = contactById(member.contact_id);
      return '<div class="crm-record"><div><button type="button" class="crm-record-link" data-campaign-open="' + esc(member.contact_id) + '">' + esc(lead ? lead.name : "Lead removed") + '</button><div class="muted small">' + esc(lead ? (lead.trade || "") + " · " + (lead.area || "") : "") + '</div></div><select class="crm-select crm-outcome-select" data-campaign-outcome="' + esc(member.contact_id) + '">' + ["Planned", "Attempted", "Responded", "Converted", "Excluded"].map(function (outcome) { return '<option ' + (member.outcome === outcome ? "selected" : "") + '>' + outcome + "</option>"; }).join("") + '</select><button type="button" class="btn xs ghost" data-campaign-remove="' + esc(member.contact_id) + '">Remove</button></div>';
    }).join("") : '<div class="empty">' + (campaign ? "No leads in this campaign." : "Create a campaign to start tracking.") + "</div>";
  }

  function bindImport() {
    document.getElementById("crm-csv-file").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      csvFileName = file.name || "leads.csv";
      var reader = new FileReader();
      reader.onload = function () {
        try { previewCsv(String(reader.result || "")); }
        catch (error) { noticeError(error, "CSV could not be read"); }
      };
      reader.onerror = function () { notice("Could not read that CSV file.", true); };
      reader.readAsText(file);
    });
    document.getElementById("crm-csv-preview").addEventListener("change", function (event) {
      var select = event.target.closest("select[data-csv-action]");
      if (select && csvRows[Number(select.getAttribute("data-csv-action"))]) csvRows[Number(select.getAttribute("data-csv-action"))].action = select.value;
      updateImportMeta();
    });
    document.getElementById("crm-csv-apply").addEventListener("click", applyCsvImport);
    document.getElementById("crm-csv-clear").addEventListener("click", clearCsvPreview);
    document.getElementById("crm-migration-file").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      var status = document.getElementById("crm-migration-status");
      status.textContent = "Reading migration package…";
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var pkg = JSON.parse(reader.result);
          if (!window.CRMCloudBoot || typeof window.CRMCloudBoot.importPackage !== "function") throw new Error("Cloud import is not ready.");
          window.CRMCloudBoot.importPackage(pkg).catch(function (error) { status.textContent = error.message; });
          status.textContent = "Validated. Uploading the package to your private workspace…";
        } catch (error) { status.textContent = error.message || "Invalid JSON package."; }
      };
      reader.onerror = function () { status.textContent = "Could not read that file."; };
      reader.readAsText(file);
      event.target.value = "";
    });
  }

  function previewCsv(text) {
    var parsed = readCsv(text);
    csvRows = [];
    if (!parsed.length) throw new Error("The file has no data rows or could not be parsed as CSV.");
    var seen = [];
    var leads = contactsCache.slice();
    parsed.forEach(function (row, index) {
      var lead = csvLead(row);
      if (!lead) {
        csvRows.push({ source: row, lead: null, match: null, action: "skip", index: index });
        return;
      }
      var match = duplicateMatch(lead, leads.concat(seen));
      var action = match ? "skip" : "add";
      csvRows.push({ source: row, lead: lead, match: match, action: action, index: index });
      seen.push(lead);
    });
    renderCsvPreview();
    updateImportMeta();
  }

  function renderCsvPreview() {
    var body = document.getElementById("crm-csv-preview");
    var display = csvRows.slice(0, 200);
    body.innerHTML = display.map(function (row, index) {
      var lead = row.lead;
      var matchText = !lead ? "Missing business name" : row.match ? row.match.certainty + " · " + row.match.reason + " → " + row.match.lead.name + " (#" + row.match.lead.id + ")" : "No match found";
      var matchClass = !lead || row.match ? "crm-duplicate" : "crm-new";
      return '<tr><td>' + esc(lead ? lead.name : "—") + '</td><td>' + esc(lead ? lead.phone : "") + '</td><td>' + esc(lead ? lead.area : "") + '</td><td class="' + matchClass + '">' + esc(matchText) + '</td><td><select data-csv-action="' + index + '"><option value="add" ' + (row.action === "add" ? "selected" : "") + '>Add as new</option><option value="skip" ' + (row.action === "skip" ? "selected" : "") + '>Skip row</option></select></td></tr>';
    }).join("") || '<tr><td colspan="5" class="empty">No rows to preview.</td></tr>';
    if (csvRows.length > 200) body.insertAdjacentHTML("beforeend", '<tr><td colspan="5" class="muted small">Showing first 200 of ' + csvRows.length + ' rows; all reviewed actions are retained.</td></tr>');
    document.getElementById("crm-csv-apply").disabled = !csvRows.some(function (row) { return row.lead && row.action === "add"; });
  }

  function updateImportMeta() {
    var meta = document.getElementById("crm-csv-meta");
    var button = document.getElementById("crm-csv-apply");
    if (!meta || !button) return;
    var add = csvRows.filter(function (row) { return row.lead && row.action === "add"; }).length;
    var skip = csvRows.length - add;
    meta.textContent = csvRows.length ? csvFileName + " · " + csvRows.length + " row(s) · " + add + " selected to add · " + skip + " skipped/reviewed" : "";
    button.disabled = add === 0;
  }

  async function applyCsvImport() {
    var rows = csvRows.filter(function (row) { return row.lead && row.action === "add"; });
    if (!rows.length) { notice("No rows are selected for import.", true); return; }
    if (!window.confirm("Add " + rows.length + " new lead(s)? Any likely duplicates you marked ‘Add as new’ will also be added. No existing records will be overwritten.")) return;
    var button = document.getElementById("crm-csv-apply");
    button.disabled = true;
    var imported = 0;
    var errors = [];
    for (var i = 0; i < rows.length; i++) {
      try {
        await api("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rows[i].lead) });
        imported++;
      } catch (error) { errors.push(rows[i].lead.name + ": " + error.message); }
    }
    var state = readFeatureState();
    state.importRuns.unshift({ id: uid("import"), file_name: csvFileName, imported: imported, rows: csvRows.length, errors: errors.length, imported_at: new Date().toISOString() });
    writeFeatureState(state);
    await loadContacts(); renderPipeline(); renderLists(); renderCalendar(); renderVerification(); renderCampaigns();
    notice("Imported " + imported + " lead(s); existing records were not overwritten." + (errors.length ? " " + errors.length + " row(s) failed." : ""), errors.length > 0);
    if (errors.length) document.getElementById("crm-csv-meta").textContent += " · Errors: " + errors.slice(0, 3).join("; ");
    clearCsvPreview();
  }

  function clearCsvPreview() {
    csvRows = [];
    document.getElementById("crm-csv-file").value = "";
    document.getElementById("crm-csv-preview").innerHTML = '<tr><td colspan="5" class="empty">Choose a CSV to preview.</td></tr>';
    document.getElementById("crm-csv-apply").disabled = true;
    document.getElementById("crm-csv-meta").textContent = "";
  }

  function bindEventsAfterReady() {
    // Workspace controls are only initialized after the authenticated CRM app loads.
    if (window.location.hash === "#workspace") openWorkspace("pipeline");
    var enabled = readFeatureState().preferences.remindersEnabled;
    if (enabled && "Notification" in window && Notification.permission === "granted") {
      if (!notificationTimer) notificationTimer = setInterval(checkDueReminder, 60000);
      checkDueReminder();
    }
  }

  function init() {
    setupWorkspace();
    bindEventsAfterReady();
    refreshWorkspace().catch(function (error) { noticeError(error, "Could not load CRM tools"); });
  }

  window.CRMFeatures = {
    init: init,
    openClientPage: openClientPage,
    parseCsv: readCsv,
    normaliseName: normName,
    duplicateMatch: duplicateMatch
  };
})();
