// server/app.ts
import express from "express";
import { GoogleGenAI as GoogleGenAI3, ThinkingLevel as ThinkingLevel2, Type as Type3 } from "@google/genai";
import dotenv from "dotenv";

// server/scamEngine.ts
import { Type } from "@google/genai";

// server/urlAnalyzer.ts
import dns from "node:dns/promises";
import net from "node:net";
var URL_SHORTENERS = /* @__PURE__ */ new Set([
  "bit.ly",
  "tinyurl.com",
  "goo.gl",
  "t.co",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "ow.ly",
  "tiny.cc",
  "buff.ly",
  "rebrand.ly",
  "short.io",
  "bl.ink",
  "s.id",
  "v.gd",
  "t.ly",
  "clck.ru",
  "bit.do"
]);
var SUSPICIOUS_TLDS = /* @__PURE__ */ new Set([
  "online",
  "site",
  "xyz",
  "top",
  "click",
  "icu",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "vip",
  "buzz",
  "work",
  "club",
  "live",
  "rest",
  "cfd",
  "sbs",
  "monster",
  "shop",
  "loan"
]);
var TRUSTED_BRANDS = [
  {
    brand: "SBI",
    keywords: ["sbi", "onlinesbi", "yonosbi"],
    officialDomains: ["sbi.co.in", "onlinesbi.sbi", "onlinesbi.sbi.co.in", "bank.sbi"]
  },
  {
    brand: "HDFC Bank",
    keywords: ["hdfc", "hdfcbank"],
    officialDomains: ["hdfcbank.com", "hdfc.com"]
  },
  {
    brand: "ICICI Bank",
    keywords: ["icici", "icicibank"],
    officialDomains: ["icicibank.com"]
  },
  {
    brand: "Axis Bank",
    keywords: ["axisbank", "axis-bank", "axis-kyc", "axis-login"],
    officialDomains: ["axisbank.com"]
  },
  {
    brand: "Kotak Bank",
    keywords: ["kotak", "kotakbank"],
    officialDomains: ["kotak.com", "kotakbank.com"]
  },
  {
    brand: "PNB (Punjab National Bank)",
    keywords: ["pnbindia", "pnb-bank", "pnb-kyc", "pnb-netbanking"],
    officialDomains: ["pnbindia.in", "netpnb.com"]
  },
  {
    brand: "Bank of Baroda",
    keywords: ["bankofbaroda", "bobworld", "bobibanking"],
    officialDomains: ["bankofbaroda.in", "bobibanking.com"]
  },
  {
    brand: "Canara Bank",
    keywords: ["canarabank"],
    officialDomains: ["canarabank.com"]
  },
  {
    brand: "Union Bank of India",
    keywords: ["unionbankofindia", "unionbank-kyc"],
    officialDomains: ["unionbankofindia.co.in"]
  },
  {
    brand: "IDFC FIRST Bank",
    keywords: ["idfcfirst", "idfc-bank"],
    officialDomains: ["idfcfirstbank.com"]
  },
  {
    brand: "Yes Bank",
    keywords: ["yesbank"],
    officialDomains: ["yesbank.in"]
  },
  {
    brand: "IndusInd Bank",
    keywords: ["indusind"],
    officialDomains: ["indusind.com"]
  },
  {
    brand: "Paytm",
    keywords: ["paytm"],
    officialDomains: ["paytm.com", "paytmbank.com"]
  },
  {
    brand: "PhonePe",
    keywords: ["phonepe"],
    officialDomains: ["phonepe.com"]
  },
  {
    brand: "Google / GPay",
    keywords: ["google", "gpay"],
    officialDomains: ["google.com", "google.co.in", "pay.google.com", "accounts.google.com", "meet.google.com", "docs.google.com"]
  },
  {
    brand: "PayPal",
    keywords: ["paypal"],
    officialDomains: ["paypal.com", "paypal.me"]
  },
  {
    brand: "Amazon",
    keywords: ["amazon"],
    officialDomains: ["amazon.in", "amazon.com", "amzn.in", "amzn.to"]
  },
  {
    brand: "Flipkart",
    keywords: ["flipkart"],
    officialDomains: ["flipkart.com"]
  },
  {
    brand: "Income Tax / Gov India",
    keywords: ["incometax", "efiling", "uidai", "aadhaar", "epfo", "parivahan", "indiapost", "npci", "rbi"],
    officialDomains: [
      "incometax.gov.in",
      "incometaxindia.gov.in",
      "uidai.gov.in",
      "epfindia.gov.in",
      "parivahan.gov.in",
      "indiapost.gov.in",
      "npci.org.in",
      "rbi.org.in",
      "cybercrime.gov.in"
    ]
  },
  {
    brand: "Microsoft",
    keywords: ["microsoft", "outlook", "office365"],
    officialDomains: ["microsoft.com", "live.com", "outlook.com", "office.com"]
  },
  {
    brand: "Apple",
    keywords: ["apple", "icloud"],
    officialDomains: ["apple.com", "icloud.com"]
  },
  {
    brand: "WhatsApp",
    keywords: ["whatsapp"],
    officialDomains: ["whatsapp.com", "wa.me"]
  },
  {
    brand: "Netflix",
    keywords: ["netflix"],
    officialDomains: ["netflix.com"]
  },
  {
    brand: "DHL / BlueDart / Courier",
    keywords: ["dhl", "bluedart", "fedex", "delhivery"],
    officialDomains: ["dhl.com", "bluedart.com", "fedex.com", "delhivery.com"]
  },
  {
    brand: "Instagram",
    keywords: ["instagram", "insta"],
    officialDomains: ["instagram.com", "instagr.am"]
  },
  {
    brand: "Facebook / Meta",
    keywords: ["facebook", "fbpay", "meta"],
    officialDomains: ["facebook.com", "fb.com", "meta.com", "messenger.com"]
  },
  {
    brand: "Telegram",
    keywords: ["telegram"],
    officialDomains: ["telegram.org"]
  },
  {
    brand: "YouTube",
    keywords: ["youtube"],
    officialDomains: ["youtube.com", "youtu.be"]
  },
  {
    brand: "Snapchat",
    keywords: ["snapchat"],
    officialDomains: ["snapchat.com"]
  },
  {
    brand: "Gaming Platforms (Steam/Roblox/FreeFire/BGMI/Valorant/Krafton/Discord)",
    keywords: [
      "steam",
      "steamcommunity",
      "roblox",
      "freefire",
      "garena",
      "bgmi",
      "pubg",
      "krafton",
      "valorant",
      "riot",
      "riotgames",
      "supercell",
      "epicgames",
      "fortnite",
      "codashop",
      "unipin",
      "discord"
    ],
    officialDomains: [
      "steampowered.com",
      "steamcommunity.com",
      "roblox.com",
      "ff.garena.com",
      "garena.com",
      "battlegroundsmobileindia.com",
      "krafton.com",
      "pubgmobile.com",
      "playvalorant.com",
      "riotgames.com",
      "supercell.com",
      "epicgames.com",
      "fortnite.com",
      "codashop.com",
      "unipin.com",
      "discord.com"
    ]
  },
  {
    brand: "Online Shopping (Myntra/Meesho/OLX/Nykaa/Ajio)",
    keywords: ["myntra", "meesho", "olx", "nykaa", "ajio"],
    officialDomains: ["myntra.com", "meesho.com", "olx.in", "nykaa.com", "ajio.com"]
  },
  {
    brand: "Job Portals (LinkedIn/Naukri/Indeed/Internshala)",
    keywords: ["linkedin", "naukri", "indeed", "internshala"],
    officialDomains: ["linkedin.com", "naukri.com", "indeed.com", "internshala.com"]
  },
  {
    brand: "AI Services (OpenAI / ChatGPT)",
    keywords: ["openai", "chatgpt"],
    officialDomains: ["openai.com", "chatgpt.com"]
  }
];
var GENERAL_TRUSTED_SUFFIXES = [
  ".edu",
  ".edu.in",
  ".ac.in",
  ".gov.in",
  ".nic.in",
  ".org.in",
  ".gov"
];
var GENERAL_TRUSTED_DOMAINS = /* @__PURE__ */ new Set([
  "github.com",
  "coursera.org",
  "nptel.ac.in",
  "swayam.gov.in",
  "zoom.us",
  "teams.microsoft.com",
  "youtube.com",
  "youtu.be",
  "wikipedia.org"
]);
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}
function normalizeLookalikes(input) {
  return input.toLowerCase().replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/rn/g, "m").replace(/vv/g, "w");
}
function getRegistrableDomain(hostname) {
  const parts = hostname.toLowerCase().split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const lastTwo = parts.slice(-2).join(".");
  const twoLevelSuffixes = /* @__PURE__ */ new Set(["co.in", "gov.in", "ac.in", "edu.in", "org.in", "nic.in", "co.uk", "org.uk", "com.au"]);
  if (twoLevelSuffixes.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return lastTwo;
}
function isOfficialMatch(hostname, officialDomains) {
  const host = hostname.toLowerCase();
  return officialDomains.some((dom) => host === dom || host.endsWith(`.${dom}`));
}
function isGeneralTrustedDomain(hostname) {
  const host = hostname.toLowerCase();
  if (GENERAL_TRUSTED_DOMAINS.has(host)) return true;
  for (const dom of GENERAL_TRUSTED_DOMAINS) {
    if (host.endsWith(`.${dom}`)) return true;
  }
  return GENERAL_TRUSTED_SUFFIXES.some((suffix) => host.endsWith(suffix));
}
function extractRawUrls(text) {
  const results = /* @__PURE__ */ new Set();
  const protocolMatches = text.match(/https?:\/\/[^\s<>"')\]}]+/gi) || [];
  for (const m of protocolMatches) {
    results.add(m.replace(/[.,;!?]+$/, ""));
  }
  const bareMatches = text.match(/(?:^|[\s(])((?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s<>"')\]}]*)?)/g) || [];
  for (const raw of bareMatches) {
    const cleaned = raw.trim().replace(/^[(]+/, "").replace(/[.,;!?)}\]]+$/, "");
    if (!cleaned || cleaned.includes("@")) continue;
    const lowerCleaned = cleaned.toLowerCase();
    if (/\.(apk|exe|pdf|jpg|jpeg|png|zip|doc|docx|txt)$/i.test(lowerCleaned) && !lowerCleaned.includes("/")) {
      continue;
    }
    const alreadyCovered = Array.from(results).some((existing) => existing.toLowerCase().includes(lowerCleaned));
    if (!alreadyCovered) {
      const domainPart = lowerCleaned.split("/")[0];
      const tld = domainPart.split(".").pop() || "";
      if (/^[a-z]{2,12}$/.test(tld) && domainPart.includes(".")) {
        results.add(cleaned);
      }
    }
  }
  return Array.from(results);
}
async function checkGoogleSafeBrowsing(urls) {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY || process.env.SAFE_BROWSING_API_KEY;
  const matchesByUrl = /* @__PURE__ */ new Map();
  if (!apiKey || urls.length === 0) {
    return { available: false, matchesByUrl };
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3e3);
    const response = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          client: {
            clientId: "cybershield-analyzer",
            clientVersion: "2.0.0"
          },
          threatInfo: {
            threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: urls.slice(0, 10).map((url) => ({ url }))
          }
        })
      }
    ).finally(() => clearTimeout(timer));
    if (!response.ok) {
      return { available: false, matchesByUrl };
    }
    const data = await response.json();
    for (const match of data.matches || []) {
      const matchedUrl = match.threat?.url;
      const threatType = match.threatType || "THREAT";
      if (matchedUrl) {
        const list = matchesByUrl.get(matchedUrl) || [];
        list.push(threatType);
        matchesByUrl.set(matchedUrl, list);
      }
    }
    return { available: true, matchesByUrl };
  } catch {
    return { available: false, matchesByUrl };
  }
}
function isPrivateOrReservedIp(ip) {
  const cleanIp = ip.replace(/^::ffff:/i, "");
  if (net.isIPv4(cleanIp)) {
    const octets = cleanIp.split(".").map(Number);
    if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = octets;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1" || lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("ff")) {
      return true;
    }
    return false;
  }
  return true;
}
async function isSafePublicTargetUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
      return false;
    }
    if (net.isIP(host)) {
      return !isPrivateOrReservedIp(host);
    }
    const resolved = await dns.lookup(host, { all: true, verbatim: true });
    if (!resolved || resolved.length === 0) return false;
    return resolved.every((rec) => !isPrivateOrReservedIp(rec.address));
  } catch {
    return false;
  }
}
async function traceRedirectsSafely(startUrl) {
  const chain = [startUrl];
  let current = startUrl;
  const maxHops = 4;
  const deadline = Date.now() + 2400;
  for (let hop = 0; hop < maxHops; hop++) {
    const remaining = deadline - Date.now();
    if (remaining <= 200) break;
    const safeTarget = await isSafePublicTargetUrl(current);
    if (!safeTarget) {
      return { chain, finalUrl: null, resolved: false };
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), Math.min(1200, remaining));
      const resp = await fetch(current, {
        method: "HEAD",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "CyberShield-URL-Inspector/2.0"
        }
      }).finally(() => clearTimeout(timer));
      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get("location");
        if (!loc) break;
        const nextUrl = new URL(loc, current).toString();
        if (chain.includes(nextUrl)) break;
        chain.push(nextUrl);
        current = nextUrl;
        continue;
      }
      if (chain.length > 1) {
        return { chain, finalUrl: current, resolved: true };
      }
      return { chain, finalUrl: null, resolved: false };
    } catch {
      return {
        chain,
        finalUrl: chain.length > 1 ? chain[chain.length - 1] : null,
        resolved: false
      };
    }
  }
  return {
    chain,
    finalUrl: chain.length > 1 ? chain[chain.length - 1] : null,
    resolved: chain.length > 1
  };
}
function extractEmbeddedRedirectTarget(parsed) {
  const redirectKeys = /* @__PURE__ */ new Set([
    "redirect",
    "redirect_uri",
    "redirect_url",
    "url",
    "next",
    "target",
    "dest",
    "destination",
    "to",
    "goto",
    "r",
    "u",
    "continue"
  ]);
  for (const [key, val] of parsed.searchParams.entries()) {
    if (redirectKeys.has(key.toLowerCase()) && val) {
      const trimmed = val.trim();
      if (/^https?:\/\//i.test(trimmed) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(trimmed)) {
        return trimmed;
      }
    }
  }
  return void 0;
}
function evaluateStaticUrlFeatures(rawUrl) {
  const flags = [];
  const hasExplicitProtocol = /^https?:\/\//i.test(rawUrl);
  const normalizedCandidate = hasExplicitProtocol ? rawUrl : `https://${rawUrl}`;
  let parsed = null;
  try {
    parsed = new URL(normalizedCandidate);
  } catch {
    parsed = null;
  }
  if (!parsed || !parsed.hostname || !parsed.hostname.includes(".")) {
    flags.push("invalid_url");
    return {
      flags,
      finding: {
        rawUrl,
        normalizedUrl: rawUrl,
        hostname: "",
        protocol: "unknown",
        isValidFormat: false,
        isShortener: false,
        isIpAddress: false,
        isPunycode: false,
        hasCredentialAtSymbol: rawUrl.includes("@"),
        hasDangerousExtension: /\.apk(\?|$)/i.test(rawUrl),
        hasSuspiciousParamsOrPath: false,
        hasCredentialHarvestingPath: false,
        hasGenericBankPhishCue: false,
        hasFakePrizeSlug: false,
        hasRedirectParam: false,
        isOfficialTrustedDomain: false,
        hasSuspiciousTld: false,
        liveReputation: "unverified",
        liveThreatTypes: [],
        scoreContribution: 35
      }
    };
  }
  const hostname = parsed.hostname.toLowerCase();
  const protocol = hasExplicitProtocol ? parsed.protocol === "http:" ? "http:" : "https:" : "unknown";
  const registrable = getRegistrableDomain(hostname);
  const tld = hostname.split(".").pop() || "";
  const isShortener = URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(registrable);
  const isIpAddress = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  const isPunycode = hostname.includes("xn--");
  const hasCredentialAtSymbol = Boolean(parsed.username || parsed.password || rawUrl.includes("@"));
  const fullLower = `${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();
  const hasDangerousExtension = /\.(apk|exe|scr|bat|msi)(\?|$|\/)/i.test(parsed.pathname);
  const hasSuspiciousTld = SUSPICIOUS_TLDS.has(tld);
  const embeddedRedirectTarget = extractEmbeddedRedirectTarget(parsed);
  const hasRedirectParam = Boolean(embeddedRedirectTarget) || /(^|\/)(redirect|redir|go|out|away|jump)(\/|$)/i.test(parsed.pathname);
  const hasCredentialHarvestingPath = /(\b|\/|-|_)(password|passcode|credentials?|banking-?credentials?|otp|one-?time-?password|cvv|mpin|atm-?pin|pin-?verify|seed-?phrase|wallet-?connect|card-?(?:details|update|verify)|netbanking-?(?:login|verify|auth))(\b|\/|-|_|=)/i.test(
    `${parsed.pathname}${parsed.search}`
  );
  const hasSuspiciousParamsOrPath = hasCredentialHarvestingPath || /(verify|kyc|suspend|blocked|dispute|auth_token|login|signin|sign-in|update-pan|refund|claim|otp=|pin=|cvv=|redirect=http|giveaway|free-?diamonds|free-?uc|free-?robux|free-?coins|robux|v-?bucks|airdrop|redeem|top-?up|tournament|ban-?appeal|steamguard|skins|esports|royal-?pass|battle-?pass|blue-?tick|verify-?badge|sponsorship|collab|marketplace|offer-?letter|registration-?fee|job-?offer|deepfake)/i.test(
    fullLower
  );
  let isOfficialTrustedDomain = isGeneralTrustedDomain(hostname);
  let impersonatedBrand;
  let impersonationReason;
  for (const entry of TRUSTED_BRANDS) {
    if (isOfficialMatch(hostname, entry.officialDomains)) {
      isOfficialTrustedDomain = true;
      break;
    }
    const subdomainPart = hostname.slice(0, Math.max(0, hostname.length - registrable.length)).replace(/\.$/, "");
    if (subdomainPart) {
      const subContainsOfficialOrBrand = entry.officialDomains.some((dom) => subdomainPart.includes(dom.split(".")[0])) || entry.keywords.some((kw) => kw.length >= 3 && subdomainPart.includes(kw));
      if (subContainsOfficialOrBrand) {
        impersonatedBrand = entry.brand;
        impersonationReason = "misleading_subdomain";
        break;
      }
    }
    const regWithoutTld = registrable.split(".")[0];
    const hostNormalized = normalizeLookalikes(regWithoutTld);
    const hasBrandKw = entry.keywords.some((kw) => regWithoutTld.includes(kw) || hostNormalized.includes(kw));
    if (hasBrandKw) {
      const exactMatchToOfficialLabel = entry.officialDomains.some((dom) => dom.split(".")[0] === regWithoutTld);
      if (!exactMatchToOfficialLabel) {
        impersonatedBrand = entry.brand;
        impersonationReason = regWithoutTld !== hostNormalized ? "typosquatting" : "brand_keyword_abuse";
        break;
      }
    }
    const labelTokens = regWithoutTld.split("-").filter((tok) => tok.length >= 4);
    for (const dom of entry.officialDomains) {
      const officialLabel = getRegistrableDomain(dom).split(".")[0];
      if (officialLabel.length >= 5) {
        const distRaw = levenshtein(regWithoutTld, officialLabel);
        const distNorm = levenshtein(hostNormalized, officialLabel);
        if (distRaw > 0 && distRaw <= 2 || distNorm <= 1 && regWithoutTld !== officialLabel) {
          impersonatedBrand = entry.brand;
          impersonationReason = "typosquatting";
          break;
        }
        for (const tok of labelTokens) {
          const tokNorm = normalizeLookalikes(tok);
          const tokDistRaw = levenshtein(tok, officialLabel);
          const tokDistNorm = levenshtein(tokNorm, officialLabel);
          if (officialLabel.length >= 6 && tokDistRaw > 0 && tokDistRaw <= 1 || tokDistNorm <= 1 && tok !== officialLabel && tokNorm !== tok) {
            impersonatedBrand = entry.brand;
            impersonationReason = "typosquatting";
            break;
          }
        }
        if (impersonatedBrand) break;
      }
    }
    if (impersonatedBrand) break;
  }
  const hasGenericBankPhishCue = !isOfficialTrustedDomain && /\b(netbanking|ebanking|internet-?banking|bank-?login|bank-?verify|bank-?kyc|banking-?(?:portal|update|verify|security|credentials)|kyc-?(?:portal|update|verify))\b/i.test(
    fullLower
  ) && (/(\b|\/|-)(login|signin|auth|verify|kyc|update|password|otp|credentials)/i.test(fullLower) || hasSuspiciousTld || protocol === "http:");
  const hasFakePrizeSlug = !isOfficialTrustedDomain && /(\b|\/|-)(lucky-?draw|prize-?(?:claim|money|win|winner)|winner-?(?:claim|reward|prize)|reward-?(?:claim|bonus|cash)|jackpot|spin-?(?:and-)?win|bumper-?prize|kbc-?(?:lottery|winner)|claim-?(?:prize|reward|iphone))/i.test(
    fullLower
  );
  let urlScore = 0;
  if (protocol === "http:") {
    flags.push("http_insecure");
    urlScore += 12;
  } else if (protocol === "https:") {
    flags.push("https_not_proof");
  }
  if (isIpAddress) {
    flags.push("ip_url");
    urlScore += 48;
  }
  if (hasCredentialAtSymbol) {
    flags.push("credential_at_url");
    urlScore += 55;
  }
  if (isPunycode) {
    flags.push("punycode_url");
    urlScore += 42;
  }
  if (hasDangerousExtension) {
    flags.push("dangerous_apk_url");
    urlScore += 58;
  }
  if (impersonatedBrand) {
    if (impersonationReason === "misleading_subdomain") {
      flags.push("misleading_subdomain");
      urlScore += 55;
    } else if (impersonationReason === "typosquatting") {
      flags.push("typosquatting");
      urlScore += 58;
    } else {
      flags.push("brand_impersonation");
      urlScore += 48;
    }
  }
  if (!isOfficialTrustedDomain && hasCredentialHarvestingPath) {
    flags.push("credential_harvest_url");
    urlScore += 62;
  }
  if (hasGenericBankPhishCue) {
    flags.push("generic_bank_phish_url");
    urlScore += 54;
  }
  if (hasFakePrizeSlug) {
    flags.push("fake_prize_url");
    urlScore += 52;
  }
  if (isShortener) {
    flags.push("shortened_url");
    urlScore += 28;
  }
  if (hasRedirectParam && !isOfficialTrustedDomain) {
    flags.push("open_redirect_param");
    urlScore += 22;
  }
  const isUnverifiedSocialInvite = hostname === "t.me" || hostname === "telegram.me" || hostname === "chat.whatsapp.com" || hostname === "discord.gg";
  if (isUnverifiedSocialInvite) {
    isOfficialTrustedDomain = false;
    flags.push("suspicious_params");
    urlScore += 24;
  }
  if (!isOfficialTrustedDomain && hasSuspiciousParamsOrPath && !hasCredentialHarvestingPath) {
    flags.push("suspicious_params");
    urlScore += 18;
  }
  if (!isOfficialTrustedDomain && hasSuspiciousTld) {
    flags.push("suspicious_tld");
    urlScore += 18;
  }
  return {
    flags,
    finding: {
      rawUrl,
      normalizedUrl: normalizedCandidate,
      hostname,
      protocol,
      isValidFormat: true,
      isShortener,
      isIpAddress,
      isPunycode,
      hasCredentialAtSymbol,
      hasDangerousExtension,
      hasSuspiciousParamsOrPath,
      hasCredentialHarvestingPath,
      hasGenericBankPhishCue,
      hasFakePrizeSlug,
      hasRedirectParam,
      embeddedRedirectTarget,
      redirectStatus: isShortener || hasRedirectParam ? "unverified" : "none",
      impersonatedBrand,
      impersonationReason,
      isOfficialTrustedDomain,
      hasSuspiciousTld,
      liveReputation: "unverified",
      liveThreatTypes: [],
      scoreContribution: Math.min(90, urlScore)
    }
  };
}
async function analyzeUrlsInText(text, options = {}) {
  const rawUrls = extractRawUrls(text);
  const findings = [];
  const flagsSet = /* @__PURE__ */ new Set();
  const resolvedDestinations = [];
  const normalizedValidUrlsForLiveCheck = [];
  for (const rawUrl of rawUrls) {
    const { finding, flags } = evaluateStaticUrlFeatures(rawUrl);
    flags.forEach((f) => flagsSet.add(f));
    if (finding.embeddedRedirectTarget) {
      const targetEval = evaluateStaticUrlFeatures(finding.embeddedRedirectTarget);
      targetEval.flags.forEach((f) => flagsSet.add(f));
      if (!targetEval.finding.isOfficialTrustedDomain) {
        finding.scoreContribution = Math.min(
          92,
          Math.max(finding.scoreContribution, targetEval.finding.scoreContribution + 12)
        );
        if (targetEval.finding.impersonatedBrand && !finding.impersonatedBrand) {
          finding.impersonatedBrand = targetEval.finding.impersonatedBrand;
          finding.impersonationReason = targetEval.finding.impersonationReason;
        }
        if (targetEval.finding.hasCredentialHarvestingPath) finding.hasCredentialHarvestingPath = true;
        if (targetEval.finding.hasGenericBankPhishCue) finding.hasGenericBankPhishCue = true;
        if (targetEval.finding.hasFakePrizeSlug) finding.hasFakePrizeSlug = true;
      }
      finding.resolvedDestinationUrl = targetEval.finding.normalizedUrl;
      finding.redirectStatus = targetEval.finding.isOfficialTrustedDomain ? "resolved_official" : targetEval.finding.scoreContribution >= 45 ? "resolved_malicious" : "resolved_external";
      resolvedDestinations.push(targetEval.finding.normalizedUrl);
    }
    if (finding.isValidFormat && !finding.isOfficialTrustedDomain) {
      normalizedValidUrlsForLiveCheck.push(finding.normalizedUrl);
    }
    findings.push(finding);
  }
  if (!options.skipLiveCheck) {
    for (const finding of findings) {
      if (!finding.isValidFormat) continue;
      if ((finding.isShortener || finding.hasRedirectParam) && !finding.embeddedRedirectTarget) {
        const trace = await traceRedirectsSafely(finding.normalizedUrl);
        finding.redirectChain = trace.chain;
        if (trace.resolved && trace.finalUrl) {
          finding.resolvedDestinationUrl = trace.finalUrl;
          resolvedDestinations.push(trace.finalUrl);
          const destEval = evaluateStaticUrlFeatures(trace.finalUrl);
          destEval.flags.forEach((f) => flagsSet.add(f));
          if (destEval.finding.isOfficialTrustedDomain) {
            finding.redirectStatus = "resolved_official";
          } else if (destEval.finding.scoreContribution >= 45 || Boolean(destEval.finding.impersonatedBrand) || destEval.finding.hasCredentialHarvestingPath || destEval.finding.hasGenericBankPhishCue || destEval.finding.hasFakePrizeSlug || destEval.finding.hasDangerousExtension) {
            finding.redirectStatus = "resolved_malicious";
            finding.scoreContribution = Math.min(94, Math.max(finding.scoreContribution, destEval.finding.scoreContribution + 10));
            if (destEval.finding.impersonatedBrand) {
              finding.impersonatedBrand = destEval.finding.impersonatedBrand;
              finding.impersonationReason = destEval.finding.impersonationReason;
            }
            if (destEval.finding.hasCredentialHarvestingPath) finding.hasCredentialHarvestingPath = true;
            if (destEval.finding.hasGenericBankPhishCue) finding.hasGenericBankPhishCue = true;
            if (destEval.finding.hasFakePrizeSlug) finding.hasFakePrizeSlug = true;
            if (destEval.finding.hasDangerousExtension) finding.hasDangerousExtension = true;
          } else {
            finding.redirectStatus = "resolved_external";
            finding.scoreContribution = Math.min(90, Math.max(finding.scoreContribution, destEval.finding.scoreContribution + 14));
            normalizedValidUrlsForLiveCheck.push(trace.finalUrl);
          }
        } else {
          finding.redirectStatus = "unverified";
          flagsSet.add("unverified_redirect");
        }
      }
    }
  } else {
    for (const finding of findings) {
      if (finding.isShortener || finding.hasRedirectParam && !finding.resolvedDestinationUrl) {
        flagsSet.add("unverified_redirect");
      }
    }
  }
  let liveCheckAttempted = false;
  let liveCheckAvailable = false;
  let liveThreatDetected = false;
  if (!options.skipLiveCheck && normalizedValidUrlsForLiveCheck.length > 0) {
    liveCheckAttempted = true;
    const uniqueLiveUrls = Array.from(new Set(normalizedValidUrlsForLiveCheck));
    const liveResult = await checkGoogleSafeBrowsing(uniqueLiveUrls);
    liveCheckAvailable = liveResult.available;
    for (const finding of findings) {
      if (!finding.isValidFormat || finding.isOfficialTrustedDomain) continue;
      if (!liveResult.available) {
        finding.liveReputation = "unverified";
        flagsSet.add("live_unverified");
      } else {
        const directThreats = liveResult.matchesByUrl.get(finding.normalizedUrl) || [];
        const destThreats = finding.resolvedDestinationUrl ? liveResult.matchesByUrl.get(finding.resolvedDestinationUrl) || [] : [];
        const threats = Array.from(/* @__PURE__ */ new Set([...directThreats, ...destThreats]));
        if (threats.length > 0) {
          finding.liveReputation = "malicious";
          finding.liveThreatTypes = threats;
          finding.scoreContribution = Math.max(finding.scoreContribution, 88);
          liveThreatDetected = true;
          flagsSet.add("live_threat_match");
        } else {
          finding.liveReputation = "clean_verified";
        }
      }
    }
  } else if (findings.some((f) => f.isValidFormat && !f.isOfficialTrustedDomain)) {
    flagsSet.add("live_unverified");
  }
  const totalUrlScore = findings.reduce(
    (max, f) => Math.max(max, f.scoreContribution),
    0
  );
  const hasMaliciousUrl = findings.some(
    (f) => f.liveReputation === "malicious" || Boolean(f.impersonatedBrand) || f.isIpAddress || f.hasCredentialAtSymbol || f.isPunycode || f.hasDangerousExtension || f.hasCredentialHarvestingPath || f.hasGenericBankPhishCue || f.hasFakePrizeSlug || f.redirectStatus === "resolved_malicious" || f.scoreContribution >= 45
  );
  const hasShortenedUrl = findings.some((f) => f.isShortener);
  const hasOfficialDomainOnly = findings.length > 0 && findings.every((f) => f.isValidFormat && f.isOfficialTrustedDomain);
  const hasUnverifiedExternalUrl = findings.some(
    (f) => f.isValidFormat && !f.isOfficialTrustedDomain && f.liveReputation === "unverified"
  );
  const hasUnverifiedRedirect = findings.some(
    (f) => f.redirectStatus === "unverified" || f.redirectStatus === "resolved_external" || f.isShortener && f.redirectStatus !== "resolved_official"
  );
  return {
    urlsFound: rawUrls,
    findings,
    totalUrlScore,
    hasMaliciousUrl,
    hasShortenedUrl,
    hasOfficialDomainOnly,
    hasUnverifiedExternalUrl,
    hasUnverifiedRedirect,
    resolvedDestinations: Array.from(new Set(resolvedDestinations)),
    liveCheckAttempted,
    liveCheckAvailable,
    liveThreatDetected,
    flags: Array.from(flagsSet)
  };
}

// server/languageUtils.ts
var LANGUAGE_CATALOG = {
  en: { code: "en", name: "English", nativeName: "English", bcp47: "en-US", ttsCode: "en", rtl: false },
  kn: { code: "kn", name: "Kannada", nativeName: "\u0C95\u0CA8\u0CCD\u0CA8\u0CA1", bcp47: "kn-IN", ttsCode: "kn", rtl: false },
  hi: { code: "hi", name: "Hindi", nativeName: "\u0939\u093F\u0928\u094D\u0926\u0940", bcp47: "hi-IN", ttsCode: "hi", rtl: false }
};
function getLanguageInfo(code, confidence = "high") {
  const norm = (code || "en").toLowerCase().split("-")[0].trim();
  const key = norm === "kn" || norm === "hi" ? norm : "en";
  return { ...LANGUAGE_CATALOG[key], confidence };
}
function detectLanguageFromText(text, fallbackCode = "en") {
  const cleaned = text.replace(/https?:\/\/\S+/gi, " ").replace(/\b[a-z0-9.-]+\.[a-z]{2,}(?:\/\S*)?/gi, " ").replace(/\S+@\S+/g, " ").replace(/\d+/g, " ").trim();
  const safeFallback = fallbackCode === "kn" || fallbackCode === "hi" ? fallbackCode : "en";
  if (!cleaned) {
    return getLanguageInfo(safeFallback, "fallback");
  }
  const knCount = (cleaned.match(/[\u0C80-\u0CFF]/g) || []).length;
  const hiCount = (cleaned.match(/[\u0900-\u097F]/g) || []).length;
  if (knCount >= 2 && knCount >= hiCount) {
    return getLanguageInfo("kn", "high");
  }
  if (hiCount >= 2) {
    return getLanguageInfo("hi", "high");
  }
  if (/[a-zA-Z]{2,}/.test(cleaned)) {
    return getLanguageInfo(fallbackCode === "auto" ? "en" : safeFallback, "medium");
  }
  return getLanguageInfo(safeFallback, "fallback");
}
function getLocalizedScamCopy(langCode) {
  const norm = (langCode || "en").toLowerCase().split("-")[0];
  const baseKey = norm === "kn" || norm === "hi" ? norm : "en";
  const DICT = {
    en: {
      verdicts: {
        safeIndicators: "Safe Indicators",
        suspicious: "Suspicious",
        highRisk: "High Risk",
        uncertain: "Uncertain \u2013 Needs Verification"
      },
      labels: {
        detectedLanguage: "Detected Language",
        riskScore: "Risk Score",
        whySuspicious: "Why It Looks This Way",
        warningSigns: "Detected Warning Signs",
        safeIndicatorsObserved: "Safe Indicators Observed",
        safetySuggestions: "Safety Suggestions",
        listenToResult: "Listen to Result",
        stopListening: "Stop Audio",
        pauseListening: "Pause",
        resumeListening: "Resume",
        copyReport: "Copy Report",
        copied: "Copied",
        readSafetyGuide: "Read Related Safety Guide",
        extractedText: "Extracted Text from Screenshot",
        evidenceNote: "Evidence Check"
      },
      warnings: {
        credential_theft: "Direct solicitation of sensitive credentials (OTP, PIN, CVV, or password).",
        upi_collect_trap: "Deceptive UPI collect/QR trap claiming you must enter PIN or pay to receive money.",
        kyc_suspension: "Fake KYC or account suspension threat pressuring immediate verification.",
        malware_apk_remote: "Request to install an unknown APK file or remote screen-sharing app (AnyDesk/TeamViewer).",
        advance_fee_lure: "Unrealistic lottery, prize, or part-time job offer demanding advance fees or Telegram contact.",
        fake_support_impersonation: "Impersonation of bank/service customer support using an unofficial personal mobile number.",
        authority_threat: "Impersonation of police, customs, or tax authorities using fear or legal threats.",
        coercion_threat: "Coercive extortion threat: uses threats of account deletion, penalties, or legal action to force payment or compliance.",
        money_multiplication_lure: "Unrealistic money multiplication / advance-fee scheme: promises impossible multiplied cash returns for sending a smaller amount.",
        courier_phishing: "Fake courier or delivery failure notice using an unverified/shortened link to pressure urgent address updates or fee payment.",
        lottery_scam: "Fake lottery, lucky draw, or unexpected prize offer demanding advance processing fees or personal details to claim.",
        investment_fraud: "Unrealistic guaranteed-return crypto or VIP trading scheme designed to lure deposits.",
        instagram_scam: "Instagram scam indicator: fake giveaway, brand sponsorship trap, blue-badge impersonation, or suspicious DM link.",
        whatsapp_scam: "WhatsApp scam indicator: fake customer support, unsolicited investment group invite, friend impersonation, or payment trap.",
        facebook_scam: "Facebook scam indicator: Marketplace QR/advance-pay fraud, fake ad, cloned profile, or giveaway lure.",
        telegram_scam: "Telegram scam indicator: fake crypto/stock investment group, admin impersonation, or guaranteed-profit task offer.",
        youtube_scam: "YouTube scam indicator: fake comment giveaway, creator impersonation, or fraudulent sponsorship/promo link.",
        snapchat_scam: "Snapchat scam indicator: suspicious DM offer, fake Snap+ lure, account impersonation, or extortion demand.",
        gaming_scam: "Gaming scam indicator: fake free diamonds/UC/Robux/skins, account-theft login link, or tournament fee fraud.",
        gaming_free_currency: "Reward promise lure: offers impossible free Coins, Diamonds, UC, Robux, or a third-party currency generator.",
        gaming_giveaway: "Fake gaming giveaway or skin reward claiming unexpected selection or demanding a verification fee.",
        gaming_tournament: "Suspicious tournament entry or slot registration fee demanded via personal UPI handle or WhatsApp.",
        gaming_account_theft: "Gaming account theft attempt using a fake ban threat or requesting your password, Steam Guard, or 2FA backup code.",
        gaming_fake_topup: "Fake game top-up discount demanding advance UPI payment or asking you to scan a QR / enter UPI PIN for cashback.",
        gaming_phishing_link: "Suspicious gaming link or lookalike login page designed to steal game credentials.",
        shopping_scam: "Online shopping scam indicator: unrealistic discount, fake seller, prepaid-only UPI demand, or fake courier fee.",
        job_scam: "Job scam indicator: fake WFH/task earnings, unsolicited recruitment offer, or registration/training fee request.",
        ai_deepfake_scam: "AI-related scam indicator: possible deepfake voice/video impersonation, celebrity AI investment lure, or deceptive urgent request.",
        url_typosquat: (brand) => `Deceptive lookalike/typosquatted domain impersonating ${brand}.`,
        url_subdomain: (brand) => `Misleading subdomain disguising an untrusted domain as ${brand}.`,
        url_brand: (brand) => `Unofficial domain using the ${brand} brand name.`,
        url_shortener: "Shortened URL hides the true destination website and requires caution.",
        url_ip_or_at: 'Obfuscated URL using raw IP address, "@" redirect trick, or punycode encoding.',
        url_apk: "Link points directly to an Android (.apk) or executable download.",
        url_params_or_tld: "Suspicious URL parameters or high-risk domain extension.",
        url_http: "Unencrypted HTTP link; note that HTTPS alone also does not prove a website is legitimate.",
        url_live_threat: (types) => `Live threat intelligence flagged this URL (${types}).`,
        urgency_pressure: "High-pressure urgency or deadline designed to force quick action without verification.",
        vague_unverified: "Insufficient context or unverified external link/contact requiring manual verification.",
        none: "No significant scam indicators detected."
      },
      categories: {
        scamCredential: "Credential & OTP Phishing",
        scamUpi: "UPI Payment / Collect Fraud",
        scamKyc: "Fake KYC / Bank Impersonation",
        scamMalware: "Malicious APK / Remote Access Trap",
        scamJobLottery: "Fake Job / Recruitment Scam",
        scamLottery: "Lottery / Prize / Advance-Fee Scam",
        scamInvestment: "Crypto / Investment Fraud Scheme",
        scamCourier: "Fake Delivery / Courier Phishing",
        scamImpersonation: "Impersonation / Emergency Money Scam",
        scamAuthority: "Government / Authority Impersonation",
        scamCoercion: "Account Deletion / Extortion Threat",
        scamMoneyMultiplication: "Money Multiplication / Advance-Fee Fraud",
        scamPhishingUrl: "Phishing Website / Malicious Link",
        scamInstagram: "Instagram Giveaway / Impersonation Scam",
        scamWhatsApp: "WhatsApp Support / Group / Payment Scam",
        scamFacebook: "Facebook Marketplace / Ad / Giveaway Scam",
        scamTelegram: "Telegram Investment / Impersonation Scam",
        scamYouTube: "YouTube Giveaway / Promo Scam",
        scamSnapchat: "Snapchat DM / Impersonation Scam",
        scamGaming: "Gaming Reward / Account Theft Scam",
        scamGamingCurrency: "Gaming Scam \u2014 Free Coins, Diamonds & UC",
        scamGamingGiveaway: "Gaming Scam \u2014 Fake Rewards & Giveaways",
        scamGamingTournament: "Gaming Scam \u2014 Fake Tournament",
        scamGamingAccountTheft: "Gaming Scam \u2014 Account Theft",
        scamGamingTopup: "Gaming Scam \u2014 Fake Top-up & Payment",
        scamGamingPhishingLink: "Gaming Scam \u2014 Suspicious Link & Fake Login",
        scamShopping: "Online Shopping / Fake Seller Scam",
        scamAiDeepfake: "AI Deepfake / Voice Clone Scam",
        uncertainLink: "Unverified Link / Needs Verification",
        uncertainMessage: "Ambiguous Message / Needs Verification",
        safeAcademic: "Academic / College Announcement",
        safeBankNotice: "Routine Bank / 2FA Notification",
        safeDelivery: "Order / Delivery Notification",
        safeGeneral: "General / Informational Message"
      },
      explanations: {
        critical: (count) => `High-confidence scam indicators detected (${count} strong fraud signals). The content uses credential theft, payment traps, malicious downloads, or impersonation.`,
        high: (count) => `High scam risk detected (${count} strong warning ${count === 1 ? "indicator" : "indicators"}). Official banks and agencies never demand OTPs/PINs or threaten urgent suspension via unofficial links.`,
        moderate: "Suspicious indicators were found. Unfamiliar links, pressure tactics, or unverified promises call for careful independent verification.",
        uncertainUrl: "Uncertain \u2013 Needs Verification: This content includes an external or shortened link that could not be independently verified. Even HTTPS only encrypts traffic and never proves a site is safe.",
        uncertainAmbiguous: "Uncertain \u2013 Needs Verification: There is insufficient verified evidence to mark this definitely safe or fraudulent. Confirm directly through the official website or app.",
        noRiskBenign: (contextDesc) => `No scam indicators were found in this text; it aligns with ${contextDesc}. Still confirm unexpected requests through official channels.`,
        noRiskGeneral: "No scam indicators were found in the submitted text. Always stay cautious with unexpected links or payment requests.",
        lowBenign: (contextDesc) => `Only minor unusual wording was noted; overall the message aligns with ${contextDesc} and shows no strong fraud evidence.`,
        lowGeneral: "Only minor unusual indicators were detected, with insufficient evidence of fraud. Confirm unexpected requests through official channels."
      },
      contextNames: {
        academic: "a standard college or academic notification",
        bank: "a routine informational bank or 2FA notice",
        delivery: "a standard order or delivery update",
        casual: "normal informational or conversational text"
      },
      urlNotes: {
        none: "No external URLs detected in this message.",
        official: "Detected URL matches an official trusted domain structure (still confirm sender authenticity).",
        liveThreat: "Live URL reputation check flagged dangerous phishing or malware indicators.",
        liveClean: "Live URL reputation check found no active blocklist match (exercise normal caution).",
        unverified: "Link could not be independently verified via a live reputation service. Never rely on HTTPS alone as proof of safety."
      },
      actions: {
        high: [
          "Do NOT click any links, download APK files, or call numbers listed in this message.",
          'Never share OTPs, UPI PINs, ATM PINs, CVV, or passwords\u2014and never enter your PIN to "receive" money.',
          "Verify independently by opening the official bank/company app directly.",
          "Report suspected scams to Cybercrime Helpline 1930 or cybercrime.gov.in."
        ],
        uncertain: [
          "Do not click the link or share personal/financial details until independently verified.",
          "Confirm via the organization\u2019s official website, app, or verified helpline.",
          "Avoid opening shortened URLs unless confirmed with the sender over another channel."
        ],
        low: [
          "No urgent threat signals were spotted, though unexpected requests should still be confirmed in official apps.",
          "Never share OTPs, PINs, or passwords with anyone."
        ]
      },
      scoreTransparency: {
        labels: {
          title: "Score Transparency & Breakdown",
          whyThisScore: "Why It Received This Score",
          increasingIndicators: "Indicators That Increased Score",
          absentIndicators: "Checked Indicators Not Detected",
          dampenersLabel: "Safe Context Dampeners",
          calculationLabel: "Scoring Calculation",
          noIncreasingIndicators: "No risk-increasing scam indicators were triggered.",
          noneAbsent: "All monitored threat categories were triggered."
        },
        checks: {
          credential_theft: "OTP / PIN / Password Solicitation",
          upi_collect_trap: "UPI Collect / Pay-to-Receive Trap",
          kyc_impersonation: "Fake KYC / Bank or Support Impersonation",
          malware_apk_remote: "Malicious APK / Remote Screen-Sharing App",
          url_phishing: "Phishing Link / Spoofed Domain / Live Threat",
          coercion_authority: "Coercion / Account Deletion / Authority Threat",
          lure_advance_fee: "Lottery / Fake Job / Money-Doubling / Social Lure",
          urgency_vague: "High-Pressure Urgency / Unverified Demand"
        },
        summaryZero: "Scored 0/100 because zero scam or phishing indicators fired across all 8 threat checks.",
        summaryMild: (score, count) => `Scored ${score}/100 based on ${count} minor or unverified indicator(s); stronger fraud vectors were absent.`,
        summarySingleVector: (score, count) => `Scored ${score}/100 from ${count} detected threat indicator(s). Single-vector threats are capped below 100/100 unless multiple independent fraud vectors corroborate.`,
        summaryMultiBelowMax: (score, count) => `Scored ${score}/100 from ${count} corroborated threat indicators; combined weights remained below 100/100.`,
        summaryCriticalMax: (count) => `Reached 100/100 genuinely because ${count} independent multi-vector critical threat signals combined to the maximum risk ceiling.`,
        dampenerContext: (contexts, pts) => `Safe context (${contexts}) reduced non-critical score by ${pts} pts.`
      },
      disclaimer: "Evidence-based advisory check only. CyberShield never claims a message is definitely safe or fraudulent without verifiable proof.",
      engineGemini: "Analyzed with CyberShield Multilingual Hybrid Engine (Rules + URL Inspector + Gemini 4 AI).",
      engineLocal: "Analyzed with CyberShield Multilingual Rule & URL Inspector."
    },
    kn: {
      verdicts: {
        safeIndicators: "\u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1",
        suspicious: "\u0CB8\u0C82\u0CB6\u0CAF\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6",
        highRisk: "\u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBF\u0CA8 \u0C85\u0CAA\u0CBE\u0CAF",
        uncertain: "\u0C85\u0CA8\u0CBF\u0CB6\u0CCD\u0C9A\u0CBF\u0CA4 \u2013 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6 \u0C85\u0C97\u0CA4\u0CCD\u0CAF"
      },
      labels: {
        detectedLanguage: "\u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0CA6 \u0CAD\u0CBE\u0CB7\u0CC6",
        riskScore: "\u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0C85\u0C82\u0C95",
        whySuspicious: "\u0C87\u0CA6\u0CC1 \u0C8F\u0C95\u0CC6 \u0CB9\u0CC0\u0C97\u0CC6 \u0C95\u0CBE\u0CA3\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6",
        warningSigns: "\u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0CA6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1",
        safeIndicatorsObserved: "\u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1",
        safetySuggestions: "\u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CBE \u0CB8\u0CB2\u0CB9\u0CC6\u0C97\u0CB3\u0CC1",
        listenToResult: "\u0CAB\u0CB2\u0CBF\u0CA4\u0CBE\u0C82\u0CB6\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CC7\u0CB3\u0CBF",
        stopListening: "\u0CA8\u0CBF\u0CB2\u0CCD\u0CB2\u0CBF\u0CB8\u0CBF",
        pauseListening: "\u0CB5\u0CBF\u0CB0\u0CBE\u0CAE",
        resumeListening: "\u0CAE\u0CC1\u0C82\u0CA6\u0CC1\u0CB5\u0CB0\u0CBF\u0CB8\u0CBF",
        copyReport: "\u0CB5\u0CB0\u0CA6\u0CBF \u0CA8\u0C95\u0CB2\u0CBF\u0CB8\u0CBF",
        copied: "\u0CA8\u0C95\u0CB2\u0CBF\u0CB8\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6",
        readSafetyGuide: "\u0CB8\u0C82\u0CAC\u0C82\u0CA7\u0CBF\u0CA4 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CBE \u0CAE\u0CBE\u0CB0\u0CCD\u0C97\u0CA6\u0CB0\u0CCD\u0CB6\u0CBF \u0C93\u0CA6\u0CBF",
        extractedText: "\u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD\u200C\u0CB6\u0CBE\u0C9F\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0CA4\u0CC6\u0C97\u0CC6\u0CA6 \u0CAA\u0CA0\u0CCD\u0CAF",
        evidenceNote: "\u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6"
      },
      warnings: {
        credential_theft: "\u0CB8\u0CC2\u0C95\u0CCD\u0CB7\u0CCD\u0CAE \u0CB5\u0CBF\u0CB5\u0CB0\u0C97\u0CB3 (OTP, PIN, CVV, \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD) \u0CA8\u0CC7\u0CB0 \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6.",
        upi_collect_trap: "\u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 UPI PIN \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CB2\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAE\u0CCB\u0CB8\u0CA6 \u0CAC\u0CB2\u0CC6.",
        kyc_suspension: "\u0CA4\u0C95\u0CCD\u0CB7\u0CA3\u0CA6 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6\u0C97\u0CC6 \u0C92\u0CA4\u0CCD\u0CA4\u0CBE\u0CAF\u0CBF\u0CB8\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF KYC \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0CBE\u0CA4\u0CC6 \u0C85\u0CAE\u0CBE\u0CA8\u0CA4\u0CC1 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6.",
        malware_apk_remote: "\u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 APK \u0CAB\u0CC8\u0CB2\u0CCD \u0C85\u0CA5\u0CB5\u0CBE AnyDesk/TeamViewer \u0CA8\u0C82\u0CA4\u0CB9 \u0CB0\u0CBF\u0CAE\u0CCB\u0C9F\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF.",
        advance_fee_lure: "\u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C85\u0CA5\u0CB5\u0CBE \u0C9F\u0CC6\u0CB2\u0CBF\u0C97\u0CCD\u0CB0\u0CBE\u0CAE\u0CCD \u0CB8\u0C82\u0CAA\u0CB0\u0CCD\u0C95 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0C85\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF \u0CB2\u0CBE\u0C9F\u0CB0\u0CBF, \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0C85\u0CA5\u0CB5\u0CBE \u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97\u0CA6 \u0C86\u0CAE\u0CBF\u0CB7.",
        fake_support_impersonation: "\u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CB3\u0CB8\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD/\u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0CAC\u0CC6\u0C82\u0CAC\u0CB2\u0CA6 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CCB\u0C97\u0CC1.",
        authority_threat: "\u0CAD\u0CAF \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CBE\u0CA8\u0CC2\u0CA8\u0CC1 \u0C95\u0CCD\u0CB0\u0CAE\u0CA6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CCD, \u0C95\u0CB8\u0CCD\u0C9F\u0CAE\u0CCD\u0CB8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CA4\u0CC6\u0CB0\u0CBF\u0C97\u0CC6 \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF\u0C97\u0CB3 \u0CB8\u0CCB\u0C97\u0CC1.",
        coercion_threat: "\u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0CAF \u0CA4\u0C82\u0CA4\u0CCD\u0CB0: \u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1, \u0C85\u0CAE\u0CBE\u0CA8\u0CA4\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CA6\u0C82\u0CA1\u0CA6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CBF \u0CAC\u0CB2\u0CB5\u0C82\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CC1\u0CB5\u0C82\u0CA4\u0CC6 \u0C92\u0CA4\u0CCD\u0CA4\u0CA1 \u0CB9\u0CC7\u0CB0\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6.",
        money_multiplication_lure: "\u0C85\u0CB5\u0CBE\u0CB8\u0CCD\u0CA4\u0CB5\u0CBF\u0C95 \u0CB9\u0CA3 \u0CAC\u0CB9\u0CC1\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0C86\u0CAE\u0CBF\u0CB7: \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CB9\u0CA3 \u0CA8\u0CC0\u0CA1\u0CBF \u0CAD\u0CBE\u0CB0\u0CBF \u0CAE\u0CCA\u0CA4\u0CCD\u0CA4 \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5 \u0C85\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF \u0CB5\u0C82\u0C9A\u0CA8\u0CC6\u0CAF \u0CAE\u0CBE\u0CA6\u0CB0\u0CBF.",
        courier_phishing: "\u0CA8\u0C95\u0CB2\u0CBF \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBF\u0CA4\u0CB0\u0CA3\u0CC6 \u0CB5\u0CBF\u0CAB\u0CB2 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6: \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8 \u0C85\u0CA5\u0CB5\u0CBE \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CA8\u0CB5\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CB2\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CBE\u0CAF.",
        lottery_scam: "\u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBE\u0C9F\u0CB0\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6: \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CB5\u0CBF\u0CB5\u0CB0\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAC\u0CB2\u0CC6.",
        investment_fraud: "\u0C85\u0CB5\u0CBE\u0CB8\u0CCD\u0CA4\u0CB5\u0CBF\u0C95 \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD\u0CA6 \u0C95\u0CCD\u0CB0\u0CBF\u0CAA\u0CCD\u0C9F\u0CCB \u0C85\u0CA5\u0CB5\u0CBE \u0C9F\u0CCD\u0CB0\u0CC7\u0CA1\u0CBF\u0C82\u0C97\u0CCD \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6.",
        instagram_scam: "Instagram \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7, \u0CAA\u0CCD\u0CB0\u0CBE\u0CAF\u0CCB\u0C9C\u0C95\u0CA4\u0CCD\u0CB5\u0CA6 \u0CAC\u0CB2\u0CC6, \u0CAC\u0CCD\u0CB2\u0CC2-\u0C9F\u0CBF\u0C95\u0CCD \u0CB8\u0CCB\u0C97\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 DM \u0CB2\u0CBF\u0C82\u0C95\u0CCD.",
        whatsapp_scam: "WhatsApp \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CCD\u0CB0\u0CBE\u0CB9\u0C95 \u0CB8\u0CC7\u0CB5\u0CC6, \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0C97\u0CC1\u0C82\u0CAA\u0CBF\u0CA8 \u0C86\u0CB9\u0CCD\u0CB5\u0CBE\u0CA8, \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CB8\u0CCB\u0C97\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CAC\u0CB2\u0CC6.",
        facebook_scam: "Facebook \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: Marketplace QR/\u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6, \u0CA8\u0C95\u0CB2\u0CBF \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1, \u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CCD\u0CB0\u0CCA\u0CAB\u0CC8\u0CB2\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0C86\u0CAE\u0CBF\u0CB7.",
        telegram_scam: "Telegram \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0CA8\u0C95\u0CB2\u0CBF \u0C95\u0CCD\u0CB0\u0CBF\u0CAA\u0CCD\u0C9F\u0CCB/\u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0C97\u0CC1\u0C82\u0CAA\u0CC1, \u0C85\u0CA1\u0CCD\u0CAE\u0CBF\u0CA8\u0CCD \u0CB8\u0CCB\u0C97\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD\u0CA6 \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0C86\u0CAB\u0CB0\u0CCD.",
        youtube_scam: "YouTube \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0C95\u0CBE\u0CAE\u0CC6\u0C82\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7, \u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0CC7\u0C9F\u0CB0\u0CCD \u0CB8\u0CCB\u0C97\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CCB\u0CB8\u0CA6 \u0CAA\u0CCD\u0CB0\u0CBE\u0CAF\u0CCB\u0C9C\u0C95\u0CA4\u0CCD\u0CB5\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD.",
        snapchat_scam: "Snapchat \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 DM \u0C86\u0CAB\u0CB0\u0CCD, \u0CA8\u0C95\u0CB2\u0CBF Snap+ \u0C86\u0CAE\u0CBF\u0CB7, \u0C96\u0CBE\u0CA4\u0CC6 \u0CB8\u0CCB\u0C97\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6.",
        gaming_scam: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0C89\u0C9A\u0CBF\u0CA4 \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD\u0CB8\u0CCD/UC/Robux/\u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD\u0CB8\u0CCD \u0C86\u0CAE\u0CBF\u0CB7, \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C9F\u0CC2\u0CB0\u0CCD\u0CA8\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6.",
        gaming_free_currency: "\u0C89\u0C9A\u0CBF\u0CA4 \u0CA8\u0CBE\u0CA3\u0CCD\u0CAF/\u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD/UC \u0C86\u0CAE\u0CBF\u0CB7: \u0C85\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF\u0CB5\u0CBE\u0CA6 \u0C89\u0C9A\u0CBF\u0CA4 \u0C97\u0CC7\u0CAE\u0CCD \u0C95\u0CB0\u0CC6\u0CA8\u0CCD\u0CB8\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C9C\u0CA8\u0CB0\u0CC7\u0C9F\u0CB0\u0CCD \u0CB8\u0CC8\u0C9F\u0CCD \u0CAD\u0CB0\u0CB5\u0CB8\u0CC6.",
        gaming_giveaway: "\u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8: \u0C85\u0CA8\u0CBF\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB5\u0CBF\u0C9C\u0CC7\u0CA4 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95\u0CA6 \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6.",
        gaming_tournament: "\u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0C9F\u0CC2\u0CB0\u0CCD\u0CA8\u0CAE\u0CC6\u0C82\u0C9F\u0CCD: \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 UPI \u0C85\u0CA5\u0CB5\u0CBE WhatsApp \u0CAE\u0CC2\u0CB2\u0C95 \u0CAA\u0CCD\u0CB0\u0CB5\u0CC7\u0CB6 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CB2\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CBE\u0CAF.",
        gaming_account_theft: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8\u0CA6 \u0CAF\u0CA4\u0CCD\u0CA8: \u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD / 2FA \u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CAA\u0CCD \u0C95\u0CCB\u0CA1\u0CCD \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6.",
        gaming_fake_topup: "\u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CC7\u0CAE\u0CCD \u0C9F\u0CBE\u0CAA\u0CCD-\u0C85\u0CAA\u0CCD \u0C86\u0CAB\u0CB0\u0CCD: \u0C85\u0CA4\u0CBF\u0CAF\u0CBE\u0CA6 \u0CB0\u0CBF\u0CAF\u0CBE\u0CAF\u0CBF\u0CA4\u0CBF \u0CA8\u0CC0\u0CA1\u0CBF \u0CAE\u0CC1\u0C82\u0C97\u0CA1 UPI \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CCD\u0CAF\u0CBE\u0CB6\u0CCD\u200C\u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u200C\u0C97\u0CBE\u0C97\u0CBF UPI PIN \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAC\u0CB2\u0CC6.",
        gaming_phishing_link: "\u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0CBE\u0CA4\u0CC6 \u0CB5\u0CBF\u0CB5\u0CB0 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CAA\u0CC1\u0C9F.",
        shopping_scam: "\u0C86\u0CA8\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0C85\u0CA4\u0CBF\u0CAF\u0CBE\u0CA6 \u0CB0\u0CBF\u0CAF\u0CBE\u0CAF\u0CBF\u0CA4\u0CBF, \u0CA8\u0C95\u0CB2\u0CBF \u0CAE\u0CBE\u0CB0\u0CBE\u0C9F\u0C97\u0CBE\u0CB0, \u0CAE\u0CC1\u0C82\u0C97\u0CA1 UPI \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CA8\u0C95\u0CB2\u0CBF \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0CB6\u0CC1\u0CB2\u0CCD\u0C95.",
        job_scam: "\u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0CA8\u0C95\u0CB2\u0CBF WFH/\u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0C97\u0CB3\u0CBF\u0C95\u0CC6, \u0C85\u0CA8\u0CBF\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CA8\u0CC7\u0CAE\u0C95\u0CBE\u0CA4\u0CBF \u0C86\u0CAB\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CA8\u0CCB\u0C82\u0CA6\u0CA3\u0CBF/\u0CA4\u0CB0\u0CAC\u0CC7\u0CA4\u0CBF \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6.",
        ai_deepfake_scam: "AI \u0CB8\u0C82\u0CAC\u0C82\u0CA7\u0CBF\u0CA4 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95: \u0CB8\u0C82\u0CAD\u0CBE\u0CB5\u0CCD\u0CAF \u0CA1\u0CC0\u0CAA\u0CCD\u200C\u0CAB\u0CC7\u0C95\u0CCD \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF/\u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0CB8\u0CCB\u0C97\u0CC1, \u0CB8\u0CC6\u0CB2\u0CC6\u0CAC\u0CCD\u0CB0\u0CBF\u0C9F\u0CBF AI \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0C86\u0CAE\u0CBF\u0CB7 \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CCB\u0CB8\u0CA6 \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6.",
        url_typosquat: (brand) => `${brand} \u0CB9\u0CC6\u0CB8\u0CB0\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA8\u0CC1\u0C95\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF/\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1 \u0C85\u0C95\u0CCD\u0CB7\u0CB0\u0C97\u0CB3 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD.`,
        url_subdomain: (brand) => `${brand} \u0C8E\u0C82\u0CA6\u0CC1 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CB2\u0CC1 \u0CA6\u0CBE\u0CB0\u0CBF\u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CC1\u0CB5 \u0CB8\u0CAC\u0CCD\u200C\u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD \u0CAC\u0CB3\u0C95\u0CC6.`,
        url_brand: (brand) => `${brand} \u0CAC\u0CCD\u0CB0\u0CCD\u0CAF\u0CBE\u0C82\u0CA1\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CB3\u0CB8\u0CC1\u0CB5 \u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD.`,
        url_shortener: "\u0CB8\u0C82\u0C95\u0CCD\u0CB7\u0CBF\u0CAA\u0CCD\u0CA4 URL (shortener) \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CB0\u0CC6\u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
        url_ip_or_at: 'IP \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8, "@" \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CCD\u0CAF\u0CC2\u0CA8\u0CBF\u0C95\u0CCB\u0CA1\u0CCD \u0CAC\u0CB3\u0CB8\u0CC1\u0CB5 \u0CAE\u0CB0\u0CC6\u0CAE\u0CBE\u0C9A\u0CBF\u0CA6 URL.',
        url_apk: "\u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF Android (.apk) \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF \u0CAB\u0CC8\u0CB2\u0CCD \u0CA1\u0CCC\u0CA8\u0CCD\u200C\u0CB2\u0CCB\u0CA1\u0CCD\u200C\u0C97\u0CC6 \u0C95\u0CCA\u0C82\u0CA1\u0CCA\u0CAF\u0CCD\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
        url_params_or_tld: "\u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 URL \u0CAA\u0CCD\u0CAF\u0CBE\u0CB0\u0CBE\u0CAE\u0CC0\u0C9F\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBF\u0CA8 \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD \u0CB5\u0CBF\u0CB8\u0CCD\u0CA4\u0CB0\u0CA3\u0CC6.",
        url_http: "\u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4\u0CB5\u0CB2\u0CCD\u0CB2\u0CA6 HTTP \u0CB2\u0CBF\u0C82\u0C95\u0CCD; HTTPS \u0C87\u0CA6\u0CCD\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0\u0C95\u0CCD\u0C95\u0CC6 \u0CB8\u0CC8\u0C9F\u0CCD \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB8\u0CBE\u0CAC\u0CC0\u0CA4\u0CBE\u0C97\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
        url_live_threat: (types) => `\u0CB2\u0CC8\u0CB5\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6 \u0C88 URL \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF \u0C8E\u0C82\u0CA6\u0CC1 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF\u0CA6\u0CC6 (${types}).`,
        urgency_pressure: "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6\u0CAF\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CCD\u0CB0\u0CAE \u0C95\u0CC8\u0C97\u0CCA\u0CB3\u0CCD\u0CB3\u0CB2\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CBE\u0CAF\u0CBF\u0CB8\u0CC1\u0CB5 \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CA1.",
        vague_unverified: "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0CB8\u0C82\u0CA6\u0CC7\u0CB6; \u0CB8\u0CCD\u0CB5\u0CA4\u0C82\u0CA4\u0CCD\u0CB0 \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CA3 \u0C85\u0C97\u0CA4\u0CCD\u0CAF\u0CB5\u0CBF\u0CA6\u0CC6.",
        none: "\u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C97\u0CAE\u0CA8\u0CBE\u0CB0\u0CCD\u0CB9 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2."
      },
      categories: {
        scamCredential: "OTP / \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD",
        scamUpi: "UPI \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF / \u0C95\u0CB2\u0CC6\u0C95\u0CCD\u0C9F\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamKyc: "\u0CA8\u0C95\u0CB2\u0CBF KYC / \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB8\u0CCB\u0C97\u0CC1",
        scamMalware: "\u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF APK / \u0CB0\u0CBF\u0CAE\u0CCB\u0C9F\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAC\u0CB2\u0CC6",
        scamJobLottery: "\u0CA8\u0C95\u0CB2\u0CBF \u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97 / \u0CA8\u0CC7\u0CAE\u0C95\u0CBE\u0CA4\u0CBF \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamLottery: "\u0CB2\u0CBE\u0C9F\u0CB0\u0CBF / \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 / \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamInvestment: "\u0C95\u0CCD\u0CB0\u0CBF\u0CAA\u0CCD\u0C9F\u0CCB / \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamCourier: "\u0CA8\u0C95\u0CB2\u0CBF \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD / \u0CB5\u0CBF\u0CA4\u0CB0\u0CA3\u0CC6 \u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD",
        scamImpersonation: "\u0CB5\u0CCD\u0CAF\u0C95\u0CCD\u0CA4\u0CBF \u0CB8\u0CCB\u0C97\u0CC1 / \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamAuthority: "\u0CB8\u0CB0\u0CCD\u0C95\u0CBE\u0CB0 / \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF\u0C97\u0CB3 \u0CB8\u0CCB\u0C97\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamCoercion: "\u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1 / \u0CB8\u0CC1\u0CB2\u0CBF\u0C97\u0CC6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamMoneyMultiplication: "\u0CB9\u0CA3 \u0CA6\u0CC1\u0CAA\u0CCD\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 / \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamPhishingUrl: "\u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD / \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF \u0CB2\u0CBF\u0C82\u0C95\u0CCD",
        scamInstagram: "Instagram \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 / \u0CB8\u0CCB\u0C97\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamWhatsApp: "WhatsApp \u0CAC\u0CC6\u0C82\u0CAC\u0CB2 / \u0C97\u0CC1\u0C82\u0CAA\u0CC1 / \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamFacebook: "Facebook Marketplace / \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamTelegram: "Telegram \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 / \u0CB8\u0CCB\u0C97\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamYouTube: "YouTube \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 / \u0CAA\u0CCD\u0CB0\u0C9A\u0CBE\u0CB0 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamSnapchat: "Snapchat DM / \u0CB8\u0CCB\u0C97\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamGaming: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 / \u0C96\u0CBE\u0CA4\u0CC6 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamGamingCurrency: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0C89\u0C9A\u0CBF\u0CA4 \u0C95\u0CBE\u0CAF\u0CBF\u0CA8\u0CCD, \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 UC",
        scamGamingGiveaway: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7",
        scamGamingTournament: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CC2\u0CB0\u0CCD\u0CA8\u0CAE\u0CC6\u0C82\u0C9F\u0CCD",
        scamGamingAccountTheft: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8",
        scamGamingTopup: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CBE\u0CAA\u0CCD-\u0C85\u0CAA\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF",
        scamGamingPhishingLink: "\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u2014 \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD",
        scamShopping: "\u0C86\u0CA8\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD / \u0CA8\u0C95\u0CB2\u0CBF \u0CAE\u0CBE\u0CB0\u0CBE\u0C9F\u0C97\u0CBE\u0CB0 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        scamAiDeepfake: "AI \u0CA1\u0CC0\u0CAA\u0CCD\u200C\u0CAB\u0CC7\u0C95\u0CCD / \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0C95\u0CCD\u0CB2\u0CCB\u0CA8\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
        uncertainLink: "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD / \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CA3 \u0C85\u0C97\u0CA4\u0CCD\u0CAF",
        uncertainMessage: "\u0C85\u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0CB8\u0C82\u0CA6\u0CC7\u0CB6 / \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CA3 \u0C85\u0C97\u0CA4\u0CCD\u0CAF",
        safeAcademic: "\u0CB6\u0CC8\u0C95\u0CCD\u0CB7\u0CA3\u0CBF\u0C95 / \u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CC1 \u0CAA\u0CCD\u0CB0\u0C95\u0C9F\u0CA3\u0CC6",
        safeBankNotice: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD / 2FA \u0CB8\u0CC2\u0C9A\u0CA8\u0CC6",
        safeDelivery: "\u0C86\u0CB0\u0CCD\u0CA1\u0CB0\u0CCD / \u0CB5\u0CBF\u0CA4\u0CB0\u0CA3\u0CC6 \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF",
        safeGeneral: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF / \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF \u0CB8\u0C82\u0CA6\u0CC7\u0CB6"
      },
      explanations: {
        critical: (count) => `\u0CA4\u0CC0\u0CB5\u0CCD\u0CB0 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0C85\u0CAA\u0CBE\u0CAF \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 (${count} \u0CAA\u0CCD\u0CB0\u0CAC\u0CB2 \u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6\u0C97\u0CB3\u0CC1). OTP/PIN \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8, UPI \u0CAC\u0CB2\u0CC6, APK \u0CA1\u0CCC\u0CA8\u0CCD\u200C\u0CB2\u0CCB\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CCD\u0CB0\u0CCD\u0CAF\u0CBE\u0C82\u0CA1\u0CCD \u0CB8\u0CCB\u0C97\u0CBF\u0CA8\u0C82\u0CA4\u0CB9 \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CA4\u0C82\u0CA4\u0CCD\u0CB0\u0C97\u0CB3\u0CC1 \u0C87\u0CA6\u0CB0\u0CB2\u0CCD\u0CB2\u0CBF\u0CB5\u0CC6.`,
        high: (count) => `\u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBF\u0CA8 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CBE\u0CA7\u0CCD\u0CAF\u0CA4\u0CC6 \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 (${count} \u0CAA\u0CCD\u0CB0\u0CAE\u0CC1\u0C96 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1). \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CB0\u0CCD\u0C95\u0CBE\u0CB0\u0CBF \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3 \u0CAE\u0CC2\u0CB2\u0C95 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3\u0CA6 \u0C96\u0CBE\u0CA4\u0CC6 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.`,
        moderate: "\u0CAE\u0CA7\u0CCD\u0CAF\u0CAE \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB5\u0CC6. \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CAA\u0CA6\u0C97\u0CB3\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C87\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CB0\u0CBF\u0C82\u0CA6 \u0C9C\u0CBE\u0C97\u0CB0\u0CC2\u0C95\u0CB0\u0CBE\u0C97\u0CBF\u0CB0\u0CBF.",
        uncertainUrl: "\u0C85\u0CA8\u0CBF\u0CB6\u0CCD\u0C9A\u0CBF\u0CA4 \u2013 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6 \u0C85\u0C97\u0CA4\u0CCD\u0CAF: \u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CA8 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB2\u0CC8\u0CB5\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CA1\u0CC7\u0C9F\u0CBE\u0CAC\u0CC7\u0CB8\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CB8\u0CCD\u0CB5\u0CA4\u0C82\u0CA4\u0CCD\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB8\u0CBE\u0CA7\u0CCD\u0CAF\u0CB5\u0CBE\u0C97\u0CB2\u0CBF\u0CB2\u0CCD\u0CB2. HTTPS \u0C87\u0CA6\u0CCD\u0CA6\u0CB0\u0CC2 \u0C85\u0CA6\u0CC1 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CC6\u0CAF \u0C96\u0CBE\u0CA4\u0CB0\u0CBF\u0CAF\u0CB2\u0CCD\u0CB2.",
        uncertainAmbiguous: "\u0C85\u0CA8\u0CBF\u0CB6\u0CCD\u0C9A\u0CBF\u0CA4 \u2013 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6 \u0C85\u0C97\u0CA4\u0CCD\u0CAF: \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF\u0CA6\u0CB5\u0CB0\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF \u0CA8\u0CBF\u0C9C\u0CB5\u0CC7 \u0C8E\u0C82\u0CA6\u0CC1 \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB8\u0CBE\u0C95\u0CB7\u0CCD\u0C9F\u0CC1 \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF\u0CAF\u0CBF\u0CB2\u0CCD\u0CB2. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD, \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF \u0CAE\u0CC2\u0CB2\u0C95 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
        noRiskBenign: (contextDesc) => `\u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C97\u0CAE\u0CA8\u0CBE\u0CB0\u0CCD\u0CB9 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2; \u0C87\u0CA6\u0CC1 ${contextDesc} \u0C97\u0CC6 \u0CB9\u0CCA\u0C82\u0CA6\u0CBF\u0C95\u0CC6\u0CAF\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.`,
        noRiskGeneral: "\u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C97\u0CAE\u0CA8\u0CBE\u0CB0\u0CCD\u0CB9 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2. \u0C86\u0CA6\u0CB0\u0CC2 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3 \u0CAC\u0C97\u0CCD\u0C97\u0CC6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CB5\u0CBF\u0CB0\u0CB2\u0CBF.",
        lowBenign: (contextDesc) => `\u0CB8\u0CA3\u0CCD\u0CA3 \u0C85\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB8\u0CC2\u0C9A\u0C95 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6, \u0C86\u0CA6\u0CB0\u0CC6 \u0CAA\u0CCD\u0CB0\u0CAC\u0CB2 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6\u0CAF\u0CBF\u0CB2\u0CCD\u0CB2; \u0C87\u0CA6\u0CC1 ${contextDesc} \u0C97\u0CC6 \u0CB9\u0CCA\u0C82\u0CA6\u0CBF\u0C95\u0CC6\u0CAF\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.`,
        lowGeneral: "\u0CB8\u0CA3\u0CCD\u0CA3 \u0C85\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB5\u0CC6, \u0CB5\u0C82\u0C9A\u0CA8\u0CC6\u0CAF \u0CAA\u0CCD\u0CB0\u0CAC\u0CB2 \u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6 \u0C87\u0CB2\u0CCD\u0CB2. \u0C85\u0CA8\u0CBF\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAE\u0CC2\u0CB2\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF."
      },
      contextNames: {
        academic: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB6\u0CC8\u0C95\u0CCD\u0CB7\u0CA3\u0CBF\u0C95 \u0CB8\u0CC2\u0C9A\u0CA8\u0CC6",
        bank: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF\u0CAA\u0CC2\u0CB0\u0CCD\u0CA3 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE 2FA \u0CB8\u0CC2\u0C9A\u0CA8\u0CC6",
        delivery: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0C86\u0CB0\u0CCD\u0CA1\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBF\u0CA4\u0CB0\u0CA3\u0CC6 \u0C85\u0CAA\u0CCD\u200C\u0CA1\u0CC7\u0C9F\u0CCD",
        casual: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB8\u0C82\u0CB5\u0CB9\u0CA8 \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF \u0CB8\u0C82\u0CA6\u0CC7\u0CB6"
      },
      urlNotes: {
        none: "\u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CAC\u0CBE\u0CB9\u0CCD\u0CAF URL \u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
        official: "\u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0CA6 URL \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB5\u0CBE\u0CB8\u0CBE\u0CB0\u0CCD\u0CB9 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD \u0CB0\u0C9A\u0CA8\u0CC6\u0C97\u0CC6 \u0CB9\u0CCA\u0C82\u0CA6\u0CBF\u0C95\u0CC6\u0CAF\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
        liveThreat: "\u0CB2\u0CC8\u0CB5\u0CCD URL \u0C96\u0CCD\u0CAF\u0CBE\u0CA4\u0CBF \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6 \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF \u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CBE\u0CB2\u0CCD\u200C\u0CB5\u0CC7\u0CB0\u0CCD \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF\u0CA6\u0CC6.",
        liveClean: "\u0CB2\u0CC8\u0CB5\u0CCD URL \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0C95\u0CCD\u0CB0\u0CBF\u0CAF \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD\u200C\u0CB2\u0CBF\u0CB8\u0CCD\u0C9F\u0CCD \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
        unverified: "\u0CB2\u0CC8\u0CB5\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB8\u0CC7\u0CB5\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0C88 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CCD\u0CB5\u0CA4\u0C82\u0CA4\u0CCD\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB8\u0CBE\u0CA7\u0CCD\u0CAF\u0CB5\u0CBE\u0C97\u0CB2\u0CBF\u0CB2\u0CCD\u0CB2. HTTPS \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CC6\u0CAF \u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2."
      },
      actions: {
        high: [
          "\u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF, APK \u0CAB\u0CC8\u0CB2\u0CCD \u0CA1\u0CCC\u0CA8\u0CCD\u200C\u0CB2\u0CCB\u0CA1\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CA8\u0CC0\u0CA1\u0CBF\u0CB0\u0CC1\u0CB5 \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF.",
          "OTP, UPI PIN, ATM PIN, CVV \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF; \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 PIN \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
          "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD/\u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
          "\u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CAA\u0CCD\u0CB0\u0CAF\u0CA4\u0CCD\u0CA8\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CC8\u0CAC\u0CB0\u0CCD \u0C85\u0CAA\u0CB0\u0CBE\u0CA7 \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF 1930 \u0C85\u0CA5\u0CB5\u0CBE cybercrime.gov.in \u0C97\u0CC6 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF."
        ],
        uncertain: [
          "\u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5\u0CB5\u0CB0\u0CC6\u0C97\u0CC6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95/\u0CB9\u0CA3\u0C95\u0CBE\u0CB8\u0CC1 \u0CB5\u0CBF\u0CB5\u0CB0\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF.",
          "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD, \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0C97\u0CCD\u0CB0\u0CBE\u0CB9\u0C95 \u0CB8\u0CC7\u0CB5\u0CBE \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0CAF \u0CAE\u0CC2\u0CB2\u0C95 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
          "\u0CB8\u0C82\u0C95\u0CCD\u0CB7\u0CBF\u0CAA\u0CCD\u0CA4 URL (bit.ly \u0CAE\u0CC1\u0C82\u0CA4\u0CBE\u0CA6\u0CB5\u0CC1) \u0C86\u0C97\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6, \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF\u0CA6\u0CB5\u0CB0\u0CBF\u0C82\u0CA6 \u0CAC\u0CC7\u0CB0\u0CC6 \u0CAE\u0CBE\u0CB0\u0CCD\u0C97\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CA6\u0CC6 \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CAC\u0CC7\u0CA1\u0CBF."
        ],
        low: [
          "\u0CA4\u0C95\u0CCD\u0CB7\u0CA3\u0CA6 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0C85\u0CAA\u0CBE\u0CAF \u0C95\u0CBE\u0CA3\u0CBF\u0CB8\u0CBF\u0CB2\u0CCD\u0CB2\u0CB5\u0CBE\u0CA6\u0CB0\u0CC2 \u0C85\u0CA8\u0CBF\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF.",
          "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CC2 OTP \u0C85\u0CA5\u0CB5\u0CBE PIN \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAF\u0CBE\u0CB0\u0CCA\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF."
        ]
      },
      scoreTransparency: {
        labels: {
          title: "\u0C85\u0C82\u0C95\u0CA6 \u0CB5\u0CBF\u0CB5\u0CB0\u0CA3\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CA3\u0CC6",
          whyThisScore: "\u0C88 \u0C85\u0C82\u0C95 \u0CAC\u0C82\u0CA6 \u0C95\u0CBE\u0CB0\u0CA3",
          increasingIndicators: "\u0C85\u0C82\u0C95 \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1",
          absentIndicators: "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC2 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0CB0\u0CA6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1",
          dampenersLabel: "\u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB8\u0C82\u0CA6\u0CB0\u0CCD\u0CAD\u0CA6 \u0CA4\u0C97\u0CCD\u0C97\u0CBF\u0CB8\u0CC1\u0CB5\u0CBF\u0C95\u0CC6",
          calculationLabel: "\u0C85\u0C82\u0C95 \u0C97\u0CA3\u0CA8\u0CC6 \u0CB5\u0CBF\u0CA7\u0CBE\u0CA8",
          noIncreasingIndicators: "\u0C85\u0CAA\u0CBE\u0CAF \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CB2\u0CCD\u0CB2.",
          noneAbsent: "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB5\u0CB0\u0CCD\u0C97\u0C97\u0CB3\u0CC2 \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CB5\u0CC6."
        },
        checks: {
          credential_theft: "OTP / PIN / \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6",
          upi_collect_trap: "UPI \u0C95\u0CB2\u0CC6\u0C95\u0CCD\u0C9F\u0CCD / \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CAC\u0CB2\u0CC6",
          kyc_impersonation: "\u0CA8\u0C95\u0CB2\u0CBF KYC / \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB8\u0CCB\u0C97\u0CC1",
          malware_apk_remote: "\u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF APK / \u0CB0\u0CBF\u0CAE\u0CCB\u0C9F\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD",
          url_phishing: "\u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD / \u0CA8\u0C95\u0CB2\u0CBF \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD",
          coercion_authority: "\u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 / \u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1 / \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CCD \u0CB8\u0CCB\u0C97\u0CC1",
          lure_advance_fee: "\u0CB2\u0CBE\u0C9F\u0CB0\u0CBF / \u0CA8\u0C95\u0CB2\u0CBF \u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97 / \u0CB9\u0CA3 \u0CA6\u0CC1\u0CAA\u0CCD\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0C86\u0CAE\u0CBF\u0CB7",
          urgency_vague: "\u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CA1 / \u0C85\u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0C86\u0CAE\u0CBF\u0CB7"
        },
        summaryZero: "\u0C8E\u0CB2\u0CCD\u0CB2\u0CBE 8 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0CB0\u0CA6 \u0C95\u0CBE\u0CB0\u0CA3 \u0C85\u0C82\u0C95 0/100 \u0C86\u0C97\u0CBF\u0CA6\u0CC6.",
        summaryMild: (score, count) => `${count} \u0CB8\u0CA3\u0CCD\u0CA3 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CA6 \u0CB8\u0CC2\u0C9A\u0C95(\u0C97\u0CB3\u0CBF\u0C82\u0CA6) ${score}/100 \u0C85\u0C82\u0C95 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6; \u0CAA\u0CCD\u0CB0\u0CAC\u0CB2 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.`,
        summarySingleVector: (score, count) => `\u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0CA6 ${count} \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95(\u0C97\u0CB3\u0CBF\u0C82\u0CA6) ${score}/100 \u0C85\u0C82\u0C95 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6. \u0CB9\u0CB2\u0CB5\u0CC1 \u0CB8\u0CCD\u0CB5\u0CA4\u0C82\u0CA4\u0CCD\u0CB0 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1 \u0C92\u0C9F\u0CCD\u0C9F\u0CBF\u0C97\u0CC6 \u0CB8\u0CC7\u0CB0\u0CA6 \u0CB9\u0CCA\u0CB0\u0CA4\u0CC1 \u0C8F\u0C95-\u0CB5\u0CBF\u0CA7\u0CA6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0C97\u0CB3\u0CC1 100/100 \u0CA4\u0CB2\u0CC1\u0CAA\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.`,
        summaryMultiBelowMax: (score, count) => `${count} \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CC3\u0CA4 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CBF\u0C82\u0CA6 ${score}/100 \u0C85\u0C82\u0C95 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6; \u0C92\u0C9F\u0CCD\u0C9F\u0CC1 \u0CA4\u0CC2\u0C95 100/100 \u0C95\u0CCD\u0C95\u0CBF\u0C82\u0CA4 \u0C95\u0CA1\u0CBF\u0CAE\u0CC6\u0CAF\u0CBF\u0CA6\u0CC6.`,
        summaryCriticalMax: (count) => `${count} \u0CAC\u0CB9\u0CC1-\u0CB5\u0CBF\u0CA7\u0CA6 \u0CA4\u0CC0\u0CB5\u0CCD\u0CB0 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0C92\u0C9F\u0CCD\u0C9F\u0CBE\u0C97\u0CBF \u0C97\u0CB0\u0CBF\u0CB7\u0CCD\u0CA0 \u0CAE\u0CBF\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0CB2\u0CC1\u0CAA\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CBF\u0C82\u0CA6 \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0C97\u0CBF 100/100 \u0C85\u0C82\u0C95 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6.`,
        dampenerContext: (contexts, pts) => `\u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB8\u0C82\u0CA6\u0CB0\u0CCD\u0CAD (${contexts}) \u0C85\u0C82\u0C95\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 ${pts} \u0C85\u0C82\u0C95\u0C97\u0CB3\u0CB7\u0CCD\u0C9F\u0CC1 \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CC6.`
      },
      disclaimer: "\u0CB8\u0CB2\u0CB9\u0CBE\u0CA4\u0CCD\u0CAE\u0C95 \u0CB9\u0CC8\u0CAC\u0CCD\u0CB0\u0CBF\u0CA1\u0CCD \u0CAE\u0CCC\u0CB2\u0CCD\u0CAF\u0CAE\u0CBE\u0CAA\u0CA8. \u0CB8\u0CBE\u0C95\u0CB7\u0CCD\u0C9F\u0CC1 \u0CAA\u0CC1\u0CB0\u0CBE\u0CB5\u0CC6\u0CAF\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C96\u0C9A\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA4\u0CC0\u0CB0\u0CCD\u0CAE\u0CBE\u0CA8\u0CBF\u0CB8\u0CB2\u0CBE\u0C97\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      engineGemini: "CyberShield \u0CAC\u0CB9\u0CC1\u0CAD\u0CBE\u0CB7\u0CBE \u0CB9\u0CC8\u0CAC\u0CCD\u0CB0\u0CBF\u0CA1\u0CCD \u0C8E\u0C82\u0C9C\u0CBF\u0CA8\u0CCD (\u0CA8\u0CBF\u0CAF\u0CAE\u0C97\u0CB3\u0CC1 + URL \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6 + Gemini 4 AI) \u0CAE\u0CC2\u0CB2\u0C95 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CBF\u0CB8\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6.",
      engineLocal: "CyberShield \u0CAC\u0CB9\u0CC1\u0CAD\u0CBE\u0CB7\u0CBE \u0CA8\u0CBF\u0CAF\u0CAE \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 URL \u0CA4\u0CAA\u0CBE\u0CB8\u0CA3\u0CC6 \u0C8E\u0C82\u0C9C\u0CBF\u0CA8\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CBF\u0CB8\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6."
    },
    hi: {
      verdicts: {
        safeIndicators: "\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u0902\u0915\u0947\u0924",
        suspicious: "\u0938\u0902\u0926\u093F\u0917\u094D\u0927",
        highRisk: "\u0909\u091A\u094D\u091A \u091C\u094B\u0916\u093F\u092E",
        uncertain: "\u0905\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u2013 \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915"
      },
      labels: {
        detectedLanguage: "\u092A\u0939\u091A\u093E\u0928\u0940 \u0917\u0908 \u092D\u093E\u0937\u093E",
        riskScore: "\u091C\u094B\u0916\u093F\u092E \u0938\u094D\u0915\u094B\u0930",
        whySuspicious: "\u092F\u0939 \u0910\u0938\u093E \u0915\u094D\u092F\u094B\u0902 \u0926\u093F\u0916\u0924\u093E \u0939\u0948",
        warningSigns: "\u092E\u093F\u0932\u0947 \u091A\u0947\u0924\u093E\u0935\u0928\u0940 \u0938\u0902\u0915\u0947\u0924",
        safeIndicatorsObserved: "\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947",
        safetySuggestions: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0938\u0941\u091D\u093E\u0935",
        listenToResult: "\u092A\u0930\u093F\u0923\u093E\u092E \u0938\u0941\u0928\u0947\u0902",
        stopListening: "\u0930\u094B\u0915\u0947\u0902",
        pauseListening: "\u0935\u093F\u0930\u093E\u092E",
        resumeListening: "\u091C\u093E\u0930\u0940 \u0930\u0916\u0947\u0902",
        copyReport: "\u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0949\u092A\u0940 \u0915\u0930\u0947\u0902",
        copied: "\u0915\u0949\u092A\u0940 \u0939\u094B \u0917\u092F\u093E",
        readSafetyGuide: "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0917\u093E\u0907\u0921 \u092A\u0922\u093C\u0947\u0902",
        extractedText: "\u0938\u094D\u0915\u094D\u0930\u0940\u0928\u0936\u0949\u091F \u0938\u0947 \u0928\u093F\u0915\u093E\u0932\u093E \u0917\u092F\u093E \u092A\u093E\u0920",
        evidenceNote: "\u092A\u094D\u0930\u092E\u093E\u0923 \u091C\u093E\u0902\u091A"
      },
      warnings: {
        credential_theft: "\u0938\u0902\u0935\u0947\u0926\u0928\u0936\u0940\u0932 \u091C\u093E\u0928\u0915\u093E\u0930\u0940 (OTP, PIN, CVV \u092F\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921) \u0915\u0940 \u0938\u0940\u0927\u0940 \u092E\u093E\u0902\u0917\u0964",
        upi_collect_trap: "\u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F UPI PIN \u0926\u0930\u094D\u091C \u0915\u0930\u0928\u0947 \u092F\u093E QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0928\u0947 \u0915\u093E \u092D\u094D\u0930\u093E\u092E\u0915 \u091C\u093E\u0932\u0964",
        kyc_suspension: "\u0924\u0941\u0930\u0902\u0924 \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0915\u0947 \u0932\u093F\u090F \u0926\u092C\u093E\u0935 \u0921\u093E\u0932\u0928\u0947 \u0935\u093E\u0932\u0940 \u0928\u0915\u0932\u0940 KYC \u092F\u093E \u0916\u093E\u0924\u093E \u092C\u0902\u0926 \u0939\u094B\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940\u0964",
        malware_apk_remote: "\u0905\u091C\u094D\u091E\u093E\u0924 APK \u092B\u093C\u093E\u0907\u0932 \u092F\u093E AnyDesk/TeamViewer \u091C\u0948\u0938\u093E \u0930\u093F\u092E\u094B\u091F \u0910\u092A \u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0915\u0930\u0928\u0947 \u0915\u093E \u0905\u0928\u0941\u0930\u094B\u0927\u0964",
        advance_fee_lure: "\u0905\u0917\u094D\u0930\u093F\u092E \u0936\u0941\u0932\u094D\u0915 \u092F\u093E \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0938\u0902\u092A\u0930\u094D\u0915 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u093E \u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0932\u0949\u091F\u0930\u0940, \u0907\u0928\u093E\u092E \u092F\u093E \u0928\u094C\u0915\u0930\u0940 \u0915\u093E \u091D\u093E\u0902\u0938\u093E\u0964",
        fake_support_impersonation: "\u0905\u0928\u094C\u092A\u091A\u093E\u0930\u093F\u0915 \u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u0938\u0947 \u092C\u0948\u0902\u0915/\u0915\u0902\u092A\u0928\u0940 \u0938\u092A\u094B\u0930\u094D\u091F \u0915\u093E \u0928\u0915\u0932\u0940 \u0930\u0942\u092A\u0964",
        authority_threat: "\u0921\u0930 \u092F\u093E \u0915\u093E\u0928\u0942\u0928\u0940 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0915\u0930 \u092A\u0941\u0932\u093F\u0938, \u0915\u0938\u094D\u091F\u092E \u092F\u093E \u091F\u0948\u0915\u094D\u0938 \u0905\u0927\u093F\u0915\u093E\u0930\u0940 \u092C\u0928\u0928\u0947 \u0915\u093E \u0928\u093E\u091F\u0915\u0964",
        coercion_threat: "\u091C\u092C\u0930\u0928 \u0935\u0938\u0942\u0932\u0940/\u0927\u092E\u0915\u0940: \u0905\u0928\u0941\u092A\u093E\u0932\u0928 \u092F\u093E \u092D\u0941\u0917\u0924\u093E\u0928 \u0915\u0930\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947, \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0928\u0947 \u092F\u093E \u091C\u0941\u0930\u094D\u092E\u093E\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940\u0964",
        money_multiplication_lure: "\u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0927\u0928 \u0917\u0941\u0923\u0928/\u0905\u0917\u094D\u0930\u093F\u092E \u092D\u0941\u0917\u0924\u093E\u0928 \u091D\u093E\u0902\u0938\u093E: \u0915\u092E \u092A\u0948\u0938\u0947 \u0926\u0947\u0928\u0947 \u092A\u0930 \u092C\u0939\u0941\u0924 \u0905\u0927\u093F\u0915 \u092A\u0948\u0938\u0947 \u0932\u094C\u091F\u093E\u0928\u0947 \u0915\u093E \u0905\u0938\u0902\u092D\u0935 \u0935\u093E\u0926\u093E\u0964",
        courier_phishing: "\u0928\u0915\u0932\u0940 \u0915\u0942\u0930\u093F\u092F\u0930 \u092F\u093E \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0935\u093F\u092B\u0932 \u0938\u0942\u091A\u0928\u093E: \u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924/\u0938\u0902\u0915\u094D\u0937\u093F\u092A\u094D\u0924 \u0932\u093F\u0902\u0915 \u0938\u0947 \u092A\u0924\u093E \u0905\u092A\u0921\u0947\u091F \u092F\u093E \u0936\u0941\u0932\u094D\u0915 \u092E\u093E\u0902\u0917\u0928\u0947 \u0915\u0940 \u0915\u094B\u0936\u093F\u0936\u0964",
        lottery_scam: "\u0928\u0915\u0932\u0940 \u0932\u0949\u091F\u0930\u0940 \u092F\u093E \u0907\u0928\u093E\u092E \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940: \u0907\u0928\u093E\u092E \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092A\u094D\u0930\u094B\u0938\u0947\u0938\u093F\u0902\u0917 \u0936\u0941\u0932\u094D\u0915 \u092F\u093E \u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 \u0935\u093F\u0935\u0930\u0923 \u092E\u093E\u0902\u0917\u0928\u0947 \u0915\u093E \u091C\u093E\u0932\u0964",
        investment_fraud: "\u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0917\u093E\u0930\u0902\u091F\u0940\u0921 \u0932\u093E\u092D \u0935\u093E\u0932\u0940 \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B \u092F\u093E \u0935\u0940\u0906\u0908\u092A\u0940 \u091F\u094D\u0930\u0947\u0921\u093F\u0902\u0917 \u0928\u093F\u0935\u0947\u0936 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940\u0964",
        instagram_scam: "Instagram \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0928\u0915\u0932\u0940 \u0917\u093F\u0935\u0905\u0935\u0947, \u092C\u094D\u0930\u093E\u0902\u0921 \u0938\u094D\u092A\u0949\u0928\u094D\u0938\u0930\u0936\u093F\u092A \u091C\u093E\u0932, \u092C\u094D\u0932\u0942-\u091F\u093F\u0915 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u092F\u093E \u0938\u0902\u0926\u093F\u0917\u094D\u0927 DM \u0932\u093F\u0902\u0915\u0964",
        whatsapp_scam: "WhatsApp \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0928\u0915\u0932\u0940 \u0915\u0938\u094D\u091F\u092E\u0930 \u0938\u092A\u094B\u0930\u094D\u091F, \u0905\u0928\u091C\u093E\u0928 \u0928\u093F\u0935\u0947\u0936 \u0917\u094D\u0930\u0941\u092A \u0906\u092E\u0902\u0924\u094D\u0930\u0923, \u092A\u0930\u093F\u091A\u093F\u0924 \u0915\u093E \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u092F\u093E \u092D\u0941\u0917\u0924\u093E\u0928 \u091C\u093E\u0932\u0964",
        facebook_scam: "Facebook \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: Marketplace QR/\u0905\u0917\u094D\u0930\u093F\u092E \u092D\u0941\u0917\u0924\u093E\u0928 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940, \u0928\u0915\u0932\u0940 \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928, \u0928\u0915\u0932\u0940 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092F\u093E \u0917\u093F\u0935\u0905\u0935\u0947 \u091D\u093E\u0902\u0938\u093E\u0964",
        telegram_scam: "Telegram \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0928\u0915\u0932\u0940 \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B/\u0928\u093F\u0935\u0947\u0936 \u0917\u094D\u0930\u0941\u092A, \u090F\u0921\u092E\u093F\u0928 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u092F\u093E \u0917\u093E\u0930\u0902\u091F\u0940\u0921 \u0932\u093E\u092D \u0935\u093E\u0932\u093E \u091F\u093E\u0938\u094D\u0915 \u0911\u092B\u0930\u0964",
        youtube_scam: "YouTube \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0915\u092E\u0947\u0902\u091F \u092E\u0947\u0902 \u0928\u0915\u0932\u0940 \u0917\u093F\u0935\u0905\u0935\u0947, \u0915\u094D\u0930\u093F\u090F\u091F\u0930 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u092F\u093E \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0935\u093E\u0932\u093E \u092A\u094D\u0930\u092E\u094B\u0936\u0928\u0932 \u0932\u093F\u0902\u0915\u0964",
        snapchat_scam: "Snapchat \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0938\u0902\u0926\u093F\u0917\u094D\u0927 DM \u0911\u092B\u0930, \u0928\u0915\u0932\u0940 Snap+ \u091D\u093E\u0902\u0938\u093E, \u0905\u0915\u093E\u0909\u0902\u091F \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u092F\u093E \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932 \u092E\u093E\u0902\u0917\u0964",
        gaming_scam: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u092E\u0941\u092B\u094D\u0924 \u0921\u093E\u092F\u092E\u0902\u0921\u094D\u0938/UC/\u0930\u0949\u092C\u0915\u094D\u0938/\u0938\u094D\u0915\u093F\u0928\u094D\u0938 \u0915\u093E \u0932\u093E\u0932\u091A, \u0905\u0915\u093E\u0909\u0902\u091F \u091A\u094B\u0930\u0940 \u0915\u093E \u0932\u093F\u0902\u0915 \u092F\u093E \u091F\u0942\u0930\u094D\u0928\u093E\u092E\u0947\u0902\u091F \u0936\u0941\u0932\u094D\u0915 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940\u0964",
        gaming_free_currency: "\u092E\u0941\u092B\u094D\u0924 \u0915\u0949\u0907\u0928/\u0921\u093E\u092F\u092E\u0902\u0921/UC \u0932\u093E\u0932\u091A: \u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u092E\u0941\u092B\u094D\u0924 \u0917\u0947\u092E \u0915\u0930\u0947\u0902\u0938\u0940 \u092F\u093E \u091C\u0928\u0930\u0947\u091F\u0930 \u0938\u093E\u0907\u091F \u0915\u093E \u091D\u093E\u0902\u0938\u093E\u0964",
        gaming_giveaway: "\u0928\u0915\u0932\u0940 \u0917\u0947\u092E\u093F\u0902\u0917 \u0917\u093F\u0935\u0905\u0935\u0947 \u092F\u093E \u0907\u0928\u093E\u092E: \u0905\u0928\u091A\u093E\u0939\u0947 \u0935\u093F\u091C\u0947\u0924\u093E \u0939\u094B\u0928\u0947 \u0915\u093E \u0926\u093E\u0935\u093E \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0936\u0941\u0932\u094D\u0915 \u0915\u0940 \u092E\u093E\u0902\u0917\u0964",
        gaming_tournament: "\u0928\u0915\u0932\u0940 \u0917\u0947\u092E\u093F\u0902\u0917 \u091F\u0942\u0930\u094D\u0928\u093E\u092E\u0947\u0902\u091F: \u0928\u093F\u091C\u0940 UPI \u0906\u0908\u0921\u0940 \u092F\u093E WhatsApp \u092A\u0930 \u090F\u0902\u091F\u094D\u0930\u0940/\u0938\u094D\u0932\u0949\u091F \u092B\u0940\u0938 \u092D\u0947\u091C\u0928\u0947 \u0915\u093E \u0926\u092C\u093E\u0935\u0964",
        gaming_account_theft: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0905\u0915\u093E\u0909\u0902\u091F \u091A\u094B\u0930\u0940 \u0915\u093E \u092A\u094D\u0930\u092F\u093E\u0938: \u0928\u0915\u0932\u0940 \u092C\u0948\u0928 \u0915\u0940 \u0927\u092E\u0915\u0940 \u092F\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 / 2FA \u092C\u0948\u0915\u0905\u092A \u0915\u094B\u0921 \u0915\u0940 \u092E\u093E\u0902\u0917\u0964",
        gaming_fake_topup: "\u0928\u0915\u0932\u0940 \u0917\u0947\u092E \u091F\u0949\u092A-\u0905\u092A \u0938\u094D\u0915\u0948\u092E: \u092D\u093E\u0930\u0940 \u091B\u0942\u091F \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0905\u0917\u094D\u0930\u093F\u092E UPI \u092D\u0941\u0917\u0924\u093E\u0928 \u092F\u093E \u0915\u0948\u0936\u092C\u0948\u0915 \u0915\u0947 \u0932\u093F\u090F UPI PIN \u092E\u093E\u0902\u0917\u0928\u0947 \u0915\u093E \u091C\u093E\u0932\u0964",
        gaming_phishing_link: "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0917\u0947\u092E\u093F\u0902\u0917 \u0932\u093F\u0902\u0915 \u092F\u093E \u0917\u0947\u092E \u0932\u0949\u0917\u093F\u0928 \u091A\u0941\u0930\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092C\u0928\u093E\u092F\u093E \u0917\u092F\u093E \u0928\u0915\u0932\u0940 \u0932\u0949\u0917\u093F\u0928 \u092A\u0947\u091C\u0964",
        shopping_scam: "\u0911\u0928\u0932\u093E\u0907\u0928 \u0936\u0949\u092A\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u091B\u0942\u091F, \u0928\u0915\u0932\u0940 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E, \u0915\u0947\u0935\u0932-\u092A\u094D\u0930\u0940\u092A\u0947\u0921 UPI \u092E\u093E\u0902\u0917 \u092F\u093E \u0928\u0915\u0932\u0940 \u0915\u0942\u0930\u093F\u092F\u0930 \u0936\u0941\u0932\u094D\u0915\u0964",
        job_scam: "\u0928\u094C\u0915\u0930\u0940 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0928\u0915\u0932\u0940 WFH/\u091F\u093E\u0938\u094D\u0915 \u0915\u092E\u093E\u0908, \u0905\u0928\u091A\u093E\u0939\u093E \u092D\u0930\u094D\u0924\u0940 \u092A\u094D\u0930\u0938\u094D\u0924\u093E\u0935 \u092F\u093E \u092A\u0902\u091C\u0940\u0915\u0930\u0923/\u092A\u094D\u0930\u0936\u093F\u0915\u094D\u0937\u0923 \u0936\u0941\u0932\u094D\u0915 \u0915\u0940 \u092E\u093E\u0902\u0917\u0964",
        ai_deepfake_scam: "AI \u0938\u0947 \u091C\u0941\u0921\u093C\u093E \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924: \u0938\u0902\u092D\u093E\u0935\u093F\u0924 \u0921\u0940\u092A\u092B\u0947\u0915 \u0935\u0949\u0907\u0938/\u0935\u0940\u0921\u093F\u092F\u094B \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923, \u0938\u0947\u0932\u093F\u092C\u094D\u0930\u093F\u091F\u0940 AI \u0928\u093F\u0935\u0947\u0936 \u091D\u093E\u0902\u0938\u093E \u092F\u093E \u092D\u094D\u0930\u093E\u092E\u0915 \u0938\u0902\u0926\u0947\u0936\u0964",
        url_typosquat: (brand) => `${brand} \u0915\u0940 \u0928\u0915\u0932 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u093E \u092D\u094D\u0930\u093E\u092E\u0915/\u0917\u0932\u0924 \u0935\u0930\u094D\u0924\u0928\u0940 \u0935\u093E\u0932\u093E \u0921\u094B\u092E\u0947\u0928\u0964`,
        url_subdomain: (brand) => `${brand} \u091C\u0948\u0938\u093E \u0926\u093F\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092D\u094D\u0930\u093E\u092E\u0915 \u0938\u092C\u0921\u094B\u092E\u0947\u0928 \u0915\u093E \u0909\u092A\u092F\u094B\u0917\u0964`,
        url_brand: (brand) => `${brand} \u092C\u094D\u0930\u093E\u0902\u0921 \u0928\u093E\u092E \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u093E \u0905\u0928\u094C\u092A\u091A\u093E\u0930\u093F\u0915 \u0921\u094B\u092E\u0947\u0928\u0964`,
        url_shortener: "\u0938\u0902\u0915\u094D\u0937\u093F\u092A\u094D\u0924 URL (shortener) \u0905\u0938\u0932\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0915\u093E \u092A\u0924\u093E \u091B\u0941\u092A\u093E\u0924\u093E \u0939\u0948\u0964",
        url_ip_or_at: 'IP \u092A\u0924\u093E, "@" \u0930\u0940\u0921\u093E\u092F\u0930\u0947\u0915\u094D\u091F \u091F\u094D\u0930\u093F\u0915 \u092F\u093E \u092A\u094D\u092F\u0942\u0928\u0940\u0915\u094B\u0921 \u0935\u093E\u0932\u093E \u091B\u093F\u092A\u093E \u0939\u0941\u0906 URL\u0964',
        url_apk: "\u0932\u093F\u0902\u0915 \u0938\u0940\u0927\u0947 Android (.apk) \u092F\u093E \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u092B\u093C\u093E\u0907\u0932 \u0921\u093E\u0909\u0928\u0932\u094B\u0921 \u0915\u0940 \u0913\u0930 \u0932\u0947 \u091C\u093E\u0924\u093E \u0939\u0948\u0964",
        url_params_or_tld: "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 URL \u092A\u0948\u0930\u093E\u092E\u0940\u091F\u0930 \u092F\u093E \u0909\u091A\u094D\u091A-\u091C\u094B\u0916\u093F\u092E \u0935\u093E\u0932\u093E \u0921\u094B\u092E\u0947\u0928 \u090F\u0915\u094D\u0938\u091F\u0947\u0902\u0936\u0928\u0964",
        url_http: "\u0905\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 HTTP \u0932\u093F\u0902\u0915; \u0927\u094D\u092F\u093E\u0928 \u0930\u0916\u0947\u0902 \u0915\u093F \u0915\u0947\u0935\u0932 HTTPS \u0939\u094B\u0928\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u093E \u092A\u094D\u0930\u092E\u093E\u0923 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964",
        url_live_threat: (types) => `\u0932\u093E\u0907\u0935 \u0916\u0924\u0930\u093E \u091C\u093E\u0902\u091A \u0928\u0947 \u0907\u0938 URL \u0915\u094B \u0916\u0924\u0930\u0928\u093E\u0915 \u091A\u093F\u0939\u094D\u0928\u093F\u0924 \u0915\u093F\u092F\u093E (${types})\u0964`,
        urgency_pressure: "\u092C\u093F\u0928\u093E \u091C\u093E\u0902\u091A\u0947 \u0924\u0941\u0930\u0902\u0924 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0930\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u091D\u0942\u0920\u0940 \u0924\u093E\u0924\u094D\u0915\u093E\u0932\u093F\u0915\u0924\u093E \u092F\u093E \u0938\u092E\u092F-\u0938\u0940\u092E\u093E\u0964",
        vague_unverified: "\u0905\u0938\u094D\u092A\u0937\u094D\u091F \u0938\u0902\u0926\u0947\u0936 \u092F\u093E \u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u092C\u093E\u0939\u0930\u0940 \u0932\u093F\u0902\u0915, \u091C\u093F\u0938\u0915\u0940 \u0938\u094D\u0935\u0924\u0902\u0924\u094D\u0930 \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915 \u0939\u0948\u0964",
        none: "\u0915\u094B\u0908 \u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964"
      },
      categories: {
        scamCredential: "OTP / \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092B\u093C\u093F\u0936\u093F\u0902\u0917",
        scamUpi: "UPI \u092D\u0941\u0917\u0924\u093E\u0928 / \u0915\u0932\u0947\u0915\u094D\u091F \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940",
        scamKyc: "\u0928\u0915\u0932\u0940 KYC / \u092C\u0948\u0902\u0915 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923",
        scamMalware: "\u0916\u0924\u0930\u0928\u093E\u0915 APK / \u0930\u093F\u092E\u094B\u091F \u090F\u0915\u094D\u0938\u0947\u0938 \u091C\u093E\u0932",
        scamJobLottery: "\u0928\u0915\u0932\u0940 \u0928\u094C\u0915\u0930\u0940 / \u092D\u0930\u094D\u0924\u0940 \u0938\u094D\u0915\u0948\u092E",
        scamLottery: "\u0932\u0949\u091F\u0930\u0940 / \u0907\u0928\u093E\u092E / \u0905\u0917\u094D\u0930\u093F\u092E \u0936\u0941\u0932\u094D\u0915 \u0938\u094D\u0915\u0948\u092E",
        scamInvestment: "\u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B / \u0928\u093F\u0935\u0947\u0936 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940",
        scamCourier: "\u0928\u0915\u0932\u0940 \u0915\u0942\u0930\u093F\u092F\u0930 / \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u092B\u093C\u093F\u0936\u093F\u0902\u0917",
        scamImpersonation: "\u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 / \u0906\u092A\u093E\u0924\u0915\u093E\u0932\u0940\u0928 \u0927\u0928 \u0938\u094D\u0915\u0948\u092E",
        scamAuthority: "\u0938\u0930\u0915\u093E\u0930\u0940 / \u0905\u0927\u093F\u0915\u093E\u0930\u0940 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923",
        scamCoercion: "\u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947 / \u091C\u092C\u0930\u0928 \u0935\u0938\u0942\u0932\u0940 \u0915\u0940 \u0927\u092E\u0915\u0940",
        scamMoneyMultiplication: "\u0927\u0928 \u0917\u0941\u0923\u0928 / \u0905\u0917\u094D\u0930\u093F\u092E \u0936\u0941\u0932\u094D\u0915 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940",
        scamPhishingUrl: "\u092B\u093C\u093F\u0936\u093F\u0902\u0917 \u0935\u0947\u092C\u0938\u093E\u0907\u091F / \u0916\u0924\u0930\u0928\u093E\u0915 \u0932\u093F\u0902\u0915",
        scamInstagram: "Instagram \u0917\u093F\u0935\u0905\u0935\u0947 / \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u0938\u094D\u0915\u0948\u092E",
        scamWhatsApp: "WhatsApp \u0938\u092A\u094B\u0930\u094D\u091F / \u0917\u094D\u0930\u0941\u092A / \u092D\u0941\u0917\u0924\u093E\u0928 \u0938\u094D\u0915\u0948\u092E",
        scamFacebook: "Facebook Marketplace / \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u0938\u094D\u0915\u0948\u092E",
        scamTelegram: "Telegram \u0928\u093F\u0935\u0947\u0936 / \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u0938\u094D\u0915\u0948\u092E",
        scamYouTube: "YouTube \u0917\u093F\u0935\u0905\u0935\u0947 / \u092A\u094D\u0930\u092E\u094B\u0936\u0928 \u0938\u094D\u0915\u0948\u092E",
        scamSnapchat: "Snapchat DM / \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923 \u0938\u094D\u0915\u0948\u092E",
        scamGaming: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0907\u0928\u093E\u092E / \u0905\u0915\u093E\u0909\u0902\u091F \u091A\u094B\u0930\u0940 \u0938\u094D\u0915\u0948\u092E",
        scamGamingCurrency: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u092E\u0941\u092B\u094D\u0924 \u0915\u0949\u0907\u0928, \u0921\u093E\u092F\u092E\u0902\u0921 \u0914\u0930 UC",
        scamGamingGiveaway: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u0928\u0915\u0932\u0940 \u0907\u0928\u093E\u092E \u0914\u0930 \u0917\u093F\u0935\u0905\u0935\u0947",
        scamGamingTournament: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u0928\u0915\u0932\u0940 \u091F\u0942\u0930\u094D\u0928\u093E\u092E\u0947\u0902\u091F",
        scamGamingAccountTheft: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u0905\u0915\u093E\u0909\u0902\u091F \u091A\u094B\u0930\u0940",
        scamGamingTopup: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u0928\u0915\u0932\u0940 \u091F\u0949\u092A-\u0905\u092A \u0914\u0930 \u092D\u0941\u0917\u0924\u093E\u0928",
        scamGamingPhishingLink: "\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u2014 \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0932\u093F\u0902\u0915 \u0914\u0930 \u0928\u0915\u0932\u0940 \u0932\u0949\u0917\u093F\u0928",
        scamShopping: "\u0911\u0928\u0932\u093E\u0907\u0928 \u0936\u0949\u092A\u093F\u0902\u0917 / \u0928\u0915\u0932\u0940 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E \u0938\u094D\u0915\u0948\u092E",
        scamAiDeepfake: "AI \u0921\u0940\u092A\u092B\u0947\u0915 / \u0935\u0949\u0907\u0938 \u0915\u094D\u0932\u094B\u0928 \u0938\u094D\u0915\u0948\u092E",
        uncertainLink: "\u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0932\u093F\u0902\u0915 / \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915",
        uncertainMessage: "\u0905\u0938\u094D\u092A\u0937\u094D\u091F \u0938\u0902\u0926\u0947\u0936 / \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915",
        safeAcademic: "\u0915\u0949\u0932\u0947\u091C / \u0936\u0948\u0915\u094D\u0937\u0923\u093F\u0915 \u0938\u0942\u091A\u0928\u093E",
        safeBankNotice: "\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u092C\u0948\u0902\u0915 / 2FA \u0938\u0942\u091A\u0928\u093E",
        safeDelivery: "\u0911\u0930\u094D\u0921\u0930 / \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0938\u0942\u091A\u0928\u093E",
        safeGeneral: "\u0938\u093E\u092E\u093E\u0928\u094D\u092F / \u0938\u0942\u091A\u0928\u093E\u0924\u094D\u092E\u0915 \u0938\u0902\u0926\u0947\u0936"
      },
      explanations: {
        critical: (count) => `\u0917\u0902\u092D\u0940\u0930 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u091C\u094B\u0916\u093F\u092E \u092A\u093E\u092F\u093E \u0917\u092F\u093E (${count} \u092E\u091C\u092C\u0942\u0924 \u092A\u094D\u0930\u092E\u093E\u0923)\u0964 \u0907\u0938\u092E\u0947\u0902 OTP/PIN \u091A\u094B\u0930\u0940, UPI \u091C\u093E\u0932, APK \u0921\u093E\u0909\u0928\u0932\u094B\u0921 \u092F\u093E \u092C\u094D\u0930\u093E\u0902\u0921 \u0928\u0915\u0932 \u091C\u0948\u0938\u0947 \u0938\u094D\u092A\u0937\u094D\u091F \u0938\u094D\u0915\u0948\u092E \u092A\u0948\u091F\u0930\u094D\u0928 \u092E\u094C\u091C\u0942\u0926 \u0939\u0948\u0902\u0964`,
        high: (count) => `\u0909\u091A\u094D\u091A \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u092D\u093E\u0935\u0928\u093E (${count} \u092A\u094D\u0930\u092E\u0941\u0916 \u091A\u0947\u0924\u093E\u0935\u0928\u0940 \u0938\u0902\u0915\u0947\u0924)\u0964 \u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u092F\u093E \u0938\u0930\u0915\u093E\u0930\u0940 \u0935\u093F\u092D\u093E\u0917 \u0905\u0928\u094C\u092A\u091A\u093E\u0930\u093F\u0915 \u0932\u093F\u0902\u0915 \u092F\u093E \u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 \u0928\u0902\u092C\u0930 \u0915\u0947 \u091C\u0930\u093F\u090F \u0916\u093E\u0924\u093E \u092C\u0902\u0926 \u0915\u0930\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u0947\u0964`,
        moderate: "\u092E\u0927\u094D\u092F\u092E \u091C\u094B\u0916\u093F\u092E \u0915\u0947 \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947 \u0939\u0948\u0902\u0964 \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u092D\u093E\u0937\u093E, \u0905\u0928\u091C\u093E\u0928 \u0932\u093F\u0902\u0915 \u092F\u093E \u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0911\u092B\u0930 \u0915\u0947 \u0915\u093E\u0930\u0923 \u0938\u093E\u0935\u0927\u093E\u0928\u0940 \u092C\u0930\u0924\u0947\u0902\u0964",
        uncertainUrl: "\u0905\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u2013 \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915: \u0907\u0938 \u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u090F\u0915 \u092C\u093E\u0939\u0930\u0940 \u092F\u093E \u0938\u0902\u0915\u094D\u0937\u093F\u092A\u094D\u0924 \u0932\u093F\u0902\u0915 \u0939\u0948 \u091C\u093F\u0938\u0915\u0940 \u0932\u093E\u0907\u0935 \u0925\u094D\u0930\u0947\u091F \u0921\u0947\u091F\u093E\u092C\u0947\u0938 \u0938\u0947 \u0938\u094D\u0935\u0924\u0902\u0924\u094D\u0930 \u092A\u0941\u0937\u094D\u091F\u093F \u0928\u0939\u0940\u0902 \u0939\u094B \u0938\u0915\u0940\u0964 \u0915\u0947\u0935\u0932 HTTPS \u0939\u094B\u0928\u0947 \u0938\u0947 \u0915\u094B\u0908 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u093E\u092C\u093F\u0924 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0940\u0964",
        uncertainAmbiguous: "\u0905\u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u2013 \u092A\u0941\u0937\u094D\u091F\u093F \u0906\u0935\u0936\u094D\u092F\u0915: \u092F\u0939 \u0938\u0902\u0926\u0947\u0936 \u092F\u093E \u0905\u0928\u0941\u0930\u094B\u0927 \u0905\u0938\u0932\u0940 \u0939\u0948 \u092F\u093E \u0928\u0939\u0940\u0902, \u092F\u0939 \u0924\u092F \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092A\u0930\u094D\u092F\u093E\u092A\u094D\u0924 \u092A\u094D\u0930\u092E\u093E\u0923 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F, \u0910\u092A \u092F\u093E \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 \u0938\u0947 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964",
        noRiskBenign: (contextDesc) => `\u0915\u094B\u0908 \u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E; \u092F\u0939 \u0938\u0902\u0926\u0947\u0936 ${contextDesc} \u0938\u0947 \u092E\u0947\u0932 \u0916\u093E\u0924\u093E \u0939\u0948\u0964`,
        noRiskGeneral: "\u0915\u094B\u0908 \u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964 \u0905\u0928\u091C\u093E\u0928 \u0932\u093F\u0902\u0915 \u092F\u093E \u092D\u0941\u0917\u0924\u093E\u0928 \u0905\u0928\u0941\u0930\u094B\u0927\u094B\u0902 \u0938\u0947 \u0939\u092E\u0947\u0936\u093E \u0938\u0924\u0930\u094D\u0915 \u0930\u0939\u0947\u0902\u0964",
        lowBenign: (contextDesc) => `\u0915\u0947\u0935\u0932 \u092E\u093E\u092E\u0942\u0932\u0940 \u0905\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947 \u0939\u0948\u0902, \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0915\u093E \u0915\u094B\u0908 \u092E\u091C\u092C\u0942\u0924 \u092A\u094D\u0930\u092E\u093E\u0923 \u0928\u0939\u0940\u0902; \u092F\u0939 ${contextDesc} \u0938\u0947 \u092E\u0947\u0932 \u0916\u093E\u0924\u093E \u0939\u0948\u0964`,
        lowGeneral: "\u0915\u0947\u0935\u0932 \u092E\u093E\u092E\u0942\u0932\u0940 \u0905\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0915\u093E \u0915\u094B\u0908 \u092E\u091C\u092C\u0942\u0924 \u092A\u094D\u0930\u092E\u093E\u0923 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u0905\u092A\u094D\u0930\u0924\u094D\u092F\u093E\u0936\u093F\u0924 \u0905\u0928\u0941\u0930\u094B\u0927\u094B\u0902 \u0915\u0940 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0910\u092A \u0938\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964"
      },
      contextNames: {
        academic: "\u090F\u0915 \u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0915\u0949\u0932\u0947\u091C \u092F\u093E \u0936\u0948\u0915\u094D\u0937\u0923\u093F\u0915 \u0938\u0942\u091A\u0928\u093E",
        bank: "\u090F\u0915 \u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0938\u0942\u091A\u0928\u093E\u0924\u094D\u092E\u0915 \u092C\u0948\u0902\u0915 \u092F\u093E 2FA \u0905\u0932\u0930\u094D\u091F",
        delivery: "\u090F\u0915 \u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0911\u0930\u094D\u0921\u0930 \u092F\u093E \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0905\u092A\u0921\u0947\u091F",
        casual: "\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u092C\u093E\u0924\u091A\u0940\u0924 \u092F\u093E \u0938\u0942\u091A\u0928\u093E\u0924\u094D\u092E\u0915 \u0938\u0902\u0926\u0947\u0936"
      },
      urlNotes: {
        none: "\u0907\u0938 \u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u0915\u094B\u0908 \u092C\u093E\u0939\u0930\u0940 URL \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964",
        official: "\u092A\u093E\u092F\u093E \u0917\u092F\u093E URL \u090F\u0915 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u093F\u0936\u094D\u0935\u0938\u0928\u0940\u092F \u0921\u094B\u092E\u0947\u0928 \u0938\u0902\u0930\u091A\u0928\u093E \u0938\u0947 \u092E\u0947\u0932 \u0916\u093E\u0924\u093E \u0939\u0948\u0964",
        liveThreat: "\u0932\u093E\u0907\u0935 URL \u092A\u094D\u0930\u0924\u093F\u0937\u094D\u0920\u093E \u091C\u093E\u0902\u091A \u092E\u0947\u0902 \u0916\u0924\u0930\u0928\u093E\u0915 \u092B\u093C\u093F\u0936\u093F\u0902\u0917 \u092F\u093E \u092E\u0948\u0932\u0935\u0947\u092F\u0930 \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947\u0964",
        liveClean: "\u0932\u093E\u0907\u0935 URL \u091C\u093E\u0902\u091A \u092E\u0947\u0902 \u0915\u094B\u0908 \u0938\u0915\u094D\u0930\u093F\u092F \u092C\u094D\u0932\u0949\u0915\u0932\u093F\u0938\u094D\u091F \u092E\u093F\u0932\u093E\u0928 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964",
        unverified: "\u0932\u093E\u0907\u0935 \u0938\u0947\u0935\u093E \u0915\u0947 \u092E\u093E\u0927\u094D\u092F\u092E \u0938\u0947 \u0932\u093F\u0902\u0915 \u0915\u0940 \u0938\u094D\u0935\u0924\u0902\u0924\u094D\u0930 \u092A\u0941\u0937\u094D\u091F\u093F \u0928\u0939\u0940\u0902 \u0939\u094B \u0938\u0915\u0940\u0964 \u0915\u0947\u0935\u0932 HTTPS \u0915\u094B \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u093E \u092A\u094D\u0930\u092E\u093E\u0923 \u0928 \u092E\u093E\u0928\u0947\u0902\u0964"
      },
      actions: {
        high: [
          "\u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u0926\u093F\u090F \u0917\u090F \u0915\u093F\u0938\u0940 \u092D\u0940 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902, APK \u092B\u093C\u093E\u0907\u0932 \u0921\u093E\u0909\u0928\u0932\u094B\u0921 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0926\u093F\u090F \u0917\u090F \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0928 \u0915\u0930\u0947\u0902\u0964",
          "OTP, UPI PIN, ATM PIN, CVV \u092F\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0915\u092D\u0940 \u0938\u093E\u091D\u093E \u0928 \u0915\u0930\u0947\u0902\u2014\u0914\u0930 \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 PIN \u0926\u0930\u094D\u091C \u0928 \u0915\u0930\u0947\u0902\u0964",
          "\u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092C\u0948\u0902\u0915/\u0915\u0902\u092A\u0928\u0940 \u0910\u092A \u0916\u094B\u0932\u0915\u0930 \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0938\u094D\u0935\u092F\u0902 \u091F\u093E\u0907\u092A \u0915\u0930\u0915\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964",
          "\u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0915\u0940 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0930\u093E\u0937\u094D\u091F\u094D\u0930\u0940\u092F \u0938\u093E\u0907\u092C\u0930 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 1930 \u092F\u093E cybercrime.gov.in \u092A\u0930 \u0915\u0930\u0947\u0902\u0964"
        ],
        uncertain: [
          "\u092A\u0941\u0937\u094D\u091F\u093F \u0915\u093F\u090F \u092C\u093F\u0928\u093E \u0932\u093F\u0902\u0915 \u0928 \u0916\u094B\u0932\u0947\u0902 \u0914\u0930 \u0928 \u0939\u0940 \u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 \u092F\u093E \u0935\u093F\u0924\u094D\u0924\u0940\u092F \u091C\u093E\u0928\u0915\u093E\u0930\u0940 \u0938\u093E\u091D\u093E \u0915\u0930\u0947\u0902\u0964",
          "\u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F, \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092E\u094B\u092C\u093E\u0907\u0932 \u0910\u092A \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u0938\u094D\u091F\u092E\u0930 \u0938\u092A\u094B\u0930\u094D\u091F \u0928\u0902\u092C\u0930 \u0915\u0947 \u092E\u093E\u0927\u094D\u092F\u092E \u0938\u0947 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964",
          "\u092F\u0926\u093F \u092F\u0939 \u0938\u0902\u0915\u094D\u0937\u093F\u092A\u094D\u0924 URL (\u091C\u0948\u0938\u0947 bit.ly) \u0939\u0948, \u0924\u094B \u092D\u0947\u091C\u0928\u0947 \u0935\u093E\u0932\u0947 \u0938\u0947 \u0926\u0942\u0938\u0930\u0947 \u092E\u093E\u0927\u094D\u092F\u092E \u0938\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u093F\u090F \u092C\u093F\u0928\u093E \u0928 \u0916\u094B\u0932\u0947\u0902\u0964"
        ],
        low: [
          "\u0924\u0924\u094D\u0915\u093E\u0932 \u0938\u094D\u0915\u0948\u092E \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u0939\u0948, \u092B\u093F\u0930 \u092D\u0940 \u0905\u092A\u094D\u0930\u0924\u094D\u092F\u093E\u0936\u093F\u0924 \u0905\u0928\u0941\u0930\u094B\u0927\u094B\u0902 \u0915\u0940 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0910\u092A \u092E\u0947\u0902 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964",
          "\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0926\u093F\u0916\u0928\u0947 \u0935\u093E\u0932\u0947 \u0938\u0902\u0926\u0947\u0936\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u092D\u0940 \u0905\u092A\u0928\u093E OTP \u092F\u093E PIN \u0915\u093F\u0938\u0940 \u0938\u0947 \u0938\u093E\u091D\u093E \u0928 \u0915\u0930\u0947\u0902\u0964"
        ]
      },
      scoreTransparency: {
        labels: {
          title: "\u0938\u094D\u0915\u094B\u0930 \u092A\u093E\u0930\u0926\u0930\u094D\u0936\u093F\u0924\u093E \u0914\u0930 \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923",
          whyThisScore: "\u092F\u0939 \u0938\u094D\u0915\u094B\u0930 \u0915\u094D\u092F\u094B\u0902 \u092E\u093F\u0932\u093E",
          increasingIndicators: "\u0938\u094D\u0915\u094B\u0930 \u092C\u0922\u093C\u093E\u0928\u0947 \u0935\u093E\u0932\u0947 \u0938\u0902\u0915\u0947\u0924",
          absentIndicators: "\u091C\u093E\u0902\u091A\u0947 \u0917\u090F \u0905\u0928\u0941\u092A\u0938\u094D\u0925\u093F\u0924 \u0938\u0902\u0915\u0947\u0924",
          dampenersLabel: "\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u0902\u0926\u0930\u094D\u092D \u0938\u092E\u093E\u092F\u094B\u091C\u0928",
          calculationLabel: "\u0938\u094D\u0915\u094B\u0930 \u0917\u0923\u0928\u093E \u0906\u0927\u093E\u0930",
          noIncreasingIndicators: "\u091C\u094B\u0916\u093F\u092E \u092C\u0922\u093C\u093E\u0928\u0947 \u0935\u093E\u0932\u093E \u0915\u094B\u0908 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964",
          noneAbsent: "\u0938\u092D\u0940 \u0928\u093F\u0917\u0930\u093E\u0928\u0940 \u0936\u094D\u0930\u0947\u0923\u093F\u092F\u094B\u0902 \u0915\u0947 \u0938\u0902\u0915\u0947\u0924 \u092A\u093E\u090F \u0917\u090F\u0964"
        },
        checks: {
          credential_theft: "OTP / PIN / \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0915\u0940 \u092E\u093E\u0902\u0917",
          upi_collect_trap: "UPI \u0915\u0932\u0947\u0915\u094D\u091F / \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0939\u0947\u0924\u0941 \u092D\u0941\u0917\u0924\u093E\u0928 \u091C\u093E\u0932",
          kyc_impersonation: "\u0928\u0915\u0932\u0940 KYC / \u092C\u0948\u0902\u0915 \u092F\u093E \u092C\u094D\u0930\u093E\u0902\u0921 \u092A\u094D\u0930\u0924\u093F\u0930\u0942\u092A\u0923",
          malware_apk_remote: "\u0916\u0924\u0930\u0928\u093E\u0915 APK / \u0930\u093F\u092E\u094B\u091F \u090F\u0915\u094D\u0938\u0947\u0938 \u0910\u092A",
          url_phishing: "\u092B\u093C\u093F\u0936\u093F\u0902\u0917 \u0932\u093F\u0902\u0915 / \u0928\u0915\u0932\u0940 \u0921\u094B\u092E\u0947\u0928 / \u0932\u093E\u0907\u0935 \u0916\u0924\u0930\u093E",
          coercion_authority: "\u0926\u092C\u093E\u0935 / \u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947 / \u092A\u0941\u0932\u093F\u0938 \u0915\u0940 \u0927\u092E\u0915\u0940",
          lure_advance_fee: "\u0932\u0949\u091F\u0930\u0940 / \u0928\u0915\u0932\u0940 \u0928\u094C\u0915\u0930\u0940 / \u092A\u0948\u0938\u0947 \u0926\u094B\u0917\u0941\u0928\u0947 \u0915\u093E \u091D\u093E\u0902\u0938\u093E",
          urgency_vague: "\u0924\u0924\u094D\u0915\u093E\u0932 \u0926\u092C\u093E\u0935 / \u0905\u0938\u094D\u092A\u0937\u094D\u091F \u0932\u093E\u0932\u091A"
        },
        summaryZero: "\u0938\u092D\u0940 8 \u0916\u0924\u0930\u093E \u091C\u093E\u0902\u091A\u094B\u0902 \u092E\u0947\u0902 \u0915\u094B\u0908 \u0938\u094D\u0915\u0948\u092E \u0938\u0902\u0915\u0947\u0924 \u0928 \u092E\u093F\u0932\u0928\u0947 \u0915\u0947 \u0915\u093E\u0930\u0923 \u0938\u094D\u0915\u094B\u0930 0/100 \u0939\u0948\u0964",
        summaryMild: (score, count) => `${count} \u092E\u093E\u092E\u0942\u0932\u0940 \u092F\u093E \u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0938\u0902\u0915\u0947\u0924 \u0915\u0947 \u0915\u093E\u0930\u0923 \u0938\u094D\u0915\u094B\u0930 ${score}/100 \u0939\u0948; \u0915\u094B\u0908 \u092C\u0921\u093C\u093E \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u092A\u0948\u091F\u0930\u094D\u0928 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964`,
        summarySingleVector: (score, count) => `\u092A\u0939\u091A\u093E\u0928\u0947 \u0917\u090F ${count} \u0916\u0924\u0930\u093E \u0938\u0902\u0915\u0947\u0924(\u0913\u0902) \u0938\u0947 \u0938\u094D\u0915\u094B\u0930 ${score}/100 \u092C\u0928\u093E\u0964 \u091C\u092C \u0924\u0915 \u090F\u0915 \u0938\u0947 \u0905\u0927\u093F\u0915 \u0938\u094D\u0935\u0924\u0902\u0924\u094D\u0930 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u092A\u0948\u091F\u0930\u094D\u0928 \u0928 \u092E\u093F\u0932\u0947\u0902, \u090F\u0915\u0932-\u0938\u094D\u0930\u094B\u0924 \u091A\u0947\u0924\u093E\u0935\u0928\u0940 100/100 \u0938\u0947 \u0928\u0940\u091A\u0947 \u0930\u0939\u0924\u0940 \u0939\u0948\u0964`,
        summaryMultiBelowMax: (score, count) => `${count} \u092A\u0941\u0937\u094D\u091F \u0916\u0924\u0930\u093E \u0938\u0902\u0915\u0947\u0924\u094B\u0902 \u0938\u0947 \u0938\u094D\u0915\u094B\u0930 ${score}/100 \u0939\u0948; \u0938\u0902\u092F\u0941\u0915\u094D\u0924 \u092D\u093E\u0930 100/100 \u0938\u0947 \u0915\u092E \u0930\u0939\u093E\u0964`,
        summaryCriticalMax: (count) => `${count} \u0938\u094D\u0935\u0924\u0902\u0924\u094D\u0930 \u0917\u0902\u092D\u0940\u0930 \u092C\u0939\u0941-\u0938\u094D\u0924\u0930\u0940\u092F \u0938\u0902\u0915\u0947\u0924\u094B\u0902 \u0915\u0947 \u0905\u0927\u093F\u0915\u0924\u092E \u0938\u0940\u092E\u093E \u0924\u0915 \u091C\u0941\u0921\u093C\u0928\u0947 \u0938\u0947 \u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0938\u094D\u0915\u094B\u0930 100/100 \u092A\u0939\u0941\u0902\u091A\u093E\u0964`,
        dampenerContext: (contexts, pts) => `\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0938\u0902\u0926\u0930\u094D\u092D (${contexts}) \u0928\u0947 \u0917\u0948\u0930-\u0917\u0902\u092D\u0940\u0930 \u0938\u094D\u0915\u094B\u0930 \u0915\u094B ${pts} \u0905\u0902\u0915 \u0915\u092E \u0915\u093F\u092F\u093E\u0964`
      },
      disclaimer: "\u0938\u0932\u093E\u0939\u0915\u093E\u0930 \u092E\u0942\u0932\u094D\u092F\u093E\u0902\u0915\u0928\u0964 \u092A\u0930\u094D\u092F\u093E\u092A\u094D\u0924 \u092A\u094D\u0930\u092E\u093E\u0923 \u0915\u0947 \u092C\u093F\u0928\u093E CyberShield \u0915\u093F\u0938\u0940 \u092D\u0940 \u0938\u0902\u0926\u0947\u0936 \u0915\u094B \u0928\u093F\u0936\u094D\u091A\u093F\u0924 \u0930\u0942\u092A \u0938\u0947 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u092F\u093E \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0928\u0939\u0940\u0902 \u092E\u093E\u0928\u0924\u093E\u0964",
      engineGemini: "CyberShield \u092C\u0939\u0941\u092D\u093E\u0937\u0940 \u0939\u093E\u0907\u092C\u094D\u0930\u093F\u0921 \u0907\u0902\u091C\u0928 (\u0928\u093F\u092F\u092E + URL \u091C\u093E\u0902\u091A + Gemini 4 AI) \u0926\u094D\u0935\u093E\u0930\u093E \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u093F\u0924\u0964",
      engineLocal: "CyberShield \u092C\u0939\u0941\u092D\u093E\u0937\u0940 \u0928\u093F\u092F\u092E \u0914\u0930 URL \u091C\u093E\u0902\u091A \u0907\u0902\u091C\u0928 \u0926\u094D\u0935\u093E\u0930\u093E \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u093F\u0924\u0964"
    }
  };
  return DICT[baseKey] || DICT.en;
}

// server/scamEngine.ts
var RISK_SCORE_CONFIG = {
  noRisk: 0,
  lowMax: 20,
  moderateMax: 40,
  mediumMax: 60,
  highMax: 80,
  criticalScore: 100
};
function getLocalizedMessages(lang) {
  return getLocalizedScamCopy(lang);
}
function detectBenignContext(text, sender, urlSummary) {
  const lower = text.toLowerCase();
  const senderLower = (sender || "").toLowerCase();
  const combined = `${lower} ${senderLower}`;
  const matchedContexts = [];
  const hasSuspiciousOrUnverifiedLink = urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl || urlSummary.hasUnverifiedExternalUrl;
  const hasSensitiveCredWord = /\b(otp|one[\s-]?time[\s-]?password|pin|cvv|password|passcode|verification code)\b|ಓಟಿಪಿ|ಪಿನ್|ಪಾಸ್‌ವರ್ಡ್|ओटीपी|पिन|पासवर्ड|او\s*ٹی\s*پی|پن|پاس\s*ورڈ|ஒடிபி|பின்|கடவுச்சொல்|ఓటీపీ|పిన్|పాస్‌వర్డ్|ഒടിപി|പിൻ|പാസ്‌വേഡ്/i.test(
    lower
  );
  const hasDoNotShare = /(?:do\s*not|don't|never|not\s+to)\s+(?:share|disclose|forward|tell)|nobody\s+from\s+(?:the\s+)?bank\s+will\s+ask|if\s+you\s+made\s+this\s+change|safely\s+ignore|ಹಂಚಿಕೊಳ್ಳಬೇಡಿ|ಯಾರಿಗೂ\s+ತಿಳಿಸಬೇಡಿ|साझा\s*न\s*करें|किसी\s*को\s*न\s*बताएं|शेयर\s*न\s*करें|شیئر\s*نہ\s*کریں|پگھیر\s*نہ\s*کریں|பகிராதீர்கள்|யாரிடமும்\s*சொல்லாதீர்கள்|పంచుకోవద్దు|ఎవరికీ\s*చెప్పవద్దు|പങ്കിടരുത്|ആരോടും\s*പറയരുത്/i.test(
    lower
  );
  const isProtectiveOtpNotice = hasSensitiveCredWord && hasDoNotShare && !hasSuspiciousOrUnverifiedLink;
  if (isProtectiveOtpNotice) matchedContexts.push("protective_otp");
  const isAcademicOrCollegeNotice = /(assignment|homework|semester|syllabus|timetable|exam\s+(?:schedule|timetable|hall|date)|lecture|professor|faculty|department\s+of|(?:dept|department|college)\s+notice|lab\s+(?:session|shifted|schedule|manual)|submission\s+deadline|project\s+review|hackathon|attendance|campus|vtu|internal\s+assessment|practical\s+exam|ನಿಯೋಜನೆ|ಪರೀಕ್ಷೆ|ಕಾಲೇಜು|ತರಗತಿ|असाइनमेंट|परीक्षा|कॉलेज|कक्षा|प्रोफेसर)/i.test(
    combined
  ) && !hasSuspiciousOrUnverifiedLink && !/(pay\s+fee\s+to\s+upi|enter\s+pin|lottery|customs)/i.test(lower);
  if (isAcademicOrCollegeNotice) matchedContexts.push("academic");
  const isRoutineBankNotice = /(debited\s+(?:by|for|with|from)|credited\s+(?:to|with|by)|avl\.?\s*bal|available\s+balance|upi\s*ref(?:\s*no)?|utr\s*(?:no)?|e-statement|account\s+statement|(?:official\s+)?(?:[a-z]+\s+)?bank\s+statement|statement\s+(?:is\s+ready|inside\s+(?:the\s+)?(?:official\s+)?[a-z]*\s*app)|a\/c\s*(?:no\.?|ending|x+\d{2,4})|payment\s+(?:of\s+[^\n.]{1,30}\s+)?(?:was\s+|is\s+)?successful|paid\s+(?:successfully|for\s+your)|payment\s+receipt|thank\s+you\s+for\s+(?:banking|your\s+(?:timely\s+)?payment|verifying)|cheque\s+book\s+request|has\s+been\s+dispatched|no\s+further\s+action\s+needed|ಖಾತೆಯಿಂದ\s*ಕಡಿತ|ಜಮಾ\s*ಆಗಿದೆ|ಲಭ್ಯವಿರುವ\s*ಬ್ಯಾಲೆನ್ಸ್|खाते\s*से\s*डेबिट|क्रेडिट\s*किए\s*गए|उपलब्ध\s*शेष)/i.test(
    lower
  ) && !hasSuspiciousOrUnverifiedLink && !/(suspend|block|deactivat|freeze|frozen|disconnect|share\s+your\s+(?:otp|pin)|enter\s+your\s+(?:upi\s+)?pin)/i.test(
    lower
  );
  if (isRoutineBankNotice) matchedContexts.push("bank_notice");
  const isGenuineDeliveryOrOrder = /(order\s*#?\s*[a-z0-9-]{4,}|your\s+(?:order|package|parcel)\s+(?:has\s+been\s+)?(?:successfully\s+)?delivered|out\s+for\s+delivery|shipped\s+via|delivered\s+successfully|successfully\s+delivered|order\s+confirmed|arriving\s+in\s+\d+|track\s+(?:your\s+)?(?:shipment|order|parcel)\s+(?:directly\s+)?(?:inside|in|on)\s+(?:the\s+)?official|deliveries\s+do\s+not\s+require\s+otp|ಆರ್ಡರ್\s*#|ವಿತರಣೆಗೆ\s*ಹೊರಟಿದೆ|ऑर्डर\s*#|डिलीवरी\s*के\s*लिए\s*निकला)/i.test(
    lower
  ) && !hasSuspiciousOrUnverifiedLink && !/(customs\s+fee|pay\s*₹?\d+.*release|incomplete\s+address.*click|re-?delivery\s+fee)/i.test(lower);
  if (isGenuineDeliveryOrOrder) matchedContexts.push("delivery");
  const hasFraudCueInGreeting = /\b(otp|pin|cvv|password|verification\s*code|6-digit|account\s*ban|suspend(?:ed)?|investment|vip\s*group|giveaway|winner|prize|fee|deposit|qr\s*code|upi|deleted|or\s*else)\b/i.test(
    lower
  );
  const isCasualConversation = !hasFraudCueInGreeting && (/^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|happy\s+birthday|thank\s+you\s+for\s+contacting|namaste|namaskara|ನಮಸ್ಕಾರ|नमस्ते)\b/i.test(
    lower.trim()
  ) || /(meeting\s+(?:is\s+scheduled|at|moved|rescheduled)|appointment\s+reminder|checkup\s+is\s+confirmed|send\s+me\s+the\s+notes|lunch|dinner|coffee|see\s+you\s+(?:tomorrow|today|at)|class\s+notes|pdf\s+notes|cyber\s+hygiene\s+tip|security\s+tip|uploaded\s+the\s+presentation|ಹೇಗಿದ್ದೀರಾ|ನೋಟ್ಸ್\s+ಕಳುಹಿಸಿ|मीटिंग|नोट्स\s+भेज)/i.test(
    lower
  ));
  if (isCasualConversation && urlSummary.urlsFound.length === 0) {
    matchedContexts.push("casual");
  }
  let dampeningPoints = 0;
  if (isProtectiveOtpNotice) dampeningPoints += 18;
  if (isAcademicOrCollegeNotice) dampeningPoints += 16;
  if (isRoutineBankNotice) dampeningPoints += 16;
  if (isGenuineDeliveryOrOrder) dampeningPoints += 16;
  if (isCasualConversation && urlSummary.urlsFound.length === 0) dampeningPoints += 14;
  return {
    matchedContexts,
    dampeningPoints: Math.min(28, dampeningPoints),
    isProtectiveOtpNotice,
    isRoutineBankNotice,
    isAcademicOrCollegeNotice,
    isGenuineDeliveryOrOrder,
    isCasualConversation
  };
}
function evaluateRuleSignals(text, sender, urlSummary, benign, lang, scamCategoryHint) {
  const L = getLocalizedMessages(lang);
  const lower = text.toLowerCase();
  const combinedLower = `${lower} ${(sender || "").toLowerCase()}`;
  const signals = [];
  const keywordsSet = /* @__PURE__ */ new Set();
  const hint = (scamCategoryHint || "").toLowerCase().trim();
  const isSocialCategory = hint === "social" || hint === "social_media" || hint === "instagram" || hint === "whatsapp" || hint === "facebook" || hint === "telegram" || hint === "youtube" || hint === "snapchat";
  const isPaymentsCategory = hint === "payments" || hint === "upi" || hint === "qr";
  const isJobsCategory = hint === "jobs" || hint === "job";
  const isBankingCategory = hint === "banking" || hint === "investments" || hint === "kyc";
  const isLinksCategory = hint === "links" || hint === "phishing" || hint === "url";
  const isCallsCategory = hint === "calls" || hint === "messages" || hint === "impersonation";
  const isGamingCategory = hint === "gaming";
  const textWithoutProtectiveClauses = text.replace(
    /(?:do\s*not|don't|never|not\s+to)\s+(?:share|disclose|forward|tell|give)[^.!?\n]*/gi,
    ""
  ).replace(/(?:ಹಂಚಿಕೊಳ್ಳಬೇಡಿ|ಯಾರಿಗೂ\s+ತಿಳಿಸಬೇಡಿ|साझा\s*न\s*करें|किसी\s*को\s*न\s*बताएं|शेयर\s*न\s*करें)/gi, "");
  const credTermMatch = textWithoutProtectiveClauses.match(
    /\b(otp|one[\s-]?time[\s-]?password|upi\s*pin|atm\s*pin|mpin|pin|cvv|password|passcode|verification\s*code|\d[\s-]?digit\s*(?:verification\s*)?code|security\s*code|card\s*number|debit\s*card|credit\s*card|netbanking\s*id)\b|ಓಟಿಪಿ|ಪಿನ್|ಪಾಸ್‌ವರ್ಡ್|ಸಿವಿವಿ|ओटीपी|पिन|पासवर्ड|सीवीवी|او\s*ٹی\s*پی|پن|پاس\s*ورڈ|سی\s*وی\s*وی|ஒடிபி|பின்|கடவுச்சொல்|ఓటీపీ|పిన్|పాస్‌వర్డ్|ഒടിപി|പിൻ|പാസ്‌വേഡ്/i
  );
  const credActionMatch = textWithoutProtectiveClauses.match(
    /\b(share|send|tell|give|provide|forward|enter|submit|reply\s+with|type|bhejo|batao|daalo|hanchikolli|kodu)\b|\b(?:confirm|verify)\s+(?:your\s+)?(?:otp|one[\s-]?time[\s-]?password|upi\s*pin|atm\s*pin|mpin|pin|cvv|password|passcode|card|mobile\s*number)|ಹಂಚಿ|ಕಳುಹಿಸಿ|ನಮೂದಿಸಿ|ತಿಳಿಸಿ|ನೀಡಿ|साझा\s*करें|भेजें|दर्ज\s*करें|डालें|बताएं|दें|شیئر\s*کریں|بھیجیں|درج\s*کریں|بتائیں|பகிரவும்|அனுப்பவும்|உள்ளிடவும்|పంపండి|ఎంటర్\s*చేయండి|చెప్పండి|അയയ്ക്കുക|നൽകുക|പങ്കിടുക/i
  );
  const isBenignPasswordNotification = /\bpassword\s+(?:was\s+)?(?:changed|updated|reset)\s+successfully\b/i.test(lower) && !urlSummary.hasMaliciousUrl && !urlSummary.hasShortenedUrl && !urlSummary.hasUnverifiedExternalUrl;
  const isProtectiveOnly = (benign.isProtectiveOtpNotice || isBenignPasswordNotification) && !urlSummary.hasMaliciousUrl && !/(reply\s+with\s+(?:your\s+)?otp|send\s+(?:me\s+)?(?:the\s+)?otp|enter\s+(?:your\s+)?(?:otp|pin|cvv)\s+(?:at|on|here|link))/i.test(
    lower
  );
  if (credTermMatch && credActionMatch && !isProtectiveOnly) {
    const matched = [credTermMatch[0], credActionMatch[0]];
    keywordsSet.add(credTermMatch[0]);
    signals.push({
      id: "credential_theft",
      category: "credential_theft",
      weight: 76,
      floorScore: 76,
      matchedTerms: matched,
      warningMessage: L.warnings.credential_theft
    });
  }
  const normalizedUpiText = text.replace(/(upi:\/\/[^\s]+)/gi, (uri) => {
    try {
      return decodeURIComponent(uri.replace(/\+/g, " "));
    } catch {
      return uri.replace(/\+/g, " ");
    }
  });
  const upiReceiveTrapMatch = normalizedUpiText.match(
    /(?:enter|type|put|dal[oe]?|ನಮೂದಿಸಿ|ಹಾಕಿ|दर्ज\s*करें|डालें|درج\s*کریں|உள்ளிடவும்|ఎంటర్\s*చేಯండి|നൽകുക).{0,40}(?:upi\s*pin|pin|پن|பின்|పిన్|പിൻ).{0,40}(?:receive|get|claim|credit|cashback|refund|ಪಡೆಯಲು|ಬರಲು|पाने|प्राप्त|وصول|பெற|పొందడానికి|ലഭിക്കാൻ)|(?:scan|accept|approve|pay|send).{0,55}(?:qr|collect\s*request|payment\s*request|upi\s+collect|request|₹?\s*\d+|money|fee|now).{0,55}(?:receive|get|claim|refund|cashback|reward|prize|ಪಡೆಯಲು|पाने|وصول|பெற|పొందడానికి|ലഭിക്കാൻ)|(?:receive|get|claim).{0,55}(?:money|cashback|refund|reward|prize|amount|₹|rs)[\s\S]{0,65}(?:enter\s+(?:your\s+)?(?:upi\s+)?pin|approve\s+(?:the\s+)?(?:upi\s+)?(?:collect\s+)?request|scan\s+(?:the\s+)?qr|pay\s+(?:₹|rs\.?)?\s*\d*)/i
  );
  const upiDirectCue = isPaymentsCategory && (/(?:upi|pin|qr|paytm|phonepe|gpay|collect|refund|cashback|payment\s*request)/i.test(lower) && /(?:enter|scan|approve|accept|send|pin|link|pay|code|transfer|amount|₹|rs)/i.test(lower));
  if (upiReceiveTrapMatch || upiDirectCue) {
    const term = upiReceiveTrapMatch ? upiReceiveTrapMatch[0].slice(0, 40) : "Payment & UPI Request Trap";
    keywordsSet.add(term);
    signals.push({
      id: "upi_collect_trap",
      category: "upi_collect_trap",
      weight: 80,
      floorScore: 80,
      matchedTerms: [term],
      warningMessage: L.warnings.upi_collect_trap
    });
  }
  const kycOrAccountMatch = combinedLower.match(
    /\b(kyc|re-?kyc|pan\s*(?:card|update|link)?|aadhaar|bank\s*account|sbi|hdfc|icici|axis|kotak|electricity|sim\s*(?:card)?|fastag|credit\s*card)\b|ಕೆವೈಸಿ|ಪ್ಯಾನ್|ಆಧಾರ್|ಬ್ಯಾಂಕ್\s*ಖಾತೆ|ವಿದ್ಯುತ್|केवाईसी|पैन|आधार|बैंक\s*खाता|बिजली|کے\s*وائی\s*سی|بینک|کھاتہ|آدھار|கேஒய்சி|வங்கி|கணக்கு|ஆதார்|కెవైసి|బ్యాంక్|ఖాతా|ఆధార్|കെവൈസി|ബാങ്ക്|അക്കൗണ്ട്|ആധാർ/i
  );
  const suspensionThreatMatch = lower.match(
    /\b(suspend(?:ed)?|suspension|block(?:ed)?|deactivat(?:ed?|ion)|freeze|frozen|terminat(?:ed?|ion)|disconnect(?:ed)?|expire\s+today|permanently\s+closed|khata\s+band)\b|ಅಮಾನತು|ಬ್ಲಾಕ್|ಸ್ಥಗಿತ|(?:ಸಂಪರ್ಕ|ವಿದ್ಯುತ್|ಖಾತೆ)\s*ಕಡಿತ|ಕಡಿತಗೊಳಿಸ|ನಿಷ್ಕ್ರಿಯ|निलंबित|ब्लॉक|बंद\s*हो|निष्क्रिय|काट\s*दी|معطل|بلاک|بند\s*کر|منجمد|முடக்க|நிறுத்த|பிளாக்|బ్లాక్|నిలిపివే|మూసివే|തടയ|ബ്ലോക്ക്|മരവിപ്പിക്ക/i
  );
  const actionLureMatch = lower.match(
    /\b(click|link|update|verify|complete|download|call|portal|http|bit\.ly|tinyurl)\b|ಕ್ಲಿಕ್|ಲಿಂಕ್|ನವೀಕರಿಸಿ|ಪರಿಶೀಲಿಸಿ|ಕರೆ\s*ಮಾಡಿ|क्लिक|लिंक|अपडेट|सत्यापित|कॉल\s*करें|کلک|لنک|اپڈیٹ|تصدیق|کال\s*کریں|கிளிக்|லிங்க்|இணைப்பு|புதுப்பிக்க|சரிபார்க்க|క్లిక్|లింక్|అప్‌డేట్|ధృవీకరించ|ക്ലിക്ക്|ലിങ്ക്|അപ്ഡേറ്റ്|പരിശോധിക്ക/i
  );
  const hasPersonalMobile = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(text);
  const hasSuspiciousOrUnknownUrl = urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl || urlSummary.hasUnverifiedExternalUrl;
  const hasExplicitKycDemand = /\b(?:update|complete|verify)\s+(?:your\s+)?(?:kyc|re-?kyc|pan|aadhaar)\b/i.test(lower);
  const bankingDirectCue = isBankingCategory && (/(?:bank|account|kyc|pan|aadhaar|sbi|hdfc|icici|axis|loan|freeze|blocked|invest|trading|profit|pension|debit)/i.test(
    combinedLower
  ) || hasSuspiciousOrUnknownUrl || hasPersonalMobile);
  if ((kycOrAccountMatch || bankingDirectCue) && (suspensionThreatMatch || actionLureMatch && !benign.isRoutineBankNotice && !benign.isProtectiveOtpNotice && (hasSuspiciousOrUnknownUrl || hasPersonalMobile || hasExplicitKycDemand || isBankingCategory))) {
    const terms = [kycOrAccountMatch?.[0] || "Banking & Investment Alert", suspensionThreatMatch?.[0] || actionLureMatch?.[0] || "KYC"];
    keywordsSet.add(terms.join(" / "));
    const strong = Boolean(
      suspensionThreatMatch && (actionLureMatch || urlSummary.urlsFound.length > 0 || hasPersonalMobile)
    );
    signals.push({
      id: "kyc_suspension",
      category: "kyc_suspension",
      weight: strong ? 72 : 45,
      floorScore: strong ? 72 : 50,
      matchedTerms: terms,
      warningMessage: L.warnings.kyc_suspension
    });
  }
  const apkOrRemoteMatch = lower.match(
    /(\.apk\b|anydesk|teamviewer|quicksupport|rustdesk|screen\s*share\s*app|unknown\s+sources|install\s+(?:this\s+)?app\s+(?:from|via)\s+(?:link|whatsapp|telegram))/i
  );
  if (apkOrRemoteMatch) {
    keywordsSet.add(apkOrRemoteMatch[0]);
    signals.push({
      id: "malware_apk_remote",
      category: "malware_apk_remote",
      weight: 78,
      floorScore: 78,
      matchedTerms: [apkOrRemoteMatch[0]],
      warningMessage: L.warnings.malware_apk_remote
    });
  }
  if (/(registration\s*fee|processing\s*fee|security\s*deposit|training\s*fee|refundable\s*fee)/i.test(lower) && /(job|offer\s*letter|interview|hiring|selected|shortlisted|loan\s*approved|ಉದ್ಯೋಗ|ನೌಕರಿ|नौकरी)/i.test(lower)) {
    keywordsSet.add("Job / Loan Registration Fee");
    signals.push({
      id: "advance_fee_job",
      category: "advance_fee_lure",
      weight: 74,
      floorScore: 74,
      matchedTerms: ["Registration / Processing Fee"],
      warningMessage: L.warnings.advance_fee_lure,
      subCategoryKey: "scamJobLottery"
    });
  }
  const lotteryMatch = lower.match(
    /\b(lottery|lucky\s*draw|kbc|jackpot|bumper\s*prize|prize\s*money|won\s*(?:₹|rs\.?|inr|\$)\s*\d[\d,]*|you\s+(?:have\s+)?won)\b|ಲಾಟರಿ|ಬಹುಮಾನ|लॉटरी|इनाम/i
  );
  if (lotteryMatch && /(processing\s*fee|customs\s*(?:fee|duty)|gst|tax|fee|claim|pay|deposit|upi|bank\s*details|whatsapp|congratulations)/i.test(lower)) {
    const term = lotteryMatch[0].slice(0, 40).trim();
    keywordsSet.add(term);
    signals.push({
      id: "lottery_prize_scam",
      category: "advance_fee_lure",
      weight: 76,
      floorScore: 76,
      matchedTerms: [term],
      warningMessage: L.warnings.lottery_scam,
      subCategoryKey: "scamLottery"
    });
  }
  const mentionsSupportBrand = /(customer\s*care|helpline|support\s*(?:number|executive|desk)|refund\s*(?:desk|help)|toll[\s-]?free)/i.test(lower) && /(sbi|hdfc|icici|axis|paytm|phonepe|gpay|google\s*pay|amazon|flipkart|bank|courier|bluedart|delhivery)/i.test(
    combinedLower
  );
  const hasPersonalMobileNumber = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(text);
  const callsImpersonationCue = isCallsCategory && /(?:call\s*(?:back|immediately|now)|missed\s*call|ivr|officer|verification|otp|pin|blocked|suspended|trai|telecom|sim)/i.test(
    lower
  ) && !benign.isRoutineBankNotice && !benign.isProtectiveOtpNotice && !benign.isCasualConversation;
  if (mentionsSupportBrand && hasPersonalMobileNumber && !benign.isRoutineBankNotice || callsImpersonationCue) {
    keywordsSet.add(callsImpersonationCue ? "Caller / SMS Impersonation Cue" : "Support + Personal Mobile");
    signals.push({
      id: "fake_support_impersonation",
      category: "fake_support_impersonation",
      weight: 70,
      floorScore: 70,
      matchedTerms: [callsImpersonationCue ? "Caller / SMS Impersonation" : "Customer Support / Personal Mobile"],
      warningMessage: L.warnings.fake_support_impersonation
    });
  }
  const authorityThreatMatch = lower.match(
    /\b(digital\s*arrest|arrest\s*warrant|cbi|ncb|enforcement\s*directorate|crime\s*branch|cyber\s*police|drugs\s+in\s+(?:your\s+)?parcel|illegal\s+parcel|income\s*tax\s*refund.*(?:apk|pin|verify|click)|tax\s*evasion\s*notice)\b|ಡಿಜಿಟಲ್\s*ಅರೆಸ್ಟ್|ಬಂಧನ\s*ವಾರಂಟ್|ಪೊಲೀಸ್\s*ಕ್ರಮ|डिजिटल\s*अरेस्ट|गिरफ्तारी\s*वारंट|पुलिस\s*कार्रवाई/i
  );
  if (authorityThreatMatch) {
    keywordsSet.add(authorityThreatMatch[0]);
    signals.push({
      id: "authority_threat",
      category: "authority_threat",
      weight: 78,
      floorScore: 78,
      matchedTerms: [authorityThreatMatch[0]],
      warningMessage: L.warnings.authority_threat
    });
  }
  const hasMoneyOrFeeWord = /(\₹|\brs\.?\b|\binr\b|\busd\b|\$|fee|deposit|pay|payment|upi|crypto|usdt|bitcoin|invest|profit|returns|cashback|refund|ಶುಲ್ಕ|ಹಣ|ಪಾವತಿ|शुल्क|पैसे|भुगतान|निवेश)/i.test(lower);
  const hasLureOrUrgency = /(collab|sponsorship|blue\s*tick|verify\s*badge|guaranteed|double|urgent|limited|exclusive|ಬಹುಮಾನ|ಉಚಿತ|गारंटी|तुरंत)/i.test(lower);
  const hasAnyLinkOrHandle = urlSummary.urlsFound.length > 0 || /(dm\s*me|message\s*me|t\.me\/|chat\.whatsapp\.com|wa\.me\/|@[a-z0-9._-]{3,})/i.test(lower);
  const investmentPonziMatch = lower.match(
    /\b(guaranteed\s+(?:daily\s+)?(?:profit|returns?)|double\s+your\s+(?:money|crypto|usdt|investment)|(?:200|300|500)%\s*(?:profit|return)|risk[\s-]?free\s+(?:trading|investment|crypto)|vip\s+(?:trading|stock|crypto)\s+(?:signal\s+)?group)\b/i
  );
  if (investmentPonziMatch || isBankingCategory && /(?:invest|trading|crypto|profit|returns|ponzi|scheme|loan\s+approved)/i.test(combinedLower) && (hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.urlsFound.length > 0) && !benign.isRoutineBankNotice) {
    const term = investmentPonziMatch?.[0] || "Suspicious Investment / Crypto Offer";
    keywordsSet.add(term.slice(0, 40));
    signals.push({
      id: "investment_ponzi_fraud",
      category: "money_multiplication_lure",
      weight: 76,
      floorScore: 74,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.investment_fraud,
      subCategoryKey: "scamInvestment"
    });
  }
  const moneyMultiplicationMatch = lower.match(
    /\b(?:give|send|transfer|pay|deposit|invest)\s*(?:me|us)?\s*(?:₹|rs\.?|inr|\$)?\s*(\d+[\d,]*)\s*(?:[\s\S]{0,40}?)(?:i['’]?ll\s+(?:give|send|pay|return)|i\s+will\s+(?:give|send|pay|return)|(?:you\s+will|you['’]?ll|u['’]?ll|u\s+will)\s+(?:get|receive|have)|(?:to|and)\s+(?:get|receive)|(?:get|receive|returns?|back|earn))\s*(?:u|you|me)?\s*(?:₹|rs\.?|inr|\$)?\s*(\d+[\d,]*)\b/i
  );
  const moneyMultiplierWords = lower.match(
    /\b((?:double|triple|10x|20x|50x|100x)\s+(?:your\s+)?(?:money|cash|investment|deposit|funds)|turn\s+(?:₹|rs\.?|\$)?\s*\d+\s+into\s+(?:₹|rs\.?|\$)?\s*\d+|(?:send|give)\s+(?:₹|rs\.?|\$)?\s*\d+[\s\S]{0,30}?(?:receive|get|earn)\s+(?:₹|rs\.?|\$)?\s*\d{3,}|(?:500|1000|2000)\s*(?:₹|rs)?\s*(?:will\s+become|ban\s*jaenge)\s*\d{4,})\b|ಹಣ\s*ದುಪ್ಪಟ್ಟು|ಹಣ\s*(?:ಡಬಲ್|ಮಲ್ಟಿಪ್ಲೈ)|पैसे\s*दोगुने|पैसे\s*(?:डबल|मल्टीप्लाई)/i
  );
  const matchedMoneyLure = moneyMultiplicationMatch ? moneyMultiplicationMatch[0] : moneyMultiplierWords ? moneyMultiplierWords[0] : null;
  if (matchedMoneyLure) {
    const cleanTerm = matchedMoneyLure.slice(0, 50).trim();
    keywordsSet.add(cleanTerm);
    signals.push({
      id: "money_multiplication_lure",
      category: "money_multiplication_lure",
      weight: 80,
      floorScore: 78,
      matchedTerms: [cleanTerm],
      warningMessage: L.warnings.money_multiplication_lure,
      subCategoryKey: "scamMoneyMultiplication"
    });
  }
  const accountDeletionMatch = lower.match(
    /\b(?:account\s+(?:will\s+be\s+|is\s+going\s+to\s+be\s+)?(?:deleted|terminated|destroyed|wiped|permanently\s+closed)|delete\s+(?:your|ur)?\s*account|account\s+deletion|delete\s+account)\b|ಖಾತೆ\s*(?:ಡಿಲೀಟ್|ರದ್ದು|ತೆಗೆದುಹಾಕ)|ಖಾತೆಯನ್ನು\s*(?:ರದ್ದು|ಡಿಲೀಟ್)|खाता\s*(?:डिलीट|हटा\s*दिया)|अकाउंट\s*डिलीट/i
  );
  const coerciveThreatMatch = lower.match(
    /\b(?:or\s+else\s+(?:ur|your)?\s*account|or\s+else\b|otherwise\s+(?:ur|your)?\s*account|unless\s+you\s+(?:pay|send|give)|if\s+you\s+(?:don['’]?t|do\s+not)\s+(?:pay|send|give)|face\s+(?:legal|police|strict|severe)\s+action|strict\s+action\s+will\s+be\s+taken|police\s+complaint\s+(?:will\s+be\s+)?(?:filed|registered)|legal\s+notice\s+will\s+be\s+sent|fir\s+will\s+be\s+filed|within\s+\d+\s+(?:hours?|hrs?|mins?)\s+or\s+else|threaten|blackmail|extortion|pay\s+(?:me|us)?\s*(?:now\s+)?or\s+i\s+will|leak\s+(?:your|ur)\s+(?:data|photos?|videos?))\b|ಇಲ್ಲದಿದ್ದರೆ\s*(?:ಖಾತೆ|ಕ್ರಮ)|अन्यथा\s*(?:खाता|कार्रवाई)|वरना\s*(?:अकाउंट|खाता)/i
  );
  const matchedThreat = accountDeletionMatch ? accountDeletionMatch[0] : coerciveThreatMatch ? coerciveThreatMatch[0] : null;
  if (matchedThreat) {
    const cleanThreat = matchedThreat.slice(0, 50).trim();
    keywordsSet.add(cleanThreat);
    signals.push({
      id: "coercion_threat",
      category: "coercion_threat",
      weight: 82,
      floorScore: 80,
      matchedTerms: [cleanThreat],
      warningMessage: L.warnings.coercion_threat,
      subCategoryKey: "scamCoercion"
    });
  }
  const hasFinancialAskOrLure = Boolean(
    matchedMoneyLure || signals.some((s) => s.category === "money_multiplication_lure" || s.category === "advance_fee_lure" || s.category === "upi_collect_trap") || hasMoneyOrFeeWord && /(give|send|pay|transfer|deposit|bhejo|kodu)/i.test(lower)
  );
  const hasCoercionOrThreat = Boolean(
    matchedThreat || signals.some((s) => s.category === "coercion_threat" || s.category === "authority_threat")
  );
  if (hasFinancialAskOrLure && hasCoercionOrThreat) {
    const comboTerms = [
      matchedMoneyLure?.slice(0, 40) || "Unrealistic Financial Demand",
      matchedThreat?.slice(0, 40) || "Account Deletion / Threat"
    ].filter(Boolean);
    comboTerms.forEach((t) => keywordsSet.add(t));
    signals.push({
      id: "coercive_financial_extortion",
      category: "coercion_threat",
      weight: 92,
      floorScore: 88,
      matchedTerms: comboTerms,
      warningMessage: "Critical Coercive Fraud: Unrealistic money demands combined with threats of account deletion or penalties.",
      subCategoryKey: "scamCoercion"
    });
  }
  const urgentImpersonationMatch = lower.match(
    /\b(?:lost\s+my\s+phone|using\s+(?:a\s+)?friend['’]?s\s+number|new\s+number.*urgent.*(?:send|pay|upi|transfer)|(?:hi|hey)\s+(?:mom|dad|bro|sis|friend).{0,50}(?:send|pay|transfer).{0,35}(?:₹|rs\.?|\$|upi|urgent))\b/i
  );
  if (urgentImpersonationMatch) {
    const term = urgentImpersonationMatch[0].slice(0, 45).trim();
    keywordsSet.add(term);
    signals.push({
      id: "urgent_friend_impersonation",
      category: "fake_support_impersonation",
      weight: 76,
      floorScore: 74,
      matchedTerms: [term],
      warningMessage: "Urgent impersonation request: claims a lost phone or emergency to pressure immediate UPI/money transfer.",
      subCategoryKey: "scamImpersonation"
    });
  }
  const courierMentionMatch = lower.match(
    /\b(india\s*post|parcel|package|courier|shipment|dhl|fedex|bluedart|blue\s*dart|delhivery|dtdc|ekart)\b/i
  );
  const courierTrapMatch = lower.match(
    /\b(incomplete\s+address|could\s+not\s+be\s+delivered|cannot\s+be\s+delivered|delivery\s+(?:failed|suspended|on\s+hold)|update\s+(?:your\s+)?(?:address|details)|re-?delivery\s*fee|customs\s*(?:clearance|fee|duty)|reschedule\s*delivery)\b/i
  );
  if (courierMentionMatch && courierTrapMatch && (urlSummary.urlsFound.length > 0 || hasMoneyOrFeeWord || /\b(within\s+\d+\s*(?:hours?|hrs?)|immediately|today|urgent)\b/i.test(lower))) {
    const term = courierTrapMatch[0].slice(0, 42).trim();
    keywordsSet.add(term);
    signals.push({
      id: "courier_phishing",
      category: "url_threat",
      weight: 74,
      floorScore: 72,
      matchedTerms: [term],
      warningMessage: L.warnings.courier_phishing,
      subCategoryKey: "scamCourier"
    });
  }
  const igMention = /\b(instagram|insta|ig\s*dm|reels?|blue\s*tick|verified\s*badge)\b|ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್|इंस्टाग्राम/i.test(combinedLower) || hint === "instagram" || isSocialCategory;
  const igLure = lower.match(/\b(brand\s*(?:ambassador|collab|collaboration|sponsorship)|paid\s*sponsorship|copyright\s*infringement.*instagram|blue\s*(?:tick|badge)\s*(?:verify|verification)|won\s+(?:our\s+)?(?:instagram|ig)\s+giveaway|shipping\s+fee\s+for\s+(?:prize|collab))\b/i);
  if (igMention && (igLure || hasLureOrUrgency || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl)) {
    const term = igLure?.[0] || "Instagram DM / Offer";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(igLure || hasMoneyOrFeeWord && hasLureOrUrgency || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "instagram_scam",
      category: "instagram_scam",
      weight: strong ? 72 : 46,
      floorScore: strong ? 70 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.instagram_scam
    });
  }
  const waMention = /\b(whatsapp|wa\.me|chat\.whatsapp\.com|whatsapp\s*(?:official|support|team|admin|group|lottery))\b|ವಾಟ್ಸಾಪ್|व्हाट्सएप/i.test(combinedLower) || hint === "whatsapp" || isSocialCategory;
  const waLure = lower.match(/\b(chat\.whatsapp\.com\/[a-z0-9]+|whatsapp\s+(?:official\s+)?(?:customer\s*support|support\s*team|security\s*team|help\s*desk|pink|gold|gb\s*update|verification\s*code)|lost\s+my\s+phone.*send\s+money|changed\s+my\s+number.*urgent.*(?:pay|upi|transfer)|(?:added\s+you\s+to|join\s+(?:our|this)).{0,25}(?:vip|stock|trading|investment|crypto)\s*group|(?:share|send).{0,25}(?:\d[\s-]?digit|verification)\s*code|prevent\s+account\s+ban)\b/i);
  if (waMention && (waLure || hasLureOrUrgency && hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl)) {
    const term = waLure?.[0] || "WhatsApp Scam Indicator";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(waLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "whatsapp_scam",
      category: "whatsapp_scam",
      weight: strong ? 72 : 44,
      floorScore: strong ? 70 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.whatsapp_scam
    });
  }
  const fbMention = /\b(facebook|fb\s*(?:marketplace|ad|page)|marketplace|meta\s*(?:support|business|copyright))\b|ಫೇಸ್‌ಬುಕ್|फेसबुक/i.test(combinedLower) || hint === "facebook" || isSocialCategory;
  const fbLure = lower.match(/\b(marketplace.*(?:qr|upi|advance|courier|brother\s+will\s+pick)|page\s+(?:will\s+be\s+)?(?:disabled|restricted|deleted).*meta|facebook\s+(?:giveaway|lottery|copyright)|send\s+courier\s+agent\s+with\s+cash.*pay\s+insurance)\b/i);
  if (fbMention && (fbLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = fbLure?.[0] || "Facebook Scam Pattern";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(fbLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "facebook_scam",
      category: "facebook_scam",
      weight: strong ? 72 : 44,
      floorScore: strong ? 70 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.facebook_scam
    });
  }
  const tgMention = /\b(telegram|t\.me|telegram\.me)\b|ಟೆಲಿಗ್ರಾಮ್|टेलीग्राम/i.test(combinedLower) || hint === "telegram" || isSocialCategory;
  const tgLure = lower.match(/\b(t\.me\/[a-z0-9_]+|telegram\s*(?:vip|investment|crypto|trading|signal|airdrop|admin|task)|guaranteed\s+(?:daily\s+)?(?:profit|returns?)|double\s+your\s+(?:money|crypto|usdt)|prepaid\s+task|merchant\s+task)\b/i);
  if (tgMention && (tgLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = tgLure?.[0] || "Telegram Group / Offer";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(tgLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "telegram_scam",
      category: "telegram_scam",
      weight: strong ? 74 : 46,
      floorScore: strong ? 72 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.telegram_scam
    });
  }
  const ytMention = /\b(youtube|youtu\.be|yt\s*channel|subscribers?|creator\s*collab)\b|ಯೂಟ್ಯೂಬ್|यूट्यूब/i.test(combinedLower) || hint === "youtube" || isSocialCategory;
  const ytLure = lower.match(/\b(selected\s+(?:as\s+)?(?:giveaway\s+)?winner|comment\s+winner|message\s+me\s+on\s+telegram|claim\s+your\s+(?:iphone|macbook|prize)|sponsorship\s+(?:contract|kit).*(?:\.exe|\.zip|\.apk|password)|youtube\s+support\s+strike)\b/i);
  if (ytMention && (ytLure || hasLureOrUrgency && (hasAnyLinkOrHandle || hasMoneyOrFeeWord))) {
    const term = ytLure?.[0] || "YouTube Giveaway / Promo";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(ytLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "youtube_scam",
      category: "youtube_scam",
      weight: strong ? 72 : 45,
      floorScore: strong ? 70 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.youtube_scam
    });
  }
  const snapMention = /\b(snapchat|snap\+|my\s*eyes\s*only|snapscore|snap\s*streak)\b|ಸ್ನ್ಯಾಪ್‌ಚಾಟ್|स्नैपचैट/i.test(combinedLower) || hint === "snapchat" || isSocialCategory;
  const snapLure = lower.match(/\b(free\s+snap\+|snapchat\s+(?:support|verify|hack|unlock)|leaked\s+(?:photos?|videos?|snaps?)|send\s+(?:money|gift\s*card)\s+or\s+i\s+will\s+(?:share|expose|post)|friend\s+from\s+snap.*urgent)\b/i);
  if (snapMention && (snapLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = snapLure?.[0] || "Snapchat Scam Pattern";
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(snapLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: "snapchat_scam",
      category: "snapchat_scam",
      weight: strong ? 74 : 44,
      floorScore: strong ? 72 : void 0,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.snapchat_scam
    });
  }
  const gamingPlatformMention = /\b(gaming|game[\s_-]*(?:id|account|top[\s_-]?up|reward|giveaway|coins?|login)|bgmi|pubg|free[\s_-]?fire|garena|krafton|roblox|robux|valorant|riot[\s_-]?games?|steam|steamcommunity|steam[\s_-]?guard|fortnite|v[\s-]?bucks|supercell|clash[\s_-]?of[\s_-]?clans|brawl[\s_-]?stars|cod[\s_-]?mobile|call[\s_-]?of[\s_-]?duty|minecraft|codashop|unipin|uc|diamonds?|gems|royal[\s_-]?pass|elite[\s_-]?pass|battle[\s_-]?pass|glacier[\s_-]?skin|evo[\s_-]?gun|player[\s_-]?(?:id|uid)|gamer[\s_-]?tag|esports|scrims?|tournament)\b|ಗೇಮಿಂಗ್|ಡೈಮಂಡ್|ಟೂರ್ನಮೆಂಟ್|गेमिंग|डायमंड|टूर्नामेंट/i.test(
    combinedLower
  ) || urlSummary.findings.some((f) => Boolean(f.impersonatedBrand?.startsWith("Gaming Platforms"))) || isGamingCategory;
  const gamingFreeCurrencyMatch = lower.match(
    /\b((?:free|unlimited|claim|get|instant)[\s_-]+(?:\d[\d,]*[\s_-]+)?(?:uc|diamonds?|coins?|robux|v[\s-]?bucks|gems|cp|vp|skins?|royal[\s_-]?pass|elite[\s_-]?pass)|(?:uc|diamonds?|coins?|robux|v[\s-]?bucks|gems)[\s_-]+(?:generator|hack|mod[\s_-]?apk|claim)|ಉಚಿತ\s*(?:ಡೈಮಂಡ್|ಯುಸಿ|ಕಾಯಿನ್)|मुफ्त\s*(?:डायमंड|यूसी|कॉइन))\b/i
  );
  const gamingRewardGiveawayMatch = lower.match(
    /\b(gaming[\s_-]*(?:giveaway|reward)|(?:mystery[\s_-]*(?:box|crate)|legendary[\s_-]?skin|rare[\s_-]?bundle|royal[\s_-]?pass|elite[\s_-]?pass|battle[\s_-]?pass|evo[\s_-]?gun|glacier[\s_-]?m416).{0,35}(?:claim|won|winner|giveaway|reward|free|unlock|redeem)|(?:won|winner|selected).{0,35}(?:skin|bundle|uc|diamonds?|robux|gaming[\s_-]?reward|redeem[\s_-]?code)|garena[\s_-]?rewards?|gaming[\s_-]?rewards?)\b/i
  );
  const gamingTournamentScamMatch = lower.match(
    /\b((?:tournament|esports|championship|scrims?|custom[\s_-]?room|qualifier|squad[\s_-]?slot).{0,55}(?:entry[\s_-]?fee|registration[\s_-]?fee|slot[\s_-]?fee|joining[\s_-]?fee|pay\s*(?:₹|rs\.?|inr)?\s*\d+|upi|confirm[\s_-]?slot)|(?:entry[\s_-]?fee|registration[\s_-]?fee|slot[\s_-]?fee).{0,45}(?:tournament|scrims?|esports|prize[\s_-]?pool|cash[\s_-]?prize)|esports[\s_-]?slots?)\b/i
  );
  const gamingAccountTheftMatch = lower.match(
    /\b((?:bgmi|krafton|free[\s_-]?fire|garena|roblox|steam|valorant|riot|supercell|gaming)[\s_-]*(?:account|id).{0,40}(?:ban(?:ned)?|suspend(?:ed)?|flagged|report(?:ed)?|lock(?:ed)?|hack(?:ed)?|compromised|verify|appeal)|(?:appeal[\s_-]+(?:the[\s_-]+)?ban|ban[\s_-]+appeal|reported[\s_-]+(?:your[\s_-]+)?(?:steam|valorant|bgmi|roblox)[\s_-]+account|steam[\s_-]*guard[\s_-]*code|2fa[\s_-]*backup[\s_-]*code|inventory[\s_-]+(?:will[\s_-]+be[\s_-]+)?deleted|confirm[\s_-]+(?:your[\s_-]+)?(?:player[\s_-]?(?:id|uid)|game)[\s_-]+password))\b/i
  );
  const gamingFakeTopupMatch = lower.match(
    /\b((?:cheap|discount(?:ed)?|\d{2}%[\s_-]*off|flash[\s_-]*sale).{0,35}(?:uc|diamonds?|robux|vp|top[\s_-]?up|codashop|unipin|gift[\s_-]?card)|(?:uc|diamonds?|robux|vp|top[\s_-]?up).{0,35}(?:50%|60%|70%|80%|90%)[\s_-]*off|(?:instant[\s_-]+(?:uid[\s_-]+)?top[\s_-]?up|top[\s_-]?up[\s_-]+(?:offer|deal|refund|cashback)|cheap[\s_-]?uc).{0,45}(?:upi|pay|qr|pin|advance|telegram|whatsapp|store))\b/i
  );
  const gamingPhishingLinkCue = gamingPlatformMention && (urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl || urlSummary.hasUnverifiedExternalUrl && /(login|signin|sign[\s_-]?in|verify|claim|redeem|reward|giveaway|appeal|top[\s_-]?up|uc|diamond|robux|skin|ban|auth)/i.test(
    combinedLower
  ));
  const gamingMildUnverifiedCue = gamingPlatformMention && urlSummary.hasUnverifiedExternalUrl && !urlSummary.hasMaliciousUrl && !gamingFreeCurrencyMatch && !gamingRewardGiveawayMatch && !gamingTournamentScamMatch && !gamingAccountTheftMatch && !gamingFakeTopupMatch && !gamingPhishingLinkCue;
  const isProtectiveGamingNotice = /\b(do\s*not|don't|never)\s+share\s+(?:your\s+)?(?:game|gaming|steam|roblox|riot|krafton|bgmi|2fa|password|otp)\b/i.test(
    lower
  ) && !urlSummary.hasMaliciousUrl && !urlSummary.hasShortenedUrl && !gamingFreeCurrencyMatch && !gamingTournamentScamMatch && !gamingFakeTopupMatch;
  if (gamingPlatformMention && !isProtectiveGamingNotice && (gamingFreeCurrencyMatch || gamingRewardGiveawayMatch || gamingTournamentScamMatch || gamingAccountTheftMatch || gamingFakeTopupMatch || gamingPhishingLinkCue || gamingMildUnverifiedCue)) {
    const detectedVectors = [];
    if (gamingAccountTheftMatch) {
      detectedVectors.push({
        id: "gaming_account_theft",
        matchedTerm: gamingAccountTheftMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_account_theft,
        subCategoryKey: "scamGamingAccountTheft",
        strong: true
      });
    }
    if (gamingTournamentScamMatch) {
      detectedVectors.push({
        id: "gaming_tournament",
        matchedTerm: gamingTournamentScamMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_tournament,
        subCategoryKey: "scamGamingTournament",
        strong: true
      });
    }
    if (gamingFakeTopupMatch) {
      detectedVectors.push({
        id: "gaming_fake_topup",
        matchedTerm: gamingFakeTopupMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_fake_topup,
        subCategoryKey: "scamGamingTopup",
        strong: true
      });
    }
    if (gamingFreeCurrencyMatch) {
      detectedVectors.push({
        id: "gaming_free_currency",
        matchedTerm: gamingFreeCurrencyMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_free_currency,
        subCategoryKey: "scamGamingCurrency",
        strong: true
      });
    }
    if (gamingRewardGiveawayMatch) {
      detectedVectors.push({
        id: "gaming_giveaway",
        matchedTerm: gamingRewardGiveawayMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_giveaway,
        subCategoryKey: "scamGamingGiveaway",
        strong: true
      });
    }
    if (gamingPhishingLinkCue) {
      const linkTerm = urlSummary.findings.find((f) => f.impersonatedBrand)?.hostname || urlSummary.urlsFound[0] || "Gaming Login / Verification Link";
      detectedVectors.push({
        id: "gaming_phishing_link",
        matchedTerm: linkTerm.slice(0, 42),
        warningMessage: L.warnings.gaming_phishing_link,
        subCategoryKey: "scamGamingPhishingLink",
        strong: Boolean(urlSummary.hasMaliciousUrl || /(login|signin|sign[\s_-]?in|verify|auth)/i.test(combinedLower))
      });
    }
    if (detectedVectors.length === 0 && gamingMildUnverifiedCue) {
      const mildTerm = urlSummary.urlsFound[0] || "Unverified Gaming Link";
      detectedVectors.push({
        id: "gaming_mild_unverified",
        matchedTerm: mildTerm.slice(0, 42),
        warningMessage: L.warnings.gaming_phishing_link,
        subCategoryKey: "scamGamingPhishingLink",
        strong: false
      });
    }
    const primaryVector = detectedVectors[0];
    detectedVectors.forEach((vec, idx) => {
      keywordsSet.add(vec.matchedTerm);
      signals.push({
        id: idx === 0 ? `gaming_scam_${vec.id}` : vec.id,
        category: "gaming_scam",
        weight: vec.strong ? idx === 0 ? 76 : 36 : 38,
        floorScore: vec.strong ? 74 : idx === 0 ? 38 : void 0,
        matchedTerms: [vec.matchedTerm],
        warningMessage: vec.warningMessage,
        subCategoryKey: primaryVector.subCategoryKey
      });
    });
  }
  const jobMention = /\b(job|work\s*from\s*home|from\s*home|wfh|part[\s-]?time|recruitment|hiring|hr\s*(?:team|manager|desk)|offer\s*letter|data\s*entry|freelance\s*task|no\s+experience\s+(?:needed|required))\b|ಉದ್ಯೋಗ|ನೌಕರಿ|ಕೆಲಸ|नौकरी|भर्ती|वर्क\s*फ्रॉम\s*होम/i.test(combinedLower) || hint === "job" || isJobsCategory;
  const jobTrap = lower.match(/\b(registration\s*fee|security\s*deposit|training\s*fee|joining\s*fee|id\s*card\s*fee|laptop\s*deposit|earn\s*(?:₹|rs\.?|inr|\$)?\s*\d{2,6}\s*(?:per\s*day|daily|weekly|per\s*hour|monthly)|like\s+(?:youtube\s+)?videos?\s*(?:&|and)\s*earn|hotel\s+review\s+task|no\s+interview\s+direct\s+joining|no\s+experience\s+(?:needed|required))\b|ನೋಂದಣಿ\s*ಶುಲ್ಕ|रजिस्ट्रेशन\s*फीस|सिक्योरिटी\s*डिपॉजिट/i);
  if (jobMention && (jobTrap || hasMoneyOrFeeWord && !benign.isAcademicOrCollegeNotice)) {
    const term = jobTrap?.[0] || "Job Advance-Fee / WFH Trap";
    keywordsSet.add(term.slice(0, 40));
    signals.push({
      id: "job_scam",
      category: "job_scam",
      weight: 76,
      floorScore: 74,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.job_scam
    });
  }
  if (isLinksCategory && urlSummary.urlsFound.length > 0) {
    for (const rawUrl of urlSummary.urlsFound) {
      const isOfficial = urlSummary.findings.some((f) => f.rawUrl === rawUrl && f.isOfficialTrustedDomain);
      if (!isOfficial) {
        keywordsSet.add(rawUrl);
        signals.push({
          id: "url_phishing_focus",
          category: "url_threat",
          weight: 76,
          floorScore: 74,
          matchedTerms: [rawUrl],
          warningMessage: L.warnings.url_brand ? L.warnings.url_brand("Phishing Link Focus") : "Unverified link presenting potential phishing risk"
        });
      }
    }
  }
  for (const f of urlSummary.findings) {
    if (f.liveReputation === "malicious") {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_live_${f.hostname}`,
        category: "url_threat",
        weight: 90,
        floorScore: 90,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_live_threat(f.liveThreatTypes.join(", "))
      });
    }
    if (f.impersonatedBrand) {
      keywordsSet.add(f.hostname || f.rawUrl);
      const warn = f.impersonationReason === "typosquatting" ? L.warnings.url_typosquat(f.impersonatedBrand) : f.impersonationReason === "misleading_subdomain" ? L.warnings.url_subdomain(f.impersonatedBrand) : L.warnings.url_brand(f.impersonatedBrand);
      signals.push({
        id: `url_brand_${f.hostname}`,
        category: "url_threat",
        weight: 74,
        floorScore: 74,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: warn
      });
    }
    if (f.hasDangerousExtension) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_apk_${f.hostname}`,
        category: "malware_apk_remote",
        weight: 78,
        floorScore: 78,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_apk
      });
    }
    if (f.isIpAddress || f.hasCredentialAtSymbol || f.isPunycode) {
      keywordsSet.add(f.rawUrl);
      const strongObfuscation = f.isIpAddress || f.hasCredentialAtSymbol;
      signals.push({
        id: `url_obfuscated_${f.hostname}`,
        category: "url_threat",
        weight: strongObfuscation ? 72 : 54,
        floorScore: strongObfuscation ? 72 : 54,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_ip_or_at
      });
    }
    if (f.hasCredentialHarvestingPath) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_cred_harvest_${f.hostname}`,
        category: "credential_theft",
        weight: 84,
        floorScore: 84,
        matchedTerms: [f.rawUrl],
        warningMessage: "URL targets sensitive credentials (password, OTP, CVV, PIN, or banking login) on an unverified domain."
      });
    }
    if (f.hasGenericBankPhishCue && !f.impersonatedBrand) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_generic_bank_${f.hostname}`,
        category: "kyc_suspension",
        weight: 78,
        floorScore: 76,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: "Suspected fake netbanking or KYC verification portal on an unofficial domain."
      });
    }
    if (f.hasFakePrizeSlug) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_fake_prize_${f.hostname}`,
        category: "advance_fee_lure",
        weight: 76,
        floorScore: 76,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.lottery_scam,
        subCategoryKey: "scamLottery"
      });
    }
    if (f.redirectStatus === "resolved_malicious" && f.resolvedDestinationUrl) {
      keywordsSet.add(f.resolvedDestinationUrl);
      signals.push({
        id: `url_redirect_mal_${f.hostname}`,
        category: "url_threat",
        weight: 84,
        floorScore: 82,
        matchedTerms: [f.resolvedDestinationUrl],
        warningMessage: `Redirect/shortened URL resolves to a high-risk phishing or impersonation destination: ${f.resolvedDestinationUrl}`
      });
    } else if (f.redirectStatus === "resolved_external" && f.resolvedDestinationUrl) {
      keywordsSet.add(f.resolvedDestinationUrl);
      signals.push({
        id: `url_redirect_ext_${f.hostname}`,
        category: "url_threat",
        weight: 34,
        matchedTerms: [f.resolvedDestinationUrl],
        warningMessage: `Redirect resolves to an unverified external destination: ${f.resolvedDestinationUrl}`
      });
    } else if (f.hasRedirectParam && !f.isOfficialTrustedDomain) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_redirect_param_${f.hostname}`,
        category: "url_threat",
        weight: 32,
        matchedTerms: [f.rawUrl],
        warningMessage: "URL contains an open redirect parameter or redirection path hiding the final destination."
      });
    }
    if (f.isShortener) {
      keywordsSet.add(f.hostname || f.rawUrl);
      const shortenerResolvedOfficial = f.redirectStatus === "resolved_official" && f.resolvedDestinationUrl;
      signals.push({
        id: `url_short_${f.hostname}`,
        category: "url_threat",
        weight: shortenerResolvedOfficial ? 22 : 34,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: shortenerResolvedOfficial ? `Shortened URL redirects to ${f.resolvedDestinationUrl}; still verify links before entering credentials.` : L.warnings.url_shortener
      });
    }
    if (!f.isOfficialTrustedDomain && (f.hasSuspiciousParamsOrPath || f.hasSuspiciousTld)) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_params_${f.hostname}`,
        category: "url_threat",
        weight: 22,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: L.warnings.url_params_or_tld
      });
    }
    if (f.protocol === "http:" && !f.isOfficialTrustedDomain) {
      signals.push({
        id: `url_http_${f.hostname}`,
        category: "url_threat",
        weight: 10,
        matchedTerms: ["http://"],
        warningMessage: L.warnings.url_http
      });
    }
  }
  const urgencyMatch = lower.match(
    /\b(immediately|within\s+\d+\s+(?:hours?|hrs?|mins?|minutes?)|act\s+now|last\s+chance|urgent\s+action|right\s+now|today\s+only)\b|ತಕ್ಷಣ|ತುರ್ತು|ಈಗಲೇ|तुरंत|अति\s*आवश्यक|अभी\s*करें|فوری|ابھی|உடனடியாக|அவசரம்|వెంటనే|తక్షణమే|ഉടൻ|അടിയന്തരം/i
  );
  if (urgencyMatch && !benign.isAcademicOrCollegeNotice && !benign.isGenuineDeliveryOrOrder && !benign.isRoutineBankNotice && !benign.isCasualConversation && !benign.isProtectiveOtpNotice) {
    signals.push({
      id: "urgency_pressure",
      category: "urgency_pressure",
      weight: 18,
      matchedTerms: [urgencyMatch[0]],
      warningMessage: L.warnings.urgency_pressure
    });
  }
  const hasHighFloorSignal = signals.some((s) => (s.floorScore || 0) >= 65);
  if (!hasHighFloorSignal && benign.matchedContexts.length === 0 && !urlSummary.hasOfficialDomainOnly) {
    const vagueLure = lower.match(
      /\b(click\s+here|verify\s+(?:your\s+)?details|confirm\s+(?:your\s+)?(?:details|account)|call\s+(?:back|this\s+number)|special\s+offer|refund\s+pending|claim\s+now|reply\s+yes|check\s+(?:your\s+)?status|remote\s+opportunity|message\s+our\s+hr|hr\s+desk|dm\s+for\s+(?:job|details)|work\s+from\s+home\s+opportunity|exclusive\s+discount|voucher)\b|ವಿವರಗಳನ್ನು\s+ಪರಿಶೀಲಿಸಿ|ಕರೆ\s*ಮಾಡಿ|क्लेम\s*करें|विवरण\s*सत्यापित|कॉल\s*करें/i
    );
    const hasUnknownExternalUrlWithoutUrlSignal = urlSummary.urlsFound.length > 0 && !urlSummary.hasOfficialDomainOnly && !signals.some((s) => s.category === "url_threat");
    if (vagueLure || hasUnknownExternalUrlWithoutUrlSignal) {
      if (vagueLure) keywordsSet.add(vagueLure[0]);
      signals.push({
        id: "vague_unverified",
        category: "vague_unverified",
        weight: 26,
        matchedTerms: vagueLure ? [vagueLure[0]] : [urlSummary.urlsFound[0]],
        warningMessage: L.warnings.vague_unverified
      });
    }
  }
  if (signals.length === 0 && benign.matchedContexts.length === 0) {
    const fraudKeywordMatch = lower.match(
      /\b(won|winner|lottery|prize|congratulations|selected|claim\s+now|urgent\s+action|account\s+(?:block|suspend|freeze|expired|deleted|terminated)|delete\s+account|kyc\s+pend|pan\s+link|aadhaar\s+update|customs\s+fee|processing\s+fee|registration\s+fee|security\s+deposit|work\s+from\s+home\s+income|guaranteed\s+profit|double\s+money|multipl(?:y|ied)\s+money|digital\s+arrest|cbi\s+warrant|police\s+case|click\s+to\s+verify|update\s+details|or\s+else|give\s+me|send\s+money|pay\s+now\s+or)\b/i
    );
    const hasMoneyAndAction = /(?:₹|rs\.?|\$|\binr\b|money|funds|amount|\d{3,})/i.test(lower) && /(?:give|send|pay|transfer|receive|delete|deleted|freeze|block|or\s+else)/i.test(lower);
    if (fraudKeywordMatch || hasMoneyAndAction || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl) {
      const detectedTerm = fraudKeywordMatch ? fraudKeywordMatch[0] : urlSummary.urlsFound[0] || "Suspicious Financial/Coercive Demand";
      keywordsSet.add(detectedTerm);
      signals.push({
        id: "general_fraud_heuristic",
        category: "advance_fee_lure",
        weight: 68,
        floorScore: 65,
        matchedTerms: [detectedTerm],
        warningMessage: L.warnings.vague_unverified || "Contains suspicious language or unverified promotional lure designed to induce quick action."
      });
    }
  }
  let rawScore = 0;
  let maxFloor = 0;
  const weightedContributions = [];
  let isConfirmedCriticalScam = false;
  let dampeningApplied = 0;
  if (signals.length > 0) {
    let totalWeight = 0;
    const sortedWeights = [...signals].sort((a, b) => b.weight - a.weight);
    sortedWeights.forEach((sig, index) => {
      const factor = index === 0 ? 1 : index === 1 ? 0.55 : 0.35;
      const contrib = sig.weight * factor;
      totalWeight += contrib;
      weightedContributions.push({
        signal: sig,
        factor,
        contribution: Math.round(contrib),
        isPrimary: index === 0
      });
      if (sig.floorScore && sig.floorScore > maxFloor) {
        maxFloor = sig.floorScore;
      }
    });
    rawScore = Math.round(totalWeight);
    const coreFraudCategories = new Set(
      signals.filter(
        (s) => (s.floorScore || 0) >= 65 && s.category !== "urgency_pressure" && s.category !== "vague_unverified"
      ).map((s) => s.category)
    );
    const corroboratingNonTrivialCount = signals.filter(
      (s) => s.id !== sortedWeights[0]?.id && s.weight >= 16
    ).length;
    isConfirmedCriticalScam = urlSummary.liveThreatDetected && signals.length >= 2 || coreFraudCategories.size >= 2 || maxFloor >= 70 && corroboratingNonTrivialCount >= 2;
    if (isConfirmedCriticalScam) {
      rawScore = Math.min(100, Math.max(RISK_SCORE_CONFIG.highMax + 5, Math.max(rawScore, maxFloor)));
    } else {
      if (maxFloor === 0 && !urlSummary.hasMaliciousUrl) {
        dampeningApplied = benign.dampeningPoints;
        rawScore = Math.max(1, rawScore - benign.dampeningPoints);
      }
      rawScore = Math.min(96, Math.max(1, Math.max(rawScore, maxFloor)));
    }
  }
  let primaryCategoryKey = "safeGeneral";
  const gamingSig = signals.find((s) => s.category === "gaming_scam");
  const courierSig = signals.find((s) => s.id === "courier_phishing");
  const explicitSubSig = signals.find((s) => Boolean(s.subCategoryKey));
  if (gamingSig) primaryCategoryKey = gamingSig.subCategoryKey || "scamGaming";
  else if (signals.some((s) => s.category === "coercion_threat")) primaryCategoryKey = "scamCoercion";
  else if (signals.some((s) => s.category === "money_multiplication_lure")) {
    const mulSig = signals.find((s) => s.category === "money_multiplication_lure");
    primaryCategoryKey = mulSig?.subCategoryKey || "scamMoneyMultiplication";
  } else if (signals.some((s) => s.category === "upi_collect_trap")) primaryCategoryKey = "scamUpi";
  else if (signals.some((s) => s.category === "malware_apk_remote")) primaryCategoryKey = "scamMalware";
  else if (signals.some((s) => s.category === "credential_theft")) primaryCategoryKey = "scamCredential";
  else if (signals.some((s) => s.category === "authority_threat")) primaryCategoryKey = "scamAuthority";
  else if (courierSig) primaryCategoryKey = "scamCourier";
  else if (signals.some((s) => s.category === "instagram_scam")) primaryCategoryKey = "scamInstagram";
  else if (signals.some((s) => s.category === "telegram_scam")) primaryCategoryKey = "scamTelegram";
  else if (signals.some((s) => s.category === "facebook_scam")) primaryCategoryKey = "scamFacebook";
  else if (signals.some((s) => s.category === "whatsapp_scam")) primaryCategoryKey = "scamWhatsApp";
  else if (signals.some((s) => s.category === "youtube_scam")) primaryCategoryKey = "scamYouTube";
  else if (signals.some((s) => s.category === "snapchat_scam")) primaryCategoryKey = "scamSnapchat";
  else if (signals.some((s) => s.category === "job_scam")) {
    const jobSig = signals.find((s) => s.category === "job_scam");
    primaryCategoryKey = jobSig?.subCategoryKey || "scamJobLottery";
  } else if (signals.some((s) => s.category === "advance_fee_lure")) {
    const advSig = signals.find((s) => s.category === "advance_fee_lure");
    primaryCategoryKey = advSig?.subCategoryKey || "scamLottery";
  } else if (signals.some((s) => s.category === "kyc_suspension" || s.category === "fake_support_impersonation")) {
    const impSig = signals.find((s) => s.category === "kyc_suspension" || s.category === "fake_support_impersonation");
    primaryCategoryKey = impSig?.subCategoryKey || "scamKyc";
  } else if (explicitSubSig?.subCategoryKey) primaryCategoryKey = explicitSubSig.subCategoryKey;
  else if (urlSummary.hasMaliciousUrl) primaryCategoryKey = "scamPhishingUrl";
  else if (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) primaryCategoryKey = "uncertainLink";
  else if (signals.some((s) => s.category === "vague_unverified")) primaryCategoryKey = "uncertainMessage";
  else if (benign.isAcademicOrCollegeNotice) primaryCategoryKey = "safeAcademic";
  else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) primaryCategoryKey = "safeBankNotice";
  else if (benign.isGenuineDeliveryOrOrder) primaryCategoryKey = "safeDelivery";
  return {
    signals,
    keywords: Array.from(keywordsSet).slice(0, 8),
    rawScore,
    floorScore: maxFloor,
    primaryCategoryKey,
    weightedContributions,
    isConfirmedCriticalScam,
    dampeningApplied
  };
}
function validateGeminiAssessment(raw) {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw;
  const validLevels = [
    "NO RISK",
    "LOW RISK",
    "MODERATE RISK",
    "MEDIUM RISK",
    "HIGH RISK",
    "CRITICAL RISK",
    "UNCERTAIN \u2013 NEEDS VERIFICATION"
  ];
  const rawLevel = typeof obj.risk_level === "string" ? obj.risk_level.trim().toUpperCase() : "";
  const normalizedLevel = validLevels.find((lvl) => lvl === rawLevel || rawLevel.includes(lvl.split(" ")[0]));
  if (!normalizedLevel) return null;
  const scoreNum = Number(obj.risk_score);
  const confNum = Number(obj.confidence);
  if (!Number.isFinite(scoreNum) || !Number.isFinite(confNum)) return null;
  const explanation = typeof obj.explanation === "string" ? obj.explanation.trim() : "";
  const messageCategory = typeof obj.message_category === "string" ? obj.message_category.trim() : "";
  if (!explanation || !messageCategory) return null;
  const toStringArray = (val) => Array.isArray(val) ? val.filter((item) => typeof item === "string" && item.trim().length > 0).map((s) => s.trim()) : [];
  const safeIndicators = toStringArray(obj.safe_indicators).slice(0, 5);
  return {
    detected_language_code: typeof obj.detected_language_code === "string" ? obj.detected_language_code.trim().toLowerCase() : void 0,
    detected_language_name: typeof obj.detected_language_name === "string" ? obj.detected_language_name.trim() : void 0,
    detected_language_native: typeof obj.detected_language_native === "string" ? obj.detected_language_native.trim() : void 0,
    localized_verdict_label: typeof obj.localized_verdict_label === "string" ? obj.localized_verdict_label.trim() : void 0,
    risk_level: normalizedLevel,
    risk_score: Math.min(100, Math.max(0, Math.round(scoreNum))),
    confidence: Math.min(100, Math.max(10, Math.round(confNum))),
    message_category: messageCategory,
    suspicious_indicators: toStringArray(obj.suspicious_indicators).slice(0, 6),
    safe_indicators: safeIndicators,
    suspicious_keywords: toStringArray(obj.suspicious_keywords).slice(0, 8),
    explanation,
    recommended_actions: toStringArray(obj.recommended_actions).slice(0, 5)
  };
}
async function runGeminiSemanticAnalysis(ai, content, contentType, sender, langInfo, isAutoDetect, urlSummary, scamCategoryHint) {
  const targetLangHint = isAutoDetect ? `AUTO-DETECT the exact language of the input message among English ("en"), Kannada ("kn"), or Hindi ("hi") (hint: ${langInfo.name} / ${langInfo.nativeName}). Respond strictly in THAT detected language ("en", "kn", or "hi"). If the input is only a raw URL/number without natural prose, respond in ${langInfo.name} (${langInfo.nativeName}).` : `Write ALL user-facing output fields strictly in ${langInfo.name} (${langInfo.nativeName}).`;
  const urlContextNote = urlSummary.urlsFound.length > 0 ? `URL Inspector Pre-Check: ${JSON.stringify(
    urlSummary.findings.map((f) => ({
      url: f.rawUrl,
      protocol: f.protocol,
      isShortener: f.isShortener,
      impersonatedBrand: f.impersonatedBrand || null,
      impersonationReason: f.impersonationReason || null,
      isOfficialTrustedDomain: f.isOfficialTrustedDomain,
      hasDangerousExtension: f.hasDangerousExtension,
      liveReputation: f.liveReputation
    }))
  )}` : "URL Inspector Pre-Check: No URLs present.";
  const categoryFocusGuidance = (() => {
    switch (scamCategoryHint) {
      case "social":
        return "TARGETED FOCUS: Social Media Fraud (Instagram, WhatsApp, Facebook, Telegram, Snapchat, YouTube scams, fake creator sponsorships, group investment lures, account takeover links). Focus primarily on social engineering through these platforms.";
      case "payments":
        return 'TARGETED FOCUS: Payments & UPI Scams (Payment request traps, fake QR codes, collect requests, "enter UPI PIN to receive money", fake cashback/refund approval in payment apps). Focus primarily on unauthorized debit or transfer deceptions.';
      case "jobs":
        return "TARGETED FOCUS: Jobs & Internships Scams (Fake work-from-home jobs, Telegram/WhatsApp task groups, rating traps, upfront registration fees, security deposits, fake offer letters). Focus on employment and recruitment fraud.";
      case "banking":
        return "TARGETED FOCUS: Banking & Investment Scams (Urgent KYC / PAN / Aadhaar deactivation threats, bank account freeze notices, electricity cutoff warnings, high-yield crypto/stock Ponzi schemes with guaranteed profits). Focus on financial and utility authority fraud.";
      case "links":
        return "TARGETED FOCUS: Links & Phishing Scams (Credential harvesting pages, typosquatted brand domains, deceptive subdomains, suspicious URL shorteners). Focus on link authenticity and domain spoofing.";
      case "calls":
        return "TARGETED FOCUS: Calls & Messages (Personal mobile numbers claiming to be bank or police officials, OTP/PIN requests over call/SMS, digital arrest threats, urgent call-back demands). Focus on caller and SMS impersonation.";
      case "gaming":
        return "TARGETED FOCUS: Gaming Scams \u2014 identify the exact type among (1) Free Coins, Diamonds and UC Scams, (2) Fake Gaming Rewards and Giveaways, (3) Fake Gaming Tournaments, (4) Gaming Account Theft, (5) Fake Game Top-up and Payment Scams, and (6) Suspicious Gaming Links and Fake Login Pages. Analyze suspicious keywords, links, reward promises, and payment or password requests.";
      default:
        return "UNIVERSAL AUTO-DETECT: Analyze concurrently across all active CyberShield scam categories (Social Media, Payments & UPI, Jobs & Internships, Banking & Investments, Links & Phishing, Calls & Messages, and Gaming Scams) based on submitted content.";
    }
  })();
  const prompt = `Analyze the following message, email, social DM, or link for cyber scam, phishing, payment fraud, or social engineering risk using FULL CONTEXT in English, Kannada, or Hindi.

ContentType: ${contentType || "General"}
UserSelectedCategoryFocus: ${scamCategoryHint && scamCategoryHint !== "auto" ? scamCategoryHint : "Auto-detect across all categories"}
${categoryFocusGuidance}
Sender: ${sender || "Unknown"}
Language Instruction: ${targetLangHint}
${urlContextNote}

Original Submitted Input:
"""
${content}
"""

Context Evaluation Rules:
1. Detect the input language accurately among English ("en"), Kannada ("kn"), and Hindi ("hi").
2. Evaluate across ALL active CyberShield scam categories: Social Media (Instagram, WhatsApp, Facebook, Telegram, YouTube, Snapchat impersonation, fake sponsorships, group lures), Payments & UPI (fake QR codes, collect requests, enter-PIN-to-receive traps, refund scams), Jobs & Internships (fake recruitment, work-from-home task traps, registration/security fees), Banking & Investments (fake KYC/PAN suspension threats, bank freeze alerts, Ponzi investment schemes), Links & Phishing (typosquatted domains, credential harvesting portals, suspicious shorteners), Calls & Messages (OTP theft, fake customer support numbers, digital arrest threats), Gaming Scams (free Coins/Diamonds/UC scams, fake giveaways, tournament entry traps, account theft), AND Financial Coercion & Extortion (unrealistic money multiplication lures such as "give me X I'll give you Y", account deletion threats, blackmail, "or else" coercive ultimatums).
3. Check for credential theft (OTP, PIN, CVV, password), UPI PIN traps ("enter PIN to receive money"), brand impersonation, money-multiplication scams, and coercive deletion threats.
4. Distinguish completely safe contexts! Clearly normal messages with NO suspicious indicators MUST receive risk_score = 0 and risk_level = "NO RISK".
5. NEVER mark a message as definitely safe or claim external verification (domain ownership, business registration, or live safety check) unless actually performed in the pre-check above. Even HTTPS alone never proves safety.
6. If evidence is insufficient or unverified (e.g., vague request or unverified external link), set risk_level to "UNCERTAIN \u2013 NEEDS VERIFICATION".
7. Use these exact 0\u2013100 score bands:
   - 0\u201320: LOW RISK (0 for completely safe messages with NO suspicious indicators; 1\u201320 for very minor or low risk)
   - 21\u201340: MODERATE RISK (suspicious indicators warranting verification)
   - 41\u201360: MEDIUM RISK (clear suspicious patterns, ambiguous coercion)
   - 61\u201380: HIGH RISK (strong phishing, extortion threats, money-multiplication scams, credential theft, impersonation)
   - 81\u2013100: CRITICAL RISK (corroborated multi-vector scams, live threats, severe coercive financial extortion)
8. Make recommended_actions simple, beginner-friendly, and specific to THIS exact input and scam category.

LANGUAGE OUTPUT RULES:
- risk_level MUST be one of: "NO RISK", "LOW RISK", "MODERATE RISK", "HIGH RISK", "CRITICAL RISK", "UNCERTAIN \u2013 NEEDS VERIFICATION".
- detected_language_code MUST be one of: "en", "kn", or "hi".
- message_category, localized_verdict_label, suspicious_indicators, safe_indicators, explanation, and recommended_actions MUST be written in simple, clear prose in the detected language.`;
  try {
    const geminiPromise = ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: "You are CyberShield AI, an expert cybersecurity analyst supporting English, Kannada (\u0C95\u0CA8\u0CCD\u0CA8\u0CA1), and Hindi (\u0939\u093F\u0928\u094D\u0926\u0940). Automatically detect whether the input is English, Kannada, or Hindi and explain scam risks simply and accurately in that exact same language. Never claim a message is definitely safe or fraudulent without verifiable evidence. Return strictly valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detected_language_code: {
              type: Type.STRING,
              description: 'ISO 639-1 language code: strictly "en", "kn", or "hi"'
            },
            detected_language_name: {
              type: Type.STRING,
              description: "Language name: English, Kannada, or Hindi"
            },
            detected_language_native: {
              type: Type.STRING,
              description: "Native name: English, \u0C95\u0CA8\u0CCD\u0CA8\u0CA1, or \u0939\u093F\u0928\u094D\u0926\u0940"
            },
            localized_verdict_label: {
              type: Type.STRING,
              description: "Short clear risk verdict label in the detected language (e.g. Safe Indicators / Suspicious / High Risk / Uncertain)"
            },
            risk_level: {
              type: Type.STRING,
              description: "Must be one of: NO RISK, LOW RISK, MODERATE RISK, HIGH RISK, CRITICAL RISK, or UNCERTAIN \u2013 NEEDS VERIFICATION"
            },
            risk_score: {
              type: Type.INTEGER,
              description: "Risk score 0 to 100 based on context and evidence"
            },
            confidence: {
              type: Type.INTEGER,
              description: "Analyst confidence percentage 0 to 100"
            },
            message_category: {
              type: Type.STRING,
              description: "Short category name in the detected language"
            },
            suspicious_indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Main suspicious indicators in the detected language (empty array if none)"
            },
            safe_indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Safe indicators observed in the detected language"
            },
            suspicious_keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exact words, phrases, or URLs copied from original input"
            },
            explanation: {
              type: Type.STRING,
              description: "Simple, beginner-friendly explanation of the risk verdict in the detected language"
            },
            recommended_actions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable safety steps in the detected language"
            }
          },
          required: [
            "detected_language_code",
            "detected_language_name",
            "risk_level",
            "risk_score",
            "confidence",
            "message_category",
            "suspicious_indicators",
            "suspicious_keywords",
            "explanation",
            "recommended_actions"
          ]
        }
      }
    });
    let timeoutHandle;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error("Gemini request timeout")), 12e3);
    });
    const response = await Promise.race([geminiPromise, timeoutPromise]).finally(() => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    });
    if (!response.text) return null;
    const parsed = JSON.parse(response.text);
    return validateGeminiAssessment(parsed);
  } catch (err) {
    const msg = String(err?.message || "");
    const isQuota = err?.status === 429 || /429|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(msg);
    if (!isQuota) {
      console.warn("Gemini semantic analysis skipped/fallback:", msg);
    }
    return null;
  }
}
function mapScoreToDetailedLevel(score, options) {
  const t = options.thresholds || RISK_SCORE_CONFIG;
  if (options.isUncertain && score > t.noRisk && score <= t.mediumMax) {
    return "UNCERTAIN \u2013 NEEDS VERIFICATION";
  }
  if (score <= t.noRisk) return "NO RISK";
  if (score <= t.lowMax) return "LOW RISK";
  if (score <= t.moderateMax) return "MODERATE RISK";
  if (score <= t.mediumMax) return "MEDIUM RISK";
  if (score <= t.highMax) return "HIGH RISK";
  return "CRITICAL RISK";
}
function mapDetailedToCanonicalLevel(detailed) {
  switch (detailed) {
    case "NO RISK":
      return "No Risk";
    case "LOW RISK":
      return "Low Risk";
    case "MODERATE RISK":
    case "MEDIUM RISK":
      return "Medium Risk";
    case "HIGH RISK":
    case "CRITICAL RISK":
      return "High Risk";
    case "UNCERTAIN \u2013 NEEDS VERIFICATION":
    default:
      return "Uncertain";
  }
}
async function analyzeMessageHybrid(options) {
  const content = options.content.trim();
  const isAutoDetect = !options.language || options.language === "auto";
  const fallbackLang = options.fallbackLanguage && options.fallbackLanguage !== "auto" ? options.fallbackLanguage : "en";
  const scriptDetectedLang = detectLanguageFromText(content, fallbackLang);
  const initialLangInfo = isAutoDetect ? scriptDetectedLang : getLanguageInfo(options.language, "high");
  const normalizedContentType = options.contentType === "SMS" || options.contentType === "WhatsApp" || options.contentType === "Email" || options.contentType === "URL" ? options.contentType : "General";
  const urlSummary = await analyzeUrlsInText(content, {
    skipLiveCheck: options.skipLiveUrlCheck
  });
  const benign = detectBenignContext(content, options.sender, urlSummary);
  let ruleResult = evaluateRuleSignals(
    content,
    options.sender,
    urlSummary,
    benign,
    initialLangInfo.code,
    options.scamCategoryHint
  );
  const geminiResult = options.aiClient && !options.skipGemini ? await runGeminiSemanticAnalysis(
    options.aiClient,
    content,
    normalizedContentType,
    options.sender,
    initialLangInfo,
    isAutoDetect,
    urlSummary,
    options.scamCategoryHint
  ) : null;
  let finalLangInfo = initialLangInfo;
  if (isAutoDetect && geminiResult?.detected_language_code) {
    if (scriptDetectedLang.confidence === "high" && scriptDetectedLang.code !== "en") {
      finalLangInfo = scriptDetectedLang;
    } else {
      const base = getLanguageInfo(geminiResult.detected_language_code, "high");
      finalLangInfo = {
        ...base,
        name: geminiResult.detected_language_name || base.name,
        nativeName: geminiResult.detected_language_native || base.nativeName
      };
    }
  }
  const lang = finalLangInfo.code;
  const L = getLocalizedMessages(lang);
  if (lang !== initialLangInfo.code) {
    ruleResult = evaluateRuleSignals(
      content,
      options.sender,
      urlSummary,
      benign,
      lang,
      options.scamCategoryHint
    );
  }
  let finalScore = ruleResult.rawScore;
  let confidence = 78;
  let fusionMode = "deterministic_only";
  if (geminiResult) {
    const hasStrongRuleProof = ruleResult.floorScore >= 65 || urlSummary.hasMaliciousUrl;
    const isCleanZeroRule = ruleResult.rawScore === 0 && ruleResult.signals.length === 0 && !urlSummary.hasMaliciousUrl && !urlSummary.hasShortenedUrl && !urlSummary.hasUnverifiedExternalUrl;
    const hasStrongBenignContext = benign.dampeningPoints >= 14 && ruleResult.signals.length === 0 && !urlSummary.hasMaliciousUrl && !urlSummary.hasShortenedUrl;
    if (ruleResult.rawScore === 100 && geminiResult.risk_score >= 65) {
      finalScore = 100;
      fusionMode = "critical_max";
      confidence = Math.min(99, Math.max(geminiResult.confidence, 92));
    } else if (hasStrongRuleProof) {
      const blended = Math.round(0.45 * ruleResult.rawScore + 0.55 * geminiResult.risk_score);
      finalScore = Math.max(ruleResult.floorScore, blended);
      fusionMode = "strong_rule_floor";
      confidence = Math.min(98, Math.max(geminiResult.confidence, 85));
    } else if (isCleanZeroRule && (hasStrongBenignContext || geminiResult.risk_score <= 18)) {
      finalScore = 0;
      fusionMode = "clean_zero";
      confidence = Math.min(96, Math.max(82, geminiResult.confidence));
    } else if (isCleanZeroRule && geminiResult.risk_score >= 35) {
      finalScore = Math.round(0.25 * ruleResult.rawScore + 0.75 * geminiResult.risk_score);
      fusionMode = "ai_novel_semantic";
      confidence = Math.round(Math.max(55, Math.min(90, geminiResult.confidence - 10)));
    } else {
      finalScore = Math.round(0.45 * ruleResult.rawScore + 0.55 * geminiResult.risk_score);
      fusionMode = "hybrid_blend";
      const agreementGap = Math.abs(ruleResult.rawScore - geminiResult.risk_score);
      confidence = Math.round(
        Math.max(42, Math.min(96, geminiResult.confidence - (agreementGap > 30 ? 15 : 0)))
      );
    }
  } else {
    fusionMode = "deterministic_only";
    if (ruleResult.rawScore === 100 || urlSummary.liveThreatDetected) {
      confidence = 95;
    } else if (ruleResult.floorScore >= 70 || urlSummary.hasMaliciousUrl) {
      confidence = 89;
    } else if (ruleResult.rawScore === 0 && benign.matchedContexts.length > 0) {
      confidence = 88;
    } else if (ruleResult.rawScore === 0) {
      confidence = 80;
    } else if (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) {
      confidence = 54;
    } else if (ruleResult.signals.some((s) => s.category === "vague_unverified")) {
      confidence = 48;
    } else {
      confidence = 72;
    }
  }
  finalScore = Math.min(100, Math.max(0, finalScore));
  const hasOnlyShortenerOrUnknownUrl = (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) && !urlSummary.hasMaliciousUrl && ruleResult.floorScore === 0;
  const hasVagueSignalOnly = ruleResult.signals.some((s) => s.category === "vague_unverified") && ruleResult.floorScore === 0;
  const geminiSaysUncertain = geminiResult?.risk_level === "UNCERTAIN \u2013 NEEDS VERIFICATION" && ruleResult.floorScore === 0 && !urlSummary.hasMaliciousUrl && !(ruleResult.rawScore === 0 && benign.matchedContexts.length > 0);
  const lowConfidenceBorderline = confidence < 60 && finalScore > RISK_SCORE_CONFIG.lowMax && finalScore <= RISK_SCORE_CONFIG.moderateMax;
  const isUncertain = Boolean(
    finalScore > RISK_SCORE_CONFIG.noRisk && finalScore <= RISK_SCORE_CONFIG.moderateMax && (hasOnlyShortenerOrUnknownUrl || hasVagueSignalOnly || geminiSaysUncertain || lowConfidenceBorderline)
  );
  const preStep5Score = finalScore;
  let elevatedUnverifiedUrl = false;
  if (hasOnlyShortenerOrUnknownUrl && benign.matchedContexts.length === 0 && finalScore < 26) {
    finalScore = 26;
    elevatedUnverifiedUrl = true;
  }
  const detailedRiskLevel = mapScoreToDetailedLevel(finalScore, {
    isUncertain: isUncertain || hasOnlyShortenerOrUnknownUrl && benign.matchedContexts.length === 0 && finalScore <= RISK_SCORE_CONFIG.moderateMax
  });
  const riskLevel = mapDetailedToCanonicalLevel(detailedRiskLevel);
  const ruleWarnings = ruleResult.signals.map((s) => s.warningMessage);
  const geminiIndicators = detailedRiskLevel === "NO RISK" ? [] : geminiResult?.suspicious_indicators || [];
  const combinedWarnings = Array.from(
    /* @__PURE__ */ new Set([...ruleWarnings, ...geminiIndicators])
  ).slice(0, 6);
  const warningSigns = combinedWarnings.length > 0 ? combinedWarnings : [L.warnings.none];
  const geminiKeywords = detailedRiskLevel === "NO RISK" ? [] : geminiResult?.suspicious_keywords || [];
  const suspiciousKeywords = Array.from(
    /* @__PURE__ */ new Set([...ruleResult.keywords, ...geminiKeywords])
  ).slice(0, 8);
  let verificationStatusNote = L.urlNotes.none;
  if (urlSummary.urlsFound.length > 0) {
    if (urlSummary.liveThreatDetected) {
      verificationStatusNote = L.urlNotes.liveThreat;
    } else if (urlSummary.resolvedDestinations.length > 0) {
      verificationStatusNote = `Redirect inspected: destination resolves to ${urlSummary.resolvedDestinations.join(", ")}.`;
    } else if (urlSummary.hasOfficialDomainOnly) {
      verificationStatusNote = L.urlNotes.official;
    } else if (urlSummary.liveCheckAvailable && !urlSummary.hasUnverifiedExternalUrl) {
      verificationStatusNote = L.urlNotes.liveClean;
    } else {
      verificationStatusNote = L.urlNotes.unverified;
    }
  }
  const messageCategory = geminiResult?.message_category && ruleResult.floorScore === 0 && benign.matchedContexts.length === 0 ? geminiResult.message_category : L.categories[ruleResult.primaryCategoryKey];
  let explanation = "";
  const shouldUseGeminiExplanation = Boolean(geminiResult?.explanation) && !(detailedRiskLevel === "NO RISK" && geminiResult.risk_score > 18) && !(benign.matchedContexts.length > 0 && (detailedRiskLevel === "NO RISK" || detailedRiskLevel === "LOW RISK") && geminiResult.risk_score > 35);
  if (shouldUseGeminiExplanation) {
    explanation = geminiResult.explanation;
  } else if (ruleResult.signals.some((s) => s.category === "gaming_scam") && finalScore >= 30) {
    const hasGamingLink = urlSummary.urlsFound.length > 0;
    const hasPaymentAsk = /(?:\bupi\b|\bpay\b|\bpayment\b|₹|\brs\.?\b|\binr\b|\bfee\b|\btop[\s_-]?up\b|\bupi\s*pin\b|\bqr\b|\brefund\b)/i.test(content);
    const hasCredAsk = /\b(password|2fa|backup[\s_-]*code|steam[\s_-]*guard|otp|login|sign[\s_-]*in)\b/i.test(content);
    const hasRewardLure = /\b(free|uc|diamonds?|coins?|robux|giveaway|won|winner|skin|reward|royal[\s_-]?pass|prize)\b/i.test(content);
    if (lang === "kn") {
      explanation = `\u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CB8\u0CC2\u0C9A\u0C95\u0C97\u0CB3\u0CC1 \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CB5\u0CC6 (${warningSigns.length} \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1). \u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CB5\u0CC1 ${[
        hasRewardLure ? "\u0C89\u0C9A\u0CBF\u0CA4 \u0CA8\u0CBE\u0CA3\u0CCD\u0CAF/\u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8\u0CA6 \u0C86\u0CAE\u0CBF\u0CB7" : "",
        hasPaymentAsk ? "\u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 UPI/\u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6" : "",
        hasCredAsk ? "\u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD/2FA \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8 \u0CAF\u0CA4\u0CCD\u0CA8" : "",
        hasGamingLink ? "\u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CAC\u0CBE\u0CB9\u0CCD\u0CAF \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD" : ""
      ].filter(Boolean).join(", ") || "\u0CB8\u0C82\u0CB6\u0CAF\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CAE\u0CBE\u0CA6\u0CB0\u0CBF"} \u0CAC\u0CB3\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6.`;
    } else if (lang === "hi") {
      explanation = `\u0917\u0947\u092E\u093F\u0902\u0917 \u0938\u094D\u0915\u0948\u092E \u0915\u0947 \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u0947 \u0939\u0948\u0902 (${warningSigns.length} \u091A\u0947\u0924\u093E\u0935\u0928\u0940 \u0938\u0902\u0915\u0947\u0924)\u0964 \u0907\u0938 \u0938\u093E\u092E\u0917\u094D\u0930\u0940 \u092E\u0947\u0902 ${[
        hasRewardLure ? "\u092E\u0941\u092B\u094D\u0924 \u0915\u0949\u0907\u0928/\u0907\u0928\u093E\u092E \u0915\u093E \u0932\u093E\u0932\u091A" : "",
        hasPaymentAsk ? "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 UPI/\u0936\u0941\u0932\u094D\u0915 \u0915\u0940 \u092E\u093E\u0902\u0917" : "",
        hasCredAsk ? "\u092A\u093E\u0938\u0935\u0930\u094D\u0921/2FA \u0915\u094B\u0921 \u092E\u093E\u0902\u0917\u0928\u0947 \u0915\u093E \u092A\u094D\u0930\u092F\u093E\u0938" : "",
        hasGamingLink ? "\u0905\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u092C\u093E\u0939\u0930\u0940 \u0917\u0947\u092E\u093F\u0902\u0917 \u0932\u093F\u0902\u0915" : ""
      ].filter(Boolean).join(", ") || "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0917\u0947\u092E\u093F\u0902\u0917 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u092A\u0948\u091F\u0930\u094D\u0928"} \u0936\u093E\u092E\u093F\u0932 \u0939\u0948\u0964`;
    } else {
      const reasons = [
        hasRewardLure ? "unrealistic free coins/diamonds/reward promises" : "",
        hasPaymentAsk ? "suspicious UPI/entry-fee or top-up payment demands" : "",
        hasCredAsk ? "gaming password, login, or 2FA backup code requests" : "",
        hasGamingLink ? "an unverified or lookalike gaming URL" : ""
      ].filter(Boolean);
      explanation = `Suspicious gaming threat detected (${warningSigns.length} ${warningSigns.length === 1 ? "indicator" : "indicators"}): this content uses ${reasons.length > 0 ? reasons.join(", ") : "deceptive gaming scam patterns"}. Official game publishers distribute rewards in-app and never request passwords, 2FA backup codes, or personal UPI transfers.`;
    }
  } else if (ruleResult.signals.some((s) => s.category === "coercion_threat" || s.category === "money_multiplication_lure") && finalScore >= 30) {
    const hasMoneyLure = ruleResult.signals.some((s) => s.category === "money_multiplication_lure");
    const hasCoercion = ruleResult.signals.some((s) => s.category === "coercion_threat");
    if (hasMoneyLure && hasCoercion) {
      if (lang === "kn") {
        explanation = `\u0CA4\u0CC0\u0CB5\u0CCD\u0CB0 \u0CB8\u0CC1\u0CB2\u0CBF\u0C97\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3\u0C95\u0CBE\u0CB8\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CAA\u0CA4\u0CCD\u0CA4\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 (${warningSigns.length} \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1): \u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CB5\u0CC1 \u0C85\u0CB5\u0CBE\u0CB8\u0CCD\u0CA4\u0CB5\u0CBF\u0C95 \u0CB9\u0CA3 \u0CAC\u0CB9\u0CC1\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0C86\u0CAE\u0CBF\u0CB7\u0CA6\u0CCA\u0C82\u0CA6\u0CBF\u0C97\u0CC6 \u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1 \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CB8\u0CC1\u0CB2\u0CBF\u0C97\u0CC6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CB3\u0CB8\u0CBF\u0CA6\u0CC6. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CB2\u0CC1 \u0C96\u0CBE\u0CA4\u0CC6 \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.`;
      } else if (lang === "hi") {
        explanation = `\u0917\u0902\u092D\u0940\u0930 \u091C\u092C\u0930\u0928 \u0935\u0938\u0942\u0932\u0940 \u0914\u0930 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0915\u093E \u0916\u0924\u0930\u093E (${warningSigns.length} \u091A\u0947\u0924\u093E\u0935\u0928\u0940 \u0938\u0902\u0915\u0947\u0924): \u092F\u0939 \u0938\u0902\u0926\u0947\u0936 \u0905\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0927\u0928 \u0917\u0941\u0923\u0928 \u0915\u0947 \u091D\u093E\u0902\u0938\u0947 \u0915\u0947 \u0938\u093E\u0925 \u0916\u093E\u0924\u093E \u0921\u093F\u0932\u0940\u091F \u0915\u0930\u0928\u0947 \u0915\u0940 \u091C\u092C\u0930\u0928 \u0927\u092E\u0915\u0940 \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0924\u093E \u0939\u0948\u0964 \u0935\u0948\u0927 \u0915\u0902\u092A\u0928\u093F\u092F\u093E\u0902 \u092F\u093E \u0938\u0947\u0935\u093E\u090F\u0902 \u0915\u092D\u0940 \u092D\u0940 \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u0940 \u0939\u0948\u0902\u0964`;
      } else {
        explanation = `High-risk financial coercion detected (${warningSigns.length} ${warningSigns.length === 1 ? "indicator" : "indicators"}): this message pairs an unrealistic money multiplication scheme with a coercive account deletion threat. Legitimate service providers never multiply money or threaten to delete accounts if you refuse to send money.`;
      }
    } else if (hasMoneyLure) {
      if (lang === "kn") {
        explanation = `\u0CB9\u0CA3 \u0CA6\u0CC1\u0CAA\u0CCD\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1/\u0CAC\u0CB9\u0CC1\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6: \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CB9\u0CA3 \u0CA8\u0CC0\u0CA1\u0CBF \u0CAD\u0CBE\u0CB0\u0CBF \u0CAE\u0CCA\u0CA4\u0CCD\u0CA4 \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5 \u0C85\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF \u0C86\u0CAE\u0CBF\u0CB7 \u0C92\u0CA1\u0CCD\u0CA1\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6. \u0C87\u0CA6\u0CC1 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0CB2\u0CAA\u0C9F\u0CBE\u0CAF\u0CBF\u0CB8\u0CC1\u0CB5 \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0CB8\u0CC8\u0CAC\u0CB0\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6.`;
      } else if (lang === "hi") {
        explanation = `\u0927\u0928 \u0917\u0941\u0923\u0928 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940: \u0915\u092E \u092A\u0948\u0938\u0947 \u0926\u0947\u0915\u0930 \u092C\u0939\u0941\u0924 \u0905\u0927\u093F\u0915 \u092A\u0948\u0938\u0947 \u0932\u094C\u091F\u093E\u0928\u0947 \u0915\u093E \u0905\u0938\u0902\u092D\u0935 \u0932\u093E\u0932\u091A \u0926\u093F\u092F\u093E \u0917\u092F\u093E \u0939\u0948\u0964 \u092F\u0939 \u0905\u0917\u094D\u0930\u093F\u092E \u0936\u0941\u0932\u094D\u0915 \u0920\u0917\u0928\u0947 \u0915\u093E \u0938\u094D\u092A\u0937\u094D\u091F \u0938\u094D\u0915\u0948\u092E \u0939\u0948\u0964`;
      } else {
        explanation = `Unrealistic money multiplication fraud detected: promising multiplied returns for sending upfront cash is a classic advance-fee financial scam. Legitimate entities never multiply money.`;
      }
    } else {
      if (lang === "kn") {
        explanation = `\u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB8\u0CC1\u0CB2\u0CBF\u0C97\u0CC6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6: \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5, \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CCD\u0CB0\u0CAE \u0C95\u0CC8\u0C97\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CB5 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CBF \u0C92\u0CA4\u0CCD\u0CA4\u0CA1 \u0CB9\u0CC7\u0CB0\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0CC7\u0CB5\u0CC6\u0C97\u0CB3\u0CC1 \u0C9A\u0CBE\u0C9F\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0C96\u0CBE\u0CA4\u0CC6 \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.`;
      } else if (lang === "hi") {
        explanation = `\u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947 \u0914\u0930 \u091C\u092C\u0930\u0928 \u0935\u0938\u0942\u0932\u0940 \u0915\u0940 \u0927\u092E\u0915\u0940: \u0916\u093E\u0924\u093E \u0921\u093F\u0932\u0940\u091F \u0915\u0930\u0928\u0947 \u092F\u093E \u0915\u093E\u0928\u0942\u0928\u0940 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0915\u0930 \u0924\u0941\u0930\u0902\u0924 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0930\u093E\u0928\u0947 \u0915\u093E \u092A\u094D\u0930\u092F\u093E\u0938 \u0915\u093F\u092F\u093E \u0917\u092F\u093E \u0939\u0948\u0964`;
      } else {
        explanation = `Coercive threat detected: using threats of account deletion or penalties to force compliance or payment is an extortion tactic. Official services never destroy accounts over chat demands.`;
      }
    }
  } else {
    if (detailedRiskLevel === "CRITICAL RISK") {
      explanation = L.explanations.critical(warningSigns.length);
    } else if (detailedRiskLevel === "HIGH RISK") {
      explanation = L.explanations.high(warningSigns.length);
    } else if (detailedRiskLevel === "MODERATE RISK") {
      explanation = L.explanations.moderate;
    } else if (detailedRiskLevel === "UNCERTAIN \u2013 NEEDS VERIFICATION") {
      explanation = urlSummary.urlsFound.length > 0 ? L.explanations.uncertainUrl : L.explanations.uncertainAmbiguous;
    } else if (detailedRiskLevel === "NO RISK") {
      if (benign.isAcademicOrCollegeNotice) {
        explanation = L.explanations.noRiskBenign(L.contextNames.academic);
      } else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) {
        explanation = L.explanations.noRiskBenign(L.contextNames.bank);
      } else if (benign.isGenuineDeliveryOrOrder) {
        explanation = L.explanations.noRiskBenign(L.contextNames.delivery);
      } else if (benign.isCasualConversation) {
        explanation = L.explanations.noRiskBenign(L.contextNames.casual);
      } else {
        explanation = L.explanations.noRiskGeneral;
      }
    } else {
      if (benign.isAcademicOrCollegeNotice) {
        explanation = L.explanations.lowBenign(L.contextNames.academic);
      } else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) {
        explanation = L.explanations.lowBenign(L.contextNames.bank);
      } else if (benign.isGenuineDeliveryOrOrder) {
        explanation = L.explanations.lowBenign(L.contextNames.delivery);
      } else if (benign.isCasualConversation) {
        explanation = L.explanations.lowBenign(L.contextNames.casual);
      } else {
        explanation = L.explanations.lowGeneral;
      }
    }
  }
  if (urlSummary.urlsFound.length > 0 && urlSummary.hasUnverifiedExternalUrl) {
    if (!explanation.toLowerCase().includes("https") && !explanation.includes("\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CB2\u0CC1") && !explanation.includes("\u092A\u0941\u0937\u094D\u091F\u093F")) {
      explanation = `${explanation} ${verificationStatusNote}`;
    }
  }
  const spec = buildMessageSpecificRecommendations({
    lang,
    content,
    signals: ruleResult.signals,
    urlSummary,
    benign,
    detailedRiskLevel,
    explanation,
    warningSigns,
    suspiciousKeywords
  });
  const hasBuiltInCopy = ["en", "kn", "hi", "ur", "ta", "te", "ml"].includes(lang);
  const allowGeminiActionMerge = !hasBuiltInCopy || detailedRiskLevel !== "NO RISK" && detailedRiskLevel !== "LOW RISK" || benign.isProtectiveOtpNotice || benign.isRoutineBankNotice;
  const mergedActions = allowGeminiActionMerge && geminiResult?.recommended_actions?.length ? hasBuiltInCopy ? Array.from(/* @__PURE__ */ new Set([...spec.safetyActions, ...geminiResult.recommended_actions])).slice(0, 5) : geminiResult.recommended_actions.slice(0, 5) : spec.safetyActions;
  const localizedVerdictLabel = !hasBuiltInCopy && geminiResult?.localized_verdict_label ? geminiResult.localized_verdict_label : detailedRiskLevel === "UNCERTAIN \u2013 NEEDS VERIFICATION" ? L.verdicts.uncertain : finalScore >= 81 ? lang === "kn" ? "\u0CA4\u0CC0\u0CB5\u0CCD\u0CB0 \u0C85\u0CAA\u0CBE\u0CAF" : lang === "hi" ? "\u0917\u0902\u092D\u0940\u0930 \u091C\u094B\u0916\u093F\u092E" : "Critical Risk" : finalScore > 60 ? L.verdicts.highRisk : finalScore > 20 ? L.verdicts.suspicious : L.verdicts.safeIndicators;
  const hasAnySuspiciousSignals = ruleResult.signals.length > 0 || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl || urlSummary.hasUnverifiedExternalUrl || finalScore > RISK_SCORE_CONFIG.lowMax;
  const safeIndicators = hasAnySuspiciousSignals ? [] : geminiResult?.safe_indicators && geminiResult.safe_indicators.length > 0 ? geminiResult.safe_indicators : urlSummary.hasOfficialDomainOnly && finalScore <= RISK_SCORE_CONFIG.lowMax ? Array.from(/* @__PURE__ */ new Set([verificationStatusNote, explanation])) : benign.matchedContexts.length > 0 && finalScore <= RISK_SCORE_CONFIG.lowMax ? [explanation] : [];
  const scoreBreakdown = buildHybridScoreBreakdown({
    L,
    finalScore,
    preStep5Score,
    elevatedUnverifiedUrl,
    ruleResult,
    geminiResult,
    fusionMode,
    urlSummary,
    benign
  });
  return {
    riskLevel,
    detailedRiskLevel,
    riskScore: finalScore,
    confidence,
    messageCategory,
    isVerifiedSafe: false,
    // Unverified external messages are never marked 100% verified safe
    warningSigns,
    safeIndicators,
    suspiciousKeywords,
    explanation,
    safetyActions: mergedActions,
    recommendationDetails: spec.recommendationDetails,
    contentType: normalizedContentType,
    disclaimer: L.disclaimer,
    engineNote: geminiResult ? L.engineGemini : L.engineLocal,
    detectedLanguage: finalLangInfo,
    localizedLabels: {
      ...L.labels,
      verdictLabel: localizedVerdictLabel
    },
    scoreBreakdown,
    urlSummary: {
      urlsFound: urlSummary.urlsFound,
      hasMaliciousUrl: urlSummary.hasMaliciousUrl,
      hasShortenedUrl: urlSummary.hasShortenedUrl,
      hasUnverifiedRedirect: urlSummary.hasUnverifiedRedirect,
      resolvedDestinations: urlSummary.resolvedDestinations,
      liveCheckAvailable: urlSummary.liveCheckAvailable,
      liveThreatDetected: urlSummary.liveThreatDetected,
      verificationStatusNote
    }
  };
}
function buildHybridScoreBreakdown(params) {
  const {
    L,
    finalScore,
    preStep5Score,
    elevatedUnverifiedUrl,
    ruleResult,
    geminiResult,
    fusionMode,
    urlSummary,
    benign
  } = params;
  const detectedIndicators = [];
  const mapSignalToCheckLabel = (sig) => {
    switch (sig.category) {
      case "credential_theft":
        return L.scoreTransparency.checks.credential_theft;
      case "upi_collect_trap":
        return L.scoreTransparency.checks.upi_collect_trap;
      case "kyc_suspension":
      case "fake_support_impersonation":
        return L.scoreTransparency.checks.kyc_impersonation;
      case "malware_apk_remote":
        return L.scoreTransparency.checks.malware_apk_remote;
      case "url_threat":
        return L.scoreTransparency.checks.url_phishing;
      case "coercion_threat":
      case "authority_threat":
        return L.scoreTransparency.checks.coercion_authority;
      case "urgency_pressure":
      case "vague_unverified":
        return L.scoreTransparency.checks.urgency_vague;
      default:
        return L.scoreTransparency.checks.lure_advance_fee;
    }
  };
  for (const item of ruleResult.weightedContributions) {
    const { signal, factor, contribution, isPrimary } = item;
    const weightNote = isPrimary ? `Primary signal weight ${signal.weight}` : `Corroborating signal (${signal.weight} \xD7 ${factor})`;
    const floorNote = signal.floorScore ? ` \xB7 Min floor ${signal.floorScore}` : "";
    detectedIndicators.push({
      id: signal.id,
      label: mapSignalToCheckLabel(signal),
      impact: contribution,
      impactType: "increase",
      detail: `${signal.warningMessage} (${weightNote}${floorNote})`,
      matchedEvidence: signal.matchedTerms.join(", ") || void 0
    });
  }
  if (geminiResult && (fusionMode === "ai_novel_semantic" || fusionMode === "hybrid_blend" && ruleResult.signals.length === 0 && finalScore > 0)) {
    const aiWeightPercent2 = fusionMode === "ai_novel_semantic" ? 75 : 55;
    detectedIndicators.push({
      id: "ai_semantic_detection",
      label: L.scoreTransparency.checks.urgency_vague,
      impact: preStep5Score,
      impactType: "ai_blend",
      detail: geminiResult.suspicious_indicators[0] || `AI semantic analysis scored ${geminiResult.risk_score}/100 (${aiWeightPercent2}% fusion weight).`,
      matchedEvidence: geminiResult.suspicious_keywords.slice(0, 3).join(", ") || void 0
    });
  }
  if (elevatedUnverifiedUrl) {
    detectedIndicators.push({
      id: "unverified_url_floor",
      label: L.scoreTransparency.checks.url_phishing,
      impact: 26 - preStep5Score,
      impactType: "floor",
      detail: L.urlNotes.unverified,
      matchedEvidence: urlSummary.urlsFound[0]
    });
  }
  const dampeners = [];
  if (ruleResult.dampeningApplied > 0) {
    const contextLabel = benign.matchedContexts.map(
      (ctx) => ctx === "academic" ? L.contextNames.academic : ctx === "bank_notice" || ctx === "protective_otp" ? L.contextNames.bank : ctx === "delivery" ? L.contextNames.delivery : L.contextNames.casual
    ).join(", ");
    dampeners.push({
      id: "benign_context_dampener",
      label: contextLabel || L.scoreTransparency.labels.dampenersLabel,
      impact: -ruleResult.dampeningApplied,
      impactType: "dampener",
      detail: L.scoreTransparency.dampenerContext(
        contextLabel || benign.matchedContexts.join(", "),
        ruleResult.dampeningApplied
      )
    });
  }
  const checkPredicates = [
    {
      id: "credential_theft",
      present: ruleResult.signals.some((s) => s.category === "credential_theft")
    },
    {
      id: "upi_collect_trap",
      present: ruleResult.signals.some((s) => s.category === "upi_collect_trap")
    },
    {
      id: "kyc_impersonation",
      present: ruleResult.signals.some(
        (s) => s.category === "kyc_suspension" || s.category === "fake_support_impersonation"
      )
    },
    {
      id: "malware_apk_remote",
      present: ruleResult.signals.some((s) => s.category === "malware_apk_remote")
    },
    {
      id: "url_phishing",
      present: ruleResult.signals.some((s) => s.category === "url_threat") || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl || urlSummary.hasUnverifiedExternalUrl
    },
    {
      id: "coercion_authority",
      present: ruleResult.signals.some(
        (s) => s.category === "coercion_threat" || s.category === "authority_threat"
      )
    },
    {
      id: "lure_advance_fee",
      present: ruleResult.signals.some(
        (s) => [
          "advance_fee_lure",
          "money_multiplication_lure",
          "job_scam",
          "instagram_scam",
          "whatsapp_scam",
          "facebook_scam",
          "telegram_scam",
          "youtube_scam",
          "snapchat_scam",
          "gaming_scam"
        ].includes(s.category)
      )
    },
    {
      id: "urgency_vague",
      present: ruleResult.signals.some(
        (s) => s.category === "urgency_pressure" || s.category === "vague_unverified"
      ) || fusionMode === "ai_novel_semantic" && finalScore > 0
    }
  ];
  const absentIndicators = checkPredicates.filter((c) => !c.present).map((c) => ({
    id: c.id,
    label: L.scoreTransparency.checks[c.id]
  }));
  const count = detectedIndicators.length;
  let summary = L.scoreTransparency.summaryZero;
  if (finalScore === 0) {
    summary = L.scoreTransparency.summaryZero;
  } else if (finalScore === 100) {
    summary = L.scoreTransparency.summaryCriticalMax(Math.max(1, count));
  } else if (ruleResult.isConfirmedCriticalScam) {
    summary = L.scoreTransparency.summaryMultiBelowMax(finalScore, Math.max(1, count));
  } else if (finalScore <= 26 && ruleResult.floorScore === 0) {
    summary = L.scoreTransparency.summaryMild(finalScore, Math.max(1, count));
  } else {
    summary = L.scoreTransparency.summarySingleVector(finalScore, Math.max(1, count));
  }
  let ruleWeightPercent = 100;
  let aiWeightPercent = 0;
  let calculationNote = `Rules Engine: ${ruleResult.rawScore}/100`;
  if (geminiResult) {
    if (fusionMode === "clean_zero") {
      ruleWeightPercent = 100;
      aiWeightPercent = 0;
      calculationNote = `Rules: 0/100 \xB7 AI: ${geminiResult.risk_score}/100 \xB7 Final: 0/100`;
    } else if (fusionMode === "ai_novel_semantic") {
      ruleWeightPercent = 25;
      aiWeightPercent = 75;
      calculationNote = `Rules: ${ruleResult.rawScore}/100 (25%) + AI: ${geminiResult.risk_score}/100 (75%) = ${preStep5Score}/100`;
    } else {
      ruleWeightPercent = 45;
      aiWeightPercent = 55;
      const floorText = ruleResult.floorScore >= 65 ? ` \xB7 Min Floor ${ruleResult.floorScore}` : "";
      calculationNote = `Rules: ${ruleResult.rawScore}/100 (45%) + AI: ${geminiResult.risk_score}/100 (55%)${floorText}${elevatedUnverifiedUrl ? " \xB7 Unverified URL Min 26" : ""} = ${finalScore}/100`;
    }
  } else {
    calculationNote = `Rules Engine: ${ruleResult.rawScore}/100${ruleResult.dampeningApplied > 0 ? ` (-${ruleResult.dampeningApplied} benign context)` : ""}${elevatedUnverifiedUrl ? " \xB7 Unverified URL Min 26" : ""} = ${finalScore}/100`;
  }
  return {
    finalScore,
    maxPossibleScore: 100,
    ruleScore: ruleResult.rawScore,
    aiScore: geminiResult ? geminiResult.risk_score : null,
    ruleWeightPercent,
    aiWeightPercent,
    isMultiVectorCritical: ruleResult.isConfirmedCriticalScam,
    reachedMaxScore: finalScore === 100,
    summary,
    calculationNote,
    detectedIndicators,
    dampeners,
    absentIndicators,
    labels: L.scoreTransparency.labels
  };
}
function buildMessageSpecificRecommendations(params) {
  const {
    lang,
    content,
    signals,
    urlSummary,
    benign,
    detailedRiskLevel,
    explanation,
    warningSigns,
    suspiciousKeywords
  } = params;
  const lower = content.toLowerCase();
  const normLang = ["en", "kn", "hi"].includes(lang) ? lang : null;
  const localizedFallbackCopy = getLocalizedScamCopy(lang);
  const COPY = {
    en: {
      otpNeverShare: "Never share this OTP, PIN, CVV, or password with anyone\u2014including callers claiming to be bank fraud officers or verification agents.",
      upiCollectVerify: "Decline the UPI collect or QR payment request immediately; you NEVER need to enter your UPI PIN or scan a QR code to receive money.",
      upiVerifyPayee: "Always verify who initiated a UPI collect request in your payment app before approving, as approving deducts funds from your account.",
      jobVerifyEmployer: "Verify the employer and job opening directly on the company\u2019s official website or careers portal before paying any registration, security, or training fee.",
      jobTelegramWarn: "Avoid Telegram/WhatsApp task groups offering quick daily income for liking videos or reviews\u2014legitimate employers do not charge onboarding deposits.",
      lotteryAdvanceFee: "Do not pay customs clearance, GST, or processing fees to claim an unexpected prize or lottery you never officially entered.",
      loginOpenOfficial: (brand) => brand ? `Do not click the link in this message; open a fresh browser tab or the official ${brand} mobile app directly to check your account.` : "Do not click the suspicious login or verification link; type the official website address manually or use the official mobile app.",
      shortenerCaution: "Avoid opening shortened URLs (such as bit.ly or tinyurl) from unverified senders because they hide the true destination website.",
      apkDoNotInstall: "Do NOT download or install any .apk file sent via SMS, WhatsApp, or email, and never install remote-access tools like AnyDesk or TeamViewer for strangers.",
      kycVerifyBank: "Check your KYC or account status only inside your bank\u2019s official app or by visiting your nearest branch\u2014banks do not suspend accounts via third-party links.",
      fakeSupportUseOfficial: "Do not call the personal 10-digit mobile number listed; contact customer support only via the number printed on your physical card or official app.",
      authorityNoPanic: 'Do not panic or transfer money under "digital arrest" or legal threat calls\u2014government agencies and police never demand instant verification payments online.',
      report1930: "Block the sender and report fraud attempts immediately to India\u2019s Cybercrime Helpline 1930 or cybercrime.gov.in.",
      uncertainVerify: "Pause before interacting with this message and confirm the request directly through the organization\u2019s official website or verified helpline.",
      academicAction: "Verify exam schedules, assignments, or campus updates directly on your college notice board or official student portal.",
      academicPrecaution: "Confirm any linked portal URL belongs to your institution\u2019s official domain before signing in with student credentials.",
      deliveryAction: "Track your parcel or delivery status directly inside the official shopping or courier app rather than relying on message links.",
      deliveryPrecaution: 'Legitimate couriers do not demand small "re-delivery" or customs card payments over unofficial SMS links.',
      protectiveOtpAction: "Keep this verification code private\u2014if you did not initiate this login or transaction, change your account password immediately.",
      routineBankAction: "Review this transaction in your official banking app; only contact your bank\u2019s official helpline if you do not recognize the activity.",
      casualAction: "If this message asks for money, urgent favors, or login details, confirm with your contact via a quick voice call before acting.",
      instagramAction: "Verify giveaways or brand sponsorships only through the brand\u2019s official website and verified account; ignore DMs asking for shipping fees or login links.",
      whatsappAction: "Never trust unknown WhatsApp numbers claiming to be bank/app support, exit unsolicited investment groups, and enable WhatsApp Two-Step Verification.",
      facebookAction: "For Facebook Marketplace deals, never scan QR codes or pay advance deposits before inspecting items in person, and report fake giveaway pages.",
      telegramAction: "Leave Telegram groups promising guaranteed crypto/stock returns or paid likes; legitimate firms do not collect deposits in private chat groups.",
      youtubeAction: "Ignore YouTube comments telling you to message a creator on Telegram for prizes or download sponsorship ZIP/EXE files.",
      snapchatAction: "Do not click links promising free Snap+ or pay extortion demands; block the sender, take screenshots, and report the account inside Snapchat.",
      gamingAction: 'Never enter your gaming or Steam/BGMI/Roblox credentials on third-party "free diamonds/UC/skins" pages\u2014enable 2FA on your gaming account.',
      shoppingAction: "Avoid deep-discount stores demanding prepaid UPI with no COD; check official domain spelling and merchant reviews before paying.",
      aiDeepfakeAction: "If a video or voice call looks urgent or unusual, hang up and call your family member or colleague back on a saved phone number using a pre-agreed family safe word.",
      coercionThreatAction: "Never transfer money or comply with account deletion threats over chat or SMS; legitimate companies do not coerce users into paying to keep accounts active.",
      coercionThreatPrecaution: "Disregard threats of account deletion or penalties; verify your account status only through the official app or website directly.",
      moneyMultiplicationAction: 'Never send money expecting guaranteed multiplied returns (money-doubling scam). All "give X get Y" schemes are fraudulent traps.',
      moneyMultiplicationPrecaution: "No legitimate business or bank offers instant cash multiplication or free multiplied returns for sending upfront money.",
      noSuspiciousFound: "No clear suspicious phrases or malicious URLs detected in the submitted text."
    },
    kn: {
      otpNeverShare: "\u0C88 OTP, PIN, CVV \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAF\u0CBE\u0CB0\u0CCA\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF\u2014\u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF\u0C97\u0CB3\u0CC6\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 \u0C95\u0CB0\u0CC6\u0CA6\u0CBE\u0CB0\u0CB0\u0CBF\u0C97\u0CC2 \u0CA8\u0CC0\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF.",
      upiCollectVerify: "\u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 UPI \u0C95\u0CB2\u0CC6\u0C95\u0CCD\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE QR \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA4\u0CBF\u0CB0\u0CB8\u0CCD\u0C95\u0CB0\u0CBF\u0CB8\u0CBF; \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 UPI PIN \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CAC\u0CC7\u0C95\u0CBE\u0C97\u0CBF\u0CB2\u0CCD\u0CB2 \u0C85\u0CA5\u0CB5\u0CBE QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0C95\u0CBE\u0C97\u0CBF\u0CB2\u0CCD\u0CB2.",
      upiVerifyPayee: "UPI \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA8\u0CC1\u0CAE\u0CCB\u0CA6\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF\u0CB8\u0CBF\u0CA6\u0CB5\u0CB0 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CBE\u0CB0\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u2014\u0C85\u0CA8\u0CC1\u0CAE\u0CCB\u0CA6\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0CB9\u0CA3 \u0C95\u0CA1\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
      jobVerifyEmployer: "\u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CA8\u0CCB\u0C82\u0CA6\u0CA3\u0CBF, \u0CA4\u0CB0\u0CAC\u0CC7\u0CA4\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CAD\u0CA6\u0CCD\u0CB0\u0CA4\u0CBE \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0CAF \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD\u0CB8\u0CCD \u0CAA\u0CC1\u0C9F\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97\u0CA6 \u0CB8\u0CA4\u0CCD\u0CAF\u0CBE\u0CB8\u0CA4\u0CCD\u0CAF\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
      jobTelegramWarn: "\u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0CB2\u0CC8\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB0\u0CBF\u0CB5\u0CCD\u0CAF\u0CC2\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CA6\u0CBF\u0CA8\u0CA8\u0CBF\u0CA4\u0CCD\u0CAF \u0CB9\u0CA3 \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 Telegram/WhatsApp \u0C97\u0CC1\u0C82\u0CAA\u0CC1\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF; \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0C97\u0CB3\u0CC1 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      lotteryAdvanceFee: "\u0CA8\u0CC0\u0CB5\u0CC1 \u0CAD\u0CBE\u0C97\u0CB5\u0CB9\u0CBF\u0CB8\u0CA6 \u0CB2\u0CBE\u0C9F\u0CB0\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0C95\u0CB8\u0CCD\u0C9F\u0CAE\u0CCD\u0CB8\u0CCD, GST \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CCD\u0CB0\u0CCA\u0CB8\u0CC6\u0CB8\u0CBF\u0C82\u0C97\u0CCD \u0CB6\u0CC1\u0CB2\u0CCD\u0C95\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
      loginOpenOfficial: (brand) => brand ? `\u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CA8 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF; \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB9\u0CCA\u0CB8 \u0CAC\u0CCD\u0CB0\u0CCC\u0CB8\u0CB0\u0CCD \u0C9F\u0CCD\u0CAF\u0CBE\u0CAC\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 ${brand} \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.` : "\u0CB8\u0C82\u0CB6\u0CAF\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF; \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CC0\u0CB5\u0CC7 \u0C9F\u0CC8\u0CAA\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.",
      shortenerCaution: "\u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC1 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB8\u0C82\u0C95\u0CCD\u0CB7\u0CBF\u0CAA\u0CCD\u0CA4 URL \u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 (bit.ly, tinyurl \u0CAE\u0CC1\u0C82\u0CA4\u0CBE\u0CA6\u0CB5\u0CC1) \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CAC\u0CC7\u0CA1\u0CBF; \u0C85\u0CB5\u0CC1 \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CB0\u0CC6\u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
      apkDoNotInstall: "SMS, WhatsApp \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CAC\u0C82\u0CA6 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 .apk \u0CAB\u0CC8\u0CB2\u0CCD \u0CA1\u0CCC\u0CA8\u0CCD\u200C\u0CB2\u0CCB\u0CA1\u0CCD/\u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 AnyDesk/TeamViewer \u0CA8\u0C82\u0CA4\u0CB9 \u0CB0\u0CBF\u0CAE\u0CCB\u0C9F\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA8\u0CC1\u0CAE\u0CA4\u0CBF \u0CA8\u0CC0\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF.",
      kycVerifyBank: "\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE KYC \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0CBE\u0CA4\u0CC6 \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CBF\u0CA8 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB6\u0CBE\u0C96\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF; \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CAE\u0CC2\u0CB0\u0CA8\u0CC7 \u0CB5\u0CCD\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0CAF \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0C96\u0CBE\u0CA4\u0CC6 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      fakeSupportUseOfficial: "\u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 10-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF; \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0CBF\u0C82\u0CAD\u0CBE\u0C97\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 \u0C97\u0CCD\u0CB0\u0CBE\u0CB9\u0C95 \u0CB8\u0CC7\u0CB5\u0CBE \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAC\u0CB3\u0CB8\u0CBF.",
      authorityNoPanic: '"\u0CA1\u0CBF\u0C9C\u0CBF\u0C9F\u0CB2\u0CCD \u0C85\u0CB0\u0CC6\u0CB8\u0CCD\u0C9F\u0CCD" \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CBE\u0CA8\u0CC2\u0CA8\u0CC1 \u0C95\u0CCD\u0CB0\u0CAE\u0CA6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0C95\u0CB0\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CAD\u0CAF\u0CAA\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF; \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CB0\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CB0\u0CCD\u0C95\u0CBE\u0CB0\u0CBF \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0C86\u0CA8\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CB9\u0CA3 \u0CB5\u0CB0\u0CCD\u0C97\u0CBE\u0CB5\u0CA3\u0CC6 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.',
      report1930: "\u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF\u0CA6\u0CB5\u0CB0\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB8\u0CC8\u0CAC\u0CB0\u0CCD \u0C85\u0CAA\u0CB0\u0CBE\u0CA7 \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF 1930 \u0C85\u0CA5\u0CB5\u0CBE cybercrime.gov.in \u0C97\u0CC6 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF.",
      uncertainVerify: "\u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6 \u0CAE\u0CC7\u0CB2\u0CC6 \u0C95\u0CCD\u0CB0\u0CAE \u0C95\u0CC8\u0C97\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CB8\u0C82\u0CAC\u0C82\u0CA7\u0CBF\u0CA4 \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0CAF \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF \u0CAE\u0CC2\u0CB2\u0C95 \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF.",
      academicAction: "\u0CAA\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBE \u0CB5\u0CC7\u0CB3\u0CBE\u0CAA\u0C9F\u0CCD\u0C9F\u0CBF, \u0C85\u0CB8\u0CC8\u0CA8\u0CCD\u200C\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CC1 \u0CB8\u0CC2\u0C9A\u0CA8\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CBF\u0CA8 \u0CA8\u0CCB\u0C9F\u0CBF\u0CB8\u0CCD \u0CAC\u0CCB\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CBF\u0CA6\u0CCD\u0CAF\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF \u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF.",
      academicPrecaution: "\u0CB5\u0CBF\u0CA6\u0CCD\u0CAF\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB5\u0CBF\u0CB5\u0CB0\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CBF\u0CA8 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD\u200C\u0C97\u0CC6 \u0CB8\u0CC7\u0CB0\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7 \u0C8E\u0C82\u0CA6\u0CC1 \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF.",
      deliveryAction: "\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB0\u0CCD\u0CB8\u0CC6\u0CB2\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C86\u0CB0\u0CCD\u0CA1\u0CB0\u0CCD \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAC\u0CA6\u0CB2\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0C9F\u0CCD\u0CB0\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
      deliveryPrecaution: "\u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0C97\u0CB3\u0CC1 \u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 SMS \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CAE\u0CB0\u0CC1-\u0CB5\u0CBF\u0CA4\u0CB0\u0CA3\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CB8\u0CCD\u0C9F\u0CAE\u0CCD\u0CB8\u0CCD \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      protectiveOtpAction: "\u0C88 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CBE \u0C95\u0CCB\u0CA1\u0CCD \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 \u0C97\u0CCC\u0CAA\u0CCD\u0CAF\u0CB5\u0CBE\u0C97\u0CBF\u0CA1\u0CBF; \u0C88 \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CB9\u0CBF\u0CB5\u0CBE\u0C9F\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAA\u0CCD\u0CB0\u0CBE\u0CB0\u0C82\u0CAD\u0CBF\u0CB8\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CA6\u0CB2\u0CBE\u0CAF\u0CBF\u0CB8\u0CBF.",
      routineBankAction: "\u0C88 \u0CB5\u0CB9\u0CBF\u0CB5\u0CBE\u0C9F\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF; \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAE\u0CBE\u0CA1\u0CA6 \u0CB5\u0CB9\u0CBF\u0CB5\u0CBE\u0C9F\u0CBE\u0C97\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF.",
      casualAction: "\u0C88 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3, \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB8\u0CB9\u0CBE\u0CAF \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB5\u0CBF\u0CB5\u0CB0\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CC7\u0CB3\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0C95\u0CCD\u0CB0\u0CAE \u0C95\u0CC8\u0C97\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0C95\u0CB0\u0CC6\u0CAF \u0CAE\u0CC2\u0CB2\u0C95 \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF.",
      instagramAction: "\u0CAC\u0CCD\u0CB0\u0CCD\u0CAF\u0CBE\u0C82\u0CA1\u0CCD \u0CAA\u0CCD\u0CB0\u0CBE\u0CAF\u0CCB\u0C9C\u0C95\u0CA4\u0CCD\u0CB5 \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF; \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 DM \u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CBF\u0CB0\u0CCD\u0CB2\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CBF.",
      whatsappAction: "\u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD/\u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CB8\u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 WhatsApp \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0C82\u0CAC\u0CAC\u0CC7\u0CA1\u0CBF, \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0C97\u0CC1\u0C82\u0CAA\u0CC1\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CB9\u0CCA\u0CB0\u0CAC\u0CA8\u0CCD\u0CA8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 2-Step Verification \u0CB8\u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CBF.",
      facebookAction: "Facebook Marketplace \u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF; \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF.",
      telegramAction: "\u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CC8\u0C95\u0CCD \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 Telegram \u0C97\u0CC1\u0C82\u0CAA\u0CC1\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CB9\u0CCA\u0CB0\u0CAC\u0CA8\u0CCD\u0CA8\u0CBF; \u0C96\u0CBE\u0CB8\u0C97\u0CBF \u0C9A\u0CBE\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
      youtubeAction: "\u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8\u0C95\u0CCD\u0C95\u0CBE\u0C97\u0CBF Telegram \u0C97\u0CC6 \u0CAE\u0CC6\u0CB8\u0CC7\u0C9C\u0CCD \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 YouTube \u0C95\u0CBE\u0CAE\u0CC6\u0C82\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE ZIP/EXE \u0CAA\u0CCD\u0CB0\u0CBE\u0CAF\u0CCB\u0C9C\u0C95\u0CA4\u0CCD\u0CB5\u0CA6 \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CBF\u0CB0\u0CCD\u0CB2\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CBF.",
      snapchatAction: "\u0C89\u0C9A\u0CBF\u0CA4 Snap+ \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF; \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF.",
      gamingAction: "\u0C89\u0C9A\u0CBF\u0CA4 \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD\u0CB8\u0CCD/UC/\u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD\u0CB8\u0CCD \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5 \u0CAE\u0CC2\u0CB0\u0CA8\u0CC7 \u0CB5\u0CCD\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0CAF \u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB5\u0CBF\u0CB5\u0CB0 \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 2FA \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
      shoppingAction: "COD \u0C87\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 UPI \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0C85\u0CA4\u0CBF \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CAC\u0CC6\u0CB2\u0CC6\u0CAF \u0C9C\u0CBE\u0CB2\u0CA4\u0CBE\u0CA3\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF; \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
      aiDeepfakeAction: "\u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0C85\u0CA5\u0CB5\u0CBE \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0C95\u0CB0\u0CC6\u0CAF\u0CC1 \u0C85\u0CB8\u0CB9\u0C9C\u0CB5\u0CC6\u0CA8\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6, \u0C95\u0CB0\u0CC6 \u0C95\u0CA1\u0CBF\u0CA4\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CBF \u0CA8\u0CC0\u0CB5\u0CC1 \u0C89\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CC6 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF.",
      coercionThreatAction: "\u0C96\u0CBE\u0CA4\u0CC6 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CA6\u0C82\u0CA1\u0CA6 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CB9\u0CC6\u0CA6\u0CB0\u0CBF \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF; \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0C9A\u0CBE\u0C9F\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0C96\u0CBE\u0CA4\u0CC6 \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      coercionThreatPrecaution: "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF; \u0C96\u0CBE\u0CA4\u0CC6 \u0C89\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CBF\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
      moneyMultiplicationAction: '\u0CB9\u0CA3 \u0CA6\u0CC1\u0CAA\u0CCD\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1/\u0CAC\u0CB9\u0CC1\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0CAE\u0CBE\u0CA1\u0CBF\u0C95\u0CCA\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAF\u0CCB\u0C9C\u0CA8\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF; "\u0CB9\u0CA3 \u0C95\u0CCA\u0CA1\u0CBF \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CC1 \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF" \u0C8E\u0C82\u0CAC\u0CC1\u0CA6\u0CC1 \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0CB5\u0C82\u0C9A\u0CA8\u0CC6\u0CAF \u0CAC\u0CB2\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6.',
      moneyMultiplicationPrecaution: "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0CA4\u0CCD\u0CB5\u0CB0\u0CBF\u0CA4 \u0CB9\u0CA3 \u0CAE\u0CB2\u0CCD\u0C9F\u0CBF\u0CAA\u0CCD\u0CB2\u0CBF\u0C95\u0CC7\u0CB6\u0CA8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C89\u0C9A\u0CBF\u0CA4 \u0CAC\u0CC3\u0CB9\u0CA4\u0CCD \u0CA8\u0C97\u0CA6\u0CC1 \u0CB5\u0CB0\u0CCD\u0C97\u0CBE\u0CB5\u0CA3\u0CC6 \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      noSuspiciousFound: "\u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CBF\u0CA6 \u0CAA\u0CA0\u0CCD\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0CAA\u0CA6\u0C97\u0CB3\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF URL \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2."
    },
    hi: {
      otpNeverShare: "\u092F\u0939 OTP, PIN, CVV \u092F\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0915\u093F\u0938\u0940 \u0915\u0947 \u0938\u093E\u0925 \u0938\u093E\u091D\u093E \u0928 \u0915\u0930\u0947\u0902\u2014\u092C\u0948\u0902\u0915 \u0905\u0927\u093F\u0915\u093E\u0930\u0940 \u092F\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u090F\u091C\u0947\u0902\u091F \u092C\u0928\u0915\u0930 \u0915\u0949\u0932 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u094B\u0902 \u0915\u094B \u092D\u0940 \u0915\u092D\u0940 \u0928 \u092C\u0924\u093E\u090F\u0902\u0964",
      upiCollectVerify: "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 UPI \u0915\u0932\u0947\u0915\u094D\u091F \u092F\u093E QR \u0905\u0928\u0941\u0930\u094B\u0927 \u0915\u094B \u0924\u0941\u0930\u0902\u0924 \u0905\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930\u0947\u0902; \u092A\u0948\u0938\u0947 \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u092D\u0940 UPI PIN \u0926\u0930\u094D\u091C \u0928\u0939\u0940\u0902 \u0915\u0930\u0928\u093E \u0939\u094B\u0924\u093E \u0914\u0930 \u0928 \u0939\u0940 QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0928\u093E \u0939\u094B\u0924\u093E \u0939\u0948\u0964",
      upiVerifyPayee: "\u0915\u093F\u0938\u0940 \u092D\u0940 UPI \u0915\u0932\u0947\u0915\u094D\u091F \u0905\u0928\u0941\u0930\u094B\u0927 \u0915\u094B \u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092D\u0947\u091C\u0928\u0947 \u0935\u093E\u0932\u0947 \u0915\u093E \u0928\u093E\u092E \u0914\u0930 \u0909\u0926\u094D\u0926\u0947\u0936\u094D\u092F \u091C\u093E\u0902\u091A\u0947\u0902\u2014\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930\u0928\u0947 \u092A\u0930 \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0938\u0947 \u092A\u0948\u0938\u0947 \u0915\u091F\u0924\u0947 \u0939\u0948\u0902\u0964",
      jobVerifyEmployer: "\u0915\u094B\u0908 \u092D\u0940 \u092A\u0902\u091C\u0940\u0915\u0930\u0923, \u092A\u094D\u0930\u0936\u093F\u0915\u094D\u0937\u0923 \u092F\u093E \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0936\u0941\u0932\u094D\u0915 \u0926\u0947\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0915\u0902\u092A\u0928\u0940 \u0915\u0940 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u092F\u093E \u0915\u0930\u093F\u092F\u0930 \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0928\u094C\u0915\u0930\u0940 \u0915\u0940 \u0938\u0924\u094D\u092F\u0924\u093E \u0905\u0935\u0936\u094D\u092F \u091C\u093E\u0902\u091A\u0947\u0902\u0964",
      jobTelegramWarn: "\u0935\u0940\u0921\u093F\u092F\u094B \u0932\u093E\u0907\u0915 \u0915\u0930\u0928\u0947 \u092F\u093E \u0930\u093F\u0935\u094D\u092F\u0942 \u0915\u0947 \u092C\u0926\u0932\u0947 \u0930\u094B\u091C\u093C\u093E\u0928\u093E \u0915\u092E\u093E\u0908 \u0915\u093E \u091D\u093E\u0902\u0938\u093E \u0926\u0947\u0928\u0947 \u0935\u093E\u0932\u0947 Telegram/WhatsApp \u091F\u093E\u0938\u094D\u0915 \u0917\u094D\u0930\u0941\u092A \u0938\u0947 \u092C\u091A\u0947\u0902\u2014\u0905\u0938\u0932\u0940 \u0915\u0902\u092A\u0928\u093F\u092F\u093E\u0902 \u091C\u0949\u0907\u0928\u093F\u0902\u0917 \u092B\u0940\u0938 \u0928\u0939\u0940\u0902 \u0932\u0947\u0924\u0940\u0902\u0964",
      lotteryAdvanceFee: "\u091C\u093F\u0938 \u0932\u0949\u091F\u0930\u0940 \u092F\u093E \u0907\u0928\u093E\u092E \u092E\u0947\u0902 \u0906\u092A\u0928\u0947 \u0915\u092D\u0940 \u092D\u093E\u0917 \u0928\u0939\u0940\u0902 \u0932\u093F\u092F\u093E, \u0909\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u0938\u094D\u091F\u092E, GST \u092F\u093E \u092A\u094D\u0930\u094B\u0938\u0947\u0938\u093F\u0902\u0917 \u0936\u0941\u0932\u094D\u0915 \u0915\u092D\u0940 \u0928 \u092D\u0930\u0947\u0902\u0964",
      loginOpenOfficial: (brand) => brand ? `\u0907\u0938 \u0938\u0902\u0926\u0947\u0936 \u0915\u0947 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902; \u0905\u092A\u0928\u093E \u0916\u093E\u0924\u093E \u091C\u093E\u0902\u091A\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0928\u092F\u093E \u092C\u094D\u0930\u093E\u0909\u091C\u093C\u0930 \u091F\u0948\u092C \u0916\u094B\u0932\u0947\u0902 \u092F\u093E \u0938\u0940\u0927\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 ${brand} \u0910\u092A \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902\u0964` : "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0932\u0949\u0917\u093F\u0928 \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902; \u0938\u094D\u0935\u092F\u0902 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0915\u093E \u092A\u0924\u093E \u091F\u093E\u0907\u092A \u0915\u0930\u0947\u0902 \u092F\u093E \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092E\u094B\u092C\u093E\u0907\u0932 \u0910\u092A \u0916\u094B\u0932\u0947\u0902\u0964",
      shortenerCaution: "\u0905\u091C\u094D\u091E\u093E\u0924 \u092A\u094D\u0930\u0947\u0937\u0915\u094B\u0902 \u0926\u094D\u0935\u093E\u0930\u093E \u092D\u0947\u091C\u0947 \u0917\u090F \u0938\u0902\u0915\u094D\u0937\u093F\u092A\u094D\u0924 URL (\u091C\u0948\u0938\u0947 bit.ly \u092F\u093E tinyurl) \u0928 \u0916\u094B\u0932\u0947\u0902 \u0915\u094D\u092F\u094B\u0902\u0915\u093F \u0935\u0947 \u0905\u0938\u0932\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0915\u093E \u092A\u0924\u093E \u091B\u0941\u092A\u093E\u0924\u0947 \u0939\u0948\u0902\u0964",
      apkDoNotInstall: "SMS, WhatsApp \u092F\u093E \u0932\u093F\u0902\u0915 \u0938\u0947 \u092D\u0947\u091C\u0940 \u0917\u0908 \u0915\u094B\u0908 \u092D\u0940 .apk \u092B\u093C\u093E\u0907\u0932 \u0921\u093E\u0909\u0928\u0932\u094B\u0921/\u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u091C\u0928\u092C\u093F\u092F\u094B\u0902 \u0915\u0947 \u0915\u0939\u0928\u0947 \u092A\u0930 AnyDesk \u092F\u093E TeamViewer \u091C\u0948\u0938\u0947 \u0930\u093F\u092E\u094B\u091F \u0910\u092A \u0928 \u0921\u093E\u0932\u0947\u0902\u0964",
      kycVerifyBank: "\u0905\u092A\u0928\u0940 KYC \u092F\u093E \u0916\u093E\u0924\u0947 \u0915\u0940 \u0938\u094D\u0925\u093F\u0924\u093F \u0915\u0947\u0935\u0932 \u092C\u0948\u0902\u0915 \u0915\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0910\u092A \u092F\u093E \u0936\u093E\u0916\u093E \u092E\u0947\u0902 \u091C\u093E\u0915\u0930 \u091C\u093E\u0902\u091A\u0947\u0902\u2014\u092C\u0948\u0902\u0915 \u0925\u0930\u094D\u0921-\u092A\u093E\u0930\u094D\u091F\u0940 \u0932\u093F\u0902\u0915 \u0938\u0947 \u0916\u093E\u0924\u093E \u092C\u0902\u0926 \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u0947\u0964",
      fakeSupportUseOfficial: "\u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u0926\u093F\u090F \u0917\u090F \u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 10-\u0905\u0902\u0915\u0940\u092F \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0928 \u0915\u0930\u0947\u0902; \u0915\u0947\u0935\u0932 \u0905\u092A\u0928\u0947 \u0915\u093E\u0930\u094D\u0921 \u0915\u0947 \u092A\u0940\u091B\u0947 \u092F\u093E \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0910\u092A \u092E\u0947\u0902 \u0926\u093F\u090F \u0917\u090F \u0915\u0938\u094D\u091F\u092E\u0930 \u0915\u0947\u092F\u0930 \u0928\u0902\u092C\u0930 \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902\u0964",
      authorityNoPanic: '"\u0921\u093F\u091C\u093F\u091F\u0932 \u0905\u0930\u0947\u0938\u094D\u091F" \u092F\u093E \u0915\u093E\u0928\u0942\u0928\u0940 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0935\u093E\u0932\u0947 \u0915\u0949\u0932 \u0938\u0947 \u0918\u092C\u0930\u093E\u0915\u0930 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902\u2014\u092A\u0941\u0932\u093F\u0938 \u092F\u093E \u0938\u0930\u0915\u093E\u0930\u0940 \u090F\u091C\u0947\u0902\u0938\u093F\u092F\u093E\u0902 \u0911\u0928\u0932\u093E\u0907\u0928 \u0924\u0941\u0930\u0902\u0924 \u092D\u0941\u0917\u0924\u093E\u0928 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u0940\u0902\u0964',
      report1930: "\u092D\u0947\u091C\u0928\u0947 \u0935\u093E\u0932\u0947 \u0915\u094B \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0924\u0941\u0930\u0902\u0924 \u0930\u093E\u0937\u094D\u091F\u094D\u0930\u0940\u092F \u0938\u093E\u0907\u092C\u0930 \u0905\u092A\u0930\u093E\u0927 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 1930 \u092F\u093E cybercrime.gov.in \u092A\u0930 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964",
      uncertainVerify: "\u0907\u0938 \u0938\u0902\u0926\u0947\u0936 \u092A\u0930 \u0915\u094B\u0908 \u0915\u0926\u092E \u0909\u0920\u093E\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0938\u0902\u092C\u0902\u0927\u093F\u0924 \u0938\u0902\u0938\u094D\u0925\u093E \u0915\u0940 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 \u0938\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964",
      academicAction: "\u092A\u0930\u0940\u0915\u094D\u0937\u093E \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0930\u092E, \u0905\u0938\u093E\u0907\u0928\u092E\u0947\u0902\u091F \u092F\u093E \u0915\u0948\u0902\u092A\u0938 \u0938\u0942\u091A\u0928\u093E \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0947\u0935\u0932 \u0905\u092A\u0928\u0947 \u0915\u0949\u0932\u0947\u091C \u0928\u094B\u091F\u093F\u0938 \u092C\u094B\u0930\u094D\u0921 \u092F\u093E \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u091B\u093E\u0924\u094D\u0930 \u092A\u094B\u0930\u094D\u091F\u0932 \u092A\u0930 \u0915\u0930\u0947\u0902\u0964",
      academicPrecaution: "\u091B\u093E\u0924\u094D\u0930 \u0932\u0949\u0917\u093F\u0928 \u0935\u093F\u0935\u0930\u0923 \u0921\u093E\u0932\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u091C\u093E\u0902\u091A \u0932\u0947\u0902 \u0915\u093F \u0932\u093F\u0902\u0915 \u0906\u092A\u0915\u0947 \u0938\u0902\u0938\u094D\u0925\u093E\u0928 \u0915\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0921\u094B\u092E\u0947\u0928 \u0915\u093E \u0939\u0940 \u0939\u0948\u0964",
      deliveryAction: "\u0938\u0902\u0926\u0947\u0936 \u0915\u0947 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0928\u093F\u0930\u094D\u092D\u0930 \u0930\u0939\u0928\u0947 \u0915\u0947 \u092C\u091C\u093E\u092F \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0936\u0949\u092A\u093F\u0902\u0917 \u092F\u093E \u0915\u0942\u0930\u093F\u092F\u0930 \u0910\u092A \u0915\u0947 \u092D\u0940\u0924\u0930 \u0905\u092A\u0928\u0947 \u0911\u0930\u094D\u0921\u0930 \u0915\u0940 \u0938\u094D\u0925\u093F\u0924\u093F \u091F\u094D\u0930\u0948\u0915 \u0915\u0930\u0947\u0902\u0964",
      deliveryPrecaution: "\u0905\u0938\u0932\u0940 \u0915\u0942\u0930\u093F\u092F\u0930 \u0915\u0902\u092A\u0928\u093F\u092F\u093E\u0902 \u0905\u0928\u094C\u092A\u091A\u093E\u0930\u093F\u0915 SMS \u0932\u093F\u0902\u0915 \u0938\u0947 \u0930\u0940-\u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u092F\u093E \u0915\u0938\u094D\u091F\u092E \u0936\u0941\u0932\u094D\u0915 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u0940\u0902\u0964",
      protectiveOtpAction: "\u0907\u0938 \u0938\u0924\u094D\u092F\u093E\u092A\u0928 \u0915\u094B\u0921 \u0915\u094B \u0917\u0941\u092A\u094D\u0924 \u0930\u0916\u0947\u0902; \u092F\u0926\u093F \u0906\u092A\u0928\u0947 \u092F\u0939 \u0932\u0949\u0917\u093F\u0928 \u092F\u093E \u0932\u0947\u0928\u0926\u0947\u0928 \u0936\u0941\u0930\u0942 \u0928\u0939\u0940\u0902 \u0915\u093F\u092F\u093E \u0939\u0948, \u0924\u094B \u0924\u0941\u0930\u0902\u0924 \u0905\u092A\u0928\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092C\u0926\u0932\u0947\u0902\u0964",
      routineBankAction: "\u0905\u092A\u0928\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0910\u092A \u092E\u0947\u0902 \u0907\u0938 \u0932\u0947\u0928\u0926\u0947\u0928 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902; \u092F\u0926\u093F \u092F\u0939 \u0917\u0924\u093F\u0935\u093F\u0927\u093F \u0906\u092A\u0928\u0947 \u0928\u0939\u0940\u0902 \u0915\u0940 \u0939\u0948, \u0924\u094B \u0924\u0941\u0930\u0902\u0924 \u092C\u0948\u0902\u0915 \u0915\u0940 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 \u092A\u0930 \u0938\u0902\u092A\u0930\u094D\u0915 \u0915\u0930\u0947\u0902\u0964",
      casualAction: "\u092F\u0926\u093F \u0907\u0938 \u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u092A\u0948\u0938\u0947, \u0924\u0924\u094D\u0915\u093E\u0932 \u092E\u0926\u0926 \u092F\u093E \u0932\u0949\u0917\u093F\u0928 \u0935\u093F\u0935\u0930\u0923 \u092E\u093E\u0902\u0917\u0947 \u0917\u090F \u0939\u0948\u0902, \u0924\u094B \u0906\u0917\u0947 \u092C\u0922\u093C\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092B\u094B\u0928 \u0915\u0949\u0932 \u0915\u0930\u0915\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964",
      instagramAction: "\u092C\u094D\u0930\u093E\u0902\u0921 \u0938\u094D\u092A\u0949\u0928\u094D\u0938\u0930\u0936\u093F\u092A \u092F\u093E \u0917\u093F\u0935\u0905\u0935\u0947 \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0947\u0935\u0932 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0938\u0947 \u0915\u0930\u0947\u0902; \u0936\u0941\u0932\u094D\u0915 \u092F\u093E \u0932\u0949\u0917\u093F\u0928 \u0932\u093F\u0902\u0915 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0947 DM \u0915\u094B \u0905\u0928\u0926\u0947\u0916\u093E \u0915\u0930\u0947\u0902\u0964",
      whatsappAction: "\u092C\u0948\u0902\u0915/\u0910\u092A \u0938\u092A\u094B\u0930\u094D\u091F \u0939\u094B\u0928\u0947 \u0915\u093E \u0926\u093E\u0935\u093E \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947 \u0905\u0928\u091C\u093E\u0928 WhatsApp \u0928\u0902\u092C\u0930\u094B\u0902 \u092A\u0930 \u092D\u0930\u094B\u0938\u093E \u0928 \u0915\u0930\u0947\u0902, \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0928\u093F\u0935\u0947\u0936 \u0938\u092E\u0942\u0939\u094B\u0902 \u0938\u0947 \u092C\u093E\u0939\u0930 \u0928\u093F\u0915\u0932\u0947\u0902 \u0914\u0930 Two-Step Verification \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902\u0964",
      facebookAction: "Facebook Marketplace \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 QR \u0938\u094D\u0915\u0948\u0928 \u0928 \u0915\u0930\u0947\u0902 \u092F\u093E \u0905\u0917\u094D\u0930\u093F\u092E \u092D\u0941\u0917\u0924\u093E\u0928 \u0928 \u092D\u0947\u091C\u0947\u0902; \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0917\u093F\u0935\u0905\u0935\u0947 \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928\u094B\u0902 \u0915\u0940 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964",
      telegramAction: "\u0917\u093E\u0930\u0902\u091F\u0940\u0921 \u0930\u093F\u091F\u0930\u094D\u0928 \u092F\u093E \u0935\u0940\u0921\u093F\u092F\u094B-\u0932\u093E\u0907\u0915 \u091F\u093E\u0938\u094D\u0915 \u0915\u093E \u091D\u093E\u0902\u0938\u093E \u0926\u0947\u0928\u0947 \u0935\u093E\u0932\u0947 Telegram \u0917\u094D\u0930\u0941\u092A \u0924\u0941\u0930\u0902\u0924 \u091B\u094B\u0921\u093C\u0947\u0902; \u0928\u093F\u091C\u0940 \u091A\u0948\u091F \u092E\u0947\u0902 \u0928\u093F\u0935\u0947\u0936 \u0930\u093E\u0936\u093F \u0928 \u092D\u0947\u091C\u0947\u0902\u0964",
      youtubeAction: "\u0907\u0928\u093E\u092E \u0915\u0947 \u0932\u093F\u090F Telegram \u092A\u0930 \u092E\u0948\u0938\u0947\u091C \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947 YouTube \u0915\u092E\u0947\u0902\u091F \u092F\u093E \u0938\u094D\u092A\u0949\u0928\u094D\u0938\u0930\u0936\u093F\u092A ZIP/EXE \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u092D\u0940 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902\u0964",
      snapchatAction: "\u092E\u0941\u092B\u094D\u0924 Snap+ \u0915\u0947 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932 \u0915\u0940 \u092E\u093E\u0902\u0917 \u092A\u0930 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902; \u0905\u0915\u093E\u0909\u0902\u091F \u0915\u094B \u092C\u094D\u0932\u0949\u0915 \u0914\u0930 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964",
      gamingAction: "\u092E\u0941\u092B\u094D\u0924 \u0921\u093E\u092F\u092E\u0902\u0921\u094D\u0938/UC/\u0930\u0949\u092C\u0915\u094D\u0938/\u0938\u094D\u0915\u093F\u0928\u094D\u0938 \u0915\u093E \u0926\u093E\u0935\u093E \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0940 \u0925\u0930\u094D\u0921-\u092A\u093E\u0930\u094D\u091F\u0940 \u0938\u093E\u0907\u091F \u092A\u0930 \u0917\u0947\u092E\u093F\u0902\u0917 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0928 \u0921\u093E\u0932\u0947\u0902 \u0914\u0930 \u0905\u0915\u093E\u0909\u0902\u091F \u092A\u0930 2FA \u091A\u093E\u0932\u0942 \u0930\u0916\u0947\u0902\u0964",
      shoppingAction: "COD \u0915\u0947 \u092C\u093F\u0928\u093E \u0905\u0917\u094D\u0930\u093F\u092E UPI \u092D\u0941\u0917\u0924\u093E\u0928 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0940 \u0905\u0924\u094D\u092F\u0927\u093F\u0915 \u091B\u0942\u091F \u0935\u093E\u0932\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F\u094B\u0902 \u0938\u0947 \u092C\u091A\u0947\u0902; \u092D\u0941\u0917\u0924\u093E\u0928 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0921\u094B\u092E\u0947\u0928 \u091C\u093E\u0902\u091A\u0947\u0902\u0964",
      aiDeepfakeAction: "\u092F\u0926\u093F \u0915\u094B\u0908 \u0935\u0940\u0921\u093F\u092F\u094B \u092F\u093E \u0935\u0949\u0907\u0938 \u0915\u0949\u0932 \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u092F\u093E \u0905\u0924\u094D\u092F\u0927\u093F\u0915 \u091C\u0930\u0942\u0930\u0940 \u0932\u0917\u0947, \u0924\u094B \u0915\u0949\u0932 \u0915\u093E\u091F\u0915\u0930 \u0905\u092A\u0928\u0947 \u092A\u0930\u093F\u091A\u093F\u0924 \u0915\u0947 \u0938\u0947\u0935 \u0915\u093F\u090F \u0939\u0941\u090F \u0928\u0902\u092C\u0930 \u092A\u0930 \u0938\u0940\u0927\u0947 \u0915\u0949\u0932 \u0915\u0930\u0915\u0947 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964",
      coercionThreatAction: "\u0916\u093E\u0924\u093E \u0939\u091F\u093E\u0928\u0947 \u092F\u093E \u091C\u0941\u0930\u094D\u092E\u093E\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0938\u0947 \u0918\u092C\u0930\u093E\u0915\u0930 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902; \u0935\u0948\u0927 \u0915\u0902\u092A\u0928\u093F\u092F\u093E\u0902 \u092F\u093E \u0938\u0947\u0935\u093E\u090F\u0902 \u091A\u0948\u091F \u092A\u0930 \u0915\u092D\u0940 \u0916\u093E\u0924\u093E \u0921\u093F\u0932\u0940\u091F \u0915\u0930\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u0940\u0902\u0964",
      coercionThreatPrecaution: "\u0905\u092A\u0928\u0947 \u0916\u093E\u0924\u0947 \u0915\u0940 \u0938\u094D\u0925\u093F\u0924\u093F \u0938\u0940\u0927\u0947 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0910\u092A \u092F\u093E \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u092E\u0947\u0902 \u091C\u093E\u0902\u091A\u0947\u0902\u2014\u0916\u093E\u0924\u093E \u092C\u091A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u0915\u093F\u0938\u0940 \u0915\u094B \u092A\u0948\u0938\u0947 \u091F\u094D\u0930\u093E\u0902\u0938\u092B\u0930 \u0928 \u0915\u0930\u0947\u0902\u0964",
      moneyMultiplicationAction: '\u092A\u0948\u0938\u0947 \u0915\u0908 \u0917\u0941\u0928\u093E \u0932\u094C\u091F\u093E\u0928\u0947 \u0915\u093E \u0926\u093E\u0935\u093E \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947 \u091D\u093E\u0902\u0938\u0947 \u092E\u0947\u0902 \u0915\u092D\u0940 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902; "\u092A\u0948\u0938\u0947 \u0926\u094B \u0914\u0930 \u0915\u0908 \u0917\u0941\u0928\u093E \u092A\u093E\u0913" \u0915\u093E \u0939\u0930 \u0911\u092B\u0930 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940 \u0939\u094B\u0924\u093E \u0939\u0948\u0964',
      moneyMultiplicationPrecaution: "\u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u092F\u093E \u0935\u093F\u0924\u094D\u0924\u0940\u092F \u0938\u0902\u0938\u094D\u0925\u093E\u090F\u0902 \u0915\u092D\u0940 \u092D\u0940 \u0924\u0941\u0930\u0902\u0924 \u092A\u0948\u0938\u0947 \u0926\u094B\u0917\u0941\u0928\u093E \u0915\u0930\u0928\u0947 \u092F\u093E \u092E\u0941\u092B\u094D\u0924 \u0928\u0915\u0926 \u0926\u0947\u0928\u0947 \u0915\u0940 \u092F\u094B\u091C\u0928\u093E\u090F\u0902 \u0928\u0939\u0940\u0902 \u091A\u0932\u093E\u0924\u0940 \u0939\u0948\u0902\u0964",
      noSuspiciousFound: "\u092A\u094D\u0930\u0938\u094D\u0924\u0941\u0924 \u0938\u0902\u0926\u0947\u0936 \u092E\u0947\u0902 \u0915\u094B\u0908 \u0938\u094D\u092A\u0937\u094D\u091F \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0935\u093E\u0915\u094D\u092F\u093E\u0902\u0936 \u092F\u093E \u0916\u0924\u0930\u0928\u093E\u0915 URL \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u093E\u0964"
    }
  }[normLang || "en"];
  const useRegionalSummaryActions = !normLang && ["ur", "ta", "te", "ml"].includes(lang);
  const actions = [];
  const precautions = [];
  let relatedGuideId;
  const hasSignal = (cat) => signals.some((s) => s.category === cat);
  const brandFinding = urlSummary.findings.find((f) => Boolean(f.impersonatedBrand));
  const hasApk = hasSignal("malware_apk_remote") || urlSummary.findings.some((f) => f.hasDangerousExtension);
  const hasJobFee = signals.some((s) => s.id === "advance_fee_job") || /(job|offer\s*letter|interview|hiring|part[\s-]?time|registration\s*fee|security\s*deposit|ಉದ್ಯೋಗ|ನೌಕರಿ|नौकरी)/i.test(
    lower
  );
  if (hasSignal("upi_collect_trap")) {
    actions.push(COPY.upiCollectVerify);
    precautions.push(COPY.upiVerifyPayee);
    relatedGuideId = relatedGuideId || "guide-upi-scams";
  }
  if (hasSignal("credential_theft")) {
    actions.push(COPY.otpNeverShare);
    precautions.push(COPY.otpNeverShare);
    relatedGuideId = relatedGuideId || "guide-otp-fraud";
  }
  const hasLotteryOrPrize = /(lottery|prize|won|winner|customs|gst|jackpot|award|ಬಹುಮಾನ|ಲಾಟರಿ|लॉटरी|इनाम)/i.test(lower);
  if (hasSignal("advance_fee_lure")) {
    if (hasJobFee) {
      actions.push(COPY.jobVerifyEmployer);
      precautions.push(COPY.jobTelegramWarn);
      relatedGuideId = relatedGuideId || "guide-fake-jobs";
    } else if (hasLotteryOrPrize) {
      actions.push(COPY.lotteryAdvanceFee);
      precautions.push(COPY.lotteryAdvanceFee);
      relatedGuideId = relatedGuideId || "guide-upi-scams";
    } else {
      actions.push(COPY.casualAction);
      precautions.push(COPY.uncertainVerify);
      relatedGuideId = relatedGuideId || "guide-upi-scams";
    }
  }
  if (hasApk) {
    actions.push(COPY.apkDoNotInstall);
    precautions.push(COPY.apkDoNotInstall);
    relatedGuideId = relatedGuideId || "guide-banking-fraud";
  }
  if (signals.some((s) => s.id === "courier_phishing")) {
    actions.push(COPY.deliveryAction);
    precautions.push(COPY.deliveryPrecaution);
    relatedGuideId = relatedGuideId || "guide-ecommerce-scams";
  }
  if (signals.some((s) => s.id === "investment_ponzi_fraud")) {
    actions.push(COPY.telegramAction);
    precautions.push(COPY.moneyMultiplicationPrecaution);
    relatedGuideId = relatedGuideId || "guide-upi-scams";
  }
  if (brandFinding || urlSummary.hasMaliciousUrl || urlSummary.urlsFound.length > 0 && hasSignal("kyc_suspension")) {
    actions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    precautions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (urlSummary.hasShortenedUrl) {
    actions.push(COPY.shortenerCaution);
    precautions.push(COPY.shortenerCaution);
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (hasSignal("kyc_suspension")) {
    actions.push(COPY.kycVerifyBank);
    relatedGuideId = relatedGuideId || "guide-banking-fraud";
  }
  if (hasSignal("fake_support_impersonation")) {
    if (signals.some((s) => s.id === "urgent_friend_impersonation")) {
      actions.push(COPY.casualAction);
      precautions.push(COPY.aiDeepfakeAction);
      relatedGuideId = relatedGuideId || "guide-upi-scams";
    } else {
      actions.push(COPY.fakeSupportUseOfficial);
      precautions.push(COPY.fakeSupportUseOfficial);
      relatedGuideId = relatedGuideId || "guide-fake-helplines";
    }
  }
  if (hasSignal("authority_threat")) {
    actions.push(COPY.authorityNoPanic);
    precautions.push(COPY.authorityNoPanic);
    relatedGuideId = relatedGuideId || "guide-banking-fraud";
  }
  if (hasSignal("money_multiplication_lure")) {
    actions.push(COPY.moneyMultiplicationAction);
    precautions.push(COPY.moneyMultiplicationPrecaution);
    relatedGuideId = relatedGuideId || "guide-upi-scams";
  }
  if (hasSignal("coercion_threat")) {
    actions.push(COPY.coercionThreatAction);
    precautions.push(COPY.coercionThreatPrecaution);
    relatedGuideId = relatedGuideId || "guide-banking-fraud";
  }
  if (hasSignal("instagram_scam")) {
    actions.push(COPY.instagramAction);
    precautions.push(COPY.instagramAction);
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (hasSignal("whatsapp_scam")) {
    actions.push(COPY.whatsappAction);
    precautions.push(COPY.whatsappAction);
    relatedGuideId = relatedGuideId || "guide-upi-scams";
  }
  if (hasSignal("facebook_scam")) {
    actions.push(COPY.facebookAction);
    precautions.push(COPY.facebookAction);
    relatedGuideId = relatedGuideId || "guide-ecommerce-scams";
  }
  if (hasSignal("telegram_scam")) {
    actions.push(COPY.telegramAction);
    precautions.push(COPY.telegramAction);
    relatedGuideId = relatedGuideId || "guide-fake-jobs";
  }
  if (hasSignal("youtube_scam")) {
    actions.push(COPY.youtubeAction);
    precautions.push(COPY.youtubeAction);
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (hasSignal("snapchat_scam")) {
    actions.push(COPY.snapchatAction);
    precautions.push(COPY.snapchatAction);
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (hasSignal("gaming_scam")) {
    const isTournament = signals.some((s) => s.subCategoryKey === "scamGamingTournament") || /(tournament|esports|scrim|entry[\s_-]*fee|slot[\s_-]*fee)/i.test(lower);
    const isAccountTheft = signals.some((s) => s.subCategoryKey === "scamGamingAccountTheft") || /(ban[\s_-]*appeal|steam[\s_-]*guard|2fa[\s_-]*backup|password)/i.test(lower);
    const isTopup = signals.some((s) => s.subCategoryKey === "scamGamingTopup") || /(top[\s_-]?up|discount|off|upi|qr|cashback)/i.test(lower);
    actions.push(COPY.gamingAction);
    precautions.push(COPY.gamingAction);
    if (isTournament) {
      actions.push(
        normLang === "kn" ? "\u0C85\u0CA8\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0C9F\u0CC2\u0CB0\u0CCD\u0CA8\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0CAA\u0CCD\u0CB0\u0CB5\u0CC7\u0CB6 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95\u0C95\u0CCD\u0C95\u0CBE\u0C97\u0CBF \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 UPI \u0C90\u0CA1\u0CBF\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF\u2014\u0C95\u0CBE\u0CB2\u0CC7\u0C9C\u0CC1 \u0C95\u0CCD\u0CB2\u0CAC\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0CAA\u0CCD\u0CB2\u0CBE\u0C9F\u0CCD\u200C\u0CAB\u0CBE\u0CB0\u0CCD\u0CAE\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CA6\u0CC3\u0CA2\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CBF." : normLang === "hi" ? "\u0905\u0928\u091C\u093E\u0928 \u0917\u0947\u092E\u093F\u0902\u0917 \u091F\u0942\u0930\u094D\u0928\u093E\u092E\u0947\u0902\u091F \u090F\u0902\u091F\u094D\u0930\u0940 \u092B\u0940\u0938 \u0915\u0947 \u0932\u093F\u090F \u0915\u093F\u0938\u0940 \u0928\u093F\u091C\u0940 UPI \u0906\u0908\u0921\u0940 \u092A\u0930 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902\u2014\u0915\u0947\u0935\u0932 \u0915\u0949\u0932\u0947\u091C \u0915\u094D\u0932\u092C \u092F\u093E \u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u092A\u094D\u0932\u0947\u091F\u092B\u0949\u0930\u094D\u092E \u092A\u0930 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0947\u0902\u0964" : "Never pay tournament entry or slot fees to personal UPI handles via WhatsApp\u2014confirm esports events directly with your campus club or verified platforms."
      );
    }
    if (isAccountTheft) {
      actions.push(
        normLang === "kn" ? "\u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CB9\u0CC6\u0CA6\u0CB0\u0CBF \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD, Steam Guard \u0C95\u0CCB\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE 2FA \u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CAA\u0CCD \u0C95\u0CCB\u0CA1\u0CCD \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF; \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C96\u0CBE\u0CA4\u0CC6 \u0CB8\u0CCD\u0CA5\u0CBF\u0CA4\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF." : normLang === "hi" ? "\u0928\u0915\u0932\u0940 \u092C\u0948\u0928 \u0927\u092E\u0915\u0940 \u0938\u0947 \u0918\u092C\u0930\u093E\u0915\u0930 \u092A\u093E\u0938\u0935\u0930\u094D\u0921, Steam Guard \u0915\u094B\u0921 \u092F\u093E 2FA \u092C\u0948\u0915\u0905\u092A \u0915\u094B\u0921 \u0915\u092D\u0940 \u0938\u093E\u091D\u093E \u0928 \u0915\u0930\u0947\u0902\u2014\u0915\u0947\u0935\u0932 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0917\u0947\u092E \u092A\u094B\u0930\u094D\u091F\u0932 \u092E\u0947\u0902 \u0938\u094D\u0925\u093F\u0924\u093F \u091C\u093E\u0902\u091A\u0947\u0902\u0964" : 'Do not fall for "accidental report" or urgent ban-appeal DMs\u2014never share passwords, Steam Guard codes, or 2FA backup codes and verify inside the official game client.'
      );
    }
    if (isTopup) {
      actions.push(
        normLang === "kn" ? "\u0C85\u0CA4\u0CBF\u0CAF\u0CBE\u0CA6 \u0CB0\u0CBF\u0CAF\u0CBE\u0CAF\u0CBF\u0CA4\u0CBF UC/\u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD \u0C9F\u0CBE\u0CAA\u0CCD-\u0C85\u0CAA\u0CCD\u200C\u0C97\u0CBE\u0C97\u0CBF \u0CAE\u0CC1\u0C82\u0C97\u0CA1 UPI \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CCD\u0CAF\u0CBE\u0CB6\u0CCD\u200C\u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u200C\u0C97\u0CBE\u0C97\u0CBF \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD/UPI PIN \u0CA8\u0CAE\u0CC2\u0CA6\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF." : normLang === "hi" ? "\u092D\u093E\u0930\u0940 \u091B\u0942\u091F \u0935\u093E\u0932\u0947 UC/\u0921\u093E\u092F\u092E\u0902\u0921 \u091F\u0949\u092A-\u0905\u092A \u0915\u0947 \u0932\u093F\u090F \u0905\u0917\u094D\u0930\u093F\u092E UPI \u092D\u0941\u0917\u0924\u093E\u0928 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0915\u0948\u0936\u092C\u0948\u0915 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 QR \u0938\u094D\u0915\u0948\u0928 \u092F\u093E UPI PIN \u0926\u0930\u094D\u091C \u0928 \u0915\u0930\u0947\u0902\u0964" : "Avoid unofficial 50%\u201380% off top-up sellers on Telegram/Instagram, buy currency only inside the official game store, and never enter your UPI PIN to receive a refund."
      );
    }
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (hasSignal("job_scam")) {
    actions.push(COPY.jobVerifyEmployer);
    precautions.push(COPY.jobTelegramWarn);
    relatedGuideId = relatedGuideId || "guide-fake-jobs";
  }
  if (detailedRiskLevel === "CRITICAL RISK" || detailedRiskLevel === "HIGH RISK") {
    actions.push(COPY.report1930);
  }
  if (actions.length === 0 && (detailedRiskLevel === "UNCERTAIN \u2013 NEEDS VERIFICATION" || detailedRiskLevel === "MODERATE RISK")) {
    if (urlSummary.urlsFound.length > 0) {
      actions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    }
    actions.push(COPY.uncertainVerify);
    precautions.push(COPY.uncertainVerify);
    relatedGuideId = relatedGuideId || "guide-phishing-attacks";
  }
  if (actions.length === 0 && (detailedRiskLevel === "NO RISK" || detailedRiskLevel === "LOW RISK")) {
    if (benign.isAcademicOrCollegeNotice) {
      actions.push(COPY.academicAction);
      precautions.push(COPY.academicPrecaution);
    } else if (benign.isGenuineDeliveryOrOrder) {
      actions.push(COPY.deliveryAction);
      precautions.push(COPY.deliveryPrecaution);
      relatedGuideId = "guide-ecommerce-scams";
    } else if (benign.isProtectiveOtpNotice) {
      actions.push(COPY.protectiveOtpAction);
      precautions.push(COPY.otpNeverShare);
      relatedGuideId = "guide-otp-fraud";
    } else if (benign.isRoutineBankNotice) {
      actions.push(COPY.routineBankAction);
      precautions.push(COPY.kycVerifyBank);
      relatedGuideId = "guide-banking-fraud";
    } else {
      actions.push(COPY.casualAction);
      precautions.push(COPY.uncertainVerify);
    }
  }
  const regionalActions = detailedRiskLevel === "CRITICAL RISK" || detailedRiskLevel === "HIGH RISK" ? localizedFallbackCopy.actions.high : detailedRiskLevel === "UNCERTAIN \u2013 NEEDS VERIFICATION" || detailedRiskLevel === "MODERATE RISK" ? localizedFallbackCopy.actions.uncertain : localizedFallbackCopy.actions.low;
  const uniqueActions = useRegionalSummaryActions ? regionalActions : Array.from(new Set(actions)).slice(0, 4);
  const uniquePrecautions = useRegionalSummaryActions ? regionalActions : Array.from(new Set(precautions.length > 0 ? precautions : uniqueActions)).slice(0, 4);
  const suspiciousElements = suspiciousKeywords.length > 0 ? suspiciousKeywords : urlSummary.urlsFound.length > 0 ? urlSummary.urlsFound : signals.length > 0 ? warningSigns : [useRegionalSummaryActions ? localizedFallbackCopy.warnings.none : COPY.noSuspiciousFound];
  return {
    safetyActions: uniqueActions,
    recommendationDetails: {
      classificationReason: explanation,
      suspiciousElements,
      immediateAction: uniqueActions[0] || (useRegionalSummaryActions ? localizedFallbackCopy.actions.uncertain[0] : COPY.uncertainVerify),
      precautions: uniquePrecautions,
      relatedGuideId
    }
  };
}

// src/data/awarenessVideos.ts
var AWARENESS_VIDEOS = {
  "guide-banking-fraud": {
    guideId: "guide-banking-fraud",
    title: {
      en: "Screen-Sharing Bank Fraud",
      kn: "\u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD \u0CB6\u0CC7\u0CB0\u0CBF\u0C82\u0C97\u0CCD \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0938\u094D\u0915\u094D\u0930\u0940\u0928-\u0936\u0947\u092F\u0930\u093F\u0902\u0917 \u092C\u0948\u0902\u0915 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940"
    },
    shortSummary: {
      en: "See how fake bank callers spy on your screen and steal PINs.",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C95\u0CB0\u0CC6\u0C97\u0CBE\u0CB0\u0CB0\u0CC1 \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD \u0CA8\u0CCB\u0CA1\u0CBF \u0CB9\u0CA3 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 \u0CB5\u0CBF\u0CA7\u0CBE\u0CA8 \u0CA8\u0CCB\u0CA1\u0CBF.",
      hi: "\u0926\u0947\u0916\u0947\u0902 \u0915\u093F \u0928\u0915\u0932\u0940 \u092C\u0948\u0902\u0915 \u0915\u0949\u0932\u0930 \u0938\u094D\u0915\u094D\u0930\u0940\u0928 \u0926\u0947\u0916\u0915\u0930 PIN \u0915\u0948\u0938\u0947 \u091A\u0941\u0930\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    accentColor: "#0D9488",
    secondaryColor: "#0284C7",
    heroIcon: "\u{1F3E6}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "bank-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4DE}",
        headline: {
          en: "1. The Fake Bank Call",
          kn: "1. \u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C95\u0CB0\u0CC6",
          hi: "1. \u0928\u0915\u0932\u0940 \u092C\u0948\u0902\u0915 \u0915\u0949\u0932"
        },
        subtitle: {
          en: '"Your KYC is blocked! Install AnyDesk app right now."',
          kn: '"\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE KYC \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CBF\u0CA6\u0CC6! \u0C88\u0C97\u0CB2\u0CC7 AnyDesk \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CB9\u0CBE\u0C95\u0CBF."',
          hi: '"\u0906\u092A\u0915\u0940 KYC \u092C\u0902\u0926 \u0939\u094B \u0917\u0908 \u0939\u0948! \u0905\u092D\u0940 AnyDesk \u0910\u092A \u0921\u093E\u0932\u0947\u0902\u0964"'
        },
        narration: {
          en: "Scene 1: A scammer calls pretending to be your bank and tells you to install a screen-sharing app like AnyDesk.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF\u0CAF\u0C82\u0CA4\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF AnyDesk \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD-\u0CB6\u0CC7\u0CB0\u0CBF\u0C82\u0C97\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0920\u0917 \u092C\u0948\u0902\u0915 \u0905\u0927\u093F\u0915\u093E\u0930\u0940 \u092C\u0928\u0915\u0930 \u0915\u0949\u0932 \u0915\u0930\u0924\u093E \u0939\u0948 \u0914\u0930 AnyDesk \u091C\u0948\u0938\u093E \u0938\u094D\u0915\u094D\u0930\u0940\u0928-\u0936\u0947\u092F\u0930\u093F\u0902\u0917 \u0910\u092A \u0921\u093E\u0932\u0928\u0947 \u0915\u094B \u0915\u0939\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "AnyDesk 482-910"
      },
      {
        id: "bank-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F441}\uFE0F",
        headline: {
          en: "2. Scammer Sees Everything",
          kn: "2. \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0C8E\u0CB2\u0CCD\u0CB2\u0CB5\u0CA8\u0CCD\u0CA8\u0CC2 \u0CA8\u0CCB\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6",
          hi: "2. \u0920\u0917 \u0938\u092C \u0915\u0941\u091B \u0926\u0947\u0916\u0924\u093E \u0939\u0948"
        },
        subtitle: {
          en: "They watch your NetBanking PIN & OTP live and steal cash.",
          kn: "\u0C85\u0CB5\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE PIN \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 OTP \u0CB2\u0CC8\u0CB5\u0CCD \u0CA8\u0CCB\u0CA1\u0CBF \u0CB9\u0CA3 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0935\u0939 \u0906\u092A\u0915\u093E PIN \u0914\u0930 OTP \u0932\u093E\u0907\u0935 \u0926\u0947\u0916\u0915\u0930 \u092A\u0948\u0938\u0947 \u091A\u0941\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: As soon as you open your bank app, the thief watches your secret password and drains your money.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CB3\u0CCD\u0CB3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CA8\u0CCB\u0CA1\u0CBF \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA6\u0CCB\u0C9A\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u091C\u0948\u0938\u0947 \u0939\u0940 \u0906\u092A \u092C\u0948\u0902\u0915 \u0910\u092A \u0916\u094B\u0932\u0924\u0947 \u0939\u0948\u0902, \u091A\u094B\u0930 \u0906\u092A\u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0926\u0947\u0916\u0915\u0930 \u092A\u0948\u0938\u0947 \u0928\u093F\u0915\u093E\u0932 \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "-\u20B925,000 \u{1F4B8}"
      },
      {
        id: "bank-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Spot The Red Flag",
          kn: "3. \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF",
          hi: "3. \u0916\u0924\u0930\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u092A\u0939\u091A\u093E\u0928\u0947\u0902"
        },
        subtitle: {
          en: "Real banks NEVER ask for screen-sharing or remote codes.",
          kn: "\u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD-\u0CB6\u0CC7\u0CB0\u0CBF\u0C82\u0C97\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u0915\u092D\u0940 \u0938\u094D\u0915\u094D\u0930\u0940\u0928-\u0936\u0947\u092F\u0930\u093F\u0902\u0917 \u0910\u092A \u092F\u093E \u0915\u094B\u0921 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u093E\u0964"
        },
        narration: {
          en: "Scene 3: Watch out! Any caller asking you to download remote control apps or share codes is always a fraudster.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0! \u0CB0\u0CBF\u0CAE\u0CCB\u0C9F\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CB9\u0CBE\u0C95\u0CB2\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CCB\u0CA1\u0CCD \u0CB9\u0CC7\u0CB3\u0CB2\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CB5\u0CB0\u0CC1 \u0C96\u0C82\u0CA1\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CAF\u0CC2 \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0938\u093E\u0935\u0927\u093E\u0928! \u091C\u094B \u092D\u0940 \u0915\u0949\u0932\u0930 \u0930\u093F\u092E\u094B\u091F \u0910\u092A \u0921\u093E\u0909\u0928\u0932\u094B\u0921 \u0915\u0930\u0928\u0947 \u092F\u093E \u0915\u094B\u0921 \u0926\u0947\u0928\u0947 \u0915\u094B \u0915\u0939\u0947, \u0935\u0939 \u092A\u0915\u094D\u0915\u093E \u0920\u0917 \u0939\u0948\u0964"
        },
        visualProp: "\u{1F6AB} AnyDesk / RustDesk"
      },
      {
        id: "bank-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Stay Safe & Cut The Call",
          kn: "4. \u0C95\u0CB0\u0CC6 \u0C95\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CB0\u0CBF",
          hi: "4. \u0915\u0949\u0932 \u0915\u093E\u091F\u0947\u0902 \u0914\u0930 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0939\u0947\u0902"
        },
        subtitle: {
          en: "Hang up fast, delete unknown apps, or dial 1930.",
          kn: "\u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CB0\u0CC6 \u0CA8\u0CBF\u0CB2\u0CCD\u0CB2\u0CBF\u0CB8\u0CBF, \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA4\u0CC6\u0C97\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF, 1930 \u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0924\u0941\u0930\u0902\u0924 \u0915\u0949\u0932 \u0915\u093E\u091F\u0947\u0902, \u0905\u0928\u091C\u093E\u0928 \u0910\u092A \u0939\u091F\u093E\u090F\u0902 \u0914\u0930 1930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Cut the call immediately, open only your official bank app yourself, and dial 1930 if scammed.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CB0\u0CC6 \u0C95\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF, \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAC\u0CB3\u0CB8\u0CBF, \u0CAE\u0CCB\u0CB8\u0CB5\u0CBE\u0CA6\u0CB0\u0CC6 1930 \u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0924\u0941\u0930\u0902\u0924 \u0915\u0949\u0932 \u0915\u093E\u091F \u0926\u0947\u0902, \u0915\u0947\u0935\u0932 \u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u0910\u092A \u0916\u094B\u0932\u0947\u0902 \u0914\u0930 \u092E\u0926\u0926 \u0915\u0947 \u0932\u093F\u090F 1930 \u0921\u093E\u092F\u0932 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 1930 Helpline"
      }
    ]
  },
  "guide-upi-scams": {
    guideId: "guide-upi-scams",
    title: {
      en: "UPI & QR Code Scams",
      kn: "UPI \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 QR \u0C95\u0CCB\u0CA1\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "UPI \u0914\u0930 QR \u0915\u094B\u0921 \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940"
    },
    shortSummary: {
      en: "Learn why entering your UPI PIN only sends money out\u2014never in.",
      kn: "UPI PIN \u0CB9\u0CBE\u0C95\u0CBF\u0CA6\u0CB0\u0CC6 \u0CB9\u0CA3 \u0C95\u0CA1\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6\u0CAF\u0CC7 \u0CB9\u0CCA\u0CB0\u0CA4\u0CC1 \u0CAC\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA4\u0CBF\u0CB3\u0CBF\u0CAF\u0CBF\u0CB0\u0CBF.",
      hi: "\u091C\u093E\u0928\u0947\u0902 \u0915\u093F UPI PIN \u0921\u093E\u0932\u0928\u0947 \u0938\u0947 \u092A\u0948\u0938\u0947 \u0939\u092E\u0947\u0936\u093E \u092C\u093E\u0939\u0930 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902, \u0906\u0924\u0947 \u0928\u0939\u0940\u0902\u0964"
    },
    accentColor: "#0891B2",
    secondaryColor: "#2563EB",
    heroIcon: "\u{1F4F2}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "upi-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4F7}",
        headline: {
          en: '1. The "Scan QR To Get Money" Lure',
          kn: '1. "\u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF" \u0CAC\u0CB2\u0CC6',
          hi: '1. "\u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0947\u0902" \u091D\u093E\u0902\u0938\u093E'
        },
        subtitle: {
          en: '"I am sending \u20B95,000! Just scan this QR code."',
          kn: '"\u20B95,000 \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CCD\u0CA6\u0CC7\u0CA8\u0CC6! \u0C88 QR \u0C95\u0CCB\u0CA1\u0CCD \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF."',
          hi: '"\u20B95,000 \u092D\u0947\u091C \u0930\u0939\u093E \u0939\u0942\u0901! \u092C\u0938 \u092F\u0939 QR \u0915\u094B\u0921 \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0947\u0902\u0964"'
        },
        narration: {
          en: "Scene 1: A buyer or stranger sends a QR code on WhatsApp saying scan it to receive money into your bank.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C92\u0CAC\u0CCD\u0CAC \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC1 \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF QR \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF, \u0CB9\u0CA3 \u0CAC\u0CB0\u0CB2\u0CC1 \u0C87\u0CA6\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0C8E\u0CA8\u0CCD\u0CA8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u090F\u0915 \u0905\u091C\u0928\u092C\u0940 \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092A\u0930 QR \u0915\u094B\u0921 \u092D\u0947\u091C\u0915\u0930 \u0915\u0939\u0924\u093E \u0939\u0948 \u0915\u093F \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0907\u0938\u0947 \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "QR \u20B95,000"
      },
      {
        id: "upi-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4B8}",
        headline: {
          en: "2. UPI PIN Sends Money OUT",
          kn: "2. UPI PIN \u0CB9\u0CBE\u0C95\u0CBF\u0CA6\u0CB0\u0CC6 \u0CB9\u0CA3 \u0C95\u0CA1\u0CBF\u0CA4!",
          hi: "2. UPI PIN \u0938\u0947 \u092A\u0948\u0938\u0947 \u0915\u091F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902!"
        },
        subtitle: {
          en: "Typing your PIN deducts \u20B95,000 straight from your balance.",
          kn: "\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE PIN \u0CB9\u0CBE\u0C95\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u20B95,000 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "PIN \u0921\u093E\u0932\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0938\u0947 \u20B95,000 \u0915\u091F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 2: Danger! The moment you scan that QR code and type your UPI PIN, money leaves your account to the thief.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C85\u0CAA\u0CBE\u0CAF! \u0CA8\u0CC0\u0CB5\u0CC1 QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF UPI PIN \u0CB9\u0CBE\u0C95\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0CB9\u0CA3 \u0C95\u0CB3\u0CCD\u0CB3\u0CB0\u0CBF\u0C97\u0CC6 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0916\u0924\u0930\u093E! QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0915\u0947 UPI PIN \u0921\u093E\u0932\u0924\u0947 \u0939\u0940 \u092A\u0948\u0938\u093E \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0938\u0947 \u091A\u094B\u0930 \u0915\u0947 \u092A\u093E\u0938 \u091A\u0932\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "PIN \u2192 -\u20B95,000"
      },
      {
        id: "upi-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Spot The Fake Collect Request",
          kn: "3. \u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF",
          hi: "3. \u0928\u0915\u0932\u0940 \u0930\u093F\u0915\u094D\u0935\u0947\u0938\u094D\u091F \u092A\u0939\u091A\u093E\u0928\u0947\u0902"
        },
        subtitle: {
          en: 'Beware of popups saying "Pay" disguised as "Cashback".',
          kn: '"\u0C95\u0CCD\u0CAF\u0CBE\u0CB6\u0CCD\u200C\u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CCD" \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 Pay \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF \u0CA8\u0C82\u0CAC\u0CAC\u0CC7\u0CA1\u0CBF.',
          hi: '"\u0915\u0948\u0936\u092C\u0948\u0915" \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0906\u0928\u0947 \u0935\u093E\u0932\u0940 Pay \u0930\u093F\u0915\u094D\u0935\u0947\u0938\u094D\u091F \u0938\u0947 \u092C\u091A\u0947\u0902\u0964'
        },
        narration: {
          en: "Scene 3: Look closely! Scammers also send fake Collect requests with words like Approved Refund to trick you into tapping Pay.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CB0\u0CC0\u0CAB\u0C82\u0CA1\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0C95\u0CB2\u0CBF Collect \u0CB5\u0CBF\u0CA8\u0C82\u0CA4\u0CBF \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF \u0CB9\u0CA3 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CC1\u0CB5\u0C82\u0CA4\u0CC6 \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902! \u0920\u0917 \u0930\u093F\u092B\u0902\u0921 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0928\u0915\u0932\u0940 \u0915\u0932\u0947\u0915\u094D\u091F \u0930\u093F\u0915\u094D\u0935\u0947\u0938\u094D\u091F \u092D\u0947\u091C\u0915\u0930 \u0906\u092A\u0938\u0947 Pay \u092C\u091F\u0928 \u0926\u092C\u0935\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F6AB} Collect Request"
      },
      {
        id: "upi-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Golden UPI Rule",
          kn: "4. \u0C9A\u0CBF\u0CA8\u0CCD\u0CA8\u0CA6 UPI \u0CA8\u0CBF\u0CAF\u0CAE",
          hi: "4. UPI \u0915\u093E \u0938\u0941\u0928\u0939\u0930\u093E \u0928\u093F\u092F\u092E"
        },
        subtitle: {
          en: "You NEVER need QR or PIN to RECEIVE money!",
          kn: "\u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 QR \u0C85\u0CA5\u0CB5\u0CBE PIN \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2!",
          hi: "\u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 QR \u092F\u093E PIN \u0928\u0939\u0940\u0902 \u0932\u0917\u0924\u093E!"
        },
        narration: {
          en: "Scene 4: Remember the golden rule: You only enter your UPI PIN to pay money\u2014receiving cash requires zero action!",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C9A\u0CBF\u0CA8\u0CCD\u0CA8\u0CA6 \u0CA8\u0CBF\u0CAF\u0CAE \u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CA1\u0CBF: \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 PIN \u0CAC\u0CC7\u0C95\u0CC1, \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 PIN \u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0938\u0941\u0928\u0939\u0930\u093E \u0928\u093F\u092F\u092E \u092F\u093E\u0926 \u0930\u0916\u0947\u0902: PIN \u0938\u093F\u0930\u094D\u092B \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0939\u094B\u0924\u093E \u0939\u0948, \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u0928\u0939\u0940\u0902\u0964"
        },
        visualProp: "\u2705 NO PIN = RECEIVE"
      }
    ]
  },
  "guide-otp-fraud": {
    guideId: "guide-otp-fraud",
    title: {
      en: "OTP Theft & SIM Swap",
      kn: "OTP \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 SIM \u0CB8\u0CCD\u0CB5\u0CBE\u0CAA\u0CCD",
      hi: "OTP \u091A\u094B\u0930\u0940 \u0914\u0930 SIM \u0938\u094D\u0935\u0948\u092A"
    },
    shortSummary: {
      en: "Why your 6-digit OTP is the master key to your digital vault.",
      kn: "\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE 6-\u0C85\u0C82\u0C95\u0CBF\u0CAF OTP \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA1\u0CBF\u0C9C\u0CBF\u0C9F\u0CB2\u0CCD \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0CAC\u0CC0\u0C97\u0CA6 \u0C95\u0CC0\u0CB2\u0CBF \u0C8F\u0C95\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0CCB\u0CA1\u0CBF.",
      hi: "\u0926\u0947\u0916\u0947\u0902 \u0915\u093F \u0906\u092A\u0915\u093E 6-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E OTP \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0915\u0940 \u092E\u093E\u0938\u094D\u091F\u0930 \u091A\u093E\u092C\u0940 \u0915\u094D\u092F\u094B\u0902 \u0939\u0948\u0964"
    },
    accentColor: "#EA580C",
    secondaryColor: "#D97706",
    heroIcon: "\u{1F510}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "otp-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F511}",
        headline: {
          en: '1. The "Accidental OTP" Call',
          kn: '1. "\u0CA4\u0CAA\u0CCD\u0CAA\u0CBE\u0C97\u0CBF \u0CAC\u0C82\u0CA6 OTP" \u0C95\u0CB0\u0CC6',
          hi: '1. "\u0917\u0932\u0924\u0940 \u0938\u0947 \u0906\u092F\u093E OTP" \u0915\u0949\u0932'
        },
        subtitle: {
          en: '"Sorry, I sent my parcel OTP to your phone\u2014please read it!"',
          kn: '"\u0CA4\u0CAA\u0CCD\u0CAA\u0CBE\u0C97\u0CBF \u0CA8\u0CA8\u0CCD\u0CA8 OTP \u0CA8\u0CBF\u0CAE\u0C97\u0CC6 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6\u2014\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF!"',
          hi: '"\u0917\u0932\u0924\u0940 \u0938\u0947 \u092E\u0947\u0930\u093E \u092A\u093E\u0930\u094D\u0938\u0932 OTP \u0906\u092A\u0915\u0947 \u092B\u094B\u0928 \u092A\u0930 \u0906 \u0917\u092F\u093E\u2014\u091C\u0932\u094D\u0926\u0940 \u092C\u0924\u093E\u090F\u0902!"'
        },
        narration: {
          en: "Scene 1: A caller sounds polite and claims they accidentally typed your mobile number and asks for the 6-digit SMS code.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC1 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF, \u0CA4\u0CAA\u0CCD\u0CAA\u0CBE\u0C97\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA8\u0C82\u0CAC\u0CB0\u0CBF\u0C97\u0CC6 OTP \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF 6-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u090F\u0915 \u0915\u0949\u0932\u0930 \u092C\u0939\u093E\u0928\u093E \u092C\u0928\u093E\u0924\u093E \u0939\u0948 \u0915\u093F \u0917\u0932\u0924\u0940 \u0938\u0947 \u0906\u092A\u0915\u093E \u0928\u0902\u092C\u0930 \u0921\u0932 \u0917\u092F\u093E \u0914\u0930 6-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E OTP \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "OTP: 849201"
      },
      {
        id: "otp-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F513}",
        headline: {
          en: "2. Handing Over Your Bank Key",
          kn: "2. \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CAC\u0CC0\u0C97\u0CA6 \u0C95\u0CC0\u0CB2\u0CBF \u0C95\u0CCA\u0C9F\u0CCD\u0C9F\u0C82\u0CA4\u0CC6",
          hi: "2. \u0924\u093F\u091C\u094B\u0930\u0940 \u0915\u0940 \u091A\u093E\u092C\u0940 \u0926\u0947\u0928\u093E"
        },
        subtitle: {
          en: "The thief unlocks your bank or email and locks you out.",
          kn: "\u0C95\u0CB3\u0CCD\u0CB3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CAE\u0CC7\u0CB2\u0CCD \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB5\u0CB6\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: "\u091A\u094B\u0930 \u0906\u092A\u0915\u093E \u092C\u0948\u0902\u0915 \u092F\u093E \u0908\u092E\u0947\u0932 \u0916\u094B\u0932\u0915\u0930 \u0906\u092A\u0915\u093E \u0915\u0902\u091F\u094D\u0930\u094B\u0932 \u091B\u0940\u0928 \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: The moment you read that code aloud, the scammer resets your password or approves a huge bank payment.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CC0\u0CB5\u0CC1 \u0C86 \u0C95\u0CCB\u0CA1\u0CCD \u0CB9\u0CC7\u0CB3\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CA6\u0CB2\u0CBF\u0CB8\u0CBF \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0915\u094B\u0921 \u092C\u0924\u093E\u0924\u0947 \u0939\u0940 \u0920\u0917 \u0906\u092A\u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092C\u0926\u0932 \u0926\u0947\u0924\u093E \u0939\u0948 \u092F\u093E \u092C\u0921\u093C\u093E \u092C\u0948\u0902\u0915 \u092A\u0947\u092E\u0947\u0902\u091F \u092A\u093E\u0938 \u0915\u0930 \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F513} Vault Opened"
      },
      {
        id: "otp-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F4F6}",
        headline: {
          en: '3. Watch For Sudden "No Signal"',
          kn: '3. \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD "No Signal" \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6',
          hi: '3. \u0905\u091A\u093E\u0928\u0915 "No Signal" \u092A\u0930 \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902'
        },
        subtitle: {
          en: "Sudden zero mobile network can mean a SIM Swap attack.",
          kn: "\u0C85\u0C9A\u0CBE\u0CA8\u0C95\u0CCD \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 SIM \u0CB8\u0CCD\u0CB5\u0CBE\u0CAA\u0CCD \u0CA6\u0CBE\u0CB3\u0CBF \u0C86\u0C97\u0CBF\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
          hi: "\u0905\u091A\u093E\u0928\u0915 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0917\u093E\u092F\u092C \u0939\u094B\u0928\u093E SIM \u0938\u094D\u0935\u0948\u092A \u0939\u092E\u0932\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 3: Also watch your signal bar! If your SIM suddenly loses network for hours, thieves may have cloned your SIM.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! \u0C95\u0CBE\u0CB0\u0CA3\u0CB5\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 \u0CB8\u0CBF\u0CAE\u0CCD \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CBF\u0CAE\u0CCD \u0CA4\u0CC6\u0C97\u0CC6\u0CA6\u0CBF\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0905\u092A\u0928\u0947 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092A\u0930 \u0928\u091C\u093C\u0930 \u0930\u0916\u0947\u0902! \u092C\u093F\u0928\u093E \u0915\u093E\u0930\u0923 \u0938\u093F\u0917\u094D\u0928\u0932 \u0917\u093E\u092F\u092C \u0939\u094B \u0924\u094B \u0915\u094B\u0908 \u0928\u0915\u0932\u0940 SIM \u0932\u0947 \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F4F5} No Service!"
      },
      {
        id: "otp-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Lock Every OTP 100%",
          kn: "4. OTP \u0C85\u0CA8\u0CCD\u0CA8\u0CC1 100% \u0CB0\u0CB9\u0CB8\u0CCD\u0CAF\u0CB5\u0CBE\u0C97\u0CBF\u0CA1\u0CBF",
          hi: "4. OTP \u0939\u092E\u0947\u0936\u093E 100% \u0917\u0941\u092A\u094D\u0924 \u0930\u0916\u0947\u0902"
        },
        subtitle: {
          en: "Never read OTPs on calls; check your telecom fast if signal drops.",
          kn: "\u0C95\u0CB0\u0CC6\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF OTP \u0CB9\u0CC7\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF; \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0915\u0949\u0932 \u092A\u0930 \u0915\u092D\u0940 OTP \u0928 \u092C\u0924\u093E\u090F\u0902; \u0938\u093F\u0917\u094D\u0928\u0932 \u091C\u093E\u0928\u0947 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 \u0915\u0902\u092A\u0928\u0940 \u0915\u094B \u0915\u0949\u0932 \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Never share an OTP with anyone\u2014not banks, delivery agents, or callers. Keep your secret key locked!",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD, \u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0CAF\u0CBE\u0CB0\u0CBF\u0C97\u0CC2 OTP \u0CB9\u0CC7\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF. \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB0\u0CB9\u0CB8\u0CCD\u0CAF \u0C95\u0CC0\u0CB2\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB8\u0CA6\u0CBE \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CA1\u0CBF!",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0915\u093F\u0938\u0940 \u0915\u094B \u092D\u0940 OTP \u0928 \u092C\u0924\u093E\u090F\u0902\u2014\u091A\u093E\u0939\u0947 \u092C\u0948\u0902\u0915 \u0939\u094B \u092F\u093E \u0921\u093F\u0932\u0940\u0935\u0930\u0940\u0964 \u0905\u092A\u0928\u0940 \u0917\u0941\u092A\u094D\u0924 \u091A\u093E\u092C\u0940 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0916\u0947\u0902!"
        },
        visualProp: "\u2705 OTP = SECRET"
      }
    ]
  },
  "guide-phishing-attacks": {
    guideId: "guide-phishing-attacks",
    title: {
      en: "Phishing & Fake Websites",
      kn: "\u0CAB\u0CBF\u0CB6\u0CBF\u0C82\u0C97\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD",
      hi: "\u092B\u093C\u093F\u0936\u093F\u0902\u0917 \u0914\u0930 \u0928\u0915\u0932\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F\u0947\u0902"
    },
    shortSummary: {
      en: "See how lookalike SMS links steal passwords\u2014and how to spot typos.",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF SMS \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 \u0CAC\u0C97\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA4\u0CAA\u0CCD\u0CAA\u0CC1 \u0CB8\u0CCD\u0CAA\u0CC6\u0CB2\u0CCD\u0CB2\u0CBF\u0C82\u0C97\u0CCD \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0CB9\u0CC7\u0C97\u0CC6.",
      hi: "\u0926\u0947\u0916\u0947\u0902 \u0915\u093F \u0928\u0915\u0932\u0940 SMS \u0932\u093F\u0902\u0915 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0915\u0948\u0938\u0947 \u091A\u0941\u0930\u093E\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0917\u0932\u0924 \u0938\u094D\u092A\u0947\u0932\u093F\u0902\u0917 \u0915\u0948\u0938\u0947 \u092A\u0915\u0921\u093C\u0947\u0902\u0964"
    },
    accentColor: "#7C3AED",
    secondaryColor: "#6366F1",
    heroIcon: "\u{1F3A3}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "phish-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u2709\uFE0F",
        headline: {
          en: "1. Urgent Threat SMS / Email",
          kn: "1. \u0CAD\u0CAF \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CC1\u0CB5 SMS / \u0C87\u0CAE\u0CC7\u0CB2\u0CCD",
          hi: "1. \u0921\u0930\u093E\u0928\u0947 \u0935\u093E\u0932\u093E SMS / \u0908\u092E\u0947\u0932"
        },
        subtitle: {
          en: '"Account Suspended Today! Click link to verify now."',
          kn: '"\u0C87\u0C82\u0CA6\u0CC7 \u0C96\u0CBE\u0CA4\u0CC6 \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6! \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C92\u0CA4\u0CCD\u0CA4\u0CBF."',
          hi: '"\u0906\u091C \u0916\u093E\u0924\u093E \u092C\u0902\u0926 \u0939\u094B\u0917\u093E! \u0924\u0941\u0930\u0902\u0924 \u0932\u093F\u0902\u0915 \u0916\u094B\u0932\u0915\u0930 \u091C\u093E\u0902\u091A\u0947\u0902\u0964"'
        },
        narration: {
          en: "Scene 1: A scary text message arrives claiming your bank or tax account will be suspended unless you click right away.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C92\u0CA4\u0CCD\u0CA4\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6 \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC6\u0CA6\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5 SMS \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0921\u0930\u093E\u0928\u0947 \u0935\u093E\u0932\u093E \u092E\u0948\u0938\u0947\u091C \u0906\u0924\u093E \u0939\u0948 \u0915\u093F \u0905\u092D\u0940 \u0932\u093F\u0902\u0915 \u0928 \u0916\u094B\u0932\u0928\u0947 \u092A\u0930 \u0906\u092A\u0915\u093E \u0916\u093E\u0924\u093E \u092C\u0902\u0926 \u0915\u0930 \u0926\u093F\u092F\u093E \u091C\u093E\u090F\u0917\u093E\u0964"
        },
        visualProp: "sbi-verify-99.top"
      },
      {
        id: "phish-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F578}\uFE0F",
        headline: {
          en: "2. Clone Website Trap",
          kn: "2. \u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CAC\u0CB2\u0CC6",
          hi: "2. \u0928\u0915\u0932\u0940 \u0915\u094D\u0932\u094B\u0928 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u091C\u093E\u0932"
        },
        subtitle: {
          en: "The fake page copies real logos and steals your login.",
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CC1\u0C9F \u0C85\u0CB8\u0CB2\u0CBF \u0CB2\u0CCB\u0C97\u0CCB \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0928\u0915\u0932\u0940 \u092A\u0947\u091C \u0905\u0938\u0932\u0940 \u0932\u094B\u0917\u094B \u0926\u093F\u0916\u093E\u0915\u0930 \u0906\u092A\u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u091A\u0941\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: Clicking opens a lookalike clone website. Any username or password you type goes straight to the hacker.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C92\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CB0\u0CC6 \u0C85\u0CB8\u0CB2\u0CBF \u0CA4\u0CB0\u0CB9 \u0C95\u0CBE\u0CA3\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CC8\u0C9F\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CA6\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD \u0C95\u0CC8 \u0CB8\u0CC7\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0932\u093F\u0902\u0915 \u0916\u094B\u0932\u0924\u0947 \u0939\u0940 \u0928\u0915\u0932\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0916\u0941\u0932\u0924\u0940 \u0939\u0948 \u0914\u0930 \u0906\u092A\u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0938\u0940\u0927\u0947 \u0939\u0948\u0915\u0930 \u0915\u0947 \u092A\u093E\u0938 \u091A\u0932\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F511} \u2192 \u{1F9B9}"
      },
      {
        id: "phish-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Check Spelling In Address Bar",
          kn: "3. \u0CB5\u0CC6\u0CAC\u0CCD \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8\u0CA6 \u0CB8\u0CCD\u0CAA\u0CC6\u0CB2\u0CCD\u0CB2\u0CBF\u0C82\u0C97\u0CCD \u0CA8\u0CCB\u0CA1\u0CBF",
          hi: "3. \u090F\u0921\u094D\u0930\u0947\u0938 \u092C\u093E\u0930 \u092E\u0947\u0902 \u0938\u094D\u092A\u0947\u0932\u093F\u0902\u0917 \u091C\u093E\u0902\u091A\u0947\u0902"
        },
        subtitle: {
          en: "Spot sneaky tricks like paypa1, micros0ft, or weird .top links.",
          kn: "paypa1, micros0ft \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 .top \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF.",
          hi: "paypa1, micros0ft \u092F\u093E \u0905\u091C\u0940\u092C .top \u0932\u093F\u0902\u0915 \u091C\u0948\u0938\u0940 \u0917\u0921\u093C\u092C\u0921\u093C\u0940 \u092A\u0915\u0921\u093C\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 3: Always check the browser address bar! Fakes swap letters like O to zero or add extra words before dot-com.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CAC\u0CCD\u0CB0\u0CCC\u0CB8\u0CB0\u0CCD \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0C85\u0C95\u0CCD\u0CB7\u0CB0 \u0CAC\u0CA6\u0CB2\u0CBE\u0CB5\u0CA3\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CC7\u0CB0\u0CC6 \u0CA1\u0CCA\u0CAE\u0CC7\u0CA8\u0CCD \u0C87\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0939\u092E\u0947\u0936\u093E \u0935\u0947\u092C \u090F\u0921\u094D\u0930\u0947\u0938 \u0926\u0947\u0916\u0947\u0902! \u0928\u0915\u0932\u0940 \u0932\u093F\u0902\u0915 \u092E\u0947\u0902 \u0905\u0915\u094D\u0937\u0930 \u092C\u0926\u0932\u0947 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902 \u092F\u093E \u0905\u091C\u0940\u092C \u0928\u093E\u092E \u091C\u0941\u0921\u093C\u0947 \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "paypa1 \u274C vs paypal \u2705"
      },
      {
        id: "phish-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Open Official Apps Directly",
          kn: "4. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA8\u0CC0\u0CB5\u0CC7 \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF",
          hi: "4. \u0916\u0941\u0926 \u0905\u0938\u0932\u0940 \u0910\u092A \u0916\u094B\u0932\u0947\u0902"
        },
        subtitle: {
          en: "Ignore SMS links\u2014use saved bookmarks or real apps.",
          kn: "SMS \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAC\u0CBF\u0CA1\u0CBF\u2014\u0CB8\u0CC7\u0CB5\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0CAC\u0CC1\u0C95\u0CCD\u200C\u0CAE\u0CBE\u0CB0\u0CCD\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF.",
          hi: "SMS \u0932\u093F\u0902\u0915 \u091B\u094B\u0921\u093C\u0947\u0902\u2014\u0916\u0941\u0926 \u0905\u0938\u0932\u0940 \u0910\u092A \u092F\u093E \u0938\u0947\u0935 \u092C\u0941\u0915\u092E\u093E\u0930\u094D\u0915 \u0916\u094B\u0932\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Never click login links inside SMS or email. Open your trusted app or bookmark yourself!",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: SMS \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C92\u0CA4\u0CCD\u0CA4\u0CAC\u0CC7\u0CA1\u0CBF. \u0CAF\u0CBE\u0CB5\u0CBE\u0C97\u0CB2\u0CC2 \u0CA8\u0CC0\u0CB5\u0CC7 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CC1\u0C95\u0CCD\u200C\u0CAE\u0CBE\u0CB0\u0CCD\u0C95\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF!",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: SMS \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902\u0964 \u0939\u092E\u0947\u0936\u093E \u0916\u0941\u0926 \u0905\u092A\u0928\u093E \u0905\u0938\u0932\u0940 \u0910\u092A \u092F\u093E \u092C\u0941\u0915\u092E\u093E\u0930\u094D\u0915 \u0916\u094B\u0932\u0947\u0902!"
        },
        visualProp: "\u2705 Official App"
      }
    ]
  },
  "guide-fake-jobs": {
    guideId: "guide-fake-jobs",
    title: {
      en: "Fake Job & Task Scams",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C89\u0CA6\u0CCD\u0CAF\u0CCB\u0C97 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0928\u0915\u0932\u0940 \u0928\u094C\u0915\u0930\u0940 \u0914\u0930 \u091F\u093E\u0938\u094D\u0915 \u0938\u094D\u0915\u0948\u092E"
    },
    shortSummary: {
      en: 'How "like videos for \u20B95,000/day" Telegram groups trap victims.',
      kn: '"\u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0CB2\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CA6\u0CBF\u0CA8\u0C95\u0CCD\u0C95\u0CC6 \u20B95,000 \u0C97\u0CB3\u0CBF\u0CB8\u0CBF" \u0C97\u0CC1\u0C82\u0CAA\u0CC1\u0C97\u0CB3\u0CC1 \u0CB9\u0CC7\u0C97\u0CC6 \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.',
      hi: '"\u0935\u0940\u0921\u093F\u092F\u094B \u0932\u093E\u0907\u0915 \u0915\u0930 \u20B95,000/\u0926\u093F\u0928 \u0915\u092E\u093E\u090F\u0902" \u0935\u093E\u0932\u0947 \u0917\u094D\u0930\u0941\u092A \u0915\u0948\u0938\u0947 \u092B\u0902\u0938\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
    },
    accentColor: "#2563EB",
    secondaryColor: "#0EA5E9",
    heroIcon: "\u{1F4BC}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "job-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4AC}",
        headline: {
          en: "1. Easy Money Bait On WhatsApp",
          kn: "1. \u0CB8\u0CC1\u0CB2\u0CAD \u0CB9\u0CA3\u0CA6 \u0C86\u0CAE\u0CBF\u0CB7",
          hi: "1. \u0906\u0938\u093E\u0928 \u0915\u092E\u093E\u0908 \u0915\u093E \u0932\u093E\u0932\u091A"
        },
        subtitle: {
          en: '"Like 3 videos and earn \u20B95,000 daily from home!"',
          kn: '"\u0CAE\u0CA8\u0CC6\u0CAF\u0CBF\u0C82\u0CA6\u0CB2\u0CC7 3 \u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0CB2\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CA6\u0CBF\u0CA8\u0C95\u0CCD\u0C95\u0CC6 \u20B95,000 \u0C97\u0CB3\u0CBF\u0CB8\u0CBF!"',
          hi: '"\u0918\u0930 \u092C\u0948\u0920\u0947 3 \u0935\u0940\u0921\u093F\u092F\u094B \u0932\u093E\u0907\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0930\u094B\u091C\u093C \u20B95,000 \u0915\u092E\u093E\u090F\u0902!"'
        },
        narration: {
          en: "Scene 1: Strangers text you on WhatsApp or Telegram promising big daily cash for easy clicks, and even pay \u20B9200 first to earn trust.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB5\u0CBF\u0CA1\u0CBF\u0CAF\u0CCB \u0CB2\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA6\u0CBF\u0CA8\u0C95\u0CCD\u0C95\u0CC6 \u20B95,000 \u0CB8\u0CBF\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CAE\u0CC6\u0CB8\u0CC7\u0C9C\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF, \u0CA8\u0C82\u0CAC\u0CBF\u0C95\u0CC6 \u0CAC\u0CB0\u0CB2\u0CC1 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u20B9200 \u0C95\u0CCA\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092F\u093E \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u092A\u0930 \u0906\u0938\u093E\u0928 \u0915\u093E\u092E \u0938\u0947 \u092E\u094B\u091F\u0940 \u0915\u092E\u093E\u0908 \u0915\u093E \u091D\u093E\u0902\u0938\u093E \u0926\u0947\u0915\u0930 \u092A\u0939\u0932\u0947 \u091B\u094B\u091F\u0947 \u20B9200 \u0926\u0947\u0915\u0930 \u092D\u0930\u094B\u0938\u093E \u091C\u0940\u0924\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "+\u20B9200 Bait \u2192 Trap"
      },
      {
        id: "job-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4C9}",
        headline: {
          en: '2. Prepaid "VIP Task" Trap',
          kn: '2. \u0CAE\u0CC1\u0C82\u0C97\u0CA1 "VIP \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD" \u0CAC\u0CB2\u0CC6',
          hi: '2. \u092A\u094D\u0930\u0940\u092A\u0947\u0921 "VIP \u091F\u093E\u0938\u094D\u0915" \u091C\u093E\u0932'
        },
        subtitle: {
          en: "They demand \u20B910,000 deposits to unlock fake profits\u2014then vanish!",
          kn: "\u0CB2\u0CBE\u0CAD \u0CA4\u0CC6\u0C97\u0CC6\u0CAF\u0CB2\u0CC1 \u20B910,000 \u0C95\u0C9F\u0CCD\u0C9F\u0CBF \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF \u0CB9\u0CA3 \u0CA6\u0CCB\u0C9A\u0CBF \u0CAA\u0CB0\u0CBE\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6!",
          hi: "\u0928\u0915\u0932\u0940 \u092E\u0941\u0928\u093E\u092B\u093C\u093E \u0928\u093F\u0915\u093E\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u20B910,000 \u091C\u092E\u093E \u0915\u0930\u0935\u093E\u0915\u0930 \u0917\u093E\u092F\u092C \u0939\u094B \u091C\u093E\u0924\u0947 \u0939\u0948\u0902!"
        },
        narration: {
          en: "Scene 2: Soon they push you into VIP Prepaid Tasks requiring \u20B910,000 or more, freeze your withdrawal, and block you.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0C82\u0CA4\u0CB0 VIP \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE\u0CBF\u0C82\u0CA6 \u20B910,000 \u0C95\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0C82\u0CA1\u0CC1, \u0CB9\u0CA3 \u0CB5\u0CBE\u0CAA\u0CB8\u0CCD \u0C95\u0CCA\u0CA1\u0CA6\u0CC6 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u092B\u093F\u0930 VIP \u091F\u093E\u0938\u094D\u0915 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0906\u092A\u0938\u0947 \u20B910,000 \u091C\u092E\u093E \u0915\u0930\u0935\u093E\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u092A\u0948\u0938\u0947 \u0939\u0921\u093C\u092A\u0915\u0930 \u092C\u094D\u0932\u0949\u0915 \u0915\u0930 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "-\u20B910,000 VIP Trap"
      },
      {
        id: "job-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Never Pay To Get Paid",
          kn: "3. \u0C95\u0CC6\u0CB2\u0CB8\u0C95\u0CCD\u0C95\u0CC6 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CAC\u0CC7\u0CA1\u0CBF",
          hi: "3. \u0915\u093E\u092E \u0915\u0947 \u0932\u093F\u090F \u092A\u0948\u0938\u0947 \u0928 \u0926\u0947\u0902"
        },
        subtitle: {
          en: 'Any "job" asking you for deposits or Telegram fees is fake.',
          kn: "\u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C9F\u0CC6\u0CB2\u0CBF\u0C97\u0CCD\u0CB0\u0CBE\u0C82 \u0C95\u0CC6\u0CB2\u0CB8 \u0CA8\u0C95\u0CB2\u0CBF.",
          hi: "\u092A\u0948\u0938\u0947 \u091C\u092E\u093E \u0915\u0930\u0928\u0947 \u0915\u094B \u0915\u0939\u0928\u0947 \u0935\u093E\u0932\u0940 \u0939\u0930 \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0928\u094C\u0915\u0930\u0940 \u0928\u0915\u0932\u0940 \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 3: Big warning sign! No real employer ever asks you to transfer your own money to unlock a salary or task bonus.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CA6\u0CCA\u0CA1\u0CCD\u0CA1 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6! \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0C97\u0CB3\u0CC1 \u0CB8\u0C82\u0CAC\u0CB3 \u0C95\u0CCA\u0CA1\u0CB2\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE\u0CBF\u0C82\u0CA6 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u092C\u0921\u093C\u093E \u0938\u0902\u0915\u0947\u0924! \u0915\u094B\u0908 \u092D\u0940 \u0905\u0938\u0932\u0940 \u0915\u0902\u092A\u0928\u0940 \u0928\u094C\u0915\u0930\u0940 \u092F\u093E \u092C\u094B\u0928\u0938 \u0926\u0947\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0906\u092A\u0938\u0947 \u092A\u0948\u0938\u0947 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u0940\u0964"
        },
        visualProp: "\u{1F6AB} Deposit Required"
      },
      {
        id: "job-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Block & Use Official Portals",
          kn: "4. \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0CC8\u0C9F\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF",
          hi: "4. \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u0938\u0932\u0940 \u092A\u094B\u0930\u094D\u091F\u0932 \u091A\u0941\u0928\u0947\u0902"
        },
        subtitle: {
          en: "Exit Telegram task groups & apply only on verified company sites.",
          kn: "\u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0C97\u0CC1\u0C82\u0CAA\u0CC1 \u0CAC\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB9\u0CCA\u0CB0\u0CAC\u0CA8\u0CCD\u0CA8\u0CBF, \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C85\u0CB0\u0CCD\u0C9C\u0CBF \u0CB9\u0CBE\u0C95\u0CBF.",
          hi: "\u091F\u093E\u0938\u094D\u0915 \u0917\u094D\u0930\u0941\u092A \u091B\u094B\u0921\u093C\u0947\u0902 \u0914\u0930 \u0915\u0947\u0935\u0932 \u0905\u0938\u0932\u0940 \u0915\u0902\u092A\u0928\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u092A\u0930 \u0906\u0935\u0947\u0926\u0928 \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Block fake Telegram recruiters immediately and apply only through official company career pages.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CC6\u0CB2\u0CBF\u0C97\u0CCD\u0CB0\u0CBE\u0C82 \u0C97\u0CC1\u0C82\u0CAA\u0CC1\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF, \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C95\u0CC6\u0CB2\u0CB8 \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0928\u0915\u0932\u0940 \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0917\u094D\u0930\u0941\u092A \u0924\u0941\u0930\u0902\u0924 \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0915\u0947\u0935\u0932 \u0905\u0938\u0932\u0940 \u0915\u0902\u092A\u0928\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0938\u0947 \u0928\u094C\u0915\u0930\u0940 \u0916\u094B\u091C\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Zero Fee Career"
      }
    ]
  },
  "guide-social-media": {
    guideId: "guide-social-media",
    title: {
      en: "Cloned Friend Social Scams",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CB8\u0CCB\u0CB6\u0CBF\u0CAF\u0CB2\u0CCD \u0CAE\u0CC0\u0CA1\u0CBF\u0CAF\u0CBE \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0926\u094B\u0938\u094D\u0924 \u0915\u0947 \u0928\u0915\u0932\u0940 \u0938\u094B\u0936\u0932 \u092E\u0940\u0921\u093F\u092F\u093E \u0905\u0915\u093E\u0909\u0902\u091F"
    },
    shortSummary: {
      en: "How scammers clone photos to beg for urgent UPI cash.",
      kn: "\u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CAB\u0CCB\u0C9F\u0CCB \u0CAC\u0CB3\u0CB8\u0CBF \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0CA4\u0CA1\u0CC6\u0CAF\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0CB9\u0CC7\u0C97\u0CC6.",
      hi: "\u0926\u094B\u0938\u094D\u0924 \u0915\u0940 \u092B\u094B\u091F\u094B \u0932\u0917\u093E\u0915\u0930 \u0924\u0941\u0930\u0902\u0924 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0947 \u0920\u0917\u094B\u0902 \u0938\u0947 \u0915\u0948\u0938\u0947 \u092C\u091A\u0947\u0902\u0964"
    },
    accentColor: "#DB2777",
    secondaryColor: "#9333EA",
    heroIcon: "\u{1F3AD}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "soc-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F465}",
        headline: {
          en: "1. Cloned Profile Message",
          kn: "1. \u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CCD\u0CB0\u0CCA\u0CAB\u0CC8\u0CB2\u0CCD \u0CB8\u0C82\u0CA6\u0CC7\u0CB6",
          hi: "1. \u0915\u094D\u0932\u094B\u0928 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u0938\u0947 \u092E\u0948\u0938\u0947\u091C"
        },
        subtitle: {
          en: '"Friend" from a new account: "Hospital emergency\u2014send \u20B95,000!"',
          kn: '\u0CB9\u0CCA\u0CB8 \u0C90\u0CA1\u0CBF\u0CAF\u0CBF\u0C82\u0CA6 "\u0C86\u0CB8\u0CCD\u0CAA\u0CA4\u0CCD\u0CB0\u0CC6 \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1\u2014\u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u20B95,000 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF!"',
          hi: '\u0928\u0908 ID \u0938\u0947 "\u0905\u0938\u094D\u092A\u0924\u093E\u0932 \u092E\u0947\u0902 \u0939\u0942\u0901\u2014\u0924\u0941\u0930\u0902\u0924 \u20B95,000 \u092D\u0947\u091C \u0926\u094B!"'
        },
        narration: {
          en: "Scene 1: A thief copies your friend\u2019s profile picture onto a fake account and messages you asking for urgent hospital cash.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CAB\u0CCB\u0C9F\u0CCB \u0CB9\u0CBE\u0C95\u0CBF \u0CB9\u0CCA\u0CB8 \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0C86\u0CB8\u0CCD\u0CAA\u0CA4\u0CCD\u0CB0\u0CC6 \u0C96\u0CB0\u0CCD\u0C9A\u0CBF\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0920\u0917 \u0906\u092A\u0915\u0947 \u0926\u094B\u0938\u094D\u0924 \u0915\u0940 \u092B\u094B\u091F\u094B \u0938\u0947 \u0928\u0915\u0932\u0940 \u0905\u0915\u093E\u0909\u0902\u091F \u092C\u0928\u093E\u0915\u0930 \u0905\u0938\u094D\u092A\u0924\u093E\u0932 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "New ID: Need \u20B95,000"
      },
      {
        id: "soc-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F494}",
        headline: {
          en: "2. Paying Without Checking",
          kn: "2. \u0CB5\u0CBF\u0C9A\u0CBE\u0CB0\u0CBF\u0CB8\u0CA6\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5 \u0C85\u0CAA\u0CBE\u0CAF",
          hi: "2. \u092C\u093F\u0928\u093E \u091C\u093E\u0902\u091A\u0947 \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0915\u093E \u0916\u0924\u0930\u093E"
        },
        subtitle: {
          en: 'Paying blindly or sharing "vote links" steals money & your ID.',
          kn: "\u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CA6\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0C95\u0CB3\u0CCD\u0CB3\u0CB0\u0CBF\u0C97\u0CC6 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6, \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CC2 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u092C\u093F\u0928\u093E \u0915\u0949\u0932 \u0915\u093F\u090F \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u092F\u093E \u0935\u094B\u091F \u0932\u093F\u0902\u0915 \u0926\u0947\u0928\u0947 \u0938\u0947 \u0928\u0941\u0915\u0938\u093E\u0928 \u0914\u0930 \u0939\u0948\u0915\u093F\u0902\u0917 \u0939\u094B\u0924\u0940 \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 2: If you pay without calling, the money goes to an impostor. Never forward "contest voting" codes either!',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C95\u0CC7\u0CB3\u0CA6\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CBF\u0C97\u0CC6 \u0CB8\u0CBF\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6. \u0CB5\u0CCB\u0C9F\u0CBF\u0C82\u0C97\u0CCD \u0C95\u0CCB\u0CA1\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC2 \u0C95\u0CB3\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF!",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u092C\u093F\u0928\u093E \u0915\u0949\u0932 \u0915\u093F\u090F \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u092A\u0930 \u0920\u0917\u0940 \u0939\u094B\u0924\u0940 \u0939\u0948, \u0914\u0930 \u0935\u094B\u091F\u093F\u0902\u0917 \u0915\u094B\u0921 \u092D\u0947\u091C\u0928\u0947 \u0938\u0947 \u0906\u092A\u0915\u093E \u0905\u0915\u093E\u0909\u0902\u091F \u0939\u0948\u0915 \u0939\u094B\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F4B8} Sent To Thief"
      },
      {
        id: "soc-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Notice Excuses Not To Call",
          kn: '3. "\u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1" \u0C8E\u0C82\u0CAC \u0CA8\u0CC6\u0CAA \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF',
          hi: '3. "\u0915\u0949\u0932 \u092E\u0924 \u0915\u0930\u0928\u093E" \u091C\u0948\u0938\u093E \u092C\u0939\u093E\u0928\u093E \u092A\u0939\u091A\u093E\u0928\u0947\u0902'
        },
        subtitle: {
          en: 'Scammers make excuses like "My mic is broken, just UPI me."',
          kn: '"\u0CAB\u0CCB\u0CA8\u0CCD \u0CAE\u0CC8\u0C95\u0CCD \u0C95\u0CC6\u0C9F\u0CCD\u0C9F\u0CBF\u0CA6\u0CC6, \u0CAC\u0CB0\u0CC0 UPI \u0CAE\u0CBE\u0CA1\u0CC1" \u0C8E\u0C82\u0CA6\u0CC1 \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '"\u092E\u0947\u0930\u093E \u092E\u093E\u0907\u0915 \u0916\u0930\u093E\u092C \u0939\u0948, \u092C\u0938 UPI \u0915\u0930 \u0926\u094B" \u091C\u0948\u0938\u0947 \u092C\u0939\u093E\u0928\u0947 \u0920\u0917 \u092C\u0928\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        narration: {
          en: "Scene 3: Red flag! Impostors refuse voice calls because you would instantly recognize a stranger\u2019s voice.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0! \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CC1 \u0CB8\u0CBF\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CCD\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C97\u0CB3\u0CC1 \u0C95\u0CB0\u0CC6 \u0CB8\u0CCD\u0CB5\u0CC0\u0C95\u0CB0\u0CBF\u0CB8\u0CB2\u0CC1 \u0CA8\u0CBF\u0CB0\u0CBE\u0C95\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0938\u093E\u0935\u0927\u093E\u0928! \u0906\u0935\u093E\u091C\u093C \u092A\u0915\u0921\u093C\u0947 \u091C\u093E\u0928\u0947 \u0915\u0947 \u0921\u0930 \u0938\u0947 \u092C\u0939\u0930\u0942\u092A\u093F\u090F \u0915\u092D\u0940 \u0915\u0949\u0932 \u092A\u0930 \u092C\u093E\u0924 \u0928\u0939\u0940\u0902 \u0915\u0930\u0928\u093E \u091A\u093E\u0939\u0924\u0947\u0964"
        },
        visualProp: `\u{1F6AB} "Don't Call Me"`
      },
      {
        id: "soc-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Call Real Phone & Lock Privacy",
          kn: "4. \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CA8\u0C82\u0CAC\u0CB0\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u0905\u0938\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Call your friend\u2019s saved number & keep profile photos private.",
          kn: "\u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CB9\u0CB3\u0CC6\u0CAF \u0CA8\u0C82\u0CAC\u0CB0\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF; \u0CAA\u0CCD\u0CB0\u0CCA\u0CAB\u0CC8\u0CB2\u0CCD \u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0926\u094B\u0938\u094D\u0924 \u0915\u0947 \u0938\u0947\u0935 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u0930\u0916\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Always call your friend on their real saved phone number first, and set your social accounts to Private.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CC1\u0CA8\u0CCD\u0CA8 \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0 \u0CB8\u0CC7\u0CB5\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0CA8\u0C82\u0CAC\u0CB0\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF, \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CCD\u0CB0\u0CCA\u0CAB\u0CC8\u0CB2\u0CCD \u0CAA\u0CCD\u0CB0\u0CC8\u0CB5\u0CC7\u0C9F\u0CCD \u0C87\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0939\u092E\u0947\u0936\u093E \u0926\u094B\u0938\u094D\u0924 \u0915\u0947 \u092A\u0941\u0930\u093E\u0928\u0947 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092A\u094D\u0930\u094B\u092B\u093C\u093E\u0907\u0932 \u092A\u094D\u0930\u093E\u0907\u0935\u0947\u091F \u0930\u0916\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Voice Verified"
      }
    ]
  },
  "guide-fake-helplines": {
    guideId: "guide-fake-helplines",
    title: {
      en: "Fake Customer Care Numbers",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C95\u0CB8\u0CCD\u0C9F\u0CAE\u0CB0\u0CCD \u0C95\u0CC7\u0CB0\u0CCD \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CB3\u0CC1",
      hi: "\u0928\u0915\u0932\u0940 \u0915\u0938\u094D\u091F\u092E\u0930 \u0915\u0947\u092F\u0930 \u0928\u0902\u092C\u0930"
    },
    shortSummary: {
      en: "Avoid poisoned search-ad helpline numbers that drain accounts.",
      kn: "\u0C97\u0CC2\u0C97\u0CB2\u0CCD \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBE\u0C9F\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CBF\u0C97\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF.",
      hi: "\u0938\u0930\u094D\u091A \u0930\u093F\u091C\u0932\u094D\u091F \u092E\u0947\u0902 \u092E\u093F\u0932\u0928\u0947 \u0935\u093E\u0932\u0947 \u0928\u0915\u0932\u0940 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 \u0928\u0902\u092C\u0930\u094B\u0902 \u0938\u0947 \u0915\u0948\u0938\u0947 \u092C\u091A\u0947\u0902\u0964"
    },
    accentColor: "#059669",
    secondaryColor: "#0D9488",
    heroIcon: "\u260E\uFE0F",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "help-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F50E}",
        headline: {
          en: "1. Search Ad Fake Helpline",
          kn: "1. \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBE\u0C9F\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF",
          hi: "1. \u0938\u0930\u094D\u091A \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u092E\u0947\u0902 \u0928\u0915\u0932\u0940 \u0928\u0902\u092C\u0930"
        },
        subtitle: {
          en: "You search for courier or bank help and dial a top ad number.",
          kn: "\u0C95\u0CCA\u0CB0\u0CBF\u0CAF\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB8\u0CB9\u0CBE\u0CAF\u0C95\u0CCD\u0C95\u0CC6 \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBF \u0CAE\u0CC7\u0CB2\u0CBF\u0CA8 \u0CA8\u0C82\u0CAC\u0CB0\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CC0\u0CB0\u0CBF.",
          hi: "\u0915\u0942\u0930\u093F\u092F\u0930 \u092F\u093E \u092C\u0948\u0902\u0915 \u092E\u0926\u0926 \u0916\u094B\u091C\u0915\u0930 \u0906\u092A \u090A\u092A\u0930 \u0926\u093F\u0916\u0928\u0947 \u0935\u093E\u0932\u0947 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 1: Looking for a quick refund, a user searches online and calls a fake phone number placed by scammers in search ads.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB0\u0CC0\u0CAB\u0C82\u0CA1\u0CCD \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0C86\u0CA8\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBF\u0CA6\u0CBE\u0C97 \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CB9\u0CBE\u0C95\u0CBF\u0CA6 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0930\u093F\u092B\u0902\u0921 \u0915\u0947 \u0932\u093F\u090F \u0911\u0928\u0932\u093E\u0907\u0928 \u0928\u0902\u092C\u0930 \u0916\u094B\u091C\u0928\u0947 \u092A\u0930 \u0920\u0917\u094B\u0902 \u0926\u094D\u0935\u093E\u0930\u093E \u0921\u093E\u0932\u0947 \u0917\u090F \u0928\u0915\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0932\u0917 \u091C\u093E\u0924\u0940 \u0939\u0948\u0964"
        },
        visualProp: "Ad: +91 98XXX 11220"
      },
      {
        id: "help-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4B3}",
        headline: {
          en: '2. "Pay \u20B95 Fee" Refund Link',
          kn: '2. "\u20B95 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95" \u0CB0\u0CC0\u0CAB\u0C82\u0CA1\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAC\u0CB2\u0CC6',
          hi: '2. "\u20B95 \u092B\u0940\u0938" \u0930\u093F\u092B\u0902\u0921 \u0932\u093F\u0902\u0915 \u091C\u093E\u0932'
        },
        subtitle: {
          en: "Fake agent sends a \u20B95 form link that steals your card PIN.",
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C8F\u0C9C\u0CC6\u0C82\u0C9F\u0CCD \u20B95 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CC1\u0CB5 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CB5\u0CBF\u0CB5\u0CB0 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: "\u0928\u0915\u0932\u0940 \u090F\u091C\u0947\u0902\u091F \u20B95 \u092D\u0930\u0928\u0947 \u0915\u093E \u0932\u093F\u0902\u0915 \u092D\u0947\u091C\u0915\u0930 \u0915\u093E\u0930\u094D\u0921 \u0915\u0940 \u091C\u093E\u0928\u0915\u093E\u0930\u0940 \u091A\u0941\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: The fake support agent asks you to pay \u20B95 on a link to release your refund\u2014stealing your card and bank PIN!",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CB0\u0CC0\u0CAB\u0C82\u0CA1\u0CCD \u0CAC\u0CB0\u0CB2\u0CC1 \u20B95 \u0C95\u0C9F\u0CCD\u0C9F\u0CBF \u0C8E\u0C82\u0CA6\u0CC1 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF, \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA6\u0CCB\u0C9A\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6!",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0928\u0915\u0932\u0940 \u090F\u091C\u0947\u0902\u091F \u0930\u093F\u092B\u0902\u0921 \u0915\u0947 \u0932\u093F\u090F \u20B95 \u092D\u0930\u0928\u0947 \u0915\u093E \u0932\u093F\u0902\u0915 \u092D\u0947\u091C\u0924\u093E \u0939\u0948 \u0914\u0930 \u0906\u092A\u0915\u0947 \u0915\u093E\u0930\u094D\u0921 \u0938\u0947 \u092A\u0948\u0938\u0947 \u091A\u0941\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948!"
        },
        visualProp: "\u20B95 Form \u2192 -\u20B915,000"
      },
      {
        id: "help-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Spot Personal Mobile Numbers",
          kn: "3. \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF",
          hi: "3. \u092A\u0930\u094D\u0938\u0928\u0932 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u092A\u0939\u091A\u093E\u0928\u0947\u0902"
        },
        subtitle: {
          en: "Official helpdesks use 1800 toll-free\u2014not random 10-digit mobiles.",
          kn: "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0CC7\u0CB5\u0CC6\u0C97\u0CB3\u0CC1 1800 \u0C9F\u0CCB\u0CB2\u0CCD-\u0CAB\u0CCD\u0CB0\u0CC0 \u0CAC\u0CB3\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6, 10-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0C85\u0CB2\u0CCD\u0CB2.",
          hi: "\u0905\u0938\u0932\u0940 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 1800 \u091F\u094B\u0932-\u092B\u094D\u0930\u0940 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902, \u0905\u0928\u091C\u093E\u0928 10-\u0905\u0902\u0915\u094B\u0902 \u0915\u0947 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0939\u0940\u0902\u0964"
        },
        narration: {
          en: "Scene 3: Watch for two big red flags: 10-digit personal mobile numbers and any agent charging fees to issue a refund.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C8E\u0CB0\u0CA1\u0CC1 \u0C9A\u0CBF\u0CB9\u0CCD\u0CA8\u0CC6 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF: 10-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB0\u0CC0\u0CAB\u0C82\u0CA1\u0CCD\u200C\u0C97\u0CC6 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0CAE\u0CCB\u0CB8\u0CA6 \u0CB8\u0C82\u0C95\u0CC7\u0CA4.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0926\u094B \u0938\u0902\u0915\u0947\u0924 \u092A\u0939\u091A\u093E\u0928\u0947\u0902: 10-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E \u092A\u0930\u094D\u0938\u0928\u0932 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u0914\u0930 \u0930\u093F\u092B\u0902\u0921 \u0915\u0947 \u0932\u093F\u090F \u092B\u0940\u0938 \u092E\u093E\u0902\u0917\u0928\u093E \u092A\u0915\u094D\u0915\u093E \u0938\u094D\u0915\u0948\u092E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F6AB} +91 98XXX Mobile"
      },
      {
        id: "help-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Find Help Inside Real Apps",
          kn: "4. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C92\u0CB3\u0C97\u0CC6 \u0CB8\u0CB9\u0CBE\u0CAF \u0CB9\u0CC1\u0CA1\u0CC1\u0C95\u0CBF",
          hi: "4. \u0905\u0938\u0932\u0940 \u0910\u092A \u0915\u0947 \u0905\u0902\u0926\u0930 \u0938\u0947 \u092E\u0926\u0926 \u0932\u0947\u0902"
        },
        subtitle: {
          en: "Get numbers only inside your official app or back of your bank card.",
          kn: "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD Help \u0CB5\u0CBF\u0CAD\u0CBE\u0C97 \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0CBF\u0C82\u0CAD\u0CBE\u0C97\u0CA6 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF.",
          hi: "\u0928\u0902\u092C\u0930 \u0939\u092E\u0947\u0936\u093E \u0905\u0938\u0932\u0940 \u0910\u092A \u0915\u0947 Help \u0938\u0947\u0915\u094D\u0936\u0928 \u092F\u093E \u092C\u0948\u0902\u0915 \u0915\u093E\u0930\u094D\u0921 \u0915\u0947 \u092A\u0940\u091B\u0947 \u0938\u0947 \u0939\u0940 \u0932\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Always open the official app\u2019s Help menu or dial the number printed on the back of your bank card.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CAF\u0CBE\u0CB5\u0CBE\u0C97\u0CB2\u0CC2 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C92\u0CB3\u0C97\u0CBF\u0CA8 Help \u0CB5\u0CBF\u0CAD\u0CBE\u0C97 \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CC7\u0CB2\u0CBF\u0CA8 \u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6 \u0CAC\u0CB3\u0CB8\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0939\u092E\u0947\u0936\u093E \u0905\u0938\u0932\u0940 \u0910\u092A \u0915\u0947 Help \u0938\u0947\u0915\u094D\u0936\u0928 \u092F\u093E \u0905\u092A\u0928\u0947 \u092C\u0948\u0902\u0915 \u0915\u093E\u0930\u094D\u0921 \u0915\u0947 \u092A\u0940\u091B\u0947 \u0932\u093F\u0916\u0947 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0939\u0940 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 In-App Help / 1800"
      }
    ]
  },
  "guide-ecommerce-scams": {
    guideId: "guide-ecommerce-scams",
    title: {
      en: "Fake Online Shopping Traps",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C86\u0CA8\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0928\u0915\u0932\u0940 \u0911\u0928\u0932\u093E\u0907\u0928 \u0936\u0949\u092A\u093F\u0902\u0917 \u091C\u093E\u0932"
    },
    shortSummary: {
      en: "How 90% OFF flash sale ads deliver empty boxes or disappear.",
      kn: "90% \u0CA1\u0CBF\u0CB8\u0CCD\u0C95\u0CCC\u0C82\u0C9F\u0CCD \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1\u0C97\u0CB3\u0CC1 \u0CB9\u0CC7\u0C97\u0CC6 \u0C96\u0CBE\u0CB2\u0CBF \u0CAC\u0CBE\u0C95\u0CCD\u0CB8\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
      hi: "90% \u091B\u0942\u091F \u0935\u093E\u0932\u0947 \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u0915\u0948\u0938\u0947 \u0928\u0915\u0932\u0940 \u0938\u093E\u092E\u093E\u0928 \u092F\u093E \u0916\u093E\u0932\u0940 \u0921\u093F\u092C\u094D\u092C\u0947 \u092D\u0947\u091C\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    accentColor: "#D97706",
    secondaryColor: "#EA580C",
    heroIcon: "\u{1F6CD}\uFE0F",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "shop-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F3F7}\uFE0F",
        headline: {
          en: '1. Flashy "90% OFF" Social Ad',
          kn: '1. \u0C86\u0C95\u0CB0\u0CCD\u0CB7\u0C95 "90% \u0CA1\u0CBF\u0CB8\u0CCD\u0C95\u0CCC\u0C82\u0C9F\u0CCD" \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1',
          hi: '1. \u091A\u092E\u0915\u0926\u093E\u0930 "90% \u091B\u0942\u091F" \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928'
        },
        subtitle: {
          en: '"Brand New Smartphone \u20B91,999\u2014Sale Ends in 2 Minutes!"',
          kn: '"\u0CB9\u0CCA\u0CB8 \u0CB8\u0CCD\u0CAE\u0CBE\u0CB0\u0CCD\u0C9F\u0CCD\u200C\u0CAB\u0CCB\u0CA8\u0CCD \u20B91,999\u2014\u0C86\u0CAB\u0CB0\u0CCD 2 \u0CA8\u0CBF\u0CAE\u0CBF\u0CB7\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CC1\u0C97\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6!"',
          hi: '"\u0928\u092F\u093E \u0938\u094D\u092E\u093E\u0930\u094D\u091F\u092B\u094B\u0928 \u0938\u093F\u0930\u094D\u092B \u20B91,999\u2014\u0938\u0947\u0932 2 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0916\u0924\u094D\u092E!"'
        },
        narration: {
          en: "Scene 1: A flashy social media ad shows luxury phones or watches for 90 percent off with a rushing countdown clock.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CA6\u0CC1\u0CAC\u0CBE\u0CB0\u0CBF \u0CAB\u0CCB\u0CA8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBE\u0C9A\u0CCD \u0C95\u0CC7\u0CB5\u0CB2 \u20B91,999 \u0C95\u0CCD\u0C95\u0CC6 \u0CB8\u0CBF\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CC8\u0CAE\u0CB0\u0CCD \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0938\u094B\u0936\u0932 \u092E\u0940\u0921\u093F\u092F\u093E \u092A\u0930 \u092E\u0939\u0902\u0917\u093E \u092B\u094B\u0928 \u092F\u093E \u0918\u0921\u093C\u0940 90 \u092A\u094D\u0930\u0924\u093F\u0936\u0924 \u091B\u0942\u091F \u0914\u0930 \u0924\u0947\u091C\u093C \u091F\u093E\u0907\u092E\u0930 \u0915\u0947 \u0938\u093E\u0925 \u0926\u093F\u0916\u093E\u0908 \u091C\u093E\u0924\u0940 \u0939\u0948\u0964"
        },
        visualProp: "90% OFF \u20B91,999 \u23F1\uFE0F"
      },
      {
        id: "shop-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4E6}",
        headline: {
          en: "2. Paid Online, Nothing Arrives",
          kn: "2. \u0CB9\u0CA3 \u0CB9\u0CCB\u0CAF\u0CBF\u0CA4\u0CC1, \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0CAC\u0CB0\u0CB2\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "2. \u092A\u0948\u0938\u0947 \u0917\u090F, \u0916\u093E\u0932\u0940 \u0921\u093F\u092C\u094D\u092C\u093E \u092E\u093F\u0932\u093E"
        },
        subtitle: {
          en: "You pay by UPI\u2014the fake store vanishes or sends junk.",
          kn: "UPI \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CC8\u0C9F\u0CCD \u0CAE\u0CBE\u0CAF\u0CB5\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CB2\u0CCD\u0CB2\u0CC1/\u0C95\u0CB8 \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "UPI \u0938\u0947 \u092A\u0948\u0938\u0947 \u092D\u0930\u0924\u0947 \u0939\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0917\u093E\u092F\u092C \u0939\u094B \u091C\u093E\u0924\u0940 \u0939\u0948 \u092F\u093E \u0928\u0915\u0932\u0940 \u0915\u092C\u093E\u0921\u093C \u0906\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: Once you pay advance UPI, the unknown shopping site blocks support and either delivers nothing or an empty box.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 UPI \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C86 \u0CB8\u0CC8\u0C9F\u0CCD \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0CBE\u0CB2\u0CBF \u0CAC\u0CBE\u0C95\u0CCD\u0CB8\u0CCD \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u090F\u0921\u0935\u093E\u0902\u0938 UPI \u0915\u0930\u0924\u0947 \u0939\u0940 \u0928\u0915\u0932\u0940 \u0938\u094D\u091F\u094B\u0930 \u0917\u093E\u092F\u092C \u0939\u094B \u091C\u093E\u0924\u093E \u0939\u0948 \u092F\u093E \u0906\u092A\u0915\u094B \u0916\u093E\u0932\u0940 \u0921\u093F\u092C\u094D\u092C\u093E \u092E\u093F\u0932\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F4E6} Empty Box!"
      },
      {
        id: "shop-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Spot Missing Contact & Reviews",
          kn: "3. \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CBF\u0CAE\u0CB0\u0CCD\u0CB6\u0CC6 \u0C87\u0CB2\u0CCD\u0CB2\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0CA8\u0CCB\u0CA1\u0CBF",
          hi: "3. \u0905\u0938\u0932\u0940 \u092A\u0924\u093E \u0914\u0930 \u0930\u093F\u0935\u094D\u092F\u0942 \u0915\u0940 \u0915\u092E\u0940 \u0926\u0947\u0916\u0947\u0902"
        },
        subtitle: {
          en: "Too-cheap prices, no office address, and no Cash-on-Delivery.",
          kn: "\u0C85\u0CA4\u0CBF \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CAC\u0CC6\u0CB2\u0CC6, \u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8\u0CB5\u0CBF\u0CB2\u0CCD\u0CB2, \u0C95\u0CC7\u0CB5\u0CB2 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF.",
          hi: "\u0905\u0935\u093F\u0936\u094D\u0935\u0938\u0928\u0940\u092F \u0938\u0938\u094D\u0924\u093E \u0926\u093E\u092E, \u0915\u0902\u092A\u0928\u0940 \u0915\u093E \u092A\u0924\u093E \u0928\u0939\u0940\u0902 \u0914\u0930 \u0938\u093F\u0930\u094D\u092B \u090F\u0921\u0935\u093E\u0902\u0938 \u092A\u0947\u092E\u0947\u0902\u091F\u0964"
        },
        narration: {
          en: "Scene 3: Check the clues! Fake stores have impossible discounts, zero real customer reviews, and no physical office address.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! \u0CA8\u0C95\u0CB2\u0CBF \u0CB8\u0CCD\u0C9F\u0CCB\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0C85\u0CB8\u0CBE\u0CA7\u0CCD\u0CAF \u0C95\u0CA1\u0CBF\u0CAE\u0CC6 \u0CAC\u0CC6\u0CB2\u0CC6, \u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CBF\u0CB3\u0CBE\u0CB8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C97\u0CCD\u0CB0\u0CBE\u0CB9\u0C95 \u0CB5\u0CBF\u0CAE\u0CB0\u0CCD\u0CB6\u0CC6 \u0C87\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0938\u0902\u0915\u0947\u0924 \u092A\u0939\u091A\u093E\u0928\u0947\u0902! \u0928\u0915\u0932\u0940 \u0938\u093E\u0907\u091F \u092A\u0930 \u0928\u093E\u092E\u0941\u092E\u0915\u093F\u0928 \u0938\u0938\u094D\u0924\u0947 \u0926\u093E\u092E \u0939\u094B\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0915\u094B\u0908 \u0905\u0938\u0932\u0940 \u092A\u0924\u093E \u092F\u093E \u0930\u093F\u0935\u094D\u092F\u0942 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E\u0964"
        },
        visualProp: "\u{1F6AB} No Reviews / No COD"
      },
      {
        id: "shop-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Shop Only Trusted Stores",
          kn: "4. \u0CA8\u0C82\u0CAC\u0CBF\u0C95\u0CB8\u0CCD\u0CA4 \u0CB8\u0CCD\u0C9F\u0CCB\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C96\u0CB0\u0CC0\u0CA6\u0CBF\u0CB8\u0CBF",
          hi: "4. \u0915\u0947\u0935\u0932 \u092D\u0930\u094B\u0938\u0947\u092E\u0902\u0926 \u0910\u092A \u0938\u0947 \u0916\u0930\u0940\u0926\u0947\u0902"
        },
        subtitle: {
          en: "Use verified shopping apps & check real seller ratings.",
          kn: "\u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C97\u0CCD\u0CB0\u0CBE\u0CB9\u0C95\u0CB0 \u0CB0\u0CC7\u0C9F\u0CBF\u0C82\u0C97\u0CCD \u0CAA\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CBF.",
          hi: "\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0936\u0949\u092A\u093F\u0902\u0917 \u0910\u092A \u0907\u0938\u094D\u0924\u0947\u092E\u093E\u0932 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0938\u0947\u0932\u0930 \u0915\u0940 \u0930\u0947\u091F\u093F\u0902\u0917 \u091C\u093E\u0902\u091A\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: If a deal looks too good to be true, walk away! Always buy from trusted, verified shopping platforms.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C85\u0CA4\u0CBF \u0C85\u0C97\u0CCD\u0C97\u0CA6 \u0C86\u0CAB\u0CB0\u0CCD \u0CA8\u0C82\u0CAC\u0CAC\u0CC7\u0CA1\u0CBF! \u0CAF\u0CBE\u0CB5\u0CBE\u0C97\u0CB2\u0CC2 \u0CA8\u0C82\u0CAC\u0CBF\u0C95\u0CB8\u0CCD\u0CA4 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C96\u0CB0\u0CC0\u0CA6\u0CBF\u0CB8\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u092C\u0939\u0941\u0924 \u0938\u0938\u094D\u0924\u0947 \u0932\u093E\u0932\u091A \u0938\u0947 \u092C\u091A\u0947\u0902! \u0939\u092E\u0947\u0936\u093E \u091C\u093E\u0928\u0947-\u092E\u093E\u0928\u0947 \u0914\u0930 \u092D\u0930\u094B\u0938\u0947\u092E\u0902\u0926 \u0936\u0949\u092A\u093F\u0902\u0917 \u0910\u092A \u0938\u0947 \u0939\u0940 \u0916\u0930\u0940\u0926\u093E\u0930\u0940 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Verified Store"
      }
    ]
  }
};

// server/awarenessVideosCatalog.ts
var EXTRA_AWARENESS_VIDEOS = [
  {
    guideId: "video-ai-deepfake-voice",
    title: {
      en: "AI Deepfake Voice & Video Scams",
      kn: "AI \u0CA1\u0CC0\u0CAA\u0CCD\u200C\u0CAB\u0CC7\u0C95\u0CCD \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "AI \u0921\u0940\u092A\u092B\u0947\u0915 \u0906\u0935\u093E\u091C\u093C \u0914\u0930 \u0935\u0940\u0921\u093F\u092F\u094B \u0927\u094B\u0916\u093E\u0927\u0921\u093C\u0940"
    },
    shortSummary: {
      en: "Spot cloned voices of relatives or bosses asking for urgent transfers.",
      kn: "\u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6\u0CB5\u0CB0 \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CBE\u0CB8\u0CCD \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0CA8\u0C95\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA1\u0CBF \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF.",
      hi: "\u0930\u093F\u0936\u094D\u0924\u0947\u0926\u093E\u0930 \u092F\u093E \u092C\u0949\u0938 \u0915\u0940 \u0928\u0915\u0932\u0940 \u0906\u0935\u093E\u091C\u093C \u092C\u0928\u093E\u0915\u0930 \u0924\u0941\u0930\u0902\u0924 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0947 \u0920\u0917\u094B\u0902 \u0915\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902\u0964"
    },
    accentColor: "#7C3AED",
    secondaryColor: "#06B6D4",
    heroIcon: "\u{1F916}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "deepfake-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F399}\uFE0F",
        headline: {
          en: "1. Panicked Call in a Familiar Voice",
          kn: "1. \u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0C97\u0CBE\u0CAC\u0CB0\u0CBF\u0CAF \u0C95\u0CB0\u0CC6",
          hi: "1. \u091C\u093E\u0928\u0940-\u092A\u0939\u091A\u093E\u0928\u0940 \u0906\u0935\u093E\u091C\u093C \u092E\u0947\u0902 \u0918\u092C\u0930\u093E\u092F\u093E \u0915\u0949\u0932"
        },
        subtitle: {
          en: '"Mom, I had an accident! Send \u20B930,000 right now on this new number!"',
          kn: '"\u0C85\u0CAE\u0CCD\u0CAE\u0CBE, \u0CA8\u0CA8\u0C97\u0CC6 \u0C85\u0CAA\u0C98\u0CBE\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6! \u0C88 \u0CB9\u0CCA\u0CB8 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u20B930,000 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF!"',
          hi: '"\u092E\u092E\u094D\u092E\u0940, \u092E\u0947\u0930\u093E \u090F\u0915\u094D\u0938\u0940\u0921\u0947\u0902\u091F \u0939\u094B \u0917\u092F\u093E! \u0907\u0938 \u0928\u090F \u0928\u0902\u092C\u0930 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 \u20B930,000 \u092D\u0947\u091C\u094B!"'
        },
        narration: {
          en: "Scene 1: Scammers clone a loved one\u2019s voice from social media reels and call from an unknown number crying for emergency money.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CB8\u0CCB\u0CB6\u0CBF\u0CAF\u0CB2\u0CCD \u0CAE\u0CC0\u0CA1\u0CBF\u0CAF\u0CBE \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C86\u0CA4\u0CCD\u0CAE\u0CC0\u0CAF\u0CB0 \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0C95\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA1\u0CBF \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0920\u0917 \u0938\u094B\u0936\u0932 \u092E\u0940\u0921\u093F\u092F\u093E \u0935\u0940\u0921\u093F\u092F\u094B \u0938\u0947 \u0906\u092A\u0915\u0947 \u0915\u093F\u0938\u0940 \u0905\u092A\u0928\u0947 \u0915\u0940 \u0906\u0935\u093E\u091C\u093C \u0915\u094D\u0932\u094B\u0928 \u0915\u0930\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0905\u0928\u091C\u093E\u0928 \u0928\u0902\u092C\u0930 \u0938\u0947 \u092E\u0926\u0926 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "AI Voice Clone 98%"
      },
      {
        id: "deepfake-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4B8}",
        headline: {
          en: "2. Panic Pushes Instant Payment",
          kn: "2. \u0C97\u0CBE\u0CAC\u0CB0\u0CBF\u0CAF\u0CBF\u0C82\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB9\u0CA3 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF",
          hi: "2. \u0918\u092C\u0930\u093E\u0939\u091F \u092E\u0947\u0902 \u0924\u0941\u0930\u0902\u0924 \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u093E"
        },
        subtitle: {
          en: "Without verifying on their real number, victims lose savings fast.",
          kn: "\u0C85\u0CB8\u0CB2\u0CBF \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CA6\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF \u0CAE\u0CCB\u0CB8 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0905\u0938\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0926\u094B\u092C\u093E\u0930\u093E \u091A\u0947\u0915 \u0915\u093F\u090F \u092C\u093F\u0928\u093E \u0932\u094B\u0917 \u091C\u0932\u094D\u0926\u0940 \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u0917\u0902\u0935\u093E \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 2: Rushed by fear and fake crying, victims send money to a stranger\u2019s UPI ID before calling their real family member.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CAD\u0CAF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C86\u0CA4\u0CC1\u0CB0\u0CA6\u0CBF\u0C82\u0CA6 \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CB5\u0CCD\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC7 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 UPI \u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CAC\u0CBF\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0921\u0930 \u0914\u0930 \u091C\u0932\u094D\u0926\u092C\u093E\u091C\u093C\u0940 \u092E\u0947\u0902 \u0932\u094B\u0917 \u0905\u0938\u0932\u0940 \u0930\u093F\u0936\u094D\u0924\u0947\u0926\u093E\u0930 \u0915\u094B \u0915\u0949\u0932 \u0915\u093F\u090F \u092C\u093F\u0928\u093E \u0939\u0940 \u0905\u0928\u091C\u093E\u0928 UPI \u092A\u0930 \u092A\u0948\u0938\u0947 \u092D\u0947\u091C \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "UPI Sent -\u20B930,000"
      },
      {
        id: "deepfake-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Notice Unnatural Audio & Rush",
          kn: "3. \u0C85\u0CB8\u0CB9\u0C9C \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C86\u0CA4\u0CC1\u0CB0 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF",
          hi: "3. \u0905\u091C\u0940\u092C \u0906\u0935\u093E\u091C\u093C \u0914\u0930 \u091C\u0932\u094D\u0926\u092C\u093E\u091C\u093C\u0940 \u092A\u0939\u091A\u093E\u0928\u0947\u0902"
        },
        subtitle: {
          en: "Robotic pauses, unknown caller ID, and refusal to answer a family question.",
          kn: "\u0CB0\u0CCB\u0CAC\u0CCB\u0C9F\u0CBF\u0C95\u0CCD \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF, \u0CB9\u0CCA\u0CB8 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1.",
          hi: "\u0930\u094B\u092C\u094B\u091F\u093F\u0915 \u0920\u0939\u0930\u093E\u0935, \u0905\u0928\u091C\u093E\u0928 \u0928\u0902\u092C\u0930 \u0914\u0930 \u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u0947 \u0928\u093F\u091C\u0940 \u0938\u0935\u093E\u0932 \u0915\u093E \u091C\u0935\u093E\u092C \u0928 \u0926\u0947 \u092A\u093E\u0928\u093E\u0964"
        },
        narration: {
          en: "Scene 3: Look closely! AI voices often sound flat or glitchy, come from new numbers, and avoid personal questions only family would know.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! AI \u0CA7\u0CCD\u0CB5\u0CA8\u0CBF\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CA3\u0CCD\u0CA3 \u0CB5\u0CCD\u0CAF\u0CA4\u0CCD\u0CAF\u0CBE\u0CB8\u0CB5\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6, \u0CB9\u0CCA\u0CB8 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0C95\u0CB0\u0CC6 \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0CAA\u0CCD\u0CB0\u0CB6\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0C89\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902! AI \u0906\u0935\u093E\u091C\u093C \u0925\u094B\u0921\u093C\u0940 \u0905\u0938\u094D\u0935\u093E\u092D\u093E\u0935\u093F\u0915 \u0932\u0917\u0924\u0940 \u0939\u0948, \u0928\u090F \u0928\u0902\u092C\u0930 \u0938\u0947 \u0906\u0924\u0940 \u0939\u0948 \u0914\u0930 \u0928\u093F\u091C\u0940 \u0938\u0935\u093E\u0932\u094B\u0902 \u0938\u0947 \u092C\u091A\u0924\u0940 \u0939\u0948\u0964"
        },
        visualProp: "\u26A0\uFE0F Unnatural Audio"
      },
      {
        id: "deepfake-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Hang Up & Call Their Real Number",
          kn: "4. \u0C95\u0CB0\u0CC6 \u0C95\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0C85\u0CB8\u0CB2\u0CBF \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u0915\u0949\u0932 \u0915\u093E\u091F\u0915\u0930 \u0905\u0938\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u092C\u093E\u0924 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Use a family safe-word and verify on their saved contact first.",
          kn: "\u0CB8\u0CC7\u0CB5\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0C85\u0CB8\u0CB2\u0CBF \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6 \u0C95\u0CCB\u0CA1\u0CCD \u0CAA\u0CA6 \u0C95\u0CC7\u0CB3\u0CBF.",
          hi: "\u092A\u0939\u0932\u0947 \u0938\u0947 \u0938\u0947\u0935 \u0905\u0938\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u093E \u0917\u0941\u092A\u094D\u0924 \u0915\u094B\u0921 \u0935\u0930\u094D\u0921 \u092A\u0942\u091B\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Stay calm! Hang up, call your relative\u2019s real saved number directly, and use a secret family safe-word before sending a rupee.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB6\u0CBE\u0C82\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CB0\u0CBF! \u0C95\u0CB0\u0CC6 \u0C95\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE\u0CB5\u0CB0 \u0CB8\u0CC7\u0CB5\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0C85\u0CB8\u0CB2\u0CBF \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0936\u093E\u0902\u0924 \u0930\u0939\u0947\u0902! \u0915\u0949\u0932 \u0915\u093E\u091F\u0915\u0930 \u0938\u0940\u0927\u0947 \u0905\u092A\u0928\u0947 \u092A\u0930\u093F\u091C\u0928 \u0915\u0947 \u0938\u0947\u0935 \u0915\u093F\u090F \u0939\u0941\u090F \u0905\u0938\u0932\u0940 \u0928\u0902\u092C\u0930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0915\u0947 \u092A\u0915\u094D\u0915\u093E \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Family Safe-Word"
      }
    ]
  },
  {
    guideId: "video-digital-arrest",
    title: {
      en: '"Digital Arrest" Fake Police Calls',
      kn: '"\u0CA1\u0CBF\u0C9C\u0CBF\u0C9F\u0CB2\u0CCD \u0C85\u0CB0\u0CC6\u0CB8\u0CCD\u0C9F\u0CCD" \u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CCD \u0C95\u0CB0\u0CC6',
      hi: '"\u0921\u093F\u091C\u093F\u091F\u0932 \u0905\u0930\u0947\u0938\u094D\u091F" \u0928\u0915\u0932\u0940 \u092A\u0941\u0932\u093F\u0938 \u0915\u0949\u0932'
    },
    shortSummary: {
      en: "Real police never arrest or demand bail money over video calls.",
      kn: "\u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CB0\u0CC1 \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CBE\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0C82\u0CA7\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2 \u0C85\u0CA5\u0CB5\u0CBE \u0C9C\u0CBE\u0CAE\u0CC0\u0CA8\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
      hi: "\u0905\u0938\u0932\u0940 \u092A\u0941\u0932\u093F\u0938 \u0915\u092D\u0940 \u0935\u0940\u0921\u093F\u092F\u094B \u0915\u0949\u0932 \u092A\u0930 \u0917\u093F\u0930\u092B\u094D\u0924\u093E\u0930 \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u0940 \u0914\u0930 \u0928 \u091C\u092E\u093E\u0928\u0924 \u0915\u0947 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u0940 \u0939\u0948\u0964"
    },
    accentColor: "#DC2626",
    secondaryColor: "#0284C7",
    heroIcon: "\u{1F6A8}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "arrest-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4F9}",
        headline: {
          en: "1. Fake Officer on Video Call",
          kn: "1. \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CBE\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0C95\u0CB2\u0CBF \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF",
          hi: "1. \u0935\u0940\u0921\u093F\u092F\u094B \u0915\u0949\u0932 \u092A\u0930 \u0928\u0915\u0932\u0940 \u0905\u0927\u093F\u0915\u093E\u0930\u0940"
        },
        subtitle: {
          en: '"An illegal parcel was found in your name. Stay on camera!"',
          kn: '"\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C85\u0C95\u0CCD\u0CB0\u0CAE \u0CAA\u0CBE\u0CB0\u0CCD\u0CB8\u0CC6\u0CB2\u0CCD \u0CB8\u0CBF\u0C95\u0CCD\u0C95\u0CBF\u0CA6\u0CC6. \u0C95\u0CCD\u0CAF\u0CBE\u0CAE\u0CC6\u0CB0\u0CBE \u0C86\u0CAB\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF!"',
          hi: '"\u0906\u092A\u0915\u0947 \u0928\u093E\u092E \u0938\u0947 \u0905\u0935\u0948\u0927 \u092A\u093E\u0930\u094D\u0938\u0932 \u092A\u0915\u0921\u093C\u093E \u0917\u092F\u093E \u0939\u0948\u0964 \u0915\u0948\u092E\u0930\u093E \u091A\u093E\u0932\u0942 \u0930\u0916\u0947\u0902!"'
        },
        narration: {
          en: "Scene 1: Fraudsters wear fake police uniforms in a staged studio and accuse you of drugs or money laundering on Skype or WhatsApp video.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB5\u0C82\u0C9A\u0C95\u0CB0\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CCD \u0CB8\u0CAE\u0CB5\u0CB8\u0CCD\u0CA4\u0CCD\u0CB0 \u0CA7\u0CB0\u0CBF\u0CB8\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAE\u0CC7\u0CB2\u0CC6 \u0CB8\u0CC1\u0CB3\u0CCD\u0CB3\u0CC1 \u0C95\u0CC7\u0CB8\u0CCD \u0CB9\u0CBE\u0C95\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CBE\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CC6\u0CA6\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0920\u0917 \u0928\u0915\u0932\u0940 \u092A\u0941\u0932\u093F\u0938 \u0935\u0930\u094D\u0926\u0940 \u092A\u0939\u0928\u0915\u0930 \u0935\u0940\u0921\u093F\u092F\u094B \u0915\u0949\u0932 \u0915\u0930\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u091D\u0942\u0920\u0947 \u092A\u093E\u0930\u094D\u0938\u0932 \u092F\u093E \u092E\u0928\u0940 \u0932\u0949\u0928\u094D\u0921\u094D\u0930\u093F\u0902\u0917 \u0915\u0947\u0938 \u092E\u0947\u0902 \u092B\u0902\u0938\u093E\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F4F9} Fake Police Set"
      },
      {
        id: "arrest-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F512}",
        headline: {
          en: '2. Isolation & "Verification" Transfer',
          kn: "2. \u0CAD\u0CAF \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CBF \u0CB9\u0CA3 \u0CB5\u0CB0\u0CCD\u0C97\u0CBE\u0CB5\u0CA3\u0CC6",
          hi: '2. \u0921\u0930\u093E\u0915\u0930 "\u091C\u093E\u0902\u091A" \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0935\u0938\u0942\u0932\u0940'
        },
        subtitle: {
          en: 'They order you not to tell anyone and transfer money to "clear" your name.',
          kn: "\u0CAF\u0CBE\u0CB0\u0CBF\u0C97\u0CC2 \u0CB9\u0CC7\u0CB3\u0CA6\u0C82\u0CA4\u0CC6 \u0CA4\u0CA1\u0CC6\u0CA6\u0CC1 \u0C96\u0CBE\u0CA4\u0CC6 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0C92\u0CA4\u0CCD\u0CA4\u0CBE\u0CAF\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0935\u0947 \u0915\u093F\u0938\u0940 \u0915\u094B \u0928 \u092C\u0924\u093E\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0915\u0930 \u0916\u093E\u0924\u0947 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0947 \u0932\u093F\u090F \u092A\u0948\u0938\u0947 \u091F\u094D\u0930\u093E\u0902\u0938\u092B\u0930 \u0915\u0930\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: 'Scene 2: Keeping you scared and isolated on video for hours, they demand lakhs of rupees as a "refundable security deposit" to avoid arrest.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C97\u0C82\u0C9F\u0CC6\u0C97\u0C9F\u0CCD\u0C9F\u0CB2\u0CC6 \u0C95\u0CCD\u0CAF\u0CBE\u0CAE\u0CC6\u0CB0\u0CBE \u0CAE\u0CC1\u0C82\u0CA6\u0CC6 \u0C95\u0CC2\u0CB0\u0CBF\u0CB8\u0CBF \u0CAC\u0C82\u0CA7\u0CA8 \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB2\u0C95\u0CCD\u0CB7\u0CBE\u0C82\u0CA4\u0CB0 \u0CB0\u0CC2\u0CAA\u0CBE\u0CAF\u0CBF "\u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CBE \u0CB9\u0CA3" \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 2: \u0918\u0902\u091F\u094B\u0902 \u0935\u0940\u0921\u093F\u092F\u094B \u092A\u0930 \u0921\u0930\u093E\u0915\u0930 \u0935\u0947 \u0917\u093F\u0930\u092B\u094D\u0924\u093E\u0930\u0940 \u0938\u0947 \u092C\u091A\u0928\u0947 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0932\u093E\u0916\u094B\u0902 \u0930\u0941\u092A\u092F\u0947 "\u0935\u0947\u0930\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u0916\u093E\u0924\u0947" \u092E\u0947\u0902 \u0921\u0932\u0935\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "\u{1F6AB} -\u20B92,00,000 Bail"
      },
      {
        id: "arrest-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u2696\uFE0F",
        headline: {
          en: '3. Indian Law Has No "Digital Arrest"',
          kn: '3. \u0C95\u0CBE\u0CA8\u0CC2\u0CA8\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF "\u0CA1\u0CBF\u0C9C\u0CBF\u0C9F\u0CB2\u0CCD \u0C85\u0CB0\u0CC6\u0CB8\u0CCD\u0C9F\u0CCD" \u0C87\u0CB2\u0CCD\u0CB2',
          hi: '3. \u0915\u093E\u0928\u0942\u0928 \u092E\u0947\u0902 \u0915\u094B\u0908 "\u0921\u093F\u091C\u093F\u091F\u0932 \u0905\u0930\u0947\u0938\u094D\u091F" \u0928\u0939\u0940\u0902'
        },
        subtitle: {
          en: "Police, CBI, and Courts NEVER interrogate or collect fines on video apps.",
          kn: "\u0CAA\u0CCA\u0CB2\u0CC0\u0CB8\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CA8\u0CCD\u0CAF\u0CBE\u0CAF\u0CBE\u0CB2\u0CAF \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CBE\u0CB2\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CB5\u0CBF\u0C9A\u0CBE\u0CB0\u0CA3\u0CC6 \u0CA8\u0CA1\u0CC6\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u092A\u0941\u0932\u093F\u0938, CBI \u092F\u093E \u0915\u094B\u0930\u094D\u091F \u0915\u092D\u0940 \u0935\u0940\u0921\u093F\u092F\u094B \u0915\u0949\u0932 \u092A\u0930 \u092A\u0942\u091B\u0924\u093E\u091B \u092F\u093E \u091C\u0941\u0930\u094D\u092E\u093E\u0928\u093E \u0928\u0939\u0940\u0902 \u0935\u0938\u0942\u0932\u0924\u0947\u0964"
        },
        narration: {
          en: 'Scene 3: Know the truth! There is no such thing as "digital arrest" in Indian law, and agencies never demand bank transfers on video calls.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CB8\u0CA4\u0CCD\u0CAF \u0CA4\u0CBF\u0CB3\u0CBF\u0CAF\u0CBF\u0CB0\u0CBF! \u0CAD\u0CBE\u0CB0\u0CA4\u0CC0\u0CAF \u0C95\u0CBE\u0CA8\u0CC2\u0CA8\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF "\u0CA1\u0CBF\u0C9C\u0CBF\u0C9F\u0CB2\u0CCD \u0C85\u0CB0\u0CC6\u0CB8\u0CCD\u0C9F\u0CCD" \u0C8E\u0C82\u0CAC\u0CC1\u0CA6\u0CC7 \u0C87\u0CB2\u0CCD\u0CB2. \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0C85\u0CA7\u0CBF\u0C95\u0CBE\u0CB0\u0CBF \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CBE\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.',
          hi: '\u0926\u0943\u0936\u094D\u092F 3: \u0938\u091A \u091C\u093E\u0928\u0947\u0902! \u092D\u093E\u0930\u0924\u0940\u092F \u0915\u093E\u0928\u0942\u0928 \u092E\u0947\u0902 "\u0921\u093F\u091C\u093F\u091F\u0932 \u0905\u0930\u0947\u0938\u094D\u091F" \u0928\u093E\u092E \u0915\u0940 \u0915\u094B\u0908 \u091A\u0940\u091C\u093C \u0928\u0939\u0940\u0902 \u0939\u0948, \u0928 \u0939\u0940 \u0915\u094B\u0908 \u090F\u091C\u0947\u0902\u0938\u0940 \u0915\u0949\u0932 \u092A\u0930 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u0940 \u0939\u0948\u0964'
        },
        visualProp: "\u2696\uFE0F No Digital Arrest"
      },
      {
        id: "arrest-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Disconnect & Call 1930 Immediately",
          kn: "4. \u0C95\u0CB0\u0CC6 \u0C95\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 1930 \u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u0915\u0949\u0932 \u0915\u093E\u091F\u0947\u0902 \u0914\u0930 \u0924\u0941\u0930\u0902\u0924 1930 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Cut the video call, tell your family, and report on cybercrime.gov.in.",
          kn: "\u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0C95\u0CB0\u0CC6 \u0CA8\u0CBF\u0CB2\u0CCD\u0CB2\u0CBF\u0CB8\u0CBF, \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0C95\u0CCD\u0C95\u0CC6 \u0CA4\u0CBF\u0CB3\u0CBF\u0CB8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 1930 \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF\u0C97\u0CC6 \u0CA6\u0CC2\u0CB0\u0CC1 \u0CA8\u0CC0\u0CA1\u0CBF.",
          hi: "\u0924\u0941\u0930\u0902\u0924 \u0915\u0949\u0932 \u0915\u093E\u091F\u0947\u0902, \u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u094B \u092C\u0924\u093E\u090F\u0902 \u0914\u0930 cybercrime.gov.in \u092F\u093E 1930 \u092A\u0930 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Disconnect the call right away, talk to a trusted family member, and report the number to cyber helpline 1930.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CB0\u0CC6 \u0C95\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF, \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6\u0CB5\u0CB0\u0CCA\u0C82\u0CA6\u0CBF\u0C97\u0CC6 \u0CAE\u0CBE\u0CA4\u0CA8\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 1930 \u0CB8\u0CC8\u0CAC\u0CB0\u0CCD \u0CB8\u0CB9\u0CBE\u0CAF\u0CB5\u0CBE\u0CA3\u0CBF\u0C97\u0CC6 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0924\u0941\u0930\u0902\u0924 \u0915\u0949\u0932 \u0915\u093E\u091F\u0947\u0902, \u0905\u092A\u0928\u0947 \u092A\u0930\u093F\u0935\u093E\u0930 \u0938\u0947 \u092C\u093E\u0924 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0928\u0902\u092C\u0930 \u0915\u0940 \u0936\u093F\u0915\u093E\u092F\u0924 \u0939\u0947\u0932\u094D\u092A\u0932\u093E\u0907\u0928 1930 \u092A\u0930 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u{1F4DE} Cut Call -> 1930"
      }
    ]
  },
  {
    guideId: "video-gaming-rewards",
    title: {
      en: "Fake Gaming Rewards & Skins",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB0\u0CBF\u0CB5\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0928\u0915\u0932\u0940 \u0917\u0947\u092E\u093F\u0902\u0917 \u0930\u093F\u0935\u0949\u0930\u094D\u0921 \u0914\u0930 \u0938\u094D\u0915\u093F\u0928 \u0938\u094D\u0915\u0948\u092E"
    },
    shortSummary: {
      en: 'How "Free UC, Diamonds & Robux" links steal gaming accounts and money.',
      kn: '"\u0C89\u0C9A\u0CBF\u0CA4 \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD, UC \u0C85\u0CA5\u0CB5\u0CBE \u0CB0\u0CBE\u0CAC\u0C95\u0CCD\u0CB8\u0CCD" \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C97\u0CC7\u0CAE\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 \u0CAC\u0C97\u0CC6 \u0CA8\u0CCB\u0CA1\u0CBF.',
      hi: '"\u092E\u0941\u092B\u094D\u0924 \u0921\u093E\u092F\u092E\u0902\u0921, UC \u0914\u0930 Robux" \u0932\u093F\u0902\u0915 \u0915\u0948\u0938\u0947 \u0917\u0947\u092E\u093F\u0902\u0917 \u0905\u0915\u093E\u0909\u0902\u091F \u0914\u0930 \u092A\u0948\u0938\u0947 \u091A\u0941\u0930\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
    },
    accentColor: "#0EA5E9",
    secondaryColor: "#8B5CF6",
    heroIcon: "\u{1F3AE}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "game-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F48E}",
        headline: {
          en: '1. "Free 5,000 Diamonds" Link',
          kn: '1. "\u0C89\u0C9A\u0CBF\u0CA4 5,000 \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD" \u0CB2\u0CBF\u0C82\u0C95\u0CCD',
          hi: '1. "\u092E\u0941\u092B\u094D\u0924 5,000 \u0921\u093E\u092F\u092E\u0902\u0921" \u0932\u093F\u0902\u0915'
        },
        subtitle: {
          en: "A lobby chat or YouTube comment drops a free skin generator site.",
          kn: "\u0C97\u0CC7\u0CAE\u0CCD \u0C9A\u0CBE\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAF\u0CC2\u0C9F\u0CCD\u0CAF\u0CC2\u0CAC\u0CCD \u0C95\u0CBE\u0CAE\u0CC6\u0C82\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C89\u0C9A\u0CBF\u0CA4 \u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0917\u0947\u092E \u091A\u0948\u091F \u092F\u093E \u0915\u092E\u0947\u0902\u091F \u092E\u0947\u0902 \u092E\u0941\u092B\u094D\u0924 \u0938\u094D\u0915\u093F\u0928 \u092F\u093E \u0915\u0949\u0907\u0928 \u091C\u0928\u0930\u0947\u091F\u0930 \u0915\u093E \u0932\u093F\u0902\u0915 \u092E\u093F\u0932\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 1: A fake giveaway link promises thousands of free game diamonds, UC, or rare skins if you log in with your game ID.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C97\u0CC7\u0CAE\u0CCD \u0C90\u0CA1\u0CBF \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CB0\u0CC6 \u0C89\u0C9A\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0CB8\u0CBE\u0CB5\u0CBF\u0CB0\u0CBE\u0CB0\u0CC1 \u0CA1\u0CC8\u0CAE\u0C82\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CCD\u0C95\u0CBF\u0CA8\u0CCD \u0CB8\u0CBF\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C86\u0CAE\u0CBF\u0CB7 \u0C92\u0CA1\u0CCD\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u090F\u0915 \u0928\u0915\u0932\u0940 \u0932\u093F\u0902\u0915 \u0917\u0947\u092E \u0906\u0908\u0921\u0940 \u0938\u0947 \u0932\u0949\u0917\u093F\u0928 \u0915\u0930\u0928\u0947 \u092A\u0930 \u0939\u091C\u093E\u0930\u094B\u0902 \u092E\u0941\u092B\u094D\u0924 \u0921\u093E\u092F\u092E\u0902\u0921 \u092F\u093E \u0926\u0941\u0930\u094D\u0932\u092D \u0938\u094D\u0915\u093F\u0928 \u0926\u0947\u0928\u0947 \u0915\u093E \u0932\u093E\u0932\u091A \u0926\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u{1F48E} 5000 FREE UC"
      },
      {
        id: "game-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F513}",
        headline: {
          en: "2. Account & Parent Card Stolen",
          kn: "2. \u0C97\u0CC7\u0CAE\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0CA3 \u0C95\u0CB3\u0CB5\u0CC1",
          hi: "2. \u0905\u0915\u093E\u0909\u0902\u091F \u0914\u0930 \u0915\u093E\u0930\u094D\u0921 \u0915\u0947 \u092A\u0948\u0938\u0947 \u091A\u094B\u0930\u0940"
        },
        subtitle: {
          en: "Entering your login or \u20B91 verification fee hijacks your account.",
          kn: "\u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u20B91 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0CA8\u0CC0\u0CA1\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C97\u0CC7\u0CAE\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CB3\u0CCD\u0CB3\u0CB0 \u0CAA\u0CBE\u0CB2\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0932\u0949\u0917\u093F\u0928 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092F\u093E \u20B91 \u0915\u0940 \u0935\u0947\u0930\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u092B\u0940\u0938 \u0926\u0947\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u093E \u0905\u0915\u093E\u0909\u0902\u091F \u0939\u0948\u0915 \u0939\u094B \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: Once you type your Google or game password, hackers lock you out, steal your inventory, and charge linked payment cards.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CB9\u0CBE\u0C95\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0C95\u0CB8\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CC1 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C86\u0CA6 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0CB9\u0CA3 \u0C95\u0CA1\u0CBF\u0CA4\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0921\u093E\u0932\u0924\u0947 \u0939\u0940 \u0939\u0948\u0915\u0930 \u0906\u092A\u0915\u093E \u0905\u0915\u093E\u0909\u0902\u091F \u091B\u0940\u0928 \u0932\u0947\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u091C\u0941\u0921\u093C\u0947 \u0939\u0941\u090F \u0915\u093E\u0930\u094D\u0921 \u0938\u0947 \u092A\u0948\u0938\u0947 \u0915\u093E\u091F \u0932\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "Account Hijacked! \u{1F513}"
      },
      {
        id: "game-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. No Generator Gives Free Currency",
          kn: "3. \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB8\u0CC8\u0C9F\u0CCD \u0C89\u0C9A\u0CBF\u0CA4 \u0C95\u0CB0\u0CC6\u0CA8\u0CCD\u0CB8\u0CBF \u0C95\u0CCA\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "3. \u0915\u094B\u0908 \u091C\u0928\u0930\u0947\u091F\u0930 \u092E\u0941\u092B\u094D\u0924 \u0915\u0949\u0907\u0928 \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u093E"
        },
        subtitle: {
          en: "External reward sites asking for passwords or OTPs are 100% fake.",
          kn: "\u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE OTP \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CB9\u0CCA\u0CB0\u0C97\u0CBF\u0CA8 \u0C97\u0CC7\u0CAE\u0CBF\u0C82\u0C97\u0CCD \u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF\u0CAF\u0CBE\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: "\u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092F\u093E OTP \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0940 \u092C\u093E\u0939\u0930\u0940 \u0917\u0947\u092E\u093F\u0902\u0917 \u0935\u0947\u092C\u0938\u093E\u0907\u091F\u094D\u0938 100% \u0928\u0915\u0932\u0940 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 3: Remember this rule: third-party websites can never generate real game currency\u2014they only exist to phish passwords and UPI.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CA1\u0CBF: \u0CB9\u0CCA\u0CB0\u0C97\u0CBF\u0CA8 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0C89\u0C9A\u0CBF\u0CA4 \u0C97\u0CC7\u0CAE\u0CCD \u0C95\u0CBE\u0CAF\u0CBF\u0CA8\u0CCD \u0C95\u0CCA\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2, \u0C85\u0CB5\u0CC1 \u0C95\u0CC7\u0CB5\u0CB2 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C95\u0CA6\u0CBF\u0CAF\u0CB2\u0CC1 \u0C87\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u092F\u093E\u0926 \u0930\u0916\u0947\u0902: \u0915\u094B\u0908 \u092D\u0940 \u092C\u093E\u0939\u0930\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0905\u0938\u0932\u0940 \u0917\u0947\u092E \u0915\u0949\u0907\u0928 \u0928\u0939\u0940\u0902 \u092C\u0928\u093E \u0938\u0915\u0924\u0940\u2014\u092F\u0947 \u0938\u093F\u0930\u094D\u092B \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0914\u0930 \u092A\u0948\u0938\u0947 \u091A\u0941\u0930\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0939\u094B\u0924\u0940 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F6AB} Fake Generator URL"
      },
      {
        id: "game-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Claim Only Inside Official Games",
          kn: "4. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C97\u0CC7\u0CAE\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C92\u0CB3\u0C97\u0CC6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF",
          hi: "4. \u0915\u0947\u0935\u0932 \u0905\u0938\u0932\u0940 \u0917\u0947\u092E \u0910\u092A \u0915\u0947 \u0905\u0902\u0926\u0930 \u0938\u0947 \u0932\u0947\u0902"
        },
        subtitle: {
          en: "Turn on 2FA and redeem rewards strictly in the official game store.",
          kn: "2FA \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CC6 \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C97\u0CC7\u0CAE\u0CCD \u0C92\u0CB3\u0C97\u0CC6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CB0\u0CBF\u0CA1\u0CC0\u0CAE\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "2FA \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0930\u093F\u0935\u0949\u0930\u094D\u0921 \u0938\u093F\u0930\u094D\u092B \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0917\u0947\u092E \u0938\u094D\u091F\u094B\u0930 \u0915\u0947 \u0905\u0902\u0926\u0930 \u0939\u0940 \u0930\u093F\u0921\u0940\u092E \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Protect your account with 2-factor authentication and claim events exclusively inside the official game app.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 2FA \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C86\u0CAB\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0C97\u0CC7\u0CAE\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C92\u0CB3\u0C97\u0CC6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0905\u092A\u0928\u0947 \u0905\u0915\u093E\u0909\u0902\u091F \u092E\u0947\u0902 2FA \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0932\u0917\u093E\u090F\u0902 \u0914\u0930 \u0907\u0935\u0947\u0902\u091F\u094D\u0938 \u0915\u0947\u0935\u0932 \u0905\u0938\u0932\u0940 \u0917\u0947\u092E \u0910\u092A \u0915\u0947 \u0905\u0902\u0926\u0930 \u0939\u0940 \u0915\u094D\u0932\u0947\u092E \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Official In-Game + 2FA"
      }
    ]
  },
  {
    guideId: "video-instagram-giveaway",
    title: {
      en: "Instagram Giveaway & Collab DMs",
      kn: "\u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0C97\u0CCD\u0CB0\u0CBE\u0CAE\u0CCD \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CCA\u0CB2\u0CCD\u0CAF\u0CBE\u0CAC\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0907\u0902\u0938\u094D\u091F\u093E\u0917\u094D\u0930\u093E\u092E \u0917\u093F\u0935\u0905\u0935\u0947 \u0914\u0930 \u0915\u094B\u0932\u0948\u092C \u0938\u094D\u0915\u0948\u092E"
    },
    shortSummary: {
      en: "Spot fake creator giveaways, paid brand collabs, and hacked DM links.",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C87\u0CA8\u0CCD\u200C\u0CAB\u0CCD\u0CB2\u0CC1\u0CAF\u0CC6\u0CA8\u0CCD\u0CB8\u0CB0\u0CCD \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CB0\u0CCD\u0CAF\u0CBE\u0C82\u0CA1\u0CCD \u0C95\u0CCA\u0CB2\u0CCD\u0CAF\u0CBE\u0CAC\u0CCD DM \u0CB2\u0CBF\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0.",
      hi: "\u0928\u0915\u0932\u0940 \u0915\u094D\u0930\u093F\u090F\u091F\u0930 \u0917\u093F\u0935\u0905\u0935\u0947, \u092C\u094D\u0930\u093E\u0902\u0921 \u0915\u094B\u0932\u0948\u092C DM \u0914\u0930 \u0939\u0948\u0915\u094D\u0921 \u092A\u094D\u0930\u094B\u092B\u093E\u0907\u0932 \u0932\u093F\u0902\u0915 \u0915\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902\u0964"
    },
    accentColor: "#DB2777",
    secondaryColor: "#F59E0B",
    heroIcon: "\u{1F4F8}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "insta-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F381}",
        headline: {
          en: '1. "You Won Our iPhone Giveaway!"',
          kn: '1. "\u0CA8\u0CC0\u0CB5\u0CC1 \u0C90\u0CAB\u0CCB\u0CA8\u0CCD \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CC0\u0CB0\u0CBF!"',
          hi: '1. "\u0906\u092A\u0928\u0947 iPhone \u0917\u093F\u0935\u0905\u0935\u0947 \u091C\u0940\u0924\u093E \u0939\u0948!"'
        },
        subtitle: {
          en: "A lookalike influencer page tags you or sends a shiny DM.",
          kn: "\u0CAA\u0CCD\u0CB0\u0CB8\u0CBF\u0CA6\u0CCD\u0CA7 \u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0CC7\u0C9F\u0CB0\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8 \u0CA8\u0C95\u0CB2\u0CBF \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 DM \u0CAE\u0CC6\u0CB8\u0CC7\u0C9C\u0CCD \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u092E\u0936\u0939\u0942\u0930 \u0915\u094D\u0930\u093F\u090F\u091F\u0930 \u0915\u0947 \u0928\u093E\u092E \u091C\u0948\u0938\u093E \u0928\u0915\u0932\u0940 \u092A\u0947\u091C \u0906\u092A\u0915\u094B \u092E\u0948\u0938\u0947\u091C \u092F\u093E \u091F\u0948\u0917 \u0915\u0930\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 1: A cloned Instagram account adds one extra dot to a creator\u2019s handle and messages that you won an iPhone or \u20B950,000.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0CC7\u0C9F\u0CB0\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0C97\u0CC6 \u0C92\u0C82\u0CA6\u0CC1 \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CC1\u0CB5\u0CB0\u0CBF \u0C9A\u0CC1\u0C95\u0CCD\u0C95\u0CC6 \u0CB8\u0CC7\u0CB0\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA8\u0C95\u0CB2\u0CBF \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CC0\u0CB0\u0CBF \u0C8E\u0C82\u0CAC \u0CB8\u0C82\u0CA6\u0CC7\u0CB6 \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0915\u094D\u0930\u093F\u090F\u091F\u0930 \u0915\u0947 \u0928\u093E\u092E \u092E\u0947\u0902 \u090F\u0915 \u090F\u0915\u094D\u0938\u094D\u091F\u094D\u0930\u093E \u0921\u0949\u091F \u091C\u094B\u0921\u093C\u0915\u0930 \u092C\u0928\u093E \u0928\u0915\u0932\u0940 \u0905\u0915\u093E\u0909\u0902\u091F \u092E\u0948\u0938\u0947\u091C \u0915\u0930\u0924\u093E \u0939\u0948 \u0915\u093F \u0906\u092A iPhone \u091C\u0940\u0924 \u0917\u090F \u0939\u0948\u0902\u0964"
        },
        visualProp: "@creator._official \u{1F381}"
      },
      {
        id: "insta-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4B3}",
        headline: {
          en: '2. "Pay \u20B9499 Shipping or Verify Link"',
          kn: '2. "\u20B9499 \u0CA1\u0CC6\u0CB2\u0CBF\u0CB5\u0CB0\u0CBF \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C95\u0C9F\u0CCD\u0C9F\u0CBF"',
          hi: '2. "\u20B9499 \u0936\u093F\u092A\u093F\u0902\u0917 \u092B\u0940\u0938 \u092F\u093E \u0932\u093F\u0902\u0915 \u0935\u0947\u0930\u093F\u092B\u093E\u0908 \u0915\u0930\u0947\u0902"'
        },
        subtitle: {
          en: "They steal shipping fees or hijack your Instagram via a login link.",
          kn: "\u0CB6\u0CBF\u0CAA\u0CCD\u0CAA\u0CBF\u0C82\u0C97\u0CCD \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0C82\u0CA1\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0CAE\u0CC2\u0CB2\u0C95 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0936\u093F\u092A\u093F\u0902\u0917 \u092B\u0940\u0938 \u0920\u0917\u0915\u0930 \u092F\u093E \u092B\u093F\u0936\u093F\u0902\u0917 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0932\u0949\u0917\u093F\u0928 \u0915\u0930\u093E\u0915\u0930 \u0906\u092A\u0915\u093E \u0905\u0915\u093E\u0909\u0902\u091F \u0939\u0948\u0915 \u0915\u0930 \u0932\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: 'Scene 2: The scammer asks for delivery charges via UPI or tells you to click a "claim prize" login link that steals your Instagram.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u20B9499 \u0CA1\u0CC6\u0CB2\u0CBF\u0CB5\u0CB0\u0CBF \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC7 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0920\u0917 \u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u091A\u093E\u0930\u094D\u091C \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 UPI \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948 \u092F\u093E \u0928\u0915\u0932\u0940 \u0932\u0949\u0917\u093F\u0928 \u0932\u093F\u0902\u0915 \u0938\u0947 \u0906\u092A\u0915\u093E \u0907\u0902\u0938\u094D\u091F\u093E\u0917\u094D\u0930\u093E\u092E \u091B\u0940\u0928 \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "Phishing Login + \u20B9499"
      },
      {
        id: "insta-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Check Spelling & Fee Demands",
          kn: "3. \u0C96\u0CBE\u0CA4\u0CC6 \u0CB8\u0CCD\u0CAA\u0CC6\u0CB2\u0CCD\u0CB2\u0CBF\u0C82\u0C97\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF",
          hi: "3. \u0938\u094D\u092A\u0947\u0932\u093F\u0902\u0917 \u0914\u0930 \u092B\u0940\u0938 \u0915\u0940 \u092E\u093E\u0902\u0917 \u0926\u0947\u0916\u0947\u0902"
        },
        subtitle: {
          en: "Tiny spelling tricks in @handles and fee requests expose fake pages.",
          kn: "\u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8 \u0CB8\u0CA3\u0CCD\u0CA3 \u0CAC\u0CA6\u0CB2\u0CBE\u0CB5\u0CA3\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA3\u0CA6 \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6 \u0CA8\u0C95\u0CB2\u0CBF \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CAF\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u092F\u0942\u091C\u093C\u0930\u0928\u0947\u092E \u092E\u0947\u0902 \u0939\u0932\u094D\u0915\u093E \u092C\u0926\u0932\u093E\u0935 \u0914\u0930 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0928\u093E \u0924\u0941\u0930\u0902\u0924 \u0928\u0915\u0932\u0940 \u092A\u0947\u091C \u0915\u0940 \u092A\u094B\u0932 \u0916\u094B\u0932 \u0926\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 3: Look closely at the username spelling and follower history\u2014real giveaways never charge shipping or ask for passwords.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CAF\u0CC2\u0CB8\u0CB0\u0CCD\u200C\u0CA8\u0CC7\u0CAE\u0CCD \u0CB8\u0CCD\u0CAA\u0CC6\u0CB2\u0CCD\u0CB2\u0CBF\u0C82\u0C97\u0CCD \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF\u2014\u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CA1\u0CC6\u0CB2\u0CBF\u0CB5\u0CB0\u0CBF \u0CB9\u0CA3 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u092F\u0942\u091C\u093C\u0930\u0928\u0947\u092E \u0915\u0940 \u0938\u094D\u092A\u0947\u0932\u093F\u0902\u0917 \u0927\u094D\u092F\u093E\u0928 \u0938\u0947 \u0926\u0947\u0916\u0947\u0902\u2014\u0905\u0938\u0932\u0940 \u0917\u093F\u0935\u0905\u0935\u0947 \u092E\u0947\u0902 \u0915\u092D\u0940 \u0936\u093F\u092A\u093F\u0902\u0917 \u092B\u0940\u0938 \u092F\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u093E \u091C\u093E\u0924\u093E\u0964"
        },
        visualProp: "\u{1F6AB} @extra_dot_scam"
      },
      {
        id: "insta-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Block & Turn On App-Based 2FA",
          kn: "4. \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 2FA \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 2FA \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Never click DM prize links and lock your account with two-step login.",
          kn: "DM \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8 \u0CB2\u0CBF\u0C82\u0C95\u0CCD \u0C95\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 2FA \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CC6 \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "DM \u092E\u0947\u0902 \u0906\u090F \u0907\u0928\u093E\u092E \u0915\u0947 \u0932\u093F\u0902\u0915 \u092A\u0930 \u0915\u094D\u0932\u093F\u0915 \u0928 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u0915\u093E\u0909\u0902\u091F \u092E\u0947\u0902 2FA \u091A\u093E\u0932\u0942 \u0930\u0916\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Report and block fake giveaway accounts immediately, and protect your social profile with an authenticator app.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA8\u0C95\u0CB2\u0CBF \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB0\u0CBF\u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 2FA \u0CB0\u0C95\u0CCD\u0CB7\u0CA3\u0CC6 \u0CB9\u0CBE\u0C95\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0928\u0915\u0932\u0940 \u0905\u0915\u093E\u0909\u0902\u091F \u0915\u094B \u0924\u0941\u0930\u0902\u0924 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0935 \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u092A\u0928\u0947 \u092A\u094D\u0930\u094B\u092B\u093E\u0907\u0932 \u092A\u0930 2FA \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091C\u0930\u0942\u0930 \u0932\u0917\u093E\u090F\u0902\u0964"
        },
        visualProp: "\u2705 Report + 2FA Lock"
      }
    ]
  },
  {
    guideId: "video-telegram-task-scam",
    title: {
      en: 'Telegram "Like & Earn" Task Traps',
      kn: '\u0C9F\u0CC6\u0CB2\u0CBF\u0C97\u0CCD\u0CB0\u0CBE\u0CAE\u0CCD "\u0CB2\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0C97\u0CB3\u0CBF\u0CB8\u0CBF" \u0CB5\u0C82\u0C9A\u0CA8\u0CC6',
      hi: '\u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E "\u0932\u093E\u0907\u0915 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0915\u092E\u093E\u090F\u0902" \u091F\u093E\u0938\u094D\u0915 \u0938\u094D\u0915\u0948\u092E'
    },
    shortSummary: {
      en: "How small \u20B9150 starter payouts hook victims into losing lakhs.",
      kn: "\u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u20B9150 \u0C95\u0CCA\u0C9F\u0CCD\u0C9F\u0CC1 \u0CA8\u0C82\u0CAC\u0CBF\u0CB8\u0CBF \u0CA8\u0C82\u0CA4\u0CB0 \u0CB2\u0C95\u0CCD\u0CB7\u0CBE\u0C82\u0CA4\u0CB0 \u0CB0\u0CC2\u0CAA\u0CBE\u0CAF\u0CBF \u0CA6\u0CCB\u0C9A\u0CC1\u0CB5 \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6.",
      hi: "\u0936\u0941\u0930\u0941\u0906\u0924 \u092E\u0947\u0902 \u20B9150 \u0926\u0947\u0915\u0930 \u092D\u0930\u094B\u0938\u093E \u091C\u0940\u0924\u0928\u0947 \u0914\u0930 \u092B\u093F\u0930 \u0932\u093E\u0916\u094B\u0902 \u0920\u0917\u0928\u0947 \u0935\u093E\u0932\u0947 \u092A\u094D\u0930\u0940\u092A\u0947\u0921 \u091F\u093E\u0938\u094D\u0915\u0964"
    },
    accentColor: "#0284C7",
    secondaryColor: "#E11D48",
    heroIcon: "\u2708\uFE0F",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "tg-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F44D}",
        headline: {
          en: "1. Get Paid \u20B9150 to Like Videos",
          kn: "1. \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0CB2\u0CC8\u0C95\u0CCD\u200C\u0C97\u0CC6 \u20B9150 \u0CB8\u0C82\u0CAD\u0CBE\u0CB5\u0CA8\u0CC6",
          hi: "1. \u0935\u0940\u0921\u093F\u092F\u094B \u0932\u093E\u0907\u0915 \u0915\u0930\u0928\u0947 \u092A\u0930 \u20B9150 \u0915\u092E\u093E\u0908"
        },
        subtitle: {
          en: "A Telegram group pays real small cash for liking 3 posts first.",
          kn: "\u0CAE\u0CCA\u0CA6\u0CB2 3 \u0CAA\u0CCB\u0CB8\u0CCD\u0C9F\u0CCD \u0CB2\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CBE\u0C97 \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0C97\u0CBF\u0CAF\u0CC2 \u20B9150 \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 \u0CB9\u0CBE\u0C95\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0936\u0941\u0930\u0941\u0906\u0924\u0940 3 \u092A\u094B\u0938\u094D\u091F \u0932\u093E\u0907\u0915 \u0915\u0930\u0928\u0947 \u092A\u0930 \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0917\u094D\u0930\u0941\u092A \u0938\u091A \u092E\u0947\u0902 \u20B9150 \u092D\u0947\u091C\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 1: Strangers add you to a Telegram group and actually pay \u20B9150 to build trust for simple video-liking tasks.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC1 \u0C9F\u0CC6\u0CB2\u0CBF\u0C97\u0CCD\u0CB0\u0CBE\u0CAE\u0CCD \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0C97\u0CC6 \u0CB8\u0CC7\u0CB0\u0CBF\u0CB8\u0CBF \u0CA8\u0C82\u0CAC\u0CBF\u0C95\u0CC6 \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CB2\u0CC1 \u0CAE\u0CCA\u0CA6\u0CB2 \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD\u200C\u0C97\u0CC6 \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0C97\u0CBF\u0CAF\u0CC2 \u20B9150 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0905\u0928\u091C\u093E\u0928 \u0932\u094B\u0917 \u0906\u092A\u0915\u094B \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0917\u094D\u0930\u0941\u092A \u092E\u0947\u0902 \u091C\u094B\u0921\u093C\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u092D\u0930\u094B\u0938\u093E \u091C\u0940\u0924\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0938\u091A \u092E\u0947\u0902 \u20B9150 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "+\u20B9150 Bait Paid \u{1F44D}"
      },
      {
        id: "tg-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4C8}",
        headline: {
          en: '2. "VIP Prepaid Tasks" Trap',
          kn: '2. "VIP \u0CAA\u0CCD\u0CB0\u0CBF\u0CAA\u0CC7\u0CAF\u0CCD\u0CA1\u0CCD \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD" \u0CAC\u0CB2\u0CC6',
          hi: '2. "VIP \u092A\u094D\u0930\u0940\u092A\u0947\u0921 \u091F\u093E\u0938\u094D\u0915" \u0915\u093E \u091C\u093E\u0932'
        },
        subtitle: {
          en: "They unlock big payouts only if you deposit \u20B95,000, then \u20B950,000.",
          kn: "\u0CA6\u0CCA\u0CA1\u0CCD\u0CA1 \u0CB2\u0CBE\u0CAD \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u20B95,000, \u0CA8\u0C82\u0CA4\u0CB0 \u20B950,000 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u092C\u0921\u093C\u093E \u092E\u0941\u0928\u093E\u092B\u093E \u0905\u0928\u0932\u0949\u0915 \u0915\u0930\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092A\u0939\u0932\u0947 \u20B95,000 \u0914\u0930 \u092B\u093F\u0930 \u20B950,000 \u091C\u092E\u093E \u0915\u0930\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: 'Scene 2: Next come "merchant prepaid tasks"\u2014they freeze your dashboard balance and demand bigger deposits to withdraw your money.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0C82\u0CA4\u0CB0 "VIP \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD" \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0CB9\u0CBE\u0C95\u0CBF\u0CB8\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAC\u0CCD\u0CAF\u0CBE\u0CB2\u0CC6\u0CA8\u0CCD\u0CB8\u0CCD \u0CAB\u0CCD\u0CB0\u0CC0\u0C9C\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0C87\u0CA8\u0CCD\u0CA8\u0CB7\u0CCD\u0C9F\u0CC1 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CB2\u0CC1 \u0CAA\u0CC0\u0CA1\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 2: \u092B\u093F\u0930 \u0935\u0947 "\u092A\u094D\u0930\u0940\u092A\u0947\u0921 \u091F\u093E\u0938\u094D\u0915" \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u092A\u0948\u0938\u0947 \u091C\u092E\u093E \u0915\u0930\u093E\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0928\u093F\u0915\u093E\u0938\u0940 \u0930\u094B\u0915\u0928\u0947 \u0915\u093E \u092C\u0939\u093E\u0928\u093E \u092C\u0928\u093E\u0915\u0930 \u0932\u093E\u0916\u094B\u0902 \u0935\u0938\u0942\u0932\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "Frozen Balance -\u20B980,000"
      },
      {
        id: "tg-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Real Jobs Never Demand Deposits",
          kn: "3. \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C95\u0CC6\u0CB2\u0CB8\u0C95\u0CCD\u0C95\u0CC6 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "3. \u0905\u0938\u0932\u0940 \u0915\u093E\u092E \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u091C\u092E\u093E \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0947"
        },
        subtitle: {
          en: "Fake screenshots of group members earning cash are bots.",
          kn: "\u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 \u0C87\u0CA4\u0CB0\u0CB0 \u0CB2\u0CBE\u0CAD\u0CA6 \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD\u200C\u0CB6\u0CBE\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CBE\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CBE\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: "\u0917\u094D\u0930\u0941\u092A \u092E\u0947\u0902 \u0926\u093F\u0916\u0928\u0947 \u0935\u093E\u0932\u0947 \u0926\u0942\u0938\u0930\u0947 \u0932\u094B\u0917\u094B\u0902 \u0915\u0947 \u0915\u092E\u093E\u0908 \u0915\u0947 \u0938\u094D\u0915\u094D\u0930\u0940\u0928\u0936\u0949\u091F \u0928\u0915\u0932\u0940 \u092C\u0949\u091F \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 3: Watch out! Those happy members posting profit screenshots in the Telegram group are scammers working together.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0! \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0CAC\u0C82\u0CA4\u0CC1 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD\u200C\u0CB6\u0CBE\u0C9F\u0CCD \u0CB9\u0CBE\u0C95\u0CC1\u0CB5\u0CB5\u0CB0\u0CC6\u0CB2\u0CCD\u0CB2\u0CB0\u0CC2 \u0CB5\u0C82\u0C9A\u0C95\u0CB0 \u0CA4\u0C82\u0CA1\u0CA6\u0CB5\u0CB0\u0CC7 \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0938\u093E\u0935\u0927\u093E\u0928! \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0917\u094D\u0930\u0941\u092A \u092E\u0947\u0902 \u0915\u092E\u093E\u0908 \u0915\u0947 \u0938\u094D\u0915\u094D\u0930\u0940\u0928\u0936\u0949\u091F \u092D\u0947\u091C\u0928\u0947 \u0935\u093E\u0932\u0947 \u0932\u094B\u0917 \u0920\u0917\u094B\u0902 \u0915\u0947 \u0939\u0940 \u0938\u093E\u0925\u0940 \u092F\u093E \u092C\u0949\u091F \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F6AB} Fake Bot Members"
      },
      {
        id: "tg-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Leave Group & Never Pay Ahead",
          kn: "4. \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD \u0CAC\u0CBF\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CAC\u0CC7\u0CA1\u0CBF",
          hi: "4. \u0917\u094D\u0930\u0941\u092A \u091B\u094B\u0921\u093C\u0947\u0902 \u0914\u0930 \u090F\u0921\u0935\u093E\u0902\u0938 \u0928 \u0926\u0947\u0902"
        },
        subtitle: {
          en: "Exit unsolicited task groups immediately and report on 1930.",
          kn: "\u0C87\u0C82\u0CA4\u0CB9 \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB9\u0CCA\u0CB0\u0CAC\u0CA8\u0CCD\u0CA8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 1930 \u0C97\u0CC6 \u0CB5\u0CB0\u0CA6\u0CBF \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0910\u0938\u0947 \u091F\u093E\u0938\u094D\u0915 \u0917\u094D\u0930\u0941\u092A \u0924\u0941\u0930\u0902\u0924 \u091B\u094B\u0921\u093C \u0926\u0947\u0902 \u0914\u0930 \u0915\u093F\u0938\u0940 \u092D\u0940 \u0920\u0917\u0940 \u092A\u0930 1930 \u092E\u0947\u0902 \u0936\u093F\u0915\u093E\u092F\u0924 \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: 'Scene 4: Never deposit money to unlock "task earnings." Exit and report suspicious Telegram job groups right away.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C9F\u0CBE\u0CB8\u0CCD\u0C95\u0CCD \u0CB9\u0CA3 \u0CAC\u0CBF\u0CA1\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CAC\u0CC7\u0CA1\u0CBF. \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CBE\u0CB8\u0CCD\u0CAA\u0CA6 \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CB9\u0CCA\u0CB0\u0CAC\u0CA8\u0CCD\u0CA8\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0915\u092E\u093E\u0908 \u0928\u093F\u0915\u093E\u0932\u0928\u0947 \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0915\u092D\u0940 \u092A\u0948\u0938\u0947 \u091C\u092E\u093E \u0928 \u0915\u0930\u0947\u0902\u0964 \u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u091F\u0947\u0932\u0940\u0917\u094D\u0930\u093E\u092E \u0917\u094D\u0930\u0941\u092A \u0924\u0941\u0930\u0902\u0924 \u091B\u094B\u0921\u093C \u0926\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Exit & Block Group"
      }
    ]
  },
  {
    guideId: "video-whatsapp-hijack",
    title: {
      en: "WhatsApp Account Hijack & Pin Theft",
      kn: "\u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CBF\u0CA8\u0CCD \u0C95\u0CB3\u0CB5\u0CC1",
      hi: "\u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u0905\u0915\u093E\u0909\u0902\u091F \u0939\u0948\u0915 \u0914\u0930 \u092A\u093F\u0928 \u091A\u094B\u0930\u0940"
    },
    shortSummary: {
      en: "Protect your WhatsApp from 6-digit registration code forwarding tricks.",
      kn: "6-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CC7\u0CB3\u0CBF \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CA4\u0C82\u0CA4\u0CCD\u0CB0\u0CA6\u0CBF\u0C82\u0CA6 \u0CAA\u0CBE\u0CB0\u0CBE\u0C97\u0CBF.",
      hi: "6-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E \u0915\u094B\u0921 \u092E\u093E\u0902\u0917\u0915\u0930 \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u0939\u0948\u0915 \u0915\u0930\u0928\u0947 \u0915\u0940 \u091A\u093E\u0932 \u0938\u0947 \u092C\u091A\u0947\u0902\u0964"
    },
    accentColor: "#16A34A",
    secondaryColor: "#0D9488",
    heroIcon: "\u{1F4AC}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "wa-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4E9}",
        headline: {
          en: '1. "I Sent My Code to You by Mistake"',
          kn: '1. "\u0CA8\u0CA8\u0CCD\u0CA8 \u0C95\u0CCB\u0CA1\u0CCD \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF \u0CA8\u0CBF\u0CAE\u0C97\u0CC6 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6"',
          hi: '1. "\u092E\u0947\u0930\u093E \u0915\u094B\u0921 \u0917\u0932\u0924\u0940 \u0938\u0947 \u0906\u092A\u0915\u094B \u091A\u0932\u093E \u0917\u092F\u093E"'
        },
        subtitle: {
          en: "A hacked friend\u2019s number asks you to forward a 6-digit SMS code.",
          kn: "\u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6 \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CA8 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 6-\u0C85\u0C82\u0C95\u0CBF\u0CAF SMS \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0939\u0948\u0915 \u0939\u0941\u090F \u0926\u094B\u0938\u094D\u0924 \u0915\u0947 \u0928\u0902\u092C\u0930 \u0938\u0947 6-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E SMS \u0915\u094B\u0921 \u092B\u0949\u0930\u0935\u0930\u094D\u0921 \u0915\u0930\u0928\u0947 \u0915\u094B \u0915\u0939\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 1: A friend\u2019s hacked WhatsApp messages saying, "Hey, I accidentally sent my verification code to your SMS\u2014please forward it!"',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6 \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CA8 \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 "\u0CA8\u0CA8\u0CCD\u0CA8 \u0C95\u0CCB\u0CA1\u0CCD \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0C97\u0CC6 \u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6, \u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF" \u0C8E\u0C82\u0CAC \u0CAE\u0CC6\u0CB8\u0CC7\u0C9C\u0CCD \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u0926\u094B\u0938\u094D\u0924 \u0915\u0947 \u0939\u0948\u0915 \u0939\u0941\u090F \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u0938\u0947 \u092E\u0948\u0938\u0947\u091C \u0906\u0924\u093E \u0939\u0948 \u0915\u093F "\u092E\u0947\u0930\u093E \u0935\u0947\u0930\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u0915\u094B\u0921 \u0917\u0932\u0924\u0940 \u0938\u0947 \u0906\u092A\u0915\u0947 SMS \u092A\u0930 \u0906 \u0917\u092F\u093E \u0939\u0948, \u092D\u0947\u091C \u0926\u094B!"'
        },
        visualProp: "WhatsApp Code: 719-204"
      },
      {
        id: "wa-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u26A0\uFE0F",
        headline: {
          en: "2. Scammer Takes Over Your Chat",
          kn: "2. \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD \u0CB5\u0CB6\u0C95\u0CCD\u0C95\u0CC6",
          hi: "2. \u0920\u0917 \u0906\u092A\u0915\u093E \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u091B\u0940\u0928 \u0932\u0947\u0924\u093E \u0939\u0948"
        },
        subtitle: {
          en: "You get logged out while they message your contacts begging for loans.",
          kn: "\u0CA8\u0CC0\u0CB5\u0CC1 \u0CB2\u0CBE\u0C97\u0CCD\u200C\u0C94\u0C9F\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CC0\u0CB0\u0CBF; \u0C85\u0CB5\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0906\u092A\u0915\u093E \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092C\u0902\u0926 \u0939\u094B \u091C\u093E\u0924\u093E \u0939\u0948 \u0914\u0930 \u0920\u0917 \u0906\u092A\u0915\u0947 \u091C\u093E\u0928\u0915\u093E\u0930\u094B\u0902 \u0938\u0947 \u0909\u0927\u093E\u0930 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: That 6-digit code was actually for YOUR WhatsApp! Once shared, you\u2019re locked out and the thief scams your contacts.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C86 \u0C95\u0CCB\u0CA1\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE\u0CA6\u0CC7 \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD\u200C\u0CA8\u0CA6\u0CCD\u0CA6\u0CBE\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6! \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CCA\u0C9F\u0CCD\u0C9F \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6 \u0CB2\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CBF \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0\u0CBF\u0C97\u0CC6 \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0935\u0939 \u0915\u094B\u0921 \u0905\u0938\u0932 \u092E\u0947\u0902 \u0906\u092A\u0915\u0947 \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u0915\u093E \u0939\u094B\u0924\u093E \u0939\u0948! \u0915\u094B\u0921 \u092C\u0924\u093E\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u093E \u0905\u0915\u093E\u0909\u0902\u091F \u091B\u093F\u0928 \u091C\u093E\u0924\u093E \u0939\u0948 \u0914\u0930 \u0938\u092C \u0938\u0947 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0947 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "Logged Out! \u{1F4F5}"
      },
      {
        id: "wa-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Never Forward Registration Codes",
          kn: "3. \u0CB0\u0CBF\u0C9C\u0CBF\u0CB8\u0CCD\u0C9F\u0CCD\u0CB0\u0CC7\u0CB6\u0CA8\u0CCD \u0C95\u0CCB\u0CA1\u0CCD \u0CAF\u0CBE\u0CB0\u0CBF\u0C97\u0CC2 \u0C95\u0CCA\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF",
          hi: "3. \u0930\u091C\u093F\u0938\u094D\u091F\u094D\u0930\u0947\u0936\u0928 \u0915\u094B\u0921 \u0915\u092D\u0940 \u0915\u093F\u0938\u0940 \u0915\u094B \u0928 \u0926\u0947\u0902"
        },
        subtitle: {
          en: "Even if a friend asks, verify by voice call before sharing any code.",
          kn: "\u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0\u0CC7 \u0C95\u0CC7\u0CB3\u0CBF\u0CA6\u0CB0\u0CC2 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 SMS \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CC1\u0CA8\u0CCD\u0CA8 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF.",
          hi: "\u091A\u093E\u0939\u0947 \u0926\u094B\u0938\u094D\u0924 \u0939\u0940 \u0915\u094D\u092F\u094B\u0902 \u0928 \u092E\u093E\u0902\u0917\u0947, \u0915\u094B\u0908 \u092D\u0940 SMS \u0915\u094B\u0921 \u092D\u0947\u091C\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0915\u0949\u0932 \u0915\u0930\u0915\u0947 \u092A\u0915\u094D\u0915\u093E \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 3: WhatsApp registration SMS codes are private keys to your account. Never forward them to anyone, even known contacts.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD SMS \u0C95\u0CCB\u0CA1\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF \u0C95\u0CC0\u0CB2\u0CBF\u0C95\u0CC8 \u0C87\u0CA6\u0CCD\u0CA6\u0C82\u0CA4\u0CC6. \u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC7 \u0C95\u0CC7\u0CB3\u0CBF\u0CA6\u0CB0\u0CC2 \u0C85\u0CA6\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0C82\u0C9A\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CC7\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u0930\u091C\u093F\u0938\u094D\u091F\u094D\u0930\u0947\u0936\u0928 \u0915\u094B\u0921 \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0915\u0940 \u091A\u093E\u092C\u0940 \u0939\u0948\u0964 \u0907\u0938\u0947 \u0915\u092D\u0940 \u0915\u093F\u0938\u0940 \u091C\u093E\u0928\u0915\u093E\u0930 \u0915\u0947 \u0938\u093E\u0925 \u092D\u0940 \u0938\u093E\u091D\u093E \u0928 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u{1F6AB} Never Share 6-Digit SMS"
      },
      {
        id: "wa-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Enable Two-Step Verification PIN",
          kn: "4. \u0C9F\u0CC1-\u0CB8\u0CCD\u0C9F\u0CC6\u0CAA\u0CCD \u0CB5\u0CC6\u0CB0\u0CBF\u0CAB\u0CBF\u0C95\u0CC7\u0CB6\u0CA8\u0CCD \u0CAA\u0CBF\u0CA8\u0CCD \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u091F\u0942-\u0938\u094D\u091F\u0947\u092A \u0935\u0947\u0930\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u092A\u093F\u0928 \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Settings -> Account -> Two-step verification blocks account theft.",
          kn: "Settings -> Account -> Two-step verification \u0CAE\u0CC2\u0CB2\u0C95 6-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0CAA\u0CBF\u0CA8\u0CCD \u0CB8\u0CC6\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "Settings -> Account -> Two-step verification \u092E\u0947\u0902 6-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E \u092A\u093F\u0928 \u0938\u0947\u091F \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Turn on WhatsApp Two-Step Verification today! A custom 6-digit PIN stops hackers even if they see your SMS.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C87\u0C82\u0CA6\u0CC7 \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD Two-Step Verification \u0CAA\u0CBF\u0CA8\u0CCD \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF! \u0C87\u0CA6\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0906\u091C \u0939\u0940 \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092E\u0947\u0902 \u091F\u0942-\u0938\u094D\u091F\u0947\u092A \u0935\u0947\u0930\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u092A\u093F\u0928 \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902! \u092F\u0939 \u0939\u0948\u0915\u0930\u094D\u0938 \u0915\u094B \u0906\u092A\u0915\u093E \u0916\u093E\u0924\u093E \u091B\u0940\u0928\u0928\u0947 \u0938\u0947 \u0930\u094B\u0915\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u2705 Two-Step PIN ON"
      }
    ]
  },
  {
    guideId: "video-sim-swap",
    title: {
      en: 'SIM Swap & Sudden "No Signal" Fraud',
      kn: '\u0CB8\u0CBF\u0CAE\u0CCD \u0CB8\u0CCD\u0CB5\u0CBE\u0CAA\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD "\u0CA8\u0CCB \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD" \u0CB5\u0C82\u0C9A\u0CA8\u0CC6',
      hi: '\u0938\u093F\u092E \u0938\u094D\u0935\u0948\u092A \u0914\u0930 \u0905\u091A\u093E\u0928\u0915 "\u0928\u094B \u0938\u093F\u0917\u094D\u0928\u0932" \u092B\u094D\u0930\u0949\u0921'
    },
    shortSummary: {
      en: "Why losing mobile network suddenly can mean a thief cloned your SIM.",
      kn: "\u0CAB\u0CCB\u0CA8\u0CCD \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CBF\u0CAE\u0CCD \u0CAC\u0CC7\u0CB0\u0CC6\u0CAF\u0CB5\u0CB0 \u0C95\u0CC8\u0C97\u0CC6 \u0CB9\u0CCB\u0C97\u0CBF\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
      hi: "\u092B\u094B\u0928 \u092E\u0947\u0902 \u0905\u091A\u093E\u0928\u0915 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0917\u093E\u092F\u092C \u0939\u094B\u0928\u0947 \u0915\u093E \u092E\u0924\u0932\u092C \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948 \u0915\u093F \u0906\u092A\u0915\u093E \u0938\u093F\u092E \u0915\u094D\u0932\u094B\u0928 \u0939\u094B \u0917\u092F\u093E \u0939\u0948\u0964"
    },
    accentColor: "#EA580C",
    secondaryColor: "#D97706",
    heroIcon: "\u{1F4F6}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "sim-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4DE}",
        headline: {
          en: '1. Fake "eSIM / 5G Upgrade" Call',
          kn: '1. \u0CA8\u0C95\u0CB2\u0CBF "eSIM / 5G \u0C85\u0CAA\u0CCD\u200C\u0C97\u0CCD\u0CB0\u0CC7\u0CA1\u0CCD" \u0C95\u0CB0\u0CC6',
          hi: '1. \u0928\u0915\u0932\u0940 "eSIM / 5G \u0905\u092A\u0917\u094D\u0930\u0947\u0921" \u0915\u0949\u0932'
        },
        subtitle: {
          en: "Caller asks you to forward an SMS or share your 20-digit SIM number.",
          kn: "\u0C95\u0CB0\u0CC6\u0C97\u0CBE\u0CB0\u0CB0\u0CC1 20-\u0C85\u0C82\u0C95\u0CBF\u0CAF \u0CB8\u0CBF\u0CAE\u0CCD \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE eSIM \u0C85\u0CA8\u0CC1\u0CAE\u0CCB\u0CA6\u0CA8\u0CC6 SMS \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0915\u0949\u0932\u0930 \u0906\u092A\u0938\u0947 20-\u0905\u0902\u0915\u094B\u0902 \u0915\u093E \u0938\u093F\u092E \u0928\u0902\u092C\u0930 \u092F\u093E eSIM \u092C\u0926\u0932\u0928\u0947 \u0935\u093E\u0932\u093E SMS \u092B\u0949\u0930\u0935\u0930\u094D\u0921 \u0915\u0930\u093E\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 1: A fake telecom agent offers a free 5G upgrade and tricks you into confirming a SIM-change SMS request.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CC6\u0CB2\u0CBF\u0C95\u0CBE\u0C82 \u0C8F\u0C9C\u0CC6\u0C82\u0C9F\u0CCD \u0C89\u0C9A\u0CBF\u0CA4 5G \u0C85\u0CAA\u0CCD\u200C\u0C97\u0CCD\u0CB0\u0CC7\u0CA1\u0CCD \u0CA8\u0CC6\u0CAA\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CBF\u0CAE\u0CCD \u0CAC\u0CA6\u0CB2\u0CBE\u0CB5\u0CA3\u0CC6\u0CAF SMS \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5\u0C82\u0CA4\u0CC6 \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0928\u0915\u0932\u0940 \u091F\u0947\u0932\u0940\u0915\u0949\u092E \u090F\u091C\u0947\u0902\u091F \u092E\u0941\u092B\u094D\u0924 5G \u0905\u092A\u0917\u094D\u0930\u0947\u0921 \u0915\u093E \u092C\u0939\u093E\u0928\u093E \u092C\u0928\u093E\u0915\u0930 \u0906\u092A\u0938\u0947 \u0938\u093F\u092E \u092C\u0926\u0932\u0928\u0947 \u0915\u093E SMS \u0915\u0928\u094D\u092B\u0930\u094D\u092E \u0915\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "5G SIM Upgrade Trap"
      },
      {
        id: "sim-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4F5}",
        headline: {
          en: "2. Signal Drops, Bank OTPs Redirect",
          kn: "2. \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0C95\u0C9F\u0CCD \u0C86\u0C97\u0CBF OTP \u0C95\u0CB3\u0CCD\u0CB3\u0CB0 \u0CAA\u0CBE\u0CB2\u0CC1",
          hi: "2. \u0938\u093F\u0917\u094D\u0928\u0932 \u0917\u093E\u092F\u092C \u0914\u0930 \u092C\u0948\u0902\u0915 OTP \u091A\u094B\u0930\u0940"
        },
        subtitle: {
          en: 'Your phone shows "No Service" while your bank OTPs go to the scammer.',
          kn: '\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAB\u0CCB\u0CA8\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF "No Service" \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CBF \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD OTP \u0C95\u0CB3\u0CCD\u0CB3\u0CB0\u0CBF\u0C97\u0CC6 \u0CB9\u0CCB\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.',
          hi: '\u0906\u092A\u0915\u0947 \u092B\u094B\u0928 \u092E\u0947\u0902 "No Service" \u0926\u093F\u0916\u0924\u093E \u0939\u0948 \u0914\u0930 \u0938\u093E\u0930\u0947 \u092C\u0948\u0902\u0915 OTP \u0920\u0917 \u0915\u0947 \u0938\u093F\u092E \u092A\u0930 \u091C\u093E\u0928\u0947 \u0932\u0917\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        narration: {
          en: 'Scene 2: Suddenly your SIM goes dead ("No Signal") because your number is now active on the fraudster\u2019s phone\u2014giving them all bank OTPs.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CBF\u0CAE\u0CCD "No Signal" \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6; \u0C8F\u0C95\u0CC6\u0C82\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0CB5\u0C82\u0C9A\u0C95\u0CB0 \u0CB8\u0CBF\u0CAE\u0CCD\u200C\u0C97\u0CC6 \u0CB5\u0CB0\u0CCD\u0C97\u0CBE\u0CB5\u0CA3\u0CC6\u0CAF\u0CBE\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.',
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0905\u091A\u093E\u0928\u0915 \u0906\u092A\u0915\u093E \u0938\u093F\u0917\u094D\u0928\u0932 \u091A\u0932\u093E \u091C\u093E\u0924\u093E \u0939\u0948 \u0915\u094D\u092F\u094B\u0902\u0915\u093F \u0906\u092A\u0915\u093E \u0928\u0902\u092C\u0930 \u0920\u0917 \u0915\u0947 \u092B\u094B\u0928 \u092E\u0947\u0902 \u091A\u093E\u0932\u0942 \u0939\u094B \u091A\u0941\u0915\u093E \u0939\u094B\u0924\u093E \u0939\u0948 \u0914\u0930 \u092C\u0948\u0902\u0915 OTP \u0909\u0938\u0947 \u092E\u093F\u0932\u0928\u0947 \u0932\u0917\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F4F5} No Signal -> OTP Theft"
      },
      {
        id: "sim-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Sudden Network Loss Is a Red Flag",
          kn: "3. \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0CA8\u0CB7\u0CCD\u0C9F \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0C97\u0C82\u0C9F\u0CC6",
          hi: "3. \u0905\u091A\u093E\u0928\u0915 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u091C\u093E\u0928\u093E \u092C\u0921\u093C\u093E \u0916\u0924\u0930\u093E \u0939\u0948"
        },
        subtitle: {
          en: "Others around you have signal, but your SIM shows Emergency Calls Only.",
          kn: "\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CB2\u0CBF\u0CA8\u0CB5\u0CB0\u0CBF\u0C97\u0CC6 \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD \u0C87\u0CA6\u0CCD\u0CA6\u0CB0\u0CC2 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB8\u0CBF\u0CAE\u0CCD \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0.",
          hi: "\u0906\u0938\u092A\u093E\u0938 \u0938\u092C\u0915\u0947 \u092B\u094B\u0928 \u092E\u0947\u0902 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0939\u094B \u0914\u0930 \u0938\u093F\u0930\u094D\u092B \u0906\u092A\u0915\u093E \u0938\u093F\u092E \u092C\u0902\u0926 \u0926\u093F\u0916\u0947 \u0924\u094B \u0938\u0924\u0930\u094D\u0915 \u0939\u094B \u091C\u093E\u090F\u0902\u0964"
        },
        narration: {
          en: "Scene 3: If your phone loses signal in a normal coverage area and stays dead, do not ignore it\u2014your SIM may have been swapped.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB8\u0CCD\u0CA5\u0CB3\u0CA6\u0CB2\u0CCD\u0CB2\u0CC2 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAB\u0CCB\u0CA8\u0CCD \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD \u0C95\u0CA1\u0CBF\u0CA4\u0C97\u0CCA\u0C82\u0CA1\u0CB0\u0CC6 \u0CA8\u0CBF\u0CB0\u0CCD\u0CB2\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF\u2014\u0C85\u0CA6\u0CC1 \u0CB8\u0CBF\u0CAE\u0CCD \u0CB8\u0CCD\u0CB5\u0CBE\u0CAA\u0CCD \u0C86\u0C97\u0CBF\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0905\u0917\u0930 \u0938\u093E\u092E\u093E\u0928\u094D\u092F \u091C\u0917\u0939 \u092A\u0930 \u092D\u0940 \u0905\u091A\u093E\u0928\u0915 \u0906\u092A\u0915\u093E \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092C\u0902\u0926 \u0939\u094B \u091C\u093E\u090F \u0924\u094B \u0905\u0928\u0926\u0947\u0916\u093E \u0928 \u0915\u0930\u0947\u0902\u2014\u092F\u0939 \u0938\u093F\u092E \u0938\u094D\u0935\u0948\u092A \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "\u26A0\uFE0F Emergency Calls Only"
      },
      {
        id: "sim-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Call Telecom & Freeze Bank Fast",
          kn: "4. \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C9F\u0CC6\u0CB2\u0CBF\u0C95\u0CBE\u0C82 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CB8\u0C82\u0CAA\u0CB0\u0CCD\u0C95\u0CBF\u0CB8\u0CBF",
          hi: "4. \u0924\u0941\u0930\u0902\u0924 \u091F\u0947\u0932\u0940\u0915\u0949\u092E \u0914\u0930 \u092C\u0948\u0902\u0915 \u0915\u094B \u0938\u0942\u091A\u093F\u0924 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Never share SIM-upgrade SMS; alert your carrier & bank immediately.",
          kn: "\u0CB8\u0CBF\u0CAE\u0CCD \u0CAC\u0CA6\u0CB2\u0CBE\u0CB5\u0CA3\u0CC6 SMS \u0C95\u0CB3\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF; \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C96\u0CBE\u0CA4\u0CC6 \u0CAB\u0CCD\u0CB0\u0CC0\u0C9C\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0938\u093F\u092E \u092C\u0926\u0932\u0928\u0947 \u0915\u093E SMS \u0915\u092D\u0940 \u0928 \u092D\u0947\u091C\u0947\u0902; \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u091C\u093E\u0924\u0947 \u0939\u0940 \u0924\u0941\u0930\u0902\u0924 \u091F\u0947\u0932\u0940\u0915\u0949\u092E \u0914\u0930 \u092C\u0948\u0902\u0915 \u0938\u0947 \u0916\u093E\u0924\u093E \u092B\u094D\u0930\u0940\u091C\u093C \u0915\u0930\u093E\u090F\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Call your telecom store and bank from another phone immediately if signal disappears, and never forward SIM-change messages.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB8\u0CBF\u0C97\u0CCD\u0CA8\u0CB2\u0CCD \u0CB9\u0CA0\u0CBE\u0CA4\u0CCD \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CAC\u0CC7\u0CB0\u0CC6 \u0CAB\u0CCB\u0CA8\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 \u0C9F\u0CC6\u0CB2\u0CBF\u0C95\u0CBE\u0C82 \u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD\u200C\u0C97\u0CC6 \u0CA4\u0CBF\u0CB3\u0CBF\u0CB8\u0CBF \u0C96\u0CBE\u0CA4\u0CC6 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0917\u093E\u092F\u092C \u0939\u094B\u0924\u0947 \u0939\u0940 \u0924\u0941\u0930\u0902\u0924 \u0926\u0942\u0938\u0930\u0947 \u092B\u094B\u0928 \u0938\u0947 \u0905\u092A\u0928\u0947 \u091F\u0947\u0932\u0940\u0915\u0949\u092E \u0911\u092A\u0930\u0947\u091F\u0930 \u0914\u0930 \u092C\u0948\u0902\u0915 \u0915\u094B \u0915\u0949\u0932 \u0915\u0930\u0915\u0947 \u0916\u093E\u0924\u093E \u092C\u094D\u0932\u0949\u0915 \u0915\u0930\u093E\u090F\u0902\u0964"
        },
        visualProp: "\u2705 Alert Carrier + Bank"
      }
    ]
  },
  {
    guideId: "video-malicious-apk",
    title: {
      en: "Fake Wedding Card & Parcel .APK Files",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CAE\u0CA6\u0CC1\u0CB5\u0CC6 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CBE\u0CB0\u0CCD\u0CB8\u0CC6\u0CB2\u0CCD .APK \u0CAB\u0CC8\u0CB2\u0CCD",
      hi: "\u0928\u0915\u0932\u0940 \u0936\u093E\u0926\u0940 \u0915\u093E\u0930\u094D\u0921 \u0914\u0930 \u092A\u093E\u0930\u094D\u0938\u0932 .APK \u092B\u093E\u0907\u0932"
    },
    shortSummary: {
      en: "Why installing .apk files sent on WhatsApp gives hackers full phone access.",
      kn: "\u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 .apk \u0CAB\u0CC8\u0CB2\u0CCD \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CB0\u0CC6 \u0CAB\u0CCB\u0CA8\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
      hi: "\u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092A\u0930 \u0906\u0908 .apk \u092B\u093E\u0907\u0932 \u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0915\u0930\u0928\u0947 \u0938\u0947 \u0939\u0948\u0915\u0930 \u0915\u094B \u092A\u0942\u0930\u0947 \u092B\u094B\u0928 \u0915\u093E \u0915\u0902\u091F\u094D\u0930\u094B\u0932 \u092E\u093F\u0932 \u091C\u093E\u0924\u093E \u0939\u0948\u0964"
    },
    accentColor: "#E11D48",
    secondaryColor: "#F97316",
    heroIcon: "\u{1F9A0}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "apk-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F48C}",
        headline: {
          en: '1. "Wedding_Card.apk" on WhatsApp',
          kn: '1. \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF "Wedding_Card.apk"',
          hi: '1. \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u092A\u0930 "Wedding_Card.apk"'
        },
        subtitle: {
          en: 'A message sends a "Wedding Invitation" or "Traffic Challan" app file.',
          kn: '"\u0CAE\u0CA6\u0CC1\u0CB5\u0CC6 \u0C86\u0CAE\u0C82\u0CA4\u0CCD\u0CB0\u0CA3" \u0C85\u0CA5\u0CB5\u0CBE "\u0C9F\u0CCD\u0CB0\u0CBE\u0CAB\u0CBF\u0C95\u0CCD \u0C9A\u0CB2\u0CA8\u0CCD" \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAB\u0CC8\u0CB2\u0CCD \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.',
          hi: '"\u0936\u093E\u0926\u0940 \u0915\u093E \u0915\u093E\u0930\u094D\u0921" \u092F\u093E "\u091F\u094D\u0930\u0948\u092B\u093F\u0915 \u091A\u093E\u0932\u093E\u0928" \u0915\u0947 \u0928\u093E\u092E \u0938\u0947 \u090F\u0915 \u0910\u092A \u092B\u093E\u0907\u0932 \u092D\u0947\u091C\u0940 \u091C\u093E\u0924\u0940 \u0939\u0948\u0964'
        },
        narration: {
          en: 'Scene 1: A stranger\u2014or a hacked contact\u2014sends a file named "Wedding_Invitation.apk" or "RTO_Challan.apk" telling you to open it.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4\u0CB0\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD\u200C\u0CA8\u0CBF\u0C82\u0CA6 "\u0CAE\u0CA6\u0CC1\u0CB5\u0CC6 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD.apk" \u0C85\u0CA5\u0CB5\u0CBE "\u0C9A\u0CB2\u0CA8\u0CCD.apk" \u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CB2\u0CC1 \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u0905\u0928\u091C\u093E\u0928 \u092F\u093E \u0939\u0948\u0915 \u0928\u0902\u092C\u0930 \u0938\u0947 "Wedding_Invitation.apk" \u092F\u093E "Traffic_Challan.apk" \u092B\u093E\u0907\u0932 \u0916\u094B\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092D\u0947\u091C\u0940 \u091C\u093E\u0924\u0940 \u0939\u0948\u0964'
        },
        visualProp: "\u{1F48C} Wedding_Invite.apk"
      },
      {
        id: "apk-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F577}\uFE0F",
        headline: {
          en: "2. Hidden Spyware Reads Your SMS",
          kn: "2. \u0CB0\u0CB9\u0CB8\u0CCD\u0CAF \u0CB5\u0CC8\u0CB0\u0CB8\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE SMS \u0C93\u0CA6\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6",
          hi: "2. \u091B\u093F\u092A\u093E \u092E\u0948\u0932\u0935\u0947\u092F\u0930 \u0906\u092A\u0915\u0947 SMS \u092A\u0922\u093C\u0924\u093E \u0939\u0948"
        },
        subtitle: {
          en: "The fake app steals banking OTPs and forwards itself to your contacts.",
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD OTP \u0C95\u0CA6\u0CCD\u0CA6\u0CC1 \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0CB8\u0CCD\u0CA8\u0CC7\u0CB9\u0CBF\u0CA4\u0CB0\u0CBF\u0C97\u0CC2 \u0C85\u0CA6\u0CC7 \u0CAB\u0CC8\u0CB2\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u092F\u0939 \u0928\u0915\u0932\u0940 \u0910\u092A \u0906\u092A\u0915\u0947 \u092C\u0948\u0902\u0915 OTP \u091A\u0941\u0930\u093E\u0924\u093E \u0939\u0948 \u0914\u0930 \u0906\u092A\u0915\u0947 \u0938\u092D\u0940 \u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F\u094D\u0938 \u0915\u094B \u092F\u0939\u0940 \u092B\u093E\u0907\u0932 \u092D\u0947\u091C \u0926\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: Installing that .apk grants SMS and notification permissions, quietly sending every bank OTP straight to hackers.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C86 .apk \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE SMS \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA8\u0CCB\u0C9F\u0CBF\u0CAB\u0CBF\u0C95\u0CC7\u0CB6\u0CA8\u0CCD \u0C85\u0CA8\u0CC1\u0CAE\u0CA4\u0CBF \u0CAA\u0CA1\u0CC6\u0CA6\u0CC1 \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD OTP \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u092F\u0939 .apk \u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0915\u0930\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u0947 SMS \u0914\u0930 \u0928\u094B\u091F\u093F\u092B\u093F\u0915\u0947\u0936\u0928 \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u0932\u0947\u0915\u0930 \u0938\u093E\u0930\u0947 \u092C\u0948\u0902\u0915 OTP \u091A\u0941\u092A\u091A\u093E\u092A \u091A\u0941\u0930\u093E \u0932\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "Spyware Steals OTPs \u{1F577}\uFE0F"
      },
      {
        id: "apk-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Cards Are PDF/Images\u2014Never .APK",
          kn: "3. \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD\u200C\u0C97\u0CB3\u0CC1 PDF/\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0\u2014.APK \u0C85\u0CB2\u0CCD\u0CB2",
          hi: "3. \u0915\u093E\u0930\u094D\u0921 PDF/\u092B\u094B\u091F\u094B \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u2014.APK \u0928\u0939\u0940\u0902"
        },
        subtitle: {
          en: "An invitation or bill is never an installable Android app (.apk).",
          kn: "\u0CAE\u0CA6\u0CC1\u0CB5\u0CC6 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C9A\u0CB2\u0CA8\u0CCD \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0CBE\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 .apk \u0CAB\u0CC8\u0CB2\u0CCD \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0936\u093E\u0926\u0940 \u0915\u093E \u0915\u093E\u0930\u094D\u0921, \u092C\u093F\u0932 \u092F\u093E \u091A\u093E\u0932\u093E\u0928 \u0915\u092D\u0940 \u092D\u0940 \u0907\u0902\u0938\u094D\u091F\u0949\u0932 \u0939\u094B\u0928\u0947 \u0935\u093E\u0932\u0940 .apk \u092B\u093E\u0907\u0932 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0940\u0964"
        },
        narration: {
          en: 'Scene 3: Real wedding cards and challans open as PDFs or photos\u2014any file ending in ".apk" on WhatsApp is an Android app installer!',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0C95\u0CBE\u0CB0\u0CCD\u0CA1\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CBF\u0CB2\u0CCD PDF \u0C85\u0CA5\u0CB5\u0CBE \u0CAB\u0CCB\u0C9F\u0CCB \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6; ".apk" \u0C8E\u0C82\u0CA6\u0CC1 \u0C95\u0CCA\u0CA8\u0CC6\u0C97\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CB5 \u0CAB\u0CC8\u0CB2\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6!',
          hi: '\u0926\u0943\u0936\u094D\u092F 3: \u0905\u0938\u0932\u0940 \u0915\u093E\u0930\u094D\u0921 \u092F\u093E \u091A\u093E\u0932\u093E\u0928 PDF \u092F\u093E \u092B\u094B\u091F\u094B \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u2014\u091C\u093F\u0938 \u092B\u093E\u0907\u0932 \u0915\u0947 \u0905\u0902\u0924 \u092E\u0947\u0902 ".apk" \u0939\u094B, \u0935\u0939 \u0916\u0924\u0930\u0928\u093E\u0915 \u0910\u092A \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948!'
        },
        visualProp: "\u{1F6AB} Never Open .APK"
      },
      {
        id: "apk-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Install Only From Official Stores",
          kn: "4. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CB8\u0CCD\u0C9F\u0CCB\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CB9\u0CBE\u0C95\u0CBF",
          hi: "4. \u0915\u0947\u0935\u0932 \u0911\u092B\u093F\u0936\u093F\u092F\u0932 \u0938\u094D\u091F\u094B\u0930 \u0938\u0947 \u0910\u092A \u0921\u093E\u0932\u0947\u0902"
        },
        subtitle: {
          en: 'Keep "Install unknown apps" OFF and delete suspicious .apk files.',
          kn: '\u0CB6\u0C82\u0C95\u0CBF\u0CA4 .apk \u0CAB\u0CC8\u0CB2\u0CCD \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 "Install unknown apps" \u0C86\u0CAB\u0CCD \u0C87\u0CA1\u0CBF.',
          hi: '\u0938\u0902\u0926\u093F\u0917\u094D\u0927 .apk \u092B\u093E\u0907\u0932 \u0924\u0941\u0930\u0902\u0924 \u0921\u093F\u0932\u0940\u091F \u0915\u0930\u0947\u0902 \u0914\u0930 "Install unknown apps" \u092C\u0902\u0926 \u0930\u0916\u0947\u0902\u0964'
        },
        narration: {
          en: 'Scene 4: Never tap ".apk" files in chat apps. Download apps only from Google Play Store or Apple App Store.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C9A\u0CBE\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 ".apk" \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CAC\u0CC7\u0CA1\u0CBF. \u0C95\u0CC7\u0CB5\u0CB2 Play Store \u0CA8\u0CBF\u0C82\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.',
          hi: '\u0926\u0943\u0936\u094D\u092F 4: \u091A\u0948\u091F \u092E\u0947\u0902 \u0906\u0908 ".apk" \u092B\u093E\u0907\u0932 \u0915\u092D\u0940 \u0928 \u0916\u094B\u0932\u0947\u0902\u0964 \u0910\u092A \u0939\u092E\u0947\u0936\u093E Google Play Store \u092F\u093E \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u0938\u094D\u091F\u094B\u0930 \u0938\u0947 \u0939\u0940 \u0921\u093E\u0909\u0928\u0932\u094B\u0921 \u0915\u0930\u0947\u0902\u0964'
        },
        visualProp: "\u2705 Play Protect ON"
      }
    ]
  },
  {
    guideId: "video-public-wifi-juice",
    title: {
      en: "Public Wi-Fi & USB Charging Risks",
      kn: "\u0CAA\u0CAC\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CB5\u0CC8-\u0CAB\u0CC8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 USB \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CBF\u0C82\u0C97\u0CCD \u0C85\u0CAA\u0CBE\u0CAF",
      hi: "\u092A\u092C\u094D\u0932\u093F\u0915 Wi-Fi \u0914\u0930 USB \u091A\u093E\u0930\u094D\u091C\u093F\u0902\u0917 \u0915\u0947 \u0916\u0924\u0930\u0947"
    },
    shortSummary: {
      en: "Stay safe when using airport Wi-Fi or public USB charging ports.",
      kn: "\u0C8F\u0CB0\u0CCD\u200C\u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0CB5\u0CC8-\u0CAB\u0CC8 \u0C85\u0CA5\u0CB5\u0CBE \u0CAA\u0CAC\u0CCD\u0CB2\u0CBF\u0C95\u0CCD USB \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CB0\u0CCD \u0CAC\u0CB3\u0CB8\u0CC1\u0CB5\u0CBE\u0C97 \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF\u0CB0\u0CBF.",
      hi: "\u0938\u094D\u091F\u0947\u0936\u0928 \u092F\u093E \u0915\u0948\u092B\u0947 \u0915\u0947 \u092E\u0941\u092B\u094D\u0924 Wi-Fi \u0914\u0930 \u092A\u092C\u094D\u0932\u093F\u0915 USB \u091A\u093E\u0930\u094D\u091C\u093F\u0902\u0917 \u092A\u094B\u0930\u094D\u091F \u0938\u0947 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0930\u0939\u0947\u0902\u0964"
    },
    accentColor: "#0EA5E9",
    secondaryColor: "#0D9488",
    heroIcon: "\u{1F4E1}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "wifi-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4F6}",
        headline: {
          en: '1. "Free_Airport_WiFi" & Open USB',
          kn: "1. \u0C89\u0C9A\u0CBF\u0CA4 \u0CAA\u0CAC\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CB5\u0CC8-\u0CAB\u0CC8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 USB \u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD",
          hi: '1. "Free_Airport_WiFi" \u0914\u0930 \u092A\u092C\u094D\u0932\u093F\u0915 USB'
        },
        subtitle: {
          en: "You connect to open Wi-Fi or plug straight into a public USB socket.",
          kn: "\u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C87\u0CB2\u0CCD\u0CB2\u0CA6 \u0C89\u0C9A\u0CBF\u0CA4 \u0CB5\u0CC8-\u0CAB\u0CC8 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CBE\u0CB0\u0CCD\u0CB5\u0C9C\u0CA8\u0CBF\u0C95 USB \u0C95\u0CC7\u0CAC\u0CB2\u0CCD \u0CAC\u0CB3\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC0\u0CB0\u0CBF.",
          hi: "\u0906\u092A \u092C\u093F\u0928\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0935\u093E\u0932\u0947 \u092B\u094D\u0930\u0940 Wi-Fi \u092F\u093E \u092A\u092C\u094D\u0932\u093F\u0915 USB \u092A\u094B\u0930\u094D\u091F \u092E\u0947\u0902 \u0938\u0940\u0927\u0947 \u092B\u094B\u0928 \u0932\u0917\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: 'Scene 1: At a caf\xE9 or station, you join an open "Free_WiFi" hotspot or plug your phone straight into a public USB charging port.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB0\u0CC8\u0CB2\u0CCD\u0CB5\u0CC6 \u0CA8\u0CBF\u0CB2\u0CCD\u0CA6\u0CBE\u0CA3 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CC6\u0CAB\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CA4\u0CC6\u0CAF\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6 \u0C89\u0C9A\u0CBF\u0CA4 \u0CB5\u0CC8-\u0CAB\u0CC8 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CBE\u0CB0\u0CCD\u0CB5\u0C9C\u0CA8\u0CBF\u0C95 USB \u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD\u200C\u0C97\u0CC6 \u0CAB\u0CCB\u0CA8\u0CCD \u0CB8\u0C82\u0CAA\u0CB0\u0CCD\u0C95\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC0\u0CB0\u0CBF.",
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u0915\u0948\u092B\u0947 \u092F\u093E \u0938\u094D\u091F\u0947\u0936\u0928 \u092A\u0930 \u0906\u092A \u0916\u0941\u0932\u0947 "Free_WiFi" \u0938\u0947 \u091C\u0941\u0921\u093C\u0924\u0947 \u0939\u0948\u0902 \u092F\u093E \u092A\u092C\u094D\u0932\u093F\u0915 USB \u092A\u094B\u0930\u094D\u091F \u092E\u0947\u0902 \u0938\u0940\u0927\u0947 \u092B\u094B\u0928 \u091A\u093E\u0930\u094D\u091C\u093F\u0902\u0917 \u092A\u0930 \u0932\u0917\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "Free_Public_WiFi \u{1F4F6}"
      },
      {
        id: "wifi-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F575}\uFE0F",
        headline: {
          en: "2. Snooping & Juice-Jacking",
          kn: "2. \u0CA1\u0CC7\u0C9F\u0CBE \u0C95\u0CB3\u0CCD\u0CB3\u0CA4\u0CA8 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C9C\u0CCD\u0CAF\u0CC2\u0CB8\u0CCD-\u0C9C\u0CCD\u0CAF\u0CBE\u0C95\u0CBF\u0C82\u0C97\u0CCD",
          hi: "2. \u0921\u0947\u091F\u093E \u091C\u093E\u0938\u0942\u0938\u0940 \u0914\u0930 \u091C\u0942\u0938-\u091C\u0948\u0915\u093F\u0902\u0917"
        },
        subtitle: {
          en: "Fake hotspots watch unencrypted logins; rigged USB ports push malware.",
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CB5\u0CC8-\u0CAB\u0CC8 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6; USB \u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0CA1\u0CC7\u0C9F\u0CBE \u0C95\u0CA6\u0CBF\u0CAF\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
          hi: "\u0928\u0915\u0932\u0940 \u0939\u0949\u091F\u0938\u094D\u092A\u0949\u091F \u0906\u092A\u0915\u093E \u0932\u0949\u0917\u093F\u0928 \u0926\u0947\u0916 \u0938\u0915\u0924\u093E \u0939\u0948 \u0914\u0930 \u0916\u0930\u093E\u092C USB \u092A\u094B\u0930\u094D\u091F \u0921\u0947\u091F\u093E \u091A\u0941\u0930\u093E \u0938\u0915\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 2: Attackers on the same open network intercept insecure logins, while tampered USB ports can transfer malware ("juice-jacking").',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C85\u0CA6\u0CC7 \u0CA8\u0CC6\u0C9F\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0C95\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CB2\u0CBE\u0C97\u0CBF\u0CA8\u0CCD \u0CB5\u0CBF\u0CB5\u0CB0 \u0C95\u0CA6\u0CBF\u0CAF\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE USB \u0CAE\u0CC2\u0CB2\u0C95 \u0CAE\u0CBE\u0CB2\u0CCD\u200C\u0CB5\u0CC7\u0CB0\u0CCD \u0CB9\u0CBE\u0C95\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u090F\u0915 \u0939\u0940 \u0916\u0941\u0932\u0947 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092A\u0930 \u0939\u0948\u0915\u0930 \u0905\u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u0921\u0947\u091F\u093E \u0926\u0947\u0916 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u091B\u0947\u0921\u093C\u091B\u093E\u0921\u093C \u0915\u093F\u090F \u0917\u090F USB \u092A\u094B\u0930\u094D\u091F \u092E\u0948\u0932\u0935\u0947\u092F\u0930 \u0921\u093E\u0932 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u26A0\uFE0F Data Sniffing"
      },
      {
        id: "wifi-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Avoid Banking on Open Wi-Fi",
          kn: "3. \u0CAA\u0CAC\u0CCD\u0CB2\u0CBF\u0C95\u0CCD \u0CB5\u0CC8-\u0CAB\u0CC8\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CBF\u0C82\u0C97\u0CCD \u0CAC\u0CC7\u0CA1",
          hi: "3. \u092B\u094D\u0930\u0940 Wi-Fi \u092A\u0930 \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0928 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: 'Watch out for "Trust This Computer" pop-ups while charging.',
          kn: '\u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CBF\u0C82\u0C97\u0CCD \u0CB5\u0CC7\u0CB3\u0CC6 "Allow Data Transfer" \u0CAA\u0CBE\u0CAA\u0CCD-\u0C85\u0CAA\u0CCD \u0CAC\u0C82\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA4\u0CC6\u0C97\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF.',
          hi: '\u091A\u093E\u0930\u094D\u091C\u093F\u0902\u0917 \u0915\u0947 \u0938\u092E\u092F "Allow Data Transfer" \u0915\u093E \u092A\u0949\u092A-\u0905\u092A \u0926\u093F\u0916\u0947 \u0924\u094B \u0924\u0941\u0930\u0902\u0924 \u0915\u0947\u092C\u0932 \u0928\u093F\u0915\u093E\u0932 \u0932\u0947\u0902\u0964'
        },
        narration: {
          en: 'Scene 3: Red flag! If a charging port asks to "Trust device" or "Transfer files," unplug at once, and avoid bank apps on public Wi-Fi.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0! \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CB0\u0CCD \u0CB9\u0CBE\u0C95\u0CBF\u0CA6\u0CBE\u0C97 "Transfer files" \u0C95\u0CC7\u0CB3\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CC7\u0CAC\u0CB2\u0CCD \u0CA4\u0CC6\u0C97\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C89\u0C9A\u0CBF\u0CA4 \u0CB5\u0CC8-\u0CAB\u0CC8\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CBF\u0C82\u0C97\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF.',
          hi: '\u0926\u0943\u0936\u094D\u092F 3: \u0938\u093E\u0935\u0927\u093E\u0928! \u091A\u093E\u0930\u094D\u091C\u093F\u0902\u0917 \u092A\u094B\u0930\u094D\u091F \u092A\u0930 "Transfer files" \u092A\u0942\u091B\u0947 \u0924\u094B \u0924\u0941\u0930\u0902\u0924 \u0915\u0947\u092C\u0932 \u0939\u091F\u093E\u090F\u0902 \u0914\u0930 \u092A\u092C\u094D\u0932\u093F\u0915 Wi-Fi \u092A\u0930 \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0910\u092A \u0928 \u091A\u0932\u093E\u090F\u0902\u0964'
        },
        visualProp: "\u{1F6AB} Trust This PC?"
      },
      {
        id: "wifi-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Use Mobile Data & Own Power Brick",
          kn: "4. \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CA1\u0CC7\u0C9F\u0CBE \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB8\u0CCD\u0CB5\u0C82\u0CA4 \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CB0\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF",
          hi: "4. \u092E\u094B\u092C\u093E\u0907\u0932 \u0921\u0947\u091F\u093E \u0914\u0930 \u0905\u092A\u0928\u093E \u091A\u093E\u0930\u094D\u091C\u0930 \u0907\u0938\u094D\u0924\u0947\u092E\u093E\u0932 \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Switch to 4G/5G for payments and plug into AC wall sockets or power banks.",
          kn: "\u0CAA\u0CBE\u0CB5\u0CA4\u0CBF\u0C97\u0CC6 \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CA1\u0CC7\u0C9F\u0CBE \u0CAC\u0CB3\u0CB8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CB5\u0CB0\u0CCD \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CCD\u0CB5\u0C82\u0CA4 \u0C85\u0CA1\u0CBE\u0CAA\u0CCD\u0C9F\u0CB0\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF.",
          hi: "\u092A\u0947\u092E\u0947\u0902\u091F \u0915\u0947 \u0932\u093F\u090F \u092E\u094B\u092C\u093E\u0907\u0932 \u0921\u0947\u091F\u093E \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u092A\u0928\u093E \u092A\u093E\u0935\u0930 \u092C\u0948\u0902\u0915 \u092F\u093E \u0935\u0949\u0932 \u090F\u0921\u0949\u092A\u094D\u091F\u0930 \u0932\u0917\u093E\u090F\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Use your own cellular data for banking, carry a power bank or wall adapter, and turn off auto-join Wi-Fi.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB9\u0CA3\u0C95\u0CBE\u0CB8\u0CC1 \u0C95\u0CC6\u0CB2\u0CB8\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE\u0CA6\u0CC7 \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CA1\u0CC7\u0C9F\u0CBE \u0CAC\u0CB3\u0CB8\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CB5\u0CB0\u0CCD \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CCD\u0CB5\u0C82\u0CA4 \u0C9A\u0CBE\u0CB0\u0CCD\u0C9C\u0CB0\u0CCD \u0C87\u0C9F\u0CCD\u0C9F\u0CC1\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0915\u0947 \u0932\u093F\u090F \u0939\u092E\u0947\u0936\u093E \u0905\u092A\u0928\u093E \u092E\u094B\u092C\u093E\u0907\u0932 \u0921\u0947\u091F\u093E \u091A\u0941\u0928\u0947\u0902 \u0914\u0930 \u092A\u092C\u094D\u0932\u093F\u0915 \u091C\u0917\u0939\u094B\u0902 \u092A\u0930 \u0916\u0941\u0926 \u0915\u093E \u092A\u093E\u0935\u0930 \u092C\u0948\u0902\u0915 \u092F\u093E \u091A\u093E\u0930\u094D\u091C\u0930 \u0907\u0938\u094D\u0924\u0947\u092E\u093E\u0932 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Mobile 5G + Own Plug"
      }
    ]
  },
  {
    guideId: "video-crypto-rugpull",
    title: {
      en: 'Fake Investment & "Double Money" Apps',
      kn: '\u0CA8\u0C95\u0CB2\u0CBF \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 "\u0CB9\u0CA3 \u0CA1\u0CAC\u0CB2\u0CCD" \u0C86\u0CCD\u0CAF\u0CAA\u0CCD',
      hi: '\u0928\u0915\u0932\u0940 \u0928\u093F\u0935\u0947\u0936 \u0914\u0930 "\u092A\u0948\u0938\u0947 \u0921\u092C\u0932" \u0910\u092A'
    },
    shortSummary: {
      en: "Why guaranteed 30% weekly stock or crypto returns are fake dashboards.",
      kn: "\u0CB5\u0CBE\u0CB0\u0C95\u0CCD\u0C95\u0CC6 30% \u0C97\u0CCD\u0CAF\u0CBE\u0CB0\u0C82\u0C9F\u0CBF \u0CB2\u0CBE\u0CAD \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0C9F\u0CCD\u0CB0\u0CC7\u0CA1\u0CBF\u0C82\u0C97\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0.",
      hi: "\u0939\u0930 \u0939\u092B\u094D\u0924\u0947 30% \u092A\u0915\u094D\u0915\u0947 \u092E\u0941\u0928\u093E\u092B\u0947 \u0915\u093E \u091D\u093E\u0902\u0938\u093E \u0926\u0947\u0928\u0947 \u0935\u093E\u0932\u0947 \u0928\u0915\u0932\u0940 \u091F\u094D\u0930\u0947\u0921\u093F\u0902\u0917 \u0910\u092A \u0915\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902\u0964"
    },
    accentColor: "#10B981",
    secondaryColor: "#0284C7",
    heroIcon: "\u{1F4CA}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "inv-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4C8}",
        headline: {
          en: '1. "Guaranteed 25% Weekly Profit"',
          kn: '1. "\u0CB5\u0CBE\u0CB0\u0C95\u0CCD\u0C95\u0CC6 25% \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD" \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CC1',
          hi: '1. "\u0939\u0930 \u0939\u092B\u094D\u0924\u0947 25% \u092A\u0915\u094D\u0915\u093E \u092E\u0941\u0928\u093E\u092B\u093E"'
        },
        subtitle: {
          en: "VIP WhatsApp trading groups promise insider stock or crypto tips.",
          kn: "VIP \u0CB5\u0CBE\u0C9F\u0CCD\u0CB8\u0CBE\u0CAA\u0CCD \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CB6\u0CC7\u0CB0\u0CCD \u0CAE\u0CBE\u0CB0\u0CC1\u0C95\u0C9F\u0CCD\u0C9F\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CCD\u0CB0\u0CBF\u0CAA\u0CCD\u0C9F\u0CCB \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD\u0CA6 \u0C86\u0CAE\u0CBF\u0CB7.",
          hi: "VIP \u0935\u094D\u0939\u093E\u091F\u094D\u0938\u090F\u092A \u091F\u094D\u0930\u0947\u0921\u093F\u0902\u0917 \u0917\u094D\u0930\u0941\u092A \u092E\u0947\u0902 \u0936\u0947\u092F\u0930 \u092F\u093E \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B \u0938\u0947 \u092A\u0915\u094D\u0915\u0940 \u0915\u092E\u093E\u0908 \u0915\u093E \u0926\u093E\u0935\u093E \u0939\u094B\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 1: A social ad drops you into a "VIP Trading Group" where mentors promise guaranteed 25% weekly profits on a special app.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB8\u0CCB\u0CB6\u0CBF\u0CAF\u0CB2\u0CCD \u0CAE\u0CC0\u0CA1\u0CBF\u0CAF\u0CBE \u0C9C\u0CBE\u0CB9\u0CC0\u0CB0\u0CBE\u0CA4\u0CBF\u0CA8 \u0CAE\u0CC2\u0CB2\u0C95 "VIP \u0C9F\u0CCD\u0CB0\u0CC7\u0CA1\u0CBF\u0C82\u0C97\u0CCD \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD" \u0CB8\u0CC7\u0CB0\u0CBF\u0CB8\u0CBF \u0CB5\u0CBE\u0CB0\u0C95\u0CCD\u0C95\u0CC6 25% \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD \u0C95\u0CCA\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CA8\u0C82\u0CAC\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u090F\u0915 \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u0906\u092A\u0915\u094B "VIP \u091F\u094D\u0930\u0947\u0921\u093F\u0902\u0917 \u0917\u094D\u0930\u0941\u092A" \u092E\u0947\u0902 \u0932\u0947 \u091C\u093E\u0924\u093E \u0939\u0948 \u091C\u0939\u093E\u0902 \u0939\u0930 \u0939\u092B\u094D\u0924\u0947 25% \u092A\u0915\u094D\u0915\u0947 \u092E\u0941\u0928\u093E\u092B\u0947 \u0915\u093E \u0935\u093E\u0926\u093E \u0915\u093F\u092F\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964'
        },
        visualProp: "+25% Guaranteed! \u{1F4C8}"
      },
      {
        id: "inv-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F9CA}",
        headline: {
          en: "2. Fake Profits Rise, Withdrawals Fail",
          kn: "2. \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CBE\u0CAD \u0C8F\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6, \u0CB9\u0CA3 \u0CAC\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "2. \u0928\u0915\u0932\u0940 \u092E\u0941\u0928\u093E\u092B\u093E \u0926\u093F\u0916\u0924\u093E \u0939\u0948, \u0928\u093F\u0915\u093E\u0938\u0940 \u092C\u0902\u0926"
        },
        subtitle: {
          en: 'Screen numbers climb, then they demand 20% "tax" before withdrawal.',
          kn: "\u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB2\u0CBE\u0CAD \u0C95\u0C82\u0CA1\u0CB0\u0CC2 \u0CB9\u0CA3 \u0CA4\u0CC6\u0C97\u0CC6\u0CAF\u0CB2\u0CC1 20% \u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0CB8\u0CCD \u0C95\u0C9F\u0CCD\u0C9F\u0CB2\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: '\u0938\u094D\u0915\u094D\u0930\u0940\u0928 \u092A\u0930 \u092C\u0921\u093C\u093E \u092E\u0941\u0928\u093E\u092B\u093E \u0926\u093F\u0916\u0924\u093E \u0939\u0948, \u092A\u0930 \u092A\u0948\u0938\u0947 \u0928\u093F\u0915\u093E\u0932\u0928\u0947 \u092A\u0930 20% "\u091F\u0948\u0915\u094D\u0938" \u092E\u093E\u0902\u0917\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        narration: {
          en: 'Scene 2: The fake app shows your \u20B950,000 growing into \u20B93 lakhs\u2014but when you withdraw, they block it and demand "tax fees."',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u20B950,000 \u0CB9\u0CA3 \u20B93 \u0CB2\u0C95\u0CCD\u0CB7 \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CB5\u0C82\u0CA4\u0CC6 \u0CA8\u0C95\u0CB2\u0CBF \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6; \u0C86\u0CA6\u0CB0\u0CC6 \u0CB5\u0CBF\u0CA4\u0CCD\u200C\u0CA1\u0CCD\u0CB0\u0CBE \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 "\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0CB8\u0CCD" \u0C95\u0C9F\u0CCD\u0C9F\u0CB2\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF \u0CAE\u0CCB\u0CB8 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 2: \u0928\u0915\u0932\u0940 \u0910\u092A \u092E\u0947\u0902 \u20B950,000 \u092C\u0922\u093C\u0915\u0930 \u20B93 \u0932\u093E\u0916 \u0926\u093F\u0916\u0924\u0947 \u0939\u0948\u0902, \u0932\u0947\u0915\u093F\u0928 \u0928\u093F\u0915\u093E\u0932\u0928\u0947 \u0915\u0940 \u0915\u094B\u0936\u093F\u0936 \u092A\u0930 \u0935\u0947 "\u091F\u0948\u0915\u094D\u0938" \u0915\u0947 \u0928\u093E\u092E \u092A\u0930 \u0914\u0930 \u092A\u0948\u0938\u0947 \u092E\u093E\u0902\u0917\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "Pay 20% Tax to Withdraw"
      },
      {
        id: "inv-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. No Market Guarantees Fixed Gains",
          kn: "3. \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CAE\u0CBE\u0CB0\u0CC1\u0C95\u0C9F\u0CCD\u0C9F\u0CC6 \u0C96\u0C9A\u0CBF\u0CA4 \u0CB2\u0CBE\u0CAD \u0C95\u0CCA\u0CA1\u0CA6\u0CC1",
          hi: "3. \u0915\u094B\u0908 \u092D\u0940 \u092E\u093E\u0930\u094D\u0915\u0947\u091F \u092A\u0915\u094D\u0915\u093E \u092E\u0941\u0928\u093E\u092B\u093E \u0928\u0939\u0940\u0902 \u0926\u0947\u0924\u093E"
        },
        subtitle: {
          en: "Unregistered apps and deposits into random personal bank accounts.",
          kn: "SEBI \u0CA8\u0CCB\u0C82\u0CA6\u0CA3\u0CBF \u0C87\u0CB2\u0CCD\u0CB2\u0CA6 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CB9\u0CA3 \u0CB9\u0CBE\u0C95\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1.",
          hi: "SEBI \u0938\u0947 \u0917\u0948\u0930-\u092A\u0902\u091C\u0940\u0915\u0943\u0924 \u0910\u092A \u0914\u0930 \u0905\u0928\u091C\u093E\u0928 \u092A\u0930\u094D\u0938\u0928\u0932 \u092C\u0948\u0902\u0915 \u0916\u093E\u0924\u094B\u0902 \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u092E\u0902\u0917\u093E\u0928\u093E\u0964"
        },
        narration: {
          en: "Scene 3: Real investments carry risk and never pay guaranteed returns, nor do regulated brokers take deposits in personal accounts.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0C97\u0CCD\u0CAF\u0CBE\u0CB0\u0C82\u0C9F\u0CBF \u0CB2\u0CBE\u0CAD \u0C87\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CB0\u0CCB\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CB5\u0CC8\u0CAF\u0C95\u0CCD\u0CA4\u0CBF\u0C95 \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0905\u0938\u0932\u0940 \u0928\u093F\u0935\u0947\u0936 \u092E\u0947\u0902 \u092A\u0915\u094D\u0915\u093E \u092E\u0941\u0928\u093E\u092B\u093E \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E \u0914\u0930 \u0928 \u0939\u0940 \u0905\u0938\u0932\u0940 \u092C\u094D\u0930\u094B\u0915\u0930 \u0905\u0928\u091C\u093E\u0928 \u092A\u0930\u094D\u0938\u0928\u0932 \u0916\u093E\u0924\u094B\u0902 \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u091C\u092E\u093E \u0915\u0930\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "\u{1F6AB} Unregistered Broker"
      },
      {
        id: "inv-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Verify SEBI Registration First",
          kn: "4. \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 SEBI \u0CA8\u0CCB\u0C82\u0CA6\u0CA3\u0CBF \u0CAA\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CBF",
          hi: "4. \u092A\u0939\u0932\u0947 SEBI \u0930\u091C\u093F\u0938\u094D\u091F\u094D\u0930\u0947\u0936\u0928 \u091C\u093E\u0902\u091A\u0947\u0902"
        },
        subtitle: {
          en: "Invest only through SEBI-registered brokers and official platforms.",
          kn: "SEBI \u0CA8\u0CCB\u0C82\u0CA6\u0CBE\u0CAF\u0CBF\u0CA4 \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CB0\u0CCB\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3 \u0CAE\u0CC2\u0CB2\u0C95 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0915\u0947\u0935\u0932 SEBI-\u092A\u0902\u091C\u0940\u0915\u0943\u0924 \u092C\u094D\u0930\u094B\u0915\u0930 \u0914\u0930 \u0906\u0927\u093F\u0915\u093E\u0930\u093F\u0915 \u092A\u094D\u0932\u0947\u091F\u092B\u0949\u0930\u094D\u092E \u0915\u0947 \u091C\u093C\u0930\u093F\u090F \u0939\u0940 \u0928\u093F\u0935\u0947\u0936 \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Walk away from guaranteed-return chat groups and verify every broker on the official SEBI website before investing.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C97\u0CCD\u0CAF\u0CBE\u0CB0\u0C82\u0C9F\u0CBF \u0CB2\u0CBE\u0CAD \u0CB9\u0CC7\u0CB3\u0CC1\u0CB5 \u0C97\u0CCD\u0CB0\u0CC2\u0CAA\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB9\u0CC2\u0CA1\u0CBF\u0C95\u0CC6\u0C97\u0CC2 \u0CAE\u0CC1\u0CA8\u0CCD\u0CA8 SEBI \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0917\u093E\u0930\u0902\u091F\u0940\u0921 \u0930\u093F\u091F\u0930\u094D\u0928 \u0935\u093E\u0932\u0947 \u0917\u094D\u0930\u0941\u092A\u094D\u0938 \u0938\u0947 \u0926\u0942\u0930 \u0930\u0939\u0947\u0902 \u0914\u0930 \u0928\u093F\u0935\u0947\u0936 \u0938\u0947 \u092A\u0939\u0932\u0947 SEBI \u0915\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u092A\u0930 \u092C\u094D\u0930\u094B\u0915\u0930 \u0915\u0940 \u091C\u093E\u0902\u091A \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 SEBI Verified Only"
      }
    ]
  },
  {
    guideId: "video-loan-app-extortion",
    title: {
      en: "Illegal Instant Loan App Blackmail",
      kn: "\u0C85\u0C95\u0CCD\u0CB0\u0CAE \u0C87\u0CA8\u0CCD\u200C\u0CB8\u0CCD\u0C9F\u0C82\u0C9F\u0CCD \u0CB2\u0CCB\u0CA8\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAC\u0CCD\u0CB2\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u200C\u0CAE\u0CC7\u0CB2\u0CCD",
      hi: "\u0905\u0935\u0948\u0927 \u0907\u0902\u0938\u094D\u091F\u0947\u0902\u091F \u0932\u094B\u0928 \u0910\u092A \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932"
    },
    shortSummary: {
      en: "Avoid 7-day loan apps that steal contacts and gallery photos.",
      kn: "\u0CAB\u0CCB\u0CA8\u0CCD \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAB\u0CCB\u0C9F\u0CCB \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 7-\u0CA6\u0CBF\u0CA8\u0CA6 \u0CB2\u0CCB\u0CA8\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF.",
      hi: "\u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F\u094D\u0938 \u0914\u0930 \u092B\u094B\u091F\u094B \u091A\u0941\u0930\u093E\u0915\u0930 \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947 7-\u0926\u093F\u0928 \u0915\u0947 \u0932\u094B\u0928 \u0910\u092A \u0938\u0947 \u092C\u091A\u0947\u0902\u0964"
    },
    accentColor: "#BE123C",
    secondaryColor: "#9333EA",
    heroIcon: "\u{1F4B8}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "loan-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u26A1",
        headline: {
          en: '1. "Instant Cash in 5 Minutes\u2014No Docs"',
          kn: '1. "5 \u0CA8\u0CBF\u0CAE\u0CBF\u0CB7\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CBE\u0CB2\u2014\u0CA6\u0CBE\u0C96\u0CB2\u0CC6 \u0CAC\u0CC7\u0CA1"',
          hi: '1. "5 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0932\u094B\u0928\u2014\u092C\u093F\u0928\u093E \u0915\u093E\u0917\u091C\u093C\u093E\u0924"'
        },
        subtitle: {
          en: "An unknown loan app asks for Contacts, Camera, and Gallery access.",
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CCB\u0CA8\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD, \u0C95\u0CCD\u0CAF\u0CBE\u0CAE\u0CC6\u0CB0\u0CBE \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C97\u0CCD\u0CAF\u0CBE\u0CB2\u0CB0\u0CBF \u0C85\u0CA8\u0CC1\u0CAE\u0CA4\u0CBF \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u090F\u0915 \u0905\u0928\u091C\u093E\u0928 \u0932\u094B\u0928 \u0910\u092A \u0906\u092A\u0938\u0947 Contacts, Camera \u0914\u0930 Gallery \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 1: An advertisement promises quick cash in 5 minutes without paperwork\u2014if you install their app and allow full contacts and photo access.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CA6\u0CBE\u0C96\u0CB2\u0CC6\u0C97\u0CB3\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 5 \u0CA8\u0CBF\u0CAE\u0CBF\u0CB7\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB8\u0CBE\u0CB2 \u0CA8\u0CC0\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CB9\u0CC7\u0CB3\u0CBF \u0CAB\u0CCB\u0CA8\u0CCD \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAB\u0CCB\u0C9F\u0CCB \u0C85\u0CA8\u0CC1\u0CAE\u0CA4\u0CBF \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u092C\u093F\u0928\u093E \u0915\u093E\u0917\u091C\u093C \u0915\u0947 5 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0932\u094B\u0928 \u0915\u093E \u0935\u093E\u0926\u093E \u0915\u0930\u0924\u093E \u0939\u0948 \u0914\u0930 \u0910\u092A \u092E\u0947\u0902 Contacts \u0935 Photos \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964"
        },
        visualProp: "Allow Contacts & Gallery?"
      },
      {
        id: "loan-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F608}",
        headline: {
          en: "2. 7-Day Harassment & Extortion",
          kn: "2. 7-\u0CA6\u0CBF\u0CA8\u0CA6 \u0CAC\u0CA1\u0CCD\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0C95\u0CB0\u0CC6",
          hi: "2. 7-\u0926\u093F\u0928 \u092E\u0947\u0902 \u0935\u0938\u0942\u0932\u0940 \u0914\u0930 \u0927\u092E\u0915\u0940"
        },
        subtitle: {
          en: "They charge crazy interest and threaten to message your family.",
          kn: "\u0CAD\u0CBE\u0CB0\u0CBF \u0CAC\u0CA1\u0CCD\u0CA1\u0CBF \u0C95\u0CC7\u0CB3\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6\u0CB5\u0CB0\u0CBF\u0C97\u0CC6 \u0C95\u0CC6\u0C9F\u0CCD\u0C9F \u0CAE\u0CC6\u0CB8\u0CC7\u0C9C\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CB9\u0CC6\u0CA6\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u092E\u0928\u092E\u093E\u0928\u093E \u092C\u094D\u092F\u093E\u091C \u092E\u093E\u0902\u0917\u0915\u0930 \u0935\u0947 \u0906\u092A\u0915\u0947 \u0930\u093F\u0936\u094D\u0924\u0947\u0926\u093E\u0930\u094B\u0902 \u0915\u094B \u092B\u0930\u094D\u091C\u0940 \u092B\u094B\u091F\u094B \u092D\u0947\u091C\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 2: You receive less than half the loan and, within 7 days, recovery agents threaten to send fake edited images to your contacts.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C85\u0CB0\u0CCD\u0CA7\u0CA6\u0CB7\u0CCD\u0C9F\u0CC1 \u0CB9\u0CA3 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C95\u0CCA\u0C9F\u0CCD\u0C9F\u0CC1 7 \u0CA6\u0CBF\u0CA8\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CA6\u0CC1\u0CAA\u0CCD\u0CAA\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CA8\u0C95\u0CB2\u0CBF \u0CAB\u0CCB\u0C9F\u0CCB \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CBE\u0C97\u0CBF \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0906\u0927\u0940 \u0930\u0915\u092E \u0926\u0947\u0915\u0930 7 \u0926\u093F\u0928 \u092E\u0947\u0902 \u0939\u0940 \u0926\u094B\u0917\u0941\u0928\u093E \u092A\u0948\u0938\u093E \u092E\u093E\u0902\u0917\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0906\u092A\u0915\u0947 \u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F\u094D\u0938 \u0915\u094B \u092C\u0926\u0928\u093E\u092E \u0915\u0930\u0928\u0947 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "Harassment Calls \u{1F4F5}"
      },
      {
        id: "loan-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. RBI Banks Never Take Contacts",
          kn: "3. \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "3. \u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F\u094D\u0938 \u0928\u0939\u0940\u0902 \u0932\u0947\u0924\u0947"
        },
        subtitle: {
          en: "No genuine RBI-regulated lender scrapes your gallery or demands 7-day payback.",
          kn: "RBI \u0CAE\u0CBE\u0CA8\u0CCD\u0CAF\u0CA4\u0CC6 \u0CAA\u0CA1\u0CC6\u0CA6 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB8\u0CBE\u0CB2\u0CA6\u0CBE\u0CA4\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C97\u0CCD\u0CAF\u0CBE\u0CB2\u0CB0\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "RBI \u0938\u0947 \u092E\u093E\u0928\u094D\u092F\u0924\u093E \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0915\u094B\u0908 \u092D\u0940 \u092C\u0948\u0902\u0915 \u0906\u092A\u0915\u0940 \u0917\u0948\u0932\u0930\u0940 \u092F\u093E \u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F \u0932\u093F\u0938\u094D\u091F \u0928\u0939\u0940\u0902 \u0932\u0947\u0924\u093E\u0964"
        },
        narration: {
          en: "Scene 3: Remember! RBI-licensed lenders never ask to read your contact list or gallery photos, and never harass your friends.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CA1\u0CBF! RBI \u0C85\u0CA8\u0CC1\u0CAE\u0CCB\u0CA6\u0CBF\u0CA4 \u0CB8\u0C82\u0CB8\u0CCD\u0CA5\u0CC6\u0C97\u0CB3\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C95\u0CBE\u0C82\u0C9F\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0C9F\u0CCD \u0CB2\u0CBF\u0CB8\u0CCD\u0C9F\u0CCD \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CCD\u0CAF\u0CBE\u0CB2\u0CB0\u0CBF \u0C85\u0CA8\u0CC1\u0CAE\u0CA4\u0CBF \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u092F\u093E\u0926 \u0930\u0916\u0947\u0902! RBI \u0938\u0947 \u0930\u091C\u093F\u0938\u094D\u091F\u0930\u094D\u0921 \u0938\u0902\u0938\u094D\u0925\u093E\u090F\u0902 \u0915\u092D\u0940 \u0906\u092A\u0915\u0940 \u0915\u0949\u0928\u094D\u091F\u0948\u0915\u094D\u091F \u0932\u093F\u0938\u094D\u091F \u092F\u093E \u0917\u0948\u0932\u0930\u0940 \u092B\u094B\u091F\u094B \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u0940\u0902\u0964"
        },
        visualProp: "\u{1F6AB} No RBI NBFC Name"
      },
      {
        id: "loan-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Borrow Only From RBI-Listed Banks",
          kn: "4. RBI \u0CAA\u0C9F\u0CCD\u0C9F\u0CBF\u0CAF \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CB8\u0CBE\u0CB2 \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF",
          hi: "4. \u0915\u0947\u0935\u0932 RBI-\u092E\u093E\u0928\u094D\u092F\u0924\u093E \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u092C\u0948\u0902\u0915 \u0938\u0947 \u0932\u094B\u0928 \u0932\u0947\u0902"
        },
        subtitle: {
          en: "Check RBI NBFC list first; report extortion immediately on 1930.",
          kn: "\u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 RBI NBFC \u0CAA\u0C9F\u0CCD\u0C9F\u0CBF \u0CA8\u0CCB\u0CA1\u0CBF; \u0CAC\u0CC6\u0CA6\u0CB0\u0CBF\u0C95\u0CC6 \u0CAC\u0C82\u0CA6\u0CB0\u0CC6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 1930 \u0C97\u0CC6 \u0CA6\u0CC2\u0CB0\u0CC1 \u0C95\u0CCA\u0CA1\u0CBF.",
          hi: "\u092A\u0939\u0932\u0947 RBI NBFC \u0932\u093F\u0938\u094D\u091F \u091C\u093E\u0902\u091A\u0947\u0902; \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932 \u0939\u094B\u0928\u0947 \u092A\u0930 \u0921\u0930\u0947\u0902 \u0928\u0939\u0940\u0902, \u0924\u0941\u0930\u0902\u0924 1930 \u092A\u0930 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Borrow strictly from verified banks or RBI-registered NBFCs, and if blackmailed, do not pay\u2014report on cybercrime.gov.in or 1930.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0C85\u0CA7\u0CBF\u0C95\u0CC3\u0CA4 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0CB8\u0CBE\u0CB2 \u0CAA\u0CA1\u0CC6\u0CAF\u0CBF\u0CB0\u0CBF. \u0CAC\u0CCD\u0CB2\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u200C\u0CAE\u0CC7\u0CB2\u0CCD \u0C8E\u0CA6\u0CC1\u0CB0\u0CBE\u0CA6\u0CB0\u0CC6 \u0CB9\u0CC6\u0CA6\u0CB0\u0CA6\u0CC6 1930 \u0C97\u0CC6 \u0CA6\u0CC2\u0CB0\u0CC1 \u0CA8\u0CC0\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0939\u092E\u0947\u0936\u093E \u0905\u0938\u0932\u0940 \u092C\u0948\u0902\u0915 \u092F\u093E RBI-\u0930\u091C\u093F\u0938\u094D\u091F\u0930\u094D\u0921 NBFC \u0938\u0947 \u0939\u0940 \u0932\u094B\u0928 \u0932\u0947\u0902 \u0914\u0930 \u092C\u094D\u0932\u0948\u0915\u092E\u0947\u0932 \u0939\u094B\u0928\u0947 \u092A\u0930 \u0924\u0941\u0930\u0902\u0924 1930 \u092A\u0930 \u0936\u093F\u0915\u093E\u092F\u0924 \u0926\u0930\u094D\u091C \u0915\u0930\u093E\u090F\u0902\u0964"
        },
        visualProp: "\u2705 RBI Verified + 1930"
      }
    ]
  },
  {
    guideId: "video-rental-deposit-fraud",
    title: {
      en: "Fake House Rental & Token Scams",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CAE\u0CA8\u0CC6 \u0CAC\u0CBE\u0CA1\u0CBF\u0C97\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C9F\u0CCB\u0C95\u0CA8\u0CCD \u0CB9\u0CA3 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6",
      hi: "\u0928\u0915\u0932\u0940 \u092E\u0915\u093E\u0928 \u0915\u093F\u0930\u093E\u092F\u093E \u0914\u0930 \u091F\u094B\u0915\u0928 \u0938\u094D\u0915\u0948\u092E"
    },
    shortSummary: {
      en: 'Why paying a "visit pass" or token advance before seeing a flat is a trap.',
      kn: '\u0CAE\u0CA8\u0CC6 \u0CA8\u0CCB\u0CA1\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC7 "\u0CB5\u0CBF\u0C9C\u0CBF\u0C9F\u0CCD \u0CAA\u0CBE\u0CB8\u0CCD" \u0C85\u0CA5\u0CB5\u0CBE \u0C9F\u0CCB\u0C95\u0CA8\u0CCD \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD\u0C9F\u0CC1\u0CB5 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6 \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF.',
      hi: '\u0918\u0930 \u0926\u0947\u0916\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 "\u0935\u093F\u091C\u093F\u091F \u092A\u093E\u0938" \u092F\u093E \u091F\u094B\u0915\u0928 \u090F\u0921\u0935\u093E\u0902\u0938 \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0947 \u0915\u093F\u0930\u093E\u090F \u0915\u0947 \u0920\u0917\u094B\u0902 \u0915\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902\u0964'
    },
    accentColor: "#0D9488",
    secondaryColor: "#D97706",
    heroIcon: "\u{1F3E0}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "rent-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F3E2}",
        headline: {
          en: "1. Luxury Flat at Half the Rent",
          kn: "1. \u0C85\u0CB0\u0CCD\u0CA7 \u0CAC\u0CBE\u0CA1\u0CBF\u0C97\u0CC6\u0C97\u0CC6 \u0C90\u0CB7\u0CBE\u0CB0\u0CBE\u0CAE\u0CBF \u0CAE\u0CA8\u0CC6",
          hi: "1. \u0906\u0927\u0947 \u0915\u093F\u0930\u093E\u090F \u092A\u0930 \u0936\u093E\u0928\u0926\u093E\u0930 \u092B\u094D\u0932\u0948\u091F"
        },
        subtitle: {
          en: 'Fake landlord claims 5 other people want it\u2014"Pay \u20B92,000 to hold it!"',
          kn: '"\u0C87\u0CA8\u0CCD\u0CA8\u0CC2 5 \u0C9C\u0CA8 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CCD\u0CA6\u0CBE\u0CB0\u0CC6\u2014\u0CAE\u0CA8\u0CC6 \u0CA8\u0CCB\u0CA1\u0CB2\u0CC1 \u20B92,000 \u0CAA\u0CBE\u0CB8\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CBF" \u0C8E\u0CA8\u0CCD\u0CA8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '"5 \u0914\u0930 \u0932\u094B\u0917 \u0932\u093E\u0907\u0928 \u092E\u0947\u0902 \u0939\u0948\u0902\u2014\u092B\u094D\u0932\u0948\u091F \u0926\u0947\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u20B92,000 \u091F\u094B\u0915\u0928 \u092D\u0947\u091C\u0947\u0902!"'
        },
        narration: {
          en: 'Scene 1: A listing shows a gorgeous furnished flat at half price. On call, the fake owner asks for a \u20B92,000 "society gate pass" before showing it.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C85\u0CB0\u0CCD\u0CA7 \u0CAC\u0CC6\u0CB2\u0CC6\u0C97\u0CC6 \u0CB8\u0CC1\u0C82\u0CA6\u0CB0 \u0CAE\u0CA8\u0CC6\u0CAF \u0CAB\u0CCB\u0C9F\u0CCB \u0CB9\u0CBE\u0C95\u0CBF, \u0CAE\u0CA8\u0CC6 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC7 "\u0C97\u0CC7\u0C9F\u0CCD \u0CAA\u0CBE\u0CB8\u0CCD" \u0C85\u0CA5\u0CB5\u0CBE "\u0C9F\u0CCB\u0C95\u0CA8\u0CCD" \u0C8E\u0C82\u0CA6\u0CC1 \u20B92,000 \u0C95\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u0915\u092E \u0915\u093F\u0930\u093E\u090F \u092A\u0930 \u0936\u093E\u0928\u0926\u093E\u0930 \u092B\u094D\u0932\u0948\u091F \u0926\u093F\u0916\u093E\u0915\u0930 \u0928\u0915\u0932\u0940 \u092E\u093E\u0932\u093F\u0915 \u0918\u0930 \u0926\u093F\u0916\u093E\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 "\u0917\u0947\u091F \u092A\u093E\u0938" \u092F\u093E "\u092C\u0941\u0915\u093F\u0902\u0917 \u091F\u094B\u0915\u0928" \u0915\u0947 \u20B92,000 \u092E\u093E\u0902\u0917\u0924\u093E \u0939\u0948\u0964'
        },
        visualProp: "2BHK \u20B99,000/mo \u{1F3E0}"
      },
      {
        id: "rent-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4F5}",
        headline: {
          en: "2. Pay Before Visit, Owner Vanishes",
          kn: "2. \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0CB8\u0CCD\u0CB5\u0CBF\u0C9A\u0CCD \u0C86\u0CAB\u0CCD",
          hi: "2. \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0924\u0947 \u0939\u0940 \u0928\u0902\u092C\u0930 \u092C\u0902\u0926"
        },
        subtitle: {
          en: "After you transfer token money, the agent blocks your number.",
          kn: "\u0C9F\u0CCB\u0C95\u0CA8\u0CCD \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA8\u0C95\u0CB2\u0CBF \u0CAE\u0CBE\u0CB2\u0CC0\u0C95 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0CAC\u0CCD\u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: "\u091F\u094B\u0915\u0928 \u0915\u0947 \u092A\u0948\u0938\u0947 \u091F\u094D\u0930\u093E\u0902\u0938\u092B\u0930 \u0915\u0930\u0924\u0947 \u0939\u0940 \u0928\u0915\u0932\u0940 \u090F\u091C\u0947\u0902\u091F \u0906\u092A\u0915\u093E \u0928\u0902\u092C\u0930 \u092C\u094D\u0932\u0949\u0915 \u0915\u0930 \u0926\u0947\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: "Scene 2: As soon as you send the gate-pass or token UPI, the phone switches off and the apartment security says no such flat exists.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA8\u0CC0\u0CB5\u0CC1 UPI \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CAB\u0CCB\u0CA8\u0CCD \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6; \u0C85\u0CB2\u0CCD\u0CB2\u0CBF\u0C97\u0CC6 \u0CB9\u0CCB\u0CA6\u0CB0\u0CC6 \u0C85\u0C82\u0CA4\u0CB9 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CAE\u0CA8\u0CC6 \u0C96\u0CBE\u0CB2\u0CBF \u0C87\u0CB2\u0CCD\u0CB2 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA4\u0CBF\u0CB3\u0CBF\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: UPI \u0915\u0930\u0924\u0947 \u0939\u0940 \u092B\u094B\u0928 \u092C\u0902\u0926 \u0939\u094B \u091C\u093E\u0924\u093E \u0939\u0948 \u0914\u0930 \u0938\u094B\u0938\u093E\u0907\u091F\u0940 \u091C\u093E\u0928\u0947 \u092A\u0930 \u092A\u0924\u093E \u091A\u0932\u0924\u093E \u0939\u0948 \u0915\u093F \u0910\u0938\u093E \u0915\u094B\u0908 \u092B\u094D\u0932\u0948\u091F \u0915\u093F\u0930\u093E\u090F \u092A\u0930 \u0939\u0948 \u0939\u0940 \u0928\u0939\u0940\u0902\u0964"
        },
        visualProp: "Blocked! -\u20B92,000"
      },
      {
        id: "rent-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Real Landlords Never Charge to Visit",
          kn: "3. \u0CAE\u0CA8\u0CC6 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C87\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2",
          hi: "3. \u0918\u0930 \u0926\u093F\u0916\u093E\u0928\u0947 \u0915\u0940 \u0915\u094B\u0908 \u092B\u0940\u0938 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0940"
        },
        subtitle: {
          en: "Stolen hotel photos, fake ID cards, and upfront gate-pass demands.",
          kn: "\u0C85\u0C82\u0CA4\u0CB0\u0CCD\u0C9C\u0CBE\u0CB2\u0CA6\u0CBF\u0C82\u0CA6 \u0CA4\u0CC6\u0C97\u0CC6\u0CA6 \u0CAB\u0CCB\u0C9F\u0CCB \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAE\u0CA8\u0CC6 \u0CA8\u0CCB\u0CA1\u0CC1\u0CB5 \u0CAE\u0CC1\u0CA8\u0CCD\u0CA8 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0CB5\u0C82\u0C9A\u0CA8\u0CC6.",
          hi: "\u0907\u0902\u091F\u0930\u0928\u0947\u091F \u0938\u0947 \u091A\u0941\u0930\u093E\u0908 \u0917\u0908 \u092B\u094B\u091F\u094B \u0914\u0930 \u0926\u0947\u0916\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u090F\u0921\u0935\u093E\u0902\u0938 \u092E\u093E\u0902\u0917\u0928\u093E \u092A\u0915\u094D\u0915\u093E \u092B\u094D\u0930\u0949\u0921 \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 3: Spot the trap! Real landlords or brokers never charge a refundable "visit card" fee just to unlock the door.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF! \u0CA8\u0CBF\u0C9C\u0CB5\u0CBE\u0CA6 \u0CAE\u0CA8\u0CC6 \u0CAE\u0CBE\u0CB2\u0CC0\u0C95\u0CB0\u0CC1 \u0CAE\u0CA8\u0CC6 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CAE\u0CC1\u0C82\u0C97\u0CA1 \u0CB9\u0CA3 \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CC7\u0C9F\u0CCD \u0CAA\u0CBE\u0CB8\u0CCD \u0CB6\u0CC1\u0CB2\u0CCD\u0C95 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: '\u0926\u0943\u0936\u094D\u092F 3: \u0927\u094D\u092F\u093E\u0928 \u0926\u0947\u0902! \u0905\u0938\u0932\u0940 \u092E\u0915\u093E\u0928 \u092E\u093E\u0932\u093F\u0915 \u092F\u093E \u092C\u094D\u0930\u094B\u0915\u0930 \u0915\u092D\u0940 \u092D\u0940 \u0938\u093F\u0930\u094D\u092B \u0918\u0930 \u0926\u093F\u0916\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0930\u093F\u092B\u0902\u0921\u0947\u092C\u0932 "\u0935\u093F\u091C\u093F\u091F \u0915\u093E\u0930\u094D\u0921" \u0915\u0940 \u092B\u0940\u0938 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u0947\u0964'
        },
        visualProp: "\u{1F6AB} Gate-Pass Fee Scam"
      },
      {
        id: "rent-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Inspect in Person Before Paying",
          kn: "4. \u0CAE\u0CA8\u0CC6 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CA8\u0CCB\u0CA1\u0CBF\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0\u0CB5\u0CC7 \u0CB9\u0CA3 \u0C95\u0CCA\u0CA1\u0CBF",
          hi: "4. \u0916\u0941\u0926 \u0918\u0930 \u0926\u0947\u0916\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u092A\u0948\u0938\u0947 \u0926\u0947\u0902"
        },
        subtitle: {
          en: "Visit the flat, meet the owner, and verify documents first.",
          kn: "\u0CAE\u0CA8\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAE\u0CBE\u0CB2\u0CC0\u0C95\u0CB0 \u0CA6\u0CBE\u0C96\u0CB2\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0\u0CB5\u0CC7 \u0CAC\u0CBE\u0CA1\u0CBF\u0C97\u0CC6 \u0C92\u0CAA\u0CCD\u0CAA\u0C82\u0CA6 \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u092A\u0939\u0932\u0947 \u092B\u094D\u0932\u0948\u091F \u091C\u093E\u0915\u0930 \u0926\u0947\u0916\u0947\u0902, \u092E\u093E\u0932\u093F\u0915 \u0938\u0947 \u092E\u093F\u0932\u0947\u0902 \u0914\u0930 \u0915\u093E\u0917\u091C\u093C\u093E\u0924 \u091C\u093E\u0902\u091A\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u090F\u0921\u0935\u093E\u0902\u0938 \u0926\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Never transfer a single rupee before visiting the flat in person and verifying ownership documents.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CAE\u0CA8\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAD\u0CC7\u0C9F\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0CAE\u0CBE\u0CB2\u0CC0\u0C95\u0CA4\u0CCD\u0CB5\u0CA6 \u0CA6\u0CBE\u0C96\u0CB2\u0CC6 \u0CA8\u0CCB\u0CA1\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0C92\u0C82\u0CA6\u0CC7 \u0C92\u0C82\u0CA6\u0CC1 \u0CB0\u0CC2\u0CAA\u0CBE\u0CAF\u0CBF \u0C95\u0CB3\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u092B\u094D\u0932\u0948\u091F \u0915\u094B \u0916\u0941\u0926 \u091C\u093E\u0915\u0930 \u0926\u0947\u0916\u0947 \u0914\u0930 \u092E\u093E\u0932\u093F\u0915\u093E\u0928\u093E \u0939\u0915 \u0915\u0947 \u0915\u093E\u0917\u091C\u093C\u093E\u0924 \u091C\u093E\u0902\u091A\u0947 \u092C\u093F\u0928\u093E \u0915\u092D\u0940 \u090F\u0915 \u092D\u0940 \u0930\u0941\u092A\u092F\u093E \u090F\u0921\u0935\u093E\u0902\u0938 \u0928 \u092D\u0947\u091C\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Visit First, Pay Later"
      }
    ]
  },
  {
    guideId: "video-olx-qr-buyer",
    title: {
      en: 'Marketplace Seller "Receive QR" Scam',
      kn: '\u0CB9\u0CB3\u0CC6\u0CAF \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0CAE\u0CBE\u0CB0\u0CBE\u0C9F "\u0CB0\u0CBF\u0CB8\u0CC0\u0CB5\u0CCD QR" \u0CB5\u0C82\u0C9A\u0CA8\u0CC6',
      hi: '\u0938\u0947\u0915\u0902\u0921-\u0939\u0948\u0902\u0921 \u092C\u093F\u0915\u094D\u0930\u0940 "\u092A\u0948\u0938\u0947 \u092A\u093E\u090F\u0902 QR" \u0938\u094D\u0915\u0948\u092E'
    },
    shortSummary: {
      en: "How fake buyers on resale apps trick sellers into scanning a pay QR.",
      kn: "\u0CB9\u0CB3\u0CC6\u0CAF \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CB5 \u0CA8\u0CC6\u0CAA\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CAE\u0CBE\u0CB0\u0CBE\u0C9F\u0C97\u0CBE\u0CB0\u0CB0 \u0CB9\u0CA3 \u0C95\u0CA6\u0CBF\u0CAF\u0CC1\u0CB5 QR \u0CB5\u0C82\u0C9A\u0CA8\u0CC6.",
      hi: "\u0938\u093E\u092E\u093E\u0928 \u0916\u0930\u0940\u0926\u0928\u0947 \u0915\u0947 \u092C\u0939\u093E\u0928\u0947 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E\u0913\u0902 \u0938\u0947 \u092A\u0947\u092E\u0947\u0902\u091F QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u093E\u0915\u0930 \u092A\u0948\u0938\u0947 \u0920\u0917\u0928\u0947 \u0915\u093E \u0924\u0930\u0940\u0915\u093E\u0964"
    },
    accentColor: "#F59E0B",
    secondaryColor: "#DC2626",
    heroIcon: "\u{1F6CB}\uFE0F",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "olx-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F6D2}",
        headline: {
          en: "1. Instant Buyer Without Bargaining",
          kn: "1. \u0C9A\u0CCC\u0C95\u0CBE\u0CB8\u0CBF \u0C87\u0CB2\u0CCD\u0CB2\u0CA6\u0CC6 \u0C96\u0CB0\u0CC0\u0CA6\u0CBF\u0CB8\u0CC1\u0CB5 \u0C97\u0CBF\u0CB0\u0CBE\u0C95\u0CBF",
          hi: "1. \u092C\u093F\u0928\u093E \u092E\u094B\u0932\u092D\u093E\u0935 \u0915\u0947 \u0924\u0941\u0930\u0902\u0924 \u0916\u0930\u0940\u0926\u093E\u0930"
        },
        subtitle: {
          en: "You list a sofa or bike online; a buyer agrees instantly and sends a QR.",
          kn: "\u0CA8\u0CC0\u0CB5\u0CC1 \u0CB8\u0CCB\u0CAB\u0CBE \u0C85\u0CA5\u0CB5\u0CBE \u0CAC\u0CC8\u0C95\u0CCD \u0CAE\u0CBE\u0CB0\u0CB2\u0CC1 \u0CB9\u0CBE\u0C95\u0CBF\u0CA6\u0CBE\u0C97 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CB2\u0CC1 \u0C92\u0CAA\u0CCD\u0CAA\u0CBF QR \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0906\u092A \u0911\u0928\u0932\u093E\u0907\u0928 \u0938\u094B\u092B\u093E \u092F\u093E \u092C\u093E\u0907\u0915 \u092C\u0947\u091A\u0928\u0947 \u0915\u094B \u0921\u093E\u0932\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0916\u0930\u0940\u0926\u093E\u0930 \u092C\u093F\u0928\u093E \u092D\u093E\u0935 \u0915\u093F\u090F QR \u092D\u0947\u091C\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 1: You post furniture for sale online. Within minutes, a "buyer" agrees without bargaining and sends a QR code to "receive" advance payment.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CA8\u0CC0\u0CB5\u0CC1 \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0CAE\u0CBE\u0CB0\u0CB2\u0CC1 \u0CAA\u0CCB\u0CB8\u0CCD\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0C95\u0CC6\u0CB2\u0CB5\u0CC7 \u0CA8\u0CBF\u0CAE\u0CBF\u0CB7\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0C97\u0CBF\u0CB0\u0CBE\u0C95\u0CBF \u0C9A\u0CCC\u0C95\u0CBE\u0CB8\u0CBF \u0CAE\u0CBE\u0CA1\u0CA6\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 QR \u0C95\u0CCB\u0CA1\u0CCD \u0C95\u0CB3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CA8\u0CC6.",
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u0911\u0928\u0932\u093E\u0907\u0928 \u0938\u093E\u092E\u093E\u0928 \u092C\u0947\u091A\u0928\u0947 \u0915\u093E \u0935\u093F\u091C\u094D\u091E\u093E\u092A\u0928 \u0921\u093E\u0932\u0924\u0947 \u0939\u0940 \u090F\u0915 "\u0916\u0930\u0940\u0926\u093E\u0930" \u092C\u093F\u0928\u093E \u092E\u094B\u0932\u092D\u093E\u0935 \u0915\u093F\u090F \u090F\u0921\u0935\u093E\u0902\u0938 \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F QR \u0915\u094B\u0921 \u092D\u0947\u091C\u0924\u093E \u0939\u0948\u0964'
        },
        visualProp: "Scan to Receive \u20B98,000"
      },
      {
        id: "olx-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4B8}",
        headline: {
          en: "2. Seller Scans & Loses Money Instead",
          kn: "2. \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6 \u0CAE\u0CBE\u0CB0\u0CBE\u0C9F\u0C97\u0CBE\u0CB0\u0CA8 \u0CB9\u0CA3 \u0C95\u0C9F\u0CCD",
          hi: "2. \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0924\u0947 \u0939\u0940 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E \u0915\u0947 \u092A\u0948\u0938\u0947 \u0915\u091F\u0947"
        },
        subtitle: {
          en: "You enter your UPI PIN thinking cash is coming\u2014and \u20B98,000 is debited.",
          kn: "\u0CB9\u0CA3 \u0CAC\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 UPI \u0CAA\u0CBF\u0CA8\u0CCD \u0CB9\u0CBE\u0C95\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6\u0CB2\u0CC7 \u20B98,000 \u0C95\u0C9F\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u092A\u0948\u0938\u0947 \u0906\u0928\u0947 \u0915\u0940 \u0909\u092E\u094D\u092E\u0940\u0926 \u092E\u0947\u0902 UPI \u092A\u093F\u0928 \u0921\u093E\u0932\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0938\u0947 \u20B98,000 \u0915\u091F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: 'Scene 2: The scammer says "Scan this \u20B91 test QR and type your PIN to receive the \u20B98,000"\u2014draining money straight out of your bank.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: "\u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAA\u0CBF\u0CA8\u0CCD \u0CB9\u0CBE\u0C95\u0CBF" \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0C82\u0CAC\u0CBF\u0CB8\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0CAF\u0CBF\u0C82\u0CA6\u0CB2\u0CC7 \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0CAE\u0CCD\u0CAE \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 \u0C95\u0CB8\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 2: \u0920\u0917 \u0915\u0939\u0924\u093E \u0939\u0948 \u0915\u093F "\u092A\u0948\u0938\u0947 \u0932\u0947\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0915\u0947 \u092A\u093F\u0928 \u0921\u093E\u0932\u0947\u0902"\u2014\u0914\u0930 \u0910\u0938\u093E \u0915\u0930\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u0947 \u0916\u093E\u0924\u0947 \u0938\u0947 \u092A\u0948\u0938\u0947 \u0928\u093F\u0915\u0932 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "-\u20B98,000 Debited! \u{1F4B8}"
      },
      {
        id: "olx-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. QR + PIN Always SENDS Money",
          kn: "3. QR \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 PIN \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0",
          hi: "3. QR \u0914\u0930 PIN \u0938\u093F\u0930\u094D\u092B \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0939\u0948\u0902"
        },
        subtitle: {
          en: "Receiving money NEVER needs scanning a QR code or typing a UPI PIN.",
          kn: "\u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CAF\u0CBE\u0CB0\u0CC2 QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2 \u0C85\u0CA5\u0CB5\u0CBE UPI \u0CAA\u0CBF\u0CA8\u0CCD \u0CB9\u0CBE\u0C95\u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u092D\u0940 QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0928\u0947 \u092F\u093E UPI \u092A\u093F\u0928 \u0921\u093E\u0932\u0928\u0947 \u0915\u0940 \u091C\u0930\u0942\u0930\u0924 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u0940\u0964"
        },
        narration: {
          en: "Scene 3: Golden rule of UPI: entering your PIN or scanning a QR code ONLY sends money out\u2014it can never bring money into your account.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: UPI \u0CA8\u0CBF\u0CAF\u0CAE \u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CA1\u0CBF: QR \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CBF\u0CA8\u0CCD \u0C95\u0CC7\u0CB5\u0CB2 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CB2\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0, \u0CB9\u0CA3 \u0CAA\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CAC\u0CC7\u0C95\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: UPI \u0915\u093E \u0938\u0941\u0928\u0939\u0930\u093E \u0928\u093F\u092F\u092E: QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0928\u093E \u0914\u0930 \u092A\u093F\u0928 \u0921\u093E\u0932\u0928\u093E \u0938\u093F\u0930\u094D\u092B \u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0939\u094B\u0924\u093E \u0939\u0948, \u092A\u0948\u0938\u0947 \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u0928\u0939\u0940\u0902\u0964"
        },
        visualProp: "\u{1F6AB} No PIN to Receive"
      },
      {
        id: "olx-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Meet Locally & Verify Cash/Credit",
          kn: "4. \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAD\u0CC7\u0C9F\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0CB9\u0CA3 \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF",
          hi: "4. \u0906\u092E\u0928\u0947-\u0938\u093E\u092E\u0928\u0947 \u092E\u093F\u0932\u0947\u0902 \u0914\u0930 \u092A\u0947\u092E\u0947\u0902\u091F \u091C\u093E\u0902\u091A\u0947\u0902"
        },
        subtitle: {
          en: "Hand over items in person and check your actual bank balance first.",
          kn: "\u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAD\u0CC7\u0C9F\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0CA8\u0CC0\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0CAC\u0CCD\u0CAF\u0CBE\u0CB2\u0CC6\u0CA8\u0CCD\u0CB8\u0CCD \u0CAC\u0C82\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CA8\u0CCD\u0CA8\u0CC1 \u0C96\u0C9A\u0CBF\u0CA4\u0CAA\u0CA1\u0CBF\u0CB8\u0CBF.",
          hi: "\u0916\u0930\u0940\u0926\u093E\u0930 \u0938\u0947 \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u091C\u0917\u0939 \u092A\u0930 \u092E\u093F\u0932\u0947\u0902 \u0914\u0930 \u0905\u092A\u0928\u0947 \u092C\u0948\u0902\u0915 \u0910\u092A \u092E\u0947\u0902 \u092C\u0948\u0932\u0947\u0902\u0938 \u0906\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u0938\u093E\u092E\u093E\u0928 \u0926\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Only hand over items in a safe public spot and verify credited money inside your own banking app\u2014never scan a buyer\u2019s QR.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB8\u0CC1\u0CB0\u0C95\u0CCD\u0CB7\u0CBF\u0CA4 \u0CB8\u0CCD\u0CA5\u0CB3\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0CC7\u0CB0\u0CB5\u0CBE\u0C97\u0CBF \u0CAD\u0CC7\u0C9F\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C86\u0CCD\u0CAF\u0CAA\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CA3 \u0C9C\u0CAE\u0CC6\u0CAF\u0CBE\u0CA6 \u0CAE\u0CC7\u0CB2\u0CC6\u0CAF\u0CC7 \u0CB5\u0CB8\u0CCD\u0CA4\u0CC1 \u0C95\u0CCA\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0938\u0941\u0930\u0915\u094D\u0937\u093F\u0924 \u091C\u0917\u0939 \u092A\u0930 \u0906\u092E\u0928\u0947-\u0938\u093E\u092E\u0928\u0947 \u092E\u093F\u0932\u0915\u0930 \u0939\u0940 \u0938\u094C\u0926\u093E \u0915\u0930\u0947\u0902 \u0914\u0930 \u0905\u092A\u0928\u0947 \u092C\u0948\u0902\u0915 \u0910\u092A \u092E\u0947\u0902 \u092A\u0948\u0938\u0947 \u0906\u0928\u0947 \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u0938\u093E\u092E\u093E\u0928 \u0926\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Verify Balance Directly"
      }
    ]
  },
  {
    guideId: "video-youtube-live-scam",
    title: {
      en: 'Fake YouTube "Double Crypto" Streams',
      kn: '\u0CA8\u0C95\u0CB2\u0CBF \u0CAF\u0CC2\u0C9F\u0CCD\u0CAF\u0CC2\u0CAC\u0CCD "\u0CA1\u0CAC\u0CB2\u0CCD \u0C95\u0CCD\u0CB0\u0CBF\u0CAA\u0CCD\u0C9F\u0CCB" \u0CB2\u0CC8\u0CB5\u0CCD \u0CB5\u0C82\u0C9A\u0CA8\u0CC6',
      hi: '\u0928\u0915\u0932\u0940 \u092F\u0942\u091F\u094D\u092F\u0942\u092C "\u0921\u092C\u0932 \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B" \u0932\u093E\u0907\u0935 \u0938\u094D\u0915\u0948\u092E'
    },
    shortSummary: {
      en: "Why hijacked YouTube channels broadcast fake celebrity giveaway streams.",
      kn: "\u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6 \u0CAF\u0CC2\u0C9F\u0CCD\u0CAF\u0CC2\u0CAC\u0CCD \u0C9A\u0CBE\u0CA8\u0CC6\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 \u0CA8\u0C95\u0CB2\u0CBF \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0CB2\u0CC8\u0CB5\u0CCD \u0C97\u0CC1\u0CB0\u0CC1\u0CA4\u0CBF\u0CB8\u0CBF.",
      hi: "\u0939\u0948\u0915 \u0939\u0941\u090F \u092F\u0942\u091F\u094D\u092F\u0942\u092C \u091A\u0948\u0928\u0932\u094B\u0902 \u092A\u0930 \u091A\u0932\u0928\u0947 \u0935\u093E\u0932\u0947 \u0928\u0915\u0932\u0940 \u0938\u0947\u0932\u093F\u092C\u094D\u0930\u093F\u091F\u0940 \u0917\u093F\u0935\u0905\u0935\u0947 \u0932\u093E\u0907\u0935 \u0915\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902\u0964"
    },
    accentColor: "#EF4444",
    secondaryColor: "#F59E0B",
    heroIcon: "\u{1F4FA}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "yt-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F3A5}",
        headline: {
          en: "1. Hijacked Channel Shows Fake Live",
          kn: "1. \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6 \u0C9A\u0CBE\u0CA8\u0CC6\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CC8\u0CB5\u0CCD",
          hi: "1. \u0939\u0948\u0915 \u091A\u0948\u0928\u0932 \u092A\u0930 \u0928\u0915\u0932\u0940 \u0932\u093E\u0907\u0935 \u0938\u094D\u091F\u094D\u0930\u0940\u092E"
        },
        subtitle: {
          en: 'A looped celebrity clip displays a QR promising "Send 1, Get 2 Back!"',
          kn: '\u0CB9\u0CB3\u0CC6\u0CAF \u0CB8\u0CC6\u0CB2\u0CC6\u0CAC\u0CCD\u0CB0\u0CBF\u0C9F\u0CBF \u0CB5\u0CC0\u0CA1\u0CBF\u0CAF\u0CCB \u0CB9\u0CBE\u0C95\u0CBF "\u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC6 \u0CA1\u0CAC\u0CB2\u0CCD \u0CB5\u0CBE\u0CAA\u0CB8\u0CCD" QR \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0938\u0947\u0932\u093F\u092C\u094D\u0930\u093F\u091F\u0940 \u0915\u0947 \u092A\u0941\u0930\u093E\u0928\u0947 \u0935\u0940\u0921\u093F\u092F\u094B \u0915\u0947 \u0938\u093E\u0925 \u0938\u094D\u0915\u094D\u0930\u0940\u0928 \u092A\u0930 "\u092A\u0948\u0938\u0947 \u092D\u0947\u091C\u0947\u0902, \u0921\u092C\u0932 \u092A\u093E\u090F\u0902" QR \u0926\u093F\u0916\u093E\u092F\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964'
        },
        narration: {
          en: "Scene 1: Hackers hijack a large YouTube channel, rename it after a tech brand, and loop a video with a QR promising to double any money sent.",
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CA6\u0CCA\u0CA1\u0CCD\u0CA1 \u0CAF\u0CC2\u0C9F\u0CCD\u0CAF\u0CC2\u0CAC\u0CCD \u0C9A\u0CBE\u0CA8\u0CC6\u0CB2\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAA\u0CCD\u0CB0\u0CB8\u0CBF\u0CA6\u0CCD\u0CA7 \u0C95\u0C82\u0CAA\u0CA8\u0CBF\u0CAF \u0CB9\u0CC6\u0CB8\u0CB0\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 "\u0CB9\u0CA3 \u0CA1\u0CAC\u0CB2\u0CCD" QR \u0C95\u0CCB\u0CA1\u0CCD \u0CB2\u0CC8\u0CB5\u0CCD \u0CB9\u0CBE\u0C95\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u0939\u0948\u0915\u0930\u094D\u0938 \u0915\u093F\u0938\u0940 \u092C\u0921\u093C\u0947 \u092F\u0942\u091F\u094D\u092F\u0942\u092C \u091A\u0948\u0928\u0932 \u0915\u094B \u0939\u0948\u0915 \u0915\u0930 \u092C\u094D\u0930\u093E\u0902\u0921 \u0915\u093E \u0928\u093E\u092E \u0921\u093E\u0932\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u092A\u0948\u0938\u0947 \u0921\u092C\u0932 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u093E \u0928\u0915\u0932\u0940 \u0932\u093E\u0907\u0935 \u091A\u0932\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "LIVE: Send 1 -> Get 2 Back"
      },
      {
        id: "yt-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F573}\uFE0F",
        headline: {
          en: "2. Sent Coins Disappear Forever",
          kn: "2. \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB9\u0CA3 \u0CB6\u0CBE\u0CB6\u0CCD\u0CB5\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0CAE\u0CBE\u0CAF",
          hi: "2. \u092D\u0947\u091C\u0947 \u0917\u090F \u092A\u0948\u0938\u0947 \u0939\u092E\u0947\u0936\u093E \u0915\u0947 \u0932\u093F\u090F \u0917\u093E\u092F\u092C"
        },
        subtitle: {
          en: "Once you transfer to the stream\u2019s QR or wallet, nothing comes back.",
          kn: "\u0CB2\u0CC8\u0CB5\u0CCD \u0CB8\u0CCD\u0C95\u0CCD\u0CB0\u0CC0\u0CA8\u0CCD\u200C\u0CA8 QR \u0C97\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0C92\u0C82\u0CA6\u0CC7 \u0C92\u0C82\u0CA6\u0CC1 \u0CAA\u0CC8\u0CB8\u0CC6\u0CAF\u0CC2 \u0CB5\u0CBE\u0CAA\u0CB8\u0CCD \u0CAC\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0938\u094D\u0915\u094D\u0930\u0940\u0928 \u092A\u0930 \u0926\u093F\u090F \u0917\u090F QR \u092A\u0930 \u092A\u0948\u0938\u0947 \u092F\u093E \u0915\u094D\u0930\u093F\u092A\u094D\u091F\u094B \u092D\u0947\u091C\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u090F\u0915 \u0930\u0941\u092A\u092F\u093E \u092D\u0940 \u0935\u093E\u092A\u0938 \u0928\u0939\u0940\u0902 \u0906\u0924\u093E\u0964"
        },
        narration: {
          en: "Scene 2: Victims scan the screen QR thinking a billionaire is hosting a giveaway\u2014and lose their transfer permanently.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0CA6\u0CCA\u0CA1\u0CCD\u0CA1 \u0C95\u0C82\u0CAA\u0CA8\u0CBF \u0C97\u0CBF\u0CB5\u0CCD\u200C\u0C85\u0CB5\u0CC7 \u0C95\u0CCA\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CA8\u0C82\u0CAC\u0CBF \u0CB8\u0CCD\u0C95\u0CCD\u0CAF\u0CBE\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CA6\u0CB5\u0CB0\u0CC1 \u0CA4\u0CAE\u0CCD\u0CAE \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB6\u0CBE\u0CB6\u0CCD\u0CB5\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0C95\u0CB3\u0CC6\u0CA6\u0CC1\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0932\u094B\u0917 \u0905\u0938\u0932\u0940 \u0917\u093F\u0935\u0905\u0935\u0947 \u0938\u092E\u091D\u0915\u0930 \u0938\u094D\u0915\u094D\u0930\u0940\u0928 \u0915\u093E QR \u0938\u094D\u0915\u0948\u0928 \u0915\u0930 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902 \u0914\u0930 \u0905\u092A\u0928\u0947 \u092A\u0948\u0938\u0947 \u0939\u092E\u0947\u0936\u093E \u0915\u0947 \u0932\u093F\u090F \u0916\u094B \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "No Return! \u{1F4B8}"
      },
      {
        id: "yt-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: '3. Disabled Chat & "Double Back" Claim',
          kn: '3. \u0C9A\u0CBE\u0C9F\u0CCD \u0CAC\u0C82\u0CA6\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 "\u0CA1\u0CAC\u0CB2\u0CCD \u0CB2\u0CBE\u0CAD" \u0CAC\u0CB2\u0CC6',
          hi: '3. \u092C\u0902\u0926 \u091A\u0948\u091F \u0914\u0930 "\u0921\u092C\u0932 \u0935\u093E\u092A\u0938\u0940" \u0915\u093E \u0926\u093E\u0935\u093E'
        },
        subtitle: {
          en: "Comments are turned off so real viewers cannot warn you it is a hack.",
          kn: "\u0C9C\u0CA8\u0CB0\u0CC1 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0CA8\u0CC0\u0CA1\u0CA6\u0C82\u0CA4\u0CC6 \u0CB2\u0CC8\u0CB5\u0CCD \u0C9A\u0CBE\u0C9F\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CBE\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0CAC\u0C82\u0CA6\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0932\u094B\u0917 \u0938\u093E\u0935\u0927\u093E\u0928 \u0928 \u0915\u0930 \u0938\u0915\u0947\u0902, \u0907\u0938\u0932\u093F\u090F \u0932\u093E\u0907\u0935 \u091A\u0948\u091F \u0914\u0930 \u0915\u092E\u0947\u0902\u091F\u094D\u0938 \u092C\u0902\u0926 \u0930\u0916\u0947 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 3: Notice the clues: live chat is turned off or bot-only, and nobody on Earth doubles money sent to a public QR code.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF: \u0CB2\u0CC8\u0CB5\u0CCD \u0C9A\u0CBE\u0C9F\u0CCD \u0CAC\u0C82\u0CA6\u0CCD \u0C86\u0C97\u0CBF\u0CB0\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAF\u0CBE\u0CB0\u0CC2 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB9\u0CA3\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA1\u0CAC\u0CB2\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CB5\u0CBE\u0CAA\u0CB8\u0CCD \u0C95\u0CCA\u0CA1\u0CC1\u0CB5\u0CC1\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2.",
          hi: "\u0926\u0943\u0936\u094D\u092F 3: \u0938\u0902\u0915\u0947\u0924 \u092A\u0939\u091A\u093E\u0928\u0947\u0902: \u0932\u093E\u0907\u0935 \u091A\u0948\u091F \u092C\u0902\u0926 \u0939\u094B\u0924\u0940 \u0939\u0948 \u0914\u0930 \u0926\u0941\u0928\u093F\u092F\u093E \u092E\u0947\u0902 \u0915\u094B\u0908 \u092D\u0940 \u0915\u093F\u0938\u0940 QR \u092A\u0930 \u092D\u0947\u091C\u0947 \u092A\u0948\u0938\u0947 \u0915\u094B \u0921\u092C\u0932 \u0915\u0930\u0915\u0947 \u0935\u093E\u092A\u0938 \u0928\u0939\u0940\u0902 \u0915\u0930\u0924\u093E\u0964"
        },
        visualProp: "\u{1F6AB} Chat Disabled + AI Clip"
      },
      {
        id: "yt-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: '4. Ignore "Send-to-Double" & Report',
          kn: "4. \u0CA1\u0CAC\u0CB2\u0CCD \u0C86\u0CAB\u0CB0\u0CCD \u0CA8\u0C82\u0CAC\u0CAC\u0CC7\u0CA1\u0CBF, \u0CB0\u0CBF\u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u0910\u0938\u0947 \u0921\u092C\u0932 \u0911\u092B\u0930 \u0938\u0947 \u092C\u091A\u0947\u0902 \u0914\u0930 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: 'Report fraudulent livestreams and never transfer money to "verify" prizes.',
          kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CB2\u0CC8\u0CB5\u0CCD \u0CB8\u0CCD\u0C9F\u0CCD\u0CB0\u0CC0\u0CAE\u0CCD \u0CB0\u0CBF\u0CAA\u0CCB\u0CB0\u0CCD\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CB9\u0CC1\u0CAE\u0CBE\u0CA8\u0C95\u0CCD\u0C95\u0CC6 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF.",
          hi: "\u092B\u0930\u094D\u091C\u0940 \u0932\u093E\u0907\u0935 \u0938\u094D\u091F\u094D\u0930\u0940\u092E \u0915\u0940 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902 \u0914\u0930 \u0907\u0928\u093E\u092E \u092A\u093E\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0915\u092D\u0940 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Never send money or crypto expecting double back. Report hijacked livestreams using the platform\u2019s Report button.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CB9\u0CA3 \u0CA1\u0CAC\u0CB2\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0C8E\u0C82\u0CA6\u0CBF\u0C97\u0CC2 \u0CB9\u0CA3 \u0C95\u0CB3\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF. \u0CAF\u0CC2\u0C9F\u0CCD\u0CAF\u0CC2\u0CAC\u0CCD Report \u0CAC\u0C9F\u0CA8\u0CCD \u0C92\u0CA4\u0CCD\u0CA4\u0CBF \u0CA6\u0CC2\u0CB0\u0CC1 \u0CA8\u0CC0\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0926\u094B\u0917\u0941\u0928\u0947 \u092A\u0948\u0938\u0947 \u0915\u0947 \u0932\u093E\u0932\u091A \u092E\u0947\u0902 \u0915\u092D\u0940 \u092A\u0948\u0938\u0947 \u0928 \u092D\u0947\u091C\u0947\u0902\u0964 \u0910\u0938\u0947 \u0939\u0948\u0915 \u0915\u093F\u090F \u0917\u090F \u0932\u093E\u0907\u0935 \u0938\u094D\u091F\u094D\u0930\u0940\u092E \u0915\u094B \u0924\u0941\u0930\u0902\u0924 \u0930\u093F\u092A\u094B\u0930\u094D\u091F \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Report Scam Stream"
      }
    ]
  },
  {
    guideId: "video-password-reuse",
    title: {
      en: "Reused Passwords & Credential Leaks",
      kn: "\u0C92\u0C82\u0CA6\u0CC7 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CB0\u0CC1\u0CAC\u0CB3\u0C95\u0CC6\u0CAF \u0C85\u0CAA\u0CBE\u0CAF",
      hi: "\u090F\u0915 \u0939\u0940 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0928\u0947 \u0915\u093E \u0916\u0924\u0930\u093E"
    },
    shortSummary: {
      en: "How one leaked shopping password lets hackers unlock your bank & email.",
      kn: "\u0C92\u0C82\u0CA6\u0CC1 \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CB8\u0CCB\u0CB0\u0CBF\u0C95\u0CC6\u0CAF\u0CBE\u0CA6\u0CB0\u0CC6 \u0C89\u0CB3\u0CBF\u0CA6 \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CC1 \u0CB9\u0CC7\u0C97\u0CC6 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
      hi: "\u090F\u0915 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0932\u0940\u0915 \u0939\u094B\u0928\u0947 \u0938\u0947 \u0906\u092A\u0915\u0947 \u092C\u0948\u0902\u0915 \u0914\u0930 \u0908\u092E\u0947\u0932 \u0924\u0915 \u0915\u0948\u0938\u0947 \u0939\u0948\u0915 \u0939\u094B \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    accentColor: "#6366F1",
    secondaryColor: "#06B6D4",
    heroIcon: "\u{1F510}",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "pwd-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F511}",
        headline: {
          en: "1. Same Password Everywhere",
          kn: "1. \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC2 \u0C92\u0C82\u0CA6\u0CC7 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD",
          hi: "1. \u0939\u0930 \u0905\u0915\u093E\u0909\u0902\u091F \u0915\u0947 \u0932\u093F\u090F \u090F\u0915 \u0939\u0940 \u092A\u093E\u0938\u0935\u0930\u094D\u0921"
        },
        subtitle: {
          en: 'Using "Rohan@1998" for a random forum, email, and banking app.',
          kn: "\u0CB8\u0CBE\u0CAE\u0CBE\u0CA8\u0CCD\u0CAF \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD, \u0C87\u0CAE\u0CC7\u0CB2\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C8E\u0CB2\u0CCD\u0CB2\u0CA6\u0C95\u0CCD\u0C95\u0CC2 \u0C92\u0C82\u0CA6\u0CC7 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CB3\u0CB8\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1.",
          hi: "\u0915\u093F\u0938\u0940 \u0906\u092E \u0938\u093E\u0907\u091F, \u0908\u092E\u0947\u0932 \u0914\u0930 \u092C\u0948\u0902\u0915\u093F\u0902\u0917 \u0910\u092A\u2014\u0938\u092C\u0915\u0947 \u0932\u093F\u090F \u090F\u0915 \u0939\u0940 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0930\u0916\u0928\u093E\u0964"
        },
        narration: {
          en: "Scene 1: Many people use the exact same easy password across dozens of shopping sites, games, social media, and email.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u0C85\u0CA8\u0CC7\u0C95\u0CB0\u0CC1 \u0CB6\u0CBE\u0CAA\u0CBF\u0C82\u0C97\u0CCD, \u0C97\u0CC7\u0CAE\u0CCD, \u0C87\u0CAE\u0CC7\u0CB2\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0C92\u0C82\u0CA6\u0CC7 \u0CB8\u0CC1\u0CB2\u0CAD\u0CA6 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CB3\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 1: \u092C\u0939\u0941\u0924 \u0938\u0947 \u0932\u094B\u0917 \u0936\u0949\u092A\u093F\u0902\u0917, \u0917\u0947\u092E, \u0938\u094B\u0936\u0932 \u092E\u0940\u0921\u093F\u092F\u093E \u0914\u0930 \u0908\u092E\u0947\u0932 \u0938\u092D\u0940 \u092A\u0930 \u090F\u0915 \u0939\u0940 \u0906\u0938\u093E\u0928 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0907\u0938\u094D\u0924\u0947\u092E\u093E\u0932 \u0915\u0930\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "1 Password = 10 Apps \u{1F511}"
      },
      {
        id: "pwd-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F4A5}",
        headline: {
          en: "2. One Breach Unlocks All Accounts",
          kn: "2. \u0C92\u0C82\u0CA6\u0CC1 \u0CB8\u0CCB\u0CB0\u0CBF\u0C95\u0CC6\u0CAF\u0CBF\u0C82\u0CA6 \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0C96\u0CBE\u0CA4\u0CC6 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD",
          hi: "2. \u090F\u0915 \u0921\u0947\u091F\u093E \u0932\u0940\u0915 \u0938\u0947 \u0938\u093E\u0930\u0947 \u0916\u093E\u0924\u0947 \u0939\u0948\u0915"
        },
        subtitle: {
          en: "Bots test leaked passwords across your email, Instagram, and wallets.",
          kn: "\u0C92\u0C82\u0CA6\u0CC1 \u0CB8\u0CC8\u0C9F\u0CCD \u0CA1\u0CC7\u0C9F\u0CBE \u0CB8\u0CCB\u0CB0\u0CBF\u0C95\u0CC6\u0CAF\u0CBE\u0CA6\u0CB0\u0CC6 \u0CAC\u0CBE\u0C9F\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C89\u0CB3\u0CBF\u0CA6 \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: "\u090F\u0915 \u0938\u093E\u0907\u091F \u0915\u093E \u0921\u0947\u091F\u093E \u0932\u0940\u0915 \u0939\u094B\u0924\u0947 \u0939\u0940 \u092C\u0949\u091F\u094D\u0938 \u0935\u0939\u0940 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0906\u092A\u0915\u0947 \u0908\u092E\u0947\u0932 \u0914\u0930 \u092C\u0948\u0902\u0915 \u092A\u0930 \u0906\u091C\u093C\u092E\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 2: When one small website gets breached, automated bots try that exact email and password on your main inbox and payment apps.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C92\u0C82\u0CA6\u0CC1 \u0CB8\u0CA3\u0CCD\u0CA3 \u0CB5\u0CC6\u0CAC\u0CCD\u200C\u0CB8\u0CC8\u0C9F\u0CCD \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0CA6\u0CB0\u0CC2 \u0CB8\u0CBE\u0C95\u0CC1, \u0C86 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAC\u0CB3\u0CB8\u0CBF \u0C95\u0CB3\u0CCD\u0CB3\u0CB0\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C87\u0CAE\u0CC7\u0CB2\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAA\u0CBE\u0CB5\u0CA4\u0CBF \u0C86\u0CCD\u0CAF\u0CAA\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u0915\u093F\u0938\u0940 \u091B\u094B\u091F\u0940 \u0935\u0947\u092C\u0938\u093E\u0907\u091F \u0915\u093E \u0921\u0947\u091F\u093E \u0932\u0940\u0915 \u0939\u094B\u0928\u0947 \u092A\u0930 \u0911\u091F\u094B\u092E\u0947\u091F\u0947\u0921 \u092C\u0949\u091F \u0935\u0939\u0940 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0906\u092A\u0915\u0947 \u092E\u0941\u0916\u094D\u092F \u0908\u092E\u0947\u0932 \u0914\u0930 \u0935\u0949\u0932\u0947\u091F \u092A\u0930 \u091A\u0932\u093E \u0926\u0947\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        visualProp: "Domino Account Breach \u{1F4A5}"
      },
      {
        id: "pwd-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Weak Words & Birthdays Are Easy",
          kn: "3. \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CA6 \u0CA6\u0CBF\u0CA8\u0CBE\u0C82\u0C95 \u0C85\u0CAA\u0CBE\u0CAF",
          hi: "3. \u0928\u093E\u092E \u0914\u0930 \u091C\u0928\u094D\u092E\u0924\u093F\u0925\u093F \u092C\u0947\u0939\u0926 \u0915\u092E\u091C\u094B\u0930 \u0939\u0948\u0902"
        },
        subtitle: {
          en: 'Short passwords with names or "1234" crack in seconds.',
          kn: '\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1, \u0CAE\u0CCA\u0CAC\u0CC8\u0CB2\u0CCD \u0CA8\u0C82\u0CAC\u0CB0\u0CCD \u0C85\u0CA5\u0CB5\u0CBE "1234" \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C95\u0CCD\u0CB7\u0CA3\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.',
          hi: '\u0928\u093E\u092E, \u091C\u0928\u094D\u092E\u0926\u093F\u0928 \u092F\u093E "1234" \u0935\u093E\u0932\u0947 \u091B\u094B\u091F\u0947 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0915\u0941\u091B \u0939\u0940 \u0938\u0947\u0915\u0902\u0921 \u092E\u0947\u0902 \u091F\u0942\u091F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        narration: {
          en: 'Scene 3: Reused passwords, names, phone numbers, and "123456" are the easiest targets for credential-stuffing attacks.',
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: \u0CAA\u0CC1\u0CA8\u0CB0\u0CBE\u0CB5\u0CB0\u0CCD\u0CA4\u0CBF\u0CA4 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD\u200C\u0C97\u0CB3\u0CC1, \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C9C\u0CA8\u0CCD\u0CAE\u0CA6\u0CBF\u0CA8\u0CBE\u0C82\u0C95\u0C97\u0CB3\u0CC1 \u0CB9\u0CCD\u0CAF\u0CBE\u0C95\u0CB0\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CB8\u0CC1\u0CB2\u0CAD\u0CA6 \u0CA4\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: '\u0926\u0943\u0936\u094D\u092F 3: \u090F\u0915 \u091C\u0948\u0938\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921, \u0928\u093E\u092E, \u092B\u094B\u0928 \u0928\u0902\u092C\u0930 \u092F\u093E "123456" \u0939\u0948\u0915\u0930\u094D\u0938 \u0915\u0947 \u0932\u093F\u090F \u0938\u092C\u0938\u0947 \u0906\u0938\u093E\u0928 \u0928\u093F\u0936\u093E\u0928\u093E \u0939\u094B\u0924\u0947 \u0939\u0948\u0902\u0964'
        },
        visualProp: "\u{1F6AB} Name@1234 Reused"
      },
      {
        id: "pwd-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Unique Passphrases + 2FA",
          kn: "4. \u0CAA\u0CCD\u0CB0\u0CA4\u0CCD\u0CAF\u0CC7\u0C95 \u0CAC\u0CB2\u0CB5\u0CBE\u0CA6 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD + 2FA",
          hi: "4. \u0905\u0932\u0917 \u092E\u091C\u092C\u0942\u0924 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 + 2FA \u0932\u0917\u093E\u090F\u0902"
        },
        subtitle: {
          en: "Use unique 12+ character passphrases and enable 2FA on email & bank.",
          kn: "\u0CAA\u0CCD\u0CB0\u0CA4\u0CBF \u0CAE\u0CC1\u0C96\u0CCD\u0CAF \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CC6 \u0CAC\u0CC7\u0CB0\u0CC6 12+ \u0C85\u0C95\u0CCD\u0CB7\u0CB0\u0C97\u0CB3 \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 2FA \u0CAC\u0CB3\u0CB8\u0CBF.",
          hi: "\u0908\u092E\u0947\u0932 \u0935 \u092C\u0948\u0902\u0915 \u0915\u0947 \u0932\u093F\u090F \u0905\u0932\u0917 12+ \u0905\u0915\u094D\u0937\u0930\u094B\u0902 \u0915\u093E \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0914\u0930 2FA \u0939\u092E\u0947\u0936\u093E \u091A\u093E\u0932\u0942 \u0930\u0916\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Give your email and bank unique, long passphrases\u2014use a trusted password manager and turn on 2FA everywhere.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0C87\u0CAE\u0CC7\u0CB2\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C82\u0C95\u0CCD \u0C96\u0CBE\u0CA4\u0CC6\u0C97\u0CB3\u0CBF\u0C97\u0CC6 \u0CAC\u0CC7\u0CB0\u0CC6 \u0CAC\u0CC7\u0CB0\u0CC6\u0CAF\u0CBE\u0CA6 \u0C89\u0CA6\u0CCD\u0CA6\u0CA8\u0CC6\u0CAF \u0CAA\u0CBE\u0CB8\u0CCD\u200C\u0CB5\u0CB0\u0CCD\u0CA1\u0CCD \u0C87\u0C9F\u0CCD\u0C9F\u0CC1 2FA \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0905\u092A\u0928\u0947 \u0908\u092E\u0947\u0932 \u0914\u0930 \u092C\u0948\u0902\u0915 \u0916\u093E\u0924\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0905\u0932\u0917 \u0914\u0930 \u0932\u0902\u092C\u0947 \u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0930\u0916\u0947\u0902 \u0924\u0925\u093E \u0939\u0930 \u091C\u0917\u0939 2FA \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u091A\u093E\u0932\u0942 \u0915\u0930\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Unique Pass + 2FA"
      }
    ]
  },
  {
    guideId: "video-ransomware-phishing",
    title: {
      en: "Fake Invoice Attachments & Ransomware",
      kn: "\u0CA8\u0C95\u0CB2\u0CBF \u0CAC\u0CBF\u0CB2\u0CCD \u0C85\u0C9F\u0CCD\u0CAF\u0CBE\u0C9A\u0CCD\u200C\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB0\u0CBE\u0CA8\u0CCD\u0CB8\u0CAE\u0CCD\u200C\u0CB5\u0CC7\u0CB0\u0CCD",
      hi: "\u0928\u0915\u0932\u0940 \u092C\u093F\u0932 \u0905\u091F\u0948\u091A\u092E\u0947\u0902\u091F \u0914\u0930 \u0930\u0948\u0928\u0938\u092E\u0935\u0947\u092F\u0930 \u0916\u0924\u0930\u093E"
    },
    shortSummary: {
      en: "How suspicious email zip/doc attachments lock your files for ransom.",
      kn: "\u0CB6\u0C82\u0C95\u0CBF\u0CA4 \u0C87\u0CAE\u0CC7\u0CB2\u0CCD .zip \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0CB0\u0CCB \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C95\u0C82\u0CAA\u0CCD\u0CAF\u0CC2\u0C9F\u0CB0\u0CCD \u0CB2\u0CBE\u0C95\u0CCD \u0CAE\u0CBE\u0CA1\u0CC1\u0CB5 \u0CAC\u0C97\u0CC6.",
      hi: "\u0938\u0902\u0926\u093F\u0917\u094D\u0927 \u0908\u092E\u0947\u0932 \u0905\u091F\u0948\u091A\u092E\u0947\u0902\u091F (.zip/.exe) \u0915\u0948\u0938\u0947 \u0906\u092A\u0915\u0940 \u092B\u093E\u0907\u0932\u0947\u0902 \u0932\u0949\u0915 \u0915\u0930 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964"
    },
    accentColor: "#0F766E",
    secondaryColor: "#DC2626",
    heroIcon: "\u{1F5C2}\uFE0F",
    totalDurationLabel: "0:28",
    scenes: [
      {
        id: "ransom-1",
        stage: "lure",
        durationSec: 7,
        badgeEmoji: "\u{1F4E7}",
        headline: {
          en: '1. Urgent "Overdue_Invoice.zip" Email',
          kn: '1. \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 "Overdue_Invoice.zip" \u0C87\u0CAE\u0CC7\u0CB2\u0CCD',
          hi: '1. \u091C\u0930\u0942\u0930\u0940 "Overdue_Invoice.zip" \u0908\u092E\u0947\u0932'
        },
        subtitle: {
          en: "An unknown sender warns of legal action unless you open the file.",
          kn: "\u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0C87\u0CAE\u0CC7\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF \u0C95\u0CBE\u0CA8\u0CC2\u0CA8\u0CC1 \u0C95\u0CCD\u0CB0\u0CAE\u0CA6 \u0CAD\u0CAF \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CBF \u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CB2\u0CC1 \u0CB9\u0CC7\u0CB3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.",
          hi: "\u0905\u0928\u091C\u093E\u0928 \u0908\u092E\u0947\u0932 \u0915\u093E\u0928\u0942\u0928\u0940 \u0915\u093E\u0930\u094D\u0930\u0935\u093E\u0908 \u0915\u0940 \u0927\u092E\u0915\u0940 \u0926\u0947\u0915\u0930 \u092B\u093E\u0907\u0932 \u0916\u094B\u0932\u0928\u0947 \u0915\u094B \u0915\u0939\u0924\u093E \u0939\u0948\u0964"
        },
        narration: {
          en: 'Scene 1: An urgent email claims an unpaid \u20B945,000 invoice is attached as a ".zip" or macro document and threatens legal penalties.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 1: \u20B945,000 \u0CAC\u0CBE\u0C95\u0CBF \u0CAC\u0CBF\u0CB2\u0CCD \u0C87\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0CAD\u0CAF \u0CB9\u0CC1\u0C9F\u0CCD\u0C9F\u0CBF\u0CB8\u0CBF \u0C87\u0CAE\u0CC7\u0CB2\u0CCD\u200C\u0CA8\u0CB2\u0CCD\u0CB2\u0CBF\u0CB0\u0CC1\u0CB5 ".zip" \u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CC1\u0CB5\u0C82\u0CA4\u0CC6 \u0CAA\u0CCD\u0CB0\u0C9A\u0CCB\u0CA6\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBE\u0CB0\u0CC6.',
          hi: '\u0926\u0943\u0936\u094D\u092F 1: \u090F\u0915 \u0908\u092E\u0947\u0932 \u20B945,000 \u0915\u0947 \u092C\u0915\u093E\u092F\u093E \u092C\u093F\u0932 \u0915\u093E \u0921\u0930 \u0926\u093F\u0916\u093E\u0915\u0930 \u0909\u0938\u092E\u0947\u0902 \u0932\u0917\u0940 ".zip" \u092B\u093E\u0907\u0932 \u0916\u094B\u0932\u0928\u0947 \u0915\u094B \u0915\u0939\u0924\u093E \u0939\u0948\u0964'
        },
        visualProp: "\u{1F4E7} Invoice_2026.zip.exe"
      },
      {
        id: "ransom-2",
        stage: "trap",
        durationSec: 7,
        badgeEmoji: "\u{1F512}",
        headline: {
          en: "2. Files Encrypted & Locked for Ransom",
          kn: "2. \u0C8E\u0CB2\u0CCD\u0CB2\u0CBE \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0CB2\u0CBE\u0C95\u0CCD, \u0CB9\u0CA3\u0C95\u0CCD\u0C95\u0CC6 \u0CAC\u0CC7\u0CA1\u0CBF\u0C95\u0CC6",
          hi: "2. \u0938\u092D\u0940 \u092B\u093E\u0907\u0932\u0947\u0902 \u0932\u0949\u0915 \u0914\u0930 \u092B\u093F\u0930\u094C\u0924\u0940 \u0915\u0940 \u092E\u093E\u0902\u0917"
        },
        subtitle: {
          en: "Opening the hidden script scrambles photos and study/work files.",
          kn: "\u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0C82\u0CAA\u0CCD\u0CAF\u0CC2\u0C9F\u0CB0\u0CCD \u0CAB\u0CCB\u0C9F\u0CCB \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA6\u0CBE\u0C96\u0CB2\u0CC6\u0C97\u0CB3\u0CC1 \u0CB2\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6.",
          hi: "\u092B\u093E\u0907\u0932 \u0916\u094B\u0932\u0924\u0947 \u0939\u0940 \u0915\u0902\u092A\u094D\u092F\u0942\u091F\u0930 \u0915\u0940 \u0938\u092D\u0940 \u092B\u094B\u091F\u094B \u0914\u0930 \u091C\u0930\u0942\u0930\u0940 \u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u0932\u0949\u0915 \u0939\u094B \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964"
        },
        narration: {
          en: "Scene 2: Running that hidden program encrypts all photos, assignments, and documents, showing a screen demanding ransom to unlock them.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 2: \u0C86 \u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CA6 \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAB\u0CCB\u0C9F\u0CCB \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CA6\u0CBE\u0C96\u0CB2\u0CC6\u0C97\u0CB3\u0CC6\u0CB2\u0CCD\u0CB2 \u0CB2\u0CBE\u0C95\u0CCD \u0C86\u0C97\u0CBF, \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CB2\u0CC1 \u0CB9\u0CA3 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAA\u0CB0\u0CA6\u0CC6 \u0C95\u0CBE\u0CA3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CA6\u0CC6.",
          hi: "\u0926\u0943\u0936\u094D\u092F 2: \u091B\u093F\u092A\u093E \u092A\u094D\u0930\u094B\u0917\u094D\u0930\u093E\u092E \u091A\u0932\u0924\u0947 \u0939\u0940 \u0906\u092A\u0915\u0940 \u0938\u093E\u0930\u0940 \u092B\u094B\u091F\u094B \u0914\u0930 \u092B\u093E\u0907\u0932\u0947\u0902 \u0932\u0949\u0915 \u0939\u094B \u091C\u093E\u0924\u0940 \u0939\u0948\u0902 \u0914\u0930 \u0916\u094B\u0932\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u092B\u093F\u0930\u094C\u0924\u0940 \u092E\u093E\u0902\u0917\u0940 \u091C\u093E\u0924\u0940 \u0939\u0948\u0964"
        },
        visualProp: "Files Locked! Pay Ransom"
      },
      {
        id: "ransom-3",
        stage: "spotlight",
        durationSec: 7,
        badgeEmoji: "\u{1F50D}",
        headline: {
          en: "3. Watch Double Extensions & Macros",
          kn: "3. \u0CA1\u0CAC\u0CB2\u0CCD \u0CAB\u0CC8\u0CB2\u0CCD \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CBF",
          hi: "3. \u0921\u092C\u0932 \u090F\u0915\u094D\u0938\u091F\u0947\u0902\u0936\u0928 \u0914\u0930 \u092E\u0948\u0915\u094D\u0930\u094B \u092A\u0939\u091A\u093E\u0928\u0947\u0902"
        },
        subtitle: {
          en: 'Files named ".pdf.exe" or documents demanding "Enable Macros" are traps.',
          kn: '".pdf.exe" \u0C85\u0CA5\u0CB5\u0CBE "Enable Editing/Macros" \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CC1 \u0C85\u0CAA\u0CBE\u0CAF\u0C95\u0CBE\u0CB0\u0CBF.',
          hi: '".pdf.exe" \u0928\u093E\u092E \u092F\u093E "Enable Macros" \u092E\u093E\u0902\u0917\u0928\u0947 \u0935\u093E\u0932\u0940 \u092B\u093E\u0907\u0932\u0947\u0902 \u0916\u0924\u0930\u0928\u093E\u0915 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902\u0964'
        },
        narration: {
          en: 'Scene 3: Watch out for sneaky double extensions like "bill.pdf.exe" and unknown ZIP files asking you to turn on document macros.',
          kn: '\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 3: "bill.pdf.exe" \u0CA8\u0C82\u0CA4\u0CB9 \u0CAE\u0CCB\u0CB8\u0CA6 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1\u0C97\u0CB3\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAE\u0CCD\u0CAF\u0CBE\u0C95\u0CCD\u0CB0\u0CCB \u0C86\u0CA8\u0CCD \u0CAE\u0CBE\u0CA1\u0CB2\u0CC1 \u0C95\u0CC7\u0CB3\u0CC1\u0CB5 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CBF\u0C82\u0CA6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CB5\u0CBF\u0CB0\u0CBF.',
          hi: '\u0926\u0943\u0936\u094D\u092F 3: "bill.pdf.exe" \u091C\u0948\u0938\u0947 \u0927\u094B\u0916\u0947\u092C\u093E\u091C\u093C \u0928\u093E\u092E \u0914\u0930 \u092E\u0948\u0915\u094D\u0930\u094B \u091A\u093E\u0932\u0942 \u0915\u0930\u093E\u0928\u0947 \u0935\u093E\u0932\u0940 \u0905\u0928\u091C\u093E\u0928 ZIP \u092B\u093E\u0907\u0932\u094B\u0902 \u0938\u0947 \u0939\u092E\u0947\u0936\u093E \u0938\u093E\u0935\u0927\u093E\u0928 \u0930\u0939\u0947\u0902\u0964'
        },
        visualProp: "\u{1F6AB} .pdf.exe / Enable Macros"
      },
      {
        id: "ransom-4",
        stage: "shield",
        durationSec: 7,
        badgeEmoji: "\u{1F6E1}\uFE0F",
        headline: {
          en: "4. Keep Offline Backups & OS Updated",
          kn: "4. \u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CAA\u0CCD \u0C87\u0C9F\u0CCD\u0C9F\u0CC1\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF, \u0C85\u0CAA\u0CCD\u200C\u0CA1\u0CC7\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF",
          hi: "4. \u092C\u0948\u0915\u0905\u092A \u0930\u0916\u0947\u0902 \u0914\u0930 \u0938\u093F\u0938\u094D\u091F\u092E \u0905\u092A\u0921\u0947\u091F \u0915\u0930\u0947\u0902"
        },
        subtitle: {
          en: "Back up key files to an offline drive/cloud and never open surprise ZIPs.",
          kn: "\u0CAA\u0CCD\u0CB0\u0CAE\u0CC1\u0C96 \u0CAB\u0CC8\u0CB2\u0CCD\u200C\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CAA\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 ZIP/EXE \u0CAB\u0CC8\u0CB2\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CAC\u0CC7\u0CA1\u0CBF.",
          hi: "\u091C\u0930\u0942\u0930\u0940 \u092B\u093E\u0907\u0932\u094B\u0902 \u0915\u093E \u092C\u0948\u0915\u0905\u092A \u0930\u0916\u0947\u0902 \u0914\u0930 \u0905\u0928\u091C\u093E\u0928 \u0908\u092E\u0947\u0932 \u0915\u0940 ZIP \u092F\u093E EXE \u092B\u093E\u0907\u0932 \u0915\u092D\u0940 \u0928 \u0916\u094B\u0932\u0947\u0902\u0964"
        },
        narration: {
          en: "Scene 4: Keep regular offline or cloud backups, keep your device updated, and delete unexpected email attachments without opening.",
          kn: "\u0CA6\u0CC3\u0CB6\u0CCD\u0CAF 4: \u0CAA\u0CCD\u0CB0\u0CAE\u0CC1\u0C96 \u0CA6\u0CBE\u0C96\u0CB2\u0CC6\u0C97\u0CB3 \u0CAC\u0CCD\u0CAF\u0CBE\u0C95\u0CAA\u0CCD \u0C87\u0C9F\u0CCD\u0C9F\u0CC1\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CBF, \u0CB8\u0CBF\u0CB8\u0CCD\u0C9F\u0CAE\u0CCD \u0C85\u0CAA\u0CCD\u200C\u0CA1\u0CC7\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C85\u0CAA\u0CB0\u0CBF\u0C9A\u0CBF\u0CA4 \u0C85\u0C9F\u0CCD\u0CAF\u0CBE\u0C9A\u0CCD\u200C\u0CAE\u0CC6\u0C82\u0C9F\u0CCD \u0CA4\u0CC6\u0CB0\u0CC6\u0CAF\u0CA6\u0CC6 \u0CA1\u0CBF\u0CB2\u0CC0\u0C9F\u0CCD \u0CAE\u0CBE\u0CA1\u0CBF.",
          hi: "\u0926\u0943\u0936\u094D\u092F 4: \u0928\u093F\u092F\u092E\u093F\u0924 \u092C\u0948\u0915\u0905\u092A \u0932\u0947\u0902, \u0921\u093F\u0935\u093E\u0907\u0938 \u0905\u092A\u0921\u0947\u091F \u0930\u0916\u0947\u0902 \u0914\u0930 \u0905\u0928\u091C\u093E\u0928 \u0908\u092E\u0947\u0932 \u0905\u091F\u0948\u091A\u092E\u0947\u0902\u091F \u0915\u094B \u0916\u094B\u0932\u0947 \u092C\u093F\u0928\u093E \u0939\u0940 \u0921\u093F\u0932\u0940\u091F \u0915\u0930 \u0926\u0947\u0902\u0964"
        },
        visualProp: "\u2705 Offline Backup + Updates"
      }
    ]
  }
];
var seenGuideIds = /* @__PURE__ */ new Set();
var seenNormalizedTitles = /* @__PURE__ */ new Set();
var ALL_AWARENESS_VIDEOS = [
  ...Object.values(AWARENESS_VIDEOS),
  ...EXTRA_AWARENESS_VIDEOS
].filter((video) => {
  const normalizedId = video.guideId.trim().toLowerCase();
  const normalizedTitle = video.title.en.trim().toLowerCase();
  if (!normalizedId || seenGuideIds.has(normalizedId) || seenNormalizedTitles.has(normalizedTitle)) {
    return false;
  }
  seenGuideIds.add(normalizedId);
  seenNormalizedTitles.add(normalizedTitle);
  return true;
});
function getPaginatedAwarenessVideos(options = {}) {
  const limit = Math.max(1, Math.min(20, Number.isFinite(options.limit) ? Number(options.limit) : 5));
  const cursor = Math.max(0, Number.isFinite(options.cursor) ? Number(options.cursor) : 0);
  const excludeSet = new Set(
    (options.excludeIds || []).map((id) => id.trim().toLowerCase()).filter(Boolean)
  );
  const unseenPool = ALL_AWARENESS_VIDEOS.filter(
    (v) => !excludeSet.has(v.guideId.trim().toLowerCase())
  );
  const startIndex = excludeSet.size === 0 ? cursor : 0;
  const batch = unseenPool.slice(startIndex, startIndex + limit);
  const remainingCount = Math.max(0, unseenPool.length - (startIndex + batch.length));
  return {
    videos: batch,
    nextCursor: remainingCount > 0 ? startIndex + batch.length : null,
    hasMore: remainingCount > 0,
    totalAvailable: ALL_AWARENESS_VIDEOS.length
  };
}

// src/utils/qrPayloadParser.ts
function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " ")).trim();
  } catch {
    return value.trim();
  }
}
function extractUrlsFromArbitraryText(text) {
  const found = /* @__PURE__ */ new Set();
  const protoMatches = text.match(/https?:\/\/[^\s<>"')\]};]+/gi) || [];
  for (const m of protoMatches) {
    found.add(m.replace(/[.,;!?]+$/, ""));
  }
  const bareMatches = text.match(/(?:^|[\s(:])((?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s<>"')\]};]*)?)/g) || [];
  for (const raw of bareMatches) {
    const cleaned = raw.trim().replace(/^[(:\s]+/, "").replace(/[.,;!?)}\]]+$/, "");
    if (!cleaned || cleaned.includes("@")) continue;
    const lower = cleaned.toLowerCase();
    if (/\.(png|jpe?g|webp|gif|pdf|txt|doc|docx)$/i.test(lower) && !lower.includes("/")) continue;
    const domainPart = lower.split("/")[0];
    const tld = domainPart.split(".").pop() || "";
    if (/^[a-z]{2,12}$/.test(tld) && domainPart.includes(".")) {
      const already = Array.from(found).some((u) => u.toLowerCase().includes(lower));
      if (!already) found.add(cleaned);
    }
  }
  return Array.from(found);
}
function parseEmvCoTlv(payload) {
  const tags = {};
  let idx = 0;
  while (idx + 4 <= payload.length) {
    const tag = payload.slice(idx, idx + 2);
    const lenStr = payload.slice(idx + 2, idx + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) break;
    const len = parseInt(lenStr, 10);
    if (!Number.isFinite(len) || idx + 4 + len > payload.length) break;
    tags[tag] = payload.slice(idx + 4, idx + 4 + len);
    idx += 4 + len;
  }
  return tags;
}
function parseWifiFields(raw) {
  const body = raw.replace(/^WIFI:/i, "");
  const getField = (key) => {
    const match = body.match(new RegExp(`(?:^|;)${key}:((?:\\\\;|[^;])*)`, "i"));
    return match ? match[1].replace(/\\([;:\\"])/g, "$1").trim() : void 0;
  };
  return {
    encryption: (getField("T") || "OPEN").toUpperCase(),
    ssid: getField("S"),
    password: getField("P"),
    hidden: getField("H")?.toLowerCase() === "true"
  };
}
function parseQrPayload(rawInput) {
  const raw = rawInput.trim();
  const extractedFields = [];
  if (/^upi:\/\/(pay|collect|mandate)/i.test(raw)) {
    const schemeMatch = raw.match(/^upi:\/\/(pay|collect|mandate)/i);
    const action = schemeMatch?.[1]?.toLowerCase() || "pay";
    const qIdx = raw.indexOf("?");
    const params = new URLSearchParams(qIdx >= 0 ? raw.slice(qIdx + 1) : "");
    const pa = (params.get("pa") || "").trim() || void 0;
    const pn = params.get("pn") ? safeDecodeURIComponent(params.get("pn")) : void 0;
    const am = (params.get("am") || "").trim() || void 0;
    const cu = (params.get("cu") || "INR").trim().toUpperCase();
    const tn = params.get("tn") ? safeDecodeURIComponent(params.get("tn")) : void 0;
    const tr = (params.get("tr") || "").trim() || void 0;
    const mc = (params.get("mc") || "").trim() || void 0;
    const mode = (params.get("mode") || "").trim() || void 0;
    const embeddedUrl = params.get("url") ? safeDecodeURIComponent(params.get("url")) : void 0;
    extractedFields.push({ label: "Action Type", value: `UPI ${action.toUpperCase()}` });
    if (pn) extractedFields.push({ label: "Payee Name", value: pn });
    if (pa) extractedFields.push({ label: "UPI ID (VPA)", value: pa });
    if (am) extractedFields.push({ label: "Amount", value: `${cu === "INR" ? "\u20B9" : `${cu} `}${am}` });
    if (tn) extractedFields.push({ label: "Transaction Note", value: tn });
    if (mc) extractedFields.push({ label: "Merchant Code", value: mc });
    if (embeddedUrl) extractedFields.push({ label: "Attached URL", value: embeddedUrl });
    const urlsToInspect = [
      ...embeddedUrl ? [embeddedUrl] : [],
      ...tn ? extractUrlsFromArbitraryText(tn) : []
    ];
    return {
      raw,
      format: "UPI_PAYMENT",
      formatLabel: action === "collect" ? "UPI Collect Request QR" : "UPI Payment QR",
      urlsToInspect: Array.from(new Set(urlsToInspect)),
      extractedFields,
      upi: {
        action,
        payeeAddress: pa,
        payeeName: pn,
        amount: am,
        currency: cu,
        note: tn,
        transactionRef: tr,
        merchantCode: mc,
        embeddedUrl,
        mode
      },
      textForAnalysis: [pa, pn, am ? `Amount ${am}` : "", tn, embeddedUrl].filter(Boolean).join(" ")
    };
  }
  if (/^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/i.test(raw)) {
    extractedFields.push({ label: "UPI ID (VPA)", value: raw });
    return {
      raw,
      format: "UPI_PAYMENT",
      formatLabel: "UPI Payment Address (VPA)",
      urlsToInspect: [],
      extractedFields,
      upi: { action: "vpa", payeeAddress: raw },
      textForAnalysis: raw
    };
  }
  if (/^000201\d+/.test(raw) && raw.length >= 24) {
    const tlv = parseEmvCoTlv(raw);
    const merchantName = tlv["59"];
    const city = tlv["60"];
    const amount = tlv["54"];
    const mcc = tlv["52"];
    let vpaMatch;
    for (let t = 26; t <= 51; t++) {
      const sub = tlv[String(t)];
      if (sub) {
        const m = sub.match(/[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}/i);
        if (m) {
          vpaMatch = m[0];
          break;
        }
      }
    }
    if (merchantName) extractedFields.push({ label: "Merchant Name", value: merchantName });
    if (vpaMatch) extractedFields.push({ label: "UPI ID (VPA)", value: vpaMatch });
    if (amount) extractedFields.push({ label: "Amount", value: `\u20B9${amount}` });
    if (city) extractedFields.push({ label: "City", value: city });
    if (mcc) extractedFields.push({ label: "Merchant Category", value: mcc });
    const urlsToInspect = extractUrlsFromArbitraryText(raw);
    return {
      raw,
      format: "UPI_PAYMENT",
      formatLabel: "BharatQR / EMVCo Merchant QR",
      urlsToInspect,
      extractedFields,
      upi: {
        action: "emvco",
        payeeAddress: vpaMatch,
        payeeName: merchantName,
        amount,
        merchantCode: mcc
      },
      textForAnalysis: [merchantName, vpaMatch, amount ? `Amount ${amount}` : "", city].filter(Boolean).join(" ") || raw
    };
  }
  if (/^WIFI:/i.test(raw)) {
    const wifi = parseWifiFields(raw);
    if (wifi.ssid) extractedFields.push({ label: "Network (SSID)", value: wifi.ssid });
    extractedFields.push({
      label: "Security",
      value: wifi.encryption === "NOPASS" || wifi.encryption === "OPEN" ? "Open (Unencrypted)" : wifi.encryption || "Unknown"
    });
    if (wifi.hidden) extractedFields.push({ label: "Hidden Network", value: "Yes" });
    return {
      raw,
      format: "WIFI",
      formatLabel: "Wi-Fi Configuration QR",
      urlsToInspect: [],
      extractedFields,
      wifi,
      textForAnalysis: `Wi-Fi SSID ${wifi.ssid || "Unknown"} Security ${wifi.encryption || "Unknown"}`
    };
  }
  if (/^(mailto:|MATMSG:)/i.test(raw)) {
    let to = "";
    let subject = "";
    let body = "";
    if (/^mailto:/i.test(raw)) {
      const noScheme = raw.slice(7);
      const [addr, query = ""] = noScheme.split("?");
      to = safeDecodeURIComponent(addr);
      const params = new URLSearchParams(query);
      subject = params.get("subject") ? safeDecodeURIComponent(params.get("subject")) : "";
      body = params.get("body") ? safeDecodeURIComponent(params.get("body")) : "";
    } else {
      to = (raw.match(/TO:([^;]*)/i)?.[1] || "").trim();
      subject = (raw.match(/SUB:([^;]*)/i)?.[1] || "").trim();
      body = (raw.match(/BODY:([\s\S]*?)(?:;;|$)/i)?.[1] || "").trim();
    }
    if (to) extractedFields.push({ label: "Recipient Email", value: to });
    if (subject) extractedFields.push({ label: "Subject", value: subject });
    if (body) extractedFields.push({ label: "Pre-filled Body", value: body.slice(0, 140) });
    const combined = [to, subject, body].filter(Boolean).join(" ");
    return {
      raw,
      format: "EMAIL",
      formatLabel: "Email Action QR",
      urlsToInspect: extractUrlsFromArbitraryText(combined),
      extractedFields,
      textForAnalysis: combined || raw
    };
  }
  if (/^tel:/i.test(raw)) {
    const number = safeDecodeURIComponent(raw.slice(4));
    const ussdSuspected = /^\*|^#|\*21\*|\*\*21\*|\*61\*|\*67\*|\*#\d+/i.test(number);
    extractedFields.push({ label: "Phone / Dial Code", value: number });
    if (ussdSuspected) {
      extractedFields.push({ label: "Dial Type", value: "USSD / Call Forwarding Code" });
    }
    return {
      raw,
      format: "PHONE",
      formatLabel: ussdSuspected ? "USSD / Dial Code QR" : "Phone Call QR",
      urlsToInspect: [],
      extractedFields,
      ussdSuspected,
      textForAnalysis: `Phone number ${number}`
    };
  }
  if (/^(smsto:|sms:)/i.test(raw)) {
    const stripped = raw.replace(/^(smsto:|sms:)/i, "");
    const colonIdx = stripped.indexOf(":");
    const qIdx = stripped.indexOf("?");
    let recipient = stripped;
    let body = "";
    if (colonIdx >= 0 && (qIdx < 0 || colonIdx < qIdx)) {
      recipient = stripped.slice(0, colonIdx);
      body = stripped.slice(colonIdx + 1);
    } else if (qIdx >= 0) {
      recipient = stripped.slice(0, qIdx);
      const params = new URLSearchParams(stripped.slice(qIdx + 1));
      body = params.get("body") || "";
    }
    recipient = safeDecodeURIComponent(recipient);
    body = safeDecodeURIComponent(body);
    if (recipient) extractedFields.push({ label: "SMS Recipient", value: recipient });
    if (body) extractedFields.push({ label: "Pre-filled Message", value: body.slice(0, 140) });
    return {
      raw,
      format: "SMS",
      formatLabel: "Pre-filled SMS QR",
      urlsToInspect: extractUrlsFromArbitraryText(body),
      extractedFields,
      textForAnalysis: [recipient, body].filter(Boolean).join(" ")
    };
  }
  if (/^(BEGIN:VCARD|MECARD:)/i.test(raw)) {
    const fn = raw.match(/(?:^|\n)FN:(.*)/i)?.[1]?.trim() || raw.match(/N:([^;]+)/i)?.[1]?.trim();
    const org = raw.match(/(?:^|\n)ORG:(.*)/i)?.[1]?.trim();
    const tel = raw.match(/(?:TEL[^:]*:)([^\n;]+)/i)?.[1]?.trim();
    const email = raw.match(/(?:EMAIL[^:]*:)([^\n;]+)/i)?.[1]?.trim();
    const urls = extractUrlsFromArbitraryText(raw);
    if (fn) extractedFields.push({ label: "Contact Name", value: fn });
    if (org) extractedFields.push({ label: "Organization", value: org });
    if (tel) extractedFields.push({ label: "Phone", value: tel });
    if (email) extractedFields.push({ label: "Email", value: email });
    if (urls.length) extractedFields.push({ label: "Website URL", value: urls[0] });
    return {
      raw,
      format: "VCARD",
      formatLabel: "Contact Card QR (vCard)",
      urlsToInspect: urls,
      extractedFields,
      textForAnalysis: [fn, org, tel, email, ...urls].filter(Boolean).join(" ")
    };
  }
  if (/^(intent:|market:|itms-apps:|tg:|whatsapp:|weixin:|javascript:|data:)/i.test(raw)) {
    const scheme = raw.split(":")[0].toLowerCase();
    const fallbackMatch = raw.match(/S\.browser_fallback_url=([^;]+)/i);
    const fallbackUrl = fallbackMatch ? safeDecodeURIComponent(fallbackMatch[1]) : void 0;
    const urls = Array.from(
      /* @__PURE__ */ new Set([...fallbackUrl ? [fallbackUrl] : [], ...extractUrlsFromArbitraryText(raw)])
    );
    extractedFields.push({ label: "URI Scheme", value: `${scheme}://` });
    if (fallbackUrl) extractedFields.push({ label: "Fallback Redirect URL", value: fallbackUrl });
    return {
      raw,
      format: "APP_LINK",
      formatLabel: "App Deep Link / Intent QR",
      urlsToInspect: urls,
      extractedFields,
      suspiciousUriScheme: scheme,
      textForAnalysis: raw
    };
  }
  if (/^geo:/i.test(raw)) {
    const coords = raw.slice(4).split("?")[0];
    extractedFields.push({ label: "Coordinates", value: coords });
    return {
      raw,
      format: "GEO",
      formatLabel: "Location Coordinates QR",
      urlsToInspect: [],
      extractedFields,
      textForAnalysis: raw
    };
  }
  const looksLikeUrl = /^https?:\/\/\S+$/i.test(raw) || /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(raw);
  if (looksLikeUrl) {
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let hostname = "";
    let protocol = /^http:/i.test(raw) ? "HTTP (Unencrypted)" : /^https:/i.test(raw) ? "HTTPS" : "Implicit HTTPS";
    try {
      const u = new URL(normalized);
      hostname = u.hostname;
    } catch {
      hostname = raw.split("/")[0];
    }
    extractedFields.push({ label: "Target URL", value: raw });
    if (hostname) extractedFields.push({ label: "Domain Host", value: hostname });
    extractedFields.push({ label: "Protocol", value: protocol });
    return {
      raw,
      format: "URL",
      formatLabel: "Website / Link QR",
      urlsToInspect: [raw],
      extractedFields,
      textForAnalysis: raw
    };
  }
  const embeddedUrls = extractUrlsFromArbitraryText(raw);
  const embeddedUpi = raw.match(/\b[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}\b/i)?.[0];
  extractedFields.push({ label: "Text Preview", value: raw.slice(0, 140) });
  if (embeddedUrls.length) extractedFields.push({ label: "Embedded URL", value: embeddedUrls[0] });
  if (embeddedUpi) extractedFields.push({ label: "Embedded UPI ID", value: embeddedUpi });
  return {
    raw,
    format: "TEXT",
    formatLabel: "Text / Payload QR",
    urlsToInspect: embeddedUrls,
    extractedFields,
    textForAnalysis: raw
  };
}

// server/assistantRoutes.ts
import { Router } from "express";
import { ThinkingLevel, Type as Type2 } from "@google/genai";
import JSZip from "jszip";
function stripXmlToText(xml) {
  return xml.replace(/<w:br[^>]*\/?>/gi, "\n").replace(/<\/w:p>/gi, "\n").replace(/<\/a:p>/gi, "\n").replace(/<\/w:tr>/gi, "\n").replace(/<w:tab[^>]*\/?>/gi, "	").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec))).replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function extractReadableStringsFromLegacyBinary(buf) {
  const utf16Matches = buf.toString("utf16le").match(/[\u0020-\u007E\u0900-\u097F\u0C80-\u0CFF]{5,}/g) || [];
  const asciiMatches = buf.toString("latin1").match(/[\x20-\x7E]{6,}/g) || [];
  const combined = Array.from(/* @__PURE__ */ new Set([...utf16Matches, ...asciiMatches])).filter((s) => !/^(Root Entry|WordDocument|PowerPoint Document|SummaryInformation|Microsoft)/i.test(s)).join("\n");
  return combined.slice(0, 35e3).trim();
}
function sanitizeSvgMarkup(rawSvg) {
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  let svg = match[0];
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/javascript:/gi, "").replace(/data:text\/html/gi, "");
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 800 500"');
  }
  return svg;
}
function shouldAutoSearchWeb(query) {
  const q = query.toLowerCase();
  return /\b(latest|today|yesterday|current|recent|news|2025|2026|now|live|price|stock|weather|winner|score|released|update|version)\b/i.test(
    q
  );
}
function computeLightScamSignal(text) {
  const clean = text.trim();
  if (clean.length < 8) return null;
  const looksSecurityRelated = /(scam|phish|otp|upi|kyc|collect|http:\/\/|https:\/\/|bit\.ly|\.xyz|fraud|suspicious|apk|customs|lottery|prize|verify account|bank block)/i.test(
    clean
  );
  if (!looksSecurityRelated) return null;
  let score = 10;
  if (/(otp|cvv|pin|kyc|suspend|blocked|digital arrest|anydesk)/i.test(clean)) score += 35;
  if (/(upi:\/\/|collect|pay.*receive|refund|lottery|prize|cashback)/i.test(clean)) score += 30;
  if (/(bit\.ly|tinyurl|rb\.gy|\.xyz|\.top|\.buzz|\.pw|\.tk|\.apk)/i.test(clean)) score += 30;
  if (/https:\/\/[a-z0-9.-]+\.(gov\.in|nic\.in|edu|ac\.in)/i.test(clean)) score = Math.max(5, score - 25);
  const clamped = Math.min(100, score);
  const verdict = clamped >= 70 ? "HIGH_RISK" : clamped >= 40 ? "SUSPICIOUS" : clamped >= 25 ? "CAUTION" : "SAFE";
  return {
    showBanner: clamped >= 25,
    score: clamped,
    verdict,
    label: verdict === "HIGH_RISK" ? "High Scam Risk" : verdict === "SUSPICIOUS" ? "Suspicious Signals" : "Security Advisory"
  };
}
function createAssistantRouter(getGenAIClient2) {
  const router = Router();
  router.post("/parse-file", async (req, res) => {
    try {
      const { fileName, mimeType, base64 } = req.body || {};
      if (!fileName || typeof fileName !== "string" || !base64 || typeof base64 !== "string") {
        res.status(400).json({ error: "File name and file data are required." });
        return;
      }
      const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, "").trim();
      if (cleanBase64.length > 115e5) {
        res.status(400).json({ error: "File exceeds the 8 MB upload limit." });
        return;
      }
      const safeName = fileName.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
      const ext = (safeName.split(".").pop() || "").toLowerCase();
      const buf = Buffer.from(cleanBase64, "base64");
      if (ext === "pdf" || mimeType === "application/pdf") {
        res.json({
          name: safeName,
          mimeType: "application/pdf",
          category: "pdf",
          sizeBytes: buf.length,
          summaryLabel: `PDF Document (${Math.max(1, Math.round(buf.length / 1024))} KB)`,
          base64: cleanBase64
        });
        return;
      }
      if (ext === "docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const zip = await JSZip.loadAsync(buf);
        const xmlFiles = Object.keys(zip.files).filter((k) => /^word\/(document|header\d+|footer\d+)\.xml$/i.test(k)).sort();
        if (xmlFiles.length === 0) {
          res.status(400).json({ error: "Could not locate readable Word document content inside this .docx file." });
          return;
        }
        const parts = [];
        for (const path of xmlFiles) {
          const xml = await zip.files[path].async("string");
          const txt = stripXmlToText(xml);
          if (txt) parts.push(txt);
        }
        const fullText = parts.join("\n\n").slice(0, 45e3);
        res.json({
          name: safeName,
          mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          category: "document",
          sizeBytes: buf.length,
          summaryLabel: `DOCX (${fullText.length.toLocaleString()} chars extracted)`,
          textContent: fullText || "[Empty Word document]"
        });
        return;
      }
      if (ext === "pptx" || mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation") {
        const zip = await JSZip.loadAsync(buf);
        const slideFiles = Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k)).sort((a, b) => {
          const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
          const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
          return na - nb;
        });
        if (slideFiles.length === 0) {
          res.status(400).json({ error: "No readable slides were found inside this .pptx file." });
          return;
        }
        const slidesText = [];
        for (const sPath of slideFiles) {
          const slideNum = sPath.match(/slide(\d+)\.xml/i)?.[1] || "?";
          const xml = await zip.files[sPath].async("string");
          const txt = stripXmlToText(xml);
          if (txt) {
            slidesText.push(`[Slide ${slideNum}]
${txt}`);
          }
        }
        const fullText = slidesText.join("\n\n").slice(0, 45e3);
        res.json({
          name: safeName,
          mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          category: "document",
          sizeBytes: buf.length,
          summaryLabel: `PPTX (${slideFiles.length} slides extracted)`,
          textContent: fullText || "[Presentation slides contain no text nodes]"
        });
        return;
      }
      if (ext === "doc" || ext === "ppt") {
        const extracted = extractReadableStringsFromLegacyBinary(buf);
        res.json({
          name: safeName,
          mimeType: mimeType || "application/octet-stream",
          category: "document",
          sizeBytes: buf.length,
          summaryLabel: extracted ? `${ext.toUpperCase()} (${extracted.length.toLocaleString()} chars extracted)` : `${ext.toUpperCase()} (Binary layout)`,
          textContent: extracted || `Legacy binary .${ext} file uploaded (${safeName}). Please save/export as .pdf, .docx, or .pptx if full formatting is required.`
        });
        return;
      }
      const textExts = /* @__PURE__ */ new Set([
        "txt",
        "md",
        "csv",
        "json",
        "log",
        "xml",
        "yaml",
        "yml",
        "js",
        "ts",
        "tsx",
        "jsx",
        "py",
        "java",
        "c",
        "cpp",
        "html",
        "css",
        "sql"
      ]);
      if (textExts.has(ext) || String(mimeType || "").startsWith("text/")) {
        const decoded = buf.toString("utf8").slice(0, 45e3);
        res.json({
          name: safeName,
          mimeType: mimeType || "text/plain",
          category: "document",
          sizeBytes: buf.length,
          summaryLabel: `${ext.toUpperCase() || "TEXT"} (${decoded.split("\n").length} lines)`,
          textContent: decoded
        });
        return;
      }
      res.status(400).json({
        error: `Unsupported file type ".${ext}". Supported formats: PDF, DOCX, DOC, PPTX, PPT, TXT, CSV, JSON, MD, code files, and PNG/JPG/WEBP images.`
      });
    } catch (err) {
      console.error("Assistant parse-file error:", err);
      res.status(500).json({
        error: err?.message || "Unable to read the uploaded file. Please try another file."
      });
    }
  });
  router.post("/chat", async (req, res) => {
    const ai = getGenAIClient2();
    if (!ai) {
      res.status(503).json({
        error: "CyberShield AI Assistant requires GEMINI_API_KEY configured on the server."
      });
      return;
    }
    const {
      message,
      history,
      language,
      useWebSearch,
      attachments,
      responseLength
    } = req.body || {};
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    const safeAttachments = Array.isArray(attachments) ? attachments.slice(0, 5).filter((a) => a && typeof a.name === "string") : [];
    if (!cleanMessage && safeAttachments.length === 0) {
      res.status(400).json({ error: "Please enter a message or attach a file/image." });
      return;
    }
    if (cleanMessage.length > 16e3) {
      res.status(400).json({ error: "Prompt exceeds 16,000 characters." });
      return;
    }
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    let clientDisconnected = false;
    res.on("close", () => {
      if (!res.writableFinished) {
        clientDisconnected = true;
      }
    });
    const writeEvent = (payload) => {
      if (clientDisconnected || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}

`);
    };
    try {
      const requestedLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
      const detectedUserLang = cleanMessage ? detectLanguageFromText(cleanMessage, requestedLang === "auto" ? "en" : requestedLang) : getLanguageInfo(requestedLang === "auto" ? "en" : requestedLang, "high");
      const enableWebSearch = useWebSearch === true || useWebSearch !== false && shouldAutoSearchWeb(cleanMessage);
      const safeHistory = Array.isArray(history) ? history.slice(-14).filter(
        (m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim().length > 0
      ).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        text: m.text.trim().slice(0, 3500)
      })) : [];
      const langInstruction = requestedLang && requestedLang !== "auto" ? `Preferred response language is "${requestedLang}", unless the user's latest message explicitly uses another language\u2014in which case mirror the user's latest language accurately.` : `Automatically detect the user's language and respond fluently in that exact same language and script.`;
      const lengthNote = responseLength === "concise" ? "Keep explanations crisp and brief unless asked for depth." : responseLength === "detailed" ? "Provide thorough, well-structured explanations with clear headings and examples." : "Match response length naturally to the question (concise for quick lookups, detailed for coding, math derivations, explanations, or document summaries).";
      const systemInstruction = `You are CyberShield AI Assistant \u2014 an intelligent, fast, versatile ChatGPT-grade AI assistant built with deep cybersecurity awareness.

${langInstruction}
${lengthNote}

CORE CAPABILITIES:
1. Answer ANY question accurately across general knowledge, science, coding/debugging (provide clean fenced Markdown code blocks like \`\`\`python or \`\`\`ts), step-by-step math calculations, writing, summarizing, explanations, and cybersecurity.
2. When analyzing uploaded photos, screenshots, diagrams, or documents (PDF, DOCX, PPTX, TXT):
   - Examine every detail carefully (labels, numbers, UI elements, architecture flow, tables, text).
   - Answer user questions strictly based on what appears in the file/image and explain diagrams or data clearly.
   - If the user asks about scam/phishing risk in an SMS/UPI/email/website screenshot, call out specific red flags AND concrete protection steps.
3. Understand conversation history and follow-up questions seamlessly without repeating prior responses verbatim.
4. Formatting: Use clean Markdown (headings, bullet lists, tables, and fenced code blocks with language identifiers).
5. Honesty: Never fabricate URLs, statistics, or unseen file details. When web search grounding is active, cite accurate grounded information.`;
      const contents = safeHistory.map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.text }]
      }));
      const currentParts = [];
      const docContexts = [];
      for (const att of safeAttachments) {
        if (att.category === "image" && att.base64) {
          const cleanB64 = att.base64.replace(/^data:[^;]+;base64,/, "").trim();
          const mime = /^image\/(png|jpeg|jpg|webp|gif)$/i.test(att.mimeType) ? att.mimeType.toLowerCase() === "image/jpg" ? "image/jpeg" : att.mimeType.toLowerCase() : "image/png";
          currentParts.push({ inlineData: { mimeType: mime, data: cleanB64 } });
        } else if (att.category === "pdf" && att.base64) {
          const cleanB64 = att.base64.replace(/^data:[^;]+;base64,/, "").trim();
          currentParts.push({ inlineData: { mimeType: "application/pdf", data: cleanB64 } });
          docContexts.push(`[Attached PDF File: ${att.name}]`);
        } else if (att.textContent) {
          docContexts.push(
            `[Attached File: ${att.name} (${att.mimeType})]
---
${att.textContent.slice(0, 32e3)}
---`
          );
        }
      }
      const defaultPrompt = safeAttachments.some((a) => a.category === "image") ? "Examine this image carefully, describe any diagrams/text/details, and check for any issues or cybersecurity risks if relevant." : safeAttachments.length > 0 ? "Read and summarize this uploaded file clearly, highlighting key points and actionable insights." : "";
      const combinedPrompt = [
        ...docContexts,
        cleanMessage || defaultPrompt
      ].filter(Boolean).join("\n\n");
      currentParts.push({ text: combinedPrompt });
      contents.push({ role: "user", parts: currentParts });
      if (enableWebSearch) {
        writeEvent({ type: "status", text: "Searching live web sources..." });
      }
      const config = {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      };
      if (enableWebSearch) {
        config.tools = [{ googleSearch: {} }];
      }
      const runStreamWithModel = async (modelName) => {
        const modelConfig = modelName === "gemini-3.5-flash-lite" ? {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          ...enableWebSearch ? { tools: [{ googleSearch: {} }] } : {}
        } : config;
        const streamResp = await ai.models.generateContentStream({
          model: modelName,
          contents,
          config: modelConfig
        });
        let fullText = "";
        let lastMetadata = null;
        for await (const chunk of streamResp) {
          if (clientDisconnected) break;
          const delta = chunk.text || "";
          if (delta) {
            fullText += delta;
            writeEvent({ type: "delta", text: delta });
          }
          if (chunk.candidates?.[0]?.groundingMetadata) {
            lastMetadata = chunk.candidates[0].groundingMetadata;
          }
        }
        return { fullText, groundingMetadata: lastMetadata };
      };
      let result = null;
      const candidateModels = [
        "gemini-4-hydrogen",
        "gemini-3.5-flash-lite"
      ];
      let lastErr = null;
      for (const m of candidateModels) {
        if (clientDisconnected) break;
        try {
          result = await runStreamWithModel(m);
          if (result.fullText.trim()) break;
        } catch (err) {
          lastErr = err;
          const msg = String(err?.message || "");
          const code = typeof err?.status === "number" ? err.status : 0;
          const recoverable = code === 429 || code === 500 || code === 502 || code === 503 || code === 504 || /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(msg);
          if (!recoverable) throw err;
        }
      }
      if (clientDisconnected) {
        if (!res.writableEnded) res.end();
        return;
      }
      if (!result || !result.fullText.trim()) {
        throw lastErr || new Error("The AI model returned an empty response. Please try again.");
      }
      const rawChunks = result.groundingMetadata?.groundingChunks || [];
      const sourcesMap = /* @__PURE__ */ new Map();
      for (const ch of rawChunks) {
        const uri = ch?.web?.uri;
        if (typeof uri === "string" && /^https?:\/\//i.test(uri)) {
          sourcesMap.set(uri, {
            title: String(ch?.web?.title || uri).trim(),
            uri
          });
        }
      }
      const sources = Array.from(sourcesMap.values()).slice(0, 6);
      if (sources.length > 0) {
        writeEvent({ type: "sources", sources });
      }
      const riskBanner = computeLightScamSignal(cleanMessage);
      const replyPreview = result.fullText.slice(0, 500);
      let followUps = [];
      try {
        const fupRes = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: `Based on this Q&A, suggest 3 short natural follow-up prompts (under 9 words each) in language "${detectedUserLang.code}".
User: ${cleanMessage.slice(0, 300)}
Assistant: ${replyPreview}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type2.OBJECT,
              properties: {
                suggestions: { type: Type2.ARRAY, items: { type: Type2.STRING } }
              },
              required: ["suggestions"]
            }
          }
        });
        const parsedFup = JSON.parse((fupRes.text ?? "{}").trim());
        if (Array.isArray(parsedFup.suggestions)) {
          followUps = parsedFup.suggestions.filter((s) => typeof s === "string" && s.trim().length > 0).slice(0, 3);
        }
      } catch {
        followUps = [];
      }
      writeEvent({
        type: "done",
        detectedLanguage: detectedUserLang,
        riskBanner,
        followUps,
        usedWebSearch: enableWebSearch
      });
      res.end();
    } catch (err) {
      console.error("Assistant streaming error:", err);
      const rawMsg = String(err?.message || "Unable to generate AI response.");
      writeEvent({
        type: "error",
        error: rawMsg.slice(0, 260)
      });
      if (!res.writableEnded) res.end();
    }
  });
  router.post("/visual", async (req, res) => {
    try {
      const ai = getGenAIClient2();
      if (!ai) {
        res.status(503).json({
          error: "Visual Studio requires GEMINI_API_KEY configured on the server."
        });
        return;
      }
      const { prompt, currentSvg } = req.body || {};
      const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
      if (!cleanPrompt) {
        res.status(400).json({ error: "Please describe the visual or modification to create." });
        return;
      }
      const hasExisting = typeof currentSvg === "string" && currentSvg.includes("<svg");
      const taskInstruction = hasExisting ? `Modify the following SVG artwork according to the user's request while keeping clean composition and crisp contrast.
Existing SVG:
${currentSvg.slice(0, 24e3)}

Modification request: ${cleanPrompt}` : `Create an attractive, crisp, detailed 2D/3D-styled vector SVG illustration or diagram for this prompt: "${cleanPrompt}"`;
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: taskInstruction,
        config: {
          systemInstruction: 'You are an expert vector illustrator and technical diagrammer. Return valid JSON containing title, description, and a self-contained <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"> string with rich gradients, clean shapes, legible typography, and zero <script> or external references.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type2.OBJECT,
            properties: {
              title: { type: Type2.STRING },
              description: { type: Type2.STRING },
              svg: { type: Type2.STRING }
            },
            required: ["title", "description", "svg"]
          }
        }
      });
      const parsed = JSON.parse((response.text ?? "{}").trim());
      const safeSvg = sanitizeSvgMarkup(String(parsed.svg || ""));
      if (!safeSvg) {
        res.status(502).json({ error: "Could not produce a valid visual graphic. Please refine your prompt." });
        return;
      }
      res.json({
        title: String(parsed.title || "AI Visual Graphic").trim(),
        description: String(parsed.description || "").trim(),
        svg: safeSvg
      });
    } catch (err) {
      console.error("Assistant visual error:", err);
      res.status(500).json({
        error: err?.message || "Unable to generate visual right now. Please try again."
      });
    }
  });
  return router;
}

// server/app.ts
dotenv.config();
var app = express();
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: "14mb" }));
var getApiKey = () => {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.API_KEY || process.env.VITE_GEMINI_API_KEY;
};
app.get("/api", (_req, res) => {
  res.json({
    status: "ok",
    service: "CyberShield API Engine",
    version: "1.0.0",
    geminiConfigured: Boolean(getApiKey()),
    endpoints: [
      "/api/health",
      "/api/scan",
      "/api/cyber-assistant",
      "/api/assistant/chat",
      "/api/assistant/parse-file",
      "/api/assistant/visual",
      "/api/analyze-qr",
      "/api/check-phone",
      "/api/check-upi",
      "/api/scan-screenshot",
      "/api/recommend",
      "/api/tts",
      "/api/transcribe",
      "/api/awareness-videos"
    ]
  });
});
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    geminiConfigured: Boolean(getApiKey()),
    service: "CyberShield API Engine"
  });
});
app.get("/api/awareness-videos", (req, res) => {
  try {
    const rawCursor = Number(req.query.cursor);
    const rawLimit = Number(req.query.limit);
    const rawExclude = typeof req.query.excludeIds === "string" ? req.query.excludeIds : "";
    const excludeIds = rawExclude.split(",").map((s) => s.trim()).filter(Boolean);
    const payload = getPaginatedAwarenessVideos({
      cursor: Number.isFinite(rawCursor) ? rawCursor : 0,
      limit: Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : 5,
      excludeIds
    });
    res.json(payload);
  } catch (err) {
    console.error("Awareness videos fetch error:", err);
    res.status(500).json({ error: "Failed to load awareness videos." });
  }
});
var cachedGenAiClient = null;
var cachedGenAiKey;
var cachedTtsGenAiClient = null;
var cachedTtsGenAiKey;
var hydrogenQuotaCooldownUntil = 0;
var getGenAIClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedGenAiClient || cachedGenAiKey !== apiKey) {
    cachedGenAiKey = apiKey;
    cachedGenAiClient = new GoogleGenAI3({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return cachedGenAiClient;
};
app.use("/api/assistant", createAssistantRouter(getGenAIClient));
var getTtsGenAIClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedTtsGenAiClient || cachedTtsGenAiKey !== apiKey) {
    cachedTtsGenAiKey = apiKey;
    cachedTtsGenAiClient = new GoogleGenAI3({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return cachedTtsGenAiClient;
};
app.post("/api/scan", async (req, res) => {
  try {
    const { content, contentType, sender, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    const requestedLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const fbLang = typeof fallbackLanguage === "string" && fallbackLanguage.trim() ? fallbackLanguage.trim() : "en";
    const ALLOWED_CATEGORY_HINTS = /* @__PURE__ */ new Set(["auto", "social", "payments", "jobs", "banking", "links", "calls", "gaming"]);
    const rawCategoryHint = typeof scamCategoryHint === "string" && scamCategoryHint.trim() ? scamCategoryHint.trim().toLowerCase() : void 0;
    const safeCategoryHint = rawCategoryHint && ALLOWED_CATEGORY_HINTS.has(rawCategoryHint) ? rawCategoryHint : void 0;
    const validationErrors = {
      en: {
        empty: "Please provide content to analyze.",
        tooLong: "Content exceeds maximum allowable length of 10,000 characters."
      },
      kn: {
        empty: "\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB2\u0CC7\u0CB7\u0CBF\u0CB8\u0CB2\u0CC1 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6 \u0C85\u0CA5\u0CB5\u0CBE URL \u0C92\u0CA6\u0C97\u0CBF\u0CB8\u0CBF.",
        tooLong: "\u0CB5\u0CBF\u0CB7\u0CAF\u0CB5\u0CC1 \u0C97\u0CB0\u0CBF\u0CB7\u0CCD\u0CA0 10,000 \u0C85\u0C95\u0CCD\u0CB7\u0CB0\u0C97\u0CB3 \u0CAE\u0CBF\u0CA4\u0CBF\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CC0\u0CB0\u0CBF\u0CA6\u0CC6."
      },
      hi: {
        empty: "\u0915\u0943\u092A\u092F\u093E \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923 \u0915\u0947 \u0932\u093F\u090F \u0938\u0902\u0926\u0947\u0936 \u092F\u093E URL \u092A\u094D\u0930\u0926\u093E\u0928 \u0915\u0930\u0947\u0902\u0964",
        tooLong: "\u0938\u093E\u092E\u0917\u094D\u0930\u0940 10,000 \u0905\u0915\u094D\u0937\u0930\u094B\u0902 \u0915\u0940 \u0905\u0927\u093F\u0915\u0924\u092E \u0938\u0940\u092E\u093E \u0938\u0947 \u0905\u0927\u093F\u0915 \u0939\u0948\u0964"
      }
    };
    const errKey = fbLang === "kn" || fbLang === "hi" ? fbLang : "en";
    if (!content || typeof content !== "string" || content.trim().length === 0) {
      res.status(400).json({ error: validationErrors[errKey].empty });
      return;
    }
    if (content.length > 1e4) {
      res.status(400).json({ error: validationErrors[errKey].tooLong });
      return;
    }
    const ai = getGenAIClient();
    const analysisResult = await analyzeMessageHybrid({
      content,
      contentType,
      sender,
      language: requestedLang,
      fallbackLanguage: fbLang,
      scamCategoryHint: safeCategoryHint,
      aiClient: ai
    });
    res.json(analysisResult);
  } catch (error) {
    console.error("Scam analysis error:", error);
    res.status(500).json({
      error: error?.message || "Failed to analyze content. Please try again."
    });
  }
});
app.post("/api/check-phone", async (req, res) => {
  try {
    const { phoneNumber, contextNote, language, fallbackLanguage } = req.body || {};
    const reqLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const fbLang = typeof fallbackLanguage === "string" && fallbackLanguage.trim() ? fallbackLanguage.trim() : "en";
    const detectedLangInfo = reqLang === "auto" ? detectLanguageFromText(typeof contextNote === "string" ? contextNote : "", fbLang) : getLanguageInfo(reqLang, "high");
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);
    if (!phoneNumber || typeof phoneNumber !== "string" || !phoneNumber.trim()) {
      res.status(400).json({ error: "Please enter a phone or mobile number to check." });
      return;
    }
    const raw = phoneNumber.trim();
    const cleaned = raw.replace(/[\s\-().]/g, "");
    const digitsOnly = cleaned.replace(/^\+/, "");
    if (!/^\+?\d{7,15}$/.test(cleaned) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      res.json({
        verdict: "Suspicious",
        riskScore: 52,
        confidence: 88,
        summary: "This number does not follow standard domestic or international E.164 phone numbering rules.",
        whySuspicious: [
          "Malformed or non-standard digit count compared to genuine telecom assignments.",
          "Spoofed caller IDs or fake shortcodes in scam texts often contain irregular lengths or symbols."
        ],
        warningSigns: ["Non-standard telephone digit structure"],
        safeIndicators: [],
        safetySuggestions: [
          "Verify the caller or sender number against the official company website or app.",
          "Do not return missed calls from unfamiliar international or malformed numbers."
        ],
        details: {
          input: raw,
          normalized: cleaned,
          formatStatus: "Non-standard Format",
          evidenceBasis: "Telecom Numbering & Format Inspection"
        },
        disclaimer: "Format and risk-pattern audit only. Irregular formatting does not alone prove fraud; confirm via official channels."
      });
      return;
    }
    const warningSigns = [];
    const whySuspicious = [];
    const safeIndicators = [];
    let score = 8;
    const isIndia10 = /^(\+91|91)?[6-9]\d{9}$/.test(cleaned);
    const isTollFreeIndia = /^1800\d{6,7}$/.test(digitsOnly);
    const isEmergency1930 = digitsOnly === "1930" || digitsOnly === "112";
    const isRepeatingPattern = /^(\d)\1{6,}$/.test(digitsOnly.slice(-8));
    const isSequential = /0123456|1234567|2345678|3456789|9876543/.test(digitsOnly);
    const highRiskVoipPrefixes = ["+92", "+234", "+880", "+371", "+881", "+882", "+252", "+263"];
    const matchedIntlPrefix = highRiskVoipPrefixes.find((p) => cleaned.startsWith(p));
    if (isEmergency1930 || isTollFreeIndia) {
      safeIndicators.push("Matches standard toll-free or national helpline numbering structure.");
      score = 4;
    } else if (isIndia10) {
      safeIndicators.push("Valid 10-digit Indian mobile number allocation format (starts with 6\u20139).");
    } else if (cleaned.startsWith("+")) {
      safeIndicators.push("Valid international E.164 numbering format.");
    }
    if (isRepeatingPattern || isSequential) {
      score += 48;
      warningSigns.push("Artificial repeating or sequential digit pattern detected.");
      whySuspicious.push("Placeholder, spoofed, or disposable virtual numbers often show synthetic digit sequences.");
    }
    if (matchedIntlPrefix) {
      score += 45;
      warningSigns.push(`International prefix (${matchedIntlPrefix}) frequently abused in cross-border impersonation calls.`);
      whySuspicious.push(
        `Domestic banks, couriers, and government offices do not contact local users from ${matchedIntlPrefix} numbers.`
      );
    }
    if (typeof contextNote === "string" && contextNote.trim()) {
      const ctxLower = contextNote.toLowerCase();
      if (/(kyc|otp|pin|block|suspend|lottery|prize|customs|police|arrest|refund|apk|anydesk)/i.test(ctxLower)) {
        score += 40;
        warningSigns.push("Associated call/message context mentions urgent financial, OTP, or authority threats.");
        whySuspicious.push("Legitimate support teams never demand OTPs, remote access apps, or urgent payments over a call.");
      }
    }
    const ai = getGenAIClient();
    let localizedSummary;
    let localizedWhy;
    let localizedWarnings;
    let localizedSafe;
    let localizedSuggestions;
    let localizedVerdictLabel;
    const clampedScore = Math.max(0, Math.min(100, score));
    const verdict = clampedScore >= 70 ? "High Risk" : clampedScore >= 30 ? "Suspicious" : "Safe Indicators";
    if (warningSigns.length === 0) {
      safeIndicators.push(
        "No spam keywords, synthetic digit patterns, or high-risk impersonation indicators detected in this check."
      );
    }
    const baseWhy = whySuspicious.length > 0 ? whySuspicious : ["No fraudulent indicators detected in the provided phone number or context."];
    const baseSummary = verdict === "High Risk" ? "Strong suspicious indicators were detected based on number prefix/pattern and reported caller behavior." : verdict === "Suspicious" ? "Unusual numbering or prefix indicators were noticed; verify the caller independently before responding." : "Number format appears valid with no suspicious indicators found. Always verify unexpected callers independently.";
    const baseSuggestions = verdict === "Safe Indicators" ? [
      "Even valid-looking numbers can be spoofed; confirm sensitive requests via your bank\u2019s official app.",
      "Never share OTPs, ATM PINs, or UPI PINs over a phone call."
    ] : [
      "Do not share OTPs, PINs, or personal ID numbers with this caller.",
      "Block the number and report suspected scam calls on Chakshu (sancharsaathi.gov.in) or 1930."
    ];
    if (ai && (detectedLangInfo.code !== "en" || typeof contextNote === "string" && contextNote.trim().length > 4)) {
      try {
        const langDesc = `${detectedLangInfo.name} (${detectedLangInfo.nativeName})`;
        const aiRes = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Assess and present this phone verification in simple ${langDesc}.
Phone: ${raw}
Context: ${contextNote || "None provided"}
Current Verdict: ${verdict} (${clampedScore}/100)
Summary: ${baseSummary}
Why: ${JSON.stringify(baseWhy)}
Warnings: ${JSON.stringify(warningSigns)}
Safe Indicators: ${JSON.stringify(safeIndicators)}
Suggestions: ${JSON.stringify(baseSuggestions)}
Rule: NEVER accuse an unverified phone number of fraud without concrete indicators. Output strictly in ${langDesc}.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type3.OBJECT,
              properties: {
                verdictLabel: { type: Type3.STRING },
                summary: { type: Type3.STRING },
                whySuspicious: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                warningSigns: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                safeIndicators: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                safetySuggestions: { type: Type3.ARRAY, items: { type: Type3.STRING } }
              }
            }
          }
        });
        const parsed = JSON.parse((aiRes.text ?? "{}").trim());
        if (parsed.summary) localizedSummary = String(parsed.summary);
        if (parsed.verdictLabel) localizedVerdictLabel = String(parsed.verdictLabel);
        if (Array.isArray(parsed.whySuspicious) && parsed.whySuspicious.length) localizedWhy = parsed.whySuspicious;
        if (Array.isArray(parsed.warningSigns) && warningSigns.length) localizedWarnings = parsed.warningSigns;
        if (Array.isArray(parsed.safeIndicators) && safeIndicators.length) localizedSafe = parsed.safeIndicators;
        if (Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length) localizedSuggestions = parsed.safetySuggestions;
      } catch {
      }
    }
    const fallbackVerdictLabel = verdict === "High Risk" ? localCopy.verdicts.highRisk : verdict === "Suspicious" ? localCopy.verdicts.suspicious : localCopy.verdicts.safeIndicators;
    res.json({
      verdict,
      riskScore: clampedScore,
      confidence: warningSigns.length > 0 ? 86 : 74,
      summary: localizedSummary || baseSummary,
      whySuspicious: localizedWhy || baseWhy,
      warningSigns: localizedWarnings || warningSigns,
      safeIndicators: localizedSafe || safeIndicators,
      safetySuggestions: localizedSuggestions || baseSuggestions,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel: localizedVerdictLabel || fallbackVerdictLabel
      },
      details: {
        input: raw,
        normalized: cleaned,
        formatStatus: isIndia10 ? "Valid 10-Digit Mobile (IN)" : isTollFreeIndia ? "Toll-Free Format" : cleaned.startsWith("+") ? "International E.164" : "Standard Numeric Format",
        evidenceBasis: "Numbering Structure, Prefix & Context Rules"
      },
      disclaimer: localCopy.disclaimer
    });
  } catch (error) {
    console.error("Phone check error:", error);
    res.status(500).json({ error: error?.message || "Failed to check phone number." });
  }
});
app.post("/api/check-upi", async (req, res) => {
  try {
    const { upiId, contextNote, language, fallbackLanguage } = req.body || {};
    const reqLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const fbLang = typeof fallbackLanguage === "string" && fallbackLanguage.trim() ? fallbackLanguage.trim() : "en";
    const rawContext = typeof contextNote === "string" ? contextNote.trim() : "";
    let uriScheme = "";
    let uriAction = "";
    let parsedPa = "";
    let parsedPn = "";
    let parsedAm = "";
    let parsedTn = "";
    let parsedUrl = "";
    const isUpiUri = /^upi:\/\/(pay|collect|mandate)/i.test(rawContext || String(upiId || ""));
    const uriToParse = /^upi:\/\//i.test(rawContext) ? rawContext : /^upi:\/\//i.test(String(upiId || "")) ? String(upiId).trim() : "";
    if (uriToParse) {
      const schemeMatch = uriToParse.match(/^upi:\/\/([a-z]+)/i);
      uriScheme = "upi://";
      uriAction = (schemeMatch?.[1] || "pay").toLowerCase();
      const qIdx = uriToParse.indexOf("?");
      if (qIdx >= 0) {
        const params = new URLSearchParams(uriToParse.slice(qIdx + 1));
        parsedPa = (params.get("pa") || "").trim();
        parsedPn = (params.get("pn") || "").trim();
        parsedAm = (params.get("am") || "").trim();
        parsedTn = (params.get("tn") || params.get("tr") || "").trim();
        parsedUrl = (params.get("url") || "").trim();
      }
    }
    const decodedTextForLang = [parsedPn, parsedTn, rawContext.replace(/[+&]/g, " ")].filter(Boolean).join(" ");
    const detectedLangInfo = reqLang === "auto" ? detectLanguageFromText(decodedTextForLang, fbLang) : getLanguageInfo(reqLang, "high");
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);
    const candidateUpi = (parsedPa || (typeof upiId === "string" ? upiId : "")).trim();
    if (!candidateUpi) {
      res.status(400).json({ error: "Please enter a UPI ID (e.g. name@okaxis) or valid UPI QR URI to inspect." });
      return;
    }
    const raw = candidateUpi;
    const normalized = raw.toLowerCase();
    const vpaRegex = /^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/;
    if (!vpaRegex.test(normalized)) {
      const invalidBreakdown = {
        finalScore: 58,
        maxPossibleScore: 100,
        ruleScore: 58,
        aiScore: null,
        ruleWeightPercent: 100,
        aiWeightPercent: 0,
        isMultiVectorCritical: false,
        reachedMaxScore: false,
        summary: "Scored 58/100 because the address fails standard NPCI VPA syntax (username@bankhandle); not 100/100 because no collect trap or confirmed phishing URL was present.",
        calculationNote: "Invalid VPA Syntax Threshold = 58/100",
        detectedIndicators: [
          {
            id: "invalid_vpa_syntax",
            label: "Invalid UPI VPA Format",
            impact: 58,
            impactType: "floor",
            detail: "Address does not match standard identifier@psp format.",
            matchedEvidence: raw
          }
        ],
        dampeners: [],
        absentIndicators: [
          { id: "upi_collect_trap", label: localCopy.scoreTransparency.checks.upi_collect_trap },
          { id: "url_phishing", label: localCopy.scoreTransparency.checks.url_phishing },
          { id: "lure_advance_fee", label: localCopy.scoreTransparency.checks.lure_advance_fee }
        ],
        labels: localCopy.scoreTransparency.labels
      };
      res.json({
        verdict: "Suspicious",
        detailedRiskLevel: "MEDIUM RISK",
        riskScore: 58,
        confidence: 92,
        category: "Invalid UPI Payment Address",
        summary: "Invalid UPI Virtual Payment Address (VPA) syntax.",
        whySuspicious: [
          "Genuine UPI IDs follow the format username@bankhandle without spaces, URLs, or special characters.",
          "Scammers sometimes disguise phishing handles or malformed QR payment tags to mislead payers."
        ],
        warningSigns: ["Invalid VPA format (expected identifier@psp)"],
        safeIndicators: [],
        safetySuggestions: [
          "Do not scan or pay to malformed UPI addresses; verify the official merchant QR inside a trusted app.",
          "Never approve a UPI Collect request expecting to receive money."
        ],
        detectedLanguage: detectedLangInfo,
        localizedLabels: {
          ...localCopy.labels,
          verdictLabel: localCopy.verdicts.suspicious
        },
        scoreBreakdown: invalidBreakdown,
        details: {
          "Extracted UPI ID": raw,
          "PSP Handle": "Invalid",
          "Handle Verification": "Syntax Error",
          ...parsedPn ? { "Payee Name": parsedPn } : {},
          ...parsedAm ? { Amount: `\u20B9${parsedAm}` } : {},
          ...parsedTn ? { "Payment Note": parsedTn } : {}
        },
        disclaimer: localCopy.disclaimer
      });
      return;
    }
    const [localPart, handle] = normalized.split("@");
    const knownHandles = /* @__PURE__ */ new Set([
      "oksbi",
      "okhdfcbank",
      "okicici",
      "okaxis",
      "ybl",
      "ibl",
      "axl",
      "paytm",
      "ptyes",
      "ptsbi",
      "pthdfc",
      "ptaxis",
      "sbi",
      "upi",
      "icici",
      "hdfcbank",
      "axisbank",
      "kotak",
      "apl",
      "rapl",
      "fbl",
      "indus",
      "yesbank",
      "bandhan",
      "federal",
      "barodampay",
      "mahb",
      "cnrb",
      "unionbank",
      "pnb",
      "ikwik",
      "pingpay",
      "jio",
      "airtel",
      "freecharge",
      "slice",
      "jupiteraxis",
      "naviaxis",
      "superyes",
      "hdfcbankjd",
      "yespay",
      "idfcbank",
      "postbank",
      "cbin",
      "sib"
    ]);
    const warningSigns = [];
    const whySuspicious = [];
    const suggestionsSet = /* @__PURE__ */ new Set();
    let score = 6;
    let detectedCategory = "QR Payment URI";
    const upiContributions = [
      {
        id: "upi_baseline",
        label: "Unverified Beneficiary Baseline",
        impact: 6,
        impactType: "baseline",
        detail: "Baseline +6 caution score until recipient name is verified inside your UPI app."
      }
    ];
    let hasMaliciousEmbeddedUrl = false;
    let hasUnverifiedEmbeddedUrl = false;
    const handleRecognized = knownHandles.has(handle);
    if (!handleRecognized) {
      score += 39;
      upiContributions.push({
        id: "unrecognized_psp",
        label: "Unrecognized / Uncommon UPI PSP Handle",
        impact: 39,
        impactType: "increase",
        detail: `@${handle} is not among major recognized NPCI banking handles (+39).`,
        matchedEvidence: `@${handle}`
      });
      warningSigns.push(`Unrecognized or uncommon UPI PSP handle (@${handle}) \u2014 requires manual verification.`);
      whySuspicious.push(
        `@${handle} is not among major recognized NPCI banking PSP handles; inspect the verified beneficiary name inside your UPI app before sending any money.`
      );
      suggestionsSet.add(
        `Confirm the exact verified legal recipient name shown inside your UPI app before authorizing payments to @${handle}.`
      );
    }
    const combinedContextLower = [
      localPart,
      parsedPn.toLowerCase(),
      parsedTn.toLowerCase(),
      rawContext.replace(/\+/g, " ").toLowerCase()
    ].filter(Boolean).join(" ");
    const scamKeywords = [
      "kyc",
      "refund",
      "cashback",
      "prize",
      "lottery",
      "winner",
      "reward",
      "helpline",
      "customercare",
      "support",
      "verify",
      "unblock",
      "collect",
      "customs",
      "police",
      "rbi",
      "pmcare",
      "army",
      "olx",
      "claim",
      "bonus"
    ];
    const matchedKeywords = scamKeywords.filter(
      (kw) => localPart.includes(kw) || parsedPn.toLowerCase().includes(kw)
    );
    if (matchedKeywords.length > 0) {
      score += 54;
      upiContributions.push({
        id: "upi_scam_keywords",
        label: localCopy.scoreTransparency.checks.kyc_impersonation,
        impact: 54,
        impactType: "increase",
        detail: `Scam/impersonation keywords detected in VPA or payee name (+54).`,
        matchedEvidence: matchedKeywords.join(", ")
      });
      warningSigns.push(
        `Impersonation or scam lure keyword(s) in UPI address/name: ${matchedKeywords.join(", ")}.`
      );
      whySuspicious.push(
        'Legitimate bank refunds, KYC teams, customer support, and prize payouts never ask consumer payments through UPI IDs with terms like "refund", "kyc", "prize", or "support".'
      );
      detectedCategory = matchedKeywords.some((k) => ["prize", "lottery", "winner", "reward", "bonus", "claim"].includes(k)) ? localCopy.categories.scamLottery : localCopy.categories.scamUpi;
    }
    const payToReceiveCue = /(?:scan|pay|send|enter\s*(?:your\s*)?(?:upi\s*)?pin|approve|accept).{0,55}(?:receive|get|claim|win|cashback|refund|reward|prize|bonus)/i.test(
      combinedContextLower
    ) || /(?:receive|get|claim|unlock).{0,45}(?:reward|prize|cashback|refund|money|amount|₹|rs).{0,55}(?:pay|scan|pin|approve|send)/i.test(
      combinedContextLower
    ) || isUpiUri && uriAction === "collect" || Boolean(parsedAm && Number(parsedAm) > 0) && /(reward|prize|lottery|winner|cashback|refund|gift|claim|bonus|lucky)/i.test(combinedContextLower);
    if (payToReceiveCue) {
      const prev = score;
      score = Math.max(score + 50, 76);
      upiContributions.push({
        id: "upi_collect_trap",
        label: localCopy.scoreTransparency.checks.upi_collect_trap,
        impact: score - prev,
        impactType: "increase",
        detail: `Payment collect or pay-to-receive trap detected (+50 / min floor 76).`,
        matchedEvidence: isUpiUri ? `${uriScheme}${uriAction}` : "Pay-to-Receive Lure"
      });
      detectedCategory = "UPI Payment Collection Scam";
      warningSigns.push(
        "Payment collection trap: scanning this QR or approving the UPI request debits your account instead of crediting a reward or refund."
      );
      whySuspicious.push(
        "In UPI, scanning a payment QR, entering a UPI PIN, or authorizing an amount ALWAYS sends money out of your bank account\u2014you NEVER pay or enter a PIN to receive money or rewards."
      );
      suggestionsSet.add(
        "Cancel and close the UPI payment screen immediately; you never need to scan a QR code or pay a fee to receive a reward, cashback, or refund."
      );
      suggestionsSet.add(
        "Block the sender and report this payment trap to Cybercrime Helpline 1930 or cybercrime.gov.in."
      );
    }
    const prizeInNote = /\b(lottery|lucky\s*draw|kbc|jackpot|bumper\s*prize|won\s*(?:₹|rs\.?)?\s*\d+|reward|prize\s*money|cashback\s*winner)\b/i.test(
      `${parsedPn} ${parsedTn}`
    );
    if (prizeInNote && !payToReceiveCue) {
      const prev = score;
      score = Math.max(score + 48, 74);
      upiContributions.push({
        id: "upi_prize_note",
        label: localCopy.scoreTransparency.checks.lure_advance_fee,
        impact: score - prev,
        impactType: "increase",
        detail: `Lottery or prize lure inside UPI note/payee details (+48 / min floor 74).`,
        matchedEvidence: parsedTn || parsedPn
      });
      detectedCategory = localCopy.categories.scamLottery;
      warningSigns.push(
        "UPI note or payee name promotes an unexpected lottery, prize, or cash reward claim."
      );
      whySuspicious.push(
        "Fraudsters embed fake prize or reward claims in QR transaction notes to trick victims into authorizing an outgoing payment."
      );
      suggestionsSet.add(
        "Do not pay processing fees, taxes, or deposits via QR code to claim any unexpected reward or lottery."
      );
    }
    if (parsedUrl) {
      const embeddedUrlAnalysis = await analyzeUrlsInText(parsedUrl, { skipLiveCheck: false });
      if (embeddedUrlAnalysis.hasMaliciousUrl || embeddedUrlAnalysis.liveThreatDetected) {
        hasMaliciousEmbeddedUrl = true;
        const prev = score;
        score = Math.max(score + 35, 84);
        upiContributions.push({
          id: "upi_embedded_malicious_url",
          label: localCopy.scoreTransparency.checks.url_phishing,
          impact: score - prev,
          impactType: "increase",
          detail: `Embedded malicious or phishing URL in &url parameter (+35 / min floor 84).`,
          matchedEvidence: parsedUrl
        });
        detectedCategory = localCopy.categories.scamPhishingUrl;
        warningSigns.push(`QR payment URI embeds a suspicious or phishing URL (${parsedUrl}).`);
        whySuspicious.push("Attackers attach deceptive merchant or verification links inside UPI QR parameters.");
        suggestionsSet.add("Do not open the embedded website link attached to this UPI QR code.");
      } else if (embeddedUrlAnalysis.hasUnverifiedExternalUrl || embeddedUrlAnalysis.hasShortenedUrl) {
        hasUnverifiedEmbeddedUrl = true;
        const prev = score;
        score = Math.max(score + 20, 44);
        upiContributions.push({
          id: "upi_embedded_unverified_url",
          label: localCopy.scoreTransparency.checks.url_phishing,
          impact: score - prev,
          impactType: "increase",
          detail: `Unverified external or shortened URL in &url parameter (+20 / min floor 44).`,
          matchedEvidence: parsedUrl
        });
        warningSigns.push(`UPI QR contains an unverified external merchant URL (${parsedUrl}).`);
      }
    }
    const clampedScore = Math.max(0, Math.min(100, score));
    const isUnfamiliarHandleOnly = !handleRecognized && matchedKeywords.length === 0 && !payToReceiveCue && !prizeInNote;
    const upiAbsentChecks = [
      handleRecognized ? { id: "unrecognized_psp", label: "Unrecognized / Uncommon UPI PSP Handle" } : null,
      matchedKeywords.length === 0 ? { id: "kyc_impersonation", label: localCopy.scoreTransparency.checks.kyc_impersonation } : null,
      !payToReceiveCue ? { id: "upi_collect_trap", label: localCopy.scoreTransparency.checks.upi_collect_trap } : null,
      !prizeInNote ? { id: "lure_advance_fee", label: localCopy.scoreTransparency.checks.lure_advance_fee } : null,
      !hasMaliciousEmbeddedUrl && !hasUnverifiedEmbeddedUrl ? { id: "url_phishing", label: localCopy.scoreTransparency.checks.url_phishing } : null
    ].filter((x) => Boolean(x));
    const upiScoreBreakdown = {
      finalScore: clampedScore,
      maxPossibleScore: 100,
      ruleScore: clampedScore,
      aiScore: null,
      ruleWeightPercent: 100,
      aiWeightPercent: 0,
      isMultiVectorCritical: clampedScore >= 81 && upiContributions.length > 2,
      reachedMaxScore: clampedScore === 100,
      summary: clampedScore === 100 ? "Reached 100/100 genuinely due to multiple combined high-risk UPI fraud traps hitting the maximum ceiling." : warningSigns.length === 0 ? `Scored ${clampedScore}/100: Recognized NPCI handle (@${handle}) with valid VPA syntax and zero fraud traps; ${clampedScore}/100 reflects standard unverified-payee baseline caution.` : `Scored ${clampedScore}/100 from ${upiContributions.filter((c) => c.impactType !== "baseline").length} detected UPI risk indicator(s) added onto the +6 baseline; remaining threat checks were absent.`,
      calculationNote: upiContributions.map((c) => `${c.label.split(" ")[0]}: +${c.impact}`).join(" \xB7 ") + ` -> Final: ${clampedScore}/100`,
      detectedIndicators: upiContributions,
      dampeners: [],
      absentIndicators: upiAbsentChecks,
      labels: localCopy.scoreTransparency.labels
    };
    const detailedRiskLevel = clampedScore >= 81 ? "CRITICAL RISK" : clampedScore >= 61 ? "HIGH RISK" : isUnfamiliarHandleOnly ? "UNCERTAIN \u2013 NEEDS VERIFICATION" : clampedScore >= 41 ? "MEDIUM RISK" : clampedScore >= 21 ? "MODERATE RISK" : "LOW RISK";
    const verdict = clampedScore >= 61 ? "High Risk" : isUnfamiliarHandleOnly ? "Uncertain" : clampedScore >= 21 ? "Suspicious" : "Safe Indicators";
    const safeIndicators = [];
    if (warningSigns.length === 0 && clampedScore <= 20) {
      safeIndicators.push(`Recognized NPCI PSP bank handle (@${handle}).`);
      safeIndicators.push(
        "VPA syntax is valid with no refund, prize-claim, KYC, or payment-collection trap indicators in the QR payload."
      );
    }
    const baseSummary = clampedScore >= 81 ? "Critical UPI payment fraud indicators detected. Approving this QR request will debit your account under a deceptive pretext." : clampedScore >= 61 ? "High-risk payment collection or impersonation indicators detected in this UPI QR payload." : isUnfamiliarHandleOnly ? `Flagged for verification: payment address uses an unfamiliar PSP handle (@${handle}). Confirm the verified recipient name in your UPI app before paying.` : clampedScore >= 21 ? "Suspicious or unverified payment indicators found; verify the merchant identity before paying." : "Payment address uses a recognized banking PSP handle with no scam trap indicators detected; always confirm the recipient name in your UPI app before authorizing.";
    const baseWhy = whySuspicious.length > 0 ? whySuspicious : ["No fraud, reward-claim, or impersonation keywords detected in the VPA or QR parameters."];
    suggestionsSet.add(
      "Always verify the registered beneficiary name and exact amount displayed inside your official UPI app before entering your UPI PIN."
    );
    if (clampedScore <= 20 && !payToReceiveCue) {
      suggestionsSet.add("Only complete QR payments for trusted merchants or confirmed contacts.");
    }
    const baseSuggestions = Array.from(suggestionsSet).slice(0, 4);
    const fallbackVerdictLabel = clampedScore >= 81 ? detectedLangInfo.code === "kn" ? "\u0CA4\u0CC0\u0CB5\u0CCD\u0CB0 \u0C85\u0CAA\u0CBE\u0CAF" : detectedLangInfo.code === "hi" ? "\u0917\u0902\u092D\u0940\u0930 \u091C\u094B\u0916\u093F\u092E" : "Critical Risk" : verdict === "High Risk" ? localCopy.verdicts.highRisk : verdict === "Uncertain" ? localCopy.verdicts.uncertain : verdict === "Suspicious" ? localCopy.verdicts.suspicious : localCopy.verdicts.safeIndicators;
    let localizedSummary = baseSummary;
    let localizedWhy = baseWhy;
    let localizedWarnings = warningSigns;
    let localizedSafe = safeIndicators;
    let localizedSuggestions = baseSuggestions;
    let localizedVerdictLabel = fallbackVerdictLabel;
    const ai = getGenAIClient();
    if (ai && detectedLangInfo.code !== "en") {
      try {
        const langDesc = `${detectedLangInfo.name} (${detectedLangInfo.nativeName})`;
        const aiRes = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Translate and clearly explain this UPI VPA inspection in simple ${langDesc}.
UPI ID: ${raw}
Payee Name: ${parsedPn || "None"}
Amount: ${parsedAm || "None"}
Note: ${parsedTn || "None"}
Verdict: ${verdict} (${clampedScore}/100)
Summary: ${baseSummary}
Why: ${JSON.stringify(baseWhy)}
Warnings: ${JSON.stringify(warningSigns)}
Safe Indicators: ${JSON.stringify(safeIndicators)}
Suggestions: ${JSON.stringify(baseSuggestions)}`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type3.OBJECT,
              properties: {
                verdictLabel: { type: Type3.STRING },
                summary: { type: Type3.STRING },
                whySuspicious: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                warningSigns: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                safeIndicators: { type: Type3.ARRAY, items: { type: Type3.STRING } },
                safetySuggestions: { type: Type3.ARRAY, items: { type: Type3.STRING } }
              }
            }
          }
        });
        const parsed = JSON.parse((aiRes.text ?? "{}").trim());
        if (parsed.summary) localizedSummary = String(parsed.summary);
        if (parsed.verdictLabel) localizedVerdictLabel = String(parsed.verdictLabel);
        if (Array.isArray(parsed.whySuspicious) && parsed.whySuspicious.length) localizedWhy = parsed.whySuspicious;
        if (Array.isArray(parsed.warningSigns) && warningSigns.length) localizedWarnings = parsed.warningSigns;
        if (Array.isArray(parsed.safeIndicators) && safeIndicators.length) localizedSafe = parsed.safeIndicators;
        if (Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length) localizedSuggestions = parsed.safetySuggestions;
      } catch {
      }
    }
    res.json({
      verdict,
      detailedRiskLevel,
      riskScore: clampedScore,
      confidence: warningSigns.length > 0 ? 90 : 80,
      category: detectedCategory,
      summary: localizedSummary,
      whySuspicious: localizedWhy,
      warningSigns: localizedWarnings,
      safeIndicators: localizedSafe,
      safetySuggestions: localizedSuggestions,
      extractedUpiId: raw,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel: localizedVerdictLabel
      },
      scoreBreakdown: upiScoreBreakdown,
      details: {
        ...isUpiUri ? { "QR Payment Type": `${uriScheme}${uriAction}` } : {},
        "Extracted UPI ID": raw,
        "PSP Handle": `@${handle} (${handleRecognized ? "Recognized Bank Handle" : "Unrecognized Handle \u2014 Verify"})`,
        ...parsedPn ? { "Payee Name": parsedPn } : {},
        ...parsedAm ? { "Requested Amount": `\u20B9${parsedAm}` } : {},
        ...parsedTn ? { "Payment Note": parsedTn } : {},
        ...parsedUrl ? { "Embedded URL": parsedUrl } : {}
      },
      disclaimer: localCopy.disclaimer
    });
  } catch (error) {
    console.error("UPI check error:", error);
    res.status(500).json({ error: error?.message || "Failed to check UPI ID." });
  }
});
app.post("/api/scan-screenshot", async (req, res) => {
  try {
    const { imageBase64, mimeType, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    const requestedLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const fbLang = typeof fallbackLanguage === "string" && fallbackLanguage.trim() ? fallbackLanguage.trim() : "en";
    const ALLOWED_SCREENSHOT_HINTS = /* @__PURE__ */ new Set(["auto", "social", "payments", "jobs", "banking", "links", "calls", "gaming"]);
    const rawCategoryHint = typeof scamCategoryHint === "string" && scamCategoryHint.trim() ? scamCategoryHint.trim().toLowerCase() : void 0;
    const safeCategoryHint = rawCategoryHint && ALLOWED_SCREENSHOT_HINTS.has(rawCategoryHint) ? rawCategoryHint : void 0;
    if (!imageBase64 || typeof imageBase64 !== "string") {
      res.status(400).json({ error: "Please upload a screenshot image to analyze." });
      return;
    }
    const allowedMimes = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);
    const safeMime = allowedMimes.has(String(mimeType)) ? String(mimeType) : "image/png";
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: "Screenshot AI Vision requires GEMINI_API_KEY on the server. Paste the message text into the Message Scanner or configure GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }
    const langDirective = requestedLang === "auto" ? `Auto-detect whether the primary language visible in the screenshot is English, Kannada, or Hindi (if unclear default to ${getLanguageInfo(fbLang).name}) and write all output fields in THAT exact detected language.` : `Respond strictly in ${getLanguageInfo(requestedLang).name} (${getLanguageInfo(requestedLang).nativeName}).`;
    const categoryFocusNote = safeCategoryHint && safeCategoryHint !== "auto" ? `User-selected scam category focus: ${safeCategoryHint}.` : "Evaluate across all 6 active scam categories: Social Media (Instagram, WhatsApp, Facebook, Telegram, YouTube, Snapchat impersonation, fake sponsorships, suspicious DMs/groups), Payments & UPI (fake QR codes, collect requests, enter-PIN-to-receive traps, refund fraud), Jobs & Internships (fake recruitment, WFH task fraud, registration fees), Banking & Investments (fake KYC/PAN suspension threats, bank freeze alerts, Ponzi schemes), Links & Phishing (lookalike domains, credential harvesting URLs), and Calls & Messages (OTP theft, fake customer support numbers, digital arrest threats).";
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime === "image/jpg" ? "image/jpeg" : safeMime,
              data: imageBase64
            }
          },
          {
            text: `Analyze this screenshot of a message, social media DM/post, website, email, or payment request for cybersecurity scam indicators. ${categoryFocusNote} ${langDirective} Extract all visible text, URLs, handles, phone numbers, or UPI IDs. Never claim something is definitely safe or fraudulent without verifiable visual or textual evidence, and never claim external account or domain verification unless explicitly shown in the image.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type3.OBJECT,
          properties: {
            detectedLanguageCode: { type: Type3.STRING, description: "ISO 639-1 code of text in screenshot" },
            extractedText: { type: Type3.STRING },
            verdictLabel: { type: Type3.STRING, description: "Verdict label in detected language" },
            verdict: { type: Type3.STRING, description: "Safe Indicators, Suspicious, or High Risk" },
            riskScore: { type: Type3.INTEGER },
            summary: { type: Type3.STRING },
            warningSigns: { type: Type3.ARRAY, items: { type: Type3.STRING } },
            safeIndicators: { type: Type3.ARRAY, items: { type: Type3.STRING } },
            safetySuggestions: { type: Type3.ARRAY, items: { type: Type3.STRING } }
          }
        }
      }
    });
    const parsed = JSON.parse((response.text ?? "{}").trim());
    const extractedText = String(parsed.extractedText || "");
    const detectedLangInfo = requestedLang === "auto" ? parsed.detectedLanguageCode ? getLanguageInfo(String(parsed.detectedLanguageCode), "high") : detectLanguageFromText(extractedText, fbLang) : getLanguageInfo(requestedLang, "high");
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);
    const hybridCheck = extractedText ? await analyzeMessageHybrid({
      content: extractedText,
      contentType: "General",
      language: detectedLangInfo.code,
      scamCategoryHint: safeCategoryHint,
      aiClient: null
    }) : null;
    const aiScore = typeof parsed.riskScore === "number" ? parsed.riskScore : 20;
    const mergedScore = hybridCheck ? Math.max(aiScore, hybridCheck.riskScore) : aiScore;
    const clampedScore = Math.max(0, Math.min(100, mergedScore));
    const verdict = clampedScore >= 70 ? "High Risk" : clampedScore >= 30 ? "Suspicious" : "Safe Indicators";
    const warningSigns = Array.from(
      /* @__PURE__ */ new Set([
        ...Array.isArray(parsed.warningSigns) ? parsed.warningSigns : [],
        ...hybridCheck && hybridCheck.riskScore >= 30 ? hybridCheck.warningSigns : []
      ])
    ).filter(Boolean);
    const verdictLabel = parsed.verdictLabel || (verdict === "High Risk" ? localCopy.verdicts.highRisk : verdict === "Suspicious" ? localCopy.verdicts.suspicious : localCopy.verdicts.safeIndicators);
    const visionIndicators = Array.isArray(parsed.warningSigns) && parsed.warningSigns.length > 0 ? parsed.warningSigns.slice(0, 4).map((w, i) => ({
      id: `vision_${i}`,
      label: i === 0 ? "Screenshot Vision Analysis" : `Visual Risk Signal #${i + 1}`,
      impact: i === 0 ? aiScore : 0,
      impactType: "ai_blend",
      detail: w
    })) : aiScore > 0 ? [
      {
        id: "vision_score",
        label: "Screenshot Vision Analysis",
        impact: aiScore,
        impactType: "ai_blend",
        detail: String(parsed.summary || "Visual scam indicators analyzed from image.")
      }
    ] : [];
    const combinedBreakdownIndicators = [
      ...hybridCheck?.scoreBreakdown?.detectedIndicators || [],
      ...visionIndicators.filter(
        (vi) => !(hybridCheck?.scoreBreakdown?.detectedIndicators || []).some(
          (di) => di.detail.toLowerCase().includes(vi.detail.toLowerCase().slice(0, 24))
        )
      )
    ];
    const screenshotScoreBreakdown = {
      finalScore: clampedScore,
      maxPossibleScore: 100,
      ruleScore: hybridCheck ? hybridCheck.riskScore : 0,
      aiScore,
      ruleWeightPercent: hybridCheck && hybridCheck.riskScore >= aiScore ? 100 : 0,
      aiWeightPercent: !hybridCheck || aiScore > hybridCheck.riskScore ? 100 : 0,
      isMultiVectorCritical: Boolean(
        clampedScore >= 81 && (hybridCheck?.scoreBreakdown?.isMultiVectorCritical || combinedBreakdownIndicators.length >= 2)
      ),
      reachedMaxScore: clampedScore === 100,
      summary: clampedScore === 0 ? localCopy.scoreTransparency.summaryZero : clampedScore === 100 ? localCopy.scoreTransparency.summaryCriticalMax(Math.max(1, combinedBreakdownIndicators.length)) : `Scored ${clampedScore}/100 (higher of Gemini Vision ${aiScore}/100 and Extracted Text Rules ${hybridCheck?.riskScore ?? 0}/100).`,
      calculationNote: `Max(Gemini Vision ${aiScore}/100, Text Rules ${hybridCheck?.riskScore ?? 0}/100) = ${clampedScore}/100`,
      detectedIndicators: combinedBreakdownIndicators,
      dampeners: hybridCheck?.scoreBreakdown?.dampeners || [],
      absentIndicators: hybridCheck?.scoreBreakdown?.absentIndicators || Object.entries(localCopy.scoreTransparency.checks).map(([id, label]) => ({ id, label })),
      labels: localCopy.scoreTransparency.labels
    };
    res.json({
      verdict,
      riskScore: clampedScore,
      confidence: 88,
      extractedText,
      summary: parsed.summary || hybridCheck?.explanation || "Screenshot analysis completed.",
      whySuspicious: warningSigns.length > 0 ? warningSigns : ["No strong visual or textual scam patterns were identified in the uploaded screenshot."],
      warningSigns,
      safeIndicators: Array.isArray(parsed.safeIndicators) && parsed.safeIndicators.length > 0 ? parsed.safeIndicators : warningSigns.length === 0 ? ["Visible text and interface elements show no clear phishing or payment-trap tactics."] : [],
      safetySuggestions: Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length > 0 ? parsed.safetySuggestions : hybridCheck?.safetyActions || localCopy.actions.low,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel
      },
      scoreBreakdown: screenshotScoreBreakdown,
      details: {
        source: "Screenshot Image + Gemini 4 Hydrogen Vision",
        extractedUrls: hybridCheck?.urlSummary?.urlsFound?.join(", ") || "None detected"
      },
      disclaimer: localCopy.disclaimer
    });
  } catch (error) {
    console.error("Screenshot scan error:", error);
    res.status(500).json({
      error: error?.message || "Failed to analyze screenshot image. Please try again."
    });
  }
});
app.post("/api/recommend", async (req, res) => {
  try {
    const { contextType, summaryData, language } = req.body || {};
    const targetLang = language === "kn" || language === "hi" ? language : "en";
    const langLabel = targetLang === "kn" ? "Kannada (\u0C95\u0CA8\u0CCD\u0CA8\u0CA1)" : targetLang === "hi" ? "Hindi (\u0939\u093F\u0928\u094D\u0926\u0940)" : "English";
    const ai = getGenAIClient();
    if (!ai || !summaryData) {
      res.json({ aiTip: null, source: "rule-engine" });
      return;
    }
    const prompt = `Provide ONE concise, practical, non-generic 2-sentence cybersecurity coaching recommendation in ${langLabel} strictly grounded in these actual user metrics (do not invent any scores or topics not listed):
Context: ${String(contextType || "learning")}
Metrics: ${JSON.stringify(summaryData)}`;
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: `You are CyberShield Coach. Give concise, specific, encouraging feedback strictly based on provided user activity in ${langLabel}. Never invent progress.`
      }
    });
    res.json({
      aiTip: response.text?.trim() || null,
      source: "gemini-4-hydrogen"
    });
  } catch {
    res.json({ aiTip: null, source: "rule-engine" });
  }
});
function splitTtsChunks(rawText, maxLen = 175) {
  const cleaned = rawText.replace(/\s+/g, " ").trim().slice(0, 2400);
  if (!cleaned) return [];
  const sentences = cleaned.split(/(?<=[.!?।|])\s+/);
  const chunks = [];
  let current = "";
  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current ? `${current} ${sentence}` : sentence).length <= maxLen) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) {
        chunks.push(current);
        current = "";
      }
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        const words = sentence.split(/\s+/);
        for (const word of words) {
          if (word.length > maxLen) {
            if (current) {
              chunks.push(current);
              current = "";
            }
            for (let i = 0; i < word.length; i += maxLen) {
              chunks.push(word.slice(i, i + maxLen));
            }
          } else if ((current ? `${current} ${word}` : word).length <= maxLen) {
            current = current ? `${current} ${word}` : word;
          } else {
            if (current) chunks.push(current);
            current = word;
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
var ttsCache = /* @__PURE__ */ new Map();
function getWarmNarratorStyle(langCode, bcp47) {
  if (langCode === "kn") {
    return "Warm, friendly, calm, professional cybersecurity educator speaking smooth natural Kannada (kn-IN) at a comfortable conversational pace with clear native pronunciation.";
  }
  if (langCode === "hi") {
    return "Warm, friendly, calm, professional cybersecurity educator speaking smooth natural Hindi (hi-IN) at a comfortable conversational pace with clear native pronunciation.";
  }
  if (langCode === "en") {
    return "Warm, friendly, calm, professional cybersecurity educator speaking natural conversational English at an easy-to-follow pace with clear articulation.";
  }
  return `Warm, friendly, calm, professional narrator speaking naturally and clearly in language code "${bcp47}" at a comfortable pace.`;
}
var geminiTtsCooldownUntil = 0;
app.post("/api/tts", async (req, res) => {
  try {
    const { text, language } = req.body || {};
    const rawLang = typeof language === "string" && language.trim() ? language.trim() : "en";
    const baseLang = rawLang.toLowerCase().split(/[-_]/)[0];
    const knownLang = getLanguageInfo(rawLang, "high");
    const langInfo = baseLang === "en" || baseLang === "kn" || baseLang === "hi" ? knownLang : {
      code: baseLang.slice(0, 5),
      name: baseLang,
      nativeName: baseLang,
      bcp47: rawLang.includes("-") ? rawLang : baseLang,
      ttsCode: baseLang.slice(0, 5),
      rtl: baseLang === "ar" || baseLang === "ur" || baseLang === "he",
      confidence: "high"
    };
    if (!text || typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Text is required for speech synthesis." });
      return;
    }
    const normalizedText = text.replace(/\s+/g, " ").trim();
    const cacheKey = `${langInfo.code}::${normalizedText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }
    const chunks = splitTtsChunks(normalizedText, 175);
    if (!chunks.length) {
      res.status(400).json({ error: "Text is empty after normalization." });
      return;
    }
    const ttsAi = getTtsGenAIClient();
    if (ttsAi && chunks.join(" ").length <= 1200 && Date.now() >= geminiTtsCooldownUntil) {
      try {
        const langInstruction = getWarmNarratorStyle(langInfo.code, langInfo.bcp47);
        const response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: chunks.join(" "),
                  speechMetadata: {
                    style: langInstruction
                  }
                }
              ]
            }
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Zephyr" }
              }
            }
          }
        });
        const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        const base64Audio = inlinePart?.data;
        if (base64Audio) {
          const payload = {
            mimeType: inlinePart?.mimeType || "audio/wav",
            audioChunks: [base64Audio],
            engine: "gemini-tts",
            language: langInfo.code
          };
          if (ttsCache.size >= 80) {
            const firstKey = ttsCache.keys().next().value;
            if (firstKey) ttsCache.delete(firstKey);
          }
          ttsCache.set(cacheKey, payload);
          res.json(payload);
          return;
        }
      } catch (geminiErr) {
        const errStr = String(geminiErr?.message || geminiErr);
        if (errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("Quota exceeded")) {
          geminiTtsCooldownUntil = Date.now() + 3 * 3600 * 1e3;
          console.info("Gemini TTS quota exhausted (429). Entering 3h cooldown and using Google Translate TTS fallback.");
        } else {
          console.warn("Gemini TTS fallback to Google Translate TTS:", geminiErr?.message || geminiErr);
        }
      }
    }
    const audioChunks = [];
    for (const chunk of chunks) {
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(langInfo.ttsCode)}&q=${encodeURIComponent(chunk)}`;
      const upstream = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/"
        }
      });
      if (!upstream.ok) {
        throw new Error(`TTS upstream HTTP ${upstream.status}`);
      }
      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > 0) {
        audioChunks.push(Buffer.from(arrayBuf).toString("base64"));
      }
    }
    if (audioChunks.length === 0) {
      res.status(502).json({
        error: `Unable to generate ${langInfo.name} speech audio. Please try again.`
      });
      return;
    }
    res.json({
      mimeType: "audio/mpeg",
      audioChunks,
      engine: "google-tts",
      language: langInfo.code
    });
  } catch (err) {
    console.error("TTS error:", err);
    res.status(502).json({
      error: err?.message || "Speech synthesis service is currently unavailable."
    });
  }
});
app.post("/api/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType, languageHint } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== "string") {
      res.status(400).json({ error: "Audio recording payload is required." });
      return;
    }
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: "Voice transcription fallback requires GEMINI_API_KEY on the server or a browser supporting SpeechRecognition."
      });
      return;
    }
    const hintText = languageHint && languageHint !== "auto" ? `Transcribe the spoken audio accurately in the language "${String(languageHint)}". Preserve the original native script accurately. Return only the transcribed text.` : "Transcribe the spoken audio accurately in its original spoken language and native script (any language). Return only the transcribed text.";
    const response = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: typeof mimeType === "string" && mimeType ? mimeType : "audio/webm",
              data: audioBase64
            }
          },
          { text: hintText }
        ]
      }
    });
    const transcript = (response.text ?? "").trim();
    const detectedLanguage = detectLanguageFromText(transcript, languageHint && languageHint !== "auto" ? String(languageHint) : "en");
    res.json({ text: transcript, detectedLanguage });
  } catch (err) {
    console.error("Transcribe error:", err);
    res.status(500).json({ error: err?.message || "Unable to transcribe audio." });
  }
});
app.post("/api/cyber-assistant", async (req, res) => {
  try {
    const {
      message,
      history,
      language,
      imageBase64,
      imageMimeType,
      isFollowUpOnImage
    } = req.body || {};
    const hasImage = typeof imageBase64 === "string" && imageBase64.trim().length > 20;
    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (!cleanMessage && !hasImage) {
      res.status(400).json({
        error: "Please enter a cybersecurity question or upload a screenshot to analyze."
      });
      return;
    }
    if (cleanMessage.length > 3e3) {
      res.status(400).json({ error: "Question must be under 3,000 characters." });
      return;
    }
    if (hasImage && imageBase64.length > 9e6) {
      res.status(400).json({ error: "Uploaded image is too large. Please keep screenshots under 6 MB." });
      return;
    }
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: "Cybersecurity AI Assistant requires GEMINI_API_KEY on the server. Configure GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }
    const requestedLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const uiLang = requestedLang === "kn" || requestedLang === "hi" ? requestedLang : "en";
    const detectedUserLang = cleanMessage ? detectLanguageFromText(cleanMessage, uiLang) : getLanguageInfo(uiLang, "high");
    const safeHistory = Array.isArray(history) ? history.slice(-10).filter(
      (m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim().length > 0
    ).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      text: m.text.trim().slice(0, 1400)
    })) : [];
    const effectivePrompt = cleanMessage || (hasImage ? "Analyze this uploaded screenshot (SMS, WhatsApp, email, URL, QR code, or payment request) for cybersecurity & scam risk." : "");
    const conversationTranscript = safeHistory.length ? `${safeHistory.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`).join("\n")}
User: ${effectivePrompt}` : `User: ${effectivePrompt}`;
    const langDirective = requestedLang && requestedLang !== "auto" ? `User preference code is "${requestedLang}". IMPORTANT: If the user's latest message is clearly written in another language (Spanish, French, Tamil, Telugu, Malayalam, Marathi, Bengali, Kannada, Hindi, Arabic, German, etc.), ALWAYS respond in the exact same language as the user's latest message. Otherwise respond in "${requestedLang}".` : `Automatically detect the exact language and script of the user's latest message (or image text if only an image is sent) and write ALL output text fields (reply, topicCategory, indicators labels, safetyTips, instantProtectionSteps, followUpSuggestions) in that exact same language.`;
    const baseSystemInstruction = `You are CyberShield AI Assistant, a fast, accurate cybersecurity & scam-prevention expert supporting all languages.

${langDirective}

ALLOWED TOPICS ONLY:
- Scam prevention (UPI/payment fraud, fake calls, KYC/bank impersonation, social media, job, gaming & shopping scams)
- Phishing messages, links, QR codes, uploaded screenshots, emails, or calls
- Passwords, 2FA, privacy, malware/APK awareness, and cyber incident reporting (Helpline 1930 / cybercrime.gov.in)

STRICT RULES FOR ACCURACY & HONESTY:
1. Read the user's exact question and conversation history carefully; give a specific, directly relevant answer (never generic or repeated boilerplate).
2. NEVER fabricate or guess URLs, phone numbers, registration statuses, or facts just to reply quickly. If something cannot be verified from the input or screenshot alone, explicitly say it cannot be verified and explain how the user can verify it safely.
3. Keep the main reply crisp (2 to 4 clear, non-repetitive sentences) for fast reading.
4. Off-topic rule: If the prompt AND screenshot are unrelated to cybersecurity/scams/online safety, set isCybersecurityTopic = false, scamRiskScore = 0, riskVerdict = "INFO", indicators = [], safetyTips = [], instantProtectionSteps = [], followUpSuggestions = [], and politely explain in the user's language that you only cover cybersecurity and scam defense.

SCORING:
- Educational question: scamRiskScore 0-10, riskVerdict "INFO"
- Score strictly and consistently from actual detected scam indicators (never inflate single-indicator messages to 100/100; assign 0 if zero threat indicators are present):
  Verified safe / benign payload: 0-20 "SAFE"; Borderline / unverified: 21-54 "CAUTION"; Single-vector suspicious: 55-84 "SUSPICIOUS" or "HIGH_RISK"; Corroborated multi-vector severe fraud (reserve 100/100 strictly for maximum multi-vector critical threats): 85-100 "HIGH_RISK".
- Fill 2-4 concise indicators ("safe"|"suspicious"), 2-4 instantProtectionSteps, 2-3 contextual followUpSuggestions, detectedLanguageCode (ISO 639-1), and detectedLanguageName.`;
    const responseSchemaConfig = {
      type: Type3.OBJECT,
      properties: {
        isCybersecurityTopic: { type: Type3.BOOLEAN },
        topicCategory: { type: Type3.STRING },
        reply: { type: Type3.STRING },
        detectedLanguageCode: { type: Type3.STRING },
        detectedLanguageName: { type: Type3.STRING },
        scamRiskScore: { type: Type3.INTEGER },
        riskVerdict: { type: Type3.STRING },
        indicators: {
          type: Type3.ARRAY,
          items: {
            type: Type3.OBJECT,
            properties: {
              label: { type: Type3.STRING },
              status: { type: Type3.STRING }
            },
            required: ["label", "status"]
          }
        },
        safetyTips: {
          type: Type3.ARRAY,
          items: { type: Type3.STRING }
        },
        instantProtectionSteps: {
          type: Type3.ARRAY,
          items: { type: Type3.STRING }
        },
        followUpSuggestions: {
          type: Type3.ARRAY,
          items: { type: Type3.STRING }
        }
      },
      required: [
        "isCybersecurityTopic",
        "topicCategory",
        "reply",
        "detectedLanguageCode",
        "scamRiskScore",
        "riskVerdict",
        "indicators",
        "safetyTips",
        "instantProtectionSteps",
        "followUpSuggestions"
      ]
    };
    const allowedMime = typeof imageMimeType === "string" && /^image\/(png|jpeg|jpg|webp|gif)$/i.test(imageMimeType.trim()) ? imageMimeType.trim().toLowerCase() === "image/jpg" ? "image/jpeg" : imageMimeType.trim().toLowerCase() : "image/png";
    const promptBodyText = `${hasImage ? isFollowUpOnImage ? "[Context: Follow-up question about attached screenshot.]\n" : "[Context: Attached screenshot for scam inspection.]\n" : ""}${conversationTranscript}`;
    const assistantContents = hasImage ? {
      parts: [
        {
          inlineData: {
            mimeType: allowedMime,
            data: imageBase64.replace(/^data:[^;]+;base64,/, "").trim()
          }
        },
        { text: promptBodyText }
      ]
    } : promptBodyText;
    const invokeModel = async (modelName, maxAttempts) => {
      const thinkingLevel = modelName === "gemini-3.5-flash-lite" ? ThinkingLevel2.MINIMAL : ThinkingLevel2.LOW;
      let lastErr = null;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
        }
        try {
          return await ai.models.generateContent({
            model: modelName,
            contents: assistantContents,
            config: {
              systemInstruction: baseSystemInstruction,
              thinkingConfig: { thinkingLevel },
              responseMimeType: "application/json",
              responseSchema: responseSchemaConfig
            }
          });
        } catch (err) {
          lastErr = err;
          const msg = String(err?.message || "");
          const code = typeof err?.status === "number" ? err.status : 0;
          const isQuota = code === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
          const transient = code === 500 || code === 502 || code === 503 || code === 504 || /503|UNAVAILABLE|high demand|overloaded/i.test(msg);
          if (isQuota || transient && modelName === "gemini-4-hydrogen") {
            if (modelName === "gemini-4-hydrogen") {
              hydrogenQuotaCooldownUntil = Date.now() + 45e3;
            }
            throw err;
          }
          if (!transient) throw err;
        }
      }
      throw lastErr;
    };
    const nowMs = Date.now();
    const skipHydrogen = nowMs < hydrogenQuotaCooldownUntil;
    const modelOrder = skipHydrogen ? ["gemini-3.5-flash-lite"] : ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];
    let response;
    let lastError = null;
    for (const candidateModel of modelOrder) {
      try {
        response = await invokeModel(candidateModel, candidateModel === "gemini-3.5-flash-lite" ? 2 : 1);
        if (response) break;
      } catch (err) {
        lastError = err;
        const msg = String(err?.message || "");
        const code = typeof err?.status === "number" ? err.status : 0;
        const recoverable = code === 429 || code === 500 || code === 502 || code === 503 || code === 504 || /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|quota/i.test(msg);
        if (!recoverable) throw err;
      }
    }
    if (!response) {
      throw lastError || new Error("Unable to obtain AI response right now.");
    }
    const rawText = (response.text ?? "").trim();
    const cleanedJson = rawText.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    const jsonMatch = cleanedJson.match(/\{[\s\S]*\}/);
    let parsed = {};
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch (parseErr) {
        console.warn("Cyber assistant JSON parse fallback:", parseErr, rawText.slice(0, 200));
      }
    }
    const reply = typeof parsed.reply === "string" && parsed.reply.trim() ? parsed.reply.trim() : cleanedJson && !cleanedJson.startsWith("{") ? cleanedJson : "";
    if (!reply) {
      res.status(502).json({ error: "Received an empty response from CyberShield AI Assistant." });
      return;
    }
    const rawScore = Number(parsed.scamRiskScore);
    const scamRiskScore = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
    const validVerdicts = /* @__PURE__ */ new Set(["SAFE", "CAUTION", "SUSPICIOUS", "HIGH_RISK", "INFO"]);
    const rawVerdict = String(parsed.riskVerdict || "").toUpperCase().trim();
    const riskVerdict = validVerdicts.has(rawVerdict) ? rawVerdict : scamRiskScore >= 60 ? "HIGH_RISK" : scamRiskScore >= 30 ? "SUSPICIOUS" : scamRiskScore > 0 ? "SAFE" : "INFO";
    const respLangCode = typeof parsed.detectedLanguageCode === "string" && parsed.detectedLanguageCode.trim() ? parsed.detectedLanguageCode.trim().toLowerCase().slice(0, 8) : detectedUserLang.code;
    const respLangName = typeof parsed.detectedLanguageName === "string" && parsed.detectedLanguageName.trim() ? parsed.detectedLanguageName.trim() : detectedUserLang.name;
    const indicators = Array.isArray(parsed.indicators) ? parsed.indicators.filter((item) => item && typeof item.label === "string" && item.label.trim()).slice(0, 6).map((item) => ({
      label: String(item.label).trim(),
      status: String(item.status).toLowerCase() === "suspicious" ? "suspicious" : "safe"
    })) : [];
    const safetyTips = Array.isArray(parsed.safetyTips) ? parsed.safetyTips.filter((t) => typeof t === "string" && t.trim().length > 0).slice(0, 4) : [];
    const instantProtectionSteps = Array.isArray(parsed.instantProtectionSteps) ? parsed.instantProtectionSteps.filter((t) => typeof t === "string" && t.trim().length > 0).slice(0, 4) : safetyTips;
    const followUpSuggestions = Array.isArray(parsed.followUpSuggestions) ? parsed.followUpSuggestions.filter((t) => typeof t === "string" && t.trim().length > 0).slice(0, 3) : [];
    res.json({
      isCybersecurityTopic: typeof parsed.isCybersecurityTopic === "boolean" ? parsed.isCybersecurityTopic : true,
      topicCategory: typeof parsed.topicCategory === "string" ? parsed.topicCategory : "Cybersecurity",
      reply,
      scamRiskScore,
      riskVerdict,
      indicators,
      safetyTips,
      instantProtectionSteps,
      followUpSuggestions,
      detectedLanguage: {
        code: respLangCode,
        name: respLangName,
        nativeName: respLangName,
        bcp47: respLangCode.includes("-") ? respLangCode : respLangCode,
        ttsCode: respLangCode.split("-")[0],
        rtl: respLangCode.startsWith("ar") || respLangCode.startsWith("ur") || respLangCode.startsWith("he"),
        confidence: "high"
      }
    });
  } catch (err) {
    console.error("Cyber assistant error:", err);
    let rawMsg = String(err?.message || "");
    let upstreamCode = typeof err?.status === "number" ? err.status : void 0;
    try {
      const jsonIdx = rawMsg.indexOf("{");
      const parsedErr = JSON.parse(jsonIdx >= 0 ? rawMsg.slice(jsonIdx) : rawMsg);
      if (parsedErr?.error?.message) rawMsg = String(parsedErr.error.message);
      if (typeof parsedErr?.error?.code === "number") upstreamCode = parsedErr.error.code;
    } catch {
    }
    const isRateLimit = upstreamCode === 429 || /429|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(rawMsg);
    if (isRateLimit) {
      res.status(429).json({
        error: "The AI assistant is temporarily busy due to API rate limits. Please wait a moment and try again.",
        detail: rawMsg.slice(0, 240)
      });
      return;
    }
    const isHighDemand = upstreamCode === 503 || /503|UNAVAILABLE|high demand|overloaded/i.test(rawMsg);
    if (isHighDemand) {
      res.status(503).json({
        error: "The AI service is temporarily experiencing high demand. Please wait a moment and tap Retry.",
        detail: rawMsg.slice(0, 240)
      });
      return;
    }
    const status = upstreamCode && upstreamCode >= 400 && upstreamCode < 600 ? upstreamCode : 500;
    res.status(status).json({
      error: rawMsg ? `Cybersecurity AI Assistant error: ${rawMsg.slice(0, 240)}` : "Cybersecurity AI Assistant could not complete the request. Please try again."
    });
  }
});
app.post("/api/analyze-qr", async (req, res) => {
  try {
    const { rawPayload, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    if (!rawPayload || typeof rawPayload !== "string" || !rawPayload.trim()) {
      res.status(400).json({ error: "Decoded QR payload is empty or invalid." });
      return;
    }
    const payload = rawPayload.trim();
    if (payload.length > 8e3) {
      res.status(400).json({ error: "QR payload exceeds maximum length of 8,000 characters." });
      return;
    }
    const parsedQr = parseQrPayload(payload);
    const reqLang = typeof language === "string" && language.trim() ? language.trim() : "auto";
    const fbLang = typeof fallbackLanguage === "string" && fallbackLanguage.trim() ? fallbackLanguage.trim() : "en";
    const detectedLang = reqLang === "auto" ? detectLanguageFromText(parsedQr.textForAnalysis || payload, fbLang) : getLanguageInfo(reqLang, "high");
    const localCopy = getLocalizedScamCopy(detectedLang.code);
    const warningSigns = [];
    const safeIndicators = [];
    const safetySuggestions = /* @__PURE__ */ new Set();
    const flaggedTokens = /* @__PURE__ */ new Set();
    let score = 6;
    let category = parsedQr.formatLabel;
    let explanation = "";
    let relatedGuideId;
    const qrContributions = [
      {
        id: "qr_baseline",
        label: "Unverified QR Matrix Baseline",
        impact: 6,
        impactType: "baseline",
        detail: "Encoded QR payloads start with a +6 baseline caution until inspected."
      }
    ];
    const applyQrFloor = (floor, id, label, detail, matchedEvidence) => {
      const prev = score;
      score = Math.max(score, floor);
      qrContributions.push({
        id,
        label,
        impact: score > prev ? score - prev : 0,
        impactType: score > prev ? "floor" : "increase",
        detail: score > prev ? `${detail} (raised floor from ${prev} to ${score})` : `${detail} (threshold ${floor} already covered by higher score ${prev})`,
        matchedEvidence
      });
    };
    const firedQrChecks = /* @__PURE__ */ new Set();
    const urlTextForCheck = parsedQr.urlsToInspect.length > 0 ? parsedQr.urlsToInspect.join(" ") : "";
    const urlSummary = urlTextForCheck ? await analyzeUrlsInText(urlTextForCheck, { skipLiveCheck: false }) : null;
    const urlDetails = (urlSummary?.findings || []).map((f) => ({
      rawUrl: f.rawUrl,
      normalizedUrl: f.normalizedUrl,
      hostname: f.hostname,
      protocol: f.protocol,
      isShortener: f.isShortener,
      redirectChain: f.redirectChain,
      resolvedDestinationUrl: f.resolvedDestinationUrl,
      redirectStatus: f.redirectStatus,
      impersonatedBrand: f.impersonatedBrand,
      isOfficialTrustedDomain: f.isOfficialTrustedDomain,
      liveReputation: f.liveReputation,
      liveThreatTypes: f.liveThreatTypes
    }));
    if (urlSummary && urlSummary.findings.length > 0) {
      for (const f of urlSummary.findings) {
        if (!f.isValidFormat) {
          firedQrChecks.add("url_structure");
          applyQrFloor(52, `qr_malformed_${f.rawUrl}`, "Malformed URL Structure", `Malformed URL (${f.rawUrl})`, f.rawUrl);
          warningSigns.push(`Malformed or suspicious URL structure detected (${f.rawUrl}).`);
          flaggedTokens.add(f.rawUrl);
        }
        if (f.liveReputation === "malicious") {
          firedQrChecks.add("live_blocklist");
          applyQrFloor(
            92,
            `qr_live_${f.hostname}`,
            "Live Threat Intelligence Blocklist",
            `Flagged for ${f.liveThreatTypes.join(", ")}`,
            f.hostname || f.rawUrl
          );
          warningSigns.push(`Live threat intelligence flagged ${f.hostname} (${f.liveThreatTypes.join(", ")}).`);
          flaggedTokens.add(f.hostname || f.rawUrl);
          relatedGuideId = "guide-phishing";
        }
        if (f.impersonatedBrand) {
          firedQrChecks.add("brand_impersonation");
          const reasonLabel = f.impersonationReason === "misleading_subdomain" ? "misleading subdomain spoofing" : f.impersonationReason === "typosquatting" ? "lookalike typosquatting domain" : "unauthorized brand keyword in domain";
          applyQrFloor(
            84,
            `qr_brand_${f.hostname}`,
            "Brand Impersonation / Lookalike Domain",
            `Possible ${f.impersonatedBrand} impersonation via ${reasonLabel}`,
            f.hostname
          );
          warningSigns.push(`Possible ${f.impersonatedBrand} impersonation via ${reasonLabel} (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
          relatedGuideId = "guide-phishing";
        }
        if (f.isIpAddress) {
          firedQrChecks.add("obfuscated_host");
          applyQrFloor(74, `qr_ip_${f.hostname}`, "Raw IP Address Host", `Points to IP ${f.hostname}`, f.hostname);
          warningSigns.push(`QR link points directly to a raw IP address (${f.hostname}) instead of a verified domain.`);
          flaggedTokens.add(f.hostname);
        }
        if (f.isPunycode) {
          firedQrChecks.add("obfuscated_host");
          applyQrFloor(72, `qr_puny_${f.hostname}`, "Punycode Homograph Domain", `Internationalized domain ${f.hostname}`, f.hostname);
          warningSigns.push(`Internationalized Punycode domain (${f.hostname}) may disguise homograph lookalike characters.`);
          flaggedTokens.add(f.hostname);
        }
        if (f.hasCredentialAtSymbol) {
          firedQrChecks.add("obfuscated_host");
          applyQrFloor(78, `qr_at_${f.hostname}`, 'Credential "@" Redirect Trick', "URL uses @ host obfuscation", f.rawUrl);
          warningSigns.push('URL contains an "@" credential obfuscation symbol to mask the real destination host.');
          flaggedTokens.add(f.rawUrl);
        }
        if (f.hasDangerousExtension) {
          firedQrChecks.add("executable_command");
          applyQrFloor(86, `qr_apk_${f.hostname}`, "APK / Executable Download", "Triggers direct executable/APK download", f.rawUrl);
          warningSigns.push("QR code triggers a direct executable or APK file download\u2014common in banking spyware scams.");
          flaggedTokens.add(f.rawUrl);
          relatedGuideId = "guide-malware";
        }
        if (f.hasCredentialHarvestingPath || f.hasGenericBankPhishCue) {
          firedQrChecks.add("credential_path");
          applyQrFloor(78, `qr_cred_${f.hostname}`, "Credential / KYC Harvesting Path", `Suspicious login/KYC path in ${f.hostname}`, f.hostname);
          warningSigns.push(`Phishing login/KYC/credential path detected in URL (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
          relatedGuideId = "guide-phishing";
        }
        if (f.hasFakePrizeSlug) {
          firedQrChecks.add("prize_lure");
          applyQrFloor(76, `qr_prize_${f.hostname}`, "Fake Reward / Prize Slug", "URL path promotes prize/lottery bait", f.hostname);
          warningSigns.push("URL contains fake reward, lottery, or prize-claim bait.");
          flaggedTokens.add(f.hostname);
        }
        if (f.isShortener) {
          if (f.redirectStatus === "resolved_malicious") {
            firedQrChecks.add("redirect_shortener");
            applyQrFloor(
              86,
              `qr_short_mal_${f.hostname}`,
              "Shortener Redirecting to Threat Target",
              `Redirects to malicious destination (${f.resolvedDestinationUrl || "hidden"})`,
              f.hostname
            );
            warningSigns.push(
              `Shortened QR link (${f.hostname}) redirects to a high-risk destination (${f.resolvedDestinationUrl || "hidden"}).`
            );
          } else if (f.redirectStatus === "resolved_official") {
            safeIndicators.push(
              `Shortened QR link (${f.hostname}) resolved safely to official domain ${f.resolvedDestinationUrl}.`
            );
          } else {
            firedQrChecks.add("redirect_shortener");
            applyQrFloor(44, `qr_short_${f.hostname}`, "Shortened / Hidden Destination URL", `Hides final target via ${f.hostname}`, f.hostname);
            warningSigns.push(
              `Shortened URL (${f.hostname}) hides its final destination${f.resolvedDestinationUrl ? ` (${f.resolvedDestinationUrl})` : " and could not be verified"}.`
            );
          }
          flaggedTokens.add(f.hostname);
        } else if (f.hasRedirectParam || f.resolvedDestinationUrl) {
          if (f.redirectStatus === "resolved_malicious") {
            firedQrChecks.add("redirect_shortener");
            applyQrFloor(
              84,
              `qr_redir_mal_${f.hostname}`,
              "Malicious Embedded Redirect",
              `Forwards to suspicious target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget})`,
              f.resolvedDestinationUrl || f.embeddedRedirectTarget
            );
            warningSigns.push(
              `Embedded redirect sends users to a suspicious target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget}).`
            );
          } else if (f.redirectStatus !== "resolved_official") {
            firedQrChecks.add("redirect_shortener");
            applyQrFloor(
              42,
              `qr_redir_ext_${f.hostname}`,
              "Unverified Redirect Parameter",
              `Forwards to unverified target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget || "unknown"})`,
              f.resolvedDestinationUrl || f.embeddedRedirectTarget
            );
            warningSigns.push(
              `Redirect parameter forwards users to an unverified external target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget || "unknown"}).`
            );
          }
        }
        if (f.protocol === "http:") {
          firedQrChecks.add("unencrypted_channel");
          const prev = score;
          score = Math.max(score + 12, 32);
          qrContributions.push({
            id: `qr_http_${f.hostname}`,
            label: "Unencrypted HTTP Transport",
            impact: score - prev,
            impactType: "increase",
            detail: `Unencrypted HTTP connection (+12 / min floor 32) on ${f.hostname}.`,
            matchedEvidence: "http://"
          });
          warningSigns.push(`Unencrypted HTTP connection (${f.hostname}) exposes submitted data in plain text.`);
        }
        if (!f.isOfficialTrustedDomain && f.hasSuspiciousTld) {
          firedQrChecks.add("url_structure");
          applyQrFloor(46, `qr_tld_${f.hostname}`, "High-Abuse Domain TLD", `Domain uses high-abuse TLD (${f.hostname})`, f.hostname);
          warningSigns.push(`Domain uses a high-abuse top-level domain (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
        }
        if (!f.isOfficialTrustedDomain && f.hasSuspiciousParamsOrPath && !f.hasCredentialHarvestingPath) {
          firedQrChecks.add("url_structure");
          applyQrFloor(42, `qr_params_${f.hostname}`, "Suspicious URL Parameters", `Suspicious parameters on ${f.hostname}`, f.hostname);
          warningSigns.push(`Suspicious verification or lure keywords appear in URL (${f.hostname}).`);
        }
        if (f.isOfficialTrustedDomain && f.protocol !== "http:" && f.liveReputation !== "malicious" && !f.hasDangerousExtension) {
          safeIndicators.push(`Matches recognized official/trusted domain (${f.hostname}) over HTTPS.`);
        } else if (f.isValidFormat && !f.isOfficialTrustedDomain && warningSigns.length === 0) {
          firedQrChecks.add("unverified_domain");
          applyQrFloor(
            28,
            `qr_unverified_${f.hostname}`,
            "Unverified Third-Party Domain",
            `External domain (${f.hostname}) is not on the recognized official list`,
            f.hostname
          );
          warningSigns.push(
            `External third-party domain (${f.hostname}) could not be verified as an official portal; confirm authenticity before entering personal or payment info.`
          );
        }
      }
      if (score >= 45) {
        safetySuggestions.add("Do not enter passwords, OTPs, card numbers, or KYC details on this page.");
        safetySuggestions.add("Open the official brand website or mobile app directly instead of trusting the QR redirect.");
      }
    }
    if (parsedQr.format === "UPI_PAYMENT" && parsedQr.upi) {
      const upi = parsedQr.upi;
      const knownHandles = /* @__PURE__ */ new Set([
        "oksbi",
        "okhdfcbank",
        "okicici",
        "okaxis",
        "ybl",
        "ibl",
        "axl",
        "paytm",
        "ptyes",
        "ptsbi",
        "pthdfc",
        "ptaxis",
        "sbi",
        "upi",
        "icici",
        "hdfcbank",
        "axisbank",
        "kotak",
        "apl",
        "rapl",
        "fbl",
        "indus",
        "yesbank",
        "bandhan",
        "federal",
        "barodampay",
        "mahb",
        "cnrb",
        "unionbank",
        "pnb",
        "ikwik",
        "pingpay",
        "jio",
        "airtel",
        "freecharge",
        "slice",
        "jupiteraxis",
        "naviaxis",
        "superyes",
        "hdfcbankjd",
        "yespay",
        "idfcbank",
        "postbank",
        "cbin",
        "sib"
      ]);
      if (upi.action === "collect" || upi.action === "mandate") {
        firedQrChecks.add("upi_collect");
        applyQrFloor(
          82,
          "qr_upi_collect",
          localCopy.scoreTransparency.checks.upi_collect_trap,
          `Encodes UPI "${upi.action.toUpperCase()}" debit/mandate request`,
          `upi://${upi.action}`
        );
        category = "UPI Payment Collection Scam";
        warningSigns.push(
          `QR encodes a UPI "${upi.action.toUpperCase()}" request\u2014authorizing it debits your bank account or creates an auto-debit mandate.`
        );
        safetySuggestions.add("Cancel immediately if someone sent this QR claiming you will receive money, a refund, or a prize.");
        relatedGuideId = "guide-upi-scams";
      }
      if (upi.payeeAddress) {
        const normalizedVpa = upi.payeeAddress.toLowerCase();
        const vpaValid = /^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/.test(normalizedVpa);
        if (!vpaValid) {
          firedQrChecks.add("upi_syntax");
          applyQrFloor(62, "qr_upi_invalid", "Invalid UPI VPA Syntax", `Malformed payee address (${upi.payeeAddress})`, upi.payeeAddress);
          warningSigns.push(`Invalid UPI address syntax (${upi.payeeAddress}).`);
          flaggedTokens.add(upi.payeeAddress);
        } else {
          const [localPart, handle] = normalizedVpa.split("@");
          const handleRecognized = knownHandles.has(handle);
          if (!handleRecognized) {
            firedQrChecks.add("unrecognized_psp");
            applyQrFloor(44, "qr_upi_psp", "Unrecognized UPI PSP Handle", `Handle @${handle} requires manual verification`, `@${handle}`);
            warningSigns.push(`Uncommon or unrecognized UPI PSP bank handle (@${handle}) requires manual verification.`);
            flaggedTokens.add(`@${handle}`);
          } else {
            safeIndicators.push(`Recognized NPCI UPI bank handle (@${handle}) with valid VPA syntax.`);
          }
          const scamKeywords = [
            "kyc",
            "refund",
            "cashback",
            "prize",
            "lottery",
            "winner",
            "reward",
            "helpline",
            "customercare",
            "support",
            "verify",
            "unblock",
            "collect",
            "customs",
            "police",
            "rbi",
            "pmcare",
            "army",
            "olx",
            "claim",
            "bonus"
          ];
          const combinedLower = `${localPart} ${(upi.payeeName || "").toLowerCase()} ${(upi.note || "").toLowerCase()}`;
          const matched = scamKeywords.filter((kw) => combinedLower.includes(kw));
          if (matched.length > 0) {
            firedQrChecks.add("upi_keywords");
            applyQrFloor(
              78,
              "qr_upi_keywords",
              localCopy.scoreTransparency.checks.kyc_impersonation,
              `Impersonation/scam keywords in payment QR`,
              matched.join(", ")
            );
            category = "UPI Fraud / Impersonation QR";
            warningSigns.push(`Suspicious scam or impersonation keyword(s) found in payment QR: ${matched.join(", ")}.`);
            matched.forEach((m) => flaggedTokens.add(m));
            relatedGuideId = "guide-upi-scams";
          }
          if (Boolean(upi.amount && Number(upi.amount) > 0) && /(reward|prize|lottery|winner|cashback|refund|gift|claim|bonus|lucky)/i.test(combinedLower)) {
            firedQrChecks.add("upi_collect");
            applyQrFloor(
              85,
              "qr_upi_pay_to_receive",
              localCopy.scoreTransparency.checks.upi_collect_trap,
              `Pre-filled outgoing \u20B9${upi.amount} payment paired with prize/refund bait`,
              `\u20B9${upi.amount}`
            );
            category = "UPI Pay-to-Receive Trap";
            warningSigns.push(
              `Pre-filled outgoing payment of \u20B9${upi.amount} paired with prize/refund bait\u2014scanning sends money out of your account.`
            );
            relatedGuideId = "guide-upi-scams";
          }
        }
      } else if (upi.action === "emvco") {
        safeIndicators.push("Structured BharatQR / EMVCo merchant QR payload detected.");
      } else {
        firedQrChecks.add("upi_syntax");
        applyQrFloor(58, "qr_upi_missing_vpa", "Missing UPI Payee VPA", "Payment QR omits payee VPA parameter");
        warningSigns.push("UPI payment QR is missing a valid payee VPA (pa) parameter.");
      }
      safetySuggestions.add("Verify the registered beneficiary name and exact amount inside your UPI app before entering your PIN.");
      safetySuggestions.add("Remember: you NEVER need to scan a QR code or enter your UPI PIN to receive money or refunds.");
    } else if (parsedQr.format === "WIFI" && parsedQr.wifi) {
      const enc = (parsedQr.wifi.encryption || "OPEN").toUpperCase();
      if (enc === "NOPASS" || enc === "OPEN" || enc === "WEP") {
        firedQrChecks.add("unencrypted_channel");
        applyQrFloor(48, "qr_wifi_open", "Open / Weak Wi-Fi Encryption", `Wi-Fi uses ${enc} security`, enc);
        warningSigns.push(`Wi-Fi QR uses ${enc === "WEP" ? "weak WEP" : "unencrypted Open"} security, exposing traffic to eavesdropping.`);
        safetySuggestions.add("Avoid banking, UPI payments, or password logins on open public Wi-Fi; confirm the SSID with staff.");
      } else {
        applyQrFloor(12, "qr_wifi_wpa", "Encrypted Wi-Fi Connection Verification", `Uses ${enc} encryption (+12 venue verification baseline)`, enc);
        safeIndicators.push(`Uses encrypted ${enc} Wi-Fi authentication.`);
        safetySuggestions.add("Confirm the Wi-Fi network name matches an official sign from the venue before connecting.");
      }
    } else if (parsedQr.format === "PHONE") {
      if (parsedQr.ussdSuspected) {
        firedQrChecks.add("executable_command");
        applyQrFloor(88, "qr_phone_ussd", "Malicious USSD / MMI Dialer Command", "Encodes call-forwarding/MMI USSD code", parsedQr.raw);
        category = "Malicious USSD / Call-Forwarding QR";
        warningSigns.push(
          "QR encodes a USSD / MMI dialer command (e.g. *21* call forwarding), which can divert your OTP calls or SMS to attackers."
        );
        safetySuggestions.add("Do NOT press dial or execute USSD codes from unknown QR posters or flyers.");
      } else {
        const dialNum = parsedQr.extractedFields[0]?.value || "";
        if (/^(\+92|\+234|\+880|\+371|\+881|\+882)/.test(dialNum.replace(/\s+/g, ""))) {
          firedQrChecks.add("intl_caller");
          applyQrFloor(52, "qr_phone_intl", "High-Risk International Dial Prefix", "Suspicious cross-border prefix in tel QR", dialNum);
          warningSigns.push("Phone QR dials an international prefix frequently abused in support/impersonation scams.");
        } else {
          safeIndicators.push("Standard telephone dialer QR with no hidden USSD forwarding command.");
        }
        safetySuggestions.add("Verify the phone number against the official company website before placing a call.");
      }
    } else if (parsedQr.format === "APP_LINK") {
      const scheme = parsedQr.suspiciousUriScheme || "intent";
      firedQrChecks.add("executable_command");
      if (scheme === "javascript" || scheme === "data") {
        applyQrFloor(92, "qr_app_script", "Executable Script / Data URI QR", `Dangerous "${scheme}:" payload`, `${scheme}:`);
        category = "Executable Script / Data URI QR";
        warningSigns.push(`Dangerous "${scheme}:" payload can execute malicious browser scripts or deceptive fake pages.`);
      } else {
        applyQrFloor(46, "qr_app_intent", "Deep-Link / App Intent QR", `Launches external scheme (${scheme}://)`, `${scheme}://`);
        warningSigns.push(`Deep-link QR (${scheme}://) attempts to launch an external app or installer directly.`);
      }
      safetySuggestions.add("Never install APKs or unknown apps launched from QR codes; use official app stores only.");
    }
    let inheritedTextBreakdown;
    if (parsedQr.format === "TEXT" || parsedQr.format === "SMS" || parsedQr.format === "EMAIL" || parsedQr.format === "VCARD") {
      const textScan = await analyzeMessageHybrid({
        content: parsedQr.raw,
        contentType: parsedQr.format === "SMS" ? "SMS" : parsedQr.format === "EMAIL" ? "Email" : "General",
        language: reqLang,
        fallbackLanguage: fbLang,
        scamCategoryHint: typeof scamCategoryHint === "string" ? scamCategoryHint : void 0,
        aiClient: getGenAIClient()
      });
      if (textScan.riskScore > score) {
        score = textScan.riskScore;
        inheritedTextBreakdown = textScan.scoreBreakdown;
      }
      for (const w of textScan.warningSigns) {
        if (!warningSigns.includes(w)) warningSigns.push(w);
      }
      for (const tok of textScan.suspiciousKeywords) {
        flaggedTokens.add(tok);
      }
      for (const s of textScan.safetyActions) {
        safetySuggestions.add(s);
      }
      if (textScan.explanation && score >= 25) {
        explanation = textScan.explanation;
      }
      if (textScan.messageCategory && score >= 25) {
        category = textScan.messageCategory;
      }
      if (textScan.recommendationDetails?.relatedGuideId) {
        relatedGuideId = textScan.recommendationDetails.relatedGuideId;
      }
    }
    const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
    const verdict = clampedScore >= 60 ? "High Risk" : clampedScore >= 25 ? "Suspicious" : "Safe";
    const riskLevel = verdict === "High Risk" ? "High Risk" : verdict === "Suspicious" ? "Medium Risk" : "Low Risk";
    if (verdict !== "Safe") {
      safeIndicators.length = 0;
    } else if (safeIndicators.length === 0) {
      safeIndicators.push(`Standard ${parsedQr.formatLabel} structure with no phishing links or scam keywords detected.`);
    }
    if (!explanation) {
      if (verdict === "High Risk") {
        explanation = warningSigns[0] || "High-risk phishing, redirect, or payment fraud indicators were detected inside this QR code. Avoid opening or paying through it.";
      } else if (verdict === "Suspicious") {
        explanation = warningSigns[0] || "Suspicious or unverified indicators were found in this QR payload. Inspect the extracted destination carefully before proceeding.";
      } else {
        explanation = `This ${parsedQr.formatLabel} passed structural, link, and scam-pattern checks with no malicious redirects or phishing indicators found.`;
      }
    }
    if (safetySuggestions.size === 0) {
      if (verdict === "Safe") {
        safetySuggestions.add("Always double-check the domain or merchant name on your screen before approving any action.");
        safetySuggestions.add("Keep CyberShield open to verify unfamiliar QR stickers before scanning them in public places.");
      } else {
        safetySuggestions.add("Do not submit credentials, OTPs, or payments through unverified QR destinations.");
        safetySuggestions.add("Report suspected payment or phishing scams via Cybercrime Helpline 1930 or cybercrime.gov.in.");
      }
    }
    const qrAbsentList = [
      !firedQrChecks.has("live_blocklist") ? { id: "qr_live_blocklist", label: "Live Threat Intelligence Blocklist Match" } : null,
      !firedQrChecks.has("brand_impersonation") ? { id: "qr_brand", label: "Brand Impersonation / Lookalike Domain" } : null,
      !firedQrChecks.has("credential_path") ? { id: "qr_cred_path", label: localCopy.scoreTransparency.checks.credential_theft } : null,
      !firedQrChecks.has("upi_collect") && !firedQrChecks.has("upi_keywords") ? { id: "qr_upi_trap", label: localCopy.scoreTransparency.checks.upi_collect_trap } : null,
      !firedQrChecks.has("executable_command") ? { id: "qr_exec", label: "Malicious APK / Executable Script / USSD Command" } : null,
      !firedQrChecks.has("obfuscated_host") ? { id: "qr_obf", label: 'Obfuscated IP Address / "@" Redirect / Punycode' } : null,
      !firedQrChecks.has("redirect_shortener") ? { id: "qr_redir", label: "Hidden URL Shortener or Suspicious Redirect" } : null,
      !firedQrChecks.has("unencrypted_channel") ? { id: "qr_http_open", label: "Unencrypted HTTP Link / Open Wi-Fi" } : null
    ].filter((x) => Boolean(x));
    const qrRiskCount = qrContributions.filter((c) => c.impactType !== "baseline").length;
    const qrScoreBreakdown = inheritedTextBreakdown ? {
      ...inheritedTextBreakdown,
      finalScore: clampedScore,
      reachedMaxScore: clampedScore === 100
    } : {
      finalScore: clampedScore,
      maxPossibleScore: 100,
      ruleScore: clampedScore,
      aiScore: null,
      ruleWeightPercent: 100,
      aiWeightPercent: 0,
      isMultiVectorCritical: qrRiskCount >= 2 && clampedScore >= 81,
      reachedMaxScore: clampedScore === 100,
      summary: qrRiskCount === 0 ? `Scored ${clampedScore}/100 (Safe): Carries only the +${clampedScore} baseline QR caution with zero phishing, malware, redirect, or payment-trap indicators.` : clampedScore === 100 ? `Reached 100/100 genuinely across ${qrRiskCount} critical QR threat indicators.` : `Scored ${clampedScore}/100 from ${qrRiskCount} detected QR risk indicator(s); highest triggered risk threshold governed the score while ${qrAbsentList.length} other threat checks were absent.`,
      calculationNote: qrRiskCount === 0 ? `QR Format Baseline: +${clampedScore} (0 threats found) -> Final: ${clampedScore}/100` : `QR Inspector Rules (${qrRiskCount} trigger${qrRiskCount === 1 ? "" : "s"}) -> Governing Score: ${clampedScore}/100`,
      detectedIndicators: qrContributions,
      dampeners: [],
      absentIndicators: qrAbsentList,
      labels: localCopy.scoreTransparency.labels
    };
    res.json({
      rawPayload: payload,
      format: parsedQr.format,
      formatLabel: parsedQr.formatLabel,
      verdict,
      riskLevel,
      riskScore: clampedScore,
      confidence: clampedScore >= 60 ? 92 : clampedScore >= 25 ? 85 : 88,
      category,
      summary: explanation,
      extractedFields: parsedQr.extractedFields,
      upi: parsedQr.upi,
      wifi: parsedQr.wifi,
      urlDetails,
      warningSigns,
      safeIndicators,
      safetySuggestions: Array.from(safetySuggestions).slice(0, 5),
      flaggedTokens: Array.from(flaggedTokens),
      relatedGuideId,
      detectedLanguage: detectedLang,
      scoreBreakdown: qrScoreBreakdown,
      disclaimer: localCopy.disclaimer
    });
  } catch (err) {
    console.error("QR analyze error:", err);
    res.status(500).json({
      error: err?.message || "Unable to inspect QR code payload. Please try again."
    });
  }
});
var app_default = app;
export {
  app,
  app_default as default
};
