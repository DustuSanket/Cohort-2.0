# Add photo, audio, and document input to chat

This is an implementation guide, not a claim that uploads already work. The
current app sends text only. The selected Gemini model can understand media;
the frontend request, backend message shape, and saved history need to carry
the media to it.

## Recommended first version

- Accept a small, explicit allowlist: common images, audio recordings, PDF, and
  plain text.
- Send files from the browser to the authenticated backend as multipart data.
- For these size-limited files, pass base64 content blocks through the existing
  LangChain `ChatGoogle` model. This avoids a separate file-hosting service.
- Do not save file bytes in MongoDB. Save the message text and attachment
  display metadata only. In this version, users must attach the file again to
  ask a later question about it.
- Consider Gemini's Files API later for large files or when a file needs to be
  referenced again within its 48-hour lifetime. It is not required for this
  first, capped-upload version.

Google's free-tier quotas vary by project. Google also says unpaid-tier content
may be used to improve its services and may be reviewed by people. Do not send
sensitive or confidential material through the unpaid tier.

## Current flow: text only

1. `ChatComposer.jsx` `submitHandler` reads `message` and calls
   `onSend(message)`.
2. `Dashboard.jsx` `submitMessage` calls
   `sendMessageHandler({ message, chatId })`.
3. `useChat.js` `sendMessageHandler` calls the API and adds the response to
   Redux.
4. `chat.api.js` `sendMessage` posts JSON: `{ message, chat }`.
5. `chat.routes.js` authenticates `POST /message` and calls `sendMessage`.
6. `chat.controller.js` `sendMessage` saves a string message and calls
   `generateResponse`.
7. `ai.service.js` `generateResponse` uses
   `new HumanMessage(msg.content)`, which only contains text.
8. `message.model.js` stores `content` as a required string and has no
   `attachments` field.

## Step-by-step implementation

### 1. `ChatComposer.jsx`: select files and record audio

Add component state for selected `File` objects and an `<input type="file">`
with `multiple`. The input should use an explicit `accept` list matching the
backend allowlist. Show selected names, image previews, remove buttons, and a
recording/playback control.

**Current `submitHandler` input:**

```js
const message = String(formData.get("message") || "").trim();
if (!message || disabled) return;

const request = onSend(message);
```

**Change it to pass the selected files and allow a file-only prompt:**

```js
const files = selectedFiles;
if ((!message && files.length === 0) || disabled) return;

const request = onSend(message, files);
```

When recording from the mic, use `getUserMedia` and `MediaRecorder`, then add
the resulting `Blob` as a `File` to the same selected-files state. This is
record-and-send audio, not live voice chat.

```js
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const recorder = new MediaRecorder(stream);
const chunks = [];

recorder.ondataavailable = ({ data }) => {
  if (data.size) chunks.push(data);
};
recorder.onstop = () => {
  const audio = new File(chunks, "recording.webm", {
    type: recorder.mimeType,
  });
  setSelectedFiles((current) => [...current, audio]);
  stream.getTracks().forEach((track) => track.stop());
};
recorder.start();
```

Use the browser's actual `recorder.mimeType` and extension when creating the
recording file; the example extension above is illustrative. Microphone access
requires permission and HTTPS (localhost is allowed during development).
Release object URLs used for previews when they are removed or the component
unmounts.

### 2. `Dashboard.jsx` and `useChat.js`: carry files through the send flow

Change `Dashboard.jsx` `submitMessage` to accept `files` and pass them through
to `sendMessageHandler`. Keep raw `File` objects in component state only, not
in Redux. Keep them available for retry while the page is open.

In `useChat.js` `sendMessageHandler`, add files to the API call. When adding the
message to Redux, store only serializable attachment display metadata, not
file bytes or browser `File` objects.

For example, the send path changes to:

```js
async function submitMessage(
  message,
  files = [],
  retryChatId = activeChat?.id ?? activeChat?._id,
) {
  const result = await sendMessageHandler({
    message,
    files,
    chatId: retryChatId,
  });
  // Keep the existing success/error and pending-message handling.
}
```

Update the retry and suggested-prompt call sites for the new second parameter:
retries pass their original files, while a suggested prompt passes `[]`.

### 3. `chat.api.js`: change JSON to `FormData`

**Current request:**

```js
api.post("/message", { message, chat: chatId });
```

**Target request:**

```js
export async function sendMessage({ message, chatId, files = [] }) {
  const body = new FormData();
  body.append("message", message);
  if (chatId) body.append("chat", chatId);
  files.forEach((file) => body.append("files", file));

  const response = await api.post("/message", body);
  return response.data;
}
```

Do not manually set the multipart `Content-Type` header; Axios must add its
boundary. Keep the existing `withCredentials` behavior.

### 4. Add upload middleware to `chat.routes.js`

`express.json()` in `Backend/src/app.js` parses JSON, not files. Add Multer as
route middleware after authentication. Create
`Backend/src/middlewares/chat-upload.middleware.js` to configure the memory
storage, MIME allowlist, number-of-files limit, and per-file byte limit.

For example, start with small caps and an explicit allowlist; tune the values
after testing expected files and server memory use:

```js
import multer from "multer";

export const MAX_FILES = 4;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/wav",
  "application/pdf",
  "text/plain",
]);

export const uploadChatFiles = multer({
  storage: multer.memoryStorage(),
  limits: { files: MAX_FILES, fileSize: MAX_FILE_BYTES },
  fileFilter(_req, file, callback) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(new Error("Unsupported file type."));
      return;
    }
    callback(null, true);
  },
});
```

Add the MIME type reported by the selected browser's `MediaRecorder` only
after verifying that Gemini accepts it. The middleware MIME check is just an
early filter; also verify the file signature in server-side request handling.
Add a final upload-error handler in `Backend/src/app.js` (after the routes) or
a route-specific equivalent. Map Multer's file-size limit error to `413
Payload Too Large`, unsupported MIME/signature errors to `400 Bad Request`,
and do not turn expected invalid uploads into generic `500` responses.

For example, the route changes from:

```js
import {
  MAX_FILES,
  uploadChatFiles,
} from "../middlewares/chat-upload.middleware.js";

chatRouter.post("/message", identifyUser, sendMessage);
```

to:

```js
chatRouter.post(
  "/message",
  identifyUser,
  uploadChatFiles.array("files", MAX_FILES),
  sendMessage,
);
```

Multer's `file.mimetype` comes from the request and is not sufficient proof of
file type. Check file signatures as well. Return clear `400` errors for
unsupported or oversized uploads and avoid logging file contents.

### 5. `chat.controller.js` `sendMessage`: validate and pass files

Read `req.files` alongside `req.body.message` and `req.body.chat`. Reject the
request only when it has neither text nor files. Before using a supplied chat
ID, confirm that chat belongs to `req.user`.

Start `sendMessage` with validation like this:

```js
const message = String(req.body.message || "").trim();
const files = req.files || [];

if (!message && files.length === 0) {
  return res.status(400).json({
    message: "Enter a message or attach a file.",
  });
}
```

The controller's call changes from:

```js
const result = await generateResponse(allMessages);
```

to:

```js
const result = await generateResponse(allMessages, req.files || []);
```

Handle file-only messages when creating the title: `message.trim()` and
`generateChatTitle(message)` currently assume there is text. Use a fallback
title when it is empty:

```js
const initialTitle = message.slice(0, 48) || "Attachment question";
```

Only call `generateChatTitle(message)` when `message` contains text.

### 6. `ai.service.js` `generateResponse`: turn buffers into content blocks

The existing code maps `msg.content` directly into `HumanMessage`, so Gemini
never receives file data. Keep text-only history unchanged, and add media blocks
to the latest user message.

**Current mapping:**

```js
if (msg.role === "user") return new HumanMessage(msg.content);
```

**Example content-block conversion for the files on the current request:**

```js
function toMediaBlock(file) {
  const type = file.mimetype.startsWith("image/")
    ? "image"
    : file.mimetype.startsWith("audio/")
      ? "audio"
      : "file";

  return {
    type,
    source_type: "base64",
    mime_type: file.mimetype,
    data: file.buffer.toString("base64"),
  };
}

const latestUserMessage = allMessages.at(-1);
const latestUserInput = new HumanMessage({
  content: [
    ...(latestUserMessage.content
      ? [{ type: "text", text: latestUserMessage.content }]
      : []),
    ...files.map(toMediaBlock),
  ],
});

