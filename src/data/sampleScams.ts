export interface SampleScam {
  id: string;
  title: string;
  type: 'SMS' | 'WhatsApp' | 'Email' | 'URL';
  sender: string;
  content: string;
  expectedRisk: string;
}

export const SAMPLE_SCAMS: SampleScam[] = [
  {
    id: 'sbi-kyc-sms',
    title: 'Bank KYC Suspension Alert',
    type: 'SMS',
    sender: 'VM-SBINB-ALERT',
    content: 'Dear Customer, Your SBI Bank account will be suspended today due to pending KYC verification. Please click immediately on http://bit.ly/sbi-kyc-verify-portal to update your PAN Card and avoid permanent blocking.',
    expectedRisk: 'High Risk',
  },
  {
    id: 'whatsapp-part-time-job',
    title: 'Work From Home Part-Time ₹50,000/Day',
    type: 'WhatsApp',
    sender: '+91 98452 11984 (HR Priya - Global Media)',
    content: 'Hello! You have been shortlisted for our part-time online rating job. Earn ₹5,000 - ₹50,000 daily by simply liking YouTube videos & hotel reviews. No experience needed. Join our official Telegram group right now: https://t.me/global_earning_tasks to claim your ₹500 welcome bonus immediately.',
    expectedRisk: 'High Risk',
  },
  {
    id: 'urgency-income-tax-email',
    title: 'Income Tax Refund Approval Notification',
    type: 'Email',
    sender: 'refunds-portal@tax-gov-in-update.site',
    content: 'URGENT: An Income Tax Refund of ₹42,850 has been approved for your PAN account ending in 8421. However, due to incorrect bank IFSC details, the transfer could not be completed. Download the attached TaxRefundClaim.apk file or click here: http://incometax-efiling-refund.online to enter your ATM card PIN and verify your identity within 2 hours.',
    expectedRisk: 'High Risk',
  },
  {
    id: 'typosquat-paypal-url',
    title: 'Deceptive Account Verification Link',
    type: 'URL',
    sender: 'Unknown SMS',
    content: 'https://security-center-paypa1.com/login/dispute-resolution?user=auth_token',
    expectedRisk: 'High Risk',
  },
  {
    id: 'lottery-customs-whatsapp',
    title: 'KBC / International Lottery Courier Fee',
    type: 'WhatsApp',
    sender: '+44 7911 123456 (Agent Ronald - Customs Dept)',
    content: 'CONGRATULATIONS! Your mobile number won 25 Lakhs Rupees in the Kaun Banega Crorepati International Lucky Draw. Your cheque and gift box are on hold at Mumbai International Airport Customs. Transfer ₹14,500 customs clearance tax to UPI ID officer.clearance@paytm immediately to release your parcel.',
    expectedRisk: 'High Risk',
  },
  {
    id: 'legitimate-amazon-delivery',
    title: 'Legitimate Delivery Update (Benchmark)',
    type: 'SMS',
    sender: 'AMAZON-IN',
    content: 'Your Amazon order #402-9845112-98214 is out for delivery today with courier partner ATS. Track your shipment directly inside the official Amazon app. Deliveries do not require OTP unless requested at your doorstep.',
    expectedRisk: 'Low Risk',
  },
];
