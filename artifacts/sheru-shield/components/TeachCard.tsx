import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { AnalysisResult } from "@/context/AppContext";

interface TeachCardProps {
  result: AnalysisResult;
}

const LEVEL_ICONS: Record<string, string> = {
  SCAM: "🚨",
  SUSPICIOUS: "⚠️",
  SAFE: "✅",
};

export function TeachCard({ result }: TeachCardProps) {
  const icon = LEVEL_ICONS[result.level] ?? "📌";
  return (
    <View style={[styles.container, { borderColor: result.color }]}>
      <View style={[styles.header, { backgroundColor: result.color }]}>
        <Text style={styles.headerIcon}>{icon}</Text>
        <Text style={styles.headerText}>Sheru Ka Learning Corner</Text>
      </View>

      <View style={styles.body}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeLabel}>Scam Type: </Text>
          <Text style={[styles.typeValue, { color: result.color }]}>{result.scamType}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionIcon}>🔍</Text>
          <View style={styles.sectionBody}>
            <Text style={styles.sectionLabel}>Kaise kaam karta hai?</Text>
            <Text style={styles.sectionText}>{result.howItWorks}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionIcon}>🛡️</Text>
          <View style={styles.sectionBody}>
            <Text style={styles.sectionLabel}>Kaise bachein?</Text>
            <Text style={styles.sectionText}>{result.howToAvoid}</Text>
          </View>
        </View>

        <View style={styles.sheruTip}>
          <Text style={styles.sheruTipText}>
            🐯 Yaad rakho: Suspicious cheez pe kabhi bhi seedha click mat karo. Pehle verify karo!
          </Text>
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerIcon: { fontSize: 20 },
  headerText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.2,
    flex: 1,
  },
  body: {
    padding: 16,
    gap: 12,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeLabel: { fontSize: 13, fontWeight: "600", color: "#666" },
  typeValue: { fontSize: 14, fontWeight: "800" },
  divider: { height: 1, backgroundColor: "#F0F0F0" },
  section: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  sectionIcon: { fontSize: 20, marginTop: 2 },
  sectionBody: { flex: 1, gap: 3 },
  sectionLabel: { fontSize: 13, fontWeight: "800", color: "#444" },
  sectionText: { fontSize: 14, color: "#333", lineHeight: 20 },
  sheruTip: {
    backgroundColor: "#FFF8E1",
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#FF6600",
  },
  sheruTipText: { fontSize: 13, color: "#5D3A00", lineHeight: 18, fontWeight: "500" },
});
