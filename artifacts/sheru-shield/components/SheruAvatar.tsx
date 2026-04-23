import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Platform } from "react-native";

interface SheruAvatarProps {
  size?: "sm" | "md" | "lg";
  expression?: "happy" | "alert" | "thinking";
  message?: string;
}

export function SheruAvatar({ size = "md", expression = "happy", message }: SheruAvatarProps) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const useNative = Platform.OS !== "web";
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 600, useNativeDriver: useNative }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 600, useNativeDriver: useNative }),
      ])
    ).start();

    if (expression === "alert") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.1, duration: 400, useNativeDriver: useNative }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 400, useNativeDriver: useNative }),
        ])
      ).start();
    }
  }, [expression]);

  const sizes = {
    sm: { outer: 56, face: 40, emoji: 24 },
    md: { outer: 90, face: 70, emoji: 40 },
    lg: { outer: 130, face: 100, emoji: 56 },
  };

  const s = sizes[size];
  const emoji = expression === "happy" ? "🐯" : expression === "alert" ? "🚨🐯" : "🤔🐯";

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[
          styles.outer,
          {
            width: s.outer,
            height: s.outer,
            borderRadius: s.outer / 2,
            transform: [{ translateY: bounceAnim }, { scale: pulseAnim }],
          },
        ]}
      >
        <Text style={[styles.emoji, { fontSize: s.emoji }]}>{emoji}</Text>
      </Animated.View>
      {message ? (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{message}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    gap: 8,
  },
  outer: {
    backgroundColor: "#FFE082",
    borderWidth: 3,
    borderColor: "#FF6B00",
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    textAlign: "center",
  },
  bubble: {
    backgroundColor: "#FF6B00",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxWidth: 260,
  },
  bubbleText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});
