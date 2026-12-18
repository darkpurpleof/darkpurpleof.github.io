/* RichText & RichMarkdown Web Components — FIXED
   - Fixes: emoji/tags parsing anywhere in text (not just at start), emojis render as <img> when map points to images,
     CSS typo fixed, reading raw text via textContent (not innerHTML), default text color set to white.
   - Usage unchanged: drop this module file in place of the old one and import as before.
*/

const DEFAULT_EMOJI_MAP = {
  verified: '/assets/verified.png',
  bughunt: '/assets/bughunt.png',
  admin: '/assets/ic_admin.webp',
  panel: '/assets/ic_owner.webp',
  member: '/org-owner.jpg',
  tester: '/assets/test.png',
  furry: '/assets/boykisser.png'
};

function escapeHtml(s) {
  return s.replace(/[&<>\"]+/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// Raw URLs / emails inside text (not perfect but fine for chat content)
const linkifyRegex = /https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

function buildLinkNode(url, textContent, component) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = textContent || url;
  a.addEventListener('click', (ev) => {
    const e = new CustomEvent('linkclick', {detail: {url}, bubbles: true, cancelable: true});
    component.dispatchEvent(e);
    if (e.defaultPrevented) ev.preventDefault();
  });
  return a;
}

// Profile lookups for emails found in text (same idea as the Android DFLuaEmailCache):
// an email that belongs to a profile renders as a chip, any other email stays a mailto link.
const emailProfiles = new Map(); // lowercase email -> {exists, displayName, picture, frame, verified}
const emailWaiters = new Map();  // lowercase email -> components to re-render once the lookup finishes

function lookupEmailProfile(email, component) {
  const key = email.toLowerCase();
  if (emailProfiles.has(key)) {
    const cached = emailProfiles.get(key);
    return cached.exists ? cached : null;
  }
  if (emailWaiters.has(key)) { emailWaiters.get(key).add(component); return null; }

  let db = null;
  try { if (window.firebase && window.firebase.apps.length) db = window.firebase.firestore(); } catch (e) {}
  if (!db) return null;

  const waiters = new Set([component]);
  emailWaiters.set(key, waiters);
  (async () => {
    try {
      let id = email;
      let snap = await db.collection('user_data').doc(id).get();
      if (!snap.exists && key !== email) { id = key; snap = await db.collection('user_data').doc(id).get(); }
      const d = snap.exists ? snap.data() : null;
      emailProfiles.set(key, d ? {
        exists: true,
        id,
        displayName: d['display name'] || d.displayName || d.display_name || '',
        picture: d.profile_picture || d.profile_picture_url || '',
        frame: d.profile_picture_frame || '',
        verified: !!d.is_verified
      } : { exists: false });
    } catch (err) {
      // e.g. permission-denied before sign-in: not cached, so a later render can try again
      console.warn('Email profile lookup failed for', email, err);
    }
    emailWaiters.delete(key);
    if (emailProfiles.get(key)?.exists) waiters.forEach(c => { if (c.isConnected) c.render(); });
  })();
  return null;
}

function buildEmailChip(email, prof, component, fallbackName) {
  const a = buildLinkNode('/viewprofile?profile=' + encodeURIComponent(prof.id), '', component);
  a.textContent = '';
  a.className = 'email-chip';
  a.title = email;
  a.removeAttribute('target');

  const avatar = document.createElement('span'); avatar.className = 'chip-avatar';
  const img = document.createElement('img');
  img.alt = '';
  img.src = prof.picture || '/org-owner.jpg';
  img.addEventListener('error', () => { if (!img.dataset.fallback) { img.dataset.fallback = '1'; img.src = '/org-owner.jpg'; } });
  avatar.appendChild(img);
  if (prof.frame) {
    const frame = document.createElement('span'); frame.className = 'chip-frame';
    frame.style.backgroundImage = 'url("' + prof.frame.replace(/"/g, '%22') + '")';
    avatar.appendChild(frame);
  }
  a.appendChild(avatar);

  const name = document.createElement('span'); name.className = 'chip-name';
  name.textContent = prof.displayName || fallbackName;
  a.appendChild(name);

  if (prof.verified) {
    const v = document.createElement('img'); v.className = 'chip-verified'; v.alt = ''; v.src = '/assets/verified.png';
    a.appendChild(v);
  }
  return a;
}

function replaceInlineRich(text, options) {
  // options: {primaryColor, emojiMap, component}
  const fragment = document.createDocumentFragment();
  let remaining = text;

  // Patterns without start anchors — we will search for earliest match anywhere in the remaining string
  const patterns = [
    {type: 'link_md', re: /\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/i},
    {type: 'bold', re: /\*\*(.+?)\*\*/s},
    {type: 'bold', re: /\*(.*?)\*/s},
    {type: 'italic', re: /_(.*?)_/s},
    {type: 'code', re: /`(.*?)`/s},
    {type: 'color', re: /<(red|cyan|green|blue|yellow)>(.*?)<\/\1>/s},
    {type: 'emoji', re: /:([a-zA-Z0-9_]+):/},
    {type: 'strike', re: /~~(.*?)~~/s},
    {type: 'sub', re: /~(.*?)~/s},
    {type: 'super', re: /\^(.*?)\^/s}
  ];

  while (remaining.length > 0) {
    // find earliest match among patterns anywhere in string
    let earliest = null;
    let earliestIndex = Infinity;
    let earliestMatch = null;

    for (const p of patterns) {
      // reset lastIndex just in case
      if (p.re.global) p.re.lastIndex = 0;
      const m = p.re.exec(remaining);
      if (m && typeof m.index === 'number' && m.index >= 0 && m.index < earliestIndex) {
        earliest = p; earliestMatch = m; earliestIndex = m.index;
      }
    }

    if (!earliest) {
      // No special patterns at all (but still detect raw URLs/emails anywhere)
      // If there is a URL or email somewhere, split before it so it can be processed on next loop
      const nextUrl = remaining.search(/https?:\/\//i);
      const nextEmail = remaining.search(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      let nextPos = -1;
      if (nextUrl >= 0 && nextEmail >= 0) nextPos = Math.min(nextUrl, nextEmail);
      else if (nextUrl >= 0) nextPos = nextUrl;
      else if (nextEmail >= 0) nextPos = nextEmail;

      if (nextPos > 0) {
        fragment.appendChild(document.createTextNode(remaining.slice(0, nextPos)));
        remaining = remaining.slice(nextPos);
        continue;
      }

      // nothing else, append remaining as text and break
      fragment.appendChild(document.createTextNode(remaining));
      break;
    }

    // If there's plain text before the earliest match, append it first
    if (earliestIndex > 0) {
      fragment.appendChild(document.createTextNode(remaining.slice(0, earliestIndex)));
    }

    const type = earliest.type; const m = earliestMatch;
    // process the matched token
    switch (type) {
      case 'link_md': {
        const title = m[1]; const url = m[2];
        fragment.appendChild(buildLinkNode(url, title, options.component));
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'bold': {
        const sp = document.createElement('span'); sp.style.fontWeight = '700'; sp.textContent = m[1]; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'italic': {
        const sp = document.createElement('span'); sp.style.fontStyle = 'italic'; sp.textContent = m[1]; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'code': {
        const code = document.createElement('code'); code.textContent = m[1]; code.style.background = '#eee'; code.style.fontFamily = 'monospace'; code.style.padding = '0 4px'; fragment.appendChild(code);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'color': {
        const colorName = m[1]; const content = m[2];
        const sp = document.createElement('span');
        const col = ({red:'#d32f2f', cyan:'#00bcd4', green:'#388e3c', blue:'#1976d2', yellow:'#fbc02d'})[colorName] || 'inherit';
        sp.style.color = col; sp.textContent = content; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'emoji': {
        const id = m[1];
        const emojiMap = options.emojiMap || DEFAULT_EMOJI_MAP;
        const val = emojiMap[id];
        if (val && (val.startsWith('/') || val.startsWith('http') || /\.(png|jpe?g|webp|svg)$/i.test(val))) {
          const img = document.createElement('img');
          img.src = val;
          img.alt = ':' + id + ':';
          img.className = 'emoji-inline';
          img.width = 16; img.height = 16;
          img.style.verticalAlign = 'middle';
          img.style.objectFit = 'contain';
          fragment.appendChild(img);
        } else {
          const node = document.createElement('span'); node.className = 'emoji-inline';
          node.textContent = val || (':' + id + ':');
          fragment.appendChild(node);
        }
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'strike': {
        const sp = document.createElement('span'); sp.style.textDecoration = 'line-through'; sp.textContent = m[1]; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'sub': {
        const sp = document.createElement('sub'); sp.textContent = m[1]; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      case 'super': {
        const sp = document.createElement('sup'); sp.textContent = m[1]; fragment.appendChild(sp);
        remaining = remaining.slice(earliestIndex + m[0].length);
        break;
      }
      default:
        fragment.appendChild(document.createTextNode(m[0]));
        remaining = remaining.slice(earliestIndex + m[0].length);
    }
  }

  // Final pass: raw URLs / emails inside any text (also inside styled spans) become links, and emails that
  // belong to a profile become profile chips. Existing links and code are left alone.
  const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    if (node.parentElement && node.parentElement.closest('a, code')) continue;
    const txt = node.textContent;
    const re = new RegExp(linkifyRegex);
    const parts = document.createDocumentFragment();
    let cursor = 0, m;
    while ((m = re.exec(txt))) {
      if (m.index > cursor) parts.appendChild(document.createTextNode(txt.slice(cursor, m.index)));
      const found = m[0];
      if (/^https?:/i.test(found)) {
        parts.appendChild(buildLinkNode(found, found, options.component));
      } else {
        const prof = lookupEmailProfile(found, options.component);
        parts.appendChild(prof
          ? buildEmailChip(found, prof, options.component, options.noName)
          : buildLinkNode('mailto:' + found, found, options.component));
      }
      cursor = m.index + found.length;
    }
    if (!cursor) continue;
    if (cursor < txt.length) parts.appendChild(document.createTextNode(txt.slice(cursor)));
    node.replaceWith(parts);
  }

  return fragment;
}

function parseMarkdownToFragment(md, options) {
  const container = document.createDocumentFragment();
  const lines = md.split(/\r?\n/);
  let i = 0;
  let inCodeFence = false; let codeAccum = [];

  while (i < lines.length) {
    const raw = lines[i];
    // fenced code
    if (raw.trim().startsWith('```')) {
      if (!inCodeFence) { inCodeFence = true; codeAccum = []; i++; continue; }
      else { // closing
        const pre = document.createElement('pre'); const code = document.createElement('code'); code.textContent = codeAccum.join('\n'); pre.appendChild(code); container.appendChild(pre);
        inCodeFence = false; i++; continue;
      }
    }
    if (inCodeFence) { codeAccum.push(raw); i++; continue; }

    // hr
    if (/^(---|\*\*\*|___)\s*$/.test(raw)) { const hr = document.createElement('div'); hr.className='hr-line'; hr.textContent='────────────────────'; container.appendChild(hr); i++; continue; }

    // heading
    const hm = /^(#{1,6})\s+(.*)$/.exec(raw);
    if (hm) {
      const level = hm[1].length; const text = hm[2];
      const h = document.createElement('div'); h.className = 'md-heading md-h' + level; h.appendChild(replaceInlineRich(text, options)); container.appendChild(h); i++; continue;
    }

    // blockquote
    const bqm = /^\s*>\s?(.*)$/.exec(raw);
    if (bqm) { const p = document.createElement('div'); p.className='md-blockquote'; p.appendChild(replaceInlineRich(bqm[1], options)); container.appendChild(p); i++; continue; }

    // unordered list
    const ulm = /^\s*[-*+]\s+(.*)$/.exec(raw);
    if (ulm) {
      const ul = document.createElement('ul');
      let j = i; while (j < lines.length) {
        const lm = /^\s*[-*+]\s+(.*)$/.exec(lines[j]); if (!lm) break; const li = document.createElement('li'); li.appendChild(replaceInlineRich(lm[1], options)); ul.appendChild(li); j++; }
      container.appendChild(ul); i = j; continue;
    }

    // ordered list
    const olm = /^\s*(\d+)\.\s+(.*)$/.exec(raw);
    if (olm) {
      const ol = document.createElement('ol'); let j = i; while (j < lines.length) { const lm = /^\s*(\d+)\.\s+(.*)$/.exec(lines[j]); if (!lm) break; const li = document.createElement('li'); li.appendChild(replaceInlineRich(lm[2], options)); ol.appendChild(li); j++; } container.appendChild(ol); i = j; continue;
    }

    if (raw.trim() === '') { i++; continue; }
    const p = document.createElement('p'); p.appendChild(replaceInlineRich(raw, options)); container.appendChild(p); i++;
  }

  return container;
}

class RichTextElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
    // default emoji map and theme variables
    this.emojiMap = DEFAULT_EMOJI_MAP;
    this.primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--dp-primary') || '#0b5cff';
  }

  static get observedAttributes() { return ['text','mode','chat-components']; }

  attributeChangedCallback() { this.render(); }
  connectedCallback() { this.render(); }

  preprocessForChatComponents(raw) {
    let out = raw;
    // remove bubble color tags
    out = out.replace(/<(red|cyan|green|blue|yellow)message>([\s\S]*?)<\/\1message>/gi, (_, __, inner) => inner);

    const fullTag = (tag) => new RegExp('^\\s*<' + tag + '>([\\s\\S]*?)<\\/' + tag + '>\\s*$', 'i');

    // stickers
    if (fullTag('sticker').test(out)) return this.getString('sticker');
    out = out.replace(/<sticker>([\s\S]*?)<\/sticker>/gi, '🪧:');

    // images
    if (fullTag('image').test(out)) return this.getString('photo');
    out = out.replace(/<image>([\s\S]*?)<\/image>/gi, '📷:');

    // files
    if (fullTag('file').test(out)) {
      const m = fullTag('file').exec(out);
      const url = (m && m[1]) || ''; const filename = url.split('/').pop() || '';
      return (filename ? (this.getString('file') + ', ' + filename) : this.getString('file'));
    }
    out = out.replace(/<file>([\s\S]*?)<\/file>/gi, '📎:');

    return out;
  }

  getString(kind) {
    const s = {
      photo: this.getAttribute('photo-str') || 'Photo',
      sticker: this.getAttribute('sticker-str') || 'Sticker',
      file: this.getAttribute('file-str') || 'File',
      noname: this.getAttribute('no-name-str') || 'No Display Name'
    };
    return s[kind];
  }

  render() {
    // prefer explicit "text" attribute; otherwise use textContent so we operate on raw text (not innerHTML)
    const rawText = this.getAttribute('text');
    const contentSource = (typeof rawText === 'string') ? rawText : (this.textContent ?? '');

    const chatComponents = this.hasAttribute('chat-components');
    const defaultMode = /markdown/i.test(this.localName) ? 'markdown' : 'rich';
    const modeAttr = (this.getAttribute('mode') || defaultMode).toLowerCase();
    const mode = modeAttr === 'markdown' ? 'markdown' : 'rich';
    const text = chatComponents ? this.preprocessForChatComponents(contentSource) : contentSource;

    // build contents
    const wrapper = document.createElement('div'); wrapper.className = 'dp-richtext-root' + (mode === 'markdown' ? ' is-markdown' : '');
    const options = {emojiMap: this.emojiMap, primaryColor: this.primaryColor, component: this, noName: this.getString('noname')};

    try {
      if (mode === 'markdown') {
        wrapper.appendChild(parseMarkdownToFragment(text, options));
      } else {
        wrapper.appendChild(replaceInlineRich(text, options));
      }
    } catch (err) {
      console.warn('RichText render fallback', err);
      wrapper.textContent = text || '';
    }

    if (!wrapper.childNodes.length) {
      wrapper.textContent = text || '';
    }

    // attach styles and content
    const style = document.createElement('style');
    style.textContent = `
      :host { --dp-primary: ${this.primaryColor}; display:block; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; color: var(--text, var(--dp-on-surface, #ffffff)); }
      .dp-richtext-root { color: inherit; line-height: 1.5; white-space: pre-wrap; }
      .dp-richtext-root * { color: inherit; }
      .dp-richtext-root a { color: var(--accent, #6b21a8); text-decoration: underline; cursor: pointer; }
      .dp-richtext-root code { background:#f3f3f3; padding:0 4px; border-radius:3px; color:#111; }
      .dp-richtext-root.is-markdown { white-space: normal; }
      .is-markdown > :first-child { margin-top:0; }
      .is-markdown > :last-child { margin-bottom:0; }
      .md-heading { font-weight:700; margin:6px 0; }
      .is-markdown .md-heading { margin:16px 0 6px; }
      .md-h1 { font-size:22px; }
      .md-h2 { font-size:18px; }
      .md-h3 { font-size:16px; }
      .md-blockquote { font-style:italic; color: inherit; opacity:0.9; }
      .hr-line { color: inherit; opacity:0.6; }
      ul, ol { margin:6px 0 6px 20px; }
      p { margin:6px 0; }
      .emoji-inline { display:inline-block; width:1em; height:1em; vertical-align:middle; }
      .dp-richtext-root a.email-chip { display:inline-flex; align-items:center; gap:.3em; height:1.6em; max-width:100%; box-sizing:border-box; padding:0 .55em 0 .15em; border-radius:999px; background:rgba(128,128,128,.18); border:1px solid rgba(128,128,128,.3); color:inherit; text-decoration:none; vertical-align:middle; white-space:nowrap; }
      .dp-richtext-root a.email-chip:hover { background:rgba(128,128,128,.28); }
      .chip-avatar { position:relative; display:inline-block; flex:0 0 auto; width:1.3em; height:1.3em; }
      .chip-avatar img { width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; }
      .chip-frame { position:absolute; inset:0; border-radius:50%; background-size:cover; background-position:center; pointer-events:none; }
      .chip-name { overflow:hidden; text-overflow:ellipsis; max-width:14em; }
      .chip-verified { width:1em; height:1em; flex:0 0 auto; object-fit:contain; }
    `;

    const sr = this.shadowRoot;
    sr.innerHTML = '';
    sr.appendChild(style);
    sr.appendChild(wrapper);
  }
}

const TAGS = [
  'rich-text',
  'rich-markdown',
  'rich-markdown-text',
  'dp-text',
  'dp-richtext',
  'text-element'
];
const registryKey = '__dpRichTextDefinedTags__';
const definedTags = window[registryKey] || (window[registryKey] = new Set());
for (const t of TAGS) {
  if (customElements.get(t) || definedTags.has(t)) continue;
  const TagClass = class extends RichTextElement {};
  Object.defineProperty(TagClass, 'name', {
    configurable: true,
    value: `RichTextElement_${t.replace(/[^a-z0-9]/gi, '')}`
  });
  customElements.define(t, TagClass);
  definedTags.add(t);
}

export function createRichTextNode({text='', mode='rich', chatComponents=false}) {
  const el = document.createElement('div');
  el.innerHTML = `<${mode === 'markdown' ? 'rich-markdown' : 'rich-text'}${chatComponents ? ' chat-components' : ''}>${escapeHtml(text)}</${mode === 'markdown' ? 'rich-markdown' : 'rich-text'}>`;
  return el.firstElementChild;
}

window.DPRichText = { create: createRichTextNode };