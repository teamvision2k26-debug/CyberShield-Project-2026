export type QrFormatType =
  | 'UPI_PAYMENT'
  | 'URL'
  | 'WIFI'
  | 'EMAIL'
  | 'PHONE'
  | 'SMS'
  | 'VCARD'
  | 'APP_LINK'
  | 'GEO'
  | 'TEXT';

export interface ParsedUpiDetails {
  action: 'pay' | 'collect' | 'mandate' | 'vpa' | 'emvco';
  payeeAddress?: string;
  payeeName?: string;
  amount?: string;
  currency?: string;
  note?: string;
  transactionRef?: string;
  merchantCode?: string;
  embeddedUrl?: string;
  mode?: string;
}

export interface ParsedWifiDetails {
  ssid?: string;
  encryption?: string;
  password?: string;
  hidden?: boolean;
}

export interface ParsedQrPayload {
  raw: string;
  format: QrFormatType;
  formatLabel: string;
  urlsToInspect: string[];
  extractedFields: Array<{ label: string; value: string }>;
  upi?: ParsedUpiDetails;
  wifi?: ParsedWifiDetails;
  ussdSuspected?: boolean;
  suspiciousUriScheme?: string;
  textForAnalysis: string;
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' ')).trim();
  } catch {
    return value.trim();
  }
}

