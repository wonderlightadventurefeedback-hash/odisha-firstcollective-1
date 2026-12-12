import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  ShoppingCart,
  PackageCheck,
  Loader2,
} from 'lucide-react';
import { formatINR } from '../utils/pricing';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

function buildSanitizedContext({ products, categories, orders, rfqs }) {
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  // Strictly exclude ALL seller details (no sellerId, sellerName, shopName, mobile, email, village)
  const catalog = products.slice(0, 40).map((p) => ({
    id: p.id,
    title: p.title,
    category: catMap[p.categoryId] || p.categoryId,
    retailPrice: p.retailPrice,
    wholesalePrice: p.wholesalePrice,
    minWholesaleQty: p.minWholesaleQty,
    tiers: p.tiers || [],
    readyStock: p.stock,
    futureCapacity: p.futureCapacity || 0,
    unit: p.unit || 'piece',
    region: `${p.district ? `${p.district}, ` : ''}${p.state || 'India'}`,
  }));

  const buyerOrders = orders.slice(0, 10).map((o) => ({
    id: o.id,
    status: o.status,
    total: o.total,
    date: o.createdAt,
    items: (o.items || []).map((i) => ({ title: i.title, qty: i.qty })),
  }));

  const bulkRfqs = rfqs.slice(0, 10).map((r) => ({
    id: r.id,
    title: r.title,
    quantity: r.quantity,
    unit: r.unit,
    targetRate: r.targetPrice,
    status: r.status,
    deliveryLocation: r.deliveryLocation,
  }));

  return { catalog, buyerOrders, bulkRfqs };
}

function smartFallbackReply(query, { catalog, buyerOrders, bulkRfqs }) {
  const q = query.toLowerCase();

  if (q.includes('order') && !q.includes('bulk') && !q.includes('arrange')) {
    if (buyerOrders.length === 0 && bulkRfqs.length === 0) {
      return {
        text: 'You have not placed any retail or bulk orders yet. Browse our catalog or open the Procurement RFQ Desk to arrange a bulk order!',
        matchedProducts: [],
        suggestRfq: true,
      };
    }
    const orderLines = buyerOrders
      .slice(0, 3)
      .map((o) => `• ${o.id}: ${o.status} (${formatINR(o.total)})`)
      .join('\n');
    const rfqLines = bulkRfqs
      .slice(0, 3)
      .map((r) => `• ${r.id}: ${r.title} (${r.quantity} ${r.unit}s) — ${r.status}`)
      .join('\n');
    return {
      text: `Here is your latest order summary:\n${orderLines ? `Retail Orders:\n${orderLines}\n` : ''}${rfqLines ? `Bulk Orders / RFQs:\n${rfqLines}` : ''}`,
      matchedProducts: [],
      suggestRfq: true,
    };
  }

  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const matched = catalog.filter((p) => {
    const hay = `${p.title} ${p.category} ${p.region}`.toLowerCase();
    return words.some((w) => hay.includes(w));
  });

  if (matched.length > 0) {
    const top = matched.slice(0, 3);
    const lines = top
      .map(
        (p) =>
          `• ${p.title} (${p.category}): Retail ${formatINR(p.retailPrice)}/${p.unit} | Wholesale ${formatINR(p.wholesalePrice)}/${p.unit} (Min ${p.minWholesaleQty} ${p.unit}s) · Ready Stock: ${p.readyStock}`
      )
      .join('\n');
    return {
      text: `Here are the matching products from GRAMSETU:\n${lines}\n\nWant me to help add one to your cart or arrange a bulk RFQ?`,
      matchedProducts: top,
      suggestRfq: q.includes('bulk') || q.includes('wholesale') || q.includes('arrange'),
    };
  }

  if (q.includes('bulk') || q.includes('wholesale') || q.includes('rfq') || q.includes('arrange')) {
    return {
      text: `We support collective bulk orders across ${catalog.length} listed products! Tell me the product name and quantity (e.g., "50 Sambalpuri sarees" or "200 bamboo baskets"), and I can calculate the bulk price and open the Bulk RFQ Desk for you.`,
      matchedProducts: catalog.slice(0, 2),
      suggestRfq: true,
    };
  }

  return {
    text: `I can help you find products, calculate retail & wholesale bulk prices, check your order status, or arrange a bulk RFQ. Try asking: "Price for bamboo basket" or "Arrange bulk order for 50 sarees".`,
    matchedProducts: catalog.slice(0, 2),
    suggestRfq: false,
  };
}

