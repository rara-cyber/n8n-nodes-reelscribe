# n8n-nodes-reelscribe

[![npm version](https://img.shields.io/npm/v/n8n-nodes-reelscribe.svg)](https://www.npmjs.com/package/n8n-nodes-reelscribe)
[![npm downloads](https://img.shields.io/npm/dm/n8n-nodes-reelscribe.svg)](https://www.npmjs.com/package/n8n-nodes-reelscribe)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Turn an Instagram Reel, TikTok or YouTube link into a transcript in [n8n](https://n8n.io/). The [ReelScribe](https://reelscribe.app) node can wait for the result or send it to a webhook.

Maintained by [SIÁN Agency](https://sian-agency.online/).

[Create an API key](https://reelscribe.app/api) · [Try the Google Sheets workflow](#quick-start-example)

## What Can You Do With This Node?

- **Auto-transcribe videos** from Instagram, TikTok, and YouTube with a single URL
- **Built-in polling** — the node waits for your transcription to finish (no complicated Wait loops needed)
- **Fire-and-forget mode** — submit videos and get notified via webhook when they're done
- **Batch process** a list of video URLs from Google Sheets or a database
- **Monitor credit usage** directly inside your n8n workflows

## Use Cases

Here are some real workflows you can build:

| Workflow | Description |
|----------|-------------|
| **Content repurposing** | Transcribe your videos, then send the text to ChatGPT to create blog posts, tweets, or newsletters |
| **Auto-captions pipeline** | Transcribe every new video you post and save captions to Google Docs or Notion |
| **Competitor analysis** | Batch transcribe competitor TikToks/Reels, then analyze messaging patterns with AI |
| **Accessibility** | Generate a draft transcript for review before publishing |
| **Knowledge base** | Transcribe YouTube tutorials and index them in your team wiki |
| **Social listening** | Transcribe trending videos in your niche and extract key topics |

## Operations

| Operation | Description |
|-----------|-------------|
| **Transcribe** | Submit a video URL for transcription (Instagram, TikTok, YouTube) with optional auto-polling |
| **Get Transcription** | Retrieve a transcription by ID or request ID |
| **List Transcriptions** | List all transcriptions with optional status/URL filters |
| **Get Credits** | Check your credit balance and subscription tier |

## Installation

### From the n8n UI (Recommended)

1. Go to **Settings > Community Nodes** in your n8n instance
2. Click **Install a community node**
3. Enter `n8n-nodes-reelscribe`
4. Click **Install**

### Via npm

```bash
npm install n8n-nodes-reelscribe
```

## Setup

1. Create a key on the [ReelScribe API page](https://reelscribe.app/api).
2. In n8n, select **Credentials → New Credential** and search for **reelscribe.app API**.
3. Paste the key into the **API Key** field and save the credential. Select it on the ReelScribe node.

When you save or test a credential, n8n sends one `GET /v1/auth` request. It works with zero credits and never starts a transcription or spends credits. ReelScribe may update the key’s last-used time. Use **Get Credits** to check your balance.

If you use a custom base URL, it must serve `GET /v1/auth` directly over HTTPS. Localhost also supports HTTP.

## Quick Start Example

**Transcribe a video and save to Google Sheets:**

```
Trigger → ReelScribe (Transcribe) → Google Sheets (Append Row)
```

1. Add a **ReelScribe** node to your workflow
2. Select **Transcribe** as the operation
3. Paste a video URL (Instagram, TikTok, or YouTube)
4. Turn on **Wait for Completion** — the node will automatically poll until the transcription is ready
5. Connect a Google Sheets node to save the result

**Batch transcribe from a spreadsheet:**

```
Google Sheets (Read Rows) → ReelScribe (Transcribe) → Google Sheets (Update Row)
```

Read a list of video URLs, transcribe each one, and write the transcription text back to the sheet.

## API Reference

This node wraps the [ReelScribe API v1](https://reelscribe.app/api):

- `GET /v1/auth` — Verify an API key without spending credits
- `POST /v1/transcribe` — Submit transcription
- `GET /v1/transcriptions` — List/search transcriptions
- `GET /v1/credits` — Credit balance

## Links

- [ReelScribe Website](https://reelscribe.app)
- [API Documentation](https://reelscribe.app/api)
- [Report a Bug](https://github.com/rara-cyber/n8n-nodes-reelscribe/issues)
- [npm Package](https://www.npmjs.com/package/n8n-nodes-reelscribe)

## Contributing

Found a bug or have a feature request? [Open an issue](https://github.com/rara-cyber/n8n-nodes-reelscribe/issues) on GitHub.

## License

[MIT](LICENSE)
