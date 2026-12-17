import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

app.registerExtension({
    name: "NG8.MusicEnhancer.SkillSelector",

    nodeCreated(node) {
        if (node.comfyClass !== "NG8MusicEnhancer") return;

        const find = name =>
            node.widgets?.find(w => w.name === name);

        const skills = find("skills");
        const provider = find("provider");

        if (!skills) return;

        const selectSkills = async () => {

            if (provider?.value !== "Open WebUI") {
                window.alert("Select Open WebUI as the provider first.");
                return;
            }

            let data;

            try {
                const response = await api.fetchApi(
                    "/ng8/music/skills",
                    { method: "POST" }
                );

                data = await response.json();

                if (!response.ok || !Array.isArray(data.skills)) {
                    throw new Error(
                        data.error || "Invalid skill catalog."
                    );
                }
            } catch (error) {
                window.alert(
                    "Skill discovery failed: " + error.message
                );
                return;
            }

            const selected = new Set(
                String(skills.value || "")
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean)
            );

            const dialog = document.createElement("dialog");

            dialog.style.cssText = `
                background:#222;
                color:#eee;
                border:1px solid #666;
                border-radius:12px;
                padding:22px;
                width:420px;
                max-width:90vw;
                font-family:Arial,sans-serif;
                box-shadow:0 12px 40px #0009;
            `;

            const title = document.createElement("h3");
            title.textContent = "NG8 Music Enhancer";
            title.style.margin = "0 0 8px";

            const subtitle = document.createElement("div");
            subtitle.textContent = "Select Open WebUI skills";
            subtitle.style.cssText =
                "color:#bbb;margin-bottom:16px;font-size:14px;";

            dialog.append(title, subtitle);

            const list = document.createElement("div");

            list.style.cssText = `
                max-height:50vh;
                overflow-y:auto;
                display:flex;
                flex-direction:column;
                gap:5px;
            `;

            const boxes = [];

            const available = new Set(data.skills);

            const ids = [
                ...new Set([...data.skills, ...selected])
            ].sort();

            for (const id of ids) {
                const row = document.createElement("label");

                row.style.cssText = `
                    display:flex;
                    align-items:center;
                    gap:10px;
                    padding:9px;
                    border-radius:6px;
                    background:#303030;
                    cursor:pointer;
                    font-size:14px;
                `;

                const box = document.createElement("input");

                box.type = "checkbox";
                box.value = id;
                box.checked = selected.has(id);
                box.style.accentColor = "#4caf50";

                const label = document.createElement("span");

                label.textContent = available.has(id)
                    ? id
                    : id + " (unavailable)";

                if (!available.has(id)) {
                    label.style.color = "#e1ad68";
                }

                row.append(box, label);
                list.appendChild(row);
                boxes.push(box);
            }

            if (!ids.length) {
                list.textContent = "No active skills found.";
            }

            dialog.appendChild(list);

            const footer = document.createElement("div");

            footer.style.cssText = `
                display:flex;
                justify-content:flex-end;
                gap:8px;
                margin-top:20px;
            `;

            function button(text, callback, primary = false) {
                const b = document.createElement("button");

                b.type = "button";
                b.textContent = text;

                b.style.cssText = `
                    border:1px solid #555;
                    border-radius:6px;
                    padding:8px 14px;
                    color:#fff;
                    cursor:pointer;
                    background:${primary ? "#347849" : "#3a3a3a"};
                `;

                b.addEventListener("click", callback);
                footer.appendChild(b);
            }

            button("Clear", () => {
                for (const box of boxes) {
                    box.checked = false;
                }
            });

            button("Cancel", () => dialog.close());

            button("Apply", () => {
                skills.value = boxes
                    .filter(box => box.checked)
                    .map(box => box.value)
                    .join(", ");

                skills.callback?.(skills.value);
                node.graph?.change?.();
                node.setDirtyCanvas(true, true);

                dialog.close();
            }, true);

            dialog.appendChild(footer);

            dialog.addEventListener("close", () => {
                dialog.remove();
            });

            document.body.appendChild(dialog);
            dialog.showModal();
        };

        const button = node.addWidget(
            "button",
            "Refresh / Select Skills",
            null,
            selectSkills,
            { serialize: false }
        );

        button.serialize = false;

        const size = node.computeSize();

        node.setSize([
            Math.max(node.size[0], 440, size[0]),
            Math.max(node.size[1], size[1])
        ]);

        node.setDirtyCanvas(true, true);
    }
});