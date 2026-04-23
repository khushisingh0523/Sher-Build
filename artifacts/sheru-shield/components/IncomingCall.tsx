import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";

interface IncomingCallProps {
  visible: boolean;
  onClose: () => void;
  onResult: (type: string, name: string) => void;
}

const FAKE_CALLERS = [
  { name: "Unknown +91-9999-123456", type: "SCAM" },
  { name: "SBI Bank Alert", type: "SUSPICIOUS" },
  { name: "Mummy ❤️", type: "SAFE" },
  { name: "Free Job Offer 💼", type: "SCAM" },
  { name: "Delivery Boy 📦", type: "SAFE" },
];

export function IncomingCall({ visible, onClose, onResult }: IncomingCallProps) {
  const [checking, setChecking] = useState(true);
  const [caller, setCaller] = useState(FAKE_CALLERS[0]);
  const ringAnim = useRef(new Animated.Value(1)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    if (visible) {
      const randomCaller = FAKE_CALLERS[Math.floor(Math.random() * FAKE_CALLERS.length)];
      setCaller(randomCaller);
      setChecking(true);

      Animated.loop(
        Animated.sequence([
          Animated.timing(ringAnim, { toValue: 1.15, duration: 500, useNativeDriver: useNative }),
          Animated.timing(ringAnim, { toValue: 1, duration: 500, useNativeDriver: useNative }),
        ])
      ).start();

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      const timer = setTimeout(() => {
        setChecking(false);
        ringAnim.stopAnimation();
        Haptics.notificationAsync(
          randomCaller.type === "SAFE"
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Error
        );
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  const handleDecline = () => {
    onResult(caller.type, caller.name);
    onClose();
  };

  const resultColor = caller.type === "SAFE" ? "#2E7D32" : caller.type === "SUSPICIOUS" ? "#F57F17" : "#C62828";
  const resultEmoji = caller.type === "SAFE" ? "✅" : caller.type === "SUSPICIOUS" ? "⚠️" : "🚨";

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Animated.View
            style={[styles.callerRing, { transform: [{ scale: ringAnim }] }]}
          >
            <Text style={styles.callerEmoji}>📱</Text>
          </Animated.View>

          <Text style={styles.incomingLabel}>Incoming Call</Text>
          <Text style={styles.callerName}>{caller.name}</Text>

          {checking ? (
            <View style={styles.checkingBox}>
              <Text style={styles.checkingText}>🐯 Sheru caller check kar raha hai...</Text>
            </View>
          ) : (
            <View style={[styles.resultBox, { backgroundColor: resultColor + "22", borderColor: resultColor }]}>
              <Text style={[styles.resultText, { color: resultColor }]}>
                {resultEmoji} {caller.type}
              </Text>
              <Text style={styles.resultSub}>
                {caller.type === "SAFE"
                  ? "Safe call lagti hai!"
                  : caller.type === "SUSPICIOUS"
                  ? "Thoda careful raho!"
                  : "SCAM CALL! Mat uthao!"}
              </Text>
            </View>
          )}

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.declineBtn} onPress={handleDecline} activeOpacity={0.8}>
              <Text style={styles.declineBtnText}>🔴 Decline</Text>
            </TouchableOpacity>
            {!checking && caller.type === "SAFE" && (
              <TouchableOpacity style={styles.acceptBtn} onPress={onClose} activeOpacity={0.8}>
                <Text style={styles.acceptBtnText}>🟢 Accept</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#1a1a2e",
    borderRadius: 28,
    padding: 32,
    alignItems: "center",
    gap: 16,
    width: "100%",
    maxWidth: 340,
  },
  callerRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#2a2a4e",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFD700",
  },
  callerEmoji: { fontSize: 50 },
  incomingLabel: { fontSize: 14, color: "#999", letterSpacing: 1 },
  callerName: { fontSize: 20, fontWeight: "700", color: "#FFF", textAlign: "center" },
  checkingBox: {
    backgroundColor: "rgba(255,215,0,0.15)",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  checkingText: { color: "#FFD700", fontSize: 14, fontWeight: "600" },
  resultBox: {
    borderRadius: 14,
    borderWidth: 2,
    padding: 14,
    alignItems: "center",
    gap: 4,
    width: "100%",
  },
  resultText: { fontSize: 20, fontWeight: "800" },
  resultSub: { color: "#CCC", fontSize: 14 },
  buttons: { flexDirection: "row", gap: 14, marginTop: 8 },
  declineBtn: {
    backgroundColor: "#C62828",
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  declineBtnText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
  acceptBtn: {
    backgroundColor: "#2E7D32",
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  acceptBtnText: { color: "#FFF", fontWeight: "700", fontSize: 15 },
});
