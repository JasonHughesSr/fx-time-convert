const B = typeof browser !== "undefined" ? browser : chrome;
const actionAPI = B.action || B.browserAction;

async function configureActionForPlatform() {
  try {
    const platformInfo = await B.runtime.getPlatformInfo();
    const isAndroid = platformInfo && platformInfo.os === "android";

    if (actionAPI && typeof actionAPI.setPopup === "function") {
      actionAPI.setPopup({ popup: isAndroid ? "" : "popup/popup.html" });
    }

    if (
      isAndroid &&
      actionAPI &&
      actionAPI.onClicked &&
      typeof actionAPI.onClicked.addListener === "function"
    ) {
      const openPopupInTab = async () => {
        try {
          if (B.tabs && typeof B.tabs.create === "function") {
            await B.tabs.create({ url: B.runtime.getURL("popup/popup.html#mobile") });
          }
        } catch (tabError) {
          console.error("Failed to open popup in tab on Android", tabError);
        }
      };

      // Avoid registering the listener multiple times
      if (!configureActionForPlatform._androidListenerAdded) {
        actionAPI.onClicked.addListener(openPopupInTab);
        configureActionForPlatform._androidListenerAdded = true;
      }
    }
  } catch (error) {
    console.error("Unable to configure browser action", error);
    if (actionAPI && typeof actionAPI.setPopup === "function") {
      actionAPI.setPopup({ popup: "popup/popup.html" });
    }
  }
}

B.runtime.onInstalled.addListener(configureActionForPlatform);
B.runtime.onStartup.addListener(configureActionForPlatform);
configureActionForPlatform();
