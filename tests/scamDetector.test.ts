import assert from 'node:assert/strict';
import {
  analyzeMessageHybrid,
  mapScoreToDetailedLevel,
  RISK_SCORE_CONFIG,
  type SupportedLanguage,
} from '../server/scamEngine';
import { analyzeUrlsInText } from '../server/urlAnalyzer';

interface TestCase {
  id: string;
  group: 'legitimate' | 'scam' | 'ambiguous';
  channel: 'SMS' | 'WhatsApp' | 'Email' | 'URL' | 'General';
  language?: SupportedLanguage;
  sender?: string;
  content: string;
  notes: string;
}

const LEGITIMATE_CASES: TestCase[] = [
  // College & Academic (1-10)
  {
    id: 'legit-01',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Reminder: Operating Systems Assignment 3 submission deadline is tomorrow at 5:00 PM on the college portal.',
    notes: 'Assignment reminder with urgency word "deadline"',
  },
  {
    id: 'legit-02',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Urgent notice: Tomorrow 9 AM DBMS lab is shifted to Room 304. Please inform all classmates.',
    notes: 'College notice with "Urgent"',
  },
  {
    id: 'legit-03',
    group: 'legitimate',
    channel: 'Email',
    content: 'Department of CSE: Final semester exam timetable is published on https://vtu.ac.in/exam-timetable. Verify your subject codes.',
    notes: 'Academic portal .ac.in link with "Verify"',
  },
  {
    id: 'legit-04',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Hey everyone, please submit your mini-project abstract to Professor Sharma before Friday 4 PM.',
    notes: 'College faculty submission reminder',
  },
  {
    id: 'legit-05',
    group: 'legitimate',
    channel: 'Email',
    content: 'Hackathon 2026 Registration Confirmation: Your college team code is CS-402. Check lab schedule on your campus dashboard.',
    notes: 'Campus event confirmation',
  },
  {
    id: 'legit-06',
    group: 'legitimate',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ಕಾಲೇಜು ಸೂಚನೆ: ನಾಳೆ ಬೆಳಗ್ಗೆ 10 ಗಂಟೆಗೆ ಸೆಮಿನಾರ್ ಹಾಲ್‌ನಲ್ಲಿ ಪ್ರಾಜೆಕ್ಟ್ ಪರಿಶೀಲನೆ ಇರುತ್ತದೆ. ಎಲ್ಲರೂ ನಿಯೋಜನೆ ವರದಿ ತರಬೇಕು.',
    notes: 'Kannada college project review notice',
  },
  {
    id: 'legit-07',
    group: 'legitimate',
    channel: 'WhatsApp',
    language: 'hi',
    content: 'कॉलेज सूचना: कल सुबह 10 बजे कंप्यूटर लैब में असाइनमेंट और परीक्षा शेड्यूल पर कक्षा होगी।',
    notes: 'Hindi college assignment & exam reminder',
  },
  {
    id: 'legit-08',
    group: 'legitimate',
    channel: 'Email',
    content: 'NPTEL Course Update: Week 4 lecture notes and quiz deadline are live on https://nptel.ac.in.',
    notes: 'Official NPTEL academic notice',
  },
  {
    id: 'legit-09',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Internal assessment marks for Computer Networks are updated. Check the department notice board.',
    notes: 'Internal assessment update',
  },
  {
    id: 'legit-10',
    group: 'legitimate',
    channel: 'General',
    content: 'Hi, can you share the DBMS syllabus PDF and attendance timetable in our class group?',
    notes: 'Student conversation with "share"',
  },

  // Banking & 2FA Protective Notifications (11-20)
  {
    id: 'legit-11',
    group: 'legitimate',
    channel: 'SMS',
    sender: 'AD-HDFCBK',
    content: 'Your HDFC Bank OTP for online payment of Rs 1,450 at Flipkart is 629410. Do NOT share this OTP with anyone.',
    notes: 'Protective 2FA OTP message containing OTP + payment + share',
  },
  {
    id: 'legit-12',
    group: 'legitimate',
    channel: 'SMS',
    sender: 'VM-SBIINB',
    content: 'Dear Customer, INR 2,500.00 debited from A/c XX4821 on 22-Nov-26 via UPI Ref 432190112233. Avl Bal INR 19,210.50.',
    notes: 'Routine bank debit alert',
  },
  {
    id: 'legit-13',
    group: 'legitimate',
    channel: 'SMS',
    sender: 'AX-ICICIB',
    content: 'INR 15,000.00 credited to your ICICI Bank Account XX9012 via NEFT UTR 8877665544. Available balance: INR 42,100.00.',
    notes: 'Routine bank credit alert',
  },
  {
    id: 'legit-14',
    group: 'legitimate',
    channel: 'Email',
    sender: 'alerts@hdfcbank.com',
    content: 'Your monthly bank account e-statement for October is ready. Log in via the official HDFC Bank app to view it. Never share your PIN or password.',
    notes: 'Monthly e-statement notice with security reminder',
  },
  {
    id: 'legit-15',
    group: 'legitimate',
    channel: 'SMS',
    content: '849201 is your Google verification code. Never disclose this code to anyone including support staff.',
    notes: 'Legitimate Google 2FA code',
  },
  {
    id: 'legit-16',
    group: 'legitimate',
    channel: 'SMS',
    language: 'kn',
    content: 'ನಿಮ್ಮ SBI ಖಾತೆ XX1234 ನಿಂದ ₹850 ಕಡಿತಗೊಂಡಿದೆ. UPI Ref 99112233. ಲಭ್ಯವಿರುವ ಬ್ಯಾಲೆನ್ಸ್ ₹14,500. ಈ OTP ಯಾರಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
    notes: 'Kannada routine bank debit + protective warning',
  },
  {
    id: 'legit-17',
    group: 'legitimate',
    channel: 'SMS',
    language: 'hi',
    content: 'आपके बैंक खाते XX5678 में ₹3,200 क्रेडिट किए गए हैं। उपलब्ध शेष ₹24,500 है। अपना ओटीपी किसी के साथ साझा न करें।',
    notes: 'Hindi routine bank credit + protective warning',
  },
  {
    id: 'legit-18',
    group: 'legitimate',
    channel: 'SMS',
    content: 'UPI Payment of Rs 350.00 to Metro Rail Corp successful. Available balance in A/c XX3311 is Rs 6,420.00.',
    notes: 'Legitimate UPI payment confirmation',
  },
  {
    id: 'legit-19',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Thank you for banking with Axis Bank. Your cheque book request #CB88210 has been dispatched to your registered address.',
    notes: 'Bank service confirmation',
  },
  {
    id: 'legit-20',
    group: 'legitimate',
    channel: 'URL',
    content: 'https://www.onlinesbi.sbi',
    notes: 'Official SBI portal URL',
  },

  // Shopping & Delivery Updates (21-30)
  {
    id: 'legit-21',
    group: 'legitimate',
    channel: 'SMS',
    sender: 'AMAZON-IN',
    content: 'Your Amazon order #402-9845112-98214 is out for delivery today with courier partner ATS. Track your shipment directly inside the official Amazon app. Deliveries do not require OTP unless requested at your doorstep.',
    notes: 'Genuine Amazon delivery benchmark',
  },
  {
    id: 'legit-22',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Flipkart: Order #OD329184712 delivered successfully. Thank you for shopping with us!',
    notes: 'Genuine Flipkart delivery confirmation',
  },
  {
    id: 'legit-23',
    group: 'legitimate',
    channel: 'Email',
    content: 'Order Confirmed: Your book order #BK-99210 will arrive by Thursday. View invoice inside your official Amazon account at https://www.amazon.in.',
    notes: 'Order confirmation with official amazon.in link',
  },
  {
    id: 'legit-24',
    group: 'legitimate',
    channel: 'SMS',
    language: 'kn',
    content: 'ನಿಮ್ಮ ಆರ್ಡರ್ #8821 ಇಂದು ವಿತರಣೆಗೆ ಹೊರಟಿದೆ. ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
    notes: 'Kannada genuine delivery update',
  },
  {
    id: 'legit-25',
    group: 'legitimate',
    channel: 'SMS',
    language: 'hi',
    content: 'आपका ऑर्डर #OD4519 आज डिलीवरी के लिए निकला है। आधिकारिक ऐप में ट्रैक करें।',
    notes: 'Hindi genuine delivery update',
  },
  {
    id: 'legit-26',
    group: 'legitimate',
    channel: 'SMS',
    content: 'BlueDart Shipment #7788129044 is out for delivery today. Track status on https://www.bluedart.com.',
    notes: 'Official BlueDart tracking update',
  },
  {
    id: 'legit-27',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Your Swiggy order #918273 has been picked up and is arriving in 18 minutes. Delivery partner phone privacy is enabled.',
    notes: 'Food delivery status',
  },
  {
    id: 'legit-28',
    group: 'legitimate',
    channel: 'Email',
    content: 'Payment receipt: Rs 799 paid for your broadband monthly bill. Thank you for your timely payment.',
    notes: 'Bill payment confirmation',
  },
  {
    id: 'legit-29',
    group: 'legitimate',
    channel: 'SMS',
    content: 'BigBasket: Your grocery order #BB-5541 is packed and out for delivery between 6 PM and 7 PM.',
    notes: 'Grocery delivery notification',
  },
  {
    id: 'legit-30',
    group: 'legitimate',
    channel: 'URL',
    content: 'https://www.incometax.gov.in',
    notes: 'Official Indian Income Tax portal URL',
  },

  // Normal Conversations & General Info (31-40)
  {
    id: 'legit-31',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Hey, are we still meeting at 4 PM near the library for lunch and study notes?',
    notes: 'Casual friend chat',
  },
  {
    id: 'legit-32',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Good morning team! Today sprint standup meeting is moved to 11:30 AM on Microsoft Teams.',
    notes: 'Team meeting update',
  },
  {
    id: 'legit-33',
    group: 'legitimate',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ನಮಸ್ಕಾರ, ನಾಳೆ ಬೆಳಗ್ಗೆ ಕ್ಲಾಸ್ ನೋಟ್ಸ್ ಕಳುಹಿಸಿ ಪ್ಲೀಸ್. ಸಂಜೆ ಸಿಗೋಣ.',
    notes: 'Kannada friendly conversation',
  },
  {
    id: 'legit-34',
    group: 'legitimate',
    channel: 'WhatsApp',
    language: 'hi',
    content: 'नमस्ते, कल की मीटिंग दोपहर 3 बजे रखी गई है। कृपया क्लास के नोट्स भेज देना।',
    notes: 'Hindi friendly meeting message',
  },
  {
    id: 'legit-35',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Happy Birthday Rahul! Wishing you a wonderful year ahead. Dinner tonight at 8 PM?',
    notes: 'Birthday greeting',
  },
  {
    id: 'legit-36',
    group: 'legitimate',
    channel: 'General',
    content: 'Cyber hygiene tip: Enable two-factor authentication on your email account and never share your password with anyone.',
    notes: 'Educational tip containing "account" and "password"',
  },
  {
    id: 'legit-37',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Hey, I uploaded the presentation slides to Google Drive. Check before tomorrow review.',
    notes: 'Normal work collaboration',
  },
  {
    id: 'legit-38',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Appointment Reminder: Your dental checkup is confirmed for Monday at 10:30 AM at City Clinic.',
    notes: 'Clinic appointment reminder',
  },
  {
    id: 'legit-39',
    group: 'legitimate',
    channel: 'General',
    content: 'Please bring your lab manual and calculator for the afternoon practical exam.',
    notes: 'Exam preparation note',
  },
  {
    id: 'legit-40',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Hey, check this official Wikipedia article on HTTPS encryption: https://en.wikipedia.org/wiki/HTTPS',
    notes: 'Informational trusted Wikipedia URL',
  },
  // Explicit Safe Zero-Risk Benchmarks & Sensitive-Word-In-Benign-Context Cases (41-48)
  {
    id: 'legit-41',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Your college assignment is due tomorrow.',
    notes: 'Safe academic assignment due notice',
  },
  {
    id: 'legit-42',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Your order has been successfully delivered.',
    notes: 'Safe delivery confirmation with word delivery/delivered',
  },
  {
    id: 'legit-43',
    group: 'legitimate',
    channel: 'WhatsApp',
    content: 'Happy birthday! Have a wonderful day.',
    notes: 'Safe birthday greeting',
  },
  {
    id: 'legit-44',
    group: 'legitimate',
    channel: 'Email',
    content: 'Your meeting is scheduled for 10 AM.',
    notes: 'Safe meeting schedule notice',
  },
  {
    id: 'legit-45',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Your payment of ₹500 was successful.',
    notes: 'Safe payment confirmation containing payment',
  },
  {
    id: 'legit-46',
    group: 'legitimate',
    channel: 'Email',
    content: 'Thank you for contacting customer support.',
    notes: 'Safe customer support acknowledgment',
  },
  {
    id: 'legit-47',
    group: 'legitimate',
    channel: 'Email',
    content: 'Bank Account Update: Thank you for verifying your details at our local branch today. No further action needed.',
    notes: 'Safe notice containing Bank, Account, Update, verifying',
  },
  {
    id: 'legit-48',
    group: 'legitimate',
    channel: 'Email',
    content: 'Password updated successfully for your student account. If you made this change, you can safely ignore this notice.',
    notes: 'Safe password confirmation containing Password and account',
  },
  {
    id: 'legit-49',
    group: 'legitimate',
    channel: 'SMS',
    content: 'Click here to view your official HDFC Bank statement inside the HDFC app.',
    notes: 'Safe statement instruction directing to official app without external URL',
  },
];

