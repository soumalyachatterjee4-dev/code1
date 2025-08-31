import { useEffect, useMemo, useRef, useState } from 'react';

export default function Contact() {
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
    { role: 'assistant', content: "Hi! I'm your AI assistant. Ask me anything about our services or leave a message in the form." },
  ]);

  const chatBoxRef = useRef(null);
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chat, open]);

  const systemPrompt = useMemo(() => (
    "You are a helpful, concise website support agent. Be friendly, on-brand, and offer to connect the user via the contact form if needed."
  ), []);

  // Frontend-only contact form submission using mailto
  async function submitContact(e) {
    e.preventDefault();
    setError('');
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

  // Disable chat in this component (no proxy needed for Contact page)
  async function sendMessage() {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput.trim() };
    setChat((c) => [...c, userMsg, { role: 'assistant', content: 'Chat functionality is not available. Please use the contact form to reach us.' }]);
    setChatInput('');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 grid lg:grid-cols-2 gap-10">
      {/* Contact Card */}
      <div className="rounded-2xl border border-zinc-200 bg-white/70 backdrop-blur p-6 shadow-sm">
        <h2 className="text-3xl font-bold tracking-tight">Contact Us</h2>
        <p className="text-zinc-600 mt-2">We typically reply within a few hours.</p>
        <form className="mt-6 space-y-4" onSubmit={submitContact}>
          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2 outline-none focus:ring-2 focus:ring-black/20"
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
              className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2 outline-none focus:ring-2 focus:ring-black/20"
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
              className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2 outline-none focus:ring-2 focus:ring-black/20"
              placeholder="How can we help?"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {sent ? (
            <div className="flex items-center gap-2 text-green-700">
              <span className="i-lucide-check-circle" aria-hidden />
              <span>Thanks! We received your message.</span>
            </div>
          ) : (
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center rounded-xl bg-black text-white px-5 py-2.5 font-medium hover:bg-zinc-800 disabled:opacity-60"
            >
              {sending ? 'Sending…' : 'Send message'}
            </button>
          )}
        </form>
      </div>

      {/* Info + Chat Teaser */}
      <div className="rounded-2xl border border-zinc-200 bg-white/70 backdrop-blur p-6 shadow-sm flex flex-col">
        <h3 className="text-2xl font-semibold">Need quick answers?</h3>
        <p className="text-zinc-600 mt-2">Chat with our AI assistant for instant help.</p>
        <div className="mt-6 flex-1 rounded-xl border border-zinc-200 p-4 bg-white">
          <div className="text-sm text-zinc-500">Try asking: "What plans do you offer?"</div>
          <div className="mt-4 h-64 overflow-y-auto pr-2" ref={chatBoxRef}>
            {chat.map((m, i) => (
              <div key={i} className={`mb-3 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-900'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="text-left">
                <div className="inline-block rounded-2xl px-3 py-2 text-sm bg-zinc-100 text-zinc-900 animate-pulse">Thinking…</div>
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
            <button onClick={sendMessage} disabled={chatLoading} className="rounded-xl bg-black text-white px-4 py-2 hover:bg-zinc-800 disabled:opacity-60">Send</button>
          </div>
        </div>

        {/* Floating opener (for compact pages). Remove if not needed. */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="fixed bottom-5 right-5 rounded-full shadow-lg px-5 py-3 bg-black text-white hover:bg-zinc-800"
        >
          {open ? 'Close Chat' : 'Chat with AI'}
        </button>

        {open && (
          <div className="fixed bottom-24 right-5 w-96 max-w-[95vw] rounded-2xl border border-zinc-200 bg-white shadow-xl p-4">
            <div className="font-semibold">AI Assistant</div>
            <div className="mt-3 h-72 overflow-y-auto pr-2" ref={chatBoxRef}>
              {chat.map((m, i) => (
                <div key={i} className={`mb-3 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-900'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="text-left">
                  <div className="inline-block rounded-2xl px-3 py-2 text-sm bg-zinc-100 text-zinc-900 animate-pulse">Thinking…</div>
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey ? (e.preventDefault(), sendMessage()) : null}
                placeholder="Ask anything…"
                className="flex-1 rounded-xl border border-zinc-300 px-4 py-2 outline-none focus:ring-2 focus:ring-black/20"
              />
              <button onClick={sendMessage} disabled={chatLoading} className="rounded-xl bg-black text-white px-4 py-2 hover:bg-zinc-800 disabled:opacity-60">Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
