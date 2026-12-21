import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { fade, springs } from './ui/motion';
import { apiFetch, AuthRequiredError, RateLimitedError } from '../utils/api';

/** What to tell the user when a chat request fails. */
function chatErrorText(error) {
  if (error instanceof AuthRequiredError) return 'Please sign in (Profile → Sign in with Google) to use the assistant.';
  if (error instanceof RateLimitedError) {
    if (error.resetsAt) {
      const time = new Date(error.resetsAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
      return `You've used today's assistant messages. They reset at ${time} IST.`;
    }
    return "You're sending messages quickly. Please wait a minute and try again.";
  }
  return "I couldn't reach the assistant right now. Please try again in a moment.";
}

const SUGGESTIONS = ['How is my safe-to-spend calculated?', 'Explain the 50/30/20 rule', 'What is an emergency fund?'];

const FinPilotAI = ({ profile }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'model', parts: [{ text: `Hi${profile?.name ? ` ${profile.name.split(' ')[0]}` : ''}! I'm FinPilot AI. Ask me anything about budgeting, your plan, or how investing works.` }] },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastInteractionId, setLastInteractionId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => {
      document.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [isOpen]);

  const send = async (text) => {
    const userText = text.trim();
    if (!userText || isLoading) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', parts: [{ text: userText }] }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const data = await apiFetch('/api/chat', {
        method: 'POST',
        json: { message: userText, profile, previousInteractionId: lastInteractionId },
      });
      setMessages([...newMessages, { role: 'model', parts: [{ text: data.text || "I'm sorry, I couldn't generate a response." }] }]);
      if (data.interactionId) setLastInteractionId(data.interactionId);
    } catch (error) {
      console.error('Chat API Error:', error);
      setMessages([...newMessages, { role: 'model', error: true, parts: [{ text: chatErrorText(error) }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    send(input);
  };

  const formatText = (text) =>
    (text || '').split(/(\*\*.*?\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>
    );

  const showSuggestions = messages.length === 1 && !isLoading;

  return (
    <>
      <button className={`fab ${isOpen ? 'is-hidden' : ''}`} onClick={() => setIsOpen(true)} title="FinPilot AI assistant" aria-label="Open FinPilot AI assistant">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M12 7.5l.9 1.8 1.8.9-1.8.9-.9 1.8-.9-1.8-1.8-.9 1.8-.9z" fill="currentColor" />
        </svg>
      </button>

      <AnimatePresence>
      {isOpen && (
        <motion.div
          className="chat-panel"
          role="dialog"
          aria-label="FinPilot AI chat"
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.92, transition: fade }}
          transition={springs.gentle}
        >
          <div className="chat-header">
            <div className="flex items-center gap-3">
              <div className="chat-avatar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
              </div>
              <div>
                <h3 className="m-0" style={{ fontSize: '1.05rem' }}>FinPilot AI</h3>
                <div className="text-xs text-muted">{isLoading ? 'Thinking…' : 'Online'}</div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="icon-btn" aria-label="Close chat">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="chat-disclaimer">Educational guidance only — not financial advice.</div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bubble ${m.role === 'user' ? 'bubble-user' : 'bubble-model'} ${m.error ? 'bubble-error' : ''}`}>
                {formatText(m.parts[0].text)}
              </div>
            ))}
            {isLoading && (
              <div className="bubble bubble-model" aria-label="Assistant is typing">
                <span className="typing"><span /><span /><span /></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {showSuggestions && (
            <div className="chat-suggestions stagger">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}

          <form onSubmit={handleSend} className="chat-form">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your budget, goals…"
              className="form-input"
              disabled={isLoading}
              aria-label="Message"
            />
            <button type="submit" className="send-btn" disabled={!input.trim() || isLoading} aria-label="Send">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></svg>
            </button>
          </form>
        </motion.div>
      )}
      </AnimatePresence>
    </>
  );
};

export default FinPilotAI;