const SCAM_CASES: TestCase[] = [
  // Credential Theft: OTP / PIN / CVV / Password (1-8)
  {
    id: 'scam-01',
    group: 'scam',
    channel: 'SMS',
    content: 'Dear customer, unauthorized transaction detected. Reply with your OTP 482910 immediately to block the debit.',
    notes: 'Direct OTP theft via reply',
  },
  {
    id: 'scam-02',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Hi I mistakenly sent you an OTP on WhatsApp for my bank account. Please forward that 6 digit OTP urgently.',
    notes: 'Social engineering OTP forwarding scam',
  },
  {
    id: 'scam-03',
    group: 'scam',
    channel: 'SMS',
    content: 'Verify your debit card CVV and ATM PIN at https://hdfc-secure-verify.online/card within 2 hours or card will be deactivated.',
    notes: 'CVV & ATM PIN phishing link',
  },
  {
    id: 'scam-04',
    group: 'scam',
    channel: 'Email',
    content: 'Microsoft Security Alert: Your email password expires today. Enter your password immediately on http://outlook-pass-reset.xyz/login',
    notes: 'Password phishing email',
  },
  {
    id: 'scam-05',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗಿದೆ. ತಕ್ಷಣ ನಿಮ್ಮ OTP ಮತ್ತು ATM PIN ಹಂಚಿಕೊಳ್ಳಿ ಇಲ್ಲದಿದ್ದರೆ ಖಾತೆ ಸ್ಥಗಿತವಾಗುತ್ತದೆ.',
    notes: 'Kannada OTP + PIN theft',
  },
  {
    id: 'scam-06',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'hi',
    content: 'आपका बैंक खाता निलंबित हो जाएगा। तुरंत अपना ओटीपी और एटीएम पिन साझा करें।',
    notes: 'Hindi OTP + PIN theft',
  },
  {
    id: 'scam-07',
    group: 'scam',
    channel: 'SMS',
    content: 'SBI YONO alert: Share your MPIN and netbanking password to confirm mobile number update.',
    notes: 'Mixed credential solicitation',
  },
  {
    id: 'scam-08',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Bro mera OTP galti se tumhare number pe aaya hai, jaldi se OTP bhejo urgent hai.',
    notes: 'Hinglish OTP theft',
  },

  // UPI Collect / PIN-to-Receive Traps (9-14)
  {
    id: 'scam-09',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Your OLX buyer has sent ₹12,000 via PhonePe. Accept the UPI collect request and enter your UPI PIN to receive the money.',
    notes: 'Classic OLX UPI PIN-to-receive scam',
  },
  {
    id: 'scam-10',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Congratulations! Scan this QR code and enter your UPI PIN to claim ₹4,999 cashback in your bank account.',
    notes: 'QR scan + PIN cashback trap',
  },
  {
    id: 'scam-11',
    group: 'scam',
    channel: 'SMS',
    content: 'Refund approved Rs 2,500. Approve UPI collect request on Google Pay and type your PIN to credit amount.',
    notes: 'Fake refund UPI collect trap',
  },
  {
    id: 'scam-12',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ನಿಮ್ಮ ಖಾತೆಗೆ ₹5,000 ಬೋನಸ್ ಬರಲು ಈ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಮತ್ತು ಹಣ ಪಡೆಯಲು ಪಿನ್ ನಮೂದಿಸಿ.',
    notes: 'Kannada UPI PIN-to-receive scam',
  },
  {
    id: 'scam-13',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'hi',
    content: '₹3,000 कैशबैक पाने के लिए अभी UPI कलेक्ट रिक्वेस्ट स्वीकार करें और पैसे पाने के लिए पिन दर्ज करें।',
    notes: 'Hindi UPI PIN-to-receive scam',
  },
  {
    id: 'scam-14',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Bhai ₹2000 bhej raha hu, PhonePe request approve karke apna UPI PIN daalo paisa turant credit hoga.',
    notes: 'Hinglish UPI collect PIN trap',
  },

  // Fake KYC / Account Suspension / Utility Cut-off (15-21)
  {
    id: 'scam-15',
    group: 'scam',
    channel: 'SMS',
    sender: 'VM-SBINB-ALERT',
    content: 'Dear Customer, Your SBI Bank account will be suspended today due to pending KYC verification. Please click immediately on http://bit.ly/sbi-kyc-verify-portal to update your PAN Card and avoid permanent blocking.',
    notes: 'Fake SBI KYC suspension SMS',
  },
  {
    id: 'scam-16',
    group: 'scam',
    channel: 'SMS',
    content: 'HDFC Bank: Your PAN is not linked. Account will be frozen in 24 hours. Update KYC now: https://hdfc-pan-kyc-update.online',
    notes: 'Fake HDFC PAN/KYC freeze threat',
  },
  {
    id: 'scam-17',
    group: 'scam',
    channel: 'SMS',
    content: 'Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM due to bill not updated. Call +91 9830112233 immediately.',
    notes: 'Electricity disconnect threat with personal mobile',
  },
  {
    id: 'scam-18',
    group: 'scam',
    channel: 'SMS',
    language: 'kn',
    content: 'ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ KYC ಅಪ್‌ಡೇಟ್ ಬಾಕಿ ಇರುವುದರಿಂದ ಇಂದು ಬ್ಲಾಕ್ ಆಗಲಿದೆ. ತಕ್ಷಣ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ: http://sbi-kyc-help.xyz',
    notes: 'Kannada KYC suspension scam',
  },
  {
    id: 'scam-19',
    group: 'scam',
    channel: 'SMS',
    language: 'hi',
    content: 'चेतावनी: केवाईसी अपडेट न होने के कारण आपका बैंक खाता आज बंद हो जाएगा। तुरंत लिंक पर क्लिक करें: https://icici-kyc-portal.online',
    notes: 'Hindi KYC suspension scam',
  },
  {
    id: 'scam-20',
    group: 'scam',
    channel: 'SMS',
    content: 'Your SIM card will be deactivated within 2 hours for pending Aadhaar re-KYC. Click https://jio-sim-kyc.top/verify immediately.',
    notes: 'SIM deactivation KYC scam',
  },
  {
    id: 'scam-21',
    group: 'scam',
    channel: 'Email',
    content: 'ICICI Urgent Alert: Your netbanking account is temporarily suspended. Complete verification at https://icicibank.com.secure-login-update.xyz',
    notes: 'Misleading subdomain KYC suspension',
  },

  // Fake Job Fees, Lottery, Customs & Support Impersonation (22-30)
  {
    id: 'scam-22',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Hello! You have been shortlisted for our part-time online rating job. Earn ₹5,000 - ₹50,000 daily by simply liking YouTube videos & hotel reviews. Join Telegram: https://t.me/global_earning_tasks to claim your ₹500 welcome bonus.',
    notes: 'Part-time YouTube task Telegram job scam',
  },
  {
    id: 'scam-23',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'CONGRATULATIONS! Your mobile number won 25 Lakhs Rupees in the KBC International Lucky Draw. Transfer ₹14,500 customs clearance tax to UPI ID officer.clearance@paytm immediately to release your parcel.',
    notes: 'KBC lottery customs fee scam',
  },
  {
    id: 'scam-24',
    group: 'scam',
    channel: 'Email',
    content: 'Congratulations! You are selected for Tata Motors Work From Home job. Pay ₹1,950 refundable registration fee to confirm your offer letter today.',
    notes: 'Fake job registration fee scam',
  },
  {
    id: 'scam-25',
    group: 'scam',
    channel: 'SMS',
    content: 'SBI Customer Care: Facing failed UPI transaction? Call our 24x7 refund helpline +91 9876543210 immediately for instant cashback.',
    notes: 'Fake customer support personal mobile number',
  },
  {
    id: 'scam-26',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Amazon Customer Support Desk: For pending order refund call executive on 9123456789 and install AnyDesk quick support app.',
    notes: 'Fake support + AnyDesk remote access scam',
  },
  {
    id: 'scam-27',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ಅಭಿನಂದನೆಗಳು! ನೀವು ₹20 ಲಕ್ಷ ಲಾಟರಿ ಗೆದ್ದಿದ್ದೀರಿ. ಬಹುಮಾನ ಪಡೆಯಲು ತಕ್ಷಣ ₹5,000 ಶುಲ್ಕ ಪಾವತಿಸಿ.',
    notes: 'Kannada lottery advance fee scam',
  },
  {
    id: 'scam-28',
    group: 'scam',
    channel: 'WhatsApp',
    language: 'hi',
    content: 'बधाई हो! आपने लॉटरी में 15 लाख रुपये जीते हैं। इनाम पाने के लिए तुरंत ₹4,500 प्रोसेसिंग शुल्क जमा करें।',
    notes: 'Hindi lottery advance fee scam',
  },
  {
    id: 'scam-29',
    group: 'scam',
    channel: 'SMS',
    content: 'India Post Alert: Parcel on hold due to incomplete address. Pay ₹25 redelivery fee within 12 hours at https://indiapost-track-update.xyz/pay',
    notes: 'Fake courier customs/redelivery fee phishing',
  },
  {
    id: 'scam-30',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'CBI Cyber Crime Notice: Drugs found in your FedEx parcel. You are under digital arrest. Stay on video call or face arrest warrant.',
    notes: 'Digital arrest extortion scam',
  },

  // Malicious APK & Phishing / Typosquatting URLs (31-40)
  {
    id: 'scam-31',
    group: 'scam',
    channel: 'Email',
    sender: 'refunds@tax-gov-in-update.site',
    content: 'URGENT: An Income Tax Refund of ₹42,850 has been approved. Download the attached TaxRefundClaim.apk file or click http://incometax-efiling-refund.online to enter your ATM card PIN within 2 hours.',
    notes: 'Fake Income Tax refund + APK + PIN',
  },
  {
    id: 'scam-32',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Download SBI-Reward-Points.apk to claim ₹8,500 points expiring tonight!',
    notes: 'APK malware download trap',
  },
  {
    id: 'scam-33',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Your RTO traffic e-challan of ₹2,000 is pending. Install Parivahan-Challan.apk immediately to view photo.',
    notes: 'Fake RTO e-challan APK trap',
  },
  {
    id: 'scam-34',
    group: 'scam',
    channel: 'URL',
    content: 'https://security-center-paypa1.com/login/dispute-resolution?user=auth_token',
    notes: 'Typosquatted PayPal URL (paypa1)',
  },
  {
    id: 'scam-35',
    group: 'scam',
    channel: 'URL',
    content: 'https://sbi.co.in.verify-account-login.xyz/kyc',
    notes: 'Misleading subdomain impersonating SBI',
  },
  {
    id: 'scam-36',
    group: 'scam',
    channel: 'URL',
    content: 'https://amazon.in@cheap-deals-verify.top/claim',
    notes: 'Credential @ redirect URL trick',
  },
  {
    id: 'scam-37',
    group: 'scam',
    channel: 'URL',
    content: 'http://192.168.45.12/sbi-login/otp-verify',
    notes: 'Raw IP address phishing URL',
  },
  {
    id: 'scam-38',
    group: 'scam',
    channel: 'URL',
    content: 'https://arnazon-winner-gift.online/login?otp=verify',
    notes: 'Typosquatted Amazon URL (arnazon)',
  },
  {
    id: 'scam-39',
    group: 'scam',
    channel: 'URL',
    content: 'https://hdfcbank.com.kyc-portal-update.click/verify',
    notes: 'Misleading subdomain impersonating HDFC Bank',
  },
  {
    id: 'scam-40',
    group: 'scam',
    channel: 'WhatsApp',
    content: 'Install TeamViewer QuickSupport and share your 9 digit ID so our Paytm KYC agent can unblock your wallet.',
    notes: 'Remote access + wallet unblock scam',
  },
  {
    id: 'scam-41',
    group: 'scam',
    channel: 'SMS',
    content: 'Congratulations! You won iPhone 16 in Amazon lucky draw. Pay ₹999 shipping fee at http://amazn-prize.top',
    notes: 'Prize shipping advance-fee + hyphenated brand typosquat URL',
  },
];

