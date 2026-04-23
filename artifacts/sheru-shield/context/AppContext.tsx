import React, { createContext, useContext, useState, ReactNode } from "react";

export type TrustLevel = "SAFE" | "SUSPICIOUS" | "SCAM";

export interface AnalysisResult {
  level: TrustLevel;
  score: number;
  message: string;
  sheruMessage: string;
  color: string;
  bgColor: string;
  scamType: string;
  howItWorks: string;
  howToAvoid: string;
  storyScenes: StoryScene[];
  gameQuestion: GameQuestion;
}

export interface StoryScene {
  speaker: "scammer" | "user" | "sheru";
  text: string;
  emoji: string;
}

export interface GameQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type MessageType =
  | { type: "user"; text: string; inputType?: string }
  | { type: "typing" }
  | { type: "risk"; result: AnalysisResult }
  | { type: "story"; result: AnalysisResult }
  | { type: "teach"; result: AnalysisResult }
  | { type: "game"; result: AnalysisResult; id: string };

export interface ChatMessage {
  id: string;
  payload: MessageType;
}

interface AppContextType {
  messages: ChatMessage[];
  addMessage: (payload: MessageType) => string;
  removeMessage: (id: string) => void;
  isProtectionActive: boolean;
  setIsProtectionActive: (v: boolean) => void;
  totalScore: number;
  addScore: (pts: number) => void;
  analyzeText: (text: string) => AnalysisResult;
  analyzeUrl: (url: string) => AnalysisResult;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SCAM_KEYWORDS = [
  "otp", "urgent", "win", "winner", "lottery", "prize", "click here",
  "bank account", "credit card", "verify", "suspended", "blocked",
  "free money", "cash prize", "claim now", "limited time", "act now",
  "congratulations", "selected", "lucky", "crore", "lakh", "paytm kyc",
  "aadhar link", "pan card", "recharge free", "earn daily",
  "investment", "double money", "guaranteed", "100%", "whatsapp forward",
  "customer care", "refund", "cashback offer", "job offer", "work from home",
];

const SUSPICIOUS_KEYWORDS = [
  "money", "send", "transfer", "login", "password", "account",
  "bank", "payment", "offer", "discount", "register", "apply now",
  "personal details", "income", "earn", "profit", "return", "loan",
];

const SCAM_STORIES: StoryScene[][] = [
  [
    { speaker: "scammer", text: "Congratulations! Aapne ₹50,000 jeete hain! 🎉", emoji: "🕵️" },
    { speaker: "user", text: "Waah! Really? Mujhe kya karna hoga? 😮", emoji: "🧑" },
    { speaker: "scammer", text: "Abhi OTP share karo — sirf 5 minutes mein paise milenge!", emoji: "🕵️" },
    { speaker: "user", text: "Okay, OTP hai... 847293...", emoji: "🧑" },
    { speaker: "sheru", text: "RUKO! Yeh SCAM hai! OTP share karna = paise jaana! 🚨", emoji: "🐯" },
  ],
  [
    { speaker: "scammer", text: "Aapka bank account suspend ho raha hai! Turant verify karein!", emoji: "🕵️" },
    { speaker: "user", text: "Kya?! Main ghabra gaya... kya karun? 😰", emoji: "🧑" },
    { speaker: "scammer", text: "Yeh link kholein aur apna password dalein!", emoji: "🕵️" },
    { speaker: "sheru", text: "EK SECOND! Yeh phishing link hai. Bank kabhi aisa nahi karta! 🐯", emoji: "🐯" },
  ],
];

const SUSPICIOUS_STORIES: StoryScene[][] = [
  [
    { speaker: "scammer", text: "Sir, ek special offer hai — 50% cashback abhi!", emoji: "🕵️" },
    { speaker: "user", text: "Interesting... kaise milega yeh cashback? 🤔", emoji: "🧑" },
    { speaker: "scammer", text: "Bas apna account number share karo!", emoji: "🕵️" },
    { speaker: "sheru", text: "Ruko! Kisi ko bhi account details mat do. Verify karo pehle! 👀🐯", emoji: "🐯" },
  ],
];

const SAFE_STORIES: StoryScene[][] = [
  [
    { speaker: "user", text: "Yeh message aaya: 'Kal meeting 3 baje hai' 😊", emoji: "🧑" },
    { speaker: "sheru", text: "Dekha mainne! Koi suspicious word nahi — bilkul safe! ✅🐯", emoji: "🐯" },
    { speaker: "user", text: "Great, thank you Sheru! 👍", emoji: "🧑" },
    { speaker: "sheru", text: "Hamesha yaad rakho: OTP, password, bank details kabhi share nahi karna! 🛡️🐯", emoji: "🐯" },
  ],
];

const SCAM_GAMES: GameQuestion[] = [
  {
    question: "Scammer ne kya maanga?",
    options: ["OTP 🔢", "Address 🏠", "Email ID 📧"],
    correctIndex: 0,
    explanation: "Scammer ne OTP maanga! Yaad rakho: OTP share karna bank account khaali kara sakta hai!",
  },
  {
    question: "Aapko kya karna chahiye tha?",
    options: ["OTP de dena", "Call kaat dena ✅", "Link kholna"],
    correctIndex: 1,
    explanation: "Sahi! Unknown caller ko OTP dena ya link kholna kabhi mat karo. Turant call kaato!",
  },
];

const SUSPICIOUS_GAMES: GameQuestion[] = [
  {
    question: "Kya aapko account details share karni chahiye thi?",
    options: ["Haan, offer acha tha", "Nahi, verify karo pehle ✅", "Sochke dete hain"],
    correctIndex: 1,
    explanation: "Bilkul nahi! Kisi bhi 'special offer' ke liye account details mat do. Pehle official website par check karo!",
  },
];

const SAFE_GAMES: GameQuestion[] = [
  {
    question: "Yeh message safe kyun hai?",
    options: ["OTP maanga hai", "Koi dangerous word nahi ✅", "Link diya hai"],
    correctIndex: 1,
    explanation: "Sahi! Safe messages mein koi OTP, prize, ya urgent link nahi hoti. Simple aur clear hote hain!",
  },
];

export function analyzeTextLogic(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  let score = 0;

  for (const kw of SCAM_KEYWORDS) {
    if (lower.includes(kw)) score += 3;
  }
  for (const kw of SUSPICIOUS_KEYWORDS) {
    if (lower.includes(kw)) score += 1;
  }

  let level: TrustLevel;
  let color: string;
  let bgColor: string;
  let sheruMessage: string;
  let message: string;
  let scamType: string;
  let howItWorks: string;
  let howToAvoid: string;
  let storyScenes: StoryScene[];
  let gameQuestion: GameQuestion;

  if (score >= 6) {
    level = "SCAM";
    color = "#C62828";
    bgColor = "#FFEBEE";
    sheruMessage = "Arre ruk jao! Yeh pakka SCAM hai! Kuch bhi share mat karo! 🚨🐯";
    message = "Yeh ek SCAM hai! Kabhi bhi OTP, password, ya bank details share mat karo!";
    scamType = "Financial / OTP Scam";
    howItWorks = "Scammer fake prize ya emergency bana ke aapka OTP ya bank details maangta hai. Ek baar mile, toh account khaali ho sakta hai!";
    howToAvoid = "1. OTP kabhi share mat karo\n2. Unknown links mat kholo\n3. Bank ki official website se verify karo\n4. Suspicious calls turant kaato";
    storyScenes = SCAM_STORIES[Math.floor(Math.random() * SCAM_STORIES.length)];
    gameQuestion = SCAM_GAMES[Math.floor(Math.random() * SCAM_GAMES.length)];
  } else if (score >= 2) {
    level = "SUSPICIOUS";
    color = "#F57F17";
    bgColor = "#FFFDE7";
    sheruMessage = "Hmm... yeh thoda suspicious lag raha hai. Dhyan rakho! 👀🐯";
    message = "Yeh message suspicious lagta hai. Koi bhi link ya details share karne se pehle verify karo!";
    scamType = "Phishing / Fake Offer";
    howItWorks = "Yeh messages aapko lure karte hain fake offers ya urgent situations se. Purpose hota hai aapki personal information lena.";
    howToAvoid = "1. Kisi bhi offer ko official source pe check karo\n2. Personal details sirf trusted sites pe dalo\n3. Too-good-to-be-true = fraud!";
    storyScenes = SUSPICIOUS_STORIES[0];
    gameQuestion = SUSPICIOUS_GAMES[0];
  } else {
    level = "SAFE";
    color = "#2E7D32";
    bgColor = "#E8F5E9";
    sheruMessage = "Safe hai bhai! Koi danger nahi dikh raha. Tension mat lo! 👍🐯";
    message = "Yeh message safe lagta hai! Koi obvious scam signs nahi mili.";
    scamType = "Safe Message";
    howItWorks = "Is message mein koi red flags nahi hain — koi OTP, prize, urgent link, ya bank request nahi.";
    howToAvoid = "Always stay alert! Even safe-looking messages mein kabhi bhi OTP ya bank details share mat karo.";
    storyScenes = SAFE_STORIES[0];
    gameQuestion = SAFE_GAMES[0];
  }

  return {
    level, score, color, bgColor, message, sheruMessage,
    scamType, howItWorks, howToAvoid, storyScenes, gameQuestion,
  };
}

export function analyzeUrlLogic(url: string): AnalysisResult {
  const lower = url.toLowerCase();
  let score = 0;
  const scamUrlWords = ["free-money", "win-prize", "lucky-draw", "claim-reward", "bank-verify",
    "otp-confirm", "urgent-update", "account-suspended", "lottery", "prize-claim", "cash-win", "earn-now", "job-offer-home"];
  const suspiciousUrlWords = ["verify", "update", "login-secure", "banking", "payment-confirm"];

  for (const kw of scamUrlWords) { if (lower.includes(kw)) score += 4; }
  for (const kw of suspiciousUrlWords) { if (lower.includes(kw)) score += 2; }
  if (!lower.startsWith("https://")) score += 2;
  if (lower.includes("http://")) score += 2;
  const parts = lower.replace(/https?:\/\//, "").split(".");
  if (parts.length > 4) score += 2;

  return analyzeTextLogic(url + " " + (score >= 6 ? "otp urgent win prize" : score >= 2 ? "bank verify" : "hello"));
}

let msgCounter = 0;
function newId() { return `msg-${++msgCounter}-${Date.now()}`; }

export function AppProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      payload: {
        type: "user",
        text: "👋 Namaste! Main hoon Sheru 🐯 — aapka Smart Scam Detector! Koi bhi message, link, ya number yahan paste karo — main check karunga!",
      },
    },
  ]);
  const [isProtectionActive, setIsProtectionActive] = useState(false);
  const [totalScore, setTotalScore] = useState(0);

  const addMessage = (payload: MessageType): string => {
    const id = newId();
    setMessages((prev) => [...prev, { id, payload }]);
    return id;
  };

  const removeMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const addScore = (pts: number) => setTotalScore((s) => s + pts);

  const analyzeText = (text: string) => analyzeTextLogic(text);
  const analyzeUrl = (url: string) => analyzeUrlLogic(url);

  return (
    <AppContext.Provider value={{
      messages, addMessage, removeMessage,
      isProtectionActive, setIsProtectionActive,
      totalScore, addScore,
      analyzeText, analyzeUrl,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
