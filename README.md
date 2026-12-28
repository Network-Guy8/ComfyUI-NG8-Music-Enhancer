# NG8 Music Enhancer for ComfyUI

**Version 1.3.0**

AI-powered music composition and prompt enhancement using local Ollama models with native ACE-Step 1.5 and XL workflows.

Created by Network-Guy8.

## Features

- Local AI-powered music composition
- Natural-language song descriptions
- Automatic lyrics and musical style generation
- BPM, duration, time signature, language and key selection
- Individual parameter locks
- Instrumental composition support
- Generated settings preview
- Automatic Ollama model discovery
- Configurable local or remote Ollama server
- No additional pip dependencies

## Tested Environment

Version 1.2.0 has been tested with the following configuration:

| Component | Version |
|---|---|
| ComfyUI | v0.49.0-13-gd01a94788 |
| ComfyUI Frontend | 1.61.21 |
| Operating System | Windows 11 Pro |
| Installation | Windows Portable NVIDIA |
| Ollama | 0.40.22 |

Other ComfyUI versions, frontend releases and operating systems
may work but have not been independently tested.

Back up existing workflows before upgrading.

## What's New in 1.3.0

Powered by the NG8 V6.5 conditioning engine.

- Multi-stage AI composition research and planning.
- Internal Deep and Web Deep research modes.
- Automatic research topic selection.
- Open WebUI research skill integration.
- Research caching and fallback handling.
- Structured musical arrangement planning.
- Emotional intent and customizable mood guidance.
- Dynamic mood controls with contextual widget visibility.
- Structured mastering and EQ research output.
- Improved preservation of detailed musical requirements.
- Instrumental lyric filtering for generated, unlocked lyrics.
- Existing seven ACE-Step outputs retained in their original order.
- New optional eighth output: mastering_research.

Web research requires a suitably configured Open WebUI server.
External skills and knowledge bases are optional and configured separately.

The mastering_research output provides structured guidance for
downstream processing. It does not directly modify audio.

## What's New in 1.2.0

- Direct Ollama and Open WebUI provider selection.
- Dynamic local and remote model discovery.
- Manual model name entry.
- Model refresh controls.
- Open WebUI skill discovery and multiple selection.
- Automatic system prompt selection.
- Collapsible AI Settings section.
- Independently collapsible and resizable Prompt, Tags and Lyrics fields.
- Workflow-specific panel layout storage.
- Existing ACE-Step seven-output interface retained.

Open WebUI is optional. Custom Open WebUI skills are user-provided
and are not required for standalone Ollama operation.

## Installation

From your ComfyUI directory:

    cd custom_nodes
    git clone https://github.com/Network-Guy8/ComfyUI-NG8-Music-Enhancer.git

Restart ComfyUI and search for:

    NG8 ACE-Step Music Enhancer

## Requirements

- ComfyUI with native ACE-Step 1.5 support
- Ollama with a compatible language model
- ACE-Step audio generation models

Ollama runs at http://127.0.0.1:11434 by default.

## Composition Modes

| Mode | Description |
|---|---|
| Simple | Generate a composition from a natural-language song description. |
| Auto | Automatically generate unlocked musical parameters. |
| Enhance | Enhance existing settings while preserving supplied lyrics and locked parameters. |
| Manual | Pass musical parameters through without contacting Ollama. |

## NG8 Music Studio

An example all-in-one music generation workflow is included:

    workflows/NG8_Music_Studio_AIO_v5.json

Import the JSON file into ComfyUI.

Additional models or custom nodes may be required by the workflow.


## Ollama Model Selection

- Enter the local or remote Ollama server URL.
- Click **Refresh models** to discover models on that server.
- Select a model from the ollama_model dropdown.
- Use **Enter model name** to manually specify an exact model tag.
- Changing the server URL refreshes available models.
- Existing workflow selections are preserved.
- Manual model entry remains available when discovery fails.

Model discovery runs through the ComfyUI backend.
Use a trusted Ollama server accessible from the ComfyUI host.


## Open WebUI Support

Select Ollama or Open WebUI using the provider widget.

### Direct Ollama

Enter the Ollama server URL and refresh the available models.

### Open WebUI

Configure these environment variables before starting ComfyUI:

- OPENWEBUI_URL ? HTTPS server base URL, without /api.
- OPENWEBUI_API_KEY ? Personal Open WebUI API key.

Existing NG8 Open WebUI launcher credentials can be reused.

Select Open WebUI and click Refresh models.
Enter optional comma-separated skill IDs in the skills widget.

API keys are never stored in workflows.

The Open WebUI provider uses structured JSON output for
ACE-Step music parameters. Use a model supporting structured output.

Keep context and model residency settings configured appropriately
on the upstream server.

Only use trusted workflows and users on a ComfyUI installation
configured with a shared API credential.

Existing workflows default to direct Ollama.
The original seven ACE-Step outputs remain unchanged. An eighth mastering_research output is available.

## Manual Wiring

Connect the seven matching outputs to TextEncodeAceStepAudio1.5:

- Tags
- Lyrics
- BPM
- Duration
- Time signature
- Language
- Key scale

Also connect duration to the seconds input on Empty Ace Step 1.5 Latent Audio.

The three dropdown outputs use COMBO rather than STRING.

## Notes

- Supports target durations from 1 to 600 seconds.
- Exact musical timing depends on the audio generation model.
- Instrumental mode is a composition preference, not a guarantee of no vocals.
- Change the seed to request another composition.
- Ollama errors are reported rather than silently ignored.

Developed and tested using a live ComfyUI and Ollama installation.

## Credits

- ComfyUI
- ACE-Step
- Ollama
- Network-Guy8
