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

const SCENE_DURATION = 9000;
const useNative = Platform.OS !== "web";

const SPEAKER_CFG = {
  scammer: {
    color: "#FF6B6B",
    bg: "#1A0505",
    label: "🕵️ Scammer",
    hi: "Scammer ka jaal bich raha hai",
    en: "Scammer lays a trap",
    side: "left" as const,
    pitch: 0.75,
  },
  user: {
    color: "#64B5F6",
    bg: "#050B1A",
    label: "🧑 User",
    hi: "User confuse ho gaya",
    en: "User gets confused",
    side: "right" as const,
    pitch: 1.0,
  },
  sheru: {
    color: "#FFD700",
    bg: "#1A1000",
    label: "🐯 Sheru",
    hi: "Sheru ne alert kiya!",
    en: "Sheru saves the day!",
    side: "center" as const,
    pitch: 1.3,
  },
};

function speak(text: string, pitch: number) {
  if (Platform.OS !== "web") return;
  if (!("speechSynthesis" in window)) return;
  (window as any).speechSynthesis.cancel();
  const u = new (window as any).SpeechSynthesisUtterance(text);
  u.lang = "hi-IN";
  u.rate = 0.9;
  u.volume = 1;
  u.pitch = pitch;
  (window as any).speechSynthesis.speak(u);
}

