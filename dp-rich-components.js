/* RichText & RichMarkdown Web Components
   Changes in this version:
   - Markdown: tables, images (![alt](url)), <div align="center"> style blocks, real <hr>, styled code blocks and quotes
   - Markdown: *italic* is italic (was bold), _italic_ no longer triggers inside words/URLs (snake_case, links)
   - Markdown: bold / italic / strike / colors now parse emoji, links and other formatting nested inside them
   - Lists no longer get a huge indent; h4-h6 are styled; <br> works
   - Raw links no longer swallow trailing punctuation
   - createRichTextNode no longer goes through innerHTML (the old escape turned "<<" into "undefined")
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

// Raw URLs / emails inside text (trailing punctuation such as "." or "," is not part of the link)
const linkifyRegex = /https?:\/\/[^\s)]*[^\s).,;:!?]|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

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

  // Patterns without start anchors — we search for the earliest match anywhere in the remaining string.
  // On a tie the pattern listed first wins (image before link, ** before *, ~~ before ~).
  const patterns = [
    {type: 'image', re: /!\[([^\]]*)]\((\/[^\s)]*|https?:\/\/[^\s)]+)\)/},
    {type: 'link_md', re: /\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/i},
    {type: 'br', re: /<br\s*\/?>/i},
    {type: 'bold', re: /\*\*(.+?)\*\*/s},
    {type: 'italic', re: /(?<!\*)\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)/s},
    {type: 'italic', re: /(?<![A-Za-z0-9_])_(?![\s_])(.+?)(?<![\s_])_(?![A-Za-z0-9_])/s},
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
      const m = p.re.exec(remaining);
      if (m && m.index < earliestIndex) {
        earliest = p; earliestMatch = m; earliestIndex = m.index;
      }
    }

    if (!earliest) {
      // No special patterns left: append the rest as text (raw URLs/emails are linkified in the final pass)
      fragment.appendChild(document.createTextNode(remaining));
      break;
    }

    // If there's plain text before the earliest match, append it first
    if (earliestIndex > 0) {
      fragment.appendChild(document.createTextNode(remaining.slice(0, earliestIndex)));
    }

    const type = earliest.type; const m = earliestMatch;
    switch (type) {
      case 'image': {
        const img = document.createElement('img');
        img.src = m[2]; img.alt = m[1]; img.className = 'md-image'; img.loading = 'lazy';
        fragment.appendChild(img);
        break;
      }
      case 'link_md': {
        fragment.appendChild(buildLinkNode(m[2], m[1], options.component));
        break;
      }
      case 'br': {
        fragment.appendChild(document.createElement('br'));
        break;
      }
      case 'bold': {
        const sp = document.createElement('span'); sp.style.fontWeight = '700';
        sp.appendChild(replaceInlineRich(m[1], options)); fragment.appendChild(sp);
        break;
      }
      case 'italic': {
        const sp = document.createElement('span'); sp.style.fontStyle = 'italic';
        sp.appendChild(replaceInlineRich(m[1], options)); fragment.appendChild(sp);
        break;
      }
      case 'code': {
        const code = document.createElement('code'); code.textContent = m[1]; fragment.appendChild(code);
        break;
      }
      case 'color': {
        const col = ({red:'#d32f2f', cyan:'#00bcd4', green:'#388e3c', blue:'#1976d2', yellow:'#fbc02d'})[m[1]] || 'inherit';
        const sp = document.createElement('span'); sp.style.color = col;
        sp.appendChild(replaceInlineRich(m[2], options)); fragment.appendChild(sp);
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
        break;
      }
      case 'strike': {
        const sp = document.createElement('span'); sp.style.textDecoration = 'line-through';
        sp.appendChild(replaceInlineRich(m[1], options)); fragment.appendChild(sp);
        break;
      }
      case 'sub': {
        const sp = document.createElement('sub'); sp.appendChild(replaceInlineRich(m[1], options)); fragment.appendChild(sp);
        break;
      }
      case 'super': {
        const sp = document.createElement('sup'); sp.appendChild(replaceInlineRich(m[1], options)); fragment.appendChild(sp);
        break;
      }
    }
    remaining = remaining.slice(earliestIndex + m[0].length);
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
  const root = document.createDocumentFragment();
  const stack = [root]; // alignment blocks (<div align="center"> ... </div>) push/pop here
  const lines = md.split(/\r?\n/);
  let i = 0;
  let inCodeFence = false; let codeAccum = [];

  while (i < lines.length) {
    const raw = lines[i];
    const container = stack[stack.length - 1];

    // fenced code
    if (raw.trim().startsWith('```')) {
      if (!inCodeFence) { inCodeFence = true; codeAccum = []; i++; continue; }
      else { // closing
        const pre = document.createElement('pre'); const code = document.createElement('code'); code.textContent = codeAccum.join('\n'); pre.appendChild(code); container.appendChild(pre);
        inCodeFence = false; i++; continue;
      }
    }
    if (inCodeFence) { codeAccum.push(raw); i++; continue; }

    // alignment blocks: <div align="center">, <p align="right">, <center> ... closing tag
    const am = /^\s*<(?:(?:div|p)\s+align=["']?(left|center|right)["']?|(center))\s*>\s*$/i.exec(raw);
    if (am) {
      const d = document.createElement('div'); d.style.textAlign = (am[1] || 'center').toLowerCase();
      container.appendChild(d); stack.push(d); i++; continue;
    }
    if (/^\s*<\/(?:div|p|center)>\s*$/i.test(raw)) { if (stack.length > 1) stack.pop(); i++; continue; }

    // table: a header row followed by a |---|---| separator row (the header may be empty)
    if (raw.includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') &&
        /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lines[i + 1])) {
      const aligns = lines[i + 1].trim().replace(/^\||\|$/g, '').split('|').map(c => {
        c = c.trim();
        return c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : '';
      });
      const table = document.createElement('table'); table.className = 'md-table';
      let j = i;
      while (j < lines.length && lines[j].includes('|') && lines[j].trim() !== '') {
        if (j === i + 1) { j++; continue; } // separator row
        const cells = lines[j].trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
        const isHead = j === i;
        if (isHead && cells.every(c => c === '')) { j++; continue; } // empty header: skip it
        const tr = document.createElement('tr');
        cells.forEach((c, k) => {
          const cell = document.createElement(isHead ? 'th' : 'td');
          if (aligns[k]) cell.style.textAlign = aligns[k];
          cell.appendChild(replaceInlineRich(c, options));
          tr.appendChild(cell);
        });
        table.appendChild(tr); j++;
      }
      const wrap = document.createElement('div'); wrap.className = 'md-table-wrap'; wrap.appendChild(table);
      container.appendChild(wrap); i = j; continue;
    }

    // hr (--- *** ___ and spaced variants)
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(raw)) { const hr = document.createElement('hr'); hr.className = 'md-hr'; container.appendChild(hr); i++; continue; }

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

  return root;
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
      .dp-richtext-root code { background:#f3f3f3; padding:0 4px; border-radius:3px; color:#111; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:.92em; }
      .dp-richtext-root.is-markdown { white-space: normal; }
      .is-markdown > :first-child { margin-top:0; }
      .is-markdown > :last-child { margin-bottom:0; }
      .md-heading { font-weight:700; margin:6px 0; }
      .is-markdown .md-heading { margin:16px 0 6px; }
      .md-h1 { font-size:22px; }
      .md-h2 { font-size:18px; }
      .md-h3 { font-size:16px; }
      .md-h4 { font-size:15px; }
      .md-h5 { font-size:14px; }
      .md-h6 { font-size:13px; opacity:0.8; }
      .md-blockquote { margin:4px 0; padding:2px 0 2px 12px; border-left:3px solid var(--accent, #6b21a8); font-style:italic; opacity:0.9; }
      .md-hr { border:0; border-top:1px solid rgba(128,128,128,.4); margin:14px 0; }
      pre { background:rgba(128,128,128,.16); border-radius:8px; padding:10px 12px; margin:8px 0; overflow:auto; white-space:pre; }
      .dp-richtext-root pre code { background:none; padding:0; color:inherit; }
      ul, ol { margin:6px 0; padding-left:22px; }
      p { margin:6px 0; }
      .md-table-wrap { overflow-x:auto; margin:8px 0; }
      .md-table { border-collapse:collapse; }
      .md-table th, .md-table td { border:1px solid rgba(128,128,128,.35); padding:6px 12px; text-align:left; vertical-align:top; }
      .md-table th { background:rgba(128,128,128,.15); font-weight:700; }
      .md-image { max-width:100%; height:auto; border-radius:10px; vertical-align:top; }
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
  const el = document.createElement(mode === 'markdown' ? 'rich-markdown' : 'rich-text');
  el.setAttribute('text', text);
  if (chatComponents) el.setAttribute('chat-components', '');
  return el;
}

window.DPRichText = { create: createRichTextNode };