import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SheruAvatar } from "@/components/SheruAvatar";
import { ResultCard } from "@/components/ResultCard";
import { useApp } from "@/context/AppContext";

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export default function VoiceScreen() {
  const insets = useSafeAreaInsets();
  const { analyzeText } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeText> | null>(null);
  const [loading, setLoading] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const startPulse = () => {
    pulseRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    pulseRef.current.start();
  };

  const stopPulse = () => {
    pulseRef.current?.stop();
    Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  const startListening = () => {
    if (Platform.OS !== "web") {
      Alert.alert(
        "Voice Feature",
        "Voice recognition works on web. Phone par aap manually text type kar sakte ho! 🎤",
        [{ text: "OK" }]
      );
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      Alert.alert("Sorry!", "Aapka browser voice support nahi karta. Text type karein! 😅");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    setIsListening(true);
    setTranscript("");
    setResult(null);
    startPulse();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
    };

    recognition.onend = () => {
      setIsListening(false);
      stopPulse();
    };

    recognition.onerror = () => {
      setIsListening(false);
      stopPulse();
    };

    recognition.start();
  };

  const handleAnalyze = async () => {
    if (!transcript.trim()) {
      Alert.alert("Arre!", "Pehle kuch bolo ya type karo! 🎤");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const res = analyzeText(transcript);
    setResult(res);
    setLoading(false);

    if (Platform.OS === "web" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(res.sheruMessage);
      utter.lang = "hi-IN";
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }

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
            expression={isListening ? "alert" : "happy"}
            message={isListening ? "Sun raha hoon... bolte raho! 👂" : "Microphone dabao aur bolo!"}
          />
          <Text style={styles.title}>🎤 Bolo Sheru ko</Text>
        </View>

        <View style={styles.micSection}>
          <Animated.View style={[styles.micRing, { transform: [{ scale: pulseAnim }] }]}>
            <TouchableOpacity
              style={[styles.micBtn, isListening && styles.micBtnActive]}
              onPress={isListening ? () => setIsListening(false) : startListening}
              activeOpacity={0.8}
            >
              <Text style={styles.micEmoji}>{isListening ? "⏹" : "🎤"}</Text>
            </TouchableOpacity>
          </Animated.View>
          <Text style={styles.micStatus}>
            {isListening ? "🔴 Sun raha hoon..." : "Tap karo aur bolo"}
          </Text>
        </View>

        {transcript ? (
          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptLabel}>📝 Aapne kaha:</Text>
            <Text style={styles.transcriptText}>"{transcript}"</Text>
            <TouchableOpacity style={styles.analyzeBtn} onPress={handleAnalyze} activeOpacity={0.8}>
              <Text style={styles.analyzeBtnText}>🔍 Check Karo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.hintBox}>
            <Text style={styles.hintTitle}>📢 Kya bol sakte ho?</Text>
            <Text style={styles.hintText}>
              "Main OTP lena chahta hoon"{"\n"}
              "Mujhe bank se call aaya hai"{"\n"}
              "Maine lottery jeeti hai"{"\n"}
              "Yeh link safe hai kya?"
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>🐯 Sheru sun raha hai...</Text>
          </View>
        )}

        {result && !loading && <ResultCard result={result} />}

        {Platform.OS !== "web" && (
          <View style={styles.webNote}>
            <Text style={styles.webNoteText}>
              💡 Voice feature web preview mein best kaam karta hai. Phone par app download karke try
              karo!
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  scroll: { paddingHorizontal: 20 },
  header: { alignItems: "center", paddingBottom: 20, gap: 12 },
  backBtn: { alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 4 },
  backText: { color: "#E65100", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 26, fontWeight: "800", color: "#BF360C" },
  micSection: { alignItems: "center", gap: 16, paddingVertical: 24 },
  micRing: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#FFE0B2",
    alignItems: "center",
    justifyContent: "center",
  },
  micBtn: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#BF360C",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#BF360C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  micBtnActive: { backgroundColor: "#D32F2F" },
  micEmoji: { fontSize: 44 },
  micStatus: { fontSize: 16, color: "#8B4513", fontWeight: "600" },
  transcriptBox: {
    backgroundColor: "#FFF3E0",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: "#FFCC80",
    marginBottom: 16,
  },
  transcriptLabel: { fontSize: 14, fontWeight: "700", color: "#5D4000" },
  transcriptText: { fontSize: 16, color: "#333", lineHeight: 24, fontStyle: "italic" },
  analyzeBtn: {
    backgroundColor: "#BF360C",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  analyzeBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  hintBox: {
    backgroundColor: "#E8EAF6",
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#7986CB",
    marginBottom: 16,
  },
  hintTitle: { fontSize: 14, fontWeight: "700", color: "#283593" },
  hintText: { fontSize: 14, color: "#3949AB", lineHeight: 22 },
  loadingBox: {
    backgroundColor: "#FFF3E0",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  loadingText: { fontSize: 16, color: "#E65100", fontWeight: "600" },
  webNote: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
    borderWidth: 1.5,
    borderColor: "#90CAF9",
  },
  webNoteText: { fontSize: 13, color: "#1565C0", lineHeight: 19 },
});