const messages = [
  new SystemMessage(systemPrompt),
  ...allMessages.map((msg, index) => {
    if (msg.role === "user") {
      return index === allMessages.length - 1
        ? latestUserInput
        : new HumanMessage(msg.content);
    }
    if (msg.role === "ai") return new AIMessage(msg.content);
    return null;
  }).filter(Boolean),
];

const response = needsCurrentInfo
  ? await internetAgent.invoke({ messages })
  : await geminiModel.invoke(messages);
```

The controller already sorts the recent messages oldest-to-newest and puts the
new user message last. Use `latestUserInput` only for that final user turn;
earlier turns remain text-only in this MVP. Do not put base64 data into the
stored message text or chat title.

The block types above follow LangChain's multimodal message format. Confirm the
chosen MIME types with the Gemini model and test one image, one audio recording,
and one PDF through the installed `@langchain/google` version.

### 7. `message.model.js`: store metadata, not bytes

Add an `attachments` array for display metadata. Permit empty `content` only
when at least one attachment exists; validate that rule in the controller.

```js
content: {
  type: String,
  default: "",
  trim: true,
},
attachments: [{
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
}],
```

Do not store buffers/base64 in MongoDB. This MVP stores no reusable file
reference, so old messages cannot send the attachment to Gemini again; the user
must reattach it for a follow-up.

### 8. `useChat.js` and `ChatConversation.jsx`: restore and display metadata

Update `openMessagesHandler` to include `msg.attachments` when mapping stored
messages into Redux. Update the message reducers in `chat.slice.js` to keep that
serializable metadata.

In `ChatConversation.jsx`, render each user message's attachment names and
types. While the current page still has the selected `File`, it can show an
image preview or audio playback using an object URL. After reload, this MVP can
show the saved filename/type only, because it does not persist the file itself.

### 9. Verify end-to-end

- Existing text send, retry, and chat history still work.
- Image + prompt, image-only, audio + prompt, and PDF + prompt reach Gemini and
  return text.
- A recorded clip uses a MIME type accepted by Gemini.
- Empty, unsupported, oversized, and too-many-file requests show useful errors.
- A user cannot add files to another user's chat.
- File-only chat titles use the fallback and do not call the text-only title
  prompt with an empty message.

## Gemini Files API: when to add it

The first version above sends size-limited files inline, so it does not need
the Gemini Files API or another SDK. Add the Files API only if uploads exceed
the inline request limits or if the same upload needs to be referenced again
within 48 hours. Gemini Files API uploads expire after 48 hours; they are not
permanent chat storage. If permanent attachment history becomes a requirement,
add private object storage and save its object key in the message metadata.

## Files involved

- `Frontend/src/features/chat/components/ChatComposer.jsx` — choose files,
  preview them, record audio, and call `onSend(message, files)`.
- `Frontend/src/features/chat/pages/Dashboard.jsx` — `submitMessage` carries
  files and keeps them for retry.
- `Frontend/src/features/chat/hooks/useChat.js` — `sendMessageHandler` sends
  files; `openMessagesHandler` restores metadata.
- `Frontend/src/features/chat/services/chat.api.js` — `sendMessage` builds
  `FormData`.
- `Frontend/src/features/chat/chat.slice.js` — serializable attachment
  metadata only.
- `Frontend/src/features/chat/components/ChatConversation.jsx` — render
  attachment names/previews.
- `Backend/src/middlewares/chat-upload.middleware.js` — new Multer limits and
  MIME allowlist.
- `Backend/src/routes/chat.routes.js` — add upload middleware to `POST /message`.
- `Backend/src/app.js` — map upload errors to useful client responses.
- `Backend/src/controllers/chat.controller.js` — validate ownership and files,
  save metadata, call AI, and handle file-only titles.
- `Backend/src/services/ai.service.js` — convert uploaded buffers to
  multimodal LangChain content blocks.
- `Backend/src/models/message.model.js` — add attachment metadata.
- `Backend/package.json` — add Multer; no Gemini upload SDK is needed for the
  inline first version.

## References

- [LangChain multimodal messages](https://docs.langchain.com/oss/javascript/langchain/messages#multimodal)
- [Gemini model input modalities](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)
- [Gemini Files API](https://aistudio.google.com/docs/files)
- [Gemini free-tier terms](https://aistudio.google.com/docs/terms#data-use-unpaid)
