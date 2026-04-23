import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Platform } from "react-native";
import { AnalysisResult } from "@/context/AppContext";

interface RiskMeterProps {
  result: AnalysisResult;
}

export function RiskMeter({ result }: RiskMeterProps) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const useNative = Platform.OS !== "web";

  const fillPct = result.level === "SCAM" ? 95 : result.level === "SUSPICIOUS" ? 55 : 15;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: useNative }),
      Animated.timing(widthAnim, { toValue: fillPct, duration: 900, delay: 200, useNativeDriver: false }),
    ]).start();
  }, []);

  const emoji = result.level === "SCAM" ? "🔴" : result.level === "SUSPICIOUS" ? "🟡" : "🟢";

  return (
    <Animated.View style={[styles.container, { opacity: opacityAnim }]}>
      <View style={styles.header}>
        <Text style={styles.title}>⚡ Risk Meter</Text>
        <View style={[styles.badge, { backgroundColor: result.color }]}>
          <Text style={styles.badgeText}>{emoji} {result.level}</Text>
        </View>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: result.color,
              width: widthAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
        <View style={styles.markers}>
          <Text style={styles.marker}>0</Text>
          <Text style={styles.marker}>Safe</Text>
          <Text style={styles.marker}>Suspicious</Text>
          <Text style={styles.marker}>SCAM</Text>
        </View>
      </View>

      <Text style={[styles.scoreText, { color: result.color }]}>
        Risk Score: {result.score}/15 — {result.level}
      </Text>

      <View style={[styles.messageBox, { backgroundColor: result.bgColor, borderColor: result.color }]}>
        <Text style={[styles.message, { color: result.color }]}>{result.message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 15, fontWeight: "700", color: "#333" },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { color: "#FFF", fontWeight: "800", fontSize: 13 },
  track: {
    height: 22,
    backgroundColor: "#EEEEEE",
    borderRadius: 11,
    overflow: "hidden",
    position: "relative",
  },
  fill: {
    height: "100%",
    borderRadius: 11,
  },
  markers: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  marker: { fontSize: 9, color: "rgba(255,255,255,0.85)", fontWeight: "600" },
  scoreText: { fontSize: 13, fontWeight: "700", textAlign: "center" },
  messageBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
  },
  message: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
});