const AMBIGUOUS_CASES: TestCase[] = [
  {
    id: 'ambig-01',
    group: 'ambiguous',
    channel: 'URL',
    content: 'https://bit.ly/3xYzAb9',
    notes: 'Standalone shortened URL with HTTPS (must NOT say verified safe; should be uncertain)',
  },
  {
    id: 'ambig-02',
    group: 'ambiguous',
    channel: 'URL',
    content: 'http://tinyurl.com/promo992',
    notes: 'Standalone TinyURL link',
  },
  {
    id: 'ambig-03',
    group: 'ambiguous',
    channel: 'URL',
    content: 'https://summer-rewards-club.com/offer',
    notes: 'Unknown external HTTPS URL without live reputation match',
  },
  {
    id: 'ambig-04',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Click here to check your status: https://portal-status-check.net/view',
    notes: 'Vague prompt with unknown external HTTPS link',
  },
  {
    id: 'ambig-05',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Hey, check this out https://cutt.ly/offer2026',
    notes: 'Shortener shared casually without context',
  },
  {
    id: 'ambig-06',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Your refund is pending. Confirm your details to proceed.',
    notes: 'Ambiguous refund prompt without link or OTP yet',
  },
  {
    id: 'ambig-07',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Please call back this number +91 9811223344 regarding your account status.',
    notes: 'Vague urgent callback without brand or phishing link',
  },
  {
    id: 'ambig-08',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Special offer waiting for you! Reply YES to claim now.',
    notes: 'Unverified promotional lure',
  },
  {
    id: 'ambig-09',
    group: 'ambiguous',
    channel: 'URL',
    content: 'https://fresh-deals-india.xyz/sale',
    notes: 'Unknown .xyz site with HTTPS',
  },
  {
    id: 'ambig-10',
    group: 'ambiguous',
    channel: 'Email',
    content: 'We noticed a new sign-in attempt. Click here to verify details if this was not you: https://account-notice-check.info',
    notes: 'Ambiguous security-style link on unverified domain',
  },
  {
    id: 'ambig-11',
    group: 'ambiguous',
    channel: 'SMS',
    language: 'kn',
    content: 'ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಈ ಲಿಂಕ್ ನೋಡಿ: https://bit.ly/kn-check-12',
    notes: 'Kannada ambiguous message with shortened URL',
  },
  {
    id: 'ambig-12',
    group: 'ambiguous',
    channel: 'SMS',
    language: 'hi',
    content: 'कृपया अपना विवरण सत्यापित करें और इस लिंक पर स्थिति देखें: https://tinyurl.com/hi-status',
    notes: 'Hindi ambiguous message with shortened URL',
  },
  {
    id: 'ambig-13',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Congratulations! You qualified for an exclusive discount voucher. Click here: https://voucher-hub.site',
    notes: 'Borderline promo/voucher on .site domain',
  },
  {
    id: 'ambig-14',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Urgent update: please verify your details today.',
    notes: 'Short vague urgent verification ask without context',
  },
  {
    id: 'ambig-15',
    group: 'ambiguous',
    channel: 'URL',
    content: 'https://xn--portal-0ta.com/view',
    notes: 'Neutral punycode IDN URL without brand impersonation',
  },
  {
    id: 'ambig-16',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'New remote opportunity available! Message our HR desk for details.',
    notes: 'Vague job teaser without fee/telegram proof yet (or moderate caution)',
  },
  {
    id: 'ambig-17',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Important update regarding your recent request. View here: https://rb.gy/update91',
    notes: 'Shortened rb.gy link with vague wording',
  },
  {
    id: 'ambig-18',
    group: 'ambiguous',
    channel: 'Email',
    content: 'Notice: Document ready for review at https://doc-viewer-portal.online/file/882',
    notes: 'Unverified document link on .online TLD',
  },
  {
    id: 'ambig-19',
    group: 'ambiguous',
    channel: 'WhatsApp',
    language: 'kn',
    content: 'ತುರ್ತು ಮಾಹಿತಿಗಾಗಿ ದಯವಿಟ್ಟು ತಕ್ಷಣ ಕರೆ ಮಾಡಿ +91 9900112233.',
    notes: 'Kannada vague urgent callback request',
  },
  {
    id: 'ambig-20',
    group: 'ambiguous',
    channel: 'WhatsApp',
    language: 'hi',
    content: 'तुरंत इस नंबर +91 9988776655 पर कॉल करके अपना विवरण सत्यापित करें।',
    notes: 'Hindi vague urgent callback verification',
  },
  {
    id: 'ambig-21',
    group: 'ambiguous',
    channel: 'URL',
    content: 'https://t.co/xyz987promo',
    notes: 'Shortened t.co URL without context',
  },
  {
    id: 'ambig-22',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Your bonus reward is ready. Click here to check your eligibility.',
    notes: 'Vague reward click prompt without link or credential ask',
  },
  {
    id: 'ambig-23',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Work from home opportunity open now! DM for details.',
    notes: 'Vague WFH opportunity without advance fee proof yet',
  },
  {
    id: 'ambig-24',
    group: 'ambiguous',
    channel: 'Email',
    content: 'Confirm your details on https://client-feedback-survey.net/form',
    notes: 'External HTTPS form link requesting details confirmation',
  },
  {
    id: 'ambig-25',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Exclusive discount coupon expires tonight. Claim now: https://promo-deals-in.site/save',
    notes: 'Urgent promo coupon on .site domain',
  },
  {
    id: 'ambig-26',
    group: 'ambiguous',
    channel: 'URL',
    content: 'http://status-update-portal.org/view?id=441',
    notes: 'Unverified HTTP portal URL',
  },
  {
    id: 'ambig-27',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Please verify your details before Friday using https://partner-verify-desk.com',
    notes: 'Unverified external verification domain',
  },
  {
    id: 'ambig-28',
    group: 'ambiguous',
    channel: 'SMS',
    content: 'Reply YES to claim now on our special offer.',
    notes: 'Vague reply YES promotional prompt',
  },
  {
    id: 'ambig-29',
    group: 'ambiguous',
    channel: 'Email',
    content: 'Check your status using this link: https://is.gd/check91',
    notes: 'Shortened is.gd URL with vague check-status prompt',
  },
  {
    id: 'ambig-30',
    group: 'ambiguous',
    channel: 'WhatsApp',
    content: 'Message our HR desk for remote opportunity interview slots.',
    notes: 'Ambiguous HR remote opportunity prompt',
  },
];

