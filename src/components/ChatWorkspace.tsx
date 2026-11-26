import {
  BookOpen,
  Download,
  Home,
  Mic,
  MicOff,
  PlayCircle,
  SendHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, LegalAmendment } from '../types/legal';
import { AmendmentReplyCard } from './AmendmentReplyCard';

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
  const [showDemoModal, setShowDemoModal] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestTurnRef = useRef<HTMLDivElement | null>(null);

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
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Workspace Utility Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <BookOpen className="h-4 w-4 text-[#2c5d8a]" />
          <span className="font-semibold text-[#102742]">المساعد القانوني المقارن</span>
          <span className="hidden text-slate-300 sm:inline">·</span>
          <span className="hidden text-slate-500 sm:inline">
            يعرض كل رد نص المادة قبل التعديل وبعد التعديل وتعليقات المؤتمر
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="open-demo-video-btn"
            onClick={() => setShowDemoModal(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-[#102742] transition-colors hover:border-[#2c5d8a] hover:bg-[#edf3f9]"
          >
            <PlayCircle className="h-3.5 w-3.5 text-[#2c5d8a]" />
            <span>فيديو تعريفي (دقيقة)</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoSpeak}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors ${
              autoSpeak
                ? 'border-[#102742] bg-[#102742] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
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
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#102742] bg-[#102742] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#193a61]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>العودة للرئيسية</span>
            </button>
          )}
        </div>
      </div>

      {/* 1-Minute Walkthrough Video Modal */}
      {showDemoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="فيديو تعريفي لطريقة استخدام الموقع"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#fafbfd] px-4 py-3">
              <div>
                <h2 className="font-display text-sm font-bold text-[#102742] sm:text-base">
                  فيديو تعريفي لطريقة التعامل على الموقع (دقيقة واحدة)
                </h2>
                <p className="text-xs text-slate-500">
                  شرح عملي للبحث بالمواد ومقارنة قبل وبعد التعديل وجدول المقارنة وتعليقات المؤتمر
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                aria-label="إغلاق نافذة الفيديو"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-slate-950">
              <video
                src="./ceh-law-159-demo.mp4"
                controls
                playsInline
                autoPlay
                data-testid="demo-video-player"
                className="aspect-video w-full"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3">
              <span className="text-xs text-slate-500">
                صيغة MP4 (حجم 2.3 ميجابايت) — جاهز للمشاركة عبر واتساب أو Google Drive
              </span>
              <a
                href="./ceh-law-159-demo.mp4"
                download="ceh-law-159-demo.mp4"
                data-testid="download-demo-video-btn"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#102742] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#193a61]"
              >
                <Download className="h-4 w-4" />
                <span>تحميل الفيديو (MP4)</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Message Stream */}
      <div
        className="flex-1 px-4 py-6 sm:px-6 lg:px-8"
        data-testid="chat-stream"
      >
        <div className="mx-auto max-w-4xl space-y-6">
          {messages.map((msg) => {
            if (msg.isWelcome) {
              return (
                <section
                  key={msg.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#2c5d8a]">
                        بيت الخبرة الاستشاري — د. صلاح الشرقاوي ومشاركوه (CEH)
                      </p>
                      <h1 className="font-display mt-1 text-xl font-bold leading-snug text-[#102742] sm:text-2xl">
                        المرجع المقارن لتعديلات اللائحة التنفيذية لقانون الشركات 159 لسنة 1981
                      </h1>
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      قرار وزير الاستثمار 457 لسنة 2026
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-700">
                    اختر أي مادة من الفهرس الجانبي أو اكتب رقم المادة أو موضوع الاستفسار بالأسفل ليظهر لك
                    النص القانوني الكامل <strong className="text-[#8c2d2d]">قبل التعديل</strong> (قرار 96 لسنة 1982)
                    ومقابله <strong className="text-[#14593c]">بعد التعديل</strong> (قرار 457 لسنة 2026) مع أبرز أوجه التغيير
                    وتعليقات المؤتمر الصحفي.
                  </p>

                  {/* Factual Legal Index Summary Strip (unboxed, hairline-divided) */}
                  <dl className="mt-5 grid grid-cols-2 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
                    <div className="py-3 sm:px-4 sm:first:pr-0">
                      <dt className="text-[11px] font-medium text-slate-500">المواد المستبدلة</dt>
                      <dd className="font-display mt-0.5 text-base font-bold text-[#102742] tabular-nums">
                        34 مادة
                      </dd>
                    </div>
                    <div className="py-3 pr-3 sm:px-4">
                      <dt className="text-[11px] font-medium text-slate-500">مستحدث بالقرار</dt>
                      <dd className="font-display mt-0.5 text-base font-bold text-[#102742] tabular-nums">
                        م 203 مكررًا + ملحق 6
                      </dd>
                    </div>
                    <div className="py-3 sm:px-4">
                      <dt className="text-[11px] font-medium text-slate-500">النصوص الملغاة</dt>
                      <dd className="font-display mt-0.5 text-base font-bold text-[#102742] tabular-nums">
                        م 11 و49–58 وملحق 3
                      </dd>
                    </div>
                    <div className="py-3 pr-3 sm:px-4 sm:last:pl-0">
                      <dt className="text-[11px] font-medium text-slate-500">تاريخ العمل بالقرار</dt>
                      <dd className="font-display mt-0.5 text-base font-bold text-[#102742] tabular-nums">
                        26 نوفمبر 2026
                      </dd>
                    </div>
                  </dl>

                  {/* Quick-Start Articles */}
                  <div className="mt-5">
                    <div className="text-xs font-bold text-slate-600">
                      أبرز التعديلات للبدء السريع:
                    </div>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {QUICK_PROMPTS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectArticleById(item.id)}
                          className="rounded-md border border-slate-200 bg-[#f9fafc] px-3 py-2 text-right text-xs font-semibold text-[#102742] transition-colors hover:border-[#2c5d8a] hover:bg-[#edf3f9]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            if (msg.role === 'user') {
              const isLatestTurn = msg.id === messages[messages.length - 2]?.id;
              return (
                <div
                  key={msg.id}
                  ref={isLatestTurn ? latestTurnRef : undefined}
                  className="flex scroll-mt-28 justify-start md:scroll-mt-20"
                >
                  <div className="max-w-2xl rounded-lg bg-[#102742] px-4 py-2.5 text-sm font-medium text-white">
                    <div className="mb-0.5 text-[11px] text-slate-300 tabular-nums">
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
                  data-testid="not-amended-notice"
                  className="rounded-lg border border-slate-200 bg-white p-5"
                >
                  <div className="text-xs font-semibold text-slate-500 tabular-nums">
                    المساعد القانوني · {msg.timestamp}
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-[#102742]">
                    المادة ({msg.notFoundArticle}) لم يطرأ عليها تعديل بقرار 457 لسنة 2026
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    لا تندرج المادة ({msg.notFoundArticle}) ضمن المواد الـ 34 المستبدلة، ولا ضمن النصوص المستحدثة
                    أو الملغاة بموجب قرار وزير الاستثمار والتجارة الخارجية رقم 457 لسنة 2026، ومن ثم تظل سارية
                    بنصها الوارد في اللائحة التنفيذية الصادرة بقرار 96 لسنة 1982 وتعديلاتها السابقة.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={onOpenComparisonTab}
                      className="rounded-md bg-[#102742] px-3 py-1.5 font-semibold text-white hover:bg-[#193a61]"
                    >
                      تصفح جدول جميع المواد المعدلة
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectArticleById('conf_summary')}
                      className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#102742] hover:bg-slate-50"
                    >
                      عرض ملخص المؤتمر الصحفي
                    </button>
                  </div>
                </div>
              );
            }

            if (msg.isGeneralSummary) {
              return (
                <div
                  key={msg.id}
                  className="rounded-lg border border-slate-200 bg-white p-5"
                >
                  <div className="text-xs font-semibold text-slate-500 tabular-nums">
                    المساعد القانوني · {msg.timestamp}
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold text-[#102742]">
                    لم يتم تحديد مادة بعينها في الاستفسار
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    يمكنك كتابة رقم المادة مباشرة (مثل: <strong className="tabular-nums">مادة 26</strong> أو{' '}
                    <strong className="tabular-nums">مادة 299</strong> أو <strong className="tabular-nums">مادة 201</strong>)
                    أو كتابة مصطلح قانوني مثل: الحصص العينية، السندات، تحويل المنشأة الفردية، الأسهم الممتازة،
                    عقود التمويل القابلة للتحويل، أو اتفاقيات المساهمين.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {QUICK_PROMPTS.slice(0, 4).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onSelectArticleById(q.id)}
                        className="rounded-md border border-slate-200 bg-[#f9fafc] px-3 py-1.5 text-xs font-semibold text-[#102742] hover:border-[#2c5d8a] hover:bg-[#edf3f9]"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-4">
                {msg.amendments && msg.amendments.length > 1 && (
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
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
      </div>

      {/* Bottom Sticky Query Composer */}
      <div className="no-print sticky bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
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
                  : 'border-slate-200 bg-[#f8fafc] text-slate-600 hover:bg-slate-100 hover:text-[#102742]'
              }`}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              data-testid="chat-input"
              placeholder="اسأل برقم المادة أو الموضوع (مثال: مادة 26، مادة 299، السندات، الملحق 6)..."
              aria-label="اكتب رقم المادة أو سؤالك القانوني"
              className="h-11 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3.5 text-sm text-[#102033] placeholder:text-slate-400 focus:border-[#102742] focus:outline-none"
            />

            <button
              type="submit"
              data-testid="chat-submit"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-[#102742] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#193a61]"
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
