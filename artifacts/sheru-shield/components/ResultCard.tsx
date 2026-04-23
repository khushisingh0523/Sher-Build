import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AnalysisResult } from "@/context/AppContext";

interface ResultCardProps {
  result: AnalysisResult;
}

export function ResultCard({ result }: ResultCardProps) {
  return (
    <View style={[styles.container, { backgroundColor: result.bgColor, borderColor: result.color }]}>
      <View style={[styles.levelBadge, { backgroundColor: result.color }]}>
        <Text style={styles.levelText}>
          {result.level === "SCAM" ? "🚨 SCAM!" : result.level === "SUSPICIOUS" ? "⚠️ SUSPICIOUS" : "✅ SAFE"}
        </Text>
      </View>

      <Text style={[styles.sheruMsg, { color: result.color }]}>{result.sheruMessage}</Text>
      <Text style={styles.message}>{result.message}</Text>

      <View style={styles.storyBox}>
        <Text style={styles.storyLabel}>📖 Sheru ki kahani:</Text>
        <Text style={styles.storyText}>{result.story}</Text>
      </View>

      <View style={styles.scoreRow}>
        <Text style={styles.scoreLabel}>Risk Score:</Text>
        <View style={[styles.scoreBadge, { backgroundColor: result.color }]}>
          <Text style={styles.scoreVal}>{result.score}/10</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 2,
    padding: 20,
    gap: 14,
    marginTop: 16,
  },
  levelBadge: {
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignSelf: "center",
  },
  levelText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  sheruMsg: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    color: "#333",
    textAlign: "center",
    lineHeight: 22,
  },
  storyBox: {
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  storyLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#5D4000",
  },
  storyText: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  scoreLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#555",
  },
  scoreBadge: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  scoreVal: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 15,
  },
});