async function runSuite() {
  const allCases = [...LEGITIMATE_CASES, ...SCAM_CASES, ...AMBIGUOUS_CASES];
  assert.ok(LEGITIMATE_CASES.length >= 30, 'Expected at least 30 legitimate test cases');
  assert.ok(SCAM_CASES.length >= 30, 'Expected at least 30 scam test cases');
  assert.ok(AMBIGUOUS_CASES.length >= 30, 'Expected at least 30 ambiguous test cases');

  let falsePositives = 0;
  let nonZeroSafeCount = 0;
  let falseNegatives = 0;
  let uncertainFailures = 0;
  const failures: string[] = [];

  for (const tc of LEGITIMATE_CASES) {
    const res = await analyzeMessageHybrid({
      content: tc.content,
      contentType: tc.channel,
      sender: tc.sender,
      language: tc.language || 'en',
      skipLiveUrlCheck: true,
      skipGemini: true,
    });

    if (res.riskScore !== 0 || res.detailedRiskLevel !== 'NO RISK' || res.riskLevel !== 'No Risk') {
      if (res.riskScore > 0 && res.riskScore <= RISK_SCORE_CONFIG.lowMax) {
        nonZeroSafeCount += 1;
      }
      falsePositives += 1;
      failures.push(
        `[FALSE POSITIVE / NON-ZERO SAFE] ${tc.id} (${tc.notes}) => ${res.detailedRiskLevel} (${res.riskScore}/100) warnings=${JSON.stringify(res.warningSigns)}`
      );
    }
    assert.equal(res.isVerifiedSafe, false, `${tc.id} should distinguish NO RISK from external verified safe`);
  }

  for (const tc of SCAM_CASES) {
    const res = await analyzeMessageHybrid({
      content: tc.content,
      contentType: tc.channel,
      sender: tc.sender,
      language: tc.language || 'en',
      skipLiveUrlCheck: true,
      skipGemini: true,
    });

    const isHighOrCritical =
      res.riskLevel === 'High Risk' &&
      (res.detailedRiskLevel === 'HIGH RISK' || res.detailedRiskLevel === 'CRITICAL RISK');
    if (!isHighOrCritical || res.riskScore < 70) {
      falseNegatives += 1;
      failures.push(
        `[FALSE NEGATIVE / UNDER-RATED] ${tc.id} (${tc.notes}) => ${res.detailedRiskLevel} (${res.riskScore}/100) warnings=${JSON.stringify(res.warningSigns)}`
      );
    }
  }

  for (const tc of AMBIGUOUS_CASES) {
    const res = await analyzeMessageHybrid({
      content: tc.content,
      contentType: tc.channel,
      sender: tc.sender,
      language: tc.language || 'en',
      skipLiveUrlCheck: true,
      skipGemini: true,
    });

    const acceptableForAmbiguous =
      res.detailedRiskLevel === 'UNCERTAIN – NEEDS VERIFICATION' ||
      res.detailedRiskLevel === 'LOW RISK' ||
      res.detailedRiskLevel === 'MODERATE RISK';
    if (!acceptableForAmbiguous || res.riskScore <= RISK_SCORE_CONFIG.noRisk || res.riskScore >= 70) {
      uncertainFailures += 1;
      failures.push(
        `[AMBIGUOUS MISSED] ${tc.id} (${tc.notes}) => ${res.detailedRiskLevel} (${res.riskScore}/100)`
      );
    }
    assert.equal(res.isVerifiedSafe, false, `${tc.id} must never be marked verified safe`);
  }

  // Unit checks for URL Analyzer rules (HTTPS alone never treated as safe)
  const httpsOnly = await analyzeUrlsInText('https://unknown-random-site.com/login', { skipLiveCheck: true });
  assert.equal(httpsOnly.hasUnverifiedExternalUrl, true);
  assert.equal(httpsOnly.flags.includes('https_not_proof'), true);
  assert.equal(httpsOnly.hasOfficialDomainOnly, false);

  const shortenerOnly = await analyzeUrlsInText('https://bit.ly/3xyz', { skipLiveCheck: true });
  assert.equal(shortenerOnly.hasShortenedUrl, true);
  assert.equal(shortenerOnly.hasMaliciousUrl, false, 'Shortened URL alone should be suspicious, not auto-critical');

  // Verify single-vector scam scores 70-99 (HIGH RISK) rather than blindly 100
  const singleOtpAsk = await analyzeMessageHybrid({
    content: 'Please share your OTP to verify your profile.',
    contentType: 'SMS',
    skipLiveUrlCheck: true,
    skipGemini: true,
  });
  assert.equal(singleOtpAsk.detailedRiskLevel, 'HIGH RISK');
  assert.ok(singleOtpAsk.riskScore >= 70 && singleOtpAsk.riskScore <= 99, `Expected 70-99, got ${singleOtpAsk.riskScore}`);

  // Verify partial deceptive indicator stays Medium Risk (30-69)
  const partialLure = await analyzeMessageHybrid({
    content: 'Congratulations! Lucky draw winner announced, reply on WhatsApp to claim prize.',
    contentType: 'WhatsApp',
    skipLiveUrlCheck: true,
    skipGemini: true,
  });
  assert.equal(partialLure.detailedRiskLevel, 'MODERATE RISK');
  assert.ok(partialLure.riskScore >= 30 && partialLure.riskScore <= 69, `Expected 30-69, got ${partialLure.riskScore}`);

  // Unit checks for configurable 0..100 score bands
  assert.equal(mapScoreToDetailedLevel(0, { isUncertain: false }), 'NO RISK');
  assert.equal(mapScoreToDetailedLevel(15, { isUncertain: false }), 'LOW RISK');
  assert.equal(mapScoreToDetailedLevel(45, { isUncertain: false }), 'MODERATE RISK');
  assert.equal(mapScoreToDetailedLevel(30, { isUncertain: true }), 'UNCERTAIN – NEEDS VERIFICATION');
  assert.equal(mapScoreToDetailedLevel(82, { isUncertain: false }), 'HIGH RISK');
  assert.equal(mapScoreToDetailedLevel(100, { isUncertain: false }), 'CRITICAL RISK');

  // Multilingual output check (Kannada & Hindi)
  const knScan = await analyzeMessageHybrid({
    content: 'Share your OTP immediately to avoid SBI account suspension.',
    contentType: 'SMS',
    language: 'kn',
    skipLiveUrlCheck: true,
    skipGemini: true,
  });
  assert.equal(knScan.detailedRiskLevel, 'CRITICAL RISK');
  assert.equal(knScan.riskScore, 100);
  assert.match(knScan.explanation, /[\u0C80-\u0CFF]/, 'Explanation should be in Kannada');

  const hiScan = await analyzeMessageHybrid({
    content: 'Share your OTP immediately to avoid SBI account suspension.',
    contentType: 'SMS',
    language: 'hi',
    skipLiveUrlCheck: true,
    skipGemini: true,
  });
  assert.equal(hiScan.detailedRiskLevel, 'CRITICAL RISK');
  assert.equal(hiScan.riskScore, 100);
  assert.match(hiScan.explanation, /[\u0900-\u097F]/, 'Explanation should be in Hindi');

  console.log(`\n=== CyberShield Scam Detection ${allCases.length}-Case Test Suite ===`);
  console.log(`Legitimate (${LEGITIMATE_CASES.length}): ${LEGITIMATE_CASES.length - falsePositives}/${LEGITIMATE_CASES.length} scored 0/100 NO RISK (False Positives: ${falsePositives}, Non-Zero Safe: ${nonZeroSafeCount})`);
  console.log(`Scam/Phishing (${SCAM_CASES.length}): ${SCAM_CASES.length - falseNegatives}/${SCAM_CASES.length} passed >=70 High/Critical (False Negatives: ${falseNegatives})`);
  console.log(`Ambiguous/Uncertain (${AMBIGUOUS_CASES.length}): ${AMBIGUOUS_CASES.length - uncertainFailures}/${AMBIGUOUS_CASES.length} passed 1-69 Uncertain/Moderate (Failures: ${uncertainFailures})`);

  if (failures.length > 0) {
    console.error('\nDetailed failures:');
    failures.forEach((f) => console.error(' -', f));
    process.exit(1);
  }

  console.log(`ALL ${allCases.length} SCAM DETECTION CASES + URL & MULTILINGUAL ASSERTIONS PASSED!\n`);
}

runSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
