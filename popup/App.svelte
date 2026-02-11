<script lang="ts">
    let activeTab = $state<"echo" | "theme" | "storage">("echo");

    // Echo
    let echoInput = $state("");
    let echoResponse = $state("");
    let echoStatus = $state<"idle" | "sending" | "success" | "error">("idle");

    // Theme
    let bgStatus = $state<"idle" | "applied">("idle");
    let selectedColor = $state("#3b82f6");
    const presetColors = [
        "#3b82f6",
        "#8b5cf6",
        "#6366f1",
        "#06b6d4",
        "#ec4899",
        "#0f172a",
    ];

    // Storage
    let settingsInput = $state("");
    let settingsLoaded = $state(false);

    $effect(() => {
        chrome.storage.local.get(["rememberedInput"]).then((result) => {
            if (result.rememberedInput) settingsInput = result.rememberedInput;
            settingsLoaded = true;
        });
    });

    async function sendEcho() {
        if (!echoInput.trim()) return;
        echoStatus = "sending";
        try {
            const res = await chrome.runtime.sendMessage({
                type: "ECHO",
                payload: echoInput,
            });
            if (res?.success) {
                echoStatus = "success";
                echoResponse = res.echo;
            } else {
                echoStatus = "error";
                echoResponse = res?.echo || "Unknown error";
            }
        } catch (err: any) {
            echoStatus = "error";
            echoResponse = err.message || "Failed";
        }
    }

    async function changeBackground() {
        try {
            await chrome.runtime.sendMessage({
                type: "CHANGE_BG",
                payload: selectedColor,
            });
            bgStatus = "applied";
            setTimeout(() => (bgStatus = "idle"), 2000);
        } catch (err: any) {
            console.error(err);
        }
    }

    function handleSettingsInput(e: Event) {
        settingsInput = (e.target as HTMLInputElement).value;
        chrome.storage.local.set({ rememberedInput: settingsInput });
    }

    const tabs = [
        { id: "echo" as const, label: "Echo" },
        { id: "theme" as const, label: "Theme" },
        { id: "storage" as const, label: "Storage" },
    ];
</script>

<div
    class="w-[340px] h-[400px] bg-bg font-sans flex flex-col overflow-hidden text-txt-main"
