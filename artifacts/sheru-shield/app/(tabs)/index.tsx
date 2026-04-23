import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Modal,
  Alert,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useApp, ChatMessage } from "@/context/AppContext";
import { ChatMessageRenderer } from "@/components/ChatMessageRenderer";
import { InputBar } from "@/components/InputBar";
import { IncomingCall } from "@/components/IncomingCall";

const PROTECTION_SCAM =
  "🚨 URGENT! Your SBI account will be blocked in 2 hours! Send OTP 847293 to customer care immediately to avoid suspension. Call: +91-9999-FRAUD";

const RANDOM_GAME_SCENARIOS = [
  "Congratulations! You won ₹2 lakh in lucky draw! Share your OTP to claim prize!",
  "Work from home — earn ₹5000 daily, 100% guaranteed! Apply now: earn-now.xyz",
  "Kal office ki meeting 11 baje hai. Please confirm. - Manager",
  "URGENT: Your Paytm KYC expired! Update now or account blocked: bit.ly/kyc-fake",
  "Aapka order deliver ho gaya. Receipt attached. - Amazon",
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { messages, addMessage, removeMessage, isProtectionActive, setIsProtectionActive, totalScore, analyzeText, analyzeUrl } = useApp();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [callVisible, setCallVisible] = useState(false);
  const [protectionAlertVisible, setProtectionAlertVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const protectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alertScaleAnim = useRef(new Animated.Value(0.8)).current;
  const useNative = Platform.OS !== "web";

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);


  const runAnalysis = useCallback(async (text: string, inputType: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    addMessage({ type: "user", text, inputType });
    scrollToBottom();

    await new Promise((r) => setTimeout(r, 200));
    const typingId = addMessage({ type: "typing" });
    scrollToBottom();

    await new Promise((r) => setTimeout(r, 1400));
    removeMessage(typingId);

    const result = inputType === "link" ? analyzeUrl(text) : analyzeText(text);

    if (Platform.OS === "web" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(result.sheruMessage);
      utter.lang = "hi-IN";
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }

    addMessage({ type: "risk", result });
    scrollToBottom();

    await new Promise((r) => setTimeout(r, 600));
    addMessage({ type: "story", result });
    scrollToBottom();

    const teachDelay = result.storyScenes.length * 9000 + 2500;
    setTimeout(() => {
      addMessage({ type: "teach", result });
      scrollToBottom();
      setTimeout(() => {
        addMessage({ type: "game", result });
        scrollToBottom();
      }, 900);
    }, teachDelay);

    Haptics.notificationAsync(
      result.level === "SAFE"
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );

    setIsAnalyzing(false);
  }, [isAnalyzing, addMessage, removeMessage, analyzeText, analyzeUrl]);

  const handleVoiceInput = () => {
    if (Platform.OS !== "web") {
      Alert.alert("Voice Input", "Web preview par voice work karta hai. Phone par Expo Go se try karo! 🎤");
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      Alert.alert("Sorry", "Aapka browser voice support nahi karta.");
      return;
    }
    const rec = new SR();
    rec.lang = "hi-IN";
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const t = e.results[0][0].transcript;
      if (t) runAnalysis(t, "text");
    };
    rec.onerror = () => Alert.alert("Voice Error", "Microphone access mil nahi raha. Manually type karo!");
    rec.start();
    addMessage({ type: "user", text: "🎤 Voice input sun raha hoon...", inputType: "audio" });
  };

  const handleRandomGame = () => {
    const scenario = RANDOM_GAME_SCENARIOS[Math.floor(Math.random() * RANDOM_GAME_SCENARIOS.length)];
    runAnalysis(scenario, "text");
  };

  const toggleProtection = () => {
    if (isProtectionActive) {
      setIsProtectionActive(false);
      if (protectionTimerRef.current) clearTimeout(protectionTimerRef.current);
      addMessage({ type: "user", text: "🔓 Protection Mode band kiya", inputType: "text" });
      addMessage({
        type: "risk",
        result: {
          level: "SAFE", score: 0, color: "#2E7D32", bgColor: "#E8F5E9",
          message: "Protection Mode deactivated. Stay safe!",
          sheruMessage: "Okay! Mujhe call karo jab zaroorat ho. Main hamesha yahan hoon! 🐯",
          scamType: "Protection Off", howItWorks: "", howToAvoid: "",
          storyScenes: [], gameQuestion: { question: "", options: [], correctIndex: 0, explanation: "" },
        },
      });
    } else {
      setIsProtectionActive(true);
      addMessage({ type: "user", text: "🔒 Protection Mode activate kiya!", inputType: "text" });
      addMessage({
        type: "risk",
        result: {
          level: "SAFE", score: 0, color: "#2E7D32", bgColor: "#E8F5E9",
          message: "Protection Mode active! Sheru aapka phone protect kar raha hai.",
          sheruMessage: "🔒 Main ON hoon! Koi bhi suspicious activity pe main turant alert dunga! 🐯",
          scamType: "Protection Active", howItWorks: "", howToAvoid: "",
          storyScenes: [], gameQuestion: { question: "", options: [], correctIndex: 0, explanation: "" },
        },
      });

      protectionTimerRef.current = setTimeout(() => {
        setProtectionAlertVisible(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Animated.spring(alertScaleAnim, { toValue: 1, useNativeDriver: useNative }).start();
      }, 6000);
    }
  };

  const handleProtectionAlertOk = () => {
    setProtectionAlertVisible(false);
    Animated.timing(alertScaleAnim, { toValue: 0.8, duration: 200, useNativeDriver: useNative }).start();
    setTimeout(() => {
      runAnalysis(PROTECTION_SCAM, "text");
    }, 300);
  };

  const handleCallResult = (type: string, name: string) => {
    const label = `📞 Incoming call from: ${name}`;
    runAnalysis(label + (type === "SCAM" ? " — free prize OTP urgent win money" : " — hello confirm meet"), "phone");
  };

  const renderItem = ({ item }: { item: ChatMessage }) => (
    <View style={styles.messageWrapper}>
      <ChatMessageRenderer message={item} />
    </View>
  );

  return (
    <View style={[styles.container]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 6 }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerEmoji}>🐯</Text>
          <View>
            <Text style={styles.headerTitle}>Sheru Shield AI</Text>
            <Text style={styles.headerSub}>Smart Scam Detector</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.scorePill}>
            <Text style={styles.scoreText}>⭐ {totalScore}</Text>
          </View>
          <TouchableOpacity
            style={[styles.protectionBtn, isProtectionActive && styles.protectionBtnActive]}
            onPress={toggleProtection}
            activeOpacity={0.8}
          >
            <Text style={styles.protectionBtnText}>{isProtectionActive ? "🔒" : "🔓"}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.callSimBtn}
            onPress={() => setCallVisible(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.callSimBtnText}>📞</Text>
          </TouchableOpacity>
        </View>
      </View>

      {isProtectionActive && (
        <View style={styles.protectionBanner}>
          <Text style={styles.protectionBannerText}>🔒 Sheru is protecting your phone 🐯</Text>
        </View>
      )}

      {/* Chat Area */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.chatContent, { paddingBottom: 12 }]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={scrollToBottom}
        ListFooterComponent={
          messages.length === 1 ? (
            <View style={styles.quickActions}>
              <Text style={styles.quickTitle}>Quick start karo:</Text>
              <View style={styles.quickRow}>
                <TouchableOpacity style={styles.quickBtn} onPress={handleRandomGame} activeOpacity={0.8}>
                  <Text style={styles.quickBtnEmoji}>🎮</Text>
                  <Text style={styles.quickBtnText}>Learn & Play</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setCallVisible(true)} activeOpacity={0.8}>
                  <Text style={styles.quickBtnEmoji}>📞</Text>
                  <Text style={styles.quickBtnText}>Call Simulation</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={toggleProtection} activeOpacity={0.8}>
                  <Text style={styles.quickBtnEmoji}>🔒</Text>
                  <Text style={styles.quickBtnText}>Protection Mode</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.voiceQuickBtn}
                onPress={handleVoiceInput}
                activeOpacity={0.8}
              >
                <Text style={styles.voiceQuickBtnText}>🎤 Bolo Sheru ko — Voice Input</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* Input Bar */}
      <View style={{ paddingBottom: bottomPad }}>
        <InputBar onSend={runAnalysis} disabled={isAnalyzing} />
      </View>

      {/* Incoming Call Modal */}
      <IncomingCall
        visible={callVisible}
        onClose={() => setCallVisible(false)}
        onResult={handleCallResult}
      />

      {/* Protection Alert Modal */}
      <Modal visible={protectionAlertVisible} transparent animationType="fade">
        <View style={styles.alertOverlay}>
          <Animated.View style={[styles.alertBox, { transform: [{ scale: alertScaleAnim }] }]}>
            <Text style={styles.alertEmoji}>🚨</Text>
            <Text style={styles.alertTitle}>Sheru Alert!</Text>
            <Text style={styles.alertMsg}>
              Suspicious activity detect hui! Ek dangerous message mila hai aapke phone mein!
            </Text>
            <TouchableOpacity style={styles.alertOkBtn} onPress={handleProtectionAlertOk} activeOpacity={0.8}>
              <Text style={styles.alertOkText}>🔍 Dekho Kya Mila!</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.alertDismiss}
              onPress={() => setProtectionAlertVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.alertDismissText}>Baad mein dekhenge</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
  },
  header: {
    backgroundColor: "#E65100",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 6,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerEmoji: { fontSize: 32 },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  scorePill: {
    backgroundColor: "#FFD700",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  scoreText: { fontSize: 13, fontWeight: "800", color: "#4A3000" },
  protectionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
  },
  protectionBtnActive: {
    backgroundColor: "#2E7D32",
    borderColor: "#4CAF50",
  },
  protectionBtnText: { fontSize: 18 },
  callSimBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.4)",
  },
  callSimBtnText: { fontSize: 18 },
  protectionBanner: {
    backgroundColor: "#2E7D32",
    paddingVertical: 7,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  protectionBannerText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 13,
  },
  chatContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    gap: 14,
  },
  messageWrapper: {
    marginBottom: 2,
  },
  quickActions: {
    marginTop: 20,
    gap: 12,
  },
  quickTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8B4513",
    textAlign: "center",
  },
  quickRow: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
  },
  quickBtn: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 6,
    flex: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: "#FFCC80",
  },
  quickBtnEmoji: { fontSize: 26 },
  quickBtnText: { fontSize: 11, fontWeight: "700", color: "#5D4000", textAlign: "center" },
  voiceQuickBtn: {
    backgroundColor: "#BF360C",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    marginHorizontal: 20,
  },
  voiceQuickBtnText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  alertBox: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 14,
    width: "100%",
    maxWidth: 360,
    borderWidth: 3,
    borderColor: "#C62828",
  },
  alertEmoji: { fontSize: 60 },
  alertTitle: { fontSize: 26, fontWeight: "800", color: "#C62828" },
  alertMsg: { fontSize: 15, color: "#444", textAlign: "center", lineHeight: 22 },
  alertOkBtn: {
    backgroundColor: "#C62828",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    width: "100%",
    alignItems: "center",
  },
  alertOkText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  alertDismiss: { paddingVertical: 6 },
  alertDismissText: { color: "#999", fontSize: 14 },
});
