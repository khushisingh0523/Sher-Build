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
const QUESTION_TIME = 60;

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
    osc.frequency.value = success ? 880 : 200;
    osc.type = success ? "sine" : "sawtooth";
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch (_) {}
}

function SheruReaction({ correct }: { correct: boolean }) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: useNative }),
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -14, duration: 200, useNativeDriver: useNative }),
        Animated.spring(bounceAnim, { toValue: 0, friction: 4, useNativeDriver: useNative }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        reactionStyles.wrap,
        { backgroundColor: correct ? "#0A2E0A" : "#2E1400" },
        { transform: [{ scale: scaleAnim }, { translateY: bounceAnim }] },
      ]}
    >
      <Text style={reactionStyles.sheruEmoji}>{correct ? "🐯" : "🐯"}</Text>
      <View style={reactionStyles.textCol}>
        <Text style={[reactionStyles.title, { color: correct ? "#69F0AE" : "#FFB74D" }]}>
          {correct
            ? "Sheru proud of you! 🎉"
            : "Oops! Dobara try karo 😅"}
        </Text>
        <Text style={reactionStyles.sub}>
          {correct
            ? "Bilkul sahi! Tum scam pakad sakte ho!"
            : "Koi baat nahi — practice se seekhoge!"}
        </Text>
      </View>
    </Animated.View>
  );
}

