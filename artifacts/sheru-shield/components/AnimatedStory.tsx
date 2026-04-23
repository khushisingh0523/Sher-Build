import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
  TouchableOpacity,
} from "react-native";
import { StoryScene } from "@/context/AppContext";

interface AnimatedStoryProps {
  scenes: StoryScene[];
  onDone?: () => void;
}

const SPEAKER_COLORS: Record<string, { bg: string; border: string; label: string; align: "left" | "right" | "center" }> = {
  scammer: { bg: "#FFEBEE", border: "#EF9A9A", label: "🕵️ Scammer", align: "left" },
  user: { bg: "#E3F2FD", border: "#90CAF9", label: "🧑 User", align: "right" },
  sheru: { bg: "#FFF3E0", border: "#FFCC02", label: "🐯 Sheru", align: "center" },
};

function SceneCard({ scene, visible }: { scene: StoryScene; visible: boolean }) {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const useNative = Platform.OS !== "web";
  const cfg = SPEAKER_COLORS[scene.speaker];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: useNative }),
        Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: useNative }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.sceneRow,
        cfg.align === "right" && styles.sceneRight,
        cfg.align === "center" && styles.sceneCenter,
        { opacity: opacityAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      <Text style={styles.speakerEmoji}>{scene.emoji}</Text>
      <View style={[styles.bubble, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
        <Text style={styles.speakerLabel}>{cfg.label}</Text>
        <Text style={[styles.bubbleText, scene.speaker === "sheru" && styles.sheruText]}>
          {scene.text}
        </Text>
      </View>
    </Animated.View>
  );
}

export function AnimatedStory({ scenes, onDone }: AnimatedStoryProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      setVisibleCount(idx);
      if (idx >= scenes.length) {
        clearInterval(timer);
        setDone(true);
        setTimeout(() => onDone?.(), 600);
      }
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎭 Kya hua dekho...</Text>
      <View style={styles.scenesArea}>
        {scenes.map((scene, i) => (
          <SceneCard key={i} scene={scene} visible={i < visibleCount} />
        ))}
      </View>
      {!done && (
        <View style={styles.loadingRow}>
          <Text style={styles.loadingText}>⏳ Story chal rahi hai...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFDE7",
    borderRadius: 18,
    padding: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: "#FFD54F",
  },
  title: { fontSize: 15, fontWeight: "800", color: "#5D4000" },
  scenesArea: { gap: 10 },
  sceneRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  sceneRight: { flexDirection: "row-reverse" },
  sceneCenter: { justifyContent: "center" },
  speakerEmoji: { fontSize: 28, marginTop: 4 },
  bubble: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 10,
    gap: 3,
    maxWidth: "80%",
  },
  speakerLabel: { fontSize: 11, fontWeight: "700", color: "#666" },
  bubbleText: { fontSize: 14, color: "#222", lineHeight: 20 },
  sheruText: { fontWeight: "700", color: "#E65100" },
  loadingRow: { alignItems: "center" },
  loadingText: { fontSize: 13, color: "#A0522D", fontWeight: "500" },
});
