import { app } from "../../scripts/app.js";

function install(node) {
    if (node.widgets?.some(
        w => w.name === "ng8_panel_description"
    )) return;

    const entries = [];

    node.properties ??= {};

    const state = () => node.properties.ng8Panels ??= {};

    const clamp = h =>
        Math.min(1200, Math.max(60, Math.round(h)));

    function fit() {
        const size = node.computeSize();

        node.setSize([
            Math.max(node.size[0], size[0]),
            size[1]
        ]);

        node.setDirtyCanvas(true, true);
    }


    // Collapsible AI settings group

    const aiNames = new Set([
        "provider",
        "ollama_url",
        "ollama_model",
        "model_override",
        "skills",
        "Refresh models",
        "Enter model name",
        "Refresh / Select Skills",
        "think",
        "max_tokens",
        "num_ctx",
        "keep_alive"
    ]);

    const aiWidgets = node.widgets.filter(
        w => aiNames.has(w.name)
    );

    if (aiWidgets.length) {

        const getWidget = name =>
            node.widgets.find(w => w.name === name);

        const originalHidden = new Map(
            aiWidgets.map(w => [w, Boolean(w.hidden)])
        );

        const row = document.createElement("div");

        row.style.cssText = `
            display:flex;
            align-items:center;
            width:100%;
            box-sizing:border-box;
            padding:1px 0;
            user-select:none;
        `;

        const toggle = document.createElement("button");

        toggle.type = "button";

        toggle.style.cssText = `
            width:100%;
            height:25px;
            background:#303b43;
            color:#e4eff7;
            border:1px solid #536470;
            border-radius:5px;
            cursor:pointer;
            text-align:left;
            font-weight:bold;
            font-size:12px;
            font-family:Arial,sans-serif;
            padding:2px 10px;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
        `;

        toggle.onmouseenter = () => {
            toggle.style.background = "#435563";
        };

        toggle.onmouseleave = () => {
            toggle.style.background = "#303b43";
        };

        row.addEventListener(
            "pointerdown",
            e => e.stopPropagation()
        );

        row.appendChild(toggle);

        const header = node.addDOMWidget(
            "ng8_ai_settings_header",
            "NG8_AI_SETTINGS",
            row,
            {
                serialize: false,
                getHeight: () => 29,
                getMinHeight: () => 29,
                getMaxHeight: () => 29
            }
        );

        header.serialize = false;

        const widgets = node.widgets;

        widgets.splice(widgets.indexOf(header), 1);

        const first = widgets.findIndex(
            w => aiNames.has(w.name)
        );

        widgets.splice(first, 0, header);

        let collapsed = false;

        function updateAISettings() {

            const provider =
                getWidget("provider")?.value || "Ollama";

            let model =
                getWidget("ollama_model")?.value || "";

            if (model === "(manual model name)") {
                model =
                    getWidget("model_override")?.value ||
                    "Manual";
            }

            model = String(model).replace(/:latest$/, "");

            const skills =
                getWidget("skills")?.value || "";

            toggle.textContent = collapsed
                ? "+ AI Settings  |  " + provider + "  |  " + model
                : "- AI Settings";

            toggle.title =
                provider + " | " + model +
                (skills && provider === "Open WebUI"
                    ? " | Skills: " + skills
                    : "");

            toggle.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );

            for (const widget of aiWidgets) {

                widget.hidden = collapsed
                    ? true
                    : originalHidden.get(widget);

            }

            node.setDirtyCanvas(true, true);
        }

        toggle.onclick = () => {
            collapsed = !collapsed;

            state().aiSettings = {
                closed: collapsed
            };

            updateAISettings();
            fit();
            node.graph?.change?.();
        };

        entries.push(() => {
            collapsed =
                state().aiSettings?.closed === true;

            updateAISettings();
        });
    }

    const fields = [
        ["description", "Prompt", 120],
        ["tags", "Tags", 80],
        ["lyrics", "Lyrics", 180]
    ];

    for (const [name, label, initial] of fields) {
        const w = node.widgets.find(
            item => item.name === name
        );

        if (!w) continue;

        let height = initial;
        let closed = false;

        const row = document.createElement("div");

        row.style.cssText = `
            display:flex;
            gap:4px;
            align-items:center;
            box-sizing:border-box;
            user-select:none;
            padding:1px 0;
        `;

        function button(text) {
            const b = document.createElement("button");

            b.type = "button";
            b.textContent = text;

            b.style.cssText = `
                background:#303030;
                color:#eeeeee;
                border:1px solid #555555;
                border-radius:5px;
                height:23px;
                cursor:pointer;
                min-width:30px;
                font-size:12px;
                font-family:Arial,sans-serif;
                padding:2px 8px;
            `;

            b.onmouseenter = () => {
                b.style.background = "#484848";
            };

            b.onmouseleave = () => {
                b.style.background = "#303030";
            };

            row.appendChild(b);

            return b;
        }

        const toggle = button(label);

        toggle.style.flex = "1";
        toggle.style.textAlign = "left";
        toggle.style.fontWeight = "bold";

        const less = button("-");
        const more = button("+");
        const drag = button("Resize");

        less.title = "Decrease height by 40 pixels";
        more.title = "Increase height by 40 pixels";

        drag.style.cursor = "ns-resize";
        drag.style.touchAction = "none";
        drag.title = "Drag vertically to resize";

        row.addEventListener(
            "pointerdown",
            e => e.stopPropagation()
        );

        const bar = node.addDOMWidget(
            "ng8_panel_" + name,
            "NG8_PANEL",
            row,
            {
                serialize: false,
                getHeight: () => 27,
                getMinHeight: () => 27,
                getMaxHeight: () => 27
            }
        );

        bar.serialize = false;

        const list = node.widgets;

        list.splice(list.indexOf(bar), 1);
        list.splice(list.indexOf(w), 0, bar);

        const pixels = () => closed ? 0 : height + 8;

        w.options ??= {};

        w.options.getMinHeight = pixels;
        w.options.getMaxHeight = pixels;
        w.options.getHeight = pixels;

        const layout = w.computeLayoutSize?.bind(w);

        w.computeLayoutSize = () => ({
            ...layout?.(),
            minHeight: pixels(),
            maxHeight: pixels()
        });

        function paint() {
            toggle.textContent =
                (closed ? "+ " : "- ") + label;

            toggle.setAttribute(
                "aria-expanded",
                String(!closed)
            );

            toggle.title = closed
                ? "Expand " + label
                : "Collapse " + label;

            if (w.element) {
                w.element.style.visibility =
                    closed ? "hidden" : "";
            }
        }

        function update(h, hide) {
            height = clamp(h);
            closed = hide;

            state()[name] = {
                height,
                closed
            };

            paint();
            fit();
        }

        const changed = () => node.graph?.change?.();

        toggle.onclick = () => {
            update(height, !closed);
            changed();
        };

        less.onclick = () => {
            update(height - 40, false);
            changed();
        };

        more.onclick = () => {
            update(height + 40, false);
            changed();
        };

        let start = null;

        drag.onpointerdown = e => {
            if (e.button !== 0) return;

            e.preventDefault();

            drag.setPointerCapture(e.pointerId);

            start = {
                y: e.clientY,
                height,
                scale: app.canvas?.ds?.scale || 1
            };
        };

        drag.onpointermove = e => {
            if (!start) return;

            const delta =
                (e.clientY - start.y) / start.scale;

            update(start.height + delta, false);
        };

        drag.onlostpointercapture = () => {
            start = null;
            changed();
        };

        entries.push(() => {
            const saved = state()[name];

            height = Number.isFinite(saved?.height)
                ? clamp(saved.height)
                : initial;

            closed = saved?.closed === true;

            paint();
        });
    }

    function restore() {
        entries.forEach(fn => fn());
        fit();
    }

    const previous = node.onConfigure;

    node.onConfigure = function(...args) {
        previous?.apply(this, args);
        queueMicrotask(restore);
    };

    restore();
}

app.registerExtension({
    name: "NG8.MusicEnhancer.Panels",

    nodeCreated(node) {
        if (node.comfyClass === "NG8MusicEnhancer") {
            queueMicrotask(() => install(node));
        }
    }
});