import React, { createContext, useContext, useState, ReactNode } from "react";

export type TrustLevel = "SAFE" | "SUSPICIOUS" | "SCAM" | null;

export interface AnalysisResult {
  level: TrustLevel;
  score: number;
  message: string;
  sheruMessage: string;
  story: string;
  color: string;
  bgColor: string;
}

interface AppContextType {
  result: AnalysisResult | null;
  setResult: (r: AnalysisResult | null) => void;
  isProtectionActive: boolean;
  setIsProtectionActive: (v: boolean) => void;
  gameScore: number;
  setGameScore: (v: number) => void;
  analyzeText: (text: string) => AnalysisResult;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SCAM_KEYWORDS = [
  "otp", "urgent", "win", "winner", "lottery", "prize", "click here",
  "bank account", "credit card", "verify", "suspended", "blocked",
  "free money", "cash prize", "claim now", "limited time", "act now",
  "congratulations", "selected", "lucky", "crore", "lakh", "paytm kyc",
  "aadhar link", "pan card", "recharge free", "earn daily",
  "investment", "double money", "guaranteed", "100%", "whatsapp forward"
];

const SUSPICIOUS_KEYWORDS = [
  "money", "send", "transfer", "login", "password", "account",
  "bank", "payment", "offer", "discount", "register", "apply now",
  "personal details", "income", "earn", "profit", "return"
];

const SCAM_STORIES: Record<TrustLevel & string, string> = {
  SCAM: "Ramesh ko ek message aaya: 'Aapne 50 lakh rupye jeete hain! Abhi OTP share karein.' Usne OTP de diya aur uske account se saare paise chale gaye. Sheru ne warn kiya tha — sun lena chahiye tha! 🐯",
  SUSPICIOUS: "Sunita ko ek call aaya jisme kaha: 'Aapka bank account band hone wala hai.' Usne apni details share ki aur baad mein pata chala yeh fraud tha. Hamesha check karo pehle! 🐯",
  SAFE: "Yeh message bilkul safe lagta hai! Koi suspicious keywords nahi mile. Lekin hamesha careful rehna — Sheru ki yahi salah hai! 🐯"
};

const SHERU_MESSAGES: Record<string, string> = {
  SCAM: "Arre ruk jao! Yeh SCAM hai! Bilkul mat karo yeh! 🚨🐯",
  SUSPICIOUS: "Hmm... yeh thoda suspicious lag raha hai, zaroor check karo! 👀🐯",
  SAFE: "Safe hai bhai, tension mat lo! 👍🐯"
};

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
  let message: string;

  if (score >= 6) {
    level = "SCAM";
    color = "#C62828";
    bgColor = "#FFEBEE";
    message = "Yeh ek SCAM hai! Kabhi bhi apni personal details ya OTP share mat karo!";
  } else if (score >= 2) {
    level = "SUSPICIOUS";
    color = "#F57F17";
    bgColor = "#FFFDE7";
    message = "Yeh message suspicious lagta hai. Kisi bhi link pe click karne se pehle sochlo!";
  } else {
    level = "SAFE";
    color = "#2E7D32";
    bgColor = "#E8F5E9";
    message = "Yeh message safe lagta hai! Koi obvious scam signs nahi mili.";
  }

  return {
    level,
    score,
    color,
    bgColor,
    message,
    sheruMessage: SHERU_MESSAGES[level],
    story: SCAM_STORIES[level],
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isProtectionActive, setIsProtectionActive] = useState(false);
  const [gameScore, setGameScore] = useState(0);

  const analyzeText = (text: string): AnalysisResult => {
    return analyzeTextLogic(text);
  };

  return (
    <AppContext.Provider
      value={{
        result,
        setResult,
        isProtectionActive,
        setIsProtectionActive,
        gameScore,
        setGameScore,
        analyzeText,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
