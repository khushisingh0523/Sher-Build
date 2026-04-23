import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AnalysisResult } from "@/context/AppContext";

interface TeachCardProps {
  result: AnalysisResult;
}

export function TeachCard({ result }: TeachCardProps) {
  return (
    <View style={[styles.container, { borderColor: result.color }]}>
      <View style={[styles.header, { backgroundColor: result.color }]}>
        <Text style={styles.headerText}>🧠 Sheru ka Learning Corner</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>📌 Scam Type:</Text>
          <Text style={styles.sectionValue}>{result.scamType}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>🔍 Kaise kaam karta hai?</Text>
          <Text style={styles.sectionText}>{result.howItWorks}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>🛡️ Kaise bachein?</Text>
          <Text style={styles.sectionText}>{result.howToAvoid}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    borderWidth: 2,
    overflow: "hidden",
    backgroundColor: "#FFF",
  },
  header: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  headerText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 15,
  },
  body: {
    padding: 16,
    gap: 12,
  },
  section: { gap: 4 },
  sectionLabel: { fontSize: 13, fontWeight: "700", color: "#555" },
  sectionValue: { fontSize: 15, fontWeight: "700", color: "#222" },
  sectionText: { fontSize: 14, color: "#333", lineHeight: 20 },
  divider: { height: 1, backgroundColor: "#F0F0F0" },
});
