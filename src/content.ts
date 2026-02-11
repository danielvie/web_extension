// Content Script — runs on every page, persists as long as the page is open.

console.log("[Echo Extension] Content script loaded on:", window.location.href);

chrome.runtime.onMessage.addListener(
    (
        message: { type: string; payload: string },
        _sender: chrome.runtime.MessageSender,
        sendResponse: (response: { success: boolean; echo?: string }) => void
    ) => {
        if (message.type === "ECHO") {
            const echoValue = `[echo] ${message.payload}`;
            console.log("[Echo Extension] Received ECHO, responding with:", echoValue);
            sendResponse({ success: true, echo: echoValue });
            return false;
        }

        if (message.type === "CHANGE_BG") {
            try {
                document.documentElement.style.backgroundColor = message.payload;
                document.body.style.backgroundColor = message.payload;
                console.log("[Echo Extension] Background changed to:", message.payload);
                sendResponse({ success: true });
            } catch (err: any) {
                sendResponse({ success: false });
            }
            return false;
        }
    }
);
