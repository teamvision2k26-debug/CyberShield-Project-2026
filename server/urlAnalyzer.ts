import dns from 'node:dns/promises';
import net from 'node:net';

export interface ExtractedUrlFinding {
  rawUrl: string;
  normalizedUrl: string;
  hostname: string;
  protocol: 'https:' | 'http:' | 'unknown';
  isValidFormat: boolean;
  isShortener: boolean;
  isIpAddress: boolean;
  isPunycode: boolean;
  hasCredentialAtSymbol: boolean;
  hasDangerousExtension: boolean;
  hasSuspiciousParamsOrPath: boolean;
  hasCredentialHarvestingPath: boolean;
  hasGenericBankPhishCue: boolean;
  hasFakePrizeSlug: boolean;
  hasRedirectParam: boolean;
  embeddedRedirectTarget?: string;
  redirectChain?: string[];
  resolvedDestinationUrl?: string;
  redirectStatus?: 'none' | 'resolved_official' | 'resolved_external' | 'resolved_malicious' | 'unverified';
  impersonatedBrand?: string;
  impersonationReason?: 'misleading_subdomain' | 'typosquatting' | 'brand_keyword_abuse';
  isOfficialTrustedDomain: boolean;
  hasSuspiciousTld: boolean;
  liveReputation: 'malicious' | 'clean_verified' | 'unverified';
  liveThreatTypes: string[];
  scoreContribution: number;
}

export interface UrlAnalysisSummary {
  urlsFound: string[];
  findings: ExtractedUrlFinding[];
  totalUrlScore: number;
  hasMaliciousUrl: boolean;
  hasShortenedUrl: boolean;
  hasOfficialDomainOnly: boolean;
  hasUnverifiedExternalUrl: boolean;
  hasUnverifiedRedirect: boolean;
  resolvedDestinations: string[];
  liveCheckAttempted: boolean;
  liveCheckAvailable: boolean;
  liveThreatDetected: boolean;
  flags: Array<
    | 'invalid_url'
    | 'ip_url'
    | 'credential_at_url'
    | 'punycode_url'
    | 'dangerous_apk_url'
    | 'credential_harvest_url'
    | 'generic_bank_phish_url'
    | 'fake_prize_url'
    | 'misleading_subdomain'
    | 'typosquatting'
    | 'brand_impersonation'
    | 'shortened_url'
    | 'open_redirect_param'
    | 'unverified_redirect'
    | 'suspicious_params'
    | 'suspicious_tld'
    | 'http_insecure'
    | 'https_not_proof'
    | 'live_threat_match'
    | 'live_unverified'
  >;
}

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  'goo.gl',
  't.co',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'ow.ly',
  'tiny.cc',
  'buff.ly',
  'rebrand.ly',
  'short.io',
  'bl.ink',
  's.id',
  'v.gd',
  't.ly',
  'clck.ru',
  'bit.do',
]);

const SUSPICIOUS_TLDS = new Set([
  'online',
  'site',
  'xyz',
  'top',
  'click',
  'icu',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'vip',
  'buzz',
  'work',
  'club',
  'live',
  'rest',
  'cfd',
  'sbs',
  'monster',
  'shop',
  'loan',
]);

