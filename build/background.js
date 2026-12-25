const ADD_CHANNEL_MENU_ID = "ptblocker-add-current-channel";
const REMOVE_CHANNEL_MENU_ID = "ptblocker-remove-current-channel";
const CUSTOM_CHANNELS_KEY = "customChannels";
const UNBLOCKED_DEFAULT_CHANNELS_KEY = "unblockedDefaultChannels";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    if (chrome.runtime.lastError) {
      console.error("PTBlocker: não foi possível limpar o menu anterior.", chrome.runtime.lastError.message);
      return;
    }

    chrome.contextMenus.create({
      id: ADD_CHANNEL_MENU_ID,
      title: "Adicionar canal atual ao PTBlocker",
      contexts: ["action"]
    }, () => {
      if (chrome.runtime.lastError) {
        console.error("PTBlocker: não foi possível criar o menu.", chrome.runtime.lastError.message);
        return;
      }

      chrome.contextMenus.create({
        id: REMOVE_CHANNEL_MENU_ID,
        title: "Remover canal atual da lista de bloqueio",
        contexts: ["action"]
      }, () => {
        if (chrome.runtime.lastError) {
          console.error("PTBlocker: não foi possível criar o menu de remoção.", chrome.runtime.lastError.message);
        }
      });
    });
  });
});

function getChannelHandle(urlString) {
  let url;
  try {
    url = new URL(urlString);
  } catch {
    return null;
  }

  const isYouTube = url.hostname === "youtube.com" || url.hostname.endsWith(".youtube.com");
  if (!isYouTube) return null;
  return url.pathname.match(/^\/(@[^/]+)(?:\/|$)/)?.[1]?.toLowerCase() || null;
}

async function setChannelBlocked(tabId, handle, shouldBlock, name = "") {
  const saved = await chrome.storage.local.get([
    CUSTOM_CHANNELS_KEY,
    UNBLOCKED_DEFAULT_CHANNELS_KEY
  ]);
  const savedChannels = saved[CUSTOM_CHANNELS_KEY] || [];
  const previousChannel = savedChannels.find((channel) => channel.handle === handle);
  const channels = savedChannels.filter((channel) => channel.handle !== handle);
  const unblockedDefaults = new Set(saved[UNBLOCKED_DEFAULT_CHANNELS_KEY] || []);
  let shouldReload = false;

  if (shouldBlock) {
    unblockedDefaults.delete(handle);
    channels.push({
      handle,
      ...((name || previousChannel?.name) ? { name: name || previousChannel.name } : {})
    });
  } else {
    unblockedDefaults.add(handle);
    shouldReload = true;
  }

  await chrome.storage.local.set({
    [CUSTOM_CHANNELS_KEY]: channels,
    [UNBLOCKED_DEFAULT_CHANNELS_KEY]: Array.from(unblockedDefaults)
  });
  if (shouldReload) await chrome.tabs.reload(tabId);
}

async function getChannelInfo(tabId) {
  return chrome.tabs.sendMessage(tabId, {
    type: "PTBLOCKER_GET_CHANNEL_STATE"
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (![ADD_CHANNEL_MENU_ID, REMOVE_CHANNEL_MENU_ID].includes(info.menuItemId) ||
      !tab?.url || !tab.id) return;

  const handle = getChannelHandle(tab.url);
  if (!handle) return;

  try {
    const shouldBlock = info.menuItemId === ADD_CHANNEL_MENU_ID;
    let name = "";
    if (shouldBlock) {
      try {
        const channel = await getChannelInfo(tab.id);
        name = channel?.name || "";
      } catch (error) {
        console.warn("PTBlocker: não foi possível obter o nome; salvando apenas o handle.", error);
      }
    }

    await setChannelBlocked(tab.id, handle, shouldBlock, name);
  } catch (error) {
    console.error("PTBlocker: não foi possível atualizar a lista de bloqueio.", error);
  }
});
