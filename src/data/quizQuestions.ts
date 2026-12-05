import type { QuizQuestion, QuizTopic } from '../types';
import { QUIZ_BANK_PART_1 } from './quizBankPart1';
import { QUIZ_BANK_PART_2 } from './quizBankPart2';

export const QUIZ_TOPICS: QuizTopic[] = [
  'Phishing & Email Scams',
  'SMS & WhatsApp Scams',
  'UPI & Online Payment Fraud',
  'OTP & Password Security',
  'Fake Websites & Suspicious Links',
  'Social Media Scams',
  'Online Shopping Fraud',
  'Banking Fraud',
  'Identity Theft',
  'Malware & Ransomware',
  'Public Wi-Fi Safety',
  'Cyberbullying & Online Privacy',
  'AI-Generated Scams & Deepfakes',
  'Safe Internet Browsing',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...QUIZ_BANK_PART_1,
  ...QUIZ_BANK_PART_2,
];
