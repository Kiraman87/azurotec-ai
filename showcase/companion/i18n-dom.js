// Localize chrome only. Preserve original strings so a live FR/EN switch is reversible.
(() => {
  const { t, locale } = globalThis.AzurotecI18n;
  let lang = 'fr';
  const originals = new WeakMap();
  const excluded = 'script,style,textarea,code,pre,[contenteditable],[data-no-i18n],[dir="auto"],.chat-log,.acct-label';
  function value(node, key, current) {
    let saved = originals.get(node);
    if (!saved) originals.set(node, saved = {});
    const previous = saved[key];
    const source = previous && previous.rendered === current ? previous.source : current;
    const rendered = t(source, lang);
    saved[key] = { source, rendered };
    return rendered;
  }
  function refresh() {
    observer.disconnect();
    document.documentElement.lang = lang;
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.parentElement || n.parentElement.closest(excluded)) continue;
      const next = value(n, 'text', n.nodeValue);
      if (next !== n.nodeValue) n.nodeValue = next;
    }
    for (const el of document.querySelectorAll('[title],[aria-label],[placeholder],[data-tip],[data-name]')) {
      if (el.closest(excluded)) continue;
      for (const attr of ['title', 'aria-label', 'placeholder', 'data-tip', 'data-name']) {
        if (!el.hasAttribute(attr)) continue;
        const next = value(el, attr, el.getAttribute(attr));
        if (next !== el.getAttribute(attr)) el.setAttribute(attr, next);
      }
    }
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder', 'data-tip', 'data-name'] });
  }
  const observer = new MutationObserver(refresh);
  globalThis.AzurotecLocale = { set(value) { lang = locale(value); refresh(); }, refresh };
  refresh();
})();
