import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

  const postCounterRef = useRef(1);

  const filteredSidebarAmendments = useMemo(
    () => filterAmendments(AMENDMENTS, sidebarCategory, sidebarSearch),
    [sidebarCategory, sidebarSearch]
  );

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speakAmendment = useCallback(
    (item: LegalAmendment) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      window.speechSynthesis.cancel();
      const speechText = [
        item.title,
        'قبل التعديل:',
        item.beforeText,
        'بعد التعديل:',
        item.afterText,
        item.conferenceComment ? `تعليقات المؤتمر: ${item.conferenceComment}` : '',
      ]
        .filter(Boolean)
        .join(' . ');

      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.lang = 'ar-EG';
      utterance.rate = 0.98;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);

      setSpeakingId(item.id);
      window.speechSynthesis.speak(utterance);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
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
    <div className="min-h-screen overflow-x-clip bg-[#f5f7fa] text-[#102033]">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onGoHome={handleGoHome}
        onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      <div className="mx-auto flex max-w-[1440px]">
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
    </div>
  );
}
