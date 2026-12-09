import { useStore } from "./context/StoreContext";
import { useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";

const AskAI = () => {
  const { isAuthenticated, products } = useStore();

  if (isAuthenticated === false) return null;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [lastSend, setLastSend] = useState(0);

  const sendMessage = useCallback(async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSend < 3000) {
      setError("Please wait 3 seconds between requests.");
      return;
    }
    const trimmed = input.trim();
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setResults([]);
    setLastSend(now);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: trimmed,
            categories: [
              ...new Set(products.map((p) => p.category)),
            ],
          }),
        }
      );

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (!res.ok) {
        throw new Error("AI processing failed");
      }

      const filtered = products.filter((p) => {
        const categoryMatch = !data.category || p.category === data.category;
        const priceMatch =
          (!data.minPrice || p.price >= data.minPrice) &&
          (!data.maxPrice || p.price <= data.maxPrice);
        const keywordMatch =
          !data.keyword ||
          p.title.toLowerCase().includes(data.keyword.toLowerCase());
        return categoryMatch && priceMatch && keywordMatch;
      });

      setResults(filtered.slice(0, 5));
    } catch (err) {
      setError(
        err.message || "AI failed. Please try again. The page will not crash."
      );
      setResults([]);
    } finally {
      setInput("");
      setLoading(false);
    }
  }, [input, products]);

  const handleInputChange = useCallback(
    (e) => {
      setInput(e.target.value);
    },
    []
  );

  const toggleOpen = () => setOpen(!open);
  const closeChat = () => setOpen(false);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter") {
        sendMessage(e);
      }
    },
    [sendMessage]
  );

  if (isAuthenticated === false) return null;

  const noMatchMsg = (
    <p
      className="
        text-sm text-gray-500 text-center py-2
        w-full
      "
    >
      No products match your request.
    </p>
  );

  return (
    <>
      <button
        onClick={toggleOpen}
        className="fixed bottom-6 right-6 bg-teal-600 text-white px-5 py-3 rounded-2xl shadow-2xl text-lg font-medium hover:bg-teal-500 transition"
        aria-label="Ask AI"
      >
        Ask AI
      </button>

      {open && (
        <div
          className="
            fixed inset-0 z-50 flex items-center justify-center p-2
            bg-black/60 backdrop-blur-sm
          "
        >
          <div
            className="
              w-[calc(100vw-2rem)] max-w-sm bg-white rounded-2xl shadow-2xl
              mx-2 sm:mx-6 bottom-24 sm:bottom-6
            "
          >
            <div className="flex items-center justify-between p-3 border-b rounded-sxl border-slate-200">
              <h3 className="font-medium text-lg">Ask AI</h3>
              <button
                onClick={closeChat}
                className="text-sm text-gray-400 hover:text-gray-500 transition"
                aria-label="Close chat"
              >
                ×
              </button>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-2">
              <p className="text-xs text-gray-500">
                Try: "show me laptops between 800 and 1500 dollars"
              </p>

              <form
                onSubmit={e => sendMessage(e)}
                onKeyDown={onKeyDown}
                className="flex gap-2"
              >
                <input
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Describe what you want..."
                  disabled={loading}
                  className="
                    flex-1 rounded border border-slate-300 py-2 px-3 text-sm
                    focus:outline-none focus:ring-2 focus:ring-teal-500
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                  maxLength={200}
                  aria-label="Your request"
                />
                <button
                  type="submit"
                  disabled={loading || input.length === 0}
                  className="
                    bg-teal-600 text-white px-4 py-2 rounded text-sm font-medium
                    hover:bg-teal-500 transition disabled:opacity-50 disabled:cursor-not-allowed
                  "
                >
                  Send
                </button>
              </form>

              {error && (
                <p
                  className="
                    text-sm text-red-600 text-center p-2 rounded bg-red-50 border border-red-200
                    mt-2
                  "
                >
                  {error}
                </p>
              )}

              {loading && !error && (
                <p className="text-xs text-gray-500 text-center py-2">
                  Processing your request...
                </p>
              )}

              {results.length > 0 && (
                <div className="p-3 border-t border-slate-200 bg-slate-50">
                  <p className="text-sm font-medium">Top matches:</p>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {results.map((p) => (
                      <div
                        key={p.id}
                        className="
                          border rounded-lg p-2 hover:bg-slate-50 transition
                          cursor-pointer
                        "
                      >
                        <a
                          href={`/product/${p.id}`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          <img
                            src={p.thumbnail}
                            alt={p.title}
                            className="w-12 h-12 object-cover rounded mb-1"
                          />
                          {p.title}
                        </a>
                        <span className="text-right text-xs">
                          ${p.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {open && results.length === 0 && !loading && !error && noMatchMsg}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AskAI;