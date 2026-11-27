import {
  ArrowLeft,
  BookOpen,
  Home,
  Mic,
  MicOff,
  SendHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import cardBoardroomImg from '../assets/images/card_boardroom_governance_1795746396342.jpg';
import cardCapitalImg from '../assets/images/card_capital_bonds_1795746397040.jpg';
import cardLegalSigningImg from '../assets/images/card_legal_signing_1795746396341.jpg';
import cardValuationImg from '../assets/images/card_valuation_assets_1795746396348.jpg';
import heroBgImg from '../assets/images/hero_ceh_clean_1795746430869.jpg';
import type { ChatMessage, LegalAmendment } from '../types/legal';
import { AmendmentReplyCard } from './AmendmentReplyCard';
import { CehLogo } from './CehLogo';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  speakingId: string | null;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  onClearChat: () => void;
  onSubmitQuery: (query: string) => void;
  onSelectArticleById: (id: string) => void;
  onSpeak: (amendment: LegalAmendment) => void;
  onStopSpeak: () => void;
  onOpenComparisonTab: () => void;
  onOpenConferenceTab: () => void;
}

const FEATURED_PILLARS = [
  {
    id: '26',
    title: 'تقييم الحصص العينية',
    subtitle: 'مادة (26) — التقدير التفصيلي',
    image: cardValuationImg,
  },
  {
    id: '299',
    title: 'تحويل المنشأة الفردية',
    subtitle: 'مادة (299) — تغيير الشكل القانوني',
    image: cardLegalSigningImg,
  },
  {
    id: '201',
    title: 'الجمعيات والتصويت الإلكتروني',
    subtitle: 'مادة (201) — الانعقاد عن بُعد',
    image: cardBoardroomImg,
  },
  {
    id: '163',
    title: 'إصدار السندات ورأس المال',
    subtitle: 'مادة (163) — ضوابط الإصدار',
    image: cardCapitalImg,
  },
];

