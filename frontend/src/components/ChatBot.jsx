// src/ChatBot.jsx
import { useState, useRef } from "react";
import { sendMessageToApi } from "./services/api";

function ChatBot() {
  const [messages, setMessages] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');
  const abortControllerRef = useRef(null);

  const handleSend = async (text, useStream = true) => {
    if (!text.trim()) return;

    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setActivity([]);
    setInput('');

    // Create a new abort controller
    abortControllerRef.current = new AbortController();

    try {
      await sendMessageToApi(text, {
        useStream,
        signal: abortControllerRef.current.signal,
        onActivity: (step) => setActivity((prev) => [...prev, step]),
        onDone: (finalMessage) => {
          if (useStream) {
            setMessages((prev) => [
              ...prev,
              { role: "assistant", content: finalMessage },
            ]);
          }
        },
      }).then((res) => {
        if (!useStream && res?.message) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: res.message, metadata: res.metadata },
          ]);
        }
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err.userMessage ?? "❌ Failed to fetch response.",
        },
      ]);
    }

    setLoading(false);
  };

  const handleAbort = () => {
    abortControllerRef.current?.abort();
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          className="flex-1 px-4 py-2 border rounded-md"
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input, true)}
        />
        <button
          onClick={() => handleSend(input, false)}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Send (Normal)"}
        </button>
        <button
          onClick={() => handleSend(input, true)}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Send (Streaming)"}
        </button>
        <button
          onClick={handleAbort}
          disabled={!loading}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
        >
          Abort
        </button>
      </div>

      <div className="bg-gray-50 p-4 rounded-md shadow-sm max-h-64 overflow-y-auto">
        <h3 className="font-bold mb-2">Conversation</h3>
        <div className="space-y-2">
          {messages.map((m, i) => (
            <div key={i} className="p-2 rounded-md">
              <strong>{m.role}:</strong> {m.content}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-md shadow-sm max-h-48 overflow-y-auto text-sm text-gray-600">
        <h3 className="font-bold mb-2">Agent Activity</h3>
        <div className="space-y-1">
          {activity.map((a, i) => (
            <div key={i}>{a}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ChatBot;