export default function BuyerChatbot({
  products = [],
  categories = [],
  orders = [],
  rfqs = [],
  lang = 'en',
  onQuickAdd,
  onOpenBulkDesk,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReply, setVoiceReply] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Namaste! I am the GRAMSETU AI Assistant. Ask me about products, wholesale bulk prices, order status, or arranging a bulk order — by text or voice.',
      matchedProducts: [],
      suggestRfq: false,
    },
  ]);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const speakText = (text) => {
    if (!voiceReply || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.replace(/[*•#]/g, ''));
      utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'or' ? 'or-IN' : 'en-IN';
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors
    }
  };

  const handleSend = async (overrideText) => {
    const query = (overrideText !== undefined ? overrideText : input).trim();
    if (!query || loading) return;

    if (overrideText === undefined) setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const ctx = buildSanitizedContext({ products, categories, orders, rfqs });
    const fallback = smartFallbackReply(query, ctx);

    let replyText = fallback.text;
    let matchedProducts = fallback.matchedProducts;
    let suggestRfq = fallback.suggestRfq;

    if (GEMINI_KEY) {
      try {
        const systemPrompt = `You are GRAMSETU AI, a helpful public buyer assistant for a rural products B2C & B2B marketplace.
STRICT RULES:
1. ONLY discuss products, retail/wholesale prices, stock/future capacity, buyer orders, and arranging bulk orders (RFQs).
2. NEVER mention, reveal, or invent ANY seller details (NO seller names, NO shop names, NO artisan names, NO phone numbers, NO emails, NO seller IDs, NO village addresses of sellers). If asked about a seller, politely say seller identities are kept private and offer product/order/bulk arrangement help instead.
3. Keep replies concise, friendly, and practical (under 110 words). Use ₹ for Indian Rupees.
4. Language preference: ${lang === 'hi' ? 'Hindi (or Hinglish)' : lang === 'or' ? 'Odia (or simple English)' : 'English'}.

LIVE WEBSITE DATA (NO SELLER DETAILS):
${JSON.stringify(ctx)}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: 'user', parts: [{ text: query }] }],
              generationConfig: { temperature: 0.4, maxOutputTokens: 260 },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiText) {
            replyText = aiText.trim();
          }
        }
      } catch {
        // Fallback already prepared
      }
    }

    const botMsg = {
      id: `b-${Date.now()}`,
      role: 'bot',
      text: replyText,
      matchedProducts,
      suggestRfq,
    };
    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
    speakText(replyText);
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'bot',
          text: 'Voice recognition is not supported in this browser. Please type your question.',
          matchedProducts: [],
        },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = lang === 'hi' ? 'hi-IN' : lang === 'or' ? 'or-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript) {
        handleSend(transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <>
      {/* Floating Chat & Voice Launcher */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 bg-[#1B4332] hover:bg-[#143326] text-white px-4 py-3 rounded-full shadow-[0_14px_34px_-6px_rgba(27,67,50,0.55)] border border-[#A7F3D0]/40 flex items-center gap-2.5 cursor-pointer btn-hover"
        >
          <span className="w-7 h-7 rounded-full bg-[#D97706] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-xs font-extrabold">GRAMSETU AI</div>
            <div className="text-[10px] text-[#A7F3D0]">Voice &amp; Chat Help</div>
          </div>
        </button>
      )}

      {/* Chat & Voice Window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-sm bg-white border border-[#DCD6C8] rounded-3xl shadow-[0_24px_60px_-12px_rgba(27,67,50,0.45)] overflow-hidden flex flex-col max-h-[78vh] animate-fade-up">
          {/* Header */}
          <div className="bg-[#1B4332] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="GRAMSETU"
                className="w-8 h-8 rounded-full object-cover bg-white border border-[#A7F3D0]"
              />
              <div>
                <div className="text-xs font-extrabold leading-tight">GRAMSETU AI Assistant</div>
                <div className="text-[10px] text-[#A7F3D0]">
                  Products · Orders · Bulk RFQ (Voice &amp; Chat)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setVoiceReply((v) => !v);
                  if (voiceReply && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                title={voiceReply ? 'Mute Voice Replies' : 'Enable Voice Replies'}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                {voiceReply ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-white/60" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                title="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-[#FAF9F5] border-b border-[#EAE5DA] flex gap-1.5 overflow-x-auto text-[11px]">
            {[
              'Bamboo products price',
              'Arrange bulk order',
              'Check my orders',
              'Handloom sarees',
            ].map((chip) => (
              <button
                key={chip}
                onClick={() => handleSend(chip)}
                className="shrink-0 bg-white hover:bg-[#E8F3EC] border border-[#DCD6C8] text-[#1B4332] font-semibold px-2.5 py-1 rounded-full cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 p-3.5 space-y-3 overflow-y-auto bg-[#FAF9F5]/60 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#1B4332] text-white rounded-br-xs'
                      : 'bg-white border border-[#E2DDD2] text-[#1A2421] rounded-bl-xs shadow-2xs'
                  }`}
                >
                  {m.text}
                </div>

                {/* Action Pills for Matched Products / Bulk RFQ */}
                {m.role === 'bot' && (m.matchedProducts?.length > 0 || m.suggestRfq) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[90%]">
                    {m.matchedProducts?.slice(0, 2).map((mp) => {
                      const fullProd = products.find((p) => p.id === mp.id);
                      if (!fullProd || !onQuickAdd) return null;
                      return (
                        <button
                          key={mp.id}
                          onClick={() => onQuickAdd(fullProd, 1)}
                          className="inline-flex items-center gap-1 bg-[#E8F3EC] hover:bg-[#D1FAE5] text-[#1B4332] font-bold px-2.5 py-1 rounded-full text-[10px] cursor-pointer"
                        >
                          <ShoppingCart className="w-3 h-3" /> Add {mp.title.slice(0, 18)}
                        </button>
                      );
                    })}
                    {m.suggestRfq && onOpenBulkDesk && (
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          onOpenBulkDesk();
                        }}
                        className="inline-flex items-center gap-1 bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-bold px-2.5 py-1 rounded-full text-[10px] cursor-pointer"
                      >
                        <PackageCheck className="w-3 h-3" /> Open Bulk RFQ Desk
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-[11px] text-[#5C6B63]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B4332]" />
                GRAMSETU AI is thinking...
              </div>
            )}
          </div>

          {/* Input + Voice Mic */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-[#EAE5DA] flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={listening ? 'Stop Listening' : 'Speak your question'}
              className={`p-2 rounded-full cursor-pointer transition-colors shrink-0 ${
                listening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#E8F3EC] hover:bg-[#D1FAE5] text-[#1B4332]'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening...' : 'Ask about products, bulk orders...'}
              className="flex-1 bg-[#F4F5F7] rounded-full px-3.5 py-2 text-xs outline-none focus:ring-1 focus:ring-[#1B4332]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-full bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-white cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