const TRUSTED_BRANDS: Array<{
  brand: string;
  keywords: string[];
  officialDomains: string[];
}> = [
  {
    brand: 'SBI',
    keywords: ['sbi', 'onlinesbi', 'yonosbi'],
    officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.sbi.co.in', 'bank.sbi'],
  },
  {
    brand: 'HDFC Bank',
    keywords: ['hdfc', 'hdfcbank'],
    officialDomains: ['hdfcbank.com', 'hdfc.com'],
  },
  {
    brand: 'ICICI Bank',
    keywords: ['icici', 'icicibank'],
    officialDomains: ['icicibank.com'],
  },
  {
    brand: 'Axis Bank',
    keywords: ['axisbank', 'axis-bank', 'axis-kyc', 'axis-login'],
    officialDomains: ['axisbank.com'],
  },
  {
    brand: 'Kotak Bank',
    keywords: ['kotak', 'kotakbank'],
    officialDomains: ['kotak.com', 'kotakbank.com'],
  },
  {
    brand: 'PNB (Punjab National Bank)',
    keywords: ['pnbindia', 'pnb-bank', 'pnb-kyc', 'pnb-netbanking'],
    officialDomains: ['pnbindia.in', 'netpnb.com'],
  },
  {
    brand: 'Bank of Baroda',
    keywords: ['bankofbaroda', 'bobworld', 'bobibanking'],
    officialDomains: ['bankofbaroda.in', 'bobibanking.com'],
  },
  {
    brand: 'Canara Bank',
    keywords: ['canarabank'],
    officialDomains: ['canarabank.com'],
  },
  {
    brand: 'Union Bank of India',
    keywords: ['unionbankofindia', 'unionbank-kyc'],
    officialDomains: ['unionbankofindia.co.in'],
  },
  {
    brand: 'IDFC FIRST Bank',
    keywords: ['idfcfirst', 'idfc-bank'],
    officialDomains: ['idfcfirstbank.com'],
  },
  {
    brand: 'Yes Bank',
    keywords: ['yesbank'],
    officialDomains: ['yesbank.in'],
  },
  {
    brand: 'IndusInd Bank',
    keywords: ['indusind'],
    officialDomains: ['indusind.com'],
  },
  {
    brand: 'Paytm',
    keywords: ['paytm'],
    officialDomains: ['paytm.com', 'paytmbank.com'],
  },
  {
    brand: 'PhonePe',
    keywords: ['phonepe'],
    officialDomains: ['phonepe.com'],
  },
  {
    brand: 'Google / GPay',
    keywords: ['google', 'gpay'],
    officialDomains: ['google.com', 'google.co.in', 'pay.google.com', 'accounts.google.com', 'meet.google.com', 'docs.google.com'],
  },
  {
    brand: 'PayPal',
    keywords: ['paypal'],
    officialDomains: ['paypal.com', 'paypal.me'],
  },
  {
    brand: 'Amazon',
    keywords: ['amazon'],
    officialDomains: ['amazon.in', 'amazon.com', 'amzn.in', 'amzn.to'],
  },
  {
    brand: 'Flipkart',
    keywords: ['flipkart'],
    officialDomains: ['flipkart.com'],
  },
  {
    brand: 'Income Tax / Gov India',
    keywords: ['incometax', 'efiling', 'uidai', 'aadhaar', 'epfo', 'parivahan', 'indiapost', 'npci', 'rbi'],
    officialDomains: [
      'incometax.gov.in',
      'incometaxindia.gov.in',
      'uidai.gov.in',
      'epfindia.gov.in',
      'parivahan.gov.in',
      'indiapost.gov.in',
      'npci.org.in',
      'rbi.org.in',
      'cybercrime.gov.in',
    ],
  },
  {
    brand: 'Microsoft',
    keywords: ['microsoft', 'outlook', 'office365'],
    officialDomains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com'],
  },
  {
    brand: 'Apple',
    keywords: ['apple', 'icloud'],
    officialDomains: ['apple.com', 'icloud.com'],
  },
  {
    brand: 'WhatsApp',
    keywords: ['whatsapp'],
    officialDomains: ['whatsapp.com', 'wa.me'],
  },
  {
    brand: 'Netflix',
    keywords: ['netflix'],
    officialDomains: ['netflix.com'],
  },
  {
    brand: 'DHL / BlueDart / Courier',
    keywords: ['dhl', 'bluedart', 'fedex', 'delhivery'],
    officialDomains: ['dhl.com', 'bluedart.com', 'fedex.com', 'delhivery.com'],
  },
  {
    brand: 'Instagram',
    keywords: ['instagram', 'insta'],
    officialDomains: ['instagram.com', 'instagr.am'],
  },
  {
    brand: 'Facebook / Meta',
    keywords: ['facebook', 'fbpay', 'meta'],
    officialDomains: ['facebook.com', 'fb.com', 'meta.com', 'messenger.com'],
  },
  {
    brand: 'Telegram',
    keywords: ['telegram'],
    officialDomains: ['telegram.org'],
  },
  {
    brand: 'YouTube',
    keywords: ['youtube'],
    officialDomains: ['youtube.com', 'youtu.be'],
  },
  {
    brand: 'Snapchat',
    keywords: ['snapchat'],
    officialDomains: ['snapchat.com'],
  },
  {
    brand: 'Gaming Platforms (Steam/Roblox/FreeFire/BGMI/Valorant/Krafton/Discord)',
    keywords: [
      'steam',
      'steamcommunity',
      'roblox',
      'freefire',
      'garena',
      'bgmi',
      'pubg',
      'krafton',
      'valorant',
      'riot',
      'riotgames',
      'supercell',
      'epicgames',
      'fortnite',
      'codashop',
      'unipin',
      'discord',
    ],
    officialDomains: [
      'steampowered.com',
      'steamcommunity.com',
      'roblox.com',
      'ff.garena.com',
      'garena.com',
      'battlegroundsmobileindia.com',
      'krafton.com',
      'pubgmobile.com',
      'playvalorant.com',
      'riotgames.com',
      'supercell.com',
      'epicgames.com',
      'fortnite.com',
      'codashop.com',
      'unipin.com',
      'discord.com',
    ],
  },
  {
    brand: 'Online Shopping (Myntra/Meesho/OLX/Nykaa/Ajio)',
    keywords: ['myntra', 'meesho', 'olx', 'nykaa', 'ajio'],
    officialDomains: ['myntra.com', 'meesho.com', 'olx.in', 'nykaa.com', 'ajio.com'],
  },
  {
    brand: 'Job Portals (LinkedIn/Naukri/Indeed/Internshala)',
    keywords: ['linkedin', 'naukri', 'indeed', 'internshala'],
    officialDomains: ['linkedin.com', 'naukri.com', 'indeed.com', 'internshala.com'],
  },
  {
    brand: 'AI Services (OpenAI / ChatGPT)',
    keywords: ['openai', 'chatgpt'],
    officialDomains: ['openai.com', 'chatgpt.com'],
  },
];

