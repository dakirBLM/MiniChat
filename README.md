# MiniChat


## Overview

MiniChat is a browser chat app with:

1. user onboarding form (name + Gmail)
2. styled chat messages for user, bot, and errors
3. a show/hide history panel
4. a shared avatar image for users
5. an Express API that forwards chat prompts to Groq

## How it works

1. The browser loads index.html and runs the compiled frontend script from dist/server.js.
2. The user creates a profile in the onboarding form.
3. The app switches to chat view and keeps conversation history in memory on the client.
4. Each sent message is posted to /api/chat.
5. The Express server calls Groq and returns a reply.
6. The UI appends the assistant response and updates history.

## Project structure

- index.html: chat UI layout and CSS
- src/server.ts: frontend TypeScript logic (form, chat, history, avatar rendering)
- src/index.ts: Express server and Groq API route
- dist/server.js: compiled frontend script used by the page
- assets/user-avatar.webp: avatar image used in chat UI
- package.json: dependencies and scripts

## Prerequisites

- Node.js 18+ (or newer)
- npm
- Groq API key

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a .env file in the project root:

```env
GROQ_API_KEY=your_api_key_here
```

3. Compile TypeScript files:

```bash
npx tsc
```

## Run the app

1. Start the Express server:

```bash
npm run dev
```

2. Open:

```text
http://localhost:3000
```

## Notes

- If you change src/server.ts, run npx tsc again so dist/server.js is updated.
- History is in-memory and resets when the page reloads.
- The backend call uses model llama-3.3-70b-versatile.# MiniChat