export function AnimatedStory({
  scenes,
  onDone,
}: {
  scenes: StoryScene[];
  onDone?: () => void;
}) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [secsLeft, setSecsLeft] = useState(Math.floor(SCENE_DURATION / 1000));

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progRef = useRef<Animated.CompositeAnimation | null>(null);
  const voiceRef = useRef(voiceOn);

  const charFade = useRef(new Animated.Value(0)).current;
  const charSlide = useRef(new Animated.Value(-60)).current;
  const charBounce = useRef(new Animated.Value(0)).current;
  const bubbleFade = useRef(new Animated.Value(0)).current;
  const bubbleScale = useRef(new Animated.Value(0.85)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    voiceRef.current = voiceOn;
  }, [voiceOn]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: false }),
        Animated.timing(glowAnim, { toValue: 0.6, duration: 1200, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const animateCharBubble = (idx: number) => {
    if (idx >= scenes.length) return;
    const s = scenes[idx];
    const cfg = SPEAKER_CFG[s.speaker];
    const startX = cfg.side === "right" ? 70 : cfg.side === "left" ? -70 : 0;

    charSlide.setValue(startX);
    charFade.setValue(0);
    charBounce.setValue(0);
    bubbleFade.setValue(0);
    bubbleScale.setValue(0.85);

    Animated.parallel([
      Animated.timing(charSlide, { toValue: 0, duration: 400, useNativeDriver: useNative }),
      Animated.timing(charFade, { toValue: 1, duration: 400, useNativeDriver: useNative }),
    ]).start(() => {
      Animated.sequence([
        Animated.timing(charBounce, { toValue: -8, duration: 160, useNativeDriver: useNative }),
        Animated.spring(charBounce, { toValue: 0, friction: 4, useNativeDriver: useNative }),
      ]).start();
    });

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(bubbleFade, { toValue: 1, duration: 320, useNativeDriver: useNative }),
        Animated.spring(bubbleScale, { toValue: 1, friction: 7, useNativeDriver: useNative }),
      ]).start();
    }, 280);

    if (voiceRef.current) speak(s.text, cfg.pitch);
  };

  const startProgress = () => {
    progressAnim.setValue(0);
    progRef.current = Animated.timing(progressAnim, {
      toValue: 1,
      duration: SCENE_DURATION,
      useNativeDriver: false,
    });
    progRef.current.start();
  };

  const startCountdown = () => {
    setSecsLeft(Math.floor(SCENE_DURATION / 1000));
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setSecsLeft((s) => Math.max(0, s - 1));
    }, 1000);
  };

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    progRef.current?.stop();
  };

  const finishVideo = () => {
    clearTimers();
    setIsDone(true);
    setIsPlaying(false);
    if (Platform.OS === "web") (window as any).speechSynthesis?.cancel();
    setTimeout(() => onDone?.(), 500);
  };

  useEffect(() => {
    if (isDone) return;
    animateCharBubble(currentIdx);
  }, [currentIdx, isDone]);

  useEffect(() => {
    if (!isPlaying || isDone) return;

    startProgress();
    startCountdown();

    timerRef.current = setTimeout(() => {
      if (currentIdx + 1 >= scenes.length) {
        finishVideo();
      } else {
        setCurrentIdx((i) => i + 1);
      }
    }, SCENE_DURATION);

    return () => clearTimers();
  }, [currentIdx, isPlaying, isDone]);

  const togglePlay = () => {
    if (isDone) {
      setCurrentIdx(0);
      setIsDone(false);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      clearTimers();
      if (Platform.OS === "web") (window as any).speechSynthesis?.cancel();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const goToPrev = () => {
    if (currentIdx === 0) return;
    clearTimers();
    if (Platform.OS === "web") (window as any).speechSynthesis?.cancel();
    setCurrentIdx((i) => i - 1);
    if (!isPlaying) setIsPlaying(true);
  };

  const goToNext = () => {
    clearTimers();
    if (Platform.OS === "web") (window as any).speechSynthesis?.cancel();
    if (currentIdx + 1 >= scenes.length) {
      finishVideo();
    } else {
      setCurrentIdx((i) => i + 1);
      if (!isPlaying) setIsPlaying(true);
    }
  };

  const scene = scenes[currentIdx];
  if (!scene) return null;
  const cfg = SPEAKER_CFG[scene.speaker];

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Animated.View style={[styles.liveIndicator, { opacity: isDone ? 0.3 : glowAnim }]} />
          <Text style={styles.headerTitle}>🎬 Sheru Ki Paathshala</Text>
        </View>
        <Text style={styles.sceneCount}>{currentIdx + 1} / {scenes.length}</Text>
      </View>

      {/* Scene dots */}
      <View style={styles.dotsRow}>
        {scenes.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < currentIdx && styles.dotDone,
              i === currentIdx && styles.dotActive,
            ]}
          />
        ))}
      </View>

      {/* Main scene area */}
      <View style={[styles.sceneArea, { backgroundColor: cfg.bg }]}>
        <Animated.View
          style={[
            styles.charRow,
            cfg.side === "right" && styles.charRowRight,
            cfg.side === "center" && styles.charRowCenter,
            { opacity: charFade, transform: [{ translateX: charSlide }, { translateY: charBounce }] },
          ]}
        >
          <Text style={styles.charEmoji}>{scene.emoji}</Text>
          <Text style={[styles.charName, { color: cfg.color }]}>{cfg.label}</Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.bubble,
            cfg.side === "right" && styles.bubbleRight,
            cfg.side === "center" && styles.bubbleCenter,
            { opacity: bubbleFade, transform: [{ scale: bubbleScale }], borderColor: cfg.color + "80" },
          ]}
        >
          <View style={[styles.bubbleInner, { backgroundColor: cfg.color + "18" }]}>
            <Text style={[styles.bubbleText, { color: scene.speaker === "sheru" ? "#FFD700" : "#EAEAEA" }]}>
              {scene.text}
            </Text>
          </View>
          <View style={[styles.bubbleTag, { backgroundColor: cfg.color }]}>
            <Text style={styles.bubbleTagText}>{cfg.label}</Text>
          </View>
        </Animated.View>

        <View style={styles.subtitleBar}>
          <Text style={styles.subtitleText} numberOfLines={2}>
            🇮🇳 {cfg.hi}{"  |  "}🇬🇧 {cfg.en}
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {/* Progress bar + timer */}
        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[styles.progressFill, { width: progressWidth, backgroundColor: cfg.color }]}
            />
          </View>
          {!isDone && isPlaying && (
            <Text style={[styles.secsLabel, { color: cfg.color }]}>{secsLeft}s</Text>
          )}
        </View>

        {/* Nav buttons */}
        <View style={styles.ctrlRow}>
          <TouchableOpacity
            style={[styles.navBtn, { opacity: currentIdx === 0 ? 0.35 : 1 }]}
            onPress={goToPrev}
            disabled={currentIdx === 0}
            activeOpacity={0.8}
          >
            <Text style={styles.navBtnText}>⏮</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playBtn, { borderColor: cfg.color }]}
            onPress={togglePlay}
            activeOpacity={0.8}
          >
            <Text style={[styles.playBtnIcon, { color: cfg.color }]}>
              {isDone ? "🔄" : isPlaying ? "⏸" : "▶"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navBtn}
            onPress={goToNext}
            activeOpacity={0.8}
          >
            <Text style={styles.navBtnText}>{currentIdx + 1 >= scenes.length ? "✅" : "⏭"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.voiceBtn}
            onPress={() => setVoiceOn((v) => !v)}
            activeOpacity={0.8}
          >
            <Text style={styles.voiceBtnIcon}>{voiceOn ? "🔊" : "🔇"}</Text>
          </TouchableOpacity>

          <Text style={styles.statusText}>
            {isDone
              ? "✅ Paathshala khatam!"
              : isPlaying
              ? "▶ Chal raha hai..."
              : "⏸ Ruk gaya"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#0D0D1A",
    borderWidth: 2,
    borderColor: "#FF6600",
    shadowColor: "#FF6600",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#1A0800",
    borderBottomWidth: 1,
    borderBottomColor: "#FF660040",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#FF3333" },
  headerTitle: { color: "#FF6600", fontWeight: "800", fontSize: 14, letterSpacing: 0.3 },
  sceneCount: { color: "#FFD700", fontWeight: "700", fontSize: 13 },
  dotsRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 8,
    justifyContent: "center",
    backgroundColor: "#0D0D1A",
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#333" },
  dotActive: { backgroundColor: "#FF6600", width: 22, borderRadius: 4 },
  dotDone: { backgroundColor: "#4CAF50" },
  sceneArea: {
    minHeight: 230,
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 14,
  },
  charRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  charRowRight: { flexDirection: "row-reverse", justifyContent: "flex-start" },
  charRowCenter: { justifyContent: "center" },
  charEmoji: { fontSize: 48 },
  charName: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  bubble: {
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
    maxWidth: "88%",
  },
  bubbleRight: { alignSelf: "flex-end" },
  bubbleCenter: { alignSelf: "center" },
  bubbleInner: { padding: 14 },
  bubbleText: { fontSize: 16, fontWeight: "600", lineHeight: 24 },
  bubbleTag: { paddingHorizontal: 10, paddingVertical: 4 },
  bubbleTagText: { fontSize: 11, fontWeight: "700", color: "#000" },
  subtitleBar: {
    backgroundColor: "rgba(0,0,0,0.8)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  subtitleText: { color: "#FFF", fontSize: 12, textAlign: "center", fontWeight: "500", lineHeight: 18 },
  controls: {
    backgroundColor: "#080810",
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: "#222",
  },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "#2A2A3A",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: { height: 6, borderRadius: 3 },
  secsLabel: { fontSize: 12, fontWeight: "700", minWidth: 28, textAlign: "right" },
  ctrlRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#1E1E2E",
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnText: { fontSize: 18 },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111",
  },
  playBtnIcon: { fontSize: 20, fontWeight: "800" },
  voiceBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#1E1E2E",
    alignItems: "center",
    justifyContent: "center",
  },
  voiceBtnIcon: { fontSize: 17 },
  statusText: { color: "#888", fontSize: 11, flex: 1, fontWeight: "500" },
});
