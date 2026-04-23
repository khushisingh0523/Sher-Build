import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SheruAvatar } from "@/components/SheruAvatar";
import { ResultCard } from "@/components/ResultCard";
import { useApp } from "@/context/AppContext";

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const { analyzeText } = useApp();
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeText> | null>(null);
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      Alert.alert("Arre!", "Pehle kuch likho ya paste karo! 🐯");
      return;
    }
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 800));
    const res = analyzeText(inputText);
    setResult(res);
    setLoading(false);
    Haptics.notificationAsync(
      res.level === "SAFE"
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );
  };

  const handleClear = () => {
    setInputText("");
    setResult(null);
  };

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: topPad + 10,
            paddingBottom: bottomPad + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Wapas</Text>
          </TouchableOpacity>
          <SheruAvatar
            size="md"
            expression={result ? (result.level === "SAFE" ? "happy" : "alert") : "thinking"}
            message="Koi bhi message yahan paste karo — main dekhunga! 🔍"
          />
          <Text style={styles.title}>📸 Scan Karo</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.label}>Message ya Text yahan paste karo:</Text>
          <TextInput
            style={styles.textInput}
            multiline
            numberOfLines={5}
            placeholder="Yahan paste karo... e.g. 'Congratulations! You won ₹50,000. Send OTP to claim...'"
            placeholderTextColor="#BDBDBD"
            value={inputText}
            onChangeText={setInputText}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.analyzeBtn, loading && styles.btnDisabled]}
            onPress={handleAnalyze}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.analyzeBtnText}>🔍 Sheru, Check Karo!</Text>
            )}
          </TouchableOpacity>

          {result && (
            <TouchableOpacity style={styles.clearBtn} onPress={handleClear} activeOpacity={0.8}>
              <Text style={styles.clearBtnText}>🗑️ Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading && (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>🐯 Sheru analyze kar raha hai...</Text>
          </View>
        )}

        {result && !loading && <ResultCard result={result} />}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ Kaise kaam karta hai?</Text>
          <Text style={styles.infoText}>
            Sheru message mein dangerous keywords dhundhta hai jaise "OTP", "bank", "win", "urgent",
            aur risk score calculate karta hai!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8F0",
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 0,
  },
  header: {
    alignItems: "center",
    paddingBottom: 20,
    gap: 12,
  },
  backBtn: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backText: {
    color: "#E65100",
    fontSize: 16,
    fontWeight: "600",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#E65100",
  },
  inputSection: {
    gap: 10,
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#5D4000",
  },
  textInput: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFCC80",
    padding: 16,
    fontSize: 15,
    color: "#333",
    minHeight: 130,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  analyzeBtn: {
    flex: 1,
    backgroundColor: "#E65100",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#E65100",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  analyzeBtnText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "700",
  },
  clearBtn: {
    backgroundColor: "#FFECB3",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFA000",
  },
  clearBtnText: {
    color: "#5D4000",
    fontSize: 15,
    fontWeight: "600",
  },
  loadingBox: {
    backgroundColor: "#FFF3E0",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: "#FFCC80",
  },
  loadingText: {
    fontSize: 16,
    color: "#E65100",
    fontWeight: "600",
  },
  infoBox: {
    backgroundColor: "#E3F2FD",
    borderRadius: 14,
    padding: 16,
    gap: 6,
    marginTop: 16,
    borderWidth: 1.5,
    borderColor: "#90CAF9",
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1565C0",
  },
  infoText: {
    fontSize: 13,
    color: "#1976D2",
    lineHeight: 19,
  },
});
