
import { useEffect, useMemo, useRef, useState } from 'react';

// Optional chat proxy configuration (frontend-only)
const CHAT_PROXY = import.meta?.env?.VITE_PUBLIC_CHAT_PROXY;

export function ContactAndAIChat() {
  // Contact form state
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  // Chat state
  const [open, setOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chat, setChat] = useState([
    { role: 'assistant', content: CHAT_PROXY 
      ? "Hi! I'm your AI assistant. Ask me anything about our services or leave a message in the form." 
      : "Hi! Please use the contact form to send us a message. Chat functionality requires configuration." },
  ]);

  // Separate refs for inline and floating chat containers
  const mainBoxRef = useRef(null);
  const floatBoxRef = useRef(null);
  useEffect(() => {
    if (mainBoxRef.current) mainBoxRef.current.scrollTop = mainBoxRef.current.scrollHeight;
  }, [chat]);
  useEffect(() => {
    if (floatBoxRef.current) floatBoxRef.current.scrollTop = floatBoxRef.current.scrollHeight;
  }, [chat, open]);

  const systemPrompt = useMemo(() => (
    "You are a helpful, concise website support agent. Be friendly, on-brand, and offer to connect the user via the contact form if needed."
  ), []);

  function isValidEmail(email) {
    // Simple regex for basic validation
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  }

  // Frontend-only contact form submission using mailto
  async function submitContact(e) {
    e.preventDefault();
    setError('');
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSending(true);

    try {
      // Create mailto link
      const subject = encodeURIComponent(`Contact Form Submission from ${form.name}`);
      const body = encodeURIComponent(
        `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
      );
      const mailtoLink = `mailto:contact@yourcompany.com?subject=${subject}&body=${body}`;
      
      // Try to open mailto link
      window.location.href = mailtoLink;
      
      // Show success message and reset form
      setSent(true);
      setForm({ name: '', email: '', message: '' });
      
      // Also copy to clipboard as fallback
      const contactText = `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`;
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(contactText);
        console.log('Contact details copied to clipboard as backup');
      }
    } catch (err) {
      // Fallback: copy to clipboard
      try {
        const contactText = `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`;
        await navigator.clipboard.writeText(contactText);
        setError('Email client not available. Your message has been copied to clipboard.');
      } catch (clipErr) {
        setError('Unable to send message. Please email us directly at contact@yourcompany.com');
      }
    } finally {
      setSending(false);
    }
  }

  // Frontend-only chat using optional proxy
  async function sendMessage() {
    if (!chatInput.trim()) return;
    
    if (!CHAT_PROXY) {
      setChat(c => [...c, 
        { role: 'user', content: chatInput.trim() },
        { role: 'assistant', content: 'Chat functionality is not configured. Please use the contact form to reach us.' }
      ]);
      setChatInput('');
      return;
    }

    const userMsg = { role: 'user', content: chatInput.trim() };
    const next = [...chat, userMsg];
    setChat(next);
    setChatInput('');
    setChatLoading(true);

    try {
      const r = await fetch(CHAT_PROXY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system: systemPrompt,
          model: 'openai/gpt-oss-20b:free',
          messages: next.filter(m => m.role !== 'system'),
        }),
      });
      const ct = r.headers.get('content-type') || '';
      const data = ct.includes('application/json') ? await r.json() : { error: await r.text() };
      if (!r.ok) throw new Error(typeof data === 'string' ? data : data.error || 'Request failed');
      const text = data?.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not respond.';
      setChat((c) => [...c, { role: 'assistant', content: text }]);
    } catch (err) {
      setChat((c) => [...c, { role: 'assistant', content: 'Network error. Please try the contact form instead.' }]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
  <div id="contact" className="mx-auto max-w-6xl px-4 py-12 grid lg:grid-cols-2 gap-10 bg-zinc-950 text-zinc-200">
      {/* Contact Card */}
  <div className="rounded-2xl border border-[#afdde5]/30 bg-zinc-950/80 backdrop-blur p-6 shadow-sm">
  <h2 className="text-3xl font-bold tracking-tight text-[#afdde5]">Contact Us</h2>
  <p className="text-zinc-400 mt-2">We typically reply within a few hours.</p>
        <form className="mt-6 space-y-4" onSubmit={submitContact}>
          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#afdde5]/40 bg-zinc-900 text-zinc-200 px-4 py-2 outline-none focus:ring-2 focus:ring-[#afdde5]/40"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#afdde5]/40 bg-zinc-900 text-zinc-200 px-4 py-2 outline-none focus:ring-2 focus:ring-[#afdde5]/40"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Message</label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#afdde5]/40 bg-zinc-900 text-zinc-200 px-4 py-2 outline-none focus:ring-2 focus:ring-[#afdde5]/40"
              placeholder="How can we help?"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {sent ? (
            <div className="flex items-center gap-2 text-green-700">
              <span aria-hidden>✅</span>
              <span>Thanks! We received your message.</span>
            </div>
          ) : (
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center rounded-xl bg-[#afdde5] text-zinc-950 px-5 py-2.5 font-medium shadow hover:bg-[#afdde5]/80 disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Send message'}
            </button>
          )}
        </form>
      </div>

      {/* Info + Chat Teaser */}
  <div className="rounded-2xl border border-[#afdde5]/30 bg-zinc-950/80 backdrop-blur p-6 shadow-sm flex flex-col">
  <h3 className="text-2xl font-semibold text-[#afdde5]">Need quick answers?</h3>
  <p className="text-zinc-400 mt-2">Chat with our AI assistant for instant help.</p>
        <div className="mt-6 flex-1 rounded-xl border border-[#afdde5]/40 bg-zinc-900 p-4">
          <div className="text-sm text-[#afdde5]">Try asking: "What plans do you offer?"</div>
          <div className="mt-4 h-64 overflow-y-auto pr-2" ref={mainBoxRef}>
            {chat.map((m, i) => (
              <div key={i} className={`mb-3 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-[#afdde5] text-zinc-950' : 'bg-zinc-900 text-[#afdde5]'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="text-left">
                <div className="inline-block rounded-2xl px-3 py-2 text-sm bg-zinc-900 text-[#afdde5] animate-pulse">Thinking…</div>
              </div>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey ? (e.preventDefault(), sendMessage()) : null}
              placeholder="Type your question…"
              className="flex-1 rounded-xl border border-zinc-300 px-4 py-2 outline-none focus:ring-2 focus:ring-black/20"
            />
            <button onClick={sendMessage} disabled={chatLoading || !chatInput.trim()} className="rounded-xl bg-[#afdde5] text-zinc-950 px-4 py-2 shadow hover:bg-[#afdde5]/80 disabled:opacity-60">Send</button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ContactAndAIChat;
