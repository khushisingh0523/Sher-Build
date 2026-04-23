import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SheruAvatar } from "@/components/SheruAvatar";
import { useApp } from "@/context/AppContext";

interface GameQuestion {
  message: string;
  isScam: boolean;
  explanation: string;
}

const QUESTIONS: GameQuestion[] = [
  {
    message: "🎉 CONGRATULATIONS! You have won ₹50 Lakh! Click here to claim. Send your OTP now!",
    isScam: true,
    explanation: "Yeh scam hai! Koi bhi asli prize OTP nahi maangta! Lottery winner aise nahi hote!",
  },
  {
    message: "Hi! Kal ka meeting 3 baje hai. Confirm karo please. - Manager",
    isScam: false,
    explanation: "Yeh safe message hai! Simple meeting reminder hai, koi suspicious link ya OTP nahi maanga!",
  },
  {
    message: "⚠️ URGENT: Your bank account is suspended! Call immediately: 9999-FRAUD-NUMBER to reactivate!",
    isScam: true,
    explanation: "Yeh scam hai! Bank kabhi bhi aise urgent calls nahi karta. Hamesha bank ki official website se check karo!",
  },
  {
    message: "Grocery list: Aloo 2kg, Pyaaz 1kg, Tamatar 500g. Bazaar se le aana please!",
    isScam: false,
    explanation: "Bilkul safe hai! Yeh sirf ek grocery list hai. Koi dangerous content nahi hai!",
  },
  {
    message: "🏦 Dear Customer, your KYC is incomplete. Update now or your account will be blocked: bit.ly/kycupdate123",
    isScam: true,
    explanation: "Scam alert! Bank kabhi bhi unknown link se KYC nahi maangta! Yeh phishing attack hai!",
  },
  {
    message: "Kal school band hai kyunki teachers meeting hai. Bacche ghar rahenge. - Principal",
    isScam: false,
    explanation: "Safe message! School notice hai. Koi payment ya OTP nahi maanga!",
  },
  {
    message: "🎁 FREE Recharge! Share this message to 10 friends and get ₹500 recharge INSTANTLY! Forward karo abhi!",
    isScam: true,
    explanation: "Yeh chain forward scam hai! Koi bhi free recharge aise nahi deta. Yeh sirf chain message hai!",
  },
  {
    message: "Mummy, main office se late aaunga. Dinner mat wait karo. Love you!",
    isScam: false,
    explanation: "Sweet message! Bilkul safe. Family message hai, koi danger nahi!",
  },
  {
    message: "💰 EARN ₹5000 DAILY from home! 100% guaranteed! No experience needed! Click: earn-now.xyz",
    isScam: true,
    explanation: "Online fraud! Koi bhi guaranteed daily income nahi deta. Yeh job scam hai!",
  },
  {
    message: "Aapka electricity bill ₹1,247 hai. Online pay karo ya 15 tarikh tak office aao. - MSEB",
    isScam: false,
    explanation: "Yeh legitimate bill reminder lagta hai! Lekin hamesha official MSEB website se verify karo!",
  },
];

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const { gameScore, setGameScore } = useApp();
  const [currentQ, setCurrentQ] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const question = QUESTIONS[currentQ];
  const isCorrect = selectedAnswer === question?.isScam;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  const handleAnswer = (isScam: boolean) => {
    if (answered) return;
    setAnswered(true);
    setSelectedAnswer(isScam);
    const correct = isScam === question.isScam;
    if (correct) {
      setGameScore(gameScore + 10);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      shake();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setTotalAnswered((v) => v + 1);
  };

  const handleNext = () => {
    if (currentQ >= QUESTIONS.length - 1) {
      setGameOver(true);
    } else {
      setCurrentQ((v) => v + 1);
      setAnswered(false);
      setSelectedAnswer(null);
    }
  };

  const handleRestart = () => {
    setCurrentQ(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setGameScore(0);
    setTotalAnswered(0);
    setGameOver(false);
  };

  if (gameOver) {
    const accuracy = Math.round((gameScore / (QUESTIONS.length * 10)) * 100);
    return (
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: topPad + 10, paddingBottom: bottomPad + 24 },
          ]}
        >
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Wapas</Text>
          </TouchableOpacity>
          <View style={styles.gameOverContainer}>
            <SheruAvatar
              size="lg"
              expression={accuracy >= 70 ? "happy" : "alert"}
              message={
                accuracy >= 80
                  ? "Waah! Tum toh expert ho! 🏆"
                  : accuracy >= 60
                  ? "Achha kiya! Thodi aur practice karo! 👍"
                  : "Thodi practice aur chahiye! Keep trying! 💪"
              }
            />
            <Text style={styles.gameOverTitle}>
              {accuracy >= 80 ? "🏆 Scam Expert!" : accuracy >= 60 ? "👍 Achha Kiya!" : "💪 Try Again!"}
            </Text>
            <View style={styles.scoreCard}>
              <Text style={styles.finalScore}>{gameScore}</Text>
              <Text style={styles.finalScoreLabel}>Total Score</Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{accuracy}%</Text>
                <Text style={styles.statLabel}>Accuracy</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{QUESTIONS.length}</Text>
                <Text style={styles.statLabel}>Sawaal</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.restartBtn} onPress={handleRestart} activeOpacity={0.8}>
              <Text style={styles.restartBtnText}>🎮 Phir Khelein!</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 10, paddingBottom: bottomPad + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Wapas</Text>
          </TouchableOpacity>
          <View style={styles.topRow}>
            <Text style={styles.title}>🎮 Scam Game</Text>
            <View style={styles.scorePill}>
              <Text style={styles.scoreText}>⭐ {gameScore}</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` as any },
            ]}
          />
        </View>
        <Text style={styles.progressLabel}>
          Sawaal {currentQ + 1} / {QUESTIONS.length}
        </Text>

        <SheruAvatar
          size="sm"
          expression={!answered ? "thinking" : isCorrect ? "happy" : "alert"}
          message={!answered ? "Socho... yeh safe hai ya scam?" : isCorrect ? "Sahi jawab! Shaabaash! 🎉" : "Galat! Dhyan se padho! ❌"}
        />

        <Animated.View
          style={[styles.questionCard, { transform: [{ translateX: shakeAnim }] }]}
        >
          <Text style={styles.questionLabel}>📩 Yeh message check karo:</Text>
          <Text style={styles.questionText}>{question.message}</Text>
        </Animated.View>

        {!answered ? (
          <View style={styles.answersRow}>
            <TouchableOpacity
              style={styles.safeBtn}
              onPress={() => handleAnswer(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.safeBtnText}>✅ SAFE</Text>
              <Text style={styles.btnSub}>Normal message</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.scamBtn}
              onPress={() => handleAnswer(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.scamBtnText}>🚨 SCAM</Text>
              <Text style={styles.btnSubLight}>Fraud message</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.explanationContainer}>
            <View
              style={[
                styles.resultBanner,
                { backgroundColor: isCorrect ? "#E8F5E9" : "#FFEBEE" },
              ]}
            >
              <Text
                style={[styles.resultBannerText, { color: isCorrect ? "#2E7D32" : "#C62828" }]}
              >
                {isCorrect ? "🎉 Sahi Jawab! +10 points!" : "❌ Galat Jawab!"}
              </Text>
              <Text style={styles.correctAnswer}>
                Sahi Jawab: {question.isScam ? "🚨 SCAM" : "✅ SAFE"}
              </Text>
            </View>
            <View style={styles.explanationBox}>
              <Text style={styles.explanationLabel}>🐯 Sheru ki explanation:</Text>
              <Text style={styles.explanationText}>{question.explanation}</Text>
            </View>
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.8}>
              <Text style={styles.nextBtnText}>
                {currentQ >= QUESTIONS.length - 1 ? "🏆 Result Dekho" : "Agla Sawaal →"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F8E9" },
  scroll: { paddingHorizontal: 20, gap: 16 },
  header: { gap: 8 },
  backBtn: { paddingVertical: 8, paddingHorizontal: 4, alignSelf: "flex-start" },
  backText: { color: "#33691E", fontSize: 16, fontWeight: "600" },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#1B5E20" },
  scorePill: {
    backgroundColor: "#FFD700",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: "#FFA000",
  },
  scoreText: { fontSize: 16, fontWeight: "800", color: "#4A3000" },
  progressBar: {
    height: 8,
    backgroundColor: "#C8E6C9",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#43A047",
    borderRadius: 4,
  },
  progressLabel: { fontSize: 13, color: "#388E3C", fontWeight: "600", textAlign: "right" },
  questionCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 2,
    borderColor: "#A5D6A7",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  questionLabel: { fontSize: 13, fontWeight: "700", color: "#388E3C" },
  questionText: { fontSize: 16, color: "#1a1a1a", lineHeight: 24 },
  answersRow: { flexDirection: "row", gap: 14 },
  safeBtn: {
    flex: 1,
    backgroundColor: "#1B5E20",
    borderRadius: 18,
    paddingVertical: 20,
    alignItems: "center",
    gap: 4,
    shadowColor: "#1B5E20",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  safeBtnText: { color: "#FFF", fontSize: 20, fontWeight: "800" },
  btnSub: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  scamBtn: {
    flex: 1,
    backgroundColor: "#C62828",
    borderRadius: 18,
    paddingVertical: 20,
    alignItems: "center",
    gap: 4,
    shadowColor: "#C62828",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  scamBtnText: { color: "#FFF", fontSize: 20, fontWeight: "800" },
  btnSubLight: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  explanationContainer: { gap: 14 },
  resultBanner: {
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  resultBannerText: { fontSize: 20, fontWeight: "800" },
  correctAnswer: { fontSize: 15, color: "#555", fontWeight: "600" },
  explanationBox: {
    backgroundColor: "#FFF3E0",
    borderRadius: 14,
    padding: 16,
    gap: 6,
    borderWidth: 1.5,
    borderColor: "#FFCC80",
  },
  explanationLabel: { fontSize: 14, fontWeight: "700", color: "#E65100" },
  explanationText: { fontSize: 14, color: "#444", lineHeight: 20 },
  nextBtn: {
    backgroundColor: "#1B5E20",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  nextBtnText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
  gameOverContainer: { alignItems: "center", gap: 20, paddingVertical: 20 },
  gameOverTitle: { fontSize: 30, fontWeight: "800", color: "#1B5E20" },
  scoreCard: {
    backgroundColor: "#FFD700",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 40,
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFA000",
  },
  finalScore: { fontSize: 52, fontWeight: "800", color: "#4A3000" },
  finalScoreLabel: { fontSize: 16, color: "#5D4000", fontWeight: "600" },
  statsRow: { flexDirection: "row", gap: 20 },
  statBox: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    minWidth: 100,
    borderWidth: 2,
    borderColor: "#A5D6A7",
  },
  statValue: { fontSize: 28, fontWeight: "800", color: "#1B5E20" },
  statLabel: { fontSize: 13, color: "#388E3C", fontWeight: "600" },
  restartBtn: {
    backgroundColor: "#E65100",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 40,
    alignItems: "center",
  },
  restartBtnText: { color: "#FFF", fontSize: 18, fontWeight: "700" },
});
