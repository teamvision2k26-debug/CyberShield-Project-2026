import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  Award,
  BookOpen,
  AlertTriangle,
  ShieldAlert,
  LayoutDashboard,
  ScanSearch,
  Lightbulb,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { getLocalizedQuizQuestions } from '../i18n/contentTranslations';
import {
  selectNextAdaptiveQuestion,
  createQuizAttemptId,
  markQuizAttemptProcessed,
} from '../utils/quizEngine';
import { analyzeQuizPerformanceAndRecommend } from '../utils/recommendationEngine';
import {
  speakMultilingualText,
  pauseSpeech,
  resumeSpeech,
  cancelSpeech,
} from '../utils/speechService';
import quizAuroraHeroImg from '../assets/images/quiz_aurora_hero_1795698771062.jpg';
import type {
  QuizQuestion,
  QuizDifficulty,
  QuizTopic,
  QuizAnswerRecord,
  SupportedLanguage,
} from '../types';

const QUIZ_LENGTH = 10;

const OPTION_ACCENTS = [
  { badge: 'from-fuchsia-500 to-pink-500', ring: 'border-pink-400/50 bg-pink-500/15 text-pink-100' },
  { badge: 'from-cyan-500 to-sky-500', ring: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100' },
  { badge: 'from-amber-500 to-orange-500', ring: 'border-amber-400/50 bg-amber-500/15 text-amber-100' },
  { badge: 'from-violet-500 to-indigo-500', ring: 'border-violet-400/50 bg-violet-500/15 text-violet-100' },
];

function formatOptionLabel(idx: number, lang: SupportedLanguage): string {
  const letters = ['A', 'B', 'C', 'D'];
  const knLabels = ['ಎ', 'ಬಿ', 'ಸಿ', 'ಡಿ'];
  const hiLabels = ['ए', 'बी', 'सी', 'डी'];
  if (lang === 'kn') return knLabels[idx] || String(idx + 1);
  if (lang === 'hi') return hiLabels[idx] || String(idx + 1);
  return letters[idx] || String(idx + 1);
}

export const AdaptiveQuizPage: React.FC = () => {
  const {
    updateUserStats,
    recordQuizAnswers,
    completedGuideIds,
    recentRecommendationIds,
    recordRecommendationIds,
    openSafetyGuide,
    setCurrentPage,
    user,
    language,
    t,
  } = useApp();

  const localizedQuestions: QuizQuestion[] = useMemo(
    () => getLocalizedQuizQuestions(QUIZ_QUESTIONS, language),
    [language]
  );

  const [attemptId, setAttemptId] = useState<string>(() => createQuizAttemptId());
  const [targetDifficulty, setTargetDifficulty] = useState<QuizDifficulty>('Easy');
  const [consecutiveCorrect, setConsecutiveCorrect] = useState<number>(0);
  const [priorityTopic, setPriorityTopic] = useState<QuizTopic | null>(() => {
    const firstWeak = user?.weakTopics?.[0] as QuizTopic | undefined;
    return firstWeak || null;
  });

  const [sessionQuestionIds, setSessionQuestionIds] = useState<string[]>(() => {
    const initial = selectNextAdaptiveQuestion({
      questions: QUIZ_QUESTIONS,
      targetDifficulty: 'Easy',
      priorityTopic: (user?.weakTopics?.[0] as QuizTopic | undefined) || null,
      currentSessionIds: [],
      currentSessionTopics: [],
      userUid: user?.uid,
    });
    return [initial.id];
  });

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [totalCorrect, setTotalCorrect] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [sessionAnswers, setSessionAnswers] = useState<QuizAnswerRecord[]>([]);
  const [topicScores, setTopicScores] = useState<
    Partial<Record<QuizTopic, { answered: number; correct: number }>>
  >({});

  // Voice Narration State
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const lastSpokenTextRef = useRef<string>('');

  const activeQuestionId = sessionQuestionIds[currentStep] || sessionQuestionIds[0];
  const activeQuestion: QuizQuestion = useMemo(() => {
    return (
      localizedQuestions.find((q) => q.id === activeQuestionId) || localizedQuestions[0]
    );
  }, [localizedQuestions, activeQuestionId]);

  const speakText = useCallback(
    (text: string, onEnd?: () => void) => {
      lastSpokenTextRef.current = text;
      if (!voiceEnabled) {
        onEnd?.();
        return;
      }
      setVoiceWarning(null);
      void speakMultilingualText({
        text,
        language,
        onStart: () => {
          setIsSpeaking(true);
          setIsPaused(false);
          setVoiceWarning(null);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setIsPaused(false);
          onEnd?.();
        },
        onError: (msg) => {
          setIsSpeaking(false);
          setIsPaused(false);
          if (msg) setVoiceWarning(msg);
          onEnd?.();
        },
        onVoiceUnavailable: (msg) => {
          setVoiceWarning(msg);
        },
      });
    },
    [voiceEnabled, language]
  );

  const buildQuestionSpeech = useCallback(
    (q: QuizQuestion, qIndex: number, lang: SupportedLanguage): string => {
      if (lang === 'kn') {
        const opts = q.options
          .map((opt, i) => `ಆಯ್ಕೆ ${formatOptionLabel(i, 'kn')}: ${opt}`)
          .join('. ');
        return `ಪ್ರಶ್ನೆ ${qIndex + 1}. ${q.question}. ಆಯ್ಕೆಗಳು: ${opts}.`;
      }
      if (lang === 'hi') {
        const opts = q.options
          .map((opt, i) => `विकल्प ${formatOptionLabel(i, 'hi')}: ${opt}`)
          .join('। ');
        return `प्रश्न ${qIndex + 1}। ${q.question}। विकल्प: ${opts}।`;
      }
      const opts = q.options
        .map((opt, i) => `Option ${formatOptionLabel(i, 'en')}: ${opt}`)
        .join('. ');
      return `Question ${qIndex + 1}: ${q.question}. Options: ${opts}.`;
    },
    []
  );

  const buildFeedbackSpeech = useCallback(
    (
      q: QuizQuestion,
      selectedIdx: number,
      lang: SupportedLanguage
    ): string => {
      const isCorrect = selectedIdx === q.correctIndex;
      const selectedOpt = q.options[selectedIdx] || '';
      const correctOpt = q.options[q.correctIndex] || '';

      if (lang === 'kn') {
        const status = isCorrect
          ? `ಸರಿಯಾದ ಉತ್ತರ! ಸರಿಯಾದ ಆಯ್ಕೆ ${correctOpt}.`
          : `ತಪ್ಪಾದ ಉತ್ತರ. ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ್ದು ${selectedOpt}. ಸರಿಯಾದ ಉತ್ತರ ${correctOpt}.`;
        return `${status} ವಿವರಣೆ: ${q.explanation}. ಸುರಕ್ಷತಾ ಸಲಹೆ: ${q.safetyTip}.`;
      }
      if (lang === 'hi') {
        const status = isCorrect
          ? `बिल्कुल सही उत्तर! सही विकल्प ${correctOpt} है।`
          : `गलत उत्तर। आपने ${selectedOpt} चुना। सही उत्तर ${correctOpt} है।`;
        return `${status} व्याख्या: ${q.explanation}। सुरक्षा नियम: ${q.safetyTip}।`;
      }
      const status = isCorrect
        ? `Correct answer! The answer is ${correctOpt}.`
        : `Incorrect answer. You selected ${selectedOpt}, whereas the correct answer is ${correctOpt}.`;
      return `${status} Explanation: ${q.explanation}. Safety tip: ${q.safetyTip}.`;
    },
    []
  );

  const buildCompletionSpeech = useCallback(
    (correct: number, total: number, lang: SupportedLanguage): string => {
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
      if (lang === 'kn') {
        return `ಕ್ವಿಜ್ ಪೂರ್ಣಗೊಂಡಿದೆ! ನಿಮ್ಮ ಅಂತಿಮ ಅಂಕ ${total} ರಲ್ಲಿ ${correct}. ಒಟ್ಟು ನಿಖರತೆ ${acc} ಶೇಕಡಾ.`;
      }
      if (lang === 'hi') {
        return `क्विज़ पूरा हुआ! आपका अंतिम स्कोर ${total} में से ${correct} है। कुल सटीकता ${acc} प्रतिशत रही।`;
      }
      return `Quiz completed! Your final score is ${correct} out of ${total}, with an overall accuracy of ${acc} percent.`;
    },
    []
  );

  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  useEffect(() => {
    if (!quizCompleted && !isAnswered && activeQuestion && voiceEnabled) {
      speakText(buildQuestionSpeech(activeQuestion, currentStep, language));
    } else if (!voiceEnabled) {
      cancelSpeech();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, [
    currentStep,
    activeQuestion?.id,
    language,
    quizCompleted,
    isAnswered,
    voiceEnabled,
    buildQuestionSpeech,
    speakText,
  ]);

  const prevLangRef = useRef<SupportedLanguage>(language);
  useEffect(() => {
    if (prevLangRef.current !== language) {
      prevLangRef.current = language;
      if (quizCompleted && voiceEnabled) {
        speakText(buildCompletionSpeech(totalCorrect, QUIZ_LENGTH, language));
      } else if (isAnswered && selectedOptionIndex !== null && activeQuestion && voiceEnabled) {
        speakText(buildFeedbackSpeech(activeQuestion, selectedOptionIndex, language));
      }
    }
  }, [
    language,
    quizCompleted,
    isAnswered,
    selectedOptionIndex,
    activeQuestion,
    totalCorrect,
    voiceEnabled,
    buildCompletionSpeech,
    buildFeedbackSpeech,
    speakText,
  ]);

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOptionIndex(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIndex === null || isAnswered || !activeQuestion) return;
    setIsAnswered(true);

    const isCorrect = selectedOptionIndex === activeQuestion.correctIndex;
    const nextCorrectTotal = isCorrect ? totalCorrect + 1 : totalCorrect;
    if (isCorrect) {
      setTotalCorrect(nextCorrectTotal);
    }

    const currentTopicStats = topicScores[activeQuestion.topic] || { answered: 0, correct: 0 };
    const updatedTopicScores: Partial<Record<QuizTopic, { answered: number; correct: number }>> = {
      ...topicScores,
      [activeQuestion.topic]: {
        answered: currentTopicStats.answered + 1,
        correct: currentTopicStats.correct + (isCorrect ? 1 : 0),
      },
    };
    setTopicScores(updatedTopicScores);

    if (isCorrect) {
      const nextStreak = consecutiveCorrect + 1;
      setConsecutiveCorrect(nextStreak);
      if (nextStreak >= 2 && targetDifficulty === 'Easy') {
        setTargetDifficulty('Medium');
      } else if (nextStreak >= 3 && targetDifficulty === 'Medium') {
        setTargetDifficulty('Hard');
      }
      if (priorityTopic === activeQuestion.topic) {
        setPriorityTopic(null);
      }
    } else {
      setConsecutiveCorrect(0);
      setPriorityTopic(activeQuestion.topic);
      if (targetDifficulty === 'Hard') {
        setTargetDifficulty('Medium');
      }
    }

    const record: QuizAnswerRecord = {
      questionId: activeQuestion.id,
      topic: activeQuestion.topic,
      difficulty: activeQuestion.difficulty,
      question: activeQuestion.question,
      selectedIndex: selectedOptionIndex,
      correctIndex: activeQuestion.correctIndex,
      selectedOptionText: activeQuestion.options[selectedOptionIndex] || '',
      correctOptionText: activeQuestion.options[activeQuestion.correctIndex] || '',
      isCorrect,
      explanation: activeQuestion.explanation,
      redFlags: activeQuestion.redFlags,
      safetyTip: activeQuestion.safetyTip,
      timestamp: Date.now(),
    };
    setSessionAnswers((prev) => [...prev, record]);

    speakText(buildFeedbackSpeech(activeQuestion, selectedOptionIndex, language));
  };

  const handleNextQuestion = () => {
    cancelSpeech();
    setIsSpeaking(false);
    setIsPaused(false);

    if (currentStep + 1 < QUIZ_LENGTH) {
      const sessionTopics = sessionQuestionIds
        .map((id) => localizedQuestions.find((q) => q.id === id)?.topic)
        .filter((tp): tp is QuizTopic => Boolean(tp));

      const nextQuestion = selectNextAdaptiveQuestion({
        questions: localizedQuestions,
        targetDifficulty,
        priorityTopic,
        currentSessionIds: sessionQuestionIds,
        currentSessionTopics: sessionTopics,
        userUid: user?.uid,
      });

      setSessionQuestionIds((prev) => [...prev, nextQuestion.id]);
      setCurrentStep((s) => s + 1);
      setSelectedOptionIndex(null);
      setIsAnswered(false);
    } else {
      setQuizCompleted(true);
      markQuizAttemptProcessed(attemptId, user?.uid);
      recordQuizAnswers(sessionAnswers);
      void updateUserStats(totalCorrect, QUIZ_LENGTH, topicScores, attemptId);
      speakText(buildCompletionSpeech(totalCorrect, QUIZ_LENGTH, language));
    }
  };

  const restartQuiz = () => {
    cancelSpeech();
    setIsSpeaking(false);
    setIsPaused(false);
    const newAttemptId = createQuizAttemptId();
    const initialPriority = (user?.weakTopics?.[0] as QuizTopic | undefined) || null;
    const firstQ = selectNextAdaptiveQuestion({
      questions: localizedQuestions,
      targetDifficulty: 'Easy',
      priorityTopic: initialPriority,
      currentSessionIds: [],
      currentSessionTopics: [],
      userUid: user?.uid,
    });

    setAttemptId(newAttemptId);
    setTargetDifficulty('Easy');
    setConsecutiveCorrect(0);
    setPriorityTopic(initialPriority);
    setSessionQuestionIds([firstQ.id]);
    setCurrentStep(0);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
    setTotalCorrect(0);
    setQuizCompleted(false);
    setSessionAnswers([]);
    setTopicScores({});
    setVoiceWarning(null);
  };

  const handlePauseSpeech = () => {
    pauseSpeech();
    setIsSpeaking(false);
    setIsPaused(true);
  };

  const handleResumeSpeech = () => {
    resumeSpeech();
    setIsPaused(false);
    setIsSpeaking(true);
  };

  const handleStopSpeech = () => {
    cancelSpeech();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleReplayCurrentAudio = () => {
    if (quizCompleted) {
      speakText(buildCompletionSpeech(totalCorrect, QUIZ_LENGTH, language));
      return;
    }
    if (isAnswered && selectedOptionIndex !== null && activeQuestion) {
      speakText(buildFeedbackSpeech(activeQuestion, selectedOptionIndex, language));
      return;
    }
    if (activeQuestion) {
      speakText(buildQuestionSpeech(activeQuestion, currentStep, language));
    }
  };

  const localizedSessionAnswers: QuizAnswerRecord[] = useMemo(() => {
    return sessionAnswers.map((ans) => {
      const loc = localizedQuestions.find((q) => q.id === ans.questionId);
      if (!loc) return ans;
      return {
        ...ans,
        question: loc.question,
        selectedOptionText: loc.options[ans.selectedIndex] || ans.selectedOptionText,
        correctOptionText: loc.options[ans.correctIndex] || ans.correctOptionText,
        explanation: loc.explanation,
        redFlags: loc.redFlags,
        safetyTip: loc.safetyTip,
      };
    });
  }, [sessionAnswers, localizedQuestions]);

  const quizAnalysis = useMemo(() => {
    if (!quizCompleted) return null;
    return analyzeQuizPerformanceAndRecommend({
      answers: localizedSessionAnswers,
      topicStats: topicScores,
      completedGuideIds,
      currentDifficulty: targetDifficulty,
      language,
      recentRecommendationIds,
    });
  }, [
    quizCompleted,
    localizedSessionAnswers,
    topicScores,
    completedGuideIds,
    targetDifficulty,
    language,
    recentRecommendationIds,
  ]);

  const lastRecordedQuizRecRef = useRef<string>('');
  useEffect(() => {
    if (quizAnalysis?.recommendationIds?.length) {
      const key = quizAnalysis.recommendationIds.join('|');
      if (key !== lastRecordedQuizRecRef.current) {
        lastRecordedQuizRecRef.current = key;
        recordRecommendationIds(quizAnalysis.recommendationIds);
      }
    }
  }, [quizAnalysis, recordRecommendationIds]);

  const voiceUi = {
    voiceOn: language === 'kn' ? 'ಧ್ವನಿ ಆನ್' : language === 'hi' ? 'आवाज़ चालू' : 'Voice On',
    voiceMuted: language === 'kn' ? 'ಮ್ಯೂಟ್' : language === 'hi' ? 'म्यूट' : 'Muted',
    reading: language === 'kn' ? 'ಓದುತ್ತಿದೆ' : language === 'hi' ? 'पढ़ रहा है' : 'Reading',
    replay: language === 'kn' ? 'ಮತ್ತೆ ಕೇಳಿ' : language === 'hi' ? 'दोबारा सुनें' : 'Replay',
    dismiss: language === 'kn' ? 'ಮುಚ್ಚಿ' : language === 'hi' ? 'बंद करें' : 'Dismiss',
    play: language === 'kn' ? 'ಪ್ಲೇ' : language === 'hi' ? 'चलाएं' : 'Play',
    pause: language === 'kn' ? 'ವಿರಾಮ' : language === 'hi' ? 'रोकें' : 'Pause',
    resume: language === 'kn' ? 'ಮುಂದುವರಿಸಿ' : language === 'hi' ? 'जारी रखें' : 'Resume',
    stop: language === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : language === 'hi' ? 'बंद' : 'Stop',
  };

  const progressFormatted = t.quiz.questionProgress
    .replace('{current}', String(currentStep + 1))
    .replace('{total}', String(QUIZ_LENGTH));

  const answeredCount = sessionAnswers.length;
  const liveAccuracy =
    answeredCount > 0 ? Math.round((totalCorrect / answeredCount) * 100) : 0;

  return (
    <div className="cyber-dark relative min-h-screen overflow-hidden bg-[#0B0524] text-slate-100 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Completely New Aesthetic Background: Prismatic Twilight Aurora */}
      <div className="pointer-events-none absolute inset-0 quiz-aurora-dots opacity-80" />
      <div className="pointer-events-none absolute -top-28 -left-24 w-[34rem] h-[34rem] rounded-full bg-fuchsia-600/25 blur-[135px]" />
      <div className="pointer-events-none absolute top-24 right-[-6rem] w-[32rem] h-[32rem] rounded-full bg-orange-500/20 blur-[135px]" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-cyan-500/20 blur-[135px]" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-7">
        {/* Voice Warning Banner */}
        {voiceWarning && (
          <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-100 text-xs font-medium flex items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{voiceWarning}</span>
            </div>
            <button
              type="button"
              onClick={() => setVoiceWarning(null)}
              className="text-amber-200 hover:text-white font-bold cursor-pointer shrink-0"
            >
              {voiceUi.dismiss}
            </button>
          </div>
        )}

        {/* STREAMLINED QUIZ HEADER + VOICE CONTROLS */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C0D42]/90 via-[#2D1059]/85 to-[#141E4E]/90 backdrop-blur-xl border border-pink-400/25 p-5 sm:p-6 shadow-[0_24px_70px_rgba(236,72,153,0.18)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pink-300">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{t.quiz.badge}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {t.quiz.title}
              </h1>
            </div>

            {/* Colorful Voice Narration Studio Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next) {
                    handleStopSpeech();
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  voiceEnabled
                    ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-orange-400 text-white shadow-[0_8px_24px_rgba(236,72,153,0.38)]'
                    : 'bg-white/10 text-slate-300 border border-white/15 hover:bg-white/15'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{voiceEnabled ? voiceUi.voiceOn : voiceUi.voiceMuted}</span>
              </button>

              {voiceEnabled && (
                <>
                  {!isSpeaking && !isPaused && (
                    <button
                      type="button"
                      onClick={handleReplayCurrentAudio}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-cyan-300" />
                      <span>{voiceUi.play}</span>
                    </button>
                  )}

                  {isSpeaking && (
                    <button
                      type="button"
                      onClick={handlePauseSpeech}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5 text-amber-300" />
                      <span>{voiceUi.pause}</span>
                    </button>
                  )}

                  {isPaused && (
                    <button
                      type="button"
                      onClick={handleResumeSpeech}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{voiceUi.resume}</span>
                    </button>
                  )}

                  {(isSpeaking || isPaused) && (
                    <button
                      type="button"
                      onClick={handleStopSpeech}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/40 text-rose-100 text-xs font-bold cursor-pointer"
                    >
                      <Square className="w-3 h-3" />
                      <span>{voiceUi.stop}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleReplayCurrentAudio}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-cyan-200 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{voiceUi.replay}</span>
                  </button>
                </>
              )}

              {isSpeaking && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 pl-1">
                  <span className="w-1.5 h-3 rounded-full bg-pink-400 animate-bounce" />
                  <span className="w-1.5 h-4 rounded-full bg-amber-300 animate-bounce [animation-delay:120ms]" />
                  <span className="w-1.5 h-2.5 rounded-full bg-cyan-300 animate-bounce [animation-delay:240ms]" />
                  <span>{voiceUi.reading}...</span>
                </span>
              )}
            </div>
          </div>
        </section>

        {!quizCompleted && activeQuestion ? (
          <div className="rounded-3xl bg-[#130A36]/82 backdrop-blur-xl border border-violet-400/25 p-6 sm:p-8 shadow-[0_24px_68px_rgba(4,2,20,0.7)] space-y-6">
            {/* Interactive Progress Dots & Colorful Spectrum Bar */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <div className="flex items-center gap-2.5 text-white">
                  <span>
                    {t.quiz.progressLabel} {progressFormatted}
                  </span>
                  {consecutiveCorrect >= 2 && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{consecutiveCorrect} streak</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-slate-300">
                  <span className="text-pink-300">
                    {t.quiz.adaptiveLevelLabel} {t.quiz.difficulties[targetDifficulty]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-300">
                    {t.quiz.accuracyLabel} {liveAccuracy}%
                  </span>
                </div>
              </div>

              {/* 10-Step Colorful Node Trail */}
              <div className="grid grid-cols-10 gap-1.5">
                {Array.from({ length: QUIZ_LENGTH }).map((_, i) => {
                  const ansRecord = sessionAnswers[i];
                  let barTone = 'bg-white/10';
                  if (ansRecord) {
                    barTone = ansRecord.isCorrect
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                      : 'bg-gradient-to-r from-rose-500 to-orange-500';
                  } else if (i === currentStep) {
                    barTone = 'bg-gradient-to-r from-pink-500 via-amber-400 to-cyan-400';
                  }
                  return (
                    <div
                      key={i}
                      className={`h-2.5 rounded-full transition-all duration-300 ${barTone}`}
                    />
                  );
                })}
              </div>

              {priorityTopic && (
                <div className="text-xs font-semibold text-amber-200">
                  {t.quiz.reinforcingLabel} {t.quiz.topics[priorityTopic] || priorityTopic}
                </div>
              )}
            </div>

            {/* Topic, Difficulty & Question */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold">
                <span className="text-pink-300 uppercase tracking-wider">
                  {t.quiz.topics[activeQuestion.topic] || activeQuestion.topic}
                </span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="text-amber-300">
                  {t.quiz.difficultyLabel} {t.quiz.difficulties[activeQuestion.difficulty]}
                </span>
                <span className="text-slate-500" aria-hidden="true">·</span>
                <span className="text-cyan-300">
                  {t.quiz.formats[activeQuestion.format] || activeQuestion.format}
                </span>
              </div>

              <h2 className="text-lg sm:text-2xl font-extrabold text-white leading-snug">
                {activeQuestion.question}
              </h2>
            </div>

            {/* Colorful Interactive Option Cards */}
            <div className="grid grid-cols-1 gap-3">
              {activeQuestion.options.map((option: string, idx: number) => {
                const isSelected = selectedOptionIndex === idx;
                const isCorrectOpt = idx === activeQuestion.correctIndex;
                const accent = OPTION_ACCENTS[idx % OPTION_ACCENTS.length];

                let cardStyle =
                  'bg-[#0A0522]/85 border-white/12 text-slate-100 hover:border-pink-400/50 hover:bg-[#190F45] hover:-translate-y-0.5';
                if (isAnswered) {
                  if (isCorrectOpt) {
                    cardStyle =
                      'bg-emerald-500/20 border-emerald-400 text-emerald-50 font-bold shadow-[0_0_24px_rgba(16,185,129,0.22)]';
                  } else if (isSelected && !isCorrectOpt) {
                    cardStyle =
                      'bg-rose-500/20 border-rose-400 text-rose-50 font-bold shadow-[0_0_24px_rgba(244,63,94,0.22)]';
                  } else {
                    cardStyle = 'bg-white/4 border-white/5 text-slate-500';
                  }
                } else if (isSelected) {
                  cardStyle = `${accent.ring} font-bold shadow-[0_10px_28px_rgba(236,72,153,0.22)]`;
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={isAnswered}
                    className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`w-8 h-8 rounded-xl bg-gradient-to-br ${accent.badge} text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        {formatOptionLabel(idx, language)}
                      </span>
                      <span className="leading-relaxed">{option}</span>
                    </div>
                    {isAnswered && isCorrectOpt && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && isSelected && !isCorrectOpt && (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation & Safety Rule */}
            {isAnswered && selectedOptionIndex !== null && (
              <div className="space-y-4 animate-fadeIn">
                <div
                  className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 ${
                    selectedOptionIndex === activeQuestion.correctIndex
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                      : 'bg-rose-500/20 border-rose-400/50 text-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {selectedOptionIndex === activeQuestion.correctIndex ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                    )}
                    <span>
                      {selectedOptionIndex === activeQuestion.correctIndex
                        ? t.quiz.correctBanner
                        : t.quiz.incorrectBanner.replace(
                            '{letter}',
                            formatOptionLabel(activeQuestion.correctIndex, language)
                          )}
                    </span>
                  </div>

                  {voiceEnabled && (
                    <button
                      type="button"
                      onClick={handleReplayCurrentAudio}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{voiceUi.replay}</span>
                    </button>
                  )}
                </div>

                <div className="p-5 rounded-2xl bg-[#0A0522]/90 border border-pink-400/25 space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-300" />
                    <h4 className="text-xs font-bold text-pink-300 uppercase tracking-wider">
                      {t.quiz.explanationHeading}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {activeQuestion.explanation}
                  </p>

                  {activeQuestion.redFlags && activeQuestion.redFlags.length > 0 && (
                    <div className="pt-1 space-y-1.5">
                      <div className="text-[11px] font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{t.quiz.redFlagsHeading}</span>
                      </div>
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {activeQuestion.redFlags.map((rf, i) => (
                          <li key={i}>{rf}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-pink-500/10 border border-amber-400/30 text-xs text-amber-100 font-semibold flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-amber-300 font-bold mr-1">{t.quiz.ruleOfThumb}</span>
                      <span>{activeQuestion.safetyTip}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end pt-2">
              {!isAnswered ? (
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={selectedOptionIndex === null}
                  className="px-7 py-3 rounded-2xl bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white text-xs sm:text-sm font-extrabold shadow-[0_12px_32px_rgba(236,72,153,0.34)] transition-all disabled:opacity-45 cursor-pointer"
                >
                  {t.quiz.confirmBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 hover:from-amber-400 hover:to-violet-500 text-white text-xs sm:text-sm font-extrabold shadow-[0_12px_32px_rgba(249,115,22,0.32)] transition-all cursor-pointer"
                >
                  <span>
                    {currentStep + 1 < QUIZ_LENGTH ? t.quiz.nextBtn : t.quiz.viewResultsBtn}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Adaptive Assessment Summary & Performance Analysis */
          <div className="space-y-6 animate-fadeIn">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#130A36]/85 backdrop-blur-xl border border-pink-400/25 shadow-[0_24px_68px_rgba(4,2,20,0.7)] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 via-violet-500 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-[0_12px_30px_rgba(236,72,153,0.35)]">
                    <Award className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                      {t.quiz.completeTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-purple-200">{t.quiz.completeSubtitle}</p>
                  </div>
                </div>

                {voiceEnabled && (
                  <button
                    type="button"
                    onClick={handleReplayCurrentAudio}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-400/35 text-xs font-bold cursor-pointer self-start sm:self-auto"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{voiceUi.replay}</span>
                  </button>
                )}
              </div>

              {/* Colorful Score KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-pink-400/35 space-y-1">
                  <div className="text-xs font-semibold text-pink-200">{t.quiz.totalScore}</div>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {totalCorrect} / {QUIZ_LENGTH}
                  </div>
                  <div className="text-[11px] text-slate-300">{t.quiz.answeredQuestions}</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-400/35 space-y-1">
                  <div className="text-xs font-semibold text-cyan-200">{t.quiz.overallAccuracy}</div>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {Math.round((totalCorrect / QUIZ_LENGTH) * 100)}%
                  </div>
                  <div className="text-[11px] text-slate-300">{t.quiz.threatRecognition}</div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-400/35 space-y-1">
                  <div className="text-xs font-semibold text-emerald-200">{t.quiz.readinessTier}</div>
                  <div className="text-lg font-extrabold text-white">
                    {totalCorrect >= 8
                      ? t.quiz.tierGuardian
                      : totalCorrect >= 5
                        ? t.quiz.tierDefender
                        : t.quiz.tierReinforcement}
                  </div>
                  <div className="text-[11px] text-slate-300">{t.quiz.adaptiveClassification}</div>
                </div>
              </div>

              {quizAnalysis && (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <h3 className="text-sm font-bold text-pink-300 uppercase tracking-wider">
                      {t.quiz.roadmapTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {quizAnalysis.difficultyMessage}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs pt-1 text-slate-200">
                      <span>
                        {t.quiz.suggestedDifficultyLabel}{' '}
                        <strong className="text-amber-300">
                          {t.quiz.difficulties[quizAnalysis.suggestedNextDifficulty]}
                        </strong>
                      </span>
                      {quizAnalysis.recommendedNextTopic && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.quiz.recommendedNextTopicLabel}{' '}
                            <strong className="text-cyan-300">
                              {t.quiz.topics[quizAnalysis.recommendedNextTopic] ||
                                quizAnalysis.recommendedNextTopic}
                            </strong>
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Topic Mastery Breakdown */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                      {t.quiz.masteryBreakdown}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries(topicScores).map(([topic, sc]) => {
                        if (!sc) return null;
                        const pct = Math.round((sc.correct / sc.answered) * 100);
                        const isWeak = pct < 70;
                        return (
                          <div
                            key={topic}
                            className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                              isWeak
                                ? 'bg-amber-500/15 border-amber-400/35'
                                : 'bg-emerald-500/15 border-emerald-400/35'
                            }`}
                          >
                            <div>
                              <div className="font-bold text-white">
                                {t.quiz.topics[topic] || topic}
                              </div>
                              <div className="text-[11px] text-slate-300">
                                {t.quiz.attemptedSummary
                                  .replace('{correct}', String(sc.correct))
                                  .replace('{answered}', String(sc.answered))}
                              </div>
                            </div>
                            <span
                              className={`font-bold text-xs ${
                                isWeak ? 'text-amber-300' : 'text-emerald-300'
                              }`}
                            >
                              {isWeak ? t.quiz.weakArea : t.quiz.mastered}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {quizAnalysis.recommendedGuides.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold text-teal-300 uppercase tracking-wider">
                        {t.quiz.suggestedGuidesTitle}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {quizAnalysis.recommendedGuides.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => openSafetyGuide(g.id)}
                            className="p-4 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/30 text-left space-y-1 transition-all cursor-pointer"
                          >
                            <div className="text-xs font-bold text-white flex items-center justify-between">
                              <span>{g.title}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-teal-300" />
                            </div>
                            <p className="text-[11px] text-slate-300">{g.reason}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {quizAnalysis.mistakes.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                        {t.quiz.mistakesReviewTitle}
                      </h3>
                      <div className="space-y-3">
                        {quizAnalysis.mistakes.map((m) => (
                          <div
                            key={m.questionId}
                            className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 space-y-2 text-xs"
                          >
                            <div className="font-bold text-white">{m.question}</div>
                            <div className="text-rose-200">
                              <strong>{t.quiz.yourAnswerLabel}</strong> {m.selectedOptionText}
                            </div>
                            <div className="text-emerald-300">
                              <strong>{t.quiz.correctAnswerLabel}</strong> {m.correctOptionText}
                            </div>
                            <div className="text-slate-200 leading-relaxed">
                              <strong>{t.quiz.whyWrongPrefix}</strong> {m.explanation}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Footer Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.quiz.retakeBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage('safety')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border border-teal-400/30 text-xs font-bold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{t.quiz.studyGuidesBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage('dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/30 text-xs font-bold cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.quiz.viewDashboardBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage('scanner')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-bold cursor-pointer"
                >
                  <ScanSearch className="w-4 h-4" />
                  <span>{t.quiz.scanMessageBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
