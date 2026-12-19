#!/usr/bin/env node
/*
 * One-time local-only export of the legacy static CRM dataset.
 * The source data must exist at crm/private-data/legacy/data.js (ignored by Git).
 * Optional: pass a JSON backup from the old CRM to include its local edits/notes.
 * Optional: provide crm/private-data/staged-prospects.json to include pending, source-dated review candidates.
 * Optional: provide crm/private-data/source-audit.json with source-linked findings and review-only proposals.
 * The source-audit sidecar is validated and carried into features.verifications / features.proposals.
 * This script never uploads anything and writes only under crm/private-data/.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const here = path.dirname(fileURLToPath(import.meta.url));
const crmRoot = path.resolve(here, "..");
const privateRoot = path.join(crmRoot, "private-data");
const sourcePath = path.join(privateRoot, "legacy", "data.js");
const outPath = path.join(privateRoot, "legacy-migration.json");

function emptyStore() {
  return { contacts: {}, notes: {}, added: [], deleted: {}, settings: {} };
}

async function readLegacyData() {
  let source;
  try {
    source = await fs.readFile(sourcePath, "utf8");
  } catch {
    throw new Error("Legacy source not found at crm/private-data/legacy/data.js. Use the original local checkout before its legacy files are removed, or export a full migration JSON from that copy.");
  }
  const chunks = new Map();
  const pattern = /window\.__DATA_PART(\d+)__\s*=\s*['"]([A-Za-z0-9+/=]+)['"]/g;
  let match;
  while ((match = pattern.exec(source))) chunks.set(Number(match[1]), match[2]);
  const indexes = Array.from(chunks.keys()).sort((a, b) => a - b);
  if (!indexes.length || indexes.some((index, offset) => index !== offset + 1)) {
    throw new Error("Legacy data bundle is incomplete; expected consecutively numbered data chunks.");
  }
  const compressed = Buffer.concat(indexes.map((index) => Buffer.from(chunks.get(index), "base64")));
  return JSON.parse(gunzipSync(compressed).toString("utf8"));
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

async function readStagedProspects() {
  const stagedPath = path.join(privateRoot, "staged-prospects.json");
  let prospects;
  try {
    prospects = JSON.parse(await fs.readFile(stagedPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw new Error(`Could not read local staged prospects: ${error.message}`);
  }
  if (!Array.isArray(prospects)) throw new Error("Local staged prospects must be a JSON array.");
  for (const prospect of prospects) {
    if (!prospect || typeof prospect !== "object" || !String(prospect.name || "").trim()) {
      throw new Error("Each staged prospect needs a business name.");
    }
    if (!/^https?:\/\//i.test(String(prospect.source_url || ""))) {
      throw new Error(`Staged prospect “${prospect.name}” needs an http(s) evidence URL.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(prospect.source_checked_at || ""))) {
      throw new Error(`Staged prospect “${prospect.name}” needs a YYYY-MM-DD source check date.`);
    }
    if (prospect.status !== "pending") {
      throw new Error(`Staged prospect “${prospect.name}” must remain pending review.`);
    }
  }
  return prospects;
}

const AUDIT_FIELDS = new Set(["identity", "trading_status", "trade", "area", "address", "phone", "phone2", "email", "website", "contact_person"]);
const AUDIT_STATUSES = new Set(["Verified", "Corroborated", "Unverified", "Missing", "Conflict"]);
const SOURCE_TYPES = new Set(["Business website", "Companies House", "Official council/register", "Trade body", "Independent directory", "Other"]);
const CONTACT_FIELDS = new Set(["name", "trade", "area", "address", "postcode", "phone", "phone2", "email", "website", "contact_person"]);

function validEvidenceUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

async function readSourceAudit(contacts) {
  const auditPath = path.join(privateRoot, "source-audit.json");
  let audit;
  try {
    audit = JSON.parse(await fs.readFile(auditPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return { findings: [], proposals: [] };
    throw new Error(`Could not read local source audit: ${error.message}`);
  }
  if (!audit || typeof audit !== "object" || audit.version !== 1 || !Array.isArray(audit.findings)) {
    throw new Error("Local source audit must be version 1 with a findings array.");
  }
  const contactIds = new Set(contacts.map((contact) => String(contact.id)));
  const ids = new Set();
  for (const finding of audit.findings) {
    const id = String(finding && finding.id || "");
    if (!finding || typeof finding !== "object" || !id || ids.has(id)) {
      throw new Error("Each source-audit finding needs a unique ID.");
    }
    ids.add(id);
    if (!contactIds.has(String(finding.contact_id))) {
      throw new Error(`Source-audit finding “${finding.id}” references an unknown contact.`);
    }
    if (!AUDIT_FIELDS.has(finding.field) || !AUDIT_STATUSES.has(finding.status)) {
      throw new Error(`Source-audit finding “${finding.id}” has an unsupported field or status.`);
    }
    if (!validEvidenceUrl(finding.source_url)) {
      throw new Error(`Source-audit finding “${finding.id}” needs a valid http(s) evidence URL.`);
    }
    if (typeof finding.checked_at !== "string" || !Number.isFinite(Date.parse(finding.checked_at))) {
      throw new Error(`Source-audit finding “${finding.id}” needs a valid checked_at timestamp.`);
    }
    if (typeof finding.observed_value !== "string" || typeof finding.notes !== "string") {
      throw new Error(`Source-audit finding “${finding.id}” needs string observed_value and notes fields.`);
    }
    if (!SOURCE_TYPES.has(finding.source_type)) {
      throw new Error(`Source-audit finding “${finding.id}” has an unsupported source_type.`);
    }
  }

  if (audit.proposals != null && !Array.isArray(audit.proposals)) {
    throw new Error("Local source-audit proposals must be an array.");
  }
  const proposals = audit.proposals || [];
  const findingById = new Map(audit.findings.map((finding) => [String(finding.id), finding]));
  const contactsById = new Map(contacts.map((contact) => [String(contact.id), contact]));
  for (const proposal of proposals) {
    const id = String(proposal && proposal.id || "");
    if (!proposal || typeof proposal !== "object" || !id || ids.has(id)) {
      throw new Error("Each source-audit proposal needs a unique ID.");
    }
    ids.add(id);
    if (!contactIds.has(String(proposal.contact_id)) || !CONTACT_FIELDS.has(proposal.field)) {
      throw new Error(`Source-audit proposal “${proposal.id}” references an unknown contact or unsupported field.`);
    }
    if (proposal.status !== "pending" || !validEvidenceUrl(proposal.source_url)) {
      throw new Error(`Source-audit proposal “${proposal.id}” must remain pending and include a valid evidence URL.`);
    }
    const finding = findingById.get(String(proposal.verification_id));
    if (!finding || String(finding.contact_id) !== String(proposal.contact_id) || finding.field !== proposal.field) {
      throw new Error(`Source-audit proposal “${proposal.id}” must reference a matching finding.`);
    }
    if (proposal.source_url !== finding.source_url) {
      throw new Error(`Source-audit proposal “${proposal.id}” must use its finding's evidence URL.`);
    }
    if (typeof proposal.previous_value !== "string" || typeof proposal.proposed_value !== "string" || !proposal.proposed_value.trim()) {
      throw new Error(`Source-audit proposal “${proposal.id}” needs string previous_value and a nonempty proposed_value.`);
    }
    const contact = contactsById.get(String(proposal.contact_id));
    if (String(contact[proposal.field] || "") !== proposal.previous_value) {
      throw new Error(`Source-audit proposal “${proposal.id}” is stale; its previous_value no longer matches the contact.`);
    }
    if (typeof proposal.created_at !== "string" || !Number.isFinite(Date.parse(proposal.created_at))) {
      throw new Error(`Source-audit proposal “${proposal.id}” needs a valid created_at timestamp.`);
    }
  }
  return { findings: audit.findings, proposals };
}

const legacy = await readLegacyData();
const stagedProspects = await readStagedProspects();
if (!Array.isArray(legacy.contacts) || !Array.isArray(legacy.audits)) {
  throw new Error("Legacy bundle is missing its contacts or website audits.");
}
const sourceAudit = await readSourceAudit(legacy.contacts);

let store = emptyStore();
const optionalBackupPath = process.argv[2];
if (optionalBackupPath) {
  const backup = JSON.parse(await fs.readFile(path.resolve(optionalBackupPath), "utf8"));
  store = normaliseStore(backup.store || backup);
}

const packageData = {
  version: 2,
  exported_at: new Date().toISOString(),
  contacts: legacy.contacts,
  audits: legacy.audits,
  insights: legacy.insights || { stats: [], sectors: [], keywords: [] },
  store,
  features: { version: 1, savedLists: [], verifications: sourceAudit.findings, proposals: sourceAudit.proposals, prospects: stagedProspects, leadOffers: {}, campaigns: [], importRuns: [], preferences: {} }
};

await fs.mkdir(privateRoot, { recursive: true });
await fs.writeFile(outPath, JSON.stringify(packageData, null, 2), { mode: 0o600 });
await fs.chmod(outPath, 0o600);
console.log(`Created local-only migration package: ${path.relative(process.cwd(), outPath)}`);
console.log(`Included ${packageData.contacts.length} contacts and ${packageData.audits.length} website/SEO audit rows.`);
console.log(`Included ${sourceAudit.findings.length} source-backed finding(s) and ${sourceAudit.proposals.length} pending change proposal(s).`);
const reviewedContacts = new Set(sourceAudit.findings.map((finding) => String(finding.contact_id))).size;
const coverage = packageData.contacts.length ? ((reviewedContacts / packageData.contacts.length) * 100).toFixed(1) : "0.0";
console.log(`Source-audit progress: ${reviewedContacts}/${packageData.contacts.length} legacy contacts have at least one field finding (${coverage}%); this is not a completed full audit.`);
console.log(`Included ${stagedProspects.length} pending prospect(s) for review; none were added to contacts.`);
console.log(optionalBackupPath ? "Included the supplied legacy local-store backup." : "No old browser backup supplied; local edits/notes must be restored separately if needed.");
console.log("This script does not contact Supabase. Import the JSON after signing into the new private CRM.");