function QuizGame({ question }: { question: GameQuestion }) {
  const { addScore } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const timerAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const timerAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isCorrect = selected === question.correctIndex;

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    timerAnimRef.current = Animated.timing(timerAnim, {
      toValue: 0,
      duration: QUESTION_TIME * 1000,
      useNativeDriver: false,
    });
    timerAnimRef.current.start();
    return () => {
      clearInterval(intervalRef.current!);
      timerAnimRef.current?.stop();
    };
  }, []);

  const handle = (idx: number) => {
    if (answered) return;
    clearInterval(intervalRef.current!);
    timerAnimRef.current?.stop();
    setSelected(idx);
    setAnswered(true);
    const correct = idx === question.correctIndex;
    if (correct) {
      addScore(10);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playBeep(true);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      playBeep(false);
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 9, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: -9, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: useNative }),
      ]).start();
    }
  };

  const timerWidth = timerAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const timerColor = timerAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: ["#EF5350", "#FF9800", "#4CAF50"],
  });

  return (
    <View style={quizStyles.wrap}>
      <View style={quizStyles.header}>
        <Text style={quizStyles.tag}>🧠 Choose Safe Action</Text>
        {!answered && (
          <Text style={quizStyles.timerText}>{timeLeft}s ⏱</Text>
        )}
        {!answered && (
          <View style={quizStyles.pointsBadge}>
            <Text style={quizStyles.pointsText}>+10 ⭐</Text>
          </View>
        )}
      </View>

      {!answered && (
        <View style={quizStyles.timerTrack}>
          <Animated.View
            style={[quizStyles.timerFill, { width: timerWidth, backgroundColor: timerColor as any }]}
          />
        </View>
      )}

      <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
        <View style={quizStyles.questionBox}>
          <Text style={quizStyles.questionLabel}>❓ Sawaal:</Text>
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
              bg = "#0A2E0A"; border = "#4CAF50"; textColor = "#69F0AE";
            } else if (idx === selected && selected !== question.correctIndex) {
              bg = "#2E0A0A"; border = "#EF5350"; textColor = "#FF8A80";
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
              {answered && idx === question.correctIndex && <Text style={quizStyles.optIcon}>✅</Text>}
              {answered && idx === selected && selected !== question.correctIndex && <Text style={quizStyles.optIcon}>❌</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {answered && (
        <>
          <SheruReaction correct={isCorrect} />
          <View style={quizStyles.explanationBox}>
            <Text style={quizStyles.explanationTitle}>📖 Explanation:</Text>
            <Text style={quizStyles.explanationText}>{question.explanation}</Text>
          </View>
        </>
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
  const [answeredCorrect, setAnsweredCorrect] = useState<boolean | null>(null);
  const [allAnswers, setAllAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);

  const cardFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(-30)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;
  const timerAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const animateCard = () => {
    cardFade.setValue(0);
    cardSlide.setValue(-30);
    Animated.parallel([
      Animated.timing(cardFade, { toValue: 1, duration: 300, useNativeDriver: useNative }),
      Animated.timing(cardSlide, { toValue: 0, duration: 300, useNativeDriver: useNative }),
    ]).start();
  };

  const startTimer = () => {
    setTimeLeft(QUESTION_TIME);
    timerAnim.setValue(1);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current!);
          handleAnswer(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    timerAnimRef.current = Animated.timing(timerAnim, {
      toValue: 0,
      duration: QUESTION_TIME * 1000,
      useNativeDriver: false,
    });
    timerAnimRef.current.start();
  };

  const stopTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    timerAnimRef.current?.stop();
  };

  useEffect(() => {
    if (done) return;
    animateCard();
    startTimer();
    return stopTimer;
  }, [msgIdx]);

  const handleAnswer = (tappedScam: boolean | null) => {
    stopTimer();
    const msg = messages[msgIdx];
    const correct = tappedScam !== null && tappedScam === msg.isScam;

    if (correct) {
      const pts = 10 + streak * 2;
      setScore((s) => s + pts);
      addScore(pts);
      setStreak((s) => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playBeep(true);
    } else {
      setStreak(0);
      if (tappedScam !== null) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        playBeep(false);
      }
    }
    setAnsweredCorrect(correct);
    setAllAnswers((prev) => [...prev, correct]);
  };

  const goNext = () => {
    setAnsweredCorrect(null);
    if (msgIdx + 1 >= messages.length) {
      setDone(true);
    } else {
      setMsgIdx((i) => i + 1);
    }
  };

  const timerWidth = timerAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const timerColor = timerAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: ["#EF5350", "#FF9800", "#4CAF50"],
  });

  if (done) {
    const correctCount = allAnswers.filter(Boolean).length;
    const perfect = correctCount === messages.length;
    return (
      <View style={catcherStyles.doneBox}>
        <Text style={catcherStyles.doneEmoji}>{perfect ? "🏆" : score >= 30 ? "🐯" : "📚"}</Text>
        <Text style={catcherStyles.doneTitle}>
          {perfect ? "🐯 Sheru proud of you! Perfect score! 🎉" : score >= 30 ? "🐯 Bahut badhiya kiya!" : "📚 Seekhte raho, tum kar sakte ho!"}
        </Text>
        <Text style={catcherStyles.doneScore}>
          {correctCount}/{messages.length} sahi • {score} ⭐ jeete
        </Text>
        <View style={catcherStyles.answerRow}>
          {allAnswers.map((ok, i) => (
            <Text key={i} style={catcherStyles.answerDot}>{ok ? "✅" : "❌"}</Text>
          ))}
        </View>
        <View style={catcherStyles.doneTip}>
          <Text style={catcherStyles.doneTipText}>
            🐯 Yaad raho: OTP, bank details, aur passwords kabhi bhi share mat karo!
          </Text>
        </View>
      </View>
    );
  }

  const msg = messages[msgIdx];
  const isAnswered = answeredCorrect !== null;
  const msgIsScam = msg.isScam;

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

      {!isAnswered && (
        <>
          <Text style={catcherStyles.subtitle}>
            Scam hai toh ❌ dabao, Safe hai toh ✅ dabao
          </Text>
          <View style={catcherStyles.timerRow}>
            <View style={catcherStyles.timerTrack}>
              <Animated.View
                style={[catcherStyles.timerFill, { width: timerWidth, backgroundColor: timerColor as any }]}
              />
            </View>
            <Text style={catcherStyles.timerText}>{timeLeft}s ⏱</Text>
          </View>
        </>
      )}

      <Animated.View
        style={[
          catcherStyles.msgCard,
          isAnswered && { borderColor: answeredCorrect ? "#4CAF50" : "#EF5350" },
          { opacity: cardFade, transform: [{ translateY: cardSlide }] },
        ]}
      >
        <Text style={catcherStyles.msgText}>{msg.text}</Text>
        {isAnswered && (
          <Text style={[catcherStyles.revealText, { color: msgIsScam ? "#FF6B6B" : "#69F0AE" }]}>
            {msgIsScam ? "⚠️ Yeh SCAM tha!" : "✅ Yeh SAFE tha!"}
          </Text>
        )}
      </Animated.View>

      {!isAnswered ? (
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
      ) : (
        <>
          <SheruReaction correct={answeredCorrect!} />
          <TouchableOpacity
            style={catcherStyles.nextBtn}
            onPress={goNext}
            activeOpacity={0.8}
          >
            <Text style={catcherStyles.nextBtnText}>
              {msgIdx + 1 >= messages.length ? "🏁 Finish" : "⏭ Agla Sawaal"}
            </Text>
          </TouchableOpacity>
        </>
      )}

      {allAnswers.length > 0 && (
        <View style={catcherStyles.historyRow}>
          {allAnswers.map((ok, i) => (
            <Text key={i} style={catcherStyles.historyDot}>{ok ? "✅" : "❌"}</Text>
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
        <QuizGame question={question} />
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

const reactionStyles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#333",
  },
  sheruEmoji: { fontSize: 38 },
  textCol: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: "800" },
  sub: { fontSize: 13, color: "#AAA", lineHeight: 18 },
});

const quizStyles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  tag: { fontSize: 15, fontWeight: "800", color: "#FFD700", flex: 1 },
  timerText: { fontSize: 13, color: "#FF9800", fontWeight: "700" },
  pointsBadge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsText: { fontSize: 12, fontWeight: "800", color: "#000" },
  timerTrack: { height: 5, backgroundColor: "#222", borderRadius: 3, overflow: "hidden" },
  timerFill: { height: 5, borderRadius: 3 },
  questionBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2A2A4E",
    gap: 6,
  },
  questionLabel: { fontSize: 12, color: "#888", fontWeight: "600" },
  questionText: { fontSize: 16, fontWeight: "700", color: "#EEE", lineHeight: 24 },
  options: { gap: 9 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 13,
    borderWidth: 1.5,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optText: { fontSize: 14, fontWeight: "600", flex: 1 },
  optIcon: { fontSize: 18, marginLeft: 8 },
  explanationBox: {
    backgroundColor: "#111",
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  explanationTitle: { fontSize: 12, color: "#888", fontWeight: "700" },
  explanationText: { fontSize: 13, color: "#CCC", lineHeight: 19 },
});

const catcherStyles = StyleSheet.create({
  wrap: { padding: 16, gap: 10 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  tag: { fontSize: 15, fontWeight: "800", color: "#FFD700", flex: 1 },
  streakBadge: { backgroundColor: "#333", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  streakText: { fontSize: 12, fontWeight: "700", color: "#FFF" },
  scorePill: { backgroundColor: "#FFD700", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  scoreText: { fontSize: 12, fontWeight: "800", color: "#000" },
  subtitle: { fontSize: 12, color: "#AAA", textAlign: "center", fontWeight: "500" },
  timerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  timerTrack: { flex: 1, height: 6, backgroundColor: "#222", borderRadius: 3, overflow: "hidden" },
  timerFill: { height: 6, borderRadius: 3 },
  timerText: { fontSize: 13, color: "#FF9800", fontWeight: "700", minWidth: 34 },
  msgCard: {
    backgroundColor: "#1A1A2E",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: "#3A3A5E",
    minHeight: 80,
    justifyContent: "center",
    gap: 8,
  },
  msgText: { fontSize: 16, color: "#EEE", fontWeight: "600", lineHeight: 24, textAlign: "center" },
  revealText: { fontSize: 14, fontWeight: "800", textAlign: "center" },
  btnRow: { flexDirection: "row", gap: 12 },
  scamBtn: {
    flex: 1,
    backgroundColor: "#2E0A0A",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#EF5350",
    paddingVertical: 18,
    alignItems: "center",
    gap: 4,
  },
  safeBtn: {
    flex: 1,
    backgroundColor: "#0A2E0A",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#4CAF50",
    paddingVertical: 18,
    alignItems: "center",
    gap: 4,
  },
  btnEmoji: { fontSize: 30 },
  btnLabel: { fontSize: 16, fontWeight: "800", color: "#FFF" },
  btnHint: { fontSize: 11, color: "#AAA", fontWeight: "500" },
  nextBtn: {
    backgroundColor: "#1A1200",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#FFD700",
    paddingVertical: 14,
    alignItems: "center",
  },
  nextBtnText: { color: "#FFD700", fontSize: 16, fontWeight: "800" },
  historyRow: { flexDirection: "row", justifyContent: "center", gap: 6 },
  historyDot: { fontSize: 18 },
  doneBox: { padding: 24, alignItems: "center", gap: 12 },
  doneEmoji: { fontSize: 56 },
  doneTitle: { fontSize: 18, fontWeight: "800", color: "#FFD700", textAlign: "center", lineHeight: 26 },
  doneScore: { fontSize: 15, color: "#AAA", fontWeight: "600" },
  answerRow: { flexDirection: "row", gap: 6 },
  answerDot: { fontSize: 22 },
  doneTip: {
    backgroundColor: "#1A1000",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FF980040",
  },
  doneTipText: {
    fontSize: 13,
    color: "#FF9800",
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 20,
  },
});
