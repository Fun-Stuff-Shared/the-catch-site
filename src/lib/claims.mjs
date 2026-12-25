import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// A story's claim ledger (checks/claims/<subject>--<slug>.json): every fact the page states,
// with its status, scope and evidence. Pages cite claims; the claim carries its records.
const ledgers = new Map();

export function storyId(pageEvent) {
  return pageEvent.replace("/", "--");
}

export function ledger(story) {
  if (!ledgers.has(story)) {
    const path = join(process.cwd(), "checks/claims", `${story}.json`);
    ledgers.set(story, existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null);
  }
  return ledgers.get(story);
}

// A finding cites no record: its evidence is that of the claims it rests on, each passage naming them.
export function claimEvidence(claims, claim) {
  if (claim.status !== "finding") return (claim.evidence ?? []).map((e) => ({ ...e, claims: [claim.id] }));
  const found = [];
  for (const id of claim.rests_on) {
    const base = claims.find((c) => c.id === id);
    if (!base) throw new Error(`claim_unknown:${claim.id}:${id}`);
    for (const e of base.evidence ?? []) {
      const same = found.find((f) => f.record === e.record && f.passage === e.passage);
      if (same) same.claims.push(id);
      else found.push({ ...e, claims: [claim.id, id] });
    }
  }
  return found;
}

export function claim(story, id) {
  const claims = ledger(story)?.claims;
  const found = claims?.find((c) => c.id === id);
  if (!found) throw new Error(`claim_unknown:${story}:${id}`);
  return { ...found, evidence: claimEvidence(claims, found) };
}
