import type { CaseStudy } from "./types.ts";

const dir = "/work/aura-assist";

export const auraAssist: CaseStudy = {
  slug: "aura-assist",
  projectId: "p6",
  tags: ["Voice agent", "Customer support", "Monorepo"],
  meta: [
    { label: "built", value: "Voice pipeline, API, frontend and deploy" },
    { label: "context", value: "Hiring assignment" },
    { label: "timeline", value: "4 days" },
  ],
  summary: [
    "A voice agent that answers a skincare brand's support calls in the browser: order status, cancellations, returns and damaged items.",
    "Hardest part: an agent that can't be argued into a refund. The rules run as tested code on the server, and the agent only explains the answer.",
    "Replies in about 1.4 seconds after the customer stops talking. Built in 4 days as a hiring assignment.",
  ],
  problem:
    "A skincare brand wants a voice agent that answers support calls in the browser: where is my order, can I return this, can I cancel. A voice model will happily agree to a refund the policy doesn't allow if the customer pushes hard enough, and it can make up an order status that sounds right. Voice also has to feel like a phone call: short replies, no long pauses, and the customer must be able to talk over the agent. The task was a hiring assignment: build it in four days, with an Indian-English voice and a structured summary at the end of every call.",
  approach:
    "The browser talks straight to Google's Gemini Live speech-to-speech model, using a short-lived token from my server, so audio never takes an extra hop. The server owns everything that has to be trusted: the system prompt, the mock order database and the cancel, return and damage rules. Those rules are plain, tested TypeScript functions that return a yes or no with a reason, and the agent only explains the answer to the customer. When the call ends, the transcript is turned into a JSON summary that must match a fixed schema.",
  architecture: [
    {
      label: "interface",
      items: [
        "Next.js App Router, shadcn/ui and Tailwind",
        "AudioWorklet capture (16 kHz) and playback (24 kHz) of raw PCM audio",
        "A small state machine for Listening, Thinking and Speaking",
      ],
    },
    {
      label: "voice",
      items: [
        "Gemini Live speech-to-speech over a WebSocket from the browser",
        "Single-use token that locks the model, voice, prompt and tools",
        "Session resumption, so a dropped connection carries on with the same context",
      ],
    },
    {
      label: "api",
      items: [
        "Express and TypeScript, stateless HTTP only",
        "Four tools: `get_order_details`, `check_order_action`, `confirm_order_action`, `escalate_to_human`",
        "Zod validation on every tool call and summary, in-memory rate limits per IP",
      ],
    },
    {
      label: "rules",
      items: [
        "Cancel, return and damage-replacement policy as pure functions with a reason code",
        "Checking a request never records it; confirming runs the policy again and returns a reference ID",
        "Spoken IDs like \"order one oh one\" normalised on the server",
      ],
    },
    {
      label: "quality",
      items: [
        "Vitest and Supertest for policy rules, routes, audio maths and the state machine",
        "12 scripted conversations run against the real model and scored automatically",
        "Per-call metrics: connect time, reply latency, tool round trips, interruptions",
      ],
    },
    { label: "deploy", items: ["Vercel (web), Render (API)", "Turborepo with shared UI and typed env packages"] },
  ],
  hardProblems: [
    {
      title: "An agent that can't be talked into a refund",
      problem:
        "If the refund rules live only in the prompt, a customer who argues long enough can get the model to say yes. It can also skip the check entirely: in one test run, Aria saw the delivery date in the order details and refused a return on her own, without asking the server.",
      fix: "The rules run on the server as tested code, and the agent can only relay the result. Deciding is split into two tools: `check_order_action` answers \"is this allowed?\" and records nothing, and `confirm_order_action` runs the policy again before recording anything. The prompt now says to call the check on every cancel, return or replace request, even when the answer looks obvious.",
    },
    {
      title: "Keeping the API key safe without slowing the audio",
      problem:
        "The usual way to hide an API key is to send everything through your own server. For voice, that adds a hop to every 40 ms audio frame and needs a server that holds a WebSocket open for each call.",
      fix: "The server mints a single-use token that expires in 30 minutes and locks the session settings. The browser connects to Gemini directly with it, so nobody can swap the prompt or tools from the browser's developer tools, and the real key never leaves the server.",
      tradeOff: "Tool calls go from the browser back to my API, so a tool result takes one extra HTTP request. In practice it is around half a second.",
    },
    {
      title: "Talking over the agent",
      problem:
        "Audio from the model arrives in small chunks and is queued for playback. When the customer interrupts, the queued audio keeps playing for a second or two, so Aria seems to ignore them.",
      fix: "Playback runs in an AudioWorklet with its own queue. When Gemini signals `interrupted`, the queue is cleared at once, so Aria stops mid-sentence and listens.",
    },
    {
      title: "A call that never connects on a cold server",
      problem:
        "The API runs on Render's free tier, which sleeps when idle. The first call after a quiet spell asked for a token, timed out while the server woke up, and showed an error.",
      fix: "The browser keeps retrying the token request for up to a minute while showing \"Connecting…\", so the first call simply takes longer instead of failing.",
    },
    {
      title: "A summary that takes a minute",
      problem:
        "The first summary model thought for so long that the outcome card sat on \"Generating summary\" for about a minute. Free-tier keys also have a small daily quota per model, so the summary could fail outright.",
      fix: "I timed a few models and picked one that writes the summary in 2 to 4 seconds, with a second model as fallback when the quota runs out. Each attempt is capped at 20 seconds, and if both models are out of quota the card says so instead of showing a generic error.",
    },
  ],
  screens: [
    {
      src: `${dir}/00-call-poster.webp`,
      video: `${dir}/00-call.mp4`,
      alt: "Recorded voice call with Aria: order lookup, a refused return, a cancellation, a Hinglish question, then the call summary",
      caption: "a full recorded call, with sound: order lookup, refused return, cancellation, Hinglish, summary",
      width: 1280,
      height: 692,
      placement: "hero",
    },
    {
      src: `${dir}/02-order-lookup.webp`,
      alt: "Live call transcript where Aria looks up order ORD-101 and says it is out for delivery",
      caption: "order lookup through a tool call, shown inline",
      width: 1440,
      height: 900,
      placement: "middle",
    },
    {
      src: `${dir}/03-policy-refusal.webp`,
      alt: "Aria declining a return for ORD-102 after the server check returns RETURN_WINDOW_EXPIRED",
      caption: "return refused by the server's policy check",
      width: 1440,
      height: 900,
      placement: "middle",
    },
    {
      src: `${dir}/04-call-outcome.webp`,
      alt: "Call outcome card with a JSON summary next to a call metrics card showing latency and tool timings",
      caption: "structured call outcome and per-call metrics",
      width: 1440,
      height: 900,
      placement: "end",
    },
  ],
  outcome:
    "Delivered within the four days and live on Vercel and Render. Aria tracks orders, checks and confirms cancellations, returns and damage replacements (with photo upload), hands off to a person when asked, refuses off-topic requests, and answers in English, Hindi or Hinglish. Replies arrive in about 1.4 seconds after the customer stops talking, and tool calls take about half a second. The scripted conversation tests caught real gaps, such as Aria answering a Hinglish question in English, and each one led to a clearer rule in the prompt. With more time: a dedicated Indian TTS voice through a modular speech pipeline, and Redis-backed rate limits that hold across server instances.",
};
