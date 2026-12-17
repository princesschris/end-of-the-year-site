const TEMPLATE_KEY = 'alc.inviteTemplate';
const LINK_KEY = 'alc.siteLink';

export const DEFAULT_INVITE = `Hi {name}! 🎄 I made something just for you.

Open it here: {link}
Your personal code: {code}

There are two letters waiting. One opens on Christmas morning and the other on New Year's Eve (the site checks the clock, so no peeking early 😄).`;

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: nothing to do */
  }
}

export const loadInviteTemplate = () => read(TEMPLATE_KEY) ?? DEFAULT_INVITE;
export const saveInviteTemplate = (value) => write(TEMPLATE_KEY, value);
export const loadSiteLink = () => read(LINK_KEY) ?? '';
export const saveSiteLink = (value) => write(LINK_KEY, value);

// On your live site this fills in the address automatically. On localhost it stays empty,
// so you can never send a link that only works on your own computer.
export function defaultSiteLink() {
  const origin = window.location.origin;
  return /localhost|127\.0\.0\.1|192\.168\.|10\.\d+\.\d+\.\d+/.test(origin) ? '' : origin;
}

export function cleanLink(value) {
  const v = value.trim().replace(/\/+$/, '');
  if (!v) return '';
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

export const normaliseCode = (code) => code.normalize('NFKC').trim().toUpperCase().replace(/\s+/g, '');

// recipient = { name, code }
export function buildInvite(template, recipient, link) {
  const vars = {
    name: recipient.name.trim().split(/\s+/)[0],
    link,
    code: recipient.code,
  };
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? vars[key] : match));
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}