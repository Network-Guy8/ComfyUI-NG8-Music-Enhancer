
import { app } from "../../scripts/app.js";

// NG8 Music Enhancer V6.5 mood controls

function installMoodControls(node) {
    if (node.ng8MoodInstalled) return;

    const find = name =>
        node.widgets?.find(w => w.name === name);

    const mood = find("mood");
    const influence = find("mood_influence");
    const custom = find("custom_mood");

    if (!mood || !influence || !custom) return;

    node.ng8MoodInstalled = true;

    const originalHidden = new Map([
        [influence, Boolean(influence.hidden)],
        [custom, Boolean(custom.hidden)]
    ]);

    function update(resize = true) {
        const enabled = mood.value !== "Disabled";

        influence.hidden =
            !enabled || originalHidden.get(influence);

        custom.hidden =
            mood.value !== "Custom" ||
            originalHidden.get(custom);

        if (resize) {
            const size = node.computeSize();

            node.setSize([
                Math.max(node.size[0], size[0]),
                size[1]
            ]);
        }

        node.setDirtyCanvas(true, true);
    }

    const previousCallback = mood.callback;

    mood.callback = function(...args) {
        const result = previousCallback?.apply(this, args);

        update();

        node.graph?.change?.();

        return result;
    };

    const previousConfigure = node.onConfigure;

    node.onConfigure = function(...args) {
        const result = previousConfigure?.apply(this, args);

        queueMicrotask(() => update());

        return result;
    };

    queueMicrotask(() => update());
}

app.registerExtension({
    name: "NG8.MusicEnhancer.Mood",

    nodeCreated(node) {
        if (node.comfyClass === "NG8MusicEnhancer") {
            installMoodControls(node);
        }
    }
});
