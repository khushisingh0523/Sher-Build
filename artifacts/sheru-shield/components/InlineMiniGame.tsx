import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import { GameQuestion, useApp } from "@/context/AppContext";

const useNative = Platform.OS !== "web";

interface InlineMiniGameProps {
  question: GameQuestion;
  level: string;
}

const SCAM_CATCHER_SETS: Record<string, { text: string; isScam: boolean }[]> = {
  SCAM: [
    { text: "🎉 Congrats! Aapne ₹1 lakh jeete! OTP share karo abhi!", isScam: true },
    { text: "Beta aaj raat kha lena, main late aaungi — Mummy", isScam: false },
    { text: "URGENT: SBI account block! Verify: sbi-kyc-verify.xyz", isScam: true },
    { text: "Your Amazon order #408 has been shipped. Delivery: Thu", isScam: false },
    { text: "Work from home ₹5000/day guaranteed! WhatsApp JOIN now!", isScam: true },
  ],
  SUSPICIOUS: [
    { text: "50% cashback on next recharge — Limited offer! Click now", isScam: true },
    { text: "Aapki meeting 3 baje hai conference room mein. — Office", isScam: false },
    { text: "Register karo — sirf 2 seats bacha hai free training ke liye!", isScam: true },
    { text: "Bijli ka bill ₹1240 due hai 15 tarikh ko. Pay on portal.", isScam: false },
    { text: "Investment pe 100% return 30 din mein! Guaranteed profit!", isScam: true },
  ],
  SAFE: [
    { text: "Kal holiday hai — office band rahega", isScam: false },
    { text: "Aapka OTP 837261 hai. Kisi se share mat karo. — HDFC", isScam: false },
    { text: "Free iPhone 15 jeeto! Sirf apna aadhar number do!", isScam: true },
    { text: "Doctor appointment confirm hai 11am ko Tuesday ko.", isScam: false },
    { text: "Customer care ban ke OTP maanga? SCAM hai! Kaato phone!", isScam: true },
  ],
};

function playBeep(success: boolean) {
  if (Platform.OS !== "web" || !("AudioContext" in window)) return;
  try {
    const ctx = new (window as any).AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = success ? 880 : 220;
    osc.type = success ? "sine" : "sawtooth";
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  } catch (_) {}
}