function extractUrlsFromArbitraryText(text: string): string[] {
  const found = new Set<string>();
  const protoMatches = text.match(/https?:\/\/[^\s<>"')\]};]+/gi) || [];
  for (const m of protoMatches) {
    found.add(m.replace(/[.,;!?]+$/, ''));
  }
  const bareMatches =
    text.match(/(?:^|[\s(:])((?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s<>"')\]};]*)?)/g) || [];
  for (const raw of bareMatches) {
    const cleaned = raw.trim().replace(/^[(:\s]+/, '').replace(/[.,;!?)}\]]+$/, '');
    if (!cleaned || cleaned.includes('@')) continue;
    const lower = cleaned.toLowerCase();
    if (/\.(png|jpe?g|webp|gif|pdf|txt|doc|docx)$/i.test(lower) && !lower.includes('/')) continue;
    const domainPart = lower.split('/')[0];
    const tld = domainPart.split('.').pop() || '';
    if (/^[a-z]{2,12}$/.test(tld) && domainPart.includes('.')) {
      const already = Array.from(found).some((u) => u.toLowerCase().includes(lower));
      if (!already) found.add(cleaned);
    }
  }
  return Array.from(found);
}

function parseEmvCoTlv(payload: string): Record<string, string> {
  const tags: Record<string, string> = {};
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

function parseWifiFields(raw: string): ParsedWifiDetails {
  const body = raw.replace(/^WIFI:/i, '');
  const getField = (key: string) => {
    const match = body.match(new RegExp(`(?:^|;)${key}:((?:\\\\;|[^;])*)`, 'i'));
    return match ? match[1].replace(/\\([;:\\"])/g, '$1').trim() : undefined;
  };
  return {
    encryption: (getField('T') || 'OPEN').toUpperCase(),
    ssid: getField('S'),
    password: getField('P'),
    hidden: getField('H')?.toLowerCase() === 'true',
  };
}

export function parseQrPayload(rawInput: string): ParsedQrPayload {
  const raw = rawInput.trim();
  const extractedFields: Array<{ label: string; value: string }> = [];

  // 1. UPI Payment URI (upi://pay, upi://collect, upi://mandate)
  if (/^upi:\/\/(pay|collect|mandate)/i.test(raw)) {
    const schemeMatch = raw.match(/^upi:\/\/(pay|collect|mandate)/i);
    const action = (schemeMatch?.[1]?.toLowerCase() || 'pay') as 'pay' | 'collect' | 'mandate';
    const qIdx = raw.indexOf('?');
    const params = new URLSearchParams(qIdx >= 0 ? raw.slice(qIdx + 1) : '');

    const pa = (params.get('pa') || '').trim() || undefined;
    const pn = params.get('pn') ? safeDecodeURIComponent(params.get('pn')!) : undefined;
    const am = (params.get('am') || '').trim() || undefined;
    const cu = (params.get('cu') || 'INR').trim().toUpperCase();
    const tn = params.get('tn') ? safeDecodeURIComponent(params.get('tn')!) : undefined;
    const tr = (params.get('tr') || '').trim() || undefined;
    const mc = (params.get('mc') || '').trim() || undefined;
    const mode = (params.get('mode') || '').trim() || undefined;
    const embeddedUrl = params.get('url') ? safeDecodeURIComponent(params.get('url')!) : undefined;

    extractedFields.push({ label: 'Action Type', value: `UPI ${action.toUpperCase()}` });
    if (pn) extractedFields.push({ label: 'Payee Name', value: pn });
    if (pa) extractedFields.push({ label: 'UPI ID (VPA)', value: pa });
    if (am) extractedFields.push({ label: 'Amount', value: `${cu === 'INR' ? '₹' : `${cu} `}${am}` });
    if (tn) extractedFields.push({ label: 'Transaction Note', value: tn });
    if (mc) extractedFields.push({ label: 'Merchant Code', value: mc });
    if (embeddedUrl) extractedFields.push({ label: 'Attached URL', value: embeddedUrl });

    const urlsToInspect = [
      ...(embeddedUrl ? [embeddedUrl] : []),
      ...(tn ? extractUrlsFromArbitraryText(tn) : []),
    ];

    return {
      raw,
      format: 'UPI_PAYMENT',
      formatLabel: action === 'collect' ? 'UPI Collect Request QR' : 'UPI Payment QR',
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
        mode,
      },
      textForAnalysis: [pa, pn, am ? `Amount ${am}` : '', tn, embeddedUrl].filter(Boolean).join(' '),
    };
  }

  // 2. Standalone VPA (e.g., merchant@okaxis)
  if (/^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/i.test(raw)) {
    extractedFields.push({ label: 'UPI ID (VPA)', value: raw });
    return {
      raw,
      format: 'UPI_PAYMENT',
      formatLabel: 'UPI Payment Address (VPA)',
      urlsToInspect: [],
      extractedFields,
      upi: { action: 'vpa', payeeAddress: raw },
      textForAnalysis: raw,
    };
  }

  // 3. EMVCo / BharatQR Merchant Payload (starts with 000201)
  if (/^000201\d+/.test(raw) && raw.length >= 24) {
    const tlv = parseEmvCoTlv(raw);
    const merchantName = tlv['59'];
    const city = tlv['60'];
    const amount = tlv['54'];
    const mcc = tlv['52'];
    // Search embedded UPI/VPA inside tags 26..51
    let vpaMatch: string | undefined;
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
    if (merchantName) extractedFields.push({ label: 'Merchant Name', value: merchantName });
    if (vpaMatch) extractedFields.push({ label: 'UPI ID (VPA)', value: vpaMatch });
    if (amount) extractedFields.push({ label: 'Amount', value: `₹${amount}` });
    if (city) extractedFields.push({ label: 'City', value: city });
    if (mcc) extractedFields.push({ label: 'Merchant Category', value: mcc });

    const urlsToInspect = extractUrlsFromArbitraryText(raw);
    return {
      raw,
      format: 'UPI_PAYMENT',
      formatLabel: 'BharatQR / EMVCo Merchant QR',
      urlsToInspect,
      extractedFields,
      upi: {
        action: 'emvco',
        payeeAddress: vpaMatch,
        payeeName: merchantName,
        amount,
        merchantCode: mcc,
      },
      textForAnalysis: [merchantName, vpaMatch, amount ? `Amount ${amount}` : '', city].filter(Boolean).join(' ') || raw,
    };
  }

  // 4. Wi-Fi QR Code
  if (/^WIFI:/i.test(raw)) {
    const wifi = parseWifiFields(raw);
    if (wifi.ssid) extractedFields.push({ label: 'Network (SSID)', value: wifi.ssid });
    extractedFields.push({
      label: 'Security',
      value: wifi.encryption === 'NOPASS' || wifi.encryption === 'OPEN' ? 'Open (Unencrypted)' : wifi.encryption || 'Unknown',
    });
    if (wifi.hidden) extractedFields.push({ label: 'Hidden Network', value: 'Yes' });

    return {
      raw,
      format: 'WIFI',
      formatLabel: 'Wi-Fi Configuration QR',
      urlsToInspect: [],
      extractedFields,
      wifi,
      textForAnalysis: `Wi-Fi SSID ${wifi.ssid || 'Unknown'} Security ${wifi.encryption || 'Unknown'}`,
    };
  }

  // 5. Email QR Code (mailto: or MATMSG:)
  if (/^(mailto:|MATMSG:)/i.test(raw)) {
    let to = '';
    let subject = '';
    let body = '';
    if (/^mailto:/i.test(raw)) {
      const noScheme = raw.slice(7);
      const [addr, query = ''] = noScheme.split('?');
      to = safeDecodeURIComponent(addr);
      const params = new URLSearchParams(query);
      subject = params.get('subject') ? safeDecodeURIComponent(params.get('subject')!) : '';
      body = params.get('body') ? safeDecodeURIComponent(params.get('body')!) : '';
    } else {
      to = (raw.match(/TO:([^;]*)/i)?.[1] || '').trim();
      subject = (raw.match(/SUB:([^;]*)/i)?.[1] || '').trim();
      body = (raw.match(/BODY:([\s\S]*?)(?:;;|$)/i)?.[1] || '').trim();
    }
    if (to) extractedFields.push({ label: 'Recipient Email', value: to });
    if (subject) extractedFields.push({ label: 'Subject', value: subject });
    if (body) extractedFields.push({ label: 'Pre-filled Body', value: body.slice(0, 140) });

    const combined = [to, subject, body].filter(Boolean).join(' ');
    return {
      raw,
      format: 'EMAIL',
      formatLabel: 'Email Action QR',
      urlsToInspect: extractUrlsFromArbitraryText(combined),
      extractedFields,
      textForAnalysis: combined || raw,
    };
  }

  // 6. Phone / Call / USSD Dialer QR
  if (/^tel:/i.test(raw)) {
    const number = safeDecodeURIComponent(raw.slice(4));
    const ussdSuspected = /^\*|^#|\*21\*|\*\*21\*|\*61\*|\*67\*|\*#\d+/i.test(number);
    extractedFields.push({ label: 'Phone / Dial Code', value: number });
    if (ussdSuspected) {
      extractedFields.push({ label: 'Dial Type', value: 'USSD / Call Forwarding Code' });
    }
    return {
      raw,
      format: 'PHONE',
      formatLabel: ussdSuspected ? 'USSD / Dial Code QR' : 'Phone Call QR',
      urlsToInspect: [],
      extractedFields,
      ussdSuspected,
      textForAnalysis: `Phone number ${number}`,
    };
  }

  // 7. SMS QR Code (sms: or smsto:)
  if (/^(smsto:|sms:)/i.test(raw)) {
    const stripped = raw.replace(/^(smsto:|sms:)/i, '');
    const colonIdx = stripped.indexOf(':');
    const qIdx = stripped.indexOf('?');
    let recipient = stripped;
    let body = '';
    if (colonIdx >= 0 && (qIdx < 0 || colonIdx < qIdx)) {
      recipient = stripped.slice(0, colonIdx);
      body = stripped.slice(colonIdx + 1);
    } else if (qIdx >= 0) {
      recipient = stripped.slice(0, qIdx);
      const params = new URLSearchParams(stripped.slice(qIdx + 1));
      body = params.get('body') || '';
    }
    recipient = safeDecodeURIComponent(recipient);
    body = safeDecodeURIComponent(body);
    if (recipient) extractedFields.push({ label: 'SMS Recipient', value: recipient });
    if (body) extractedFields.push({ label: 'Pre-filled Message', value: body.slice(0, 140) });

    return {
      raw,
      format: 'SMS',
      formatLabel: 'Pre-filled SMS QR',
      urlsToInspect: extractUrlsFromArbitraryText(body),
      extractedFields,
      textForAnalysis: [recipient, body].filter(Boolean).join(' '),
    };
  }

  // 8. Contact Card (vCard or MECARD)
  if (/^(BEGIN:VCARD|MECARD:)/i.test(raw)) {
    const fn = raw.match(/(?:^|\n)FN:(.*)/i)?.[1]?.trim() || raw.match(/N:([^;]+)/i)?.[1]?.trim();
    const org = raw.match(/(?:^|\n)ORG:(.*)/i)?.[1]?.trim();
    const tel = raw.match(/(?:TEL[^:]*:)([^\n;]+)/i)?.[1]?.trim();
    const email = raw.match(/(?:EMAIL[^:]*:)([^\n;]+)/i)?.[1]?.trim();
    const urls = extractUrlsFromArbitraryText(raw);

    if (fn) extractedFields.push({ label: 'Contact Name', value: fn });
    if (org) extractedFields.push({ label: 'Organization', value: org });
    if (tel) extractedFields.push({ label: 'Phone', value: tel });
    if (email) extractedFields.push({ label: 'Email', value: email });
    if (urls.length) extractedFields.push({ label: 'Website URL', value: urls[0] });

    return {
      raw,
      format: 'VCARD',
      formatLabel: 'Contact Card QR (vCard)',
      urlsToInspect: urls,
      extractedFields,
      textForAnalysis: [fn, org, tel, email, ...urls].filter(Boolean).join(' '),
    };
  }

  // 9. Mobile Deep Link / App Intent
  if (/^(intent:|market:|itms-apps:|tg:|whatsapp:|weixin:|javascript:|data:)/i.test(raw)) {
    const scheme = raw.split(':')[0].toLowerCase();
    const fallbackMatch = raw.match(/S\.browser_fallback_url=([^;]+)/i);
    const fallbackUrl = fallbackMatch ? safeDecodeURIComponent(fallbackMatch[1]) : undefined;
    const urls = Array.from(
      new Set([...(fallbackUrl ? [fallbackUrl] : []), ...extractUrlsFromArbitraryText(raw)])
    );
    extractedFields.push({ label: 'URI Scheme', value: `${scheme}://` });
    if (fallbackUrl) extractedFields.push({ label: 'Fallback Redirect URL', value: fallbackUrl });

    return {
      raw,
      format: 'APP_LINK',
      formatLabel: 'App Deep Link / Intent QR',
      urlsToInspect: urls,
      extractedFields,
      suspiciousUriScheme: scheme,
      textForAnalysis: raw,
    };
  }

  // 10. Geo Location QR
  if (/^geo:/i.test(raw)) {
    const coords = raw.slice(4).split('?')[0];
    extractedFields.push({ label: 'Coordinates', value: coords });
    return {
      raw,
      format: 'GEO',
      formatLabel: 'Location Coordinates QR',
      urlsToInspect: [],
      extractedFields,
      textForAnalysis: raw,
    };
  }

  // 11. Website URL (explicit http/https or pure bare domain/shortlink)
  const looksLikeUrl =
    /^https?:\/\/\S+$/i.test(raw) ||
    /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(raw);
  if (looksLikeUrl) {
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let hostname = '';
    let protocol = /^http:/i.test(raw) ? 'HTTP (Unencrypted)' : /^https:/i.test(raw) ? 'HTTPS' : 'Implicit HTTPS';
    try {
      const u = new URL(normalized);
      hostname = u.hostname;
    } catch {
      hostname = raw.split('/')[0];
    }
    extractedFields.push({ label: 'Target URL', value: raw });
    if (hostname) extractedFields.push({ label: 'Domain Host', value: hostname });
    extractedFields.push({ label: 'Protocol', value: protocol });

    return {
      raw,
      format: 'URL',
      formatLabel: 'Website / Link QR',
      urlsToInspect: [raw],
      extractedFields,
      textForAnalysis: raw,
    };
  }

  // 12. General Text / Embedded URLs / Multi-line message
  const embeddedUrls = extractUrlsFromArbitraryText(raw);
  const embeddedUpi = raw.match(/\b[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}\b/i)?.[0];
  extractedFields.push({ label: 'Text Preview', value: raw.slice(0, 140) });
  if (embeddedUrls.length) extractedFields.push({ label: 'Embedded URL', value: embeddedUrls[0] });
  if (embeddedUpi) extractedFields.push({ label: 'Embedded UPI ID', value: embeddedUpi });

  return {
    raw,
    format: 'TEXT',
    formatLabel: 'Text / Payload QR',
    urlsToInspect: embeddedUrls,
    extractedFields,
    textForAnalysis: raw,
  };
}
