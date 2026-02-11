// Background Service Worker — relays messages between popup and content script.

chrome.runtime.onMessage.addListener(
    (
        message: { type: string; payload: string },
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: { success: boolean; echo?: string }) => void
    ) => {
        if (message.type === "ECHO" || message.type === "CHANGE_BG") {
            chrome.tabs
                .query({ active: true, currentWindow: true })
                .then((tabs) => {
                    const activeTab = tabs[0];
                    if (!activeTab?.id) {
                        sendResponse({ success: false, echo: "No active tab found" });
                        return;
                    }

                    chrome.tabs
                        .sendMessage(activeTab.id, message)
                        .then((response) => sendResponse(response))
                        .catch((error: Error) => {
                            console.error("[Echo Extension] Error forwarding:", error);
                            sendResponse({ success: false, echo: `Error: ${error.message}` });
                        });
                })
                .catch((error: Error) => {
                    console.error("[Echo Extension] Error querying tabs:", error);
                    sendResponse({ success: false, echo: `Error: ${error.message}` });
                });

            return true; // Keep channel open for async response
        }
    }
);

console.log("[Echo Extension] Background service worker started");
