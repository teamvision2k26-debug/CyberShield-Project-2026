import assert from 'node:assert/strict';
import { analyzeMessageHybrid } from '../server/scamEngine';
import {
  ALL_GUIDE_IDS,
  analyzeQuizPerformanceAndRecommend,
  buildDashboardRecommendations,
  recommendAfterAwarenessGuide,
  recommendAfterGameDecision,
} from '../src/utils/recommendationEngine';
import { GAME_SCENARIOS } from '../src/data/gameScenarios';
import type { GameAttemptRecord, QuizAnswerRecord, UserProfile } from '../src/types';

async function runTests() {
  console.log('Running CyberShield Context-Aware Recommendation Engine Tests...\n');

  // ---------------------------------------------------------------------------
  // Test 1: Safe message vs Fraudulent messages produce distinct, relevant advice
  // ---------------------------------------------------------------------------
  const safeCollegeMsg = await analyzeMessageHybrid({
    content: 'CS Dept Notice: Database lab session is shifted to Room 304 at 2 PM today.',
    contentType: 'SMS',
    language: 'en',
    skipGemini: true,
    skipLiveUrlCheck: true,
  });

  const otpScamMsg = await analyzeMessageHybrid({
    content: 'URGENT: Your bank account will be blocked today. Share your 6-digit OTP immediately to verify.',
    contentType: 'SMS',
    language: 'en',
    skipGemini: true,
    skipLiveUrlCheck: true,
  });

  const upiScamMsg = await analyzeMessageHybrid({
    content: 'Congratulations! To receive ₹4,500 cashback refund on Google Pay, approve the UPI collect request and enter your UPI PIN.',
    contentType: 'WhatsApp',
    language: 'en',
    skipGemini: true,
    skipLiveUrlCheck: true,
  });

  const fakeJobMsg = await analyzeMessageHybrid({
    content: 'You are shortlisted for work from home job earning ₹3,000 daily! Pay ₹499 registration fee to confirm onboarding.',
    contentType: 'WhatsApp',
    language: 'en',
    skipGemini: true,
    skipLiveUrlCheck: true,
  });

  const phishingLinkMsg = await analyzeMessageHybrid({
    content: 'SBI KYC expired! Login now at http://sbi-kyc-update-login.xyz/verify to keep account active.',
    contentType: 'SMS',
    language: 'en',
    skipGemini: true,
    skipLiveUrlCheck: true,
  });

  assert.equal(safeCollegeMsg.riskLevel, 'No Risk');
  assert.equal(safeCollegeMsg.riskScore, 0);
  assert.ok(
    safeCollegeMsg.safetyActions.some((a) => /college|portal|notice/i.test(a)),
    'College notice should receive college-relevant verification advice'
  );
  assert.ok(
    !safeCollegeMsg.safetyActions.some((a) => /upi pin|otp|1930|anydesk/i.test(a)),
    'College notice must NOT show irrelevant banking/OTP warnings'
  );

  assert.equal(otpScamMsg.riskLevel, 'High Risk');
  assert.ok(
    otpScamMsg.safetyActions.some((a) => /never share.*otp/i.test(a)),
    'OTP scam must warn never to share OTP'
  );
  assert.equal(otpScamMsg.recommendationDetails.relatedGuideId, 'guide-otp-fraud');

  assert.equal(upiScamMsg.riskLevel, 'High Risk');
  assert.ok(
    upiScamMsg.safetyActions.some((a) => /upi collect|upi pin.*receive/i.test(a)),
    'UPI trap must explain never entering PIN to receive money'
  );
  assert.equal(upiScamMsg.recommendationDetails.relatedGuideId, 'guide-upi-scams');

  assert.equal(fakeJobMsg.riskLevel, 'High Risk');
  assert.ok(
    fakeJobMsg.safetyActions.some((a) => /verify the employer|registration/i.test(a)),
    'Fake job fee scam must advise verifying employer before paying'
  );
  assert.equal(fakeJobMsg.recommendationDetails.relatedGuideId, 'guide-fake-jobs');

  assert.equal(phishingLinkMsg.riskLevel, 'High Risk');
  assert.ok(
    phishingLinkMsg.safetyActions.some((a) => /official.*app|open a fresh browser/i.test(a)),
    'Suspicious login URL must recommend opening official site directly'
  );
  console.log('✓ Test 1 passed: Safe vs. distinct fraudulent messages yield tailored recommendations.');

  // ---------------------------------------------------------------------------
  // Test 2: Two users with different quiz mistakes get different suggestions
  // ---------------------------------------------------------------------------
  const userAMistakes: QuizAnswerRecord[] = [
    {
      questionId: 'q-upi-1',
      topic: 'UPI & Online Payment Fraud',
      difficulty: 'Easy',
      question: 'Someone sends a UPI collect request claiming you will receive ₹2,000. What should you do?',
      selectedIndex: 0,
      correctIndex: 1,
      selectedOptionText: 'Enter UPI PIN to receive ₹2,000',
      correctOptionText: 'Decline the collect request immediately',
      isCorrect: false,
      explanation: 'UPI PIN is only required when sending money, never for receiving.',
      redFlags: ['UPI collect request disguised as credit'],
      safetyTip: 'Never enter your UPI PIN to receive funds.',
      timestamp: Date.now(),
    },
    {
      questionId: 'q-phish-ok',
      topic: 'Phishing & Email Scams',
      difficulty: 'Easy',
      question: 'Should you inspect sender domains?',
      selectedIndex: 0,
      correctIndex: 0,
      selectedOptionText: 'Yes, always check root domain',
      correctOptionText: 'Yes, always check root domain',
      isCorrect: true,
      explanation: 'Always check root domains.',
      redFlags: [],
      safetyTip: 'Inspect domains carefully.',
      timestamp: Date.now(),
    },
  ];

  const userBMistakes: QuizAnswerRecord[] = [
    {
      questionId: 'q-otp-1',
      topic: 'OTP & Password Security',
      difficulty: 'Medium',
      question: 'A caller claiming to be from your bank asks for an SMS cancellation OTP.',
      selectedIndex: 0,
      correctIndex: 2,
      selectedOptionText: 'Read out the OTP to stop the charge',
      correctOptionText: 'Hang up immediately and never share the OTP',
      isCorrect: false,
      explanation: 'Scammers trick callers into sharing live transaction OTPs.',
      redFlags: ['Urgent verbal OTP demand'],
      safetyTip: 'Never read out OTPs on incoming calls.',
      timestamp: Date.now(),
    },
  ];

  const recUserA = analyzeQuizPerformanceAndRecommend({
    answers: userAMistakes,
    topicStats: {
      'UPI & Online Payment Fraud': { answered: 1, correct: 0 },
      'Phishing & Email Scams': { answered: 1, correct: 1 },
    },
    completedGuideIds: [],
    currentDifficulty: 'Easy',
    language: 'en',
  });

  const recUserB = analyzeQuizPerformanceAndRecommend({
    answers: userBMistakes,
    topicStats: {
      'OTP & Password Security': { answered: 1, correct: 0 },
    },
    completedGuideIds: [],
    currentDifficulty: 'Medium',
    language: 'en',
  });

  assert.equal(recUserA.recommendedNextTopic, 'UPI & Online Payment Fraud');
  assert.equal(recUserB.recommendedNextTopic, 'OTP & Password Security');
  assert.equal(recUserA.recommendedGuides[0].id, 'guide-upi-scams');
  assert.equal(recUserB.recommendedGuides[0].id, 'guide-otp-fraud');
  assert.notDeepEqual(recUserA.actionableRecommendations, recUserB.actionableRecommendations);

  // High scorer should be suggested Hard difficulty
  const highScoreRec = analyzeQuizPerformanceAndRecommend({
    answers: Array.from({ length: 5 }, (_, i) => ({
      questionId: `q-hi-${i}`,
      topic: 'Phishing & Email Scams' as const,
      difficulty: 'Medium' as const,
      question: 'Sample phishing question',
      selectedIndex: 0,
      correctIndex: 0,
      selectedOptionText: 'Safe option',
      correctOptionText: 'Safe option',
      isCorrect: true,
      explanation: 'Correct check.',
      redFlags: [],
      safetyTip: 'Verify domain.',
      timestamp: Date.now(),
    })),
    topicStats: { 'Phishing & Email Scams': { answered: 5, correct: 5 } },
    completedGuideIds: [],
    currentDifficulty: 'Medium',
    language: 'en',
  });
  assert.equal(highScoreRec.suggestedNextDifficulty, 'Hard');
  console.log('✓ Test 2 passed: Different quiz mistakes yield tailored guides, explanations, and difficulty advice.');

  // ---------------------------------------------------------------------------
  // Test 3: Different game performances produce different feedback
  // ---------------------------------------------------------------------------
  const phishingScenario = GAME_SCENARIOS.find((s) => s.category === 'phishing_url') || GAME_SCENARIOS[0];
  const wrongFastAttempt: GameAttemptRecord = {
    scenarioId: phishingScenario.id,
    scenarioTitle: phishingScenario.title,
    category: phishingScenario.category,
    isScam: phishingScenario.isScam,
    choseScam: !phishingScenario.isScam,
    isCorrect: false,
    elapsedMs: 2200,
    missedIndicators: phishingScenario.indicators,
    timestamp: Date.now(),
  };

  const gameFeedbackWrong = recommendAfterGameDecision({
    scenario: phishingScenario,
    isCorrect: false,
    elapsedMs: 2200,
    sessionAttempts: [wrongFastAttempt],
    completedGuideIds: [],
    language: 'en',
  });

  const rightAttempt: GameAttemptRecord = {
    ...wrongFastAttempt,
    choseScam: phishingScenario.isScam,
    isCorrect: true,
    elapsedMs: 4200,
    missedIndicators: [],
  };

  const gameFeedbackWin = recommendAfterGameDecision({
    scenario: phishingScenario,
    isCorrect: true,
    elapsedMs: 4200,
    sessionAttempts: [rightAttempt],
    completedGuideIds: [],
    language: 'en',
  });

  assert.equal(gameFeedbackWrong.suggestedNextAction, 'review_guide');
  assert.ok(gameFeedbackWrong.mistakeExplanation && gameFeedbackWrong.missedSigns.length > 0);
  assert.equal(gameFeedbackWin.suggestedNextAction, 'harder_challenge');
  assert.equal(gameFeedbackWin.mistakeExplanation, null);
  assert.notEqual(gameFeedbackWrong.feedbackMessage, gameFeedbackWin.feedbackMessage);
  console.log('✓ Test 3 passed: Different Cyber Games performances produce distinct coaching feedback.');

  // ---------------------------------------------------------------------------
  // Test 4: Completing different awareness guides suggests distinct uncompleted next topics
  // ---------------------------------------------------------------------------
  const afterPhishing = recommendAfterAwarenessGuide({
    currentGuideId: 'guide-phishing-attacks',
    completedGuideIds: ['guide-phishing-attacks'],
    language: 'en',
  });

  const afterUpi = recommendAfterAwarenessGuide({
    currentGuideId: 'guide-upi-scams',
    completedGuideIds: ['guide-upi-scams'],
    language: 'en',
  });

  assert.equal(afterPhishing.nextGuide?.id, 'guide-otp-fraud');
  assert.equal(afterUpi.nextGuide?.id, 'guide-fake-helplines');

  // Anti-repetition: if guide-otp-fraud:from:guide-phishing-attacks was just shown, deprioritize it
  const afterPhishingAgain = recommendAfterAwarenessGuide({
    currentGuideId: 'guide-phishing-attacks',
    completedGuideIds: ['guide-phishing-attacks'],
    language: 'en',
    recentRecommendationIds: [afterPhishing.recommendationId],
  });
  assert.notEqual(afterPhishingAgain.nextGuide?.id, afterPhishing.nextGuide?.id);

  // Completing all guides triggers quiz/games suggestion
  const afterAllDone = recommendAfterAwarenessGuide({
    currentGuideId: 'guide-ecommerce-scams',
    completedGuideIds: ALL_GUIDE_IDS,
    language: 'en',
  });
  assert.equal(afterAllDone.allCompleted, true);
  assert.equal(afterAllDone.nextGuide, null);
  console.log('✓ Test 4 passed: Completing different awareness topics suggests distinct uncompleted modules.');

  // ---------------------------------------------------------------------------
  // Test 5: Multilingual support (en, kn, hi) & Honest Empty-Activity Dashboard
  // ---------------------------------------------------------------------------
  const emptyUser: UserProfile = {
    uid: 'test-empty',
    email: 'empty@test.local',
    displayName: 'New User',
    createdAt: Date.now(),
    stats: {
      totalQuizzesAttempted: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      accuracyPercentage: 0,
      scamsScanned: 0,
      threatReadinessLevel: 'Cyber Recruit (Level 1)',
    },
    weakTopics: [],
    strongTopics: [],
  };

  for (const lang of ['en', 'kn', 'hi'] as const) {
    const emptyDash = buildDashboardRecommendations({
      user: emptyUser,
      scanHistory: [],
      completedGuideIds: [],
      gameHistory: [],
      quizHistory: [],
      language: lang,
    });
    assert.equal(emptyDash.hasSufficientActivity, false);
    assert.equal(emptyDash.strongestSkills.length, 0);
    assert.equal(emptyDash.areasToImprove.length, 0);
    assert.ok(emptyDash.personalizedRecommendations.length >= 2);

    const activeDash = buildDashboardRecommendations({
      user: {
        ...emptyUser,
        stats: {
          ...emptyUser.stats,
          totalQuizzesAttempted: 1,
          totalQuestionsAnswered: 2,
          correctAnswers: 1,
          accuracyPercentage: 50,
          scamsScanned: 1,
        },
      },
      scanHistory: [
        {
          id: 'scan-1',
          timestamp: Date.now(),
          content: upiScamMsg.explanation,
          contentType: 'WhatsApp',
          riskLevel: upiScamMsg.riskLevel,
          riskScore: upiScamMsg.riskScore,
          warningSigns: upiScamMsg.warningSigns,
          suspiciousKeywords: upiScamMsg.suspiciousKeywords,
          explanation: upiScamMsg.explanation,
          safetyActions: upiScamMsg.safetyActions,
          recommendationDetails: upiScamMsg.recommendationDetails,
          disclaimer: upiScamMsg.disclaimer,
        },
      ],
      completedGuideIds: ['guide-phishing-attacks'],
      gameHistory: [wrongFastAttempt],
      quizHistory: userAMistakes,
      language: lang,
    });
    assert.equal(activeDash.hasSufficientActivity, true);
    assert.ok(activeDash.areasToImprove.includes('UPI & Online Payment Fraud'));
    assert.ok(activeDash.personalizedRecommendations.length >= 2);

    const scamLocalized = await analyzeMessageHybrid({
      content: 'Share your OTP immediately to unlock account.',
      contentType: 'SMS',
      language: lang,
      skipGemini: true,
      skipLiveUrlCheck: true,
    });
    assert.ok(scamLocalized.safetyActions.length >= 2);
    assert.ok(scamLocalized.recommendationDetails.immediateAction.length > 10);
  }

  // Verify Kannada & Hindi strings differ from English
  const knDash = buildDashboardRecommendations({
    user: emptyUser,
    scanHistory: [],
    completedGuideIds: [],
    gameHistory: [],
    quizHistory: [],
    language: 'kn',
  });
  const hiDash = buildDashboardRecommendations({
    user: emptyUser,
    scanHistory: [],
    completedGuideIds: [],
    gameHistory: [],
    quizHistory: [],
    language: 'hi',
  });
  assert.ok(/[\u0C80-\u0CFF]/.test(knDash.personalizedRecommendations[0]), 'Kannada output should contain Kannada script');
  assert.ok(/[\u0900-\u097F]/.test(hiDash.personalizedRecommendations[0]), 'Hindi output should contain Devanagari script');
  console.log('✓ Test 5 passed: English, Kannada, Hindi outputs & insufficient-data honesty verified.');

  console.log('\nAll 5 recommendation & feedback engine test scenarios passed!');
}

runTests().catch((err) => {
  console.error('Recommendation engine test failed:', err);
  process.exit(1);
});
