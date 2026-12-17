import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const MANUAL = "(manual model name)";

function installModelControls(node) {
    const find = name => node.widgets?.find(w => w.name === name);

    const url = find("ollama_url");
    const model = find("ollama_model");
    const override = find("model_override");
    const provider = find("provider");

    if (!url || !model || !override) return;

    let revision = 0;
    let restoring = false;

    const redraw = () => node.setDirtyCanvas(true, true);

    function updateOptions(names) {
        const values = [MANUAL, ...names];

        if (model.value && !values.includes(model.value)) {
            values.push(model.value);
        }

        model.options = {
            ...model.options,
            values
        };

        redraw();
    }

    function selectManual() {
        model.value = MANUAL;
        node.graph?.change?.();
        redraw();
    }

    async function refresh(explicit = false) {
        const base = String(url.value || "").trim();
        const current = ++revision;

        updateOptions([]);

        if (!base && provider?.value !== "Open WebUI") {
            if (explicit) window.alert("Enter an Ollama server URL.");
            return;
        }

        try {
            const response = await api.fetchApi("/ng8/music/models", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: base, provider: provider?.value })
            });

            const data = await response.json();

            if (current !== revision || base !== url.value.trim()) return;

            if (!response.ok || !Array.isArray(data.models)) {
                throw new Error(data.error || "Invalid model list.");
            }

            updateOptions(data.models);

            console.log(
                "[NG8 Music Enhancer] Discovered models:",
                data.models
            );

            if (explicit && !data.models.length) {
                window.alert(
                    "No models found. Manual model entry is available."
                );
            } else if (
                explicit &&
                model.value !== MANUAL &&
                !data.models.includes(model.value)
            ) {
                window.alert(
                    "The saved model was not found on this server. Select another model."
                );
            }
        } catch (error) {
            if (current !== revision) return;

            console.warn("[NG8 Music Enhancer]", error);

            if (explicit) {
                window.alert("Model refresh failed: " + error.message);
            }
        }
    }

    const oldUrlCallback = url.callback;

    if (provider) {
        const previous = provider.callback;

        provider.callback = function(...args) {
            previous?.apply(this, args);

            if (!restoring) {
                void refresh(false);
            }
        };
    }

    url.callback = function(...args) {
        oldUrlCallback?.apply(this, args);

        if (!restoring) {
            void refresh(false);
        }
    };

    const oldOverrideCallback = override.callback;

    override.callback = function(...args) {
        oldOverrideCallback?.apply(this, args);

        if (!restoring && override.value?.trim()) {
            selectManual();
        }
    };

    const originalConfigure = node.configure;

    node.configure = function(info) {
        restoring = true;
        ++revision;

        try {
            const saved = info?.widgets_values?.[
                this.widgets.filter(w => w.serialize !== false).indexOf(model)
            ];

            if (typeof saved === "string" && saved && saved !== MANUAL) {
                updateOptions([saved]);
            }

            return originalConfigure.call(this, info);
        } finally {
            restoring = false;
            updateOptions([]);
        }
    };

    function addButton(label, action) {
        const widget = node.addWidget(
            "button",
            label,
            null,
            action,
            { serialize: false }
        );

        widget.serialize = false;
    }

    addButton("Refresh models", () => refresh(true));

    addButton("Enter model name", () => {
        const value = window.prompt(
            "Enter exact Ollama model name (including tag)",
            model.value === MANUAL ? override.value : model.value
        );

        if (!value?.trim()) return;

        override.value = value.trim();
        selectManual();
    });

    updateOptions([]);


    // ng8LayoutInstalled
    // Preserve the original serialized positions for older workflows.

    const stored = () =>
        node.widgets.filter(w => w.serialize !== false);

    const legacy = stored();

    const arrange = () => {
        const names = [
            "mode",
            "provider",
            "ollama_url",
            "ollama_model",
            "model_override",
            "skills",
            "Refresh models",
            "Enter model name",
            "Refresh / Select Skills"
        ];

        const top = names.map(find).filter(Boolean);

        const rest = node.widgets.filter(
            w => !top.includes(w)
        );

        node.widgets.splice(
            0,
            node.widgets.length,
            ...top,
            ...rest
        );

        redraw();
    };

    arrange();

    // Allow other extensions to finish adding their buttons.
    queueMicrotask(arrange);

    const load = node.configure;

    node.configure = function(info) {
        const values = info?.widgets_values;

        if (
            Array.isArray(values) &&
            !["Ollama", "Open WebUI"].includes(values[1])
        ) {
            const mapped = new Map(
                legacy.map((w, i) => [w.name, values[i]])
            );

            info = {
                ...info,
                widgets_values: stored().map(
                    w => mapped.get(w.name) ?? w.value
                )
            };
        }

        return load.call(this, info);
    };

    const size = node.computeSize();

    node.setSize([
        Math.max(node.size[0], 440, size[0]),
        Math.max(node.size[1], size[1])
    ]);

    redraw();
}

app.registerExtension({
    name: "NG8.MusicEnhancer.Models",

    nodeCreated(node) {
        if (node.comfyClass === "NG8MusicEnhancer") {
            installModelControls(node);
        }
    }
});