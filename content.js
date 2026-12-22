(() => {
  const DEFAULT_BLOCKED_CHANNELS = new Set([
    "@ptbrasil",
    "@lulaoficial",
    "@nelsondonascimentooficial",
    "@ptnacamara",
    "@canaldaresistencia13",
    "@andrejanonesmg",
    "@fundacaoperseuabramo",
    "@meteorobrasil",
    "@brasil247",
    "@jonesmanoel",
    "@gleisihoffmannpt",
    "@lidptsenado",
    "@teseonze",
    "@temperodrag",
    "@andreagoncalves",
    "@celsoja",
    "@polynoticias",
    "@mestreanjonegrooficial",
    "@tvt",
    "@midianinja",
    "@midianinja-p1k",
    "@brasildefato",
    "@revistaforum",
    "@cartacapital",
    "@operamundi",
    "@dcmonline",
    "@jornalistaslivres",
    "@outraspalavras",
    "@lemondediplomatiquebrasil",
    "@institutolula",
    "@cutbrasil",
    "@mstoficial",
    "@pcdob",
    "@psoloficial",
    "@redesustentabilidade",
    "@guilhermeboulos",
    "@erikahilton",
    "@soniaguajajara",
    "@aniellafranco",
    "@marciomacedo",
    "@paulopimenta",
    "@jandirafeghali",
    "@lindberghfarias",
    "@humbertocosta",
    "@jaqueswagner",
    "@ruicosta",
    "@fernandohaddad",
    "@aloiziomercadante",
    "@dilmarousseff",
    "@ptsaopaulo",
    "@ptrj",
    "@ptminas",
    "@ptbahia",
    "@ptpernambuco",
    "@ptceara",
    "@ptparana",
    "@ptriograndedosul",
    "@canaldopt",
    "@resistenciapt",
    "@militanciapt",
    "@lulalivre",
    "@forabolsonaro",
    "@democraciaja",
    "@povocomlula",
    "@exercitodolula",
    "@iclnoticias",
    "@lucianimarcondes",
    "@institutoconhecimentoliberta",
    "@eduardomoreira",
    "@redetvt",
    "@movimentosemterra",
    "@midialivre",
    "@tvptsaopaulo",
    "@enfptoficial"
  ]);
  const DEFAULT_SHELF_NAMES = new Map([
    ["@ptbrasil", ["pt - partido dos trabalhadores", "partido dos trabalhadores"]],
    ["@institutoconhecimentoliberta", ["instituto conhecimento liberta"]],
    ["@iclnoticias", ["icl notícias"]]
  ]);
  const BLOCKED_CHANNELS = new Set();
  const BLOCKED_SHELF_NAMES = new Set();
  const CUSTOM_CHANNELS_KEY = "customChannels";
  const UNBLOCKED_DEFAULT_CHANNELS_KEY = "unblockedDefaultChannels";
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

    return Array.from(BLOCKED_SHELF_NAMES).some((name) => {
      const normalizedName = normalizeText(name);
      return text.includes(`canal ${normalizedName}`) || text === normalizedName;
    });
  }

  function applyChannelLists(channels = [], unblockedDefaults = []) {
    BLOCKED_CHANNELS.clear();
    BLOCKED_SHELF_NAMES.clear();

    const unblocked = new Set(unblockedDefaults);
    for (const handle of DEFAULT_BLOCKED_CHANNELS) {
      if (unblocked.has(handle)) continue;
      BLOCKED_CHANNELS.add(handle);
      for (const name of DEFAULT_SHELF_NAMES.get(handle) || []) {
        BLOCKED_SHELF_NAMES.add(name);
      }
    }

    for (const channel of channels) {
      if (typeof channel?.handle !== "string") continue;
      const handle = channel.handle.toLowerCase();
      if (!/^@[a-z0-9._-]+$/.test(handle)) continue;

      BLOCKED_CHANNELS.add(handle);
      if (typeof channel.name === "string" && channel.name.trim()) {
        BLOCKED_SHELF_NAMES.add(channel.name.trim());
      }
    }

    scanPage();
  }

  function removeBlockedCards(cards) {
    for (const card of cards) {
      if (!card.isConnected) continue;

      if (card.matches("ytd-shelf-renderer")) {
        if (hasBlockedShelfTitle(card)) card.remove();
        continue;
      }

      if (hasBlockedChannelLink(card)) card.remove();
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

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!["PTBLOCKER_GET_CHANNEL_NAME", "PTBLOCKER_GET_CHANNEL_STATE"].includes(message?.type)) {
      return;
    }

    const nameElement = document.querySelector(
      "ytd-channel-name #text, #channel-name #text, #channel-name"
    );
    const metaTitle = document.querySelector('meta[property="og:title"]')?.content;
    const rawName = nameElement?.textContent?.trim() || metaTitle || document.title;
    const name = rawName.replace(/\s*-\s*YouTube\s*$/i, "").trim();
    const channelName = name && name.toLowerCase() !== "youtube" ? name : "";

    if (message?.type === "PTBLOCKER_GET_CHANNEL_NAME") {
      sendResponse({ name: channelName });
      return;
    }

    if (message?.type === "PTBLOCKER_GET_CHANNEL_STATE") {
      const handle = blockedHandleFromPath(location.pathname) ||
        location.pathname.match(/^\/(@[^/]+)(?:\/|$)/)?.[1]?.toLowerCase();
      sendResponse({
        handle: handle || "",
        name: channelName,
        blocked: Boolean(handle && BLOCKED_CHANNELS.has(handle))
      });
    }
  });

  chrome.storage.local.get([
    CUSTOM_CHANNELS_KEY,
    UNBLOCKED_DEFAULT_CHANNELS_KEY
  ], (result) => {
    if (chrome.runtime.lastError) {
      console.error("PTBlocker: não foi possível carregar a lista de canais.", chrome.runtime.lastError.message);
      applyChannelLists();
      return;
    }
    applyChannelLists(
      result[CUSTOM_CHANNELS_KEY],
      result[UNBLOCKED_DEFAULT_CHANNELS_KEY]
    );
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (!changes[CUSTOM_CHANNELS_KEY] && !changes[UNBLOCKED_DEFAULT_CHANNELS_KEY]) return;

    chrome.storage.local.get([
      CUSTOM_CHANNELS_KEY,
      UNBLOCKED_DEFAULT_CHANNELS_KEY
    ], (result) => {
      if (chrome.runtime.lastError) {
        console.error("PTBlocker: não foi possível atualizar a lista de canais.", chrome.runtime.lastError.message);
        return;
      }
      applyChannelLists(
        result[CUSTOM_CHANNELS_KEY],
        result[UNBLOCKED_DEFAULT_CHANNELS_KEY]
      );
    });
  });

})();
