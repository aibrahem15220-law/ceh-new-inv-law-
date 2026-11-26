import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { ArticleSidebar } from './components/ArticleSidebar';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ComparisonMatrix } from './components/ComparisonMatrix';
import { ConferenceView } from './components/ConferenceView';
import { Header } from './components/Header';
import { AMENDMENTS } from './data/amendments';
import type {
  ActiveTab,
  AmendmentCategory,
  ChatMessage,
  LegalAmendment,
} from './types/legal';
import {
  buildInteractiveArabicChunks,
  selectBestArabicFemaleVoice,
} from './utils/arabicSpeech';
import { filterAmendments, searchAmendments } from './utils/legalSearch';

function formatTime(): string {
  try {
    return new Date().toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    postNumber: 0,
    role: 'assistant',
    timestamp: formatTime(),
    isWelcome: true,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('assistant');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [sidebarCategory, setSidebarCategory] = useState<AmendmentCategory>('all');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const postCounterRef = useRef(1);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speechSessionRef = useRef(0);

  const filteredSidebarAmendments = useMemo(
    () => filterAmendments(AMENDMENTS, sidebarCategory, sidebarSearch),
    [sidebarCategory, sidebarSearch]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const available = synth.getVoices();
      if (available.length > 0) {
        voicesRef.current = available;
      }
    };

    syncVoices();
    synth.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', syncVoices);
      speechSessionRef.current += 1;
      synth.cancel();
    };
  }, []);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speakAmendment = useCallback((item: LegalAmendment) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('المتصفح الحالي لا يدعم القراءة الصوتية المباشرة.');
      return;
    }

    const synth = window.speechSynthesis;
    speechSessionRef.current += 1;
    const sessionId = speechSessionRef.current;
    synth.cancel();

    const liveVoices = synth.getVoices();
    if (liveVoices.length > 0) {
      voicesRef.current = liveVoices;
    }

    const femaleArabicVoice = selectBestArabicFemaleVoice(voicesRef.current);
    if (!femaleArabicVoice) {
      setSpeakingId(null);
      setSpeechNotice(
        'لا توجد حزمة صوت عربي مثبتة على هذا المتصفح حاليًا (ولذلك تم إيقاف القراءة حتى لا ينطق بالإنجليزية). لأفضل صوت نسائي عربي طبيعي ومتفاعل، يُنصح بفتح الموقع عبر متصفح Microsoft Edge (صوت Salma المصري الطبيعي) أو تثبيت حزمة الصوت العربي من إعدادات الجهاز.'
      );
      return;
    }

    setSpeechNotice(null);
    const chunks = buildInteractiveArabicChunks(item);
    if (chunks.length === 0) {
      setSpeakingId(null);
      return;
    }

    setSpeakingId(item.id);

    const speakChunk = (index: number) => {
      if (speechSessionRef.current !== sessionId) {
        return;
      }
      if (index >= chunks.length) {
        setSpeakingId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.voice = femaleArabicVoice;
      utterance.lang = femaleArabicVoice.lang || 'ar-EG';
      utterance.rate = 0.96;
      utterance.pitch = 1.06;

      utterance.onend = () => {
        if (speechSessionRef.current === sessionId) {
          speakChunk(index + 1);
        }
      };
      utterance.onerror = () => {
        if (speechSessionRef.current === sessionId) {
          setSpeakingId(null);
        }
      };

      synth.speak(utterance);
    };

    speakChunk(0);
  }, []);

  const handleTabChange = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const pushArticleComparison = useCallback(
    (item: LegalAmendment, queryDisplay?: string) => {
      stopSpeech();
      const ts = formatTime();
      const userPostNum = postCounterRef.current++;
      const assistantPostNum = postCounterRef.current++;

      const userMsg: ChatMessage = {
        id: `u-${userPostNum}`,
        postNumber: userPostNum,
        role: 'user',
        timestamp: ts,
        queryText: queryDisplay ?? `عرض ${item.title} (قبل التعديل وبعد التعديل)`,
      };

      const assistantMsg: ChatMessage = {
        id: `a-${assistantPostNum}`,
        postNumber: assistantPostNum,
        role: 'assistant',
        timestamp: ts,
        amendments: [item],
      };

      setSelectedArticleId(item.id);
      setActiveTab('assistant');
      setMessages((prev) => [...prev, userMsg, assistantMsg]);

      // Sync deep-link query param so copied links open the exact article
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('article', item.id);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore history restrictions in sandboxed environments
      }

      if (autoSpeak) {
        speakAmendment(item);
      }
    },
    [autoSpeak, speakAmendment, stopSpeech]
  );

  // Support opening a specific article directly via ?article=<id>
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const articleParam = params.get('article');
      if (articleParam) {
        const matched = AMENDMENTS.find((a) => a.id === articleParam);
        if (matched) {
          pushArticleComparison(matched);
        }
      }
    } catch {
      // Ignore URL parsing issues
    }
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmitQuery = useCallback(
    (rawQuery: string) => {
      stopSpeech();
      const ts = formatTime();
      const result = searchAmendments(rawQuery, AMENDMENTS);
      const userPostNum = postCounterRef.current++;
      const assistantPostNum = postCounterRef.current++;

      const userMsg: ChatMessage = {
        id: `u-${userPostNum}`,
        postNumber: userPostNum,
        role: 'user',
        timestamp: ts,
        queryText: rawQuery,
      };

      let assistantMsg: ChatMessage;
      if (result.kind === 'matches') {
        setSelectedArticleId(result.items[0].id);
        assistantMsg = {
          id: `a-${assistantPostNum}`,
          postNumber: assistantPostNum,
          role: 'assistant',
          timestamp: ts,
          amendments: result.items,
        };
        if (autoSpeak && result.items.length > 0) {
          speakAmendment(result.items[0]);
        }
      } else if (result.kind === 'not_amended') {
        assistantMsg = {
          id: `a-${assistantPostNum}`,
          postNumber: assistantPostNum,
          role: 'assistant',
          timestamp: ts,
          notFoundArticle: result.articleNumber,
        };
      } else {
        assistantMsg = {
          id: `a-${assistantPostNum}`,
          postNumber: assistantPostNum,
          role: 'assistant',
          timestamp: ts,
          isGeneralSummary: true,
        };
      }

      setActiveTab('assistant');
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
    },
    [autoSpeak, speakAmendment, stopSpeech]
  );

  const handleSelectArticleById = useCallback(
    (id: string) => {
      const item = AMENDMENTS.find((a) => a.id === id);
      if (item) {
        pushArticleComparison(item);
      }
    },
    [pushArticleComparison]
  );

  const handleGoHome = useCallback(() => {
    stopSpeech();
    setActiveTab('assistant');
    setSelectedArticleId(null);
    setSidebarCategory('all');
    setSidebarSearch('');
    setMobileSidebarOpen(false);
    setMessages([createWelcomeMessage()]);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('article');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stopSpeech]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f5f7fa] text-[#102033]">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onGoHome={handleGoHome}
        onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      {speechNotice && (
        <div
          role="status"
          data-testid="speech-notice"
          className="no-print border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-amber-950"
        >
          <div className="mx-auto flex max-w-[1440px] items-start justify-between gap-3">
            <div className="flex items-start gap-2 text-xs leading-6 font-medium">
              <Volume2 className="mt-1 h-4 w-4 shrink-0 text-amber-700" />
              <span>{speechNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSpeechNotice(null)}
              aria-label="إغلاق التنبيه"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-amber-800 hover:bg-amber-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        <ArticleSidebar
          amendments={filteredSidebarAmendments}
          totalCount={AMENDMENTS.length}
          selectedId={selectedArticleId}
          category={sidebarCategory}
          searchTerm={sidebarSearch}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onCategoryChange={setSidebarCategory}
          onSearchChange={setSidebarSearch}
          onSelectArticle={(item) => pushArticleComparison(item)}
        />

        <main className="min-w-0 flex-1">
          {activeTab === 'assistant' && (
            <ChatWorkspace
              messages={messages}
              speakingId={speakingId}
              autoSpeak={autoSpeak}
              onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
              onClearChat={handleGoHome}
              onSubmitQuery={handleSubmitQuery}
              onSelectArticleById={handleSelectArticleById}
              onSpeak={speakAmendment}
              onStopSpeak={stopSpeech}
              onOpenComparisonTab={() => handleTabChange('comparison')}
              onOpenConferenceTab={() => handleTabChange('conference')}
            />
          )}

          {activeTab === 'comparison' && (
            <ComparisonMatrix
              amendments={AMENDMENTS}
              onOpenInAssistant={(item) => pushArticleComparison(item)}
            />
          )}

          {activeTab === 'conference' && (
            <ConferenceView onSelectArticleById={handleSelectArticleById} />
          )}
        </main>
      </div>

      <footer
        data-testid="app-footer"
        className="border-t border-slate-200 bg-white px-4 py-5 text-center"
      >
        <div className="mx-auto max-w-[1440px] space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            بيت الخبرة الاستشاري (CEH) — المرجع المقارن لتعديلات اللائحة التنفيذية لقانون الشركات 159 لسنة 1981
          </p>
          <div dir="ltr" className="pt-0.5">
            <p className="text-sm font-semibold tracking-wide text-[#102742]">
              Designed by Abdelrhman Ibrahem
            </p>
            <p className="text-xs font-medium tracking-wider text-slate-500 uppercase">
              Junior Legal Associate
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
