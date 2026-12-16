import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  MicOff,
  ExternalLink,
  CheckCircle2,
  FileText,
  UserCheck,
  RefreshCw,
  Sparkles,
  Plus,
  Check,
  HelpCircle,
  ShieldCheck,
  Trash2,
  ArrowUpRight,
  X
} from 'lucide-react';
import type {
  Scheme,
  SearchResponse,
  SearchResultItem,
  SimilarSchemesResponse,
  ExecutionMode
} from '../types/scheme.ts';

interface SahayakChatProps {
  packetSchemes: Scheme[];
  onTogglePacket: (scheme: Scheme) => void;
  onOpenFinder: (query?: string) => void;
  onOpenAudit: () => void;
  onSyncMode?: (mode: ExecutionMode, dimensions?: number) => void;
  onClose?: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type ChatMessage =
  | {
      id: string;
      role: 'assistant';
      kind: 'welcome';
    }
  | {
      id: string;
      role: 'user';
      text: string;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'match';
      response: SearchResponse;
      usedActions: string[];
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'low_confidence';
      response: SearchResponse;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'documents';
      scheme: Scheme;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'eligibility';
      scheme: Scheme;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'more_matches';
      matches: SearchResultItem[];
      query: string;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'similar';
      sourceScheme: Scheme;
      similarData: SimilarSchemesResponse;
    }
  | {
      id: string;
      role: 'assistant';
      kind: 'error';
      message: string;
    };

const REGIONAL_PROMPTS = [
  {
    langLabel: 'हिंदी',
    shortLabel: 'Kisan Loan & Seeds',
    query: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए'
  },
  {
    langLabel: 'ગુજરાતી',
    shortLabel: 'Shop Mudra Loan',
    query: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે'
  },
  {
    langLabel: 'தமிழ்',
    shortLabel: 'Free ₹5L Hospital',
    query: 'ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை'
  },
  {
    langLabel: 'Hinglish',
    shortLabel: 'Beti Saving Plan',
    query: 'meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest'
  }
];

const VOICE_LANGUAGES = [
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'gu-IN', label: 'ગુજરાતી' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'bn-IN', label: 'বাংলা' },
  { code: 'en-IN', label: 'English' }
];