const QUICK_PROMPTS = [
  { id: '26', label: 'مادة 26 — الحصص العينية والتقييم' },
  { id: '299', label: 'مادة 299 — تحويل المنشأة الفردية' },
  { id: '201', label: 'مادة 201 — دعوة الجمعية العامة' },
  { id: '163', label: 'مادة 163 — إصدار السندات' },
  { id: 'annex6', label: 'الملحق رقم 6 — ضوابط التقييم' },
  { id: 'conf_summary', label: 'ملخص المؤتمر الصحفي' },
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function ChatWorkspace({
  messages,
  speakingId,
  autoSpeak,
  onToggleAutoSpeak,
  onClearChat,
  onSubmitQuery,
  onSelectArticleById,
  onSpeak,
  onStopSpeak,
  onOpenComparisonTab,
  onOpenConferenceTab,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestTurnRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (messages.length > 1) {
      latestTurnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [messages.length]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSubmitQuery(trimmed);
    setInput('');
  };

  const handleFocusSearch = () => {
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => inputRef.current?.focus(), 220);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceNotice('البحث الصوتي غير مدعوم في هذا المتصفح، يمكنك الكتابة مباشرة.');
      window.setTimeout(() => setVoiceNotice(null), 4000);
      return;
    }

    try {
      const rec = new Recognition();
      rec.lang = 'ar-EG';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput(transcript);
          onSubmitQuery(transcript);
          setInput('');
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNotice('تعذر التقاط الصوت؛ تأكد من السماح للميكروفون أو اكتب سؤالك.');
        window.setTimeout(() => setVoiceNotice(null), 4000);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-76px)] flex-col bg-white">
      {/* Workspace Utility Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E1EBF3] bg-[#F4F7FA] px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-[#4E6275]">
          <BookOpen className="h-4 w-4 text-[#2B4F6C]" />
          <span className="font-display font-bold text-[#161E26]">
            المساعد القانوني المقارن
          </span>
          <span className="hidden text-[#C5D6E6] sm:inline">·</span>
          <span className="hidden text-[#4E6275] sm:inline">
            قرار وزير الاستثمار 457 لسنة 2026 مقارنة بقرار 96 لسنة 1982
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoSpeak}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors ${
              autoSpeak
                ? 'border-[#2B4F6C] bg-[#2B4F6C] text-white'
                : 'border-[#D8E4EF] bg-white text-[#2B4F6C] hover:border-[#5A93BE] hover:bg-[#EBF3FA]'
            }`}
          >
            {autoSpeak ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>القراءة التلقائية: مفعلة</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>قراءة تلقائية</span>
              </>
            )}
          </button>

          {messages.length > 1 && (
            <button
              type="button"
              data-testid="back-home-btn"
              onClick={onClearChat}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#5A93BE] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#2B4F6C]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>العودة للرئيسية</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Stream */}
      <div className="flex-1" data-testid="chat-stream">
        {messages.map((msg) => {
          if (msg.isWelcome) {
            return (
              <div key={msg.id} className="w-full">
                {/* Prestigious mrf.sa-Style Corporate Hero with Original CEH Logo */}
                <section className="relative overflow-hidden bg-[#162738]">
                  <img
                    src={heroBgImg}
                    alt="مقر استشارات قانونية حديث"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-[#122231]/95 via-[#1C354D]/84 to-[#2B4F6C]/58" />

                  <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
                    <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                      {/* Prominent Official CEH Seal in Hero */}
                      <div className="shrink-0 rounded-full bg-white p-1.5 shadow-xl ring-4 ring-[#8FC3E8]/45">
                        <CehLogo size={108} className="block" />
                      </div>

                      <div className="max-w-2xl">
                        <p className="font-display text-sm font-semibold tracking-wide text-[#9FD0F2]">
                          بيت الخبرة الاستشاري — د. صلاح الشرقاوي ومشاركوه (CEH)
                        </p>
                        <h1 className="font-display mt-2 text-2xl font-extrabold leading-snug text-white sm:text-4xl [text-wrap:balance]">
                          المرجع المقارن لتعديلات اللائحة التنفيذية لقانون الشركات 159 لسنة 1981
                        </h1>
                        <p className="mt-3 text-sm leading-7 text-[#DDEAF5] sm:text-base">
                          استعرض النص القانوني الكامل قبل التعديل (قرار 96 لسنة 1982) وبعد التعديل
                          (قرار وزير الاستثمار رقم 457 لسنة 2026) مع أبرز التغييرات العملية وتعليقات
                          المؤتمر الصحفي.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={handleFocusSearch}
                            className="font-display inline-flex h-11 items-center gap-2 rounded-md bg-[#5A93BE] px-6 text-sm font-bold text-white transition-colors hover:bg-[#3E6888]"
                          >
                            <span>ابحث في المواد الآن</span>
                            <ArrowLeft className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={onOpenComparisonTab}
                            className="font-display inline-flex h-11 items-center rounded-md border border-white/40 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                          >
                            استعراض الجدول الشامل
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Clean Key Legal Metrics Strip (unboxed, hairline-divided) */}
                <section className="border-b border-[#E1EBF3] bg-[#F4F7FA]">
                  <dl className="mx-auto grid max-w-5xl grid-cols-2 divide-y divide-[#D8E4EF] px-5 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-y-0 sm:px-8">
                    <div className="py-5 sm:px-5 sm:first:pr-0">
                      <dt className="text-xs font-medium text-[#4E6275]">المواد المستبدلة</dt>
                      <dd className="font-display mt-1 text-lg font-extrabold text-[#2B4F6C] tabular-nums">
                        34 مادة
                      </dd>
                    </div>
                    <div className="py-5 pr-4 sm:px-5">
                      <dt className="text-xs font-medium text-[#4E6275]">مستحدث بالقرار</dt>
                      <dd className="font-display mt-1 text-lg font-extrabold text-[#2B4F6C] tabular-nums">
                        م 203 مكررًا + ملحق 6
                      </dd>
                    </div>
                    <div className="py-5 sm:px-5">
                      <dt className="text-xs font-medium text-[#4E6275]">النصوص الملغاة</dt>
                      <dd className="font-display mt-1 text-lg font-extrabold text-[#2B4F6C] tabular-nums">
                        م 11 و49–58 وملحق 3
                      </dd>
                    </div>
                    <div className="py-5 pr-4 sm:px-5 sm:last:pl-0">
                      <dt className="text-xs font-medium text-[#4E6275]">تاريخ العمل بالقرار</dt>
                      <dd className="font-display mt-1 text-lg font-extrabold text-[#2B4F6C] tabular-nums">
                        26 نوفمبر 2026
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Signature mrf.sa Curved-Arch Featured Amendments Showcase */}
                <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-extrabold text-[#161E26] sm:text-3xl">
                      أبرز محاور التعديلات
                    </h2>
                    <p className="mt-2 text-sm text-[#4E6275]">
                      اختر أي محور لاستعراض المقارنة الكاملة قبل التعديل وبعد التعديل مباشرة
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {FEATURED_PILLARS.map((pillar) => (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => onSelectArticleById(pillar.id)}
                        className="group flex flex-col text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5A93BE]"
                      >
                        {/* Signature mrf.sa Single-Corner Arch Card with Delicate Inset Frame */}
                        <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-tl-[64px] bg-[#EBF2F8]">
                          <img
                            src={pillar.image}
                            alt={pillar.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#162738]/65 via-[#2B4F6C]/15 to-transparent transition-opacity group-hover:from-[#162738]/75" />
                          {/* Delicate inset architectural frame matching mrf.sa */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 rounded-tl-[52px] border border-white/60 transition-colors group-hover:border-[#8FC3E8]"
                          />
                        </div>

                        <h3 className="font-display mt-3.5 text-base font-bold text-[#161E26] transition-colors group-hover:text-[#2B4F6C]">
                          {pillar.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#5A93BE]">
                          {pillar.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Secondary Quick Links + Dual Action Buttons (mrf.sa layout) */}
                  <div className="mt-8 border-t border-[#E1EBF3] pt-6">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {QUICK_PROMPTS.slice(4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectArticleById(item.id)}
                          className="rounded-md border border-[#D8E4EF] bg-[#F4F7FA] px-3.5 py-2 text-xs font-semibold text-[#2B4F6C] transition-colors hover:border-[#5A93BE] hover:bg-[#EBF3FA]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={onOpenComparisonTab}
                        className="font-display inline-flex h-11 items-center justify-center rounded-md bg-[#2B4F6C] px-7 text-sm font-bold text-white transition-colors hover:bg-[#1D3950]"
                      >
                        جميع المواد المعدلة (42)
                      </button>
                      <button
                        type="button"
                        onClick={onOpenConferenceTab}
                        className="font-display inline-flex h-11 items-center justify-center rounded-md border border-[#161E26] bg-white px-7 text-sm font-bold text-[#161E26] transition-colors hover:bg-[#F4F7FA]"
                      >
                        تعليقات المؤتمر الصحفي
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            );
          }

          if (msg.role === 'user') {
            const isLatestTurn = msg.id === messages[messages.length - 2]?.id;
            return (
              <div
                key={msg.id}
                ref={isLatestTurn ? latestTurnRef : undefined}
                className="mx-auto flex max-w-4xl scroll-mt-28 justify-start px-4 pt-6 sm:px-6 lg:px-8 md:scroll-mt-24"
              >
                <div className="max-w-2xl rounded-lg bg-[#2B4F6C] px-4 py-3 text-sm font-medium text-white">
                  <div className="mb-0.5 text-[11px] text-[#B7DAF2] tabular-nums">
                    استفسارك · {msg.timestamp}
                  </div>
                  <div>{msg.queryText}</div>
                </div>
              </div>
            );
          }

          if (msg.notFoundArticle) {
            return (
              <div
                key={msg.id}
                className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8"
              >
                <div
                  data-testid="not-amended-notice"
                  className="rounded-lg border border-[#D8E4EF] bg-[#F4F7FA] p-5"
                >
                  <div className="text-xs font-semibold text-[#5A93BE] tabular-nums">
                    المساعد القانوني · {msg.timestamp}
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-[#161E26]">
                    المادة ({msg.notFoundArticle}) لم يطرأ عليها تعديل بقرار 457 لسنة 2026
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#3A4D5F]">
                    لا تندرج المادة ({msg.notFoundArticle}) ضمن المواد الـ 34 المستبدلة، ولا ضمن النصوص المستحدثة
                    أو الملغاة بموجب قرار وزير الاستثمار والتجارة الخارجية رقم 457 لسنة 2026، ومن ثم تظل سارية
                    بنصها الوارد في اللائحة التنفيذية الصادرة بقرار 96 لسنة 1982 وتعديلاتها السابقة.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={onOpenComparisonTab}
                      className="rounded-md bg-[#2B4F6C] px-3.5 py-2 font-semibold text-white hover:bg-[#1D3950]"
                    >
                      تصفح جدول جميع المواد المعدلة
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectArticleById('conf_summary')}
                      className="rounded-md border border-[#D8E4EF] bg-white px-3.5 py-2 font-semibold text-[#2B4F6C] hover:border-[#5A93BE]"
                    >
                      عرض ملخص المؤتمر الصحفي
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (msg.isGeneralSummary) {
            return (
              <div
                key={msg.id}
                className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8"
              >
                <div className="rounded-lg border border-[#D8E4EF] bg-[#F4F7FA] p-5">
                  <div className="text-xs font-semibold text-[#5A93BE] tabular-nums">
                    المساعد القانوني · {msg.timestamp}
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-[#161E26]">
                    لم يتم تحديد مادة بعينها في الاستفسار
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#3A4D5F]">
                    يمكنك كتابة رقم المادة مباشرة (مثل: <strong className="tabular-nums text-[#2B4F6C]">مادة 26</strong> أو{' '}
                    <strong className="tabular-nums text-[#2B4F6C]">مادة 299</strong> أو{' '}
                    <strong className="tabular-nums text-[#2B4F6C]">مادة 201</strong>)
                    أو كتابة مصطلح قانوني مثل: الحصص العينية، السندات، تحويل المنشأة الفردية، الأسهم الممتازة،
                    عقود التمويل القابلة للتحويل، أو اتفاقيات المساهمين.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUICK_PROMPTS.slice(0, 4).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSelectArticleById(q.id)}
                        className="rounded-md border border-[#D8E4EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#2B4F6C] hover:border-[#5A93BE] hover:bg-[#EBF3FA]"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className="mx-auto max-w-4xl space-y-4 px-4 py-4 sm:px-6 lg:px-8"
            >
              {msg.amendments && msg.amendments.length > 1 && (
                <div className="text-xs font-semibold text-[#4E6275] tabular-nums">
                  تم العثور على {msg.amendments.length} بنود مطابقة للاستفسار · {msg.timestamp}
                </div>
              )}
              {msg.amendments?.map((item) => (
                <AmendmentReplyCard
                  key={`${msg.id}-${item.id}`}
                  amendment={item}
                  isSpeaking={speakingId === item.id}
                  onSpeak={onSpeak}
                  onStopSpeak={onStopSpeak}
                  onOpenConferenceTab={onOpenConferenceTab}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* Bottom Sticky Query Composer */}
      <div className="no-print sticky bottom-0 z-20 border-t border-[#D8E4EF] bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-6">
        <div className="mx-auto max-w-4xl">
          {voiceNotice && (
            <div className="mb-2 text-xs font-medium text-amber-800">
              {voiceNotice}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleVoice}
              title="بحث صوتي باللغة العربية"
              aria-label={isListening ? 'إيقاف البحث الصوتي' : 'تفعيل البحث الصوتي'}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition-colors ${
                isListening
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-[#D8E4EF] bg-[#F4F7FA] text-[#2B4F6C] hover:border-[#5A93BE] hover:bg-[#EBF3FA]'
              }`}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={200}
              onChange={(e) => setInput(e.target.value)}
              data-testid="chat-input"
              placeholder="اسأل برقم المادة أو الموضوع (مثال: مادة 26، مادة 299، السندات، الملحق 6)..."
              aria-label="اكتب رقم المادة أو سؤالك القانوني"
              className="h-11 min-w-0 flex-1 rounded-md border border-[#C9D9E8] bg-white px-4 text-sm text-[#161E26] placeholder:text-[#7A8E9F] focus:border-[#2B4F6C] focus:outline-none"
            />

            <button
              type="submit"
              data-testid="chat-submit"
              className="font-display inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-[#2B4F6C] px-5 text-sm font-bold text-white transition-colors hover:bg-[#1D3950]"
            >
              <SendHorizontal className="h-4 w-4 rotate-180" />
              <span className="hidden sm:inline">عرض المقارنة</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
