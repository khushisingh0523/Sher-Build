import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Animated,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SheruAvatar } from "@/components/SheruAvatar";
import { ResultCard } from "@/components/ResultCard";
import { useApp } from "@/context/AppContext";
import { analyzeTextLogic } from "@/context/AppContext";

const SAMPLE_SCAM =
  "🚨 URGENT! Dear Customer, your SBI account has been blocked. Send OTP 847293 immediately to reactivate. Call: +91-9999-FRAUD. Act NOW or lose your money forever!";

const FAKE_CALLS = [
  { name: "Unknown +91-9876-543210", type: "SCAM" },
  { name: "Mummy ❤️", type: "SAFE" },
  { name: "SBI Bank Alert", type: "SUSPICIOUS" },
  { name: "Office - Manager", type: "SAFE" },
  { name: "Free Recharge Offer", type: "SCAM" },
];

export default function ProtectionScreen() {
  const insets = useSafeAreaInsets();
  const { isProtectionActive, setIsProtectionActive } = useApp();
  const [alertVisible, setAlertVisible] = useState(false);
  const [callVisible, setCallVisible] = useState(false);
  const [callResult, setCallResult] = useState<{ name: string; type: string } | null>(null);
  const [callChecking, setCallChecking] = useState(false);
  const [scamResult, setScamResult] = useState<ReturnType<typeof analyzeTextLogic> | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);
  const alertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    const useNative = Platform.OS !== "web";
    if (isProtectionActive) {
      pulseRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: useNative }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: useNative }),
        ])
      );
      pulseRef.current.start();
    } else {
      pulseRef.current?.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: useNative }).start();
    }

    return () => {
      pulseRef.current?.stop();
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    };
  }, [isProtectionActive]);

  const handleActivate = () => {
    setIsProtectionActive(true);
    setScamResult(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    alertTimerRef.current = setTimeout(() => {
      setAlertVisible(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }, 6000);
  };

  const handleDeactivate = () => {
    setIsProtectionActive(false);
    setAlertVisible(false);
    setScamResult(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
  };

  const handleAlertPress = () => {
    setAlertVisible(false);
    const result = analyzeTextLogic(SAMPLE_SCAM);
    setScamResult(result);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const handleSimulateCall = () => {
    const randomCall = FAKE_CALLS[Math.floor(Math.random() * FAKE_CALLS.length)];
    setCallResult({ ...randomCall, type: "CHECKING" });
    setCallVisible(true);
    setCallChecking(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    setTimeout(() => {
      setCallChecking(false);
      setCallResult(randomCall);
    }, 2500);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 10, paddingBottom: bottomPad + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Wapas</Text>
          </TouchableOpacity>
          <SheruAvatar
            size="md"
            expression={isProtectionActive ? "alert" : "happy"}
            message={
              isProtectionActive
                ? "Main protect kar raha hoon! 🔒 Suspicious activity pe alert dunga!"
                : "Mujhe ON karo — main 24/7 watch karunga! 🐯"
            }
          />
          <Text style={styles.title}>🔒 Protection Mode</Text>
        </View>

        <Animated.View style={[styles.protectionCard, { transform: [{ scale: pulseAnim }] }]}>
          <View
            style={[
              styles.statusCircle,
              { backgroundColor: isProtectionActive ? "#2E7D32" : "#C62828" },
            ]}
          >
            <Text style={styles.statusEmoji}>{isProtectionActive ? "🔒" : "🔓"}</Text>
            <Text style={styles.statusText}>
              {isProtectionActive ? "ACTIVE" : "INACTIVE"}
            </Text>
          </View>

          {isProtectionActive ? (
            <View style={styles.activeInfo}>
              <Text style={styles.activeTitle}>🐯 Sheru aapko protect kar raha hai!</Text>
              <Text style={styles.activeSubtitle}>
                Koi bhi suspicious activity detect hone par Sheru turant alert karega...
              </Text>
              <TouchableOpacity
                style={styles.deactivateBtn}
                onPress={handleDeactivate}
                activeOpacity={0.8}
              >
                <Text style={styles.deactivateBtnText}>⏹ Deactivate Karo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.inactiveInfo}>
              <Text style={styles.inactiveTitle}>Protection band hai</Text>
              <Text style={styles.inactiveSubtitle}>
                Activate karo — 6 second mein Sheru ek scam detect karke dikhayega!
              </Text>
              <TouchableOpacity
                style={styles.activateBtn}
                onPress={handleActivate}
                activeOpacity={0.8}
              >
                <Text style={styles.activateBtnText}>🚀 Activate Karo!</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {scamResult && (
          <View>
            <Text style={styles.sectionTitle}>🚨 Sheru ne detect kiya:</Text>
            <View style={styles.scamMessageBox}>
              <Text style={styles.scamMessageLabel}>Intercepted Message:</Text>
              <Text style={styles.scamMessageText}>{SAMPLE_SCAM}</Text>
            </View>
            <ResultCard result={scamResult} />
          </View>
        )}

        <View style={styles.callSection}>
          <Text style={styles.sectionTitle}>📞 Call Scam Simulation</Text>
          <Text style={styles.sectionSubtitle}>
            Fake incoming call simulate karo — Sheru caller ID check karega!
          </Text>
          <TouchableOpacity style={styles.callBtn} onPress={handleSimulateCall} activeOpacity={0.8}>
            <Text style={styles.callBtnText}>📱 Simulate Incoming Call</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.featuresBox}>
          <Text style={styles.featuresTitle}>🛡️ Protection Features:</Text>
          <Text style={styles.featureItem}>🔍 Real-time message scanning</Text>
          <Text style={styles.featureItem}>📞 Caller ID fraud detection</Text>
          <Text style={styles.featureItem}>🌐 Link safety check</Text>
          <Text style={styles.featureItem}>⚡ Instant scam alerts</Text>
          <Text style={styles.featureItem}>📖 Fraud education stories</Text>
        </View>
      </ScrollView>

      <Modal
        visible={alertVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertModal}>
            <Text style={styles.alertEmoji}>🚨</Text>
            <Text style={styles.alertTitle}>Sheru Alert!</Text>
            <Text style={styles.alertText}>
              Suspicious activity detect hui! Ek dangerous message intercept kiya hai!
            </Text>
            <TouchableOpacity style={styles.alertBtn} onPress={handleAlertPress} activeOpacity={0.8}>
              <Text style={styles.alertBtnText}>🔍 Dekho Kya Mila</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.alertDismissBtn}
              onPress={() => setAlertVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.alertDismissText}>Baad mein dekhenge</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={callVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCallVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.callModal}>
            <Text style={styles.callEmoji}>📱</Text>
            <Text style={styles.callName}>{callResult?.name ?? "Unknown"}</Text>
            <Text style={styles.callStatus}>
              {callChecking
                ? "🐯 Sheru check kar raha hai..."
                : callResult?.type === "SCAM"
                ? "🚨 SCAM CALL! Uthao mat!"
                : callResult?.type === "SUSPICIOUS"
                ? "⚠️ Suspicious call!"
                : "✅ Safe lagta hai"}
            </Text>
            {!callChecking && (
              <View
                style={[
                  styles.callResultBadge,
                  {
                    backgroundColor:
                      callResult?.type === "SAFE"
                        ? "#2E7D32"
                        : callResult?.type === "SUSPICIOUS"
                        ? "#F57F17"
                        : "#C62828",
                  },
                ]}
              >
                <Text style={styles.callResultText}>{callResult?.type}</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.callDismissBtn}
              onPress={() => setCallVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.callDismissText}>🔴 Decline</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  scroll: { paddingHorizontal: 20, gap: 20 },
  header: { alignItems: "center", paddingBottom: 4, gap: 12 },
  backBtn: { alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 4 },
  backText: { color: "#C62828", fontSize: 16, fontWeight: "600" },
  title: { fontSize: 26, fontWeight: "800", color: "#C62828" },
  protectionCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 2,
    borderColor: "#FFCC80",
  },
  statusCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  statusEmoji: { fontSize: 36 },
  statusText: { color: "#FFF", fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  activeInfo: { alignItems: "center", gap: 10, width: "100%" },
  activeTitle: { fontSize: 17, fontWeight: "700", color: "#2E7D32", textAlign: "center" },
  activeSubtitle: { fontSize: 14, color: "#555", textAlign: "center", lineHeight: 20 },
  deactivateBtn: {
    backgroundColor: "#C62828",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: "center",
    width: "100%",
  },
  deactivateBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  inactiveInfo: { alignItems: "center", gap: 10, width: "100%" },
  inactiveTitle: { fontSize: 17, fontWeight: "700", color: "#C62828", textAlign: "center" },
  inactiveSubtitle: { fontSize: 14, color: "#555", textAlign: "center", lineHeight: 20 },
  activateBtn: {
    backgroundColor: "#2E7D32",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: "center",
    width: "100%",
    shadowColor: "#2E7D32",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  activateBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: "#E65100" },
  sectionSubtitle: { fontSize: 14, color: "#8B4513", lineHeight: 20, marginTop: 4 },
  callSection: { gap: 8 },
  callBtn: {
    backgroundColor: "#4527A0",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#4527A0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  callBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  scamMessageBox: {
    backgroundColor: "#FFEBEE",
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderWidth: 1.5,
    borderColor: "#EF9A9A",
    marginBottom: 8,
  },
  scamMessageLabel: { fontSize: 12, fontWeight: "700", color: "#C62828" },
  scamMessageText: { fontSize: 14, color: "#333", lineHeight: 20 },
  featuresBox: {
    backgroundColor: "#E8F5E9",
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#A5D6A7",
  },
  featuresTitle: { fontSize: 15, fontWeight: "700", color: "#2E7D32", marginBottom: 4 },
  featureItem: { fontSize: 14, color: "#388E3C", lineHeight: 22 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  alertModal: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 14,
    width: "100%",
    maxWidth: 360,
    borderWidth: 3,
    borderColor: "#C62828",
  },
  alertEmoji: { fontSize: 56 },
  alertTitle: { fontSize: 26, fontWeight: "800", color: "#C62828" },
  alertText: { fontSize: 15, color: "#444", textAlign: "center", lineHeight: 22 },
  alertBtn: {
    backgroundColor: "#C62828",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: "100%",
    alignItems: "center",
  },
  alertBtnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  alertDismissBtn: { paddingVertical: 8 },
  alertDismissText: { color: "#999", fontSize: 14 },
  callModal: {
    backgroundColor: "#1a1a2e",
    borderRadius: 28,
    padding: 32,
    alignItems: "center",
    gap: 14,
    width: "100%",
    maxWidth: 340,
  },
  callEmoji: { fontSize: 60 },
  callName: { fontSize: 22, fontWeight: "700", color: "#FFF" },
  callStatus: { fontSize: 16, color: "#FFD700", fontWeight: "600", textAlign: "center" },
  callResultBadge: {
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  callResultText: { color: "#FFF", fontWeight: "800", fontSize: 15 },
  callDismissBtn: {
    backgroundColor: "#C62828",
    borderRadius: 50,
    width: 70,
    height: 70,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  callDismissText: { color: "#FFF", fontSize: 14, fontWeight: "700" },
});
