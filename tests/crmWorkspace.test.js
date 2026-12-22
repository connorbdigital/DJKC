import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";
import { describe, it } from "vitest";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const wait = (window, ms = 30) => new Promise((resolve) => window.setTimeout(resolve, ms));

function createDom(url = "https://crm.test/crm/index.html") {
  return new JSDOM(read("crm/index.html"), {
    url,
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
}

function unpackBundle(name) {
  const source = read(`crm/static/${name}.b64.js`);
  const match = source.match(/'([^']+)'/);
  assert.ok(match, `${name} bundle contains its base64 payload`);
  return gunzipSync(Buffer.from(match[1], "base64")).toString("utf8");
}

function jsonResponse(body, status = 200) {
  const text = JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Request failed",
    json: async () => body,
    text: async () => text,
  };
}

describe("private CRM workspace", () => {
  it("shows setup guidance and keeps the app closed until Supabase is configured", async () => {
    const dom = createDom();
    const { window } = dom;
    try {
      window.eval(read("crm/static/config.js"));
      window.eval(read("crm/static/cloud-boot.js"));
      const started = await window.CRMCloudBoot.start();

      assert.equal(started, null);
      assert.equal(window.document.getElementById("crm-app").hidden, true);
      assert.match(window.document.getElementById("crm-auth-gate").textContent, /Connect your CRM/);
      assert.match(window.document.getElementById("crm-auth-gate").textContent, /service-role|secret key/i);
      assert.equal(window.document.querySelector("#crm-signin-form"), null);
      window.eval(read("crm/static/local-workspace.js"));
      window.CRMLocalWorkspace.mount();
      assert.match(window.document.getElementById("crm-auth-gate").textContent, /Use a local-only workspace/);
      assert.ok(window.document.querySelector('[aria-label="Choose a private CRM migration JSON file"]'));
    } finally {
      window.close();
    }
  });

  it("opens a full package in local-only mode without Supabase and preserves browser-local edits", async () => {
    const dom = createDom("https://crm.test/crm/index.html?local=1");
    const { window } = dom;
    const localStoreKey = "wigan-crm-static-v1";
    const localFeaturesKey = "wigan-crm-features-v1";
    let networkRequests = 0;
    const lead = {
      id: 321,
      name: "Local Fixture Plumbing",
      trade: "Plumber",
      area: "Wigan",
      address: "1 Test Street, WN1 1AA",
      postcode: "WN1 1AA",
      phone: "01942 555321",
      phone2: "",
      email: "",
      website: "",
      needs: "No website",
      status: "New",
      priority: "Warm",
      tps_status: "Unscreened",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    };
    const packageData = {
      version: 2,
      contacts: [lead],
      audits: [],
      insights: { stats: [], sectors: [], keywords: [] },
      store: { contacts: {}, notes: {}, added: [], deleted: {}, settings: {} },
      features: {
        version: 1,
        savedLists: [],
        verifications: [],
        proposals: [],
        prospects: [],
        leadOffers: {},
        campaigns: [],
        importRuns: [],
        preferences: {},
      },
    };

    try {
      window.fetch = async () => {
        networkRequests++;
        throw new Error("Local-only mode must not make network requests");
      };
      window.eval(read("crm/static/local-workspace.js"));
      window.CRMLocalWorkspace.savePackage(packageData);
      assert.equal(window.CRMLocalWorkspace.isRequested(), true);
      const state = await window.CRMLocalWorkspace.start();
      assert.equal(state.mode, "local");
      assert.equal(state.data.contacts.length, 1);
      assert.equal(state.data.contacts[0].id, 321);

      window.__CRM_DATA__ = state.data;
      window.eval(unpackBundle("shim"));
      window.CRMLocalWorkspace.attach();
      window.eval(unpackBundle("app"));
      window.eval(read("crm/static/features.js"));
      window.document.getElementById("crm-auth-gate").classList.add("hidden");
      window.document.getElementById("crm-app").hidden = false;
      window.CRMLocalWorkspace.onAppReady();
      window.CRMFeatures.init();
      await wait(window, 70);

      window.document.querySelector('.tab[data-view="leads"]').click();
      await wait(window, 60);
      assert.ok(window.document.querySelector('#leads-table tbody tr[data-id="321"]'));
      assert.match(window.document.getElementById("crm-local-label").textContent, /Local only/);
      assert.match(window.document.getElementById("crm-local-banner").textContent, /not synced/i);
      assert.match(window.document.getElementById("crm-backup-description").textContent, /not synced to Supabase/i);

      await window.__staticApi("/api/contacts/321", { method: "PUT", body: JSON.stringify({ status: "Attempted" }) });
      const savedLocalStore = JSON.parse(window.localStorage.getItem("wigan-crm-local-store-v1"));
      assert.equal(savedLocalStore.contacts["321"].status, "Attempted");
      assert.equal(networkRequests, 0, "local mode makes no network calls");
      assert.equal(JSON.parse(window.localStorage.getItem(localStoreKey)).contacts["321"].status, "Attempted");
      assert.ok(JSON.parse(window.localStorage.getItem(localFeaturesKey)));
      await window.CRMFeatures.openClientPage(321);
      assert.match(window.document.getElementById("client-audit-facts").textContent, /No technical audit details are recorded/);
      assert.match(window.document.getElementById("client-audit-coverage").textContent, /No technical audit row is recorded/);
      const localQuickbar = window.document.getElementById("client-service-quickbar");
      assert.match(localQuickbar.textContent, /No stored scan/);
      assert.match(localQuickbar.textContent, /SEO & marketing/);
      assert.match(localQuickbar.textContent, /CRM setup/);
      assert.match(localQuickbar.textContent, /not confirmed needs/i);
      assert.match(localQuickbar.querySelector('a[data-service-id="audit"]').getAttribute("href"), /#client-audit-section/);
      assert.match(localQuickbar.querySelector('a[data-service-id="seo"]').getAttribute("href"), /#client-service-section/);
      assert.match(window.document.getElementById("client-verification-coverage").textContent, /0 of 1/);
      assert.match(window.document.getElementById("client-verification-coverage").textContent, /not completed reviews/i);
      assert.equal(networkRequests, 0, "opening the local client page does not contact a server");
    } finally {
      window.close();
    }
  });

  it("recommends and saves lead-specific offers, stages prospects, and preserves the dial gate", async () => {
    const dom = createDom();
    const { window } = dom;
    const localKey = "wigan-crm-static-v1";
    const featureKey = "wigan-crm-features-v1";
    const sessionKey = "wigan-crm-supabase-session-v1";
    const lead = {
      id: 123,
      name: "Fixture Heating & Plumbing",
      trade: "Plumber and Heating Engineer",
      area: "Wigan",
      address: "1 Test Street, WN1 1AA",
      postcode: "WN1 1AA",
      phone: "01942 555123",
      phone2: "",
      email: "",
      website: "",
      needs: "No website",
      status: "New",
      priority: "Warm",
      tps_status: "Unscreened",
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    };
    const payload = {
      version: 2,
      contacts: [lead],
      audits: [{
        contact_id: 123,
        name: lead.name,
        url: "https://fixture.test",
        reachable: false,
        score: 20,
        issues: JSON.stringify(["mobile performance", "missing meta description"]),
        tech: "WordPress",
        word_count: 123,
        copyright_year: "2024",
        last_archive: "2024-04-10",
        trading_signal: "Legacy signal fixture",
        error: "403 rate limited",
      }],
      insights: { stats: [], sectors: [], keywords: [] },
      store: { contacts: {}, notes: {}, added: [], deleted: {}, settings: {} },
      features: {
        version: 1,
        savedLists: [],
        verifications: [{
          id: "fixture-source-finding",
          contact_id: 123,
          field: "phone",
          status: "Verified",
          observed_value: "01942 555123",
          source_url: "https://fixture.test/source-backed-lead",
          source_type: "Business website",
          notes: "Synthetic first-party evidence fixture",
          checked_at: "2026-12-15T00:00:00.000Z",
        }],
        proposals: [{
          id: "fixture-pending-proposal",
          contact_id: 123,
          field: "email",
          previous_value: "",
          proposed_value: "public@example.test",
          source_url: "https://fixture.test/source-backed-lead",
          source_type: "Business website",
          verification_id: "fixture-source-finding",
          status: "pending",
          created_at: "2026-12-15T00:00:00.000Z",
        }],
        prospects: [],
        leadOffers: {},
        campaigns: [],
        importRuns: [],
        preferences: {},
      },
    };
    const requests = [];

    try {
      window.CRM_SUPABASE_CONFIG = { url: "https://demo.supabase.co", anonKey: "public-anon-test-key" };
      window.confirm = () => true;
      window.fetch = async (input, init = {}) => {
        const url = typeof input === "string" ? input : input.url;
        const method = String(init.method || "GET").toUpperCase();
        requests.push({ method, url });
        if (url.includes("/auth/v1/user")) return jsonResponse({ id: "test-user", email: "test@example.test" });
        if (url.includes("/rest/v1/crm_workspace_state") && method === "GET") {
          return jsonResponse([{ payload, revision: 1, updated_at: "2026-01-01T00:00:00.000Z" }]);
        }
        throw new Error(`Unexpected network request in CRM test: ${method} ${url}`);
      };
      window.sessionStorage.setItem(sessionKey, JSON.stringify({
        access_token: "test-access-token",
        refresh_token: "test-refresh-token",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      }));

      window.eval(read("crm/static/cloud-boot.js"));
      const boot = await window.CRMCloudBoot.start();
      assert.equal(boot.data.contacts.length, 1);
      window.__CRM_DATA__ = boot.data;
      window.eval(unpackBundle("shim"));
      window.CRMCloudBoot.attachSync();
      window.eval(unpackBundle("app"));
      window.eval(read("crm/static/features.js"));
      window.document.getElementById("crm-auth-gate").classList.add("hidden");
      window.document.getElementById("crm-app").hidden = false;
      window.CRMCloudBoot.onAppReady();
      window.CRMFeatures.init();
      await wait(window, 80);

      // Verify the live catalogue and keep proposed add-ons distinct from listed services.
      const catalog = window.document.getElementById("crm-service-catalog");
      assert.equal(catalog.querySelectorAll(".crm-offer-card").length, 23);
      assert.equal(catalog.querySelectorAll(".crm-offer-badge.proposed").length, 3);

      window.document.querySelector('.tab[data-view="leads"]').click();
      await wait(window, 80);
      const row = window.document.querySelector('#leads-table tbody tr[data-id="123"]');
      assert.ok(row, "the authenticated lead is rendered in the legacy CRM view");
      row.click();
      await wait(window, 80);

      const dial = window.document.getElementById("d-dial");
      assert.equal(dial.getAttribute("aria-disabled"), "true", "an unscreened lead remains blocked from dialing");
      const offerPanel = window.document.getElementById("crm-lead-offers");
      assert.ok(offerPanel && !offerPanel.classList.contains("hidden"));
      const websiteOffer = window.document.querySelector('[data-offer-check="website"]');
      assert.ok(websiteOffer, "a no-website lead receives a website recommendation");
      assert.match(websiteOffer.closest(".crm-offer-card").textContent, /Primary suggestion/);
      assert.match(window.document.querySelector(".crm-offer-card .crm-offer-reason").textContent, /Lead fit/);

      window.document.getElementById("crm-offer-catalog-toggle").click();
      const crmOffer = window.document.querySelector('[data-offer-check="crm"]');
      assert.ok(crmOffer, "CRM setup remains available as a relevant add-on");
      crmOffer.checked = true;
      crmOffer.dispatchEvent(new window.Event("change", { bubbles: true }));
      window.document.getElementById("crm-offers-save").click();
      assert.deepEqual(JSON.parse(window.localStorage.getItem(featureKey)).leadOffers["123"], ["crm"]);

      // The client page shows the complete stored audit record, evidence history and editable offer ideas.
      await wait(window, 300);
      window.document.getElementById("crm-open-client-page").click();
      await wait(window, 120);
      assert.ok(window.document.getElementById("view-client-profile").classList.contains("active"));
      assert.equal(window.document.getElementById("client-page-name").textContent, lead.name);
      assert.match(window.document.getElementById("client-audit-facts").textContent, /WordPress/);
      assert.match(window.document.getElementById("client-audit-facts").textContent, /123/);
      assert.match(window.document.getElementById("client-audit-facts").textContent, /not recorded in legacy export/i);
      assert.match(window.document.getElementById("client-audit-issues").textContent, /mobile performance/);
      assert.match(window.document.getElementById("client-audit-issues").textContent, /missing meta description/);
      assert.match(window.document.getElementById("client-audit-caveat").textContent, /legacy technical record/i);
      assert.match(window.document.getElementById("client-page-verifications").textContent, /01942 555123/);
      assert.match(window.document.getElementById("client-page-verifications").textContent, /Evidence source/);
      assert.match(window.document.getElementById("client-verification-coverage").textContent, /1 of 1/);
      assert.match(window.document.getElementById("client-verification-coverage").textContent, /not completed reviews/i);
      const clientQuickbar = window.document.getElementById("client-service-quickbar");
      assert.match(clientQuickbar.textContent, /Stored · inconclusive · date missing/);
      assert.match(clientQuickbar.textContent, /SEO & marketing/);
      assert.match(clientQuickbar.textContent, /Business checks/);
      assert.match(clientQuickbar.textContent, /1 sourced finding/);
      assert.match(clientQuickbar.textContent, /CRM setup/);
      assert.match(clientQuickbar.querySelector('[data-service-id="crm"]').textContent, /Saved for client/);
      assert.match(clientQuickbar.querySelector('[data-service-id="audit"]').getAttribute("title"), /Check date: not recorded/);
      assert.match(clientQuickbar.querySelector('[data-service-id="audit"]').getAttribute("title"), /Separate evidence URL is not recorded/);
      assert.equal(clientQuickbar.querySelectorAll("a").length, 6);
      assert.match(window.document.getElementById("client-page-proposals").textContent, /public@example\.test/);
      const profileWebsiteOffer = window.document.querySelector('#client-page-offers [data-offer-check="website"]');
      assert.ok(profileWebsiteOffer, "the client page shows ranked website recommendations");
      profileWebsiteOffer.checked = true;
      profileWebsiteOffer.dispatchEvent(new window.Event("change", { bubbles: true }));
      window.document.getElementById("client-page-save-offers").click();
      assert.deepEqual(JSON.parse(window.localStorage.getItem(featureKey)).leadOffers["123"].sort(), ["crm", "website"]);
      window.document.getElementById("client-page-back").click();
      await wait(window, 60);
      assert.ok(window.document.getElementById("view-leads").classList.contains("active"));

      // Verification findings need source evidence and receive an explicit check timestamp.
      window.document.getElementById("tab-workspace").click();
      window.document.querySelector('[data-panel="verification"]').click();
      await wait(window, 40);
      const importedFeatures = JSON.parse(window.localStorage.getItem(featureKey));
      assert.equal(importedFeatures.verifications.length, 1, "source-backed findings from a migration package are retained");
      assert.match(window.document.getElementById("crm-verification-history").textContent, /01942 555123/);
      assert.match(window.document.getElementById("crm-proposals").textContent, /public@example\.test/);
      assert.match(window.document.getElementById("crm-proposals").textContent, /Evidence/);
      const verificationForm = window.document.getElementById("crm-verification-form");
      verificationForm.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
      assert.equal(JSON.parse(window.localStorage.getItem(featureKey)).verifications.length, 1, "a finding without an evidence URL is refused");
      window.document.getElementById("crm-ver-source-url").value = "https://fixture.test/contact";
      verificationForm.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
      const evidenceRecord = JSON.parse(window.localStorage.getItem(featureKey)).verifications[0];
      assert.equal(evidenceRecord.source_url, "https://fixture.test/contact");
      assert.ok(evidenceRecord.checked_at, "verification history stores the check date");

      // New businesses stay in review until an explicit approval; submitted email/address are retained.
      window.document.getElementById("tab-workspace").click();
      window.document.querySelector('[data-panel="prospects"]').click();
      await wait(window, 50);
      const fields = {
        "crm-prospect-name": lead.name,
        "crm-prospect-trade": "Plumber",
        "crm-prospect-area": "Wigan",
        "crm-prospect-phone": "+44 1942 555123",
        "crm-prospect-phone2": "07700 900456",
        "crm-prospect-email": "public@example.test",
        "crm-prospect-address": "1 Test Street, WN1 1AA",
        "crm-prospect-website": "https://fixture.test",
        "crm-prospect-source": "https://directory.example.test/listing",
        "crm-prospect-checked": "2025-07-01",
        "crm-prospect-notes": "Synthetic browser test",
      };
      for (const [id, value] of Object.entries(fields)) window.document.getElementById(id).value = value;
      window.document.getElementById("crm-prospect-form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
      await wait(window, 25);

      let features = JSON.parse(window.localStorage.getItem(featureKey));
      assert.equal(features.prospects[0].status, "pending");
      assert.equal(features.prospects[0].match_contact_id, 123, "international and domestic UK phone formats are compared");
      assert.equal(features.prospects[0].email, fields["crm-prospect-email"]);
      assert.equal(features.prospects[0].phone2, fields["crm-prospect-phone2"]);
      assert.equal(features.prospects[0].address, fields["crm-prospect-address"]);
      assert.equal(features.prospects[0].source_checked_at, fields["crm-prospect-checked"]);
      assert.equal(JSON.parse(window.localStorage.getItem(localKey)).added.length, 0, "staging does not silently add a lead");

      window.document.querySelector("[data-prospect-add]").click();
      await wait(window, 100);
      features = JSON.parse(window.localStorage.getItem(featureKey));
      const store = JSON.parse(window.localStorage.getItem(localKey));
      assert.equal(features.prospects[0].status, "added");
      assert.equal(store.added.length, 1);
      assert.equal(store.added[0].phone2, fields["crm-prospect-phone2"], "secondary public phone is preserved when approved");
      assert.equal(store.added[0].tps_status, "Unscreened", "approval does not bypass manual screening");
      assert.ok(requests.some(({ url }) => url.includes("/auth/v1/user")));
    } finally {
      window.close();
    }
  });
});