export const SahayakChat: React.FC<SahayakChatProps> = ({
  packetSchemes,
  onTogglePacket,
  onOpenFinder,
  onOpenAudit,
  onSyncMode,
  onClose
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'welcome-1', role: 'assistant', kind: 'welcome' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loadingSimilarForId, setLoadingSimilarForId] = useState<string | null>(null);
  const [voiceLang, setVoiceLang] = useState('hi-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup
        }
      }
    };
  }, []);

  const sendQuery = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed || isSending) return;

    setVoiceError(null);
    setInputText('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed })
      });

      if (!res.ok) {
        throw new Error(`Search failed (${res.status})`);
      }

      const data: SearchResponse = await res.json();
      if (onSyncMode) {
        onSyncMode(data.executionMode, data.modelInfo?.embeddingDimensions);
      }

      const topMatch = data.results[0];
      const isLowConf = Boolean(data.lowConfidence || !topMatch || topMatch.similarity < 0.42);

      const assistantMsg: ChatMessage = isLowConf
        ? {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            kind: 'low_confidence',
            response: data
          }
        : {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            kind: 'match',
            response: data,
            usedActions: []
          };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          kind: 'error',
          message: 'Could not reach the Param 2 embedding service right now. Please try again.'
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFollowUp = async (
    msgId: string,
    action: 'documents' | 'eligibility' | 'more' | 'similar',
    response: SearchResponse
  ) => {
    const topScheme = response.results[0];
    if (!topScheme) return;

    // Mark action used on this match message so chips give subtle visual feedback
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.role === 'assistant' && m.kind === 'match'
          ? {
              ...m,
              usedActions: m.usedActions.includes(action) ? m.usedActions : [...m.usedActions, action]
            }
          : m
      )
    );

    if (action === 'documents') {
      setMessages((prev) => [
        ...prev,
        {
          id: `docs-${Date.now()}`,
          role: 'assistant',
          kind: 'documents',
          scheme: topScheme
        }
      ]);
      return;
    }

    if (action === 'eligibility') {
      setMessages((prev) => [
        ...prev,
        {
          id: `elig-${Date.now()}`,
          role: 'assistant',
          kind: 'eligibility',
          scheme: topScheme
        }
      ]);
      return;
    }

    if (action === 'more') {
      const nextMatches = response.results.slice(1, 3);
      setMessages((prev) => [
        ...prev,
        {
          id: `more-${Date.now()}`,
          role: 'assistant',
          kind: 'more_matches',
          matches: nextMatches,
          query: response.query
        }
      ]);
      return;
    }

    if (action === 'similar') {
      setLoadingSimilarForId(msgId);
      try {
        const res = await fetch(`/api/schemes/${encodeURIComponent(topScheme.id)}/similar`);
        if (!res.ok) throw new Error('Similar lookup failed');
        const similarData: SimilarSchemesResponse = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `sim-${Date.now()}`,
            role: 'assistant',
            kind: 'similar',
            sourceScheme: topScheme,
            similarData
          }
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `sim-err-${Date.now()}`,
            role: 'assistant',
            kind: 'error',
            message: 'Unable to load similar schemes from vector index.'
          }
        ]);
      } finally {
        setLoadingSimilarForId(null);
      }
    }
  };

  const handleToggleVoice = () => {
    setVoiceError(null);

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechSupported(false);
      setVoiceError('Voice input requires Chrome, Edge, or Safari.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const r = event.results[i];
          if (r && r[0]) {
            combined += r[0].transcript;
            if (r.isFinal) hasFinal = true;
          }
        }
        const cleaned = combined.trim();
        if (cleaned) {
          setInputText(cleaned);
          if (hasFinal) {
            sendQuery(cleaned);
          }
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone permission denied.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech detected. Please speak clearly.');
        } else if (event.error !== 'aborted') {
          setVoiceError(`Voice error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start voice recognition.');
    }
  };

  const handleResetChat = () => {
    setMessages([{ id: `welcome-${Date.now()}`, role: 'assistant', kind: 'welcome' }]);
    setVoiceError(null);
  };

  const isInPacket = (id: string) => packetSchemes.some((s) => s.id === id);

  return (
    <div className="flex flex-col h-full w-full">
      {/* Compact Conversation Sub-bar */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 border-b border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#D95D24] dark:bg-[#E86A33] text-white flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] truncate">
              YojanaSetu Sahayak
            </h2>
            <p className="text-[10px] sm:text-[11px] text-[#71717A] dark:text-[#A1A1AA] truncate">
              Param 2 Vector Assistant · 22 Languages · Zero LLMs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleResetChat}
              className="min-h-[32px] px-2 py-1 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FAF9F6] dark:bg-[#111215] text-[11px] font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#D95D24] dark:hover:text-[#E86A33] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAudit}
            className="min-h-[32px] px-2 py-1 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FAF9F6] dark:bg-[#111215] text-[11px] font-semibold text-[#15803D] dark:text-[#4ADE80] inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Audit</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Sahayak Chat"
              title="Close Sahayak Chat"
              className="w-8 h-8 min-h-[32px] min-w-[32px] rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FAF9F6] dark:bg-[#111215] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-3.5 space-y-3.5">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-[#D95D24] dark:bg-[#E86A33] text-white px-4 py-2.5 shadow-xs">
                  <p className="text-xs sm:text-sm font-medium leading-relaxed">{msg.text}</p>
                </div>
              </div>
            );
          }

          if (msg.kind === 'welcome') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[95%] sm:max-w-[88%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-3">
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1">
                      नमस्ते! Ask me in your mother tongue.
                    </p>
                    <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                      Tell me what support you or your family need (farming, business loan, healthcare, daughter&apos;s education, housing). I match your meaning directly against 35 Government of India schemes using BharatGen Param 2 vectors.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                      Tap a sample citizen query to try immediately:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {REGIONAL_PROMPTS.map((p) => (
                        <button
                          key={p.langLabel}
                          type="button"
                          onClick={() => sendQuery(p.query)}
                          className="min-h-[44px] text-left p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111215] hover:bg-[#FFF7ED] dark:hover:bg-[#201915] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24]/50 dark:hover:border-[#E86A33]/50 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] mb-0.5">
                            <span className="font-bold text-[#D95D24] dark:text-[#E86A33]">
                              {p.langLabel}
                            </span>
                            <span className="text-[#71717A] dark:text-[#A1A1AA] font-medium">
                              {p.shortLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#18181B] dark:text-[#F4F4F5] line-clamp-1 font-medium">
                            {p.query}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'low_confidence') {
            const topScore = msg.response.results[0]?.similarityPercent ?? 0;
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[94%] sm:max-w-[85%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#F59E0B]/40 p-4 shadow-xs space-y-3">
                  <div className="flex items-start gap-2.5">
                    <HelpCircle className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#F4F4F5]">
                        No high-confidence scheme matched ({topScore}% &lt; 42% threshold)
                      </p>
                      <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                        Detected {msg.response.detectedLanguage}. Please describe your work, family need, or medical/education expense in a few words—or try one of these:
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {REGIONAL_PROMPTS.map((p) => (
                      <button
                        key={p.langLabel}
                        type="button"
                        onClick={() => sendQuery(p.query)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5] cursor-pointer transition-colors"
                      >
                        {p.langLabel}: {p.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'match') {
            const top = msg.response.results[0];
            if (!top) return null;
            const inPacket = isInPacket(top.id);
            const packetFull = packetSchemes.length >= 3;
            const hasMore = msg.response.results.length > 1;

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[96%] sm:max-w-[88%] space-y-2">
                  {/* Quiet Metadata Line */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A] dark:text-[#A1A1AA] px-1 tabular-nums">
                    <span>{msg.response.detectedLanguage}</span>
                    <span aria-hidden="true">·</span>
                    <span>{msg.response.latencyMs} ms</span>
                    <span aria-hidden="true">·</span>
                    <span>{msg.response.vectorSourceLabel || 'Param 2 (2048d)'}</span>
                  </div>

                  {/* Clean Rank #1 Response Card */}
                  <div className="rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#71717A] dark:text-[#A1A1AA] mb-1">
                          <span className="font-bold text-[#D95D24] dark:text-[#E86A33]">Rank #1 Match</span>
                          <span aria-hidden="true">·</span>
                          <span>{top.category}</span>
                        </div>
                        <h2 className="text-sm sm:text-base font-bold text-[#18181B] dark:text-[#F4F4F5] leading-snug">
                          {top.title}
                        </h2>
                        {top.hindi_title && (
                          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] font-['Noto_Sans_Devanagari'] mt-0.5">
                            {top.hindi_title}
                          </p>
                        )}
                      </div>

                      {/* Meaning Match % Badge */}
                      <span className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-[#F0FDF4] dark:bg-[#142A1E] border border-[#BBF7D0] dark:border-[#1E4D30] text-[#15803D] dark:text-[#4ADE80] text-xs font-extrabold tabular-nums whitespace-nowrap">
                        {top.similarityPercent}% Meaning Match
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
                      {top.benefit_summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F4F2EE] dark:border-[#2A2D34]">
                      <div className="flex items-center gap-2">
                        <a
                          href={top.official_portal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5] inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3 h-3 text-[#D95D24] dark:text-[#E86A33]" />
                        </a>

                        <button
                          type="button"
                          onClick={() => onOpenFinder(msg.response.query)}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#D95D24] dark:hover:text-[#E86A33] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>Full View</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTogglePacket(top)}
                        disabled={!inPacket && packetFull}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          inPacket
                            ? 'bg-[#15803D] text-white'
                            : packetFull
                            ? 'bg-[#F4F2EE] dark:bg-[#2A2D34] text-[#A1A1AA] cursor-not-allowed'
                            : 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#FB923C] border border-[#FED7AA] dark:border-[#4D2D1B] hover:bg-[#D95D24] hover:text-white'
                        }`}
                      >
                        {inPacket ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{inPacket ? 'In Packet' : 'Add to Packet'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 1-Tap Follow-Up Action Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleFollowUp(msg.id, 'documents', msg.response)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        msg.usedActions.includes('documents')
                          ? 'bg-[#F4F2EE] dark:bg-[#22252B] border-[#D4D0C8] dark:border-[#3F434C] text-[#52525B] dark:text-[#A1A1AA]'
                          : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[#18181B] dark:text-[#F4F4F5]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                      <span>Documents Needed</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFollowUp(msg.id, 'eligibility', msg.response)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        msg.usedActions.includes('eligibility')
                          ? 'bg-[#F4F2EE] dark:bg-[#22252B] border-[#D4D0C8] dark:border-[#3F434C] text-[#52525B] dark:text-[#A1A1AA]'
                          : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[#18181B] dark:text-[#F4F4F5]'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
                      <span>Check Eligibility</span>
                    </button>

                    {hasMore && (
                      <button
                        type="button"
                        onClick={() => handleFollowUp(msg.id, 'more', msg.response)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          msg.usedActions.includes('more')
                            ? 'bg-[#F4F2EE] dark:bg-[#22252B] border-[#D4D0C8] dark:border-[#3F434C] text-[#52525B] dark:text-[#A1A1AA]'
                            : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[#18181B] dark:text-[#F4F4F5]'
                        }`}
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                        <span>Show #2 &amp; #3 Matches</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={loadingSimilarForId === msg.id}
                      onClick={() => handleFollowUp(msg.id, 'similar', msg.response)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        msg.usedActions.includes('similar')
                          ? 'bg-[#F4F2EE] dark:bg-[#22252B] border-[#D4D0C8] dark:border-[#3F434C] text-[#52525B] dark:text-[#A1A1AA]'
                          : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[#18181B] dark:text-[#F4F4F5]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                      <span>{loadingSimilarForId === msg.id ? 'Finding...' : 'Similar Schemes'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'documents') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[94%] sm:max-w-[84%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    <FileText className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
                    <span>Documents Needed for {msg.scheme.title}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {msg.scheme.documents_required.map((doc, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] flex-shrink-0 mt-0.5" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          }

          if (msg.kind === 'eligibility') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[94%] sm:max-w-[84%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    <UserCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                    <span>Eligibility for {msg.scheme.title}</span>
                  </div>
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Target Group:</span> {msg.scheme.target_group}
                  </p>
                  <ul className="space-y-1.5">
                    {msg.scheme.eligibility_criteria.map((crit, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] flex-shrink-0 mt-0.5" />
                        <span>{crit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          }

          if (msg.kind === 'more_matches') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[95%] sm:max-w-[86%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-2.5">
                  <p className="text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    Next Closest Ranked Matches
                  </p>
                  <div className="space-y-2">
                    {msg.matches.map((m) => {
                      const inPkt = isInPacket(m.id);
                      const pktFull = packetSchemes.length >= 3;
                      return (
                        <div
                          key={m.id}
                          className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                              #{m.rank} {m.title}
                            </span>
                            <span className="text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums whitespace-nowrap">
                              {m.similarityPercent}% Match
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] line-clamp-2">
                            {m.benefit_summary}
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <a
                              href={m.official_portal}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-[#D95D24] dark:text-[#E86A33] hover:underline inline-flex items-center gap-1"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => onTogglePacket(m)}
                              disabled={!inPkt && pktFull}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                inPkt
                                  ? 'bg-[#15803D] text-white'
                                  : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] text-[#D95D24] dark:text-[#E86A33] hover:border-[#D95D24]'
                              }`}
                            >
                              {inPkt ? 'In Packet' : '+ Add to Packet'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'similar') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[95%] sm:max-w-[86%] rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                      Schemes Semantically Related to {msg.sourceScheme.title}
                    </span>
                    <span className="text-[10px] font-medium text-[#71717A] dark:text-[#A1A1AA] tabular-nums whitespace-nowrap">
                      0ms vector lookup
                    </span>
                  </div>
                  <div className="space-y-2">
                    {msg.similarData.similarSchemes.map((s) => (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#18181B] dark:text-[#F4F4F5] truncate">
                            {s.title}
                          </p>
                          <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                            {s.category} · {s.similarityPercent}% Vector Overlap
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => sendQuery(s.title)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[11px] font-bold text-[#D95D24] dark:text-[#E86A33] cursor-pointer flex-shrink-0"
                        >
                          Ask
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          if (msg.kind === 'error') {
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#FEF2F2] dark:bg-[#2A1515] border border-[#FECACA] dark:border-[#522525] px-4 py-2.5 text-xs text-[#B91C1C] dark:text-[#F87171]">
                  {msg.message}
                </div>
              </div>
            );
          }

          return null;
        })}

        {isSending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-sm bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] px-4 py-2.5 flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span className="w-3.5 h-3.5 border-2 border-[#D95D24]/30 border-t-[#D95D24] rounded-full animate-spin" />
              <span>Vectorizing in 2048d BharatGen Param 2 space...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Pinned Bottom Quick Chips + Voice/Text Input Composer */}
      <div className="flex-shrink-0 border-t border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] px-3 sm:px-4 py-2.5 space-y-2">
        {/* Horizontal Quick Regional Prompt Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {REGIONAL_PROMPTS.map((p) => (
            <button
              key={p.langLabel}
              type="button"
              onClick={() => sendQuery(p.query)}
              disabled={isSending}
              className="flex-shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] text-[11px] font-semibold text-[#3F3F46] dark:text-[#D4D4D8] hover:text-[#D95D24] dark:hover:text-[#E86A33] whitespace-nowrap cursor-pointer transition-colors"
            >
              <span className="font-bold text-[#D95D24] dark:text-[#E86A33] mr-1">{p.langLabel}</span>
              <span>{p.shortLabel}</span>
            </button>
          ))}
        </div>

        {voiceError && (
          <p className="text-[11px] text-[#B45309] dark:text-[#FBBF24] font-medium px-1">
            {voiceError}
          </p>
        )}

        {/* Composer Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(inputText);
          }}
          className="flex items-center gap-1.5 sm:gap-2"
        >
          <select
            aria-label="Voice input language"
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            disabled={isListening}
            className="min-h-[44px] px-2 py-1 rounded-xl bg-[#F8F7F4] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] text-[11px] font-semibold text-[#3F3F46] dark:text-[#D4D4D8] focus:outline-none focus:border-[#D95D24] cursor-pointer flex-shrink-0"
          >
            {VOICE_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={isListening ? 'Stop voice input' : 'Speak query'}
            title={speechSupported ? 'Speak in selected language' : 'SpeechRecognition unavailable'}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer flex-shrink-0 ${
              isListening
                ? 'bg-[#D95D24] dark:bg-[#E86A33] border-[#D95D24] text-white animate-pulse'
                : 'bg-[#F8F7F4] dark:bg-[#111215] border-[#E5E2DC] dark:border-[#2A2D34] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#D95D24] dark:hover:text-[#E86A33]'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening ? 'Listening... speak your need' : 'Ask in Hindi, Gujarati, Tamil, Hinglish...'
            }
            className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl bg-[#F8F7F4] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33] text-base sm:text-sm text-[#18181B] dark:text-[#F4F4F5] placeholder-[#A1A1AA] dark:placeholder-[#71717A]"
          />

          <button
            type="submit"
            disabled={isSending || !inputText.trim()}
            aria-label="Send message"
            className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#D95D24] hover:bg-[#C24E19] dark:bg-[#E86A33] dark:hover:bg-[#D95D24] text-white flex items-center justify-center disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