>
    <!-- Header: Minimal, Typographic -->
    <header class="pt-6 px-6 pb-2 shrink-0">
        <div class="flex items-baseline justify-between mb-4">
            <h1
                class="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
            >
                Extension
            </h1>
            <span class="text-[10px] font-mono text-txt-dim">v0.1</span>
        </div>

        <!-- Navigation: Simple text buttons with reliable active state -->
        <nav class="flex gap-4 border-b border-surface-up pb-1">
            {#each tabs as tab}
                <button
                    onclick={() => (activeTab = tab.id)}
                    class="pb-2 text-xs font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer relative
                 {activeTab === tab.id
                        ? 'text-txt-main'
                        : 'text-txt-dim hover:text-txt-sec'}"
                >
                    {tab.label}
                    {#if activeTab === tab.id}
                        <!-- Gradient underline -->
                        <div
                            class="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                        ></div>
                    {/if}
                </button>
            {/each}
        </nav>
    </header>

    <!-- Content Area -->
    <main class="flex-1 p-6 overflow-y-auto flex flex-col">
        <!-- Echo Tab -->
        {#if activeTab === "echo"}
            <div class="animate-float-up flex flex-col gap-4 flex-1">
                <div>
                    <label
                        for="msg"
                        class="text-[10px] font-bold text-txt-dim uppercase tracking-widest mb-2 block"
                        >Message</label
                    >
                    <input
                        id="msg"
                        type="text"
                        bind:value={echoInput}
                        onkeydown={(e) => e.key === "Enter" && sendEcho()}
                        placeholder="Hello world..."
                        class="w-full bg-surface text-sm px-4 py-3 rounded-xl border border-transparent outline-none
                   focus:border-blue-500/50 focus:bg-surface-up transition-all duration-200 placeholder-txt-dim"
                    />
                </div>

                <button
                    onclick={sendEcho}
                    disabled={!echoInput.trim() || echoStatus === "sending"}
                    class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wide cursor-pointer transition-all duration-200
                 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500
                 shadow-lg shadow-blue-900/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {#if echoStatus === "sending"}
                        Sending...
                    {:else}
                        Send Message
                    {/if}
                </button>

                <!-- Response -->
                {#if echoResponse}
                    <div
                        class="mt-auto p-4 rounded-xl border font-mono text-xs break-all leading-6
            {echoStatus === 'success'
                            ? 'bg-blue-500/10 border-blue-500/20 text-blue-200'
                            : 'bg-red-500/10 border-red-500/20 text-red-200'}"
                    >
                        <span
                            class="block text-[10px] font-bold opacity-50 uppercase mb-1"
                        >
                            {echoStatus === "success" ? "Received" : "Error"}
                        </span>
                        {echoResponse}
                    </div>
                {:else}
                    <div
                        class="mt-auto p-4 text-center rounded-xl border border-dashed border-surface-up"
                    >
                        <p class="text-[10px] text-txt-dim">
                            Response will appear here
                        </p>
                    </div>
                {/if}
            </div>

            <!-- Theme Tab -->
        {:else if activeTab === "theme"}
            <div class="animate-float-up flex flex-col gap-5 flex-1">
                <div>
                    <p
                        class="text-[10px] font-bold text-txt-dim uppercase tracking-widest mb-3"
                    >
                        Colors
                    </p>
                    <div class="grid grid-cols-6 gap-2">
                        {#each presetColors as color}
                            <button
                                aria-label="Select color {color}"
                                title={color}
                                onclick={() => (selectedColor = color)}
                                class="aspect-square rounded-full transition-all duration-200 cursor-pointer hover:scale-110
                       {selectedColor === color
                                    ? 'ring-2 ring-offset-2 ring-offset-bg ring-white scale-110'
                                    : 'opacity-80 hover:opacity-100'}"
                                style="background-color: {color};"
                            ></button>
                        {/each}
                    </div>
                </div>

                <div>
                    <p
                        class="text-[10px] font-bold text-txt-dim uppercase tracking-widest mb-2"
                    >
                        Custom Hex
                    </p>
                    <div
                        class="flex items-center gap-2 bg-surface p-2 rounded-xl border border-transparent focus-within:border-purple-500/50"
                    >
                        <input
                            type="color"
                            bind:value={selectedColor}
                            class="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none p-0"
                        />
                        <input
                            type="text"
                            bind:value={selectedColor}
                            class="bg-transparent text-xs font-mono w-full outline-none uppercase text-txt-sec"
                        />
                    </div>
                </div>

                <button
                    onclick={changeBackground}
                    class="mt-auto w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wide cursor-pointer transition-all duration-200
                 bg-surface-up hover:bg-surface-up/80 border border-transparent hover:border-surface-up
                 active:scale-[0.98] text-txt-main"
                >
                    {bgStatus === "applied" ? "Applied ✓" : "Apply Background"}
                </button>
            </div>

            <!-- Storage Tab -->
        {:else if activeTab === "storage"}
            <div class="animate-float-up flex flex-col gap-4 flex-1">
                <div>
                    <label
                        for="store"
                        class="text-[10px] font-bold text-txt-dim uppercase tracking-widest mb-2 block"
                        >Persisted Input</label
                    >
                    <input
                        id="store"
                        type="text"
                        value={settingsInput}
                        oninput={handleSettingsInput}
                        disabled={!settingsLoaded}
                        placeholder="Type to save..."
                        class="w-full bg-surface text-sm px-4 py-3 rounded-xl border border-transparent outline-none
                   focus:border-purple-500/50 focus:bg-surface-up transition-all duration-200 placeholder-txt-dim"
                    />
                </div>

                <div class="p-4 rounded-xl bg-surface border border-surface-up">
                    <div class="flex items-center justify-between mb-2">
                        <span
                            class="text-[10px] font-bold text-txt-dim uppercase"
                            >Storage Value</span
                        >
                        <div
                            class="w-1.5 h-1.5 rounded-full {settingsLoaded
                                ? 'bg-purple-500'
                                : 'bg-yellow-500 animate-pulse'}"
                        ></div>
                    </div>
                    <code class="text-xs text-purple-300 block truncate"
                        >"{settingsInput}"</code
                    >
                </div>

                <p
                    class="mt-auto text-[10px] text-txt-dim text-center px-4 leading-relaxed"
                >
                    Values are automatically saved to <code
                        class="text-purple-400">storage.local</code
                    >
                </p>
            </div>
        {/if}
    </main>
</div>
