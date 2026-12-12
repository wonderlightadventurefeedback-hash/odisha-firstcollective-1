import React, { useState, useRef, useEffect } from 'react';
import {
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

const BOT_I18N = {
  en: {
    speechCode: 'en-IN',
    label: 'EN',
    subtitle: 'Products · Orders · Bulk RFQ (Voice & Chat)',
    welcome:
      'Namaste! I am the GRAMSETU AI Assistant. Ask me about products, wholesale bulk prices, order status, or arranging a bulk order — by text or voice.',
    placeholder: 'Ask about products, bulk orders...',
    listening: 'Listening (English)...',
    thinking: 'GRAMSETU AI is thinking...',
    chips: [
      'Bamboo products price',
      'Arrange bulk order',
      'Check my orders',
      'Handloom sarees',
    ],
    noOrders:
      'You have not placed any retail or bulk orders yet. Browse our catalog or open the Procurement RFQ Desk to arrange a bulk order!',
    bulkHelp: (count) =>
      `We support collective bulk orders across ${count} listed products! Tell me the product name and quantity (e.g., "50 Sambalpuri sarees"), and I can calculate the bulk price and open the Bulk RFQ Desk for you.`,
    defaultHelp:
      'I can help you find products, calculate retail & wholesale bulk prices, check your order status, or arrange a bulk RFQ. Try asking: "Price for bamboo basket" or "Arrange bulk order for 50 sarees".',
    addPrefix: 'Add',
    openRfq: 'Open Bulk RFQ Desk',
    noSpeechSupport: 'Voice recognition is not supported in this browser. Please type your question.',
    geminiLangRule: 'Reply strictly in clear English.',
  },
  hi: {
    speechCode: 'hi-IN',
    label: 'हिं',
    subtitle: 'उत्पाद · ऑर्डर · थोक RFQ (वॉइस और चैट)',
    welcome:
      'नमस्ते! मैं GRAMSETU AI सहायक हूँ। आप मुझसे उत्पादों, थोक कीमतों, ऑर्डर की स्थिति या थोक ऑर्डर (Bulk Order) के बारे में लिखकर या बोलकर पूछ सकते हैं।',
    placeholder: 'उत्पाद या थोक ऑर्डर के बारे में पूछें...',
    listening: 'सुन रहा हूँ (हिन्दी)...',
    thinking: 'GRAMSETU AI उत्तर तैयार कर रहा है...',
    chips: [
      'बांस के उत्पाद की कीमत',
      'थोक ऑर्डर बुक करें',
      'मेरे ऑर्डर दिखाएं',
      'संबलपुरी साड़ी',
    ],
    noOrders:
      'आपने अभी तक कोई रिटेल या थोक ऑर्डर नहीं किया है। थोक ऑर्डर के लिए Bulk RFQ डेस्क खोलें!',
    bulkHelp: (count) =>
      `हमारे पास ${count} उत्पादों पर सामूहिक थोक ऑर्डर उपलब्ध हैं! उत्पाद का नाम और मात्रा बताएं (जैसे: "50 संबलपुरी साड़ी"), मैं थोक कीमत बताकर RFQ डेस्क खोल दूँगा।`,
    defaultHelp:
      'मैं उत्पाद खोजने, रिटेल व थोक कीमत बताने, ऑर्डर स्थिति देखने और थोक ऑर्डर की व्यवस्था करने में मदद कर सकता हूँ।',
    addPrefix: 'जोड़ें',
    openRfq: 'थोक RFQ डेस्क खोलें',
    noSpeechSupport: 'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया टाइप करके पूछें।',
    geminiLangRule: 'Reply strictly in Hindi (Devanagari script).',
  },
  or: {
    speechCode: 'or-IN',
    label: 'ଓଡ଼ିଆ',
    subtitle: 'ଉତ୍ପାଦ · ଅର୍ଡର · ପାଇକାରୀ RFQ (ଭଏସ୍ ଓ ଚାଟ୍)',
    welcome:
      'ନମସ୍କାର! ମୁଁ GRAMSETU AI ସହାୟକ। ଆପଣ ଉତ୍ପାଦ, ପାଇକାରୀ ଦର, ଅର୍ଡର ସ୍ଥିତି କିମ୍ବା ବଲ୍କ ଅର୍ଡର ବିଷୟରେ ଲେଖି କିମ୍ବା କହି ପଚାରିପାରିବେ।',
    placeholder: 'ଉତ୍ପାଦ କିମ୍ବା ବଲ୍କ ଅର୍ଡର ବିଷୟରେ ପଚାରନ୍ତୁ...',
    listening: 'ଶୁଣୁଛି (ଓଡ଼ିଆ)...',
    thinking: 'GRAMSETU AI ଉତ୍ତର ପ୍ରସ୍ତୁତ କରୁଛି...',
    chips: [
      'ବାଉଁଶ ଉତ୍ପାଦର ଦର',
      'ବଲ୍କ ଅର୍ଡର କରନ୍ତୁ',
      'ମୋର ଅର୍ଡର ଦେଖାନ୍ତୁ',
      'ସମ୍ବଲପୁରୀ ଶାଢ଼ୀ',
    ],
    noOrders:
      'ଆପଣ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ରିଟେଲ୍ କିମ୍ବା ବଲ୍କ ଅର୍ଡର କରିନାହାଁନ୍ତି। ବଲ୍କ ଅର୍ଡର ପାଇଁ Bulk RFQ ଡେସ୍କ ଖୋଲନ୍ତୁ!',
    bulkHelp: (count) =>
      `ଆମ ପାଖରେ ${count}ଟି ଉତ୍ପାଦରେ ସାମୂହିକ ବଲ୍କ ଅର୍ଡର ଉପଲବ୍ଧ! ଉତ୍ପାଦର ନାମ ଓ ପରିମାଣ କୁହନ୍ତୁ (ଯେପରି: "50 ସମ୍ବଲପୁରୀ ଶାଢ଼ୀ"), ମୁଁ ପାଇକାରୀ ଦର କହି RFQ ଡେସ୍କ ଖୋଲିଦେବି।`,
    defaultHelp:
      'ମୁଁ ଉତ୍ପାଦ ଖୋଜିବା, ରିଟେଲ୍ ଓ ପାଇକାରୀ ଦର କହିବା, ଅର୍ଡର ସ୍ଥିତି ଦେଖିବା ଏବଂ ବଲ୍କ ଅର୍ଡର କରିବାରେ ସାହାଯ୍ୟ କରିପାରିବି।',
    addPrefix: 'ଯୋଡ଼ନ୍ତୁ',
    openRfq: 'ବଲ୍କ RFQ ଡେସ୍କ ଖୋଲନ୍ତୁ',
    noSpeechSupport: 'ଏହି ବ୍ରାଉଜରରେ ଭଏସ୍ ସପୋର୍ଟ ନାହିଁ। ଦୟାକରି ଟାଇପ୍ କରି ପଚାରନ୍ତୁ।',
    geminiLangRule: 'Reply strictly in Odia (ଓଡ଼ିଆ script).',
  },
};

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

function smartFallbackReply(query, { catalog, buyerOrders, bulkRfqs }, botLang) {
  const L = BOT_I18N[botLang] || BOT_I18N.en;
  const q = query.toLowerCase();

  if (
    (q.includes('order') || q.includes('ऑर्डर') || q.includes('ଅର୍ଡର')) &&
    !q.includes('bulk') &&
    !q.includes('arrange') &&
    !q.includes('थोक') &&
    !q.includes('ବଲ୍କ')
  ) {
    if (buyerOrders.length === 0 && bulkRfqs.length === 0) {
      return { text: L.noOrders, matchedProducts: [], suggestRfq: true };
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
      text: `${orderLines ? `${orderLines}\n` : ''}${rfqLines || ''}`.trim(),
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
          `• ${p.title}: ${formatINR(p.retailPrice)}/${p.unit} | Wholesale ${formatINR(p.wholesalePrice)}/${p.unit} (Min ${p.minWholesaleQty}) · Stock: ${p.readyStock}`
      )
      .join('\n');
    return {
      text: lines,
      matchedProducts: top,
      suggestRfq:
        q.includes('bulk') || q.includes('wholesale') || q.includes('थोक') || q.includes('ବଲ୍କ'),
    };
  }

  if (
    q.includes('bulk') ||
    q.includes('wholesale') ||
    q.includes('rfq') ||
    q.includes('arrange') ||
    q.includes('थोक') ||
    q.includes('ବଲ୍କ')
  ) {
    return {
      text: L.bulkHelp(catalog.length),
      matchedProducts: catalog.slice(0, 2),
      suggestRfq: true,
    };
  }

  return {
    text: L.defaultHelp,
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
  const [botLang, setBotLang] = useState(lang === 'hi' || lang === 'en' ? lang : 'or');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReply, setVoiceReply] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: (BOT_I18N[lang === 'hi' || lang === 'en' ? lang : 'or']).welcome,
      matchedProducts: [],
      suggestRfq: false,
    },
  ]);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  // Draggable launcher position (bottom-right default, null = CSS default)
  const [pos, setPos] = useState(null);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const handlePointerDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const maxX = Math.max(8, window.innerWidth - 64);
    const maxY = Math.max(8, window.innerHeight - 64);
    setPos({
      x: Math.min(maxX, Math.max(8, dragRef.current.origX + dx)),
      y: Math.min(maxY, Math.max(8, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!dragRef.current.moved) {
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (lang === 'or' || lang === 'hi' || lang === 'en') {
      setBotLang(lang);
    }
  }, [lang]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const L = BOT_I18N[botLang] || BOT_I18N.en;

  const stopAllAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  const switchBotLang = (nextLang) => {
    setBotLang(nextLang);
    stopAllAudio();
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-${Date.now()}`,
        role: 'bot',
        text: BOT_I18N[nextLang].welcome,
        matchedProducts: [],
        suggestRfq: false,
      },
    ]);
  };

  const splitIntoSpeechChunks = (str, maxLen = 170) => {
    const clean = str.replace(/[*•#₹]/g, (m) => (m === '₹' ? ' ଟଙ୍କା ' : ' ')).replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const parts = clean.split(/(?<=[।.?!,\n])\s+/);
    const chunks = [];
    let current = '';
    for (const part of parts) {
      if ((current + ' ' + part).trim().length <= maxLen) {
        current = (current + ' ' + part).trim();
      } else {
        if (current) chunks.push(current);
        current = part.length > maxLen ? part.slice(0, maxLen) : part;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  };

  const playTtsQueue = (chunks, tl, idx = 0, onFail) => {
    if (idx >= chunks.length) return;
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(chunks[idx])}`;
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => playTtsQueue(chunks, tl, idx + 1, onFail);
    audio.onerror = () => {
      if (onFail) onFail();
    };
    audio.play().catch(() => {
      if (onFail) onFail();
    });
  };

  const speakText = (text, targetLang = botLang) => {
    if (!voiceReply || typeof window === 'undefined') return;
    stopAllAudio();

    const code = (BOT_I18N[targetLang] || BOT_I18N.or).speechCode;
    const tl = targetLang === 'or' ? 'or' : targetLang === 'hi' ? 'hi' : 'en';
    const cleanText = text.replace(/[*•#]/g, '').replace(/₹/g, targetLang === 'or' ? 'ଟଙ୍କା ' : targetLang === 'hi' ? 'रुपये ' : 'Rupees ');

    const speakViaBrowser = () => {
      if (!('speechSynthesis' in window)) return;
      try {
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = code;
        const voices = window.speechSynthesis.getVoices?.() || [];
        const exactVoice = voices.find((v) => v.lang?.toLowerCase() === code.toLowerCase());
        const prefixVoice = voices.find((v) => v.lang?.toLowerCase().startsWith(tl));
        const hiFallback = voices.find((v) => v.lang?.toLowerCase().startsWith('hi'));
        if (exactVoice || prefixVoice) {
          utter.voice = exactVoice || prefixVoice;
        } else if (tl === 'or' && hiFallback) {
          utter.voice = hiFallback;
        }
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore TTS errors
      }
    };

    // Prefer native browser Odia/Hindi/English voice when installed
    if ('speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices?.() || [];
      const hasNativeVoice = voices.some((v) => v.lang?.toLowerCase().startsWith(tl));
      if (hasNativeVoice) {
        speakViaBrowser();
        return;
      }
    }

    // For Odia (or devices missing native voices), play real Odia/Hindi TTS audio stream with browser fallback
    const chunks = splitIntoSpeechChunks(cleanText, 170);
    if (chunks.length > 0) {
      playTtsQueue(chunks, tl, 0, speakViaBrowser);
    } else {
      speakViaBrowser();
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
    const fallback = smartFallbackReply(query, ctx, botLang);

    let replyText = fallback.text;
    let matchedProducts = fallback.matchedProducts;
    let suggestRfq = fallback.suggestRfq;

    if (GEMINI_KEY) {
      try {
        const systemPrompt = `You are GRAMSETU AI, a helpful public buyer voice & chat assistant for a rural products B2C & B2B marketplace.
STRICT RULES:
1. ONLY discuss products, retail/wholesale prices, stock/future capacity, buyer orders, and arranging bulk orders (RFQs).
2. NEVER mention, reveal, or invent ANY seller details (NO seller names, NO shop names, NO artisan names, NO phone numbers, NO emails, NO seller IDs, NO village addresses of sellers). If asked about a seller, politely say seller identities are private and offer product/order/bulk arrangement help instead.
3. Keep replies concise, friendly, and voice-friendly (under 100 words). Use ₹ for Indian Rupees.
4. ${L.geminiLangRule}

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
    speakText(replyText, botLang);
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
          text: L.noSpeechSupport,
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
    rec.lang = L.speechCode;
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
      {/* Floating Draggable Transparent Bot Launcher (body still, ONLY hand waves!) */}
      {!isOpen && (
        <button
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          aria-label="Open GRAMSETU AI Voice & Chat Assistant"
          title="Drag to move · Click to open GRAMSETU AI"
          style={
            pos
              ? { left: `${pos.x}px`, top: `${pos.y}px`, right: 'auto', bottom: 'auto' }
              : undefined
          }
          className="fixed bottom-4 right-5 z-40 w-[84px] aspect-[420/569] bg-transparent border-none p-0 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none drop-shadow-[0_12px_20px_rgba(27,67,50,0.35)] hover:scale-105 transition-transform"
        >
          <img
            src="/bot-body.png"
            alt="GRAMSETU AI Bot"
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
          <img
            src="/bot-hand.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none animate-hand-wave"
          />
          <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-[#16A34A] border-2 border-white pointer-events-none" />
        </button>
      )}

      {/* Chat & Voice Window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-sm bg-white border border-[#DCD6C8] rounded-3xl shadow-[0_24px_60px_-12px_rgba(27,67,50,0.45)] overflow-hidden flex flex-col max-h-[80vh] animate-fade-up">
          {/* Header */}
          <div className="bg-[#1B4332] text-white px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="relative w-9 h-11 shrink-0">
                  <img
                    src="/bot-body.png"
                    alt="GRAMSETU AI Bot"
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                  <img
                    src="/bot-hand.png"
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-contain animate-hand-wave"
                  />
                </div>
                <div>
                  <div className="text-xs font-extrabold leading-tight">GRAMSETU AI Assistant</div>
                  <div className="text-[10px] text-[#A7F3D0]">{L.subtitle}</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    if (voiceReply) stopAllAudio();
                    setVoiceReply((v) => !v);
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

            {/* Multilingual Voice Switcher: English / Hindi / Odia */}
            <div className="grid grid-cols-3 gap-1 bg-white/10 p-1 rounded-xl text-[11px] font-bold">
              {['en', 'hi', 'or'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => switchBotLang(code)}
                  className={`py-1 rounded-lg transition-all cursor-pointer ${
                    botLang === code
                      ? 'bg-[#A7F3D0] text-[#0F241B] shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'ଓଡ଼ିଆ'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-[#FAF9F5] border-b border-[#EAE5DA] flex gap-1.5 overflow-x-auto text-[11px]">
            {L.chips.map((chip) => (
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
                          <ShoppingCart className="w-3 h-3" /> {L.addPrefix} {mp.title.slice(0, 18)}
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
                        <PackageCheck className="w-3 h-3" /> {L.openRfq}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-[11px] text-[#5C6B63]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B4332]" />
                {L.thinking}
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
              placeholder={listening ? L.listening : L.placeholder}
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
