import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import * as Haptics from "expo-haptics";
import { GameQuestion } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";

interface InlineMiniGameProps {
  question: GameQuestion;
  level: string;
}

export function InlineMiniGame({ question, level }: InlineMiniGameProps) {
  const { addScore } = useApp();
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const isCorrect = selected === question.correctIndex;

  const handle = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === question.correctIndex) {
      addScore(10);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.gameLabel}>🎮 Quick Quiz</Text>
        <Text style={styles.pointsLabel}>+10 points</Text>
      </View>

      <Text style={styles.question}>{question.question}</Text>

      <View style={styles.options}>
        {question.options.map((opt, idx) => {
          let bg = "#F5F5F5";
          let borderColor = "#DDD";
          let textColor = "#333";
          if (answered) {
            if (idx === question.correctIndex) { bg = "#E8F5E9"; borderColor = "#4CAF50"; textColor = "#2E7D32"; }
            else if (idx === selected && selected !== question.correctIndex) { bg = "#FFEBEE"; borderColor = "#EF5350"; textColor = "#C62828"; }
          }
          return (
            <TouchableOpacity
              key={idx}
              style={[styles.option, { backgroundColor: bg, borderColor }]}
              onPress={() => handle(idx)}
              disabled={answered}
              activeOpacity={0.8}
            >
              <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
              {answered && idx === question.correctIndex && <Text style={styles.check}>✅</Text>}
              {answered && idx === selected && selected !== question.correctIndex && <Text style={styles.cross}>❌</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {answered && (
        <View style={[styles.feedback, { backgroundColor: isCorrect ? "#E8F5E9" : "#FFF3E0" }]}>
          <Text style={[styles.feedbackTitle, { color: isCorrect ? "#2E7D32" : "#E65100" }]}>
            {isCorrect ? "🐯 Sahi pakde! Shaabaash! +10 pts 🎉" : "🐯 Galat! Dhyan se padho!"}
          </Text>
          <Text style={styles.feedbackExplanation}>{question.explanation}</Text>
          {!isCorrect && <Text style={styles.scammerReact}>🕵️ Oh no! Caught! 😤</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: "#FFD700",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  gameLabel: { fontSize: 15, fontWeight: "800", color: "#E65100" },
  pointsLabel: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: "700",
    color: "#4A3000",
  },
  question: { fontSize: 16, fontWeight: "700", color: "#222", lineHeight: 22 },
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
  optionText: { fontSize: 15, fontWeight: "600", flex: 1 },
  check: { fontSize: 16 },
  cross: { fontSize: 16 },
  feedback: {
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  feedbackTitle: { fontSize: 15, fontWeight: "800" },
  feedbackExplanation: { fontSize: 13, color: "#444", lineHeight: 18 },
  scammerReact: { fontSize: 14, color: "#C62828", fontWeight: "600" },
});
