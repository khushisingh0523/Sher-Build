import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SheruAvatar } from "@/components/SheruAvatar";
import { ResultCard } from "@/components/ResultCard";
import { analyzeTextLogic } from "@/context/AppContext";
import { AnalysisResult } from "@/context/AppContext";

const SCAM_DOMAINS = [
  "free-money", "win-prize", "lucky-draw", "claim-reward", "bank-verify",
  "otp-confirm", "urgent-update", "account-suspended", "bit.ly", "tinyurl",
  "lottery", "prize-claim", "cash-win"
];

const SUSPICIOUS_DOMAINS = [
  "verify", "update", "login", "secure", "banking", "payment-confirm"
];

function analyzeUrl(url: string): AnalysisResult {
  const lower = url.toLowerCase();
  let score = 0;

  for (const kw of SCAM_DOMAINS) {
    if (lower.includes(kw)) score += 4;
  }
  for (const kw of SUSPICIOUS_DOMAINS) {
    if (lower.includes(kw)) score += 2;
  }

  if (!lower.startsWith("https://")) score += 2;
  if (lower.includes("http://")) score += 3;

  const domainParts = lower.replace(/https?:\/\//, "").split(".").length;
  if (domainParts > 4) score += 2;

  let level: "SAFE" | "SUSPICIOUS" | "SCAM";
  let color: string;
  let bgColor: string;
  let message: string;
  let sheruMessage: string;
  let story: string;

  if (score >= 6) {
    level = "SCAM";
    color = "#C62828";
    bgColor = "#FFEBEE";
    message = "Yeh website bahut dangerous hai! Bilkul mat kholna!";
    sheruMessage = "Arre ruk jao! Yeh fake website hai! 🚨🐯";
    story = "Priya ne ek link khola jisme likha tha 'Apna account verify karo'. Usne apna password dala aur hackers ne uska account chura liya. Sheru kehta hai: Koi bhi unknown link kabhi mat kholo! 🐯";
  } else if (score >= 2) {
    level = "SUSPICIOUS";
    color = "#F57F17";
    bgColor = "#FFFDE7";
    message = "Yeh website thodi suspicious lagti hai. Koi bhi details mat daalna!";
    sheruMessage = "Hmm... yeh link safe nahi lagta! 👀🐯";
    story = "Raju ko ek link mila 'banking-verify.site'. Usne apna OTP dala aur baad mein pata chala uske saath fraud hua. Always check the real URL! 🐯";
  } else {
    level = "SAFE";
    color = "#2E7D32";
    bgColor = "#E8F5E9";
    message = "Yeh website safe lagti hai! HTTPS use ho raha hai.";
    sheruMessage = "Safe hai, tension mat lo! 👍🐯";
    story = "Yeh website secure lagti hai — HTTPS hai aur domain normal hai. Phir bhi apni personal details carefully hi share karna! 🐯";
  }

  return { level, score, color, bgColor, message, sheruMessage, story };
}

const EXAMPLE_URLS = [
  "http://win-prize-click-here.com/claim",
  "https://bank-verify-otp.in/secure",
  "https://www.google.com",
  "http://lottery-winner-2024.xyz/claim-now",
  "https://amazon.in/deals",
];

export default function WebsiteScreen() {
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCheck = async () => {
    if (!url.trim()) {
      Alert.alert("Arre!", "Pehle koi URL daalo! 🌐");
      return;
    }
    let checkUrl = url.trim();
    if (!checkUrl.startsWith("http")) checkUrl = "http://" + checkUrl;

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 700));
    const res = analyzeUrl(checkUrl);
    setResult(res);
    setLoading(false);
    Haptics.notificationAsync(
      res.level === "SAFE"
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 10, paddingBottom: bottomPad + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Wapas</Text>
          </TouchableOpacity>
          <SheruAvatar
            size="md"
            expression={result ? (result.level === "SAFE" ? "happy" : "alert") : "thinking"}
            message="Koi bhi link paste karo — main check karunga! 🌐"
          />
          <Text style={styles.title}>🌐 Website Check</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.label}>Website ka link yahan daalo:</Text>
          <TextInput
            style={styles.urlInput}
            placeholder="e.g. https://example.com"
            placeholderTextColor="#BDBDBD"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
          <TouchableOpacity
            style={[styles.checkBtn, loading && { opacity: 0.7 }]}
            onPress={handleCheck}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.checkBtnText}>🔍 Check Karo!</Text>
            )}
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>🐯 Sheru website scan kar raha hai...</Text>
          </View>
        )}

        {result && !loading && <ResultCard result={result} />}

        <View style={styles.examplesSection}>
          <Text style={styles.examplesTitle}>🧪 Examples try karo:</Text>
          {EXAMPLE_URLS.map((ex) => (
            <TouchableOpacity
              key={ex}
              style={styles.exampleChip}
              onPress={() => { setUrl(ex); setResult(null); }}
              activeOpacity={0.7}
            >
              <Text style={styles.exampleText} numberOfLines={1}>{ex}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tipsBox}>
          <Text style={styles.tipsTitle}>🔐 Safe Website ke Signs:</Text>
          <Text style={styles.tipsText}>✅ HTTPS se shuru hota hai</Text>
          <Text style={styles.tipsText}>✅ Domain simple aur clear hota hai</Text>
          <Text style={styles.tipsText}>❌ HTTP only = unsafe!</Text>
          <Text style={styles.tipsText}>❌ Bahut lamba ya strange domain</Text>
          <Text style={styles.tipsText}>❌ "Free", "Win", "Prize" words in URL</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3E5F5" },
  scroll: { paddingHorizontal: 20 },
  header: { alignItems: "center", paddingBottom: 20, gap: 12 },
  backBtn: { alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 4 },
  backText: { color: "#4527A0", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 26, fontWeight: "800", color: "#4527A0" },
  inputSection: { gap: 12, marginBottom: 16 },
  label: { fontSize: 15, fontWeight: "600", color: "#4527A0" },
  urlInput: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#CE93D8",
    padding: 16,
    fontSize: 15,
    color: "#333",
  },
  checkBtn: {
    backgroundColor: "#4527A0",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#4527A0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  checkBtnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  loadingBox: {
    backgroundColor: "#EDE7F6",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  loadingText: { fontSize: 16, color: "#4527A0", fontWeight: "600" },
  examplesSection: { marginTop: 20, gap: 10 },
  examplesTitle: { fontSize: 15, fontWeight: "700", color: "#4527A0" },
  exampleChip: {
    backgroundColor: "#EDE7F6",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: "#B39DDB",
  },
  exampleText: { fontSize: 13, color: "#4527A0", fontFamily: "monospace" as any },
  tipsBox: {
    backgroundColor: "#E8F5E9",
    borderRadius: 16,
    padding: 16,
    gap: 6,
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: "#A5D6A7",
  },
  tipsTitle: { fontSize: 14, fontWeight: "700", color: "#2E7D32", marginBottom: 4 },
  tipsText: { fontSize: 13, color: "#388E3C", lineHeight: 20 },
});
