/**
 * Deliverability scan logic.
 * For each sender domain: SPF, DMARC, MX, DKIM heuristic.
 * Transparent scoring rubric and actionable fixes.
 */

import { Resolver } from "dns";
import { promisify } from "util";

const resolveTxt = promisify(new Resolver().resolveTxt.bind(new Resolver()));
const resolveMx = promisify(new Resolver().resolveMx.bind(new Resolver()));

export interface DomainCheck {
  domain: string;
  spf: { present: boolean; raw?: string; score: number; fix?: string };
  dmarc: { present: boolean; policy?: string; raw?: string; score: number; fix?: string };
  mx: { present: boolean; hosts?: string[]; score: number; fix?: string };
  dkim: { heuristicPresent: boolean; score: number; note: string };
  totalScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  recommendations: string[];
}

/**
 * DKIM heuristic: We cannot reliably verify DKIM without the selector.
 * We check for common DKIM-related TXT records (e.g. default._domainkey).
 * Documented as heuristic - not definitive.
 */
async function checkDkimHeuristic(domain: string): Promise<{ present: boolean; note: string }> {
  try {
    const selector = "default";
    const dkimName = `${selector}._domainkey.${domain}`;
    await resolveTxt(dkimName);
    return {
      present: true,
      note: "DKIM record found at default selector (heuristic - verify in your DNS)",
    };
  } catch {
    try {
      const selector = "selector1";
      await resolveTxt(`${selector}._domainkey.${domain}`);
      return {
        present: true,
        note: "DKIM record found at selector1 (heuristic - verify in your DNS)",
      };
    } catch {
      return {
        present: false,
        note: "DKIM cannot be verified without selector. Add DKIM record per your ESP instructions.",
      };
    }
  }
}

export async function scanDomain(domain: string): Promise<DomainCheck> {
  const recommendations: string[] = [];
  let spfScore = 0;
  let dmarcScore = 0;
  let mxScore = 0;
  let dkimScore = 0;

  // SPF
  let spfPresent = false;
  let spfRaw: string | undefined;
  try {
    const txt = await resolveTxt(domain);
    const spfRecord = txt.flat().find((r) => r.startsWith("v=spf1"));
    if (spfRecord) {
      spfPresent = true;
      spfRaw = spfRecord;
      spfScore = 25;
      if (spfRecord.includes("-all") || spfRecord.includes("~all")) {
        spfScore = 25;
      } else if (spfRecord.includes("?all") || spfRecord.includes("+all")) {
        recommendations.push("SPF: Use -all or ~all to reject/softfail unauthorized senders.");
        spfScore = 15;
      }
    } else {
      recommendations.push("SPF: Add a TXT record with v=spf1 include:... -all");
      spfScore = 0;
    }
  } catch {
    recommendations.push("SPF: Add a TXT record with v=spf1 include:... -all");
  }

  // DMARC
  let dmarcPresent = false;
  let dmarcPolicy: string | undefined;
  let dmarcRaw: string | undefined;
  try {
    const dmarcDomain = `_dmarc.${domain}`;
    const txt = await resolveTxt(dmarcDomain);
    const dmarcRecord = txt.flat().find((r) => r.startsWith("v=DMARC1"));
    if (dmarcRecord) {
      dmarcPresent = true;
      dmarcRaw = dmarcRecord;
      const pMatch = dmarcRecord.match(/p=(\w+)/);
      dmarcPolicy = pMatch?.[1] ?? "none";
      if (dmarcPolicy === "reject") dmarcScore = 25;
      else if (dmarcPolicy === "quarantine") dmarcScore = 20;
      else if (dmarcPolicy === "none") {
        dmarcScore = 10;
        recommendations.push("DMARC: Upgrade policy from p=none to p=quarantine or p=reject");
      }
    } else {
      recommendations.push("DMARC: Add _dmarc TXT record with v=DMARC1 p=... rua=...");
      dmarcScore = 0;
    }
  } catch {
    recommendations.push("DMARC: Add _dmarc TXT record with v=DMARC1 p=... rua=...");
  }

  // MX
  let mxPresent = false;
  let mxHosts: string[] = [];
  try {
    const mx = await resolveMx(domain);
    if (mx && mx.length > 0) {
      mxPresent = true;
      mxHosts = mx.map((m) => m.exchange).sort((a, b) => a.localeCompare(b));
      mxScore = 25;
    } else {
      recommendations.push("MX: Add MX records pointing to your mail server.");
      mxScore = 0;
    }
  } catch {
    recommendations.push("MX: Add MX records pointing to your mail server.");
  }

  // DKIM heuristic
  const dkimResult = await checkDkimHeuristic(domain);
  dkimScore = dkimResult.present ? 25 : 5;

  const totalScore = spfScore + dmarcScore + mxScore + dkimScore;
  let grade: "A" | "B" | "C" | "D" | "F" = "F";
  if (totalScore >= 90) grade = "A";
  else if (totalScore >= 75) grade = "B";
  else if (totalScore >= 60) grade = "C";
  else if (totalScore >= 40) grade = "D";

  return {
    domain,
    spf: {
      present: spfPresent,
      raw: spfRaw,
      score: spfScore,
      fix: spfPresent ? undefined : "Add SPF TXT record",
    },
    dmarc: {
      present: dmarcPresent,
      policy: dmarcPolicy,
      raw: dmarcRaw,
      score: dmarcScore,
      fix: dmarcPresent ? undefined : "Add DMARC _dmarc TXT record",
    },
    mx: {
      present: mxPresent,
      hosts: mxHosts.length > 0 ? mxHosts : undefined,
      score: mxScore,
      fix: mxPresent ? undefined : "Add MX records",
    },
    dkim: {
      heuristicPresent: dkimResult.present,
      score: dkimScore,
      note: dkimResult.note,
    },
    totalScore,
    grade,
    recommendations,
  };
}
