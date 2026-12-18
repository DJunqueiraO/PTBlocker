(() => {
  const BLOCKED_CHANNELS = new Map([
    ["@ptbrasil", ["partido dos trabalhadores", "pt - partido dos trabalhadores"]],
    ["@nelsondonascimentooficial", ["nelson do nascimento"]]
  ]);
  const CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-compact-video-renderer",
    "ytd-backstage-post-thread-renderer",
    "ytd-post-renderer",
    "ytd-reel-item-renderer",
    "ytd-reel-video-renderer",
    "ytd-channel-renderer",
    "ytd-grid-channel-renderer",
    "ytd-shelf-renderer",
    "ytm-shorts-lockup-view-model-v2",
    ".ytGridShelfViewModelGridShelfItem"
  ].join(", ");

  function normalizeText(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function blockedHandleFromPath(pathname) {
    const handle = pathname.match(/^\/(@[^/]+)(?:\/|$)/)?.[1]?.toLowerCase();
    return handle && BLOCKED_CHANNELS.has(handle) ? handle : null;
  }

  function isBlockedChannelLink(link) {
    try {
      const url = new URL(link.getAttribute("href"), location.origin);
      const isYouTube = url.hostname === "youtube.com" || url.hostname.endsWith(".youtube.com");
      return isYouTube && blockedHandleFromPath(url.pathname) !== null;
    } catch {
      return false;
    }
  }

  function hasBlockedChannelLink(element) {
    if (element.matches("a[href]") && isBlockedChannelLink(element)) return true;
    return Array.from(element.querySelectorAll("a[href]")).some(isBlockedChannelLink);
  }

  function hasBlockedShelfTitle(shelf) {
    const headings = shelf.querySelectorAll("#title, #title-text, h2");
    const text = normalizeText(Array.from(headings, (heading) => heading.textContent).join(" "));

    return Array.from(BLOCKED_CHANNELS.values())
      .flat()
      .some((alias) => text.includes(normalizeText(alias)));
  }

  function removeBlockedCards(cards) {
    for (const card of cards) {
      if (!card.isConnected) continue;

      const isBlockedShelf = card.matches("ytd-shelf-renderer") && hasBlockedShelfTitle(card);
      if (isBlockedShelf || hasBlockedChannelLink(card)) card.remove();
    }
  }

  function removeBlockedChannelPage() {
    if (!blockedHandleFromPath(location.pathname)) return;
    document.querySelectorAll("ytd-browse").forEach((browse) => browse.remove());
  }

  function inspectNode(node, cards) {
    const element = node instanceof Element ? node : node.parentElement;
    if (!element) return;

    if (element.matches(CARD_SELECTOR)) cards.add(element);

    const owningCard = element.closest(CARD_SELECTOR);
    if (owningCard) cards.add(owningCard);

    element.querySelectorAll(CARD_SELECTOR).forEach((card) => cards.add(card));
  }

  function scanPage() {
    removeBlockedChannelPage();
    removeBlockedCards(document.querySelectorAll(CARD_SELECTOR));
  }

  const observer = new MutationObserver((mutations) => {
    const cards = new Set();
    removeBlockedChannelPage();

    for (const mutation of mutations) {
      if (mutation.type === "attributes" || mutation.type === "characterData") {
        inspectNode(mutation.target, cards);
        continue;
      }

      for (const node of mutation.addedNodes) inspectNode(node, cards);
    }

    removeBlockedCards(cards);
  });

  observer.observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["href"],
    characterData: true
  });

  document.addEventListener("yt-navigate-finish", scanPage);
  window.addEventListener("popstate", scanPage);
  scanPage();
})();
