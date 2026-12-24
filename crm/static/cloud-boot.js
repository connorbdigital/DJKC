/*
 * Private CRM bootstrap and Supabase REST sync.
 * This intentionally uses only the public anon/publishable key in the browser.
 * Row-level security in crm/supabase/schema.sql is the security boundary.
 */
(function () {
  "use strict";

  var config = window.CRM_SUPABASE_CONFIG || {};
  var projectUrl = String(config.url || "").trim().replace(/\/+$/, "");
  var anonKey = String(config.anonKey || "").trim();
  var STORE_KEY = "wigan-crm-static-v1";
  var FEATURES_KEY = "wigan-crm-features-v1";
  var SESSION_KEY = "wigan-crm-supabase-session-v1";
  var LEGACY_STORE_KEY = "wigan-crm-legacy-local-v1";
  var session = null;
  var user = null;
  var revision = 0;
  var hasWorkspaceRow = false;
  var dirty = false;
  var hydrating = false;
  var syncing = false;
  var conflicted = false;
  var syncTimer = null;
  var pollTimer = null;
  var initialSyncStarted = false;
  var gateMessage = null;
  var cloudLabel = null;
  var cloudBanner = null;
  var oldSetItem = null;
  var oldRemoveItem = null;

  function emptyStore() {
    return { contacts: {}, notes: {}, added: [], deleted: {}, settings: {} };
  }

  function emptyFeatures() {
    return {
      version: 1,
      savedLists: [],
      verifications: [],
      proposals: [],
      prospects: [],
      leadOffers: {},
      campaigns: [],
      importRuns: [],
      preferences: {}
    };
  }

  function parseJson(value, fallback) {
    try {
      var parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function normaliseStore(value) {
    value = value && typeof value === "object" ? value : {};
    return {
      contacts: value.contacts && typeof value.contacts === "object" ? value.contacts : {},
      notes: value.notes && typeof value.notes === "object" ? value.notes : {},
      added: Array.isArray(value.added) ? value.added : [],
      deleted: value.deleted && typeof value.deleted === "object" ? value.deleted : {},
      settings: value.settings && typeof value.settings === "object" ? value.settings : {}
    };
  }

  function normaliseFeatures(value) {
    value = value && typeof value === "object" ? value : {};
    return {
      version: 1,
      savedLists: Array.isArray(value.savedLists) ? value.savedLists : [],
      verifications: Array.isArray(value.verifications) ? value.verifications : [],
      proposals: Array.isArray(value.proposals) ? value.proposals : [],
      prospects: Array.isArray(value.prospects) ? value.prospects : [],
      leadOffers: value.leadOffers && typeof value.leadOffers === "object" ? value.leadOffers : {},
      campaigns: Array.isArray(value.campaigns) ? value.campaigns : [],
      importRuns: Array.isArray(value.importRuns) ? value.importRuns : [],
      preferences: value.preferences && typeof value.preferences === "object" ? value.preferences : {},
      legacyLocalBackup: value.legacyLocalBackup && typeof value.legacyLocalBackup === "object"
        ? value.legacyLocalBackup : undefined
    };
  }

  function readLocalStore() {
    try { return normaliseStore(parseJson(localStorage.getItem(STORE_KEY), {})); }
    catch (e) { return emptyStore(); }
  }

  function readLocalFeatures() {
    try { return normaliseFeatures(parseJson(localStorage.getItem(FEATURES_KEY), {})); }
    catch (e) { return emptyFeatures(); }
  }

  function isConfigured() {
    if (!projectUrl || !anonKey) return false;
    try {
      var parsed = new URL(projectUrl);
      if (parsed.protocol !== "https:") return false;
    } catch (e) { return false; }
    if (/service_role|sb_secret_/i.test(anonKey)) return false;
    try {
      var jwtPart = anonKey.split(".")[1];
      if (jwtPart) {
        var payload = JSON.parse(atob(jwtPart.replace(/-/g, "+").replace(/_/g, "/")));
        if (payload && payload.role === "service_role") return false;
      }
    } catch (e) {}
    return true;
  }

  function setGateMessage(message, isError) {
    if (!gateMessage) return;
    gateMessage.textContent = message || "";
    gateMessage.classList.toggle("error", Boolean(isError));
    gateMessage.classList.toggle("success", Boolean(message && !isError));
  }

  function renderGate(kind, message) {
    var root = document.getElementById("crm-auth-gate");
    if (!root) return;
    root.classList.remove("hidden");
    var setup = kind === "setup";
    root.innerHTML = setup
      ? '<div class="auth-card"><div class="brand-mark" aria-hidden="true">S</div><p class="eyebrow">PRIVATE WORKSPACE</p><h1>Connect your CRM</h1><p class="muted">The lead database is no longer bundled with this page. Configure Supabase Auth and the private workspace table before signing in.</p><ol class="auth-steps"><li>Run <code>crm/supabase/schema.sql</code> in your Supabase project.</li><li>In <code>crm/static/config.js</code>, set the project URL and anon/publishable key.</li><li>Create your allowed user in Supabase Auth and allow this page URL as a redirect.</li></ol><p class="muted small">Never use a service-role or secret key in browser code.</p><div class="auth-message" id="crm-auth-message"></div></div>'
      : '<div class="auth-card"><div class="brand-mark" aria-hidden="true">S</div><p class="eyebrow">PRIVATE WORKSPACE</p><h1>Sign in to SiteBuildUp CRM</h1><p class="muted">A secure email link is sent to an account already created in your Supabase project. CRM data is fetched only after sign-in.</p><form id="crm-signin-form"><label for="crm-signin-email">Account email</label><input id="crm-signin-email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"><button class="btn primary" id="crm-signin-submit" type="submit">Email me a sign-in link</button></form><p class="muted small">Invite-only sign-in. Your Supabase project must have email delivery configured and this page URL allow-listed.</p><div class="auth-message" id="crm-auth-message" role="status" aria-live="polite"></div></div>';
    gateMessage = document.getElementById("crm-auth-message");
    if (message) setGateMessage(message, kind === "error");
    if (!setup) {
      var form = document.getElementById("crm-signin-form");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        sendSignInLink();
      });
    }
  }

  function decodeHashSession() {
    var hash = String(window.location.hash || "").replace(/^#/, "");
    if (!hash) return null;
    var values = new URLSearchParams(hash);
    var err = values.get("error_description") || values.get("error");
    if (err) {
      try { history.replaceState(null, document.title, location.pathname + location.search); } catch (e) {}
      return { error: err };
    }
    var access = values.get("access_token");
    var refresh = values.get("refresh_token");
    if (!access || !refresh) return null;
    var expiresIn = Number(values.get("expires_in") || 3600);
    var result = {
      access_token: access,
      refresh_token: refresh,
      token_type: values.get("token_type") || "bearer",
      expires_at: Math.floor(Date.now() / 1000) + expiresIn
    };
    try { history.replaceState(null, document.title, location.pathname + location.search); } catch (e) {}
    return result;
  }

  function readSession() {
    var fromHash = decodeHashSession();
    if (fromHash && fromHash.error) return { error: fromHash.error };
    if (fromHash) {
      session = fromHash;
      try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
      return session;
    }
    try { session = parseJson(sessionStorage.getItem(SESSION_KEY), null); }
    catch (e) { session = null; }
    return session;
  }

  function saveSession(value) {
    session = value;
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); }
    catch (e) { throw new Error("This browser could not keep the sign-in session. Enable session storage and try again."); }
  }

  function clearSession() {
    session = null;
    user = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  async function supabaseRequest(path, options, useAuth) {
    options = options || {};
    var headers = Object.assign({
      apikey: anonKey,
      Accept: "application/json"
    }, options.headers || {});
    if (useAuth !== false && session && session.access_token) {
      headers.Authorization = "Bearer " + session.access_token;
    } else if (!headers.Authorization) {
      headers.Authorization = "Bearer " + anonKey;
    }
    if (options.body != null && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
    var response = await fetch(projectUrl + path, Object.assign({}, options, { headers: headers }));
    var text = await response.text();
    var body = null;
    if (text) {
      try { body = JSON.parse(text); }
      catch (e) { body = { message: text.slice(0, 300) }; }
    }
    if (!response.ok) {
      var message = body && (body.msg || body.message || body.error_description || body.error);
      throw new Error(message || ("Supabase request failed (" + response.status + ")"));
    }
    return body;
  }

  async function refreshSessionIfNeeded() {
    if (!session || !session.refresh_token) throw new Error("Your sign-in has expired. Please sign in again.");
    var exp = Number(session.expires_at || 0);
    if (exp > Math.floor(Date.now() / 1000) + 60) return;
    var refreshed = await supabaseRequest("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: JSON.stringify({ refresh_token: session.refresh_token })
    }, false);
    if (!refreshed || !refreshed.access_token || !refreshed.refresh_token) {
      throw new Error("Could not refresh the session. Please sign in again.");
    }
    refreshed.expires_at = Math.floor(Date.now() / 1000) + Number(refreshed.expires_in || 3600);
    saveSession(refreshed);
  }

  async function signedInUser() {
    await refreshSessionIfNeeded();
    var result = await supabaseRequest("/auth/v1/user", { method: "GET" });
    if (!result || !result.id) throw new Error("Supabase did not return a signed-in user.");
    return result;
  }

  async function sendSignInLink() {
    var emailInput = document.getElementById("crm-signin-email");
    var button = document.getElementById("crm-signin-submit");
    if (!emailInput || !emailInput.checkValidity()) {
      if (emailInput) emailInput.reportValidity();
      return;
    }
    var email = emailInput.value.trim();
    button.disabled = true;
    setGateMessage("Requesting a secure sign-in link…", false);
    try {
      var redirect = window.location.origin + window.location.pathname + window.location.search;
      await supabaseRequest("/auth/v1/otp?redirect_to=" + encodeURIComponent(redirect), {
        method: "POST",
        body: JSON.stringify({ email: email, create_user: false })
      }, false);
      setGateMessage("If this email belongs to an authorised account, a sign-in link will arrive shortly. Open it in this browser.", false);
    } catch (error) {
      setGateMessage("Could not send the sign-in link. Check the Supabase email provider and redirect allow-list, then try again. " + error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  function normalisePayload(value) {
    value = value && typeof value === "object" ? value : {};
    return {
      version: 2,
      contacts: Array.isArray(value.contacts) ? value.contacts : [],
      audits: Array.isArray(value.audits) ? value.audits : [],
      insights: value.insights && typeof value.insights === "object"
        ? value.insights : { stats: [], sectors: [], keywords: [] },
      store: normaliseStore(value.store),
      features: normaliseFeatures(value.features)
    };
  }

  function normaliseData(value) {
    return {
      contacts: value.contacts,
      audits: value.audits,
      insights: value.insights,
      overview: { statuses: ["New", "Attempted", "Left voicemail", "Spoke - interested", "Follow-up due", "Quote sent", "Won", "Lost", "Do not call"] },
      audit_summary: {}
    };
  }

  function meaningfulLocalStore(store) {
    return Boolean(
      Object.keys(store.contacts || {}).length || Object.keys(store.notes || {}).length ||
      (store.added || []).length || Object.keys(store.deleted || {}).length
    );
  }

  async function fetchWorkspace() {
    var query = "/rest/v1/crm_workspace_state?select=payload,revision,updated_at&user_id=eq." + encodeURIComponent(user.id);
    var rows = await supabaseRequest(query, { method: "GET" });
    if (!Array.isArray(rows)) throw new Error("Unexpected workspace response. Check the Supabase schema.");
    if (!rows.length) {
      hasWorkspaceRow = false;
      revision = 0;
      return null;
    }
    hasWorkspaceRow = true;
    revision = Number(rows[0].revision || 0);
    return normalisePayload(rows[0].payload);
  }

  function hydrate(payload, preserveLegacy) {
    var normal = normalisePayload(payload);
    hydrating = true;
    window.__CRM_DATA__ = normaliseData(normal);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(normal.store));
      localStorage.setItem(FEATURES_KEY, JSON.stringify(normal.features));
      if (!preserveLegacy) localStorage.removeItem(LEGACY_STORE_KEY);
    } finally {
      hydrating = false;
    }
  }

  function showGateError(error) {
    document.getElementById("crm-app").hidden = true;
    var detail = error && error.message ? error.message : String(error || "Unknown error");
    renderGate(isConfigured() ? "signin" : "setup");
    setGateMessage(detail, true);
  }

  async function start() {
    if (!isConfigured()) {
      renderGate("setup");
      if (anonKey && /service_role|sb_secret_/i.test(anonKey)) {
        setGateMessage("A secret/service-role key was detected. Remove it and use only the anon/publishable key.", true);
      }
      return null;
    }
    var current = readSession();
    if (current && current.error) {
      renderGate("signin");
      setGateMessage("Sign-in link error: " + current.error, true);
      return null;
    }
    if (!current || !current.access_token) {
      renderGate("signin");
      return null;
    }
    try {
      user = await signedInUser();
      var remote = await fetchWorkspace();
      if (!remote) {
        var old = readLocalStore();
        var features = emptyFeatures();
        if (meaningfulLocalStore(old)) {
          features.legacyLocalBackup = old;
          try { localStorage.setItem(LEGACY_STORE_KEY, JSON.stringify(old)); } catch (e) {}
        }
        remote = normalisePayload({ store: emptyStore(), features: features });
      }
      hydrate(remote, false);
      return { data: window.__CRM_DATA__, user: user, revision: revision };
    } catch (error) {
      if (/401|403|expired|refresh/i.test(error.message || "")) clearSession();
      renderGate("signin");
      setGateMessage("Could not open the private workspace. Check the Supabase table/RLS setup and sign-in, then retry. " + (error.message || ""), true);
      return null;
    }
  }

  function snapshot() {
    var data = window.__CRM_DATA__ || {};
    return {
      version: 2,
      contacts: Array.isArray(data.contacts) ? data.contacts : [],
      audits: Array.isArray(data.audits) ? data.audits : [],
      insights: data.insights && typeof data.insights === "object" ? data.insights : { stats: [], sectors: [], keywords: [] },
      store: readLocalStore(),
      features: readLocalFeatures()
    };
  }

  function updateCloudStatus(label, state) {
    if (cloudLabel) {
      cloudLabel.textContent = label;
      cloudLabel.className = "crm-cloud-label " + (state || "");
    }
  }

  function showCloudBanner(message, actionLabel, action) {
    if (!cloudBanner) return;
    cloudBanner.classList.remove("hidden");
    cloudBanner.innerHTML = "";
    var text = document.createElement("span");
    text.textContent = message;
    cloudBanner.appendChild(text);
    if (actionLabel && action) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn ghost sm";
      button.textContent = actionLabel;
      button.addEventListener("click", action);
      cloudBanner.appendChild(button);
    }
  }

  function hideCloudBanner() {
    if (cloudBanner) cloudBanner.classList.add("hidden");
  }

  async function persistSnapshot() {
    if (!user || !session) throw new Error("Not signed in");
    await refreshSessionIfNeeded();
    var nextRevision = revision + 1;
    var row = {
      user_id: user.id,
      revision: nextRevision,
      payload: snapshot(),
      updated_at: new Date().toISOString()
    };
    var headers = { "Content-Type": "application/json", Prefer: "return=representation" };
    if (!hasWorkspaceRow) {
      var created = await supabaseRequest("/rest/v1/crm_workspace_state", {
        method: "POST", headers: headers, body: JSON.stringify(row)
      });
      if (!Array.isArray(created) || !created.length) throw new Error("Workspace was not created. Check row-level security and table permissions.");
      hasWorkspaceRow = true;
      revision = Number(created[0].revision || nextRevision);
    } else {
      var filter = "?user_id=eq." + encodeURIComponent(user.id) + "&revision=eq." + encodeURIComponent(String(revision));
      var updated = await supabaseRequest("/rest/v1/crm_workspace_state" + filter, {
        method: "PATCH", headers: headers, body: JSON.stringify({ payload: row.payload, revision: nextRevision, updated_at: row.updated_at })
      });
      if (!Array.isArray(updated) || !updated.length) {
        conflicted = true;
        throw new Error("This workspace changed on another device. Your local edits are kept here; export a backup and reload before continuing.");
      }
      revision = Number(updated[0].revision || nextRevision);
    }
    updateCloudStatus("Cloud saved", "saved");
    hideCloudBanner();
  }

  async function flushNow() {
    if (!dirty) return;
    if (syncing) return;
    if (conflicted) throw new Error("Resolve the cloud conflict before syncing again.");
    clearTimeout(syncTimer);
    dirty = false;
    syncing = true;
    updateCloudStatus("Syncing…", "syncing");
    try {
      await persistSnapshot();
    } catch (error) {
      dirty = true;
      updateCloudStatus("Sync paused", "error");
      showCloudBanner(error.message || "Cloud sync failed. Your local changes are still in this browser.", "Download backup", downloadBackup);
      throw error;
    } finally {
      syncing = false;
      if (dirty && !conflicted) scheduleSync(1600);
    }
  }

  function scheduleSync(delay) {
    if (hydrating || !user || conflicted) return;
    dirty = true;
    updateCloudStatus("Unsaved changes", "pending");
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      flushNow().catch(function () {});
    }, delay == null ? 900 : delay);
  }

  async function pollWorkspace() {
    if (!user || !hasWorkspaceRow || conflicted || document.hidden) return;
    try {
      await refreshSessionIfNeeded();
      var query = "/rest/v1/crm_workspace_state?select=revision,updated_at&user_id=eq." + encodeURIComponent(user.id);
      var rows = await supabaseRequest(query, { method: "GET" });
      if (!Array.isArray(rows) || !rows.length) return;
      var remoteRevision = Number(rows[0].revision || 0);
      if (remoteRevision > revision) {
        if (dirty || syncing) {
          conflicted = true;
          updateCloudStatus("Conflict", "error");
          showCloudBanner("Cloud data changed elsewhere while this browser has local edits. Your local edits are preserved; download a backup before reloading.", "Download backup", downloadBackup);
        } else {
          updateCloudStatus("Cloud update available", "pending");
          showCloudBanner("A newer CRM version was saved on another device.", "Reload safely", function () { window.location.reload(); });
        }
      }
    } catch (error) {
      updateCloudStatus("Offline", "error");
    }
  }

  function attachStorageSync() {
    if (initialSyncStarted || !window.Storage || !Storage.prototype) return;
    initialSyncStarted = true;
    oldSetItem = Storage.prototype.setItem;
    oldRemoveItem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      oldSetItem.call(this, key, value);
      if (this === window.localStorage && (key === STORE_KEY || key === FEATURES_KEY) && !hydrating) scheduleSync();
    };
    Storage.prototype.removeItem = function (key) {
      oldRemoveItem.call(this, key);
      if (this === window.localStorage && (key === STORE_KEY || key === FEATURES_KEY) && !hydrating) scheduleSync();
    };
  }

  function downloadBackup() {
    var dump = {
      version: 2,
      exported_at: new Date().toISOString(),
      contacts: snapshot().contacts,
      audits: snapshot().audits,
      insights: snapshot().insights,
      store: snapshot().store,
      features: snapshot().features
    };
    var blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "sitebuildup-crm-private-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1500);
  }

  async function importPackage(packageData) {
    if (!packageData || typeof packageData !== "object" || !Array.isArray(packageData.contacts)) {
      throw new Error("Invalid migration package. Expected a contacts array.");
    }
    var current = snapshot();
    var hasCurrent = current.contacts.length || current.audits.length || current.store.added.length ||
      Object.keys(current.store.contacts).length || Object.keys(current.store.notes).length;
    if (hasCurrent) {
      throw new Error("This workspace is not empty. Export a backup and use CSV import/review rather than replacing existing data.");
    }
    var next = normalisePayload({
      contacts: packageData.contacts,
      audits: Array.isArray(packageData.audits) ? packageData.audits : [],
      insights: packageData.insights || { stats: [], sectors: [], keywords: [] },
      store: packageData.store || emptyStore(),
      features: packageData.features || emptyFeatures()
    });
    window.__CRM_DATA__ = normaliseData(next);
    hydrating = true;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next.store));
      localStorage.setItem(FEATURES_KEY, JSON.stringify(next.features));
      localStorage.removeItem(LEGACY_STORE_KEY);
    } finally { hydrating = false; }
    dirty = true;
    conflicted = false;
    await persistSnapshot();
    window.location.reload();
  }

  function wrapBackupApi() {
    if (!window.__staticApi || window.__staticApi.__crmCloudWrapped) return;
    var original = window.__staticApi;
    var wrapper = function (url, opts) {
      var method = String((opts && opts.method) || "GET").toUpperCase();
      var path = String(url || "").split("?")[0];
      if (path === "/api/backup" && method === "GET") {
        downloadBackup();
        return Promise.resolve({ ok: true });
      }
      if (path === "/api/backup" && method === "POST") {
        var body = null;
        try { body = JSON.parse(opts && opts.body || "{}"); } catch (e) {}
        if (body && Array.isArray(body.contacts)) return importPackage(body);
      }
      return original(url, opts);
    };
    wrapper.__crmCloudWrapped = true;
    window.__staticApi = wrapper;
  }

  function addCloudControls() {
    var actions = document.querySelector(".topbar-actions");
    if (!actions || document.getElementById("crm-sign-out")) return;
    cloudLabel = document.createElement("span");
    cloudLabel.id = "crm-cloud-label";
    cloudLabel.className = "crm-cloud-label saved";
    cloudLabel.textContent = "Private cloud";
    cloudLabel.title = user && user.email ? "Signed in as " + user.email : "Authenticated private Supabase workspace";
    actions.insertBefore(cloudLabel, actions.firstChild);
    var signout = document.createElement("button");
    signout.id = "crm-sign-out";
    signout.className = "btn ghost sm";
    signout.type = "button";
    signout.textContent = "Sign out";
    signout.addEventListener("click", function () { signOut(); });
    actions.appendChild(signout);
    cloudBanner = document.createElement("div");
    cloudBanner.id = "crm-cloud-banner";
    cloudBanner.className = "cloud-banner hidden";
    var app = document.getElementById("crm-app");
    app.insertBefore(cloudBanner, app.querySelector("main"));
  }

  function onAppReady() {
    addCloudControls();
    updateCloudStatus("Private cloud", "saved");
    if (!pollTimer) pollTimer = setInterval(pollWorkspace, 15000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) pollWorkspace();
    });
  }

  async function signOut() {
    if (dirty) {
      try { await flushNow(); }
      catch (error) {
        if (!window.confirm("Cloud sync is not complete. Sign out and keep a backup on this device instead?")) return;
        downloadBackup();
      }
    }
    try {
      await supabaseRequest("/auth/v1/logout", { method: "POST" });
    } catch (e) {}
    clearSession();
    hydrating = true;
    try {
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(FEATURES_KEY);
      localStorage.removeItem(LEGACY_STORE_KEY);
    } finally { hydrating = false; }
    window.location.reload();
  }

  function attachSync() {
    attachStorageSync();
    wrapBackupApi();
  }

  window.CRMCloudBoot = {
    start: start,
    attachSync: attachSync,
    onAppReady: onAppReady,
    importPackage: importPackage,
    downloadBackup: downloadBackup,
    signOut: signOut,
    showError: showGateError,
    scheduleSync: scheduleSync,
    getUser: function () { return user; }
  };
})();
