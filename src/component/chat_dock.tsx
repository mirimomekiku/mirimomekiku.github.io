import { useEffect, useRef, useState, type FormEvent } from "react";
import { answer, type Action } from "../lib/assistant";

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
  actions?: Action[];
}

const questions = ["who are you?", "what's your stack?", "what AI tools?", "what time is it there?"];

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Types a bot reply out character by character. */
function Typewriter({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(reduced() ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) {
      onDone();
      return;
    }
    const t = setTimeout(() => setN((v) => Math.min(text.length, v + 2)), 16);
    return () => clearTimeout(t);
  }, [n, text, onDone]);
  return <>{text.slice(0, n)}</>;
}

export function ChatDock({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [typingId, setTypingId] = useState<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  function send(question: string) {
    const q = question.trim();
    if (!q || thinking || typingId !== null) return;
    const userMsg: Message = { id: nextId.current++, role: "user", text: q };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);
    timer.current = setTimeout(() => {
      const reply = answer(q);
      const id = nextId.current++;
      setThinking(false);
      setTypingId(id);
      setMessages((m) => [...m, { id, role: "bot", ...reply }]);
    }, reduced() ? 0 : 650);
  }

  /* tiles elsewhere on the page can hand the bot a question */
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  useEffect(() => {
    const ask = (e: Event) => {
      setOpen(true);
      sendRef.current((e as CustomEvent<string>).detail);
    };
    window.addEventListener("portfolio:ask", ask);
    return () => window.removeEventListener("portfolio:ask", ask);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <>
      {open && (
        <section id="chatwin" className="chatwin" aria-label="Ask mirimomekiku">
          <header className="term-bar">
            <span className="term-dots" aria-hidden="true"><i /><i /><i /></span>
            <strong>tinybot@mirimomekiku:~</strong>
            <button
              onClick={() => {
                clearTimeout(timer.current);
                setMessages([]);
                setThinking(false);
                setTypingId(null);
              }}
              aria-label="Clear conversation"
              title="clear"
            >
              clear
            </button>
          </header>

          <div className="chat-log" ref={log} role="log" aria-live="polite" data-lenis-prevent>
            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role}`}>
                {m.role === "bot" && <span className="ps" aria-hidden="true">tinybot&gt;</span>}
                <div className="msg-main">
                  <p>
                    {m.role === "bot" && m.id === typingId ? (
                      <Typewriter text={m.text} onDone={() => setTypingId(null)} />
                    ) : (
                      m.text
                    )}
                  </p>
                  {m.actions && m.id !== typingId && (
                    <div className="msg-actions">
                      {m.actions.map((a) => (
                        <a
                          key={a.label}
                          href={a.href}
                          {...(a.href.startsWith("http")
                            ? { target: "_blank", rel: "noreferrer" }
                            : {})}
                        >
                          [{a.label}]
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="msg bot" aria-label="Typing">
                <span className="ps" aria-hidden="true">tinybot&gt;</span>
                <div className="msg-main">
                  <p className="dots-typing"><i /><i /><i /></p>
                </div>
              </div>
            )}
          </div>

          <div className="chat-suggest">
            <span aria-hidden="true">try:</span>
            {questions.map((q) => (
              <button key={q} onClick={() => send(q)}>
                [{q}]
              </button>
            ))}
          </div>

          <form className="chat-input" onSubmit={submit}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ask anything"
              aria-label="Ask a question"
              maxLength={200}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="send"
              autoFocus
            />
            <button type="submit" aria-label="Send" disabled={!input.trim() || thinking || typingId !== null}>
              ↵
            </button>
          </form>
        </section>
      )}
    </>
  );
}
