/** Message sent from popup → background → content script */
export interface EchoMessage {
    type: "ECHO";
    payload: string;
}

/** Response from content script → background → popup */
export interface EchoResponse {
    success: boolean;
    echo: string;
}

/** Persistent state stored in chrome.storage.local */
export interface StorageState {
    rememberedInput: string;
}