function QuizGame({ question, level }: { question: GameQuestion; level: string }) {
  const { addScore } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const isCorrect = selected === question.correctIndex;

  const handle = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    const correct = idx === question.correctIndex;
    if (correct) {
      addScore(10);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playBeep(true);
      Animated.spring(feedbackAnim, { toValue: 1, useNativeDriver: useNative }).start();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      playBeep(false);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: useNative }),
      ]).start();
      Animated.spring(feedbackAnim, { toValue: 1, useNativeDriver: useNative }).start();
    }
  };

  return (
    <View style={quizStyles.wrap}>
      <View style={quizStyles.header}>
        <Text style={quizStyles.tag}>🧠 Choose Safe Action</Text>
        <View style={quizStyles.pointsBadge}>
          <Text style={quizStyles.pointsText}>+10 ⭐</Text>
        </View>
      </View>

      <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
        <View style={quizStyles.questionBox}>
          <Text style={quizStyles.questionText}>{question.question}</Text>
        </View>
      </Animated.View>

      <View style={quizStyles.options}>
        {question.options.map((opt, idx) => {
          let bg = "#1A1A2E";
          let border = "#2A2A3E";
          let textColor = "#DDD";
          if (answered) {
            if (idx === question.correctIndex) {
              bg = "#0A2E0A";
              border = "#4CAF50";
              textColor = "#69F0AE";
            } else if (idx === selected && selected !== question.correctIndex) {
              bg = "#2E0A0A";
              border = "#EF5350";
              textColor = "#FF8A80";
            }
          }
          return (
            <TouchableOpacity
              key={idx}
              style={[quizStyles.option, { backgroundColor: bg, borderColor: border }]}
              onPress={() => handle(idx)}
              disabled={answered}
              activeOpacity={0.75}
            >
              <Text style={[quizStyles.optText, { color: textColor }]}>{opt}</Text>
              {answered && idx === question.correctIndex && (
                <Text style={quizStyles.optIcon}>✅</Text>
              )}
              {answered && idx === selected && selected !== question.correctIndex && (
                <Text style={quizStyles.optIcon}>❌</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {answered && (
        <Animated.View
          style={[
            quizStyles.feedback,
            {
              backgroundColor: isCorrect ? "#0A2E0A" : "#2E1A00",
              opacity: feedbackAnim,
              transform: [{ scale: feedbackAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
            },
          ]}
        >
          <Text style={[quizStyles.feedbackTitle, { color: isCorrect ? "#69F0AE" : "#FFB74D" }]}>
            {isCorrect
              ? "🐯 Ekdum sahi! Shaabaash! +10 ⭐"
              : "🐯 Galat! Dhyan se padho aur seekho!"}
          </Text>
          <Text style={quizStyles.feedbackExpl}>{question.explanation}</Text>
        </Animated.View>
      )}
    </View>
  );
}

function ScamCatcherGame({ level }: { level: string }) {
  const { addScore } = useApp();
  const key = level === "SUSPICIOUS" ? "SUSPICIOUS" : level === "SAFE" ? "SAFE" : "SCAM";
  const messages = SCAM_CATCHER_SETS[key] ?? SCAM_CATCHER_SETS["SCAM"];

  const [msgIdx, setMsgIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answers, setAnswers] = useState<{ isScam: boolean; correct: boolean }[]>([]);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(4);

  const cardFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(-30)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;
  const timerAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const animateCard = () => {
    cardFade.setValue(0);
    cardSlide.setValue(-30);
    Animated.parallel([
      Animated.timing(cardFade, { toValue: 1, duration: 280, useNativeDriver: useNative }),
      Animated.timing(cardSlide, { toValue: 0, duration: 280, useNativeDriver: useNative }),
    ]).start();
  };

  const startTimer = () => {
    setTimeLeft(4);
    timerAnim.setValue(1);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          handleAnswer(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    timerAnimRef.current = Animated.timing(timerAnim, {
      toValue: 0,
      duration: 4000,
      useNativeDriver: false,
    });
    timerAnimRef.current.start();
  };

  useEffect(() => {
    if (done) return;
    animateCard();
    startTimer();
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerAnimRef.current?.stop();
    };
  }, [msgIdx]);

  const handleAnswer = (tappedScam: boolean | null) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerAnimRef.current?.stop();

    const msg = messages[msgIdx];
    const correct = tappedScam === msg.isScam;

    if (correct) {
      const pts = 10 + streak * 2;
      setScore((s) => s + pts);
      addScore(pts);
      setStreak((s) => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playBeep(true);
    } else {
      setStreak(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      playBeep(false);
    }

    setAnswers((prev) => [...prev, { isScam: msg.isScam, correct }]);

    setTimeout(() => {
      if (msgIdx + 1 >= messages.length) {
        setDone(true);
      } else {
        setMsgIdx((i) => i + 1);
      }
    }, 700);
  };

  const timerWidth = timerAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const timerColor = timerAnim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: ["#FF3333", "#FF9800", "#4CAF50"],
  });

  if (done) {
    const perfect = answers.every((a) => a.correct);
    const correctCount = answers.filter((a) => a.correct).length;
    return (
      <View style={catcherStyles.doneBox}>
        <Text style={catcherStyles.doneEmoji}>{perfect ? "🏆" : score >= 30 ? "🐯" : "📚"}</Text>
        <Text style={catcherStyles.doneTitle}>
          {perfect ? "Perfect! Sheru proud hai!" : score >= 30 ? "Bahut badhiya!" : "Seekhte raho!"}
        </Text>
        <Text style={catcherStyles.doneScore}>
          {correctCount}/{messages.length} sahi • {score} ⭐ jeete
        </Text>
        <View style={catcherStyles.answerRow}>
          {answers.map((a, i) => (
            <Text key={i} style={catcherStyles.answerDot}>
              {a.correct ? "✅" : "❌"}
            </Text>
          ))}
        </View>
        <Text style={catcherStyles.doneTip}>
          🐯 Yaad raho: OTP, bank details, aur passwords kabhi share mat karo!
        </Text>
      </View>
    );
  }

  const msg = messages[msgIdx];

  return (
    <View style={catcherStyles.wrap}>
      <View style={catcherStyles.header}>
        <Text style={catcherStyles.tag}>🎯 Scam Catcher</Text>
        <View style={catcherStyles.streakBadge}>
          <Text style={catcherStyles.streakText}>
            {streak > 1 ? `🔥 ${streak}x` : `${msgIdx + 1}/${messages.length}`}
          </Text>
        </View>
        <View style={catcherStyles.scorePill}>
          <Text style={catcherStyles.scoreText}>{score} ⭐</Text>
        </View>
      </View>

      <Text style={catcherStyles.subtitle}>
        Scam hai toh ❌ dabao, Safe hai toh ✅ dabao — jaldi!
      </Text>

      {/* Timer bar */}
      <View style={catcherStyles.timerTrack}>
        <Animated.View
          style={[catcherStyles.timerFill, { width: timerWidth, backgroundColor: timerColor as any }]}
        />
      </View>
      <Text style={catcherStyles.timerLabel}>⏱ {timeLeft}s</Text>

      {/* Message card */}
      <Animated.View
        style={[
          catcherStyles.msgCard,
          { opacity: cardFade, transform: [{ translateY: cardSlide }] },
        ]}
      >
        <Text style={catcherStyles.msgText}>{msg.text}</Text>
      </Animated.View>

      {/* Answer buttons */}
      <View style={catcherStyles.btnRow}>
        <TouchableOpacity
          style={catcherStyles.scamBtn}
          onPress={() => handleAnswer(true)}
          activeOpacity={0.8}
        >
          <Text style={catcherStyles.btnEmoji}>❌</Text>
          <Text style={catcherStyles.btnLabel}>SCAM</Text>
          <Text style={catcherStyles.btnHint}>Delete karo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={catcherStyles.safeBtn}
          onPress={() => handleAnswer(false)}
          activeOpacity={0.8}
        >
          <Text style={catcherStyles.btnEmoji}>✅</Text>
          <Text style={catcherStyles.btnLabel}>SAFE</Text>
          <Text style={catcherStyles.btnHint}>Rakh lo</Text>
        </TouchableOpacity>
      </View>

      {/* Previous answers */}
      {answers.length > 0 && (
        <View style={catcherStyles.historyRow}>
          {answers.map((a, i) => (
            <Text key={i} style={catcherStyles.historyDot}>
              {a.correct ? "✅" : "❌"}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

export function InlineMiniGame({ question, level }: InlineMiniGameProps) {
  const [gameType] = useState<"quiz" | "catcher">(() => {
    if (level === "SAFE") return "quiz";
    return Math.random() > 0.45 ? "catcher" : "quiz";
  });

  return (
    <View style={styles.container}>
      {gameType === "quiz" ? (
        <QuizGame question={question} level={level} />
      ) : (
        <ScamCatcherGame level={level} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#0D0D1A",
    borderWidth: 2,
    borderColor: "#FFD700",
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
});

const quizStyles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tag: { fontSize: 15, fontWeight: "800", color: "#FFD700" },
  pointsBadge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsText: { fontSize: 12, fontWeight: "800", color: "#000" },
  questionBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#2A2A4E",
  },
  questionText: { fontSize: 15, fontWeight: "700", color: "#EEE", lineHeight: 22 },
  options: { gap: 8 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  optText: { fontSize: 14, fontWeight: "600", flex: 1 },
  optIcon: { fontSize: 18, marginLeft: 8 },
  feedback: {
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: "#333",
  },
  feedbackTitle: { fontSize: 15, fontWeight: "800" },
  feedbackExpl: { fontSize: 13, color: "#BBB", lineHeight: 18 },
});

const catcherStyles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  tag: { fontSize: 15, fontWeight: "800", color: "#FFD700", flex: 1 },
  streakBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakText: { fontSize: 12, fontWeight: "700", color: "#FFF" },
  scorePill: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scoreText: { fontSize: 12, fontWeight: "800", color: "#000" },
  subtitle: { fontSize: 12, color: "#AAA", textAlign: "center", fontWeight: "500" },
  timerTrack: {
    height: 6,
    backgroundColor: "#222",
    borderRadius: 3,
    overflow: "hidden",
  },
  timerFill: { height: 6, borderRadius: 3 },
  timerLabel: { fontSize: 12, color: "#888", textAlign: "right", fontWeight: "600" },
  msgCard: {
    backgroundColor: "#1A1A2E",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: "#3A3A5E",
    minHeight: 80,
    justifyContent: "center",
  },
  msgText: { fontSize: 15, color: "#EEE", fontWeight: "600", lineHeight: 22, textAlign: "center" },
  btnRow: { flexDirection: "row", gap: 12 },
  scamBtn: {
    flex: 1,
    backgroundColor: "#2E0A0A",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#EF5350",
    paddingVertical: 16,
    alignItems: "center",
    gap: 4,
  },
  safeBtn: {
    flex: 1,
    backgroundColor: "#0A2E0A",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#4CAF50",
    paddingVertical: 16,
    alignItems: "center",
    gap: 4,
  },
  btnEmoji: { fontSize: 28 },
  btnLabel: { fontSize: 15, fontWeight: "800", color: "#FFF" },
  btnHint: { fontSize: 11, color: "#AAA", fontWeight: "500" },
  historyRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  historyDot: { fontSize: 18 },
  doneBox: {
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  doneEmoji: { fontSize: 52 },
  doneTitle: { fontSize: 20, fontWeight: "800", color: "#FFD700", textAlign: "center" },
  doneScore: { fontSize: 15, color: "#AAA", fontWeight: "600" },
  answerRow: { flexDirection: "row", gap: 6 },
  answerDot: { fontSize: 22 },
  doneTip: {
    fontSize: 13,
    color: "#FF9800",
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 18,
    backgroundColor: "#1A1000",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FF980040",
    marginTop: 4,
  },
});
