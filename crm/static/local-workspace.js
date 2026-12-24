/*
 * Optional local-only CRM workspace.
 * This mode reads a user-selected JSON package into this browser's localStorage.
 * It does not upload records or start Supabase sync.
 */
(function () {
  "use strict";

  var BASE_KEY = "wigan-crm-local-base-v1";
  var STORE_KEY = "wigan-crm-static-v1";
  var FEATURES_KEY = "wigan-crm-features-v1";
  var LOCAL_STORE_KEY = "wigan-crm-local-store-v1";
  var LOCAL_FEATURES_KEY = "wigan-crm-local-features-v1";
  var MAX_FILE_BYTES = 20 * 1024 * 1024;
  var statuses = ["New", "Attempted", "Left voicemail", "Spoke - interested", "Follow-up due", "Quote sent", "Won", "Lost", "Do not call"];
  var attached = false;

  function parseJson(text, fallback) {
    try {
      var value = JSON.parse(text);
      return value && typeof value === "object" ? value : fallback;
    } catch (error) {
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

  function normalisePackage(value) {
    if (!value || typeof value !== "object" || !Array.isArray(value.contacts)) {
      throw new Error("This file is not a CRM migration package or full CRM backup (contacts array missing).");
    }
    return {
      version: 2,
      exported_at: value.exported_at || new Date().toISOString(),
      contacts: value.contacts,
      audits: Array.isArray(value.audits) ? value.audits : [],
      insights: value.insights && typeof value.insights === "object"
        ? value.insights : { stats: [], sectors: [], keywords: [] },
      store: normaliseStore(value.store),
      features: normaliseFeatures(value.features)
    };
  }

  function writeLocalState(store, features) {
    var cleanStore = normaliseStore(store);
    var cleanFeatures = normaliseFeatures(features);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cleanStore));
      localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(cleanStore));
      localStorage.setItem(FEATURES_KEY, JSON.stringify(cleanFeatures));
      localStorage.setItem(LOCAL_FEATURES_KEY, JSON.stringify(cleanFeatures));
    } catch (error) {
      throw new Error("The local CRM could not save this data in browser storage. Export a backup, then free browser storage and retry.");
    }
  }

  function savePackage(value) {
    var packageData = normalisePackage(value);
    try {
      localStorage.setItem(BASE_KEY, JSON.stringify({
        contacts: packageData.contacts,
        audits: packageData.audits,
        insights: packageData.insights
      }));
    } catch (error) {
      throw new Error("The lead file could not be saved in this browser. Use a browser with enough local storage and retry.");
    }
    writeLocalState(packageData.store, packageData.features);
    return packageData;
  }

  function readBase() {
    var base = parseJson(localStorage.getItem(BASE_KEY), null);
    if (!base || !Array.isArray(base.contacts)) return null;
    return {
      contacts: base.contacts,
      audits: Array.isArray(base.audits) ? base.audits : [],
      insights: base.insights && typeof base.insights === "object"
        ? base.insights : { stats: [], sectors: [], keywords: [] }
    };
  }

  function readLocalState() {
    var store = parseJson(localStorage.getItem(LOCAL_STORE_KEY), null);
    var features = parseJson(localStorage.getItem(LOCAL_FEATURES_KEY), null);
    if (!store) store = parseJson(localStorage.getItem(STORE_KEY), {});
    if (!features) features = parseJson(localStorage.getItem(FEATURES_KEY), {});
    store = normaliseStore(store);
    features = normaliseFeatures(features);
    writeLocalState(store, features);
    return { store: store, features: features };
  }

  function isRequested() {
    try { return new URLSearchParams(window.location.search).get("local") === "1"; }
    catch (error) { return false; }
  }

  function start() {
    var base = readBase();
    if (!base) return Promise.reject(new Error("No local lead package is saved in this browser yet. Choose the private migration JSON file below."));
    var local = readLocalState();
    return Promise.resolve({
      mode: "local",
      data: {
        contacts: base.contacts,
        audits: base.audits,
        insights: base.insights,
        overview: { statuses: statuses },
        audit_summary: {}
      },
      store: local.store,
      features: local.features
    });
  }

  function changeMode(toLocal) {
    var url = new URL(window.location.href);
    if (toLocal) url.searchParams.set("local", "1");
    else url.searchParams.delete("local");
    try { history.replaceState(null, document.title, url.pathname + url.search + url.hash); }
    catch (error) { window.location.href = url.href; return; }
    window.location.reload();
  }

  function setMessage(element, text, isError) {
    if (!element) return;
    element.textContent = text || "";
    element.classList.toggle("error", Boolean(isError));
    element.classList.toggle("success", Boolean(text && !isError));
  }

  function mount(message) {
    var gate = document.getElementById("crm-auth-gate");
    var card = gate && gate.querySelector(".auth-card");
    if (!card || card.querySelector("[data-local-workspace-choice]")) return;

    var panel = document.createElement("section");
    panel.className = "local-workspace-choice";
    panel.setAttribute("data-local-workspace-choice", "true");

    var title = document.createElement("h2");
    title.textContent = "Use a local-only workspace";
    panel.appendChild(title);

    var description = document.createElement("p");
    description.textContent = "Keep using the leads while Supabase is on hold. Choose your private migration JSON or a full CRM backup; it stays in this browser and this mode does not sync to Supabase.";
    panel.appendChild(description);

    var note = document.createElement("p");
    note.className = "muted small";
    note.textContent = "Use a device and browser you trust. Export a private JSON backup from Settings regularly. The local workspace is not shared with other devices.";
    panel.appendChild(note);

    var actions = document.createElement("div");
    actions.className = "local-workspace-actions";
    panel.appendChild(actions);

    var saved = readBase();
    if (saved) {
      var openButton = document.createElement("button");
      openButton.className = "btn primary";
      openButton.type = "button";
      openButton.textContent = "Open this browser's saved leads";
      openButton.addEventListener("click", function () { changeMode(true); });
      actions.appendChild(openButton);
    }

    var chooseButton = document.createElement("button");
    chooseButton.className = saved ? "btn ghost" : "btn primary";
    chooseButton.type = "button";
    chooseButton.textContent = "Choose private JSON file";
    actions.appendChild(chooseButton);

    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.className = "hidden";
    input.setAttribute("aria-label", "Choose a private CRM migration JSON file");
    panel.appendChild(input);

    var help = document.createElement("p");
    help.className = "muted small";
    help.textContent = "Select legacy-migration.json or a full JSON backup exported from CRM Settings. This is a local browser import, not an upload.";
    panel.appendChild(help);

    var status = document.createElement("div");
    status.className = "auth-message";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    panel.appendChild(status);
    setMessage(status, message, Boolean(message));

    chooseButton.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;
      if (file.size > MAX_FILE_BYTES) {
        setMessage(status, "This JSON file is larger than the 20 MB local import limit.", true);
        input.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          savePackage(parsed);
          setMessage(status, "Saved locally. Opening the leads on this device…", false);
          changeMode(true);
        } catch (error) {
          setMessage(status, error && error.message ? error.message : "Could not read this JSON file.", true);
        }
        input.value = "";
      };
      reader.onerror = function () {
        setMessage(status, "The browser could not read that file. Please try again.", true);
        input.value = "";
      };
      reader.readAsText(file);
    });

    card.appendChild(panel);
  }

  function mirrorLocalStorage() {
    if (attached || !window.Storage || !Storage.prototype) return;
    attached = true;
    var originalSetItem = Storage.prototype.setItem;
    var originalRemoveItem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      originalSetItem.call(this, key, value);
      if (this !== window.localStorage) return;
      if (key === STORE_KEY) originalSetItem.call(this, LOCAL_STORE_KEY, value);
      else if (key === FEATURES_KEY) originalSetItem.call(this, LOCAL_FEATURES_KEY, value);
    };
    Storage.prototype.removeItem = function (key) {
      originalRemoveItem.call(this, key);
      if (this !== window.localStorage) return;
      if (key === STORE_KEY) originalRemoveItem.call(this, LOCAL_STORE_KEY);
      else if (key === FEATURES_KEY) originalRemoveItem.call(this, LOCAL_FEATURES_KEY);
    };
  }

  function downloadBackup() {
    var base = readBase();
    if (!base) throw new Error("No local lead package is available to back up.");
    var local = readLocalState();
    var dump = {
      version: 2,
      exported_at: new Date().toISOString(),
      contacts: base.contacts,
      audits: base.audits,
      insights: base.insights,
      store: local.store,
      features: local.features
    };
    var blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "sitebuildup-crm-local-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1500);
  }

  function wrapBackupApi() {
    if (!window.__staticApi || window.__staticApi.__crmLocalWrapped) return;
    var original = window.__staticApi;
    var wrapper = function (url, options) {
      options = options || {};
      var method = String(options.method || "GET").toUpperCase();
      var path = String(url || "").split("?")[0];
      if (path === "/api/backup" && method === "GET") {
        try { downloadBackup(); return Promise.resolve({ ok: true }); }
        catch (error) { return Promise.reject(error); }
      }
      if (path === "/api/backup" && method === "POST") {
        var body = parseJson(options.body || "{}", null);
        if (body && Array.isArray(body.contacts)) {
          if (typeof window.confirm === "function" && !window.confirm("Replace this local workspace with the selected full CRM backup? Export a backup first if you need to keep the current local changes.")) {
            return Promise.reject(new Error("Restore cancelled; the local workspace was not changed."));
          }
          try {
            savePackage(body);
            window.location.reload();
            return Promise.resolve({ ok: true });
          } catch (error) { return Promise.reject(error); }
        }
        if (body && typeof body === "object") {
          try {
            var store = body.store && typeof body.store === "object" ? body.store : body;
            writeLocalState(store, readLocalState().features);
            return Promise.resolve({ ok: true });
          } catch (error) { return Promise.reject(error); }
        }
      }
      return original(url, options);
    };
    wrapper.__crmLocalWrapped = true;
    window.__staticApi = wrapper;
  }

  function addLocalControls() {
    var actions = document.querySelector(".topbar-actions");
    if (!actions || document.getElementById("crm-local-label")) return;
    var label = document.createElement("span");
    label.id = "crm-local-label";
    label.className = "crm-cloud-label local";
    label.textContent = "Local only";
    label.title = "Saved in this browser only. No Supabase sync is active.";
    actions.insertBefore(label, actions.firstChild);

    var exit = document.createElement("button");
    exit.id = "crm-local-exit";
    exit.className = "btn ghost sm";
    exit.type = "button";
    exit.textContent = "Connect cloud";
    exit.title = "Leave local-only mode and open the Supabase sign-in or setup screen";
    exit.addEventListener("click", function () {
      if (typeof window.confirm === "function" && !window.confirm("Local changes stay on this browser. Export a private backup from Settings before switching modes. Continue to Supabase setup/sign-in?")) return;
      changeMode(false);
    });
    actions.appendChild(exit);

    var app = document.getElementById("crm-app");
    var banner = document.createElement("div");
    banner.id = "crm-local-banner";
    banner.className = "local-only-banner";
    banner.textContent = "LOCAL ONLY — changes are saved in this browser and are not synced. Export a private JSON backup from Settings before switching devices or connecting Supabase.";
    app.insertBefore(banner, app.querySelector("main"));
  }

  function onAppReady() {
    addLocalControls();
    var backupDescription = document.getElementById("crm-backup-description");
    if (backupDescription) {
      backupDescription.textContent = "Local-only mode saves data in this browser only; it is not synced to Supabase or another device. Export a private JSON backup regularly and keep the file secure.";
    }
  }

  window.CRMLocalWorkspace = {
    isRequested: isRequested,
    start: start,
    mount: mount,
    savePackage: savePackage,
    attach: function () {
      mirrorLocalStorage();
      wrapBackupApi();
    },
    onAppReady: onAppReady
  };
})();
