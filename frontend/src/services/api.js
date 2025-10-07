// src/services/api.js
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

//
// --- One-shot API call (sync, no streaming) ---
//
async function sendMessageToApiCore(userQuery, { signal } = {}) {
  const res = await fetch(`${API_BASE}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_query: userQuery,
      request_type: 'sync',
    }),
    signal,
  });

  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const data = await res.json().catch(() => ({}));

  return {
    ok: true,
    message: data?.response ?? 'No response.',
    raw: data,
  };
}

//
// --- Streaming API call (POST + fetch streaming) ---
//
async function sendMessageToApiStream(
  userQuery,
  { onActivity, onDone, signal } = {}
) {
  const res = await fetch(`${API_BASE}/run-stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_query: userQuery }),
    signal,
  });

  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  return new Promise(async (resolve, reject) => {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep incomplete line

        for (const line of lines) {
          if (!line.trim()) continue;
          const data = JSON.parse(line);

          if (data.activity) {
            onActivity?.(data.activity);
          }
          if (data.done) {
            onDone?.(data.message);
            return resolve({
              ok: true,
              message: data.message,
              raw: data,
            });
          }
        }
      }
    } catch (err) {
      reject(err);
    }
  });
}

//
// --- Unified public API ---
//
export async function sendMessageToApi(
  userQuery,
  { onActivity, onDone, signal, useStream = true } = {}
) {
  onActivity?.('📝 Request received…');

  if (useStream) {
    return await sendMessageToApiStream(userQuery, {
      onActivity,
      onDone,
      signal,
    });
  }

  return await sendMessageToApiCore(userQuery, { signal });
}
