import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Platform } from "react-native";
import { ChatMessage } from "@/context/AppContext";
import { RiskMeter } from "./RiskMeter";
import { AnimatedStory } from "./AnimatedStory";
import { TeachCard } from "./TeachCard";
import { InlineMiniGame } from "./InlineMiniGame";

const INPUT_TYPE_LABELS: Record<string, string> = {
  text: "📝 Text message",
  link: "🌐 Website link",
  phone: "📞 Phone number",
  image: "📸 Image description",
  audio: "🎤 Audio content",
  video: "🎥 Video content",
};

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(16)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay, useNativeDriver: useNative }),
      Animated.timing(slide, { toValue: 0, duration: 350, delay, useNativeDriver: useNative }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: slide }] }}>
      {children}
    </Animated.View>
  );
}

function TypingBubble() {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    const anim = (d: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(d, { toValue: -5, duration: 300, delay, useNativeDriver: useNative }),
          Animated.timing(d, { toValue: 0, duration: 300, useNativeDriver: useNative }),
          Animated.delay(400),
        ])
      );
    anim(dot1, 0).start();
    anim(dot2, 150).start();
    anim(dot3, 300).start();
  }, []);

  return (
    <View style={styles.sheruRow}>
      <Text style={styles.sheruEmoji}>🐯</Text>
      <View style={styles.typingBubble}>
        {[dot1, dot2, dot3].map((d, i) => (
          <Animated.View
            key={i}
            style={[styles.typingDot, { transform: [{ translateY: d }] }]}
          />
        ))}
      </View>
    </View>
  );
}

interface Props {
  message: ChatMessage;
  onStoryDone?: () => void;
}

export function ChatMessageRenderer({ message, onStoryDone }: Props) {
  const { payload } = message;

  if (payload.type === "typing") {
    return <TypingBubble />;
  }

  if (payload.type === "user") {
    const label = payload.inputType ? INPUT_TYPE_LABELS[payload.inputType] : null;
    return (
      <FadeIn>
        <View style={styles.userRow}>
          <View style={styles.userBubble}>
            {label && <Text style={styles.userInputLabel}>{label}</Text>}
            <Text style={styles.userText}>{payload.text}</Text>
          </View>
          <Text style={styles.userAvatar}>🧑</Text>
        </View>
      </FadeIn>
    );
  }

  if (payload.type === "risk") {
    return (
      <FadeIn>
        <View style={styles.sheruRow}>
          <Text style={styles.sheruEmoji}>🐯</Text>
          <View style={styles.sheruBubble}>
            <Text style={styles.sheruName}>Sheru</Text>
            <Text style={styles.sheruText}>{payload.result.sheruMessage}</Text>
            <View style={styles.cardInner}>
              <RiskMeter result={payload.result} />
            </View>
          </View>
        </View>
      </FadeIn>
    );
  }

  if (payload.type === "story") {
    return (
      <FadeIn>
        <View style={styles.sheruRow}>
          <Text style={styles.sheruEmoji}>🐯</Text>
          <View style={styles.sheruBubble}>
            <Text style={styles.sheruName}>Sheru</Text>
            <Text style={styles.sheruText}>Ab dekho yeh kya hua... 👇</Text>
            <View style={styles.cardInner}>
              <AnimatedStory scenes={payload.result.storyScenes} onDone={onStoryDone} />
            </View>
          </View>
        </View>
      </FadeIn>
    );
  }

  if (payload.type === "teach") {
    return (
      <FadeIn>
        <View style={styles.sheruRow}>
          <Text style={styles.sheruEmoji}>🐯</Text>
          <View style={styles.sheruBubble}>
            <Text style={styles.sheruName}>Sheru</Text>
            <Text style={styles.sheruText}>Yeh seekho — bahut zaroori hai! 🧠</Text>
            <View style={styles.cardInner}>
              <TeachCard result={payload.result} />
            </View>
          </View>
        </View>
      </FadeIn>
    );
  }

  if (payload.type === "game") {
    return (
      <FadeIn>
        <View style={styles.sheruRow}>
          <Text style={styles.sheruEmoji}>🐯</Text>
          <View style={styles.sheruBubble}>
            <Text style={styles.sheruName}>Sheru</Text>
            <Text style={styles.sheruText}>Ab game time! Khelo aur seekho! 🎮🐯</Text>
            <View style={styles.cardInner}>
              <InlineMiniGame question={payload.result.gameQuestion} level={payload.result.level} />
            </View>
          </View>
        </View>
      </FadeIn>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  userRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    gap: 8,
    paddingLeft: 40,
  },
  userBubble: {
    backgroundColor: "#E65100",
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: "82%",
    gap: 3,
  },
  userInputLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "600",
  },
  userText: { color: "#FFF", fontSize: 15, lineHeight: 21 },
  userAvatar: { fontSize: 26, marginBottom: 2 },

  sheruRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingRight: 20,
  },
  sheruEmoji: { fontSize: 26, marginTop: 4 },
  sheruBubble: {
    flex: 1,
    gap: 8,
  },
  sheruName: { fontSize: 11, fontWeight: "700", color: "#E65100" },
  sheruText: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#222",
    lineHeight: 21,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardInner: {
    marginTop: 2,
  },

  typingBubble: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#BDBDBD",
  },
});