// Trusted educational / general official domains so normal links like college portals don't get marked malicious
const GENERAL_TRUSTED_SUFFIXES = [
  '.edu',
  '.edu.in',
  '.ac.in',
  '.gov.in',
  '.nic.in',
  '.org.in',
  '.gov',
];

const GENERAL_TRUSTED_DOMAINS = new Set([
  'github.com',
  'coursera.org',
  'nptel.ac.in',
  'swayam.gov.in',
  'zoom.us',
  'teams.microsoft.com',
  'youtube.com',
  'youtu.be',
  'wikipedia.org',
]);

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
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

function normalizeLookalikes(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function getRegistrableDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  const lastTwo = parts.slice(-2).join('.');
  // Handle common two-level public suffixes like .co.in, .gov.in, .ac.in, .edu.in, .org.in, .co.uk
  const twoLevelSuffixes = new Set(['co.in', 'gov.in', 'ac.in', 'edu.in', 'org.in', 'nic.in', 'co.uk', 'org.uk', 'com.au']);
  if (twoLevelSuffixes.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function isOfficialMatch(hostname: string, officialDomains: string[]): boolean {
  const host = hostname.toLowerCase();
  return officialDomains.some((dom) => host === dom || host.endsWith(`.${dom}`));
}

function isGeneralTrustedDomain(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (GENERAL_TRUSTED_DOMAINS.has(host)) return true;
  for (const dom of GENERAL_TRUSTED_DOMAINS) {
    if (host.endsWith(`.${dom}`)) return true;
  }
  return GENERAL_TRUSTED_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

export function extractRawUrls(text: string): string[] {
  const results = new Set<string>();

  // 1. Explicit protocol URLs
  const protocolMatches = text.match(/https?:\/\/[^\s<>"')\]}]+/gi) || [];
  for (const m of protocolMatches) {
    results.add(m.replace(/[.,;!?]+$/, ''));
  }

  // 2. Bare URLs / domains (e.g. bit.ly/xyz, sbi-kyc.online/login, www.hdfcbank.com)
  const bareMatches =
    text.match(/(?:^|[\s(])((?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s<>"')\]}]*)?)/g) || [];
  for (const raw of bareMatches) {
    const cleaned = raw.trim().replace(/^[(]+/, '').replace(/[.,;!?)}\]]+$/, '');
    // Skip email addresses and file names like TaxRefundClaim.apk or order numbers
    if (!cleaned || cleaned.includes('@')) continue;
    const lowerCleaned = cleaned.toLowerCase();
    if (/\.(apk|exe|pdf|jpg|jpeg|png|zip|doc|docx|txt)$/i.test(lowerCleaned) && !lowerCleaned.includes('/')) {
      continue;
    }
    const alreadyCovered = Array.from(results).some((existing) => existing.toLowerCase().includes(lowerCleaned));
    if (!alreadyCovered) {
      // Only treat bare domain as URL if it has a known TLD or path
      const domainPart = lowerCleaned.split('/')[0];
      const tld = domainPart.split('.').pop() || '';
      if (/^[a-z]{2,12}$/.test(tld) && domainPart.includes('.')) {
        results.add(cleaned);
      }
    }
  }

  return Array.from(results);
}

async function checkGoogleSafeBrowsing(urls: string[]): Promise<{
  available: boolean;
  matchesByUrl: Map<string, string[]>;
}> {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY || process.env.SAFE_BROWSING_API_KEY;
  const matchesByUrl = new Map<string, string[]>();

  if (!apiKey || urls.length === 0) {
    return { available: false, matchesByUrl };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          client: {
            clientId: 'cybershield-analyzer',
            clientVersion: '2.0.0',
          },
          threatInfo: {
            threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
            platformTypes: ['ANY_PLATFORM'],
            threatEntryTypes: ['URL'],
            threatEntries: urls.slice(0, 10).map((url) => ({ url })),
          },
        }),
      }
    ).finally(() => clearTimeout(timer));

    if (!response.ok) {
      return { available: false, matchesByUrl };
    }

    const data = (await response.json()) as {
      matches?: Array<{ threatType?: string; threat?: { url?: string } }>;
    };

    for (const match of data.matches || []) {
      const matchedUrl = match.threat?.url;
      const threatType = match.threatType || 'THREAT';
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

function isPrivateOrReservedIp(ip: string): boolean {
  const cleanIp = ip.replace(/^::ffff:/i, '');
  if (net.isIPv4(cleanIp)) {
    const octets = cleanIp.split('.').map(Number);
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
    if (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fe80:') ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('ff')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

async function isSafePublicTargetUrl(urlStr: string): Promise<boolean> {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost')
    ) {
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

async function traceRedirectsSafely(
  startUrl: string
): Promise<{ chain: string[]; finalUrl: string | null; resolved: boolean }> {
  const chain: string[] = [startUrl];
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
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'CyberShield-URL-Inspector/2.0',
        },
      }).finally(() => clearTimeout(timer));

      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) break;
        const nextUrl = new URL(loc, current).toString();
        if (chain.includes(nextUrl)) break;
        chain.push(nextUrl);
        current = nextUrl;
        continue;
      }

      // Reached non-redirect HTTP status
      if (chain.length > 1) {
        return { chain, finalUrl: current, resolved: true };
      }
      return { chain, finalUrl: null, resolved: false };
    } catch {
      return {
        chain,
        finalUrl: chain.length > 1 ? chain[chain.length - 1] : null,
        resolved: false,
      };
    }
  }

  return {
    chain,
    finalUrl: chain.length > 1 ? chain[chain.length - 1] : null,
    resolved: chain.length > 1,
  };
}

function extractEmbeddedRedirectTarget(parsed: URL): string | undefined {
  const redirectKeys = new Set([
    'redirect',
    'redirect_uri',
    'redirect_url',
    'url',
    'next',
    'target',
    'dest',
    'destination',
    'to',
    'goto',
    'r',
    'u',
    'continue',
  ]);
  for (const [key, val] of parsed.searchParams.entries()) {
    if (redirectKeys.has(key.toLowerCase()) && val) {
      const trimmed = val.trim();
      if (/^https?:\/\//i.test(trimmed) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(trimmed)) {
        return trimmed;
      }
    }
  }
  return undefined;
}

function evaluateStaticUrlFeatures(rawUrl: string): {
  finding: ExtractedUrlFinding;
  flags: Array<UrlAnalysisSummary['flags'][number]>;
} {
  const flags: Array<UrlAnalysisSummary['flags'][number]> = [];
  const hasExplicitProtocol = /^https?:\/\//i.test(rawUrl);
  const normalizedCandidate = hasExplicitProtocol ? rawUrl : `https://${rawUrl}`;

  let parsed: URL | null = null;
  try {
    parsed = new URL(normalizedCandidate);
  } catch {
    parsed = null;
  }

  if (!parsed || !parsed.hostname || !parsed.hostname.includes('.')) {
    flags.push('invalid_url');
    return {
      flags,
      finding: {
        rawUrl,
        normalizedUrl: rawUrl,
        hostname: '',
        protocol: 'unknown',
        isValidFormat: false,
        isShortener: false,
        isIpAddress: false,
        isPunycode: false,
        hasCredentialAtSymbol: rawUrl.includes('@'),
        hasDangerousExtension: /\.apk(\?|$)/i.test(rawUrl),
        hasSuspiciousParamsOrPath: false,
        hasCredentialHarvestingPath: false,
        hasGenericBankPhishCue: false,
        hasFakePrizeSlug: false,
        hasRedirectParam: false,
        isOfficialTrustedDomain: false,
        hasSuspiciousTld: false,
        liveReputation: 'unverified',
        liveThreatTypes: [],
        scoreContribution: 35,
      },
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const protocol: 'https:' | 'http:' | 'unknown' = hasExplicitProtocol
    ? parsed.protocol === 'http:'
      ? 'http:'
      : 'https:'
    : 'unknown';
  const registrable = getRegistrableDomain(hostname);
  const tld = hostname.split('.').pop() || '';
  const isShortener = URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(registrable);
  const isIpAddress = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  const isPunycode = hostname.includes('xn--');
  const hasCredentialAtSymbol = Boolean(parsed.username || parsed.password || rawUrl.includes('@'));
  const fullLower = `${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();
  const hasDangerousExtension = /\.(apk|exe|scr|bat|msi)(\?|$|\/)/i.test(parsed.pathname);
  const hasSuspiciousTld = SUSPICIOUS_TLDS.has(tld);
  const embeddedRedirectTarget = extractEmbeddedRedirectTarget(parsed);
  const hasRedirectParam =
    Boolean(embeddedRedirectTarget) ||
    /(^|\/)(redirect|redir|go|out|away|jump)(\/|$)/i.test(parsed.pathname);

  const hasCredentialHarvestingPath =
    /(\b|\/|-|_)(password|passcode|credentials?|banking-?credentials?|otp|one-?time-?password|cvv|mpin|atm-?pin|pin-?verify|seed-?phrase|wallet-?connect|card-?(?:details|update|verify)|netbanking-?(?:login|verify|auth))(\b|\/|-|_|=)/i.test(
      `${parsed.pathname}${parsed.search}`
    );

  const hasSuspiciousParamsOrPath =
    hasCredentialHarvestingPath ||
    /(verify|kyc|suspend|blocked|dispute|auth_token|login|signin|sign-in|update-pan|refund|claim|otp=|pin=|cvv=|redirect=http|giveaway|free-?diamonds|free-?uc|free-?robux|free-?coins|robux|v-?bucks|airdrop|redeem|top-?up|tournament|ban-?appeal|steamguard|skins|esports|royal-?pass|battle-?pass|blue-?tick|verify-?badge|sponsorship|collab|marketplace|offer-?letter|registration-?fee|job-?offer|deepfake)/i.test(
      fullLower
    );

  let isOfficialTrustedDomain = isGeneralTrustedDomain(hostname);
  let impersonatedBrand: string | undefined;
  let impersonationReason: ExtractedUrlFinding['impersonationReason'];

  for (const entry of TRUSTED_BRANDS) {
    if (isOfficialMatch(hostname, entry.officialDomains)) {
      isOfficialTrustedDomain = true;
      break;
    }

    const subdomainPart = hostname.slice(0, Math.max(0, hostname.length - registrable.length)).replace(/\.$/, '');
    if (subdomainPart) {
      const subContainsOfficialOrBrand =
        entry.officialDomains.some((dom) => subdomainPart.includes(dom.split('.')[0])) ||
        entry.keywords.some((kw) => kw.length >= 3 && subdomainPart.includes(kw));
      if (subContainsOfficialOrBrand) {
        impersonatedBrand = entry.brand;
        impersonationReason = 'misleading_subdomain';
        break;
      }
    }

    const regWithoutTld = registrable.split('.')[0];
    const hostNormalized = normalizeLookalikes(regWithoutTld);
    const hasBrandKw = entry.keywords.some((kw) => regWithoutTld.includes(kw) || hostNormalized.includes(kw));
    if (hasBrandKw) {
      const exactMatchToOfficialLabel = entry.officialDomains.some((dom) => dom.split('.')[0] === regWithoutTld);
      if (!exactMatchToOfficialLabel) {
        impersonatedBrand = entry.brand;
        impersonationReason =
          regWithoutTld !== hostNormalized ? 'typosquatting' : 'brand_keyword_abuse';
        break;
      }
    }

    const labelTokens = regWithoutTld.split('-').filter((tok) => tok.length >= 4);
    for (const dom of entry.officialDomains) {
      const officialLabel = getRegistrableDomain(dom).split('.')[0];
      if (officialLabel.length >= 5) {
        const distRaw = levenshtein(regWithoutTld, officialLabel);
        const distNorm = levenshtein(hostNormalized, officialLabel);
        if ((distRaw > 0 && distRaw <= 2) || (distNorm <= 1 && regWithoutTld !== officialLabel)) {
          impersonatedBrand = entry.brand;
          impersonationReason = 'typosquatting';
          break;
        }
        for (const tok of labelTokens) {
          const tokNorm = normalizeLookalikes(tok);
          const tokDistRaw = levenshtein(tok, officialLabel);
          const tokDistNorm = levenshtein(tokNorm, officialLabel);
          if (
            (officialLabel.length >= 6 && tokDistRaw > 0 && tokDistRaw <= 1) ||
            (tokDistNorm <= 1 && tok !== officialLabel && tokNorm !== tok)
          ) {
            impersonatedBrand = entry.brand;
            impersonationReason = 'typosquatting';
            break;
          }
        }
        if (impersonatedBrand) break;
      }
    }
    if (impersonatedBrand) break;
  }

  const hasGenericBankPhishCue =
    !isOfficialTrustedDomain &&
    /\b(netbanking|ebanking|internet-?banking|bank-?login|bank-?verify|bank-?kyc|banking-?(?:portal|update|verify|security|credentials)|kyc-?(?:portal|update|verify))\b/i.test(
      fullLower
    ) &&
    (/(\b|\/|-)(login|signin|auth|verify|kyc|update|password|otp|credentials)/i.test(fullLower) || hasSuspiciousTld || protocol === 'http:');

  const hasFakePrizeSlug =
    !isOfficialTrustedDomain &&
    /(\b|\/|-)(lucky-?draw|prize-?(?:claim|money|win|winner)|winner-?(?:claim|reward|prize)|reward-?(?:claim|bonus|cash)|jackpot|spin-?(?:and-)?win|bumper-?prize|kbc-?(?:lottery|winner)|claim-?(?:prize|reward|iphone))/i.test(
      fullLower
    );

  let urlScore = 0;

  if (protocol === 'http:') {
    flags.push('http_insecure');
    urlScore += 12;
  } else if (protocol === 'https:') {
    flags.push('https_not_proof');
  }

  if (isIpAddress) {
    flags.push('ip_url');
    urlScore += 48;
  }
  if (hasCredentialAtSymbol) {
    flags.push('credential_at_url');
    urlScore += 55;
  }
  if (isPunycode) {
    flags.push('punycode_url');
    urlScore += 42;
  }
  if (hasDangerousExtension) {
    flags.push('dangerous_apk_url');
    urlScore += 58;
  }
  if (impersonatedBrand) {
    if (impersonationReason === 'misleading_subdomain') {
      flags.push('misleading_subdomain');
      urlScore += 55;
    } else if (impersonationReason === 'typosquatting') {
      flags.push('typosquatting');
      urlScore += 58;
    } else {
      flags.push('brand_impersonation');
      urlScore += 48;
    }
  }
  if (!isOfficialTrustedDomain && hasCredentialHarvestingPath) {
    flags.push('credential_harvest_url');
    urlScore += 62;
  }
  if (hasGenericBankPhishCue) {
    flags.push('generic_bank_phish_url');
    urlScore += 54;
  }
  if (hasFakePrizeSlug) {
    flags.push('fake_prize_url');
    urlScore += 52;
  }
  if (isShortener) {
    flags.push('shortened_url');
    urlScore += 28;
  }
  if (hasRedirectParam && !isOfficialTrustedDomain) {
    flags.push('open_redirect_param');
    urlScore += 22;
  }

  const isUnverifiedSocialInvite =
    hostname === 't.me' ||
    hostname === 'telegram.me' ||
    hostname === 'chat.whatsapp.com' ||
    hostname === 'discord.gg';
  if (isUnverifiedSocialInvite) {
    isOfficialTrustedDomain = false;
    flags.push('suspicious_params');
    urlScore += 24;
  }

  if (!isOfficialTrustedDomain && hasSuspiciousParamsOrPath && !hasCredentialHarvestingPath) {
    flags.push('suspicious_params');
    urlScore += 18;
  }
  if (!isOfficialTrustedDomain && hasSuspiciousTld) {
    flags.push('suspicious_tld');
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
      redirectStatus: isShortener || hasRedirectParam ? 'unverified' : 'none',
      impersonatedBrand,
      impersonationReason,
      isOfficialTrustedDomain,
      hasSuspiciousTld,
      liveReputation: 'unverified',
      liveThreatTypes: [],
      scoreContribution: Math.min(90, urlScore),
    },
  };
}

export async function analyzeUrlsInText(
  text: string,
  options: { skipLiveCheck?: boolean } = {}
): Promise<UrlAnalysisSummary> {
  const rawUrls = extractRawUrls(text);
  const findings: ExtractedUrlFinding[] = [];
  const flagsSet = new Set<UrlAnalysisSummary['flags'][number]>();
  const resolvedDestinations: string[] = [];

  const normalizedValidUrlsForLiveCheck: string[] = [];

  for (const rawUrl of rawUrls) {
    const { finding, flags } = evaluateStaticUrlFeatures(rawUrl);
    flags.forEach((f) => flagsSet.add(f));

    // Also inspect any embedded redirect target inside query params (?redirect=... or ?url=...)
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
      finding.redirectStatus = targetEval.finding.isOfficialTrustedDomain
        ? 'resolved_official'
        : targetEval.finding.scoreContribution >= 45
          ? 'resolved_malicious'
          : 'resolved_external';
      resolvedDestinations.push(targetEval.finding.normalizedUrl);
    }

    if (finding.isValidFormat && !finding.isOfficialTrustedDomain) {
      normalizedValidUrlsForLiveCheck.push(finding.normalizedUrl);
    }

    findings.push(finding);
  }

  // Safely resolve shortened URLs & redirect paths server-side when live checks are enabled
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
            finding.redirectStatus = 'resolved_official';
          } else if (
            destEval.finding.scoreContribution >= 45 ||
            Boolean(destEval.finding.impersonatedBrand) ||
            destEval.finding.hasCredentialHarvestingPath ||
            destEval.finding.hasGenericBankPhishCue ||
            destEval.finding.hasFakePrizeSlug ||
            destEval.finding.hasDangerousExtension
          ) {
            finding.redirectStatus = 'resolved_malicious';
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
            finding.redirectStatus = 'resolved_external';
            finding.scoreContribution = Math.min(90, Math.max(finding.scoreContribution, destEval.finding.scoreContribution + 14));
            normalizedValidUrlsForLiveCheck.push(trace.finalUrl);
          }
        } else {
          finding.redirectStatus = 'unverified';
          flagsSet.add('unverified_redirect');
        }
      }
    }
  } else {
    for (const finding of findings) {
      if (finding.isShortener || (finding.hasRedirectParam && !finding.resolvedDestinationUrl)) {
        flagsSet.add('unverified_redirect');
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
        finding.liveReputation = 'unverified';
        flagsSet.add('live_unverified');
      } else {
        const directThreats = liveResult.matchesByUrl.get(finding.normalizedUrl) || [];
        const destThreats = finding.resolvedDestinationUrl
          ? liveResult.matchesByUrl.get(finding.resolvedDestinationUrl) || []
          : [];
        const threats = Array.from(new Set([...directThreats, ...destThreats]));
        if (threats.length > 0) {
          finding.liveReputation = 'malicious';
          finding.liveThreatTypes = threats;
          finding.scoreContribution = Math.max(finding.scoreContribution, 88);
          liveThreatDetected = true;
          flagsSet.add('live_threat_match');
        } else {
          finding.liveReputation = 'clean_verified';
        }
      }
    }
  } else if (findings.some((f) => f.isValidFormat && !f.isOfficialTrustedDomain)) {
    flagsSet.add('live_unverified');
  }

  const totalUrlScore = findings.reduce(
    (max, f) => Math.max(max, f.scoreContribution),
    0
  );

  const hasMaliciousUrl = findings.some(
    (f) =>
      f.liveReputation === 'malicious' ||
      Boolean(f.impersonatedBrand) ||
      f.isIpAddress ||
      f.hasCredentialAtSymbol ||
      f.isPunycode ||
      f.hasDangerousExtension ||
      f.hasCredentialHarvestingPath ||
      f.hasGenericBankPhishCue ||
      f.hasFakePrizeSlug ||
      f.redirectStatus === 'resolved_malicious' ||
      f.scoreContribution >= 45
  );

  const hasShortenedUrl = findings.some((f) => f.isShortener);
  const hasOfficialDomainOnly =
    findings.length > 0 && findings.every((f) => f.isValidFormat && f.isOfficialTrustedDomain);
  const hasUnverifiedExternalUrl = findings.some(
    (f) => f.isValidFormat && !f.isOfficialTrustedDomain && f.liveReputation === 'unverified'
  );
  const hasUnverifiedRedirect = findings.some(
    (f) =>
      f.redirectStatus === 'unverified' ||
      f.redirectStatus === 'resolved_external' ||
      (f.isShortener && f.redirectStatus !== 'resolved_official')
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
    flags: Array.from(flagsSet),
  };
}
