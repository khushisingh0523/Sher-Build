import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { SheruAvatar } from "@/components/SheruAvatar";
import { FeatureButton } from "@/components/FeatureButton";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { isProtectionActive } = useApp();
  const colors = useColors();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const features = [
    {
      emoji: "📸",
      title: "Scan Karo",
      subtitle: "Message ya image check karo",
      color: "#E65100",
      route: "/scan" as const,
    },
    {
      emoji: "🎤",
      title: "Bolo Sheru ko",
      subtitle: "Awaaz se message check karo",
      color: "#BF360C",
      route: "/voice" as const,
    },
    {
      emoji: "🌐",
      title: "Website Check",
      subtitle: "Link safe hai ya nahi?",
      color: "#4527A0",
      route: "/website" as const,
    },
    {
      emoji: "🎮",
      title: "Scam Game",
      subtitle: "Khelo aur seekho",
      color: "#1B5E20",
      route: "/game" as const,
    },
    {
      emoji: "🔒",
      title: isProtectionActive ? "Protection ON 🟢" : "Protection Mode",
      subtitle: isProtectionActive ? "Sheru protect kar raha hai!" : "Sheru ko activate karo",
      color: isProtectionActive ? "#2E7D32" : "#C62828",
      route: "/protection" as const,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: "#FFF8F0" }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: topPad + 10,
            paddingBottom: bottomPad + 24,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <SheruAvatar
            size="lg"
            expression="happy"
            message="Namaste! Main hoon Sheru 🐯 — aapka digital suraksha ka dost!"
          />
          <Text style={styles.appTitle}>Sheru Shield AI</Text>
          <Text style={styles.appSubtitle}>🛡️ Aapka Smart Scam Detector</Text>
        </View>

        {isProtectionActive && (
          <View style={styles.protectionBanner}>
            <Text style={styles.protectionText}>🔒 Sheru aapko protect kar raha hai!</Text>
          </View>
        )}

        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Kya karna chahte ho?</Text>
          {features.map((f) => (
            <FeatureButton
              key={f.route}
              emoji={f.emoji}
              title={f.title}
              subtitle={f.subtitle}
              color={f.color}
              onPress={() => router.push(f.route)}
            />
          ))}
        </View>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>💡 Sheru ki Tip:</Text>
          <Text style={styles.tipText}>
            Kabhi bhi OTP, password, ya bank details kisi ko share mat karo — chahe wo bank ka hi
            kyu na ho!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    gap: 0,
  },
  header: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 12,
  },
  appTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#E65100",
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 16,
    color: "#8B4513",
    fontWeight: "500",
  },
  protectionBanner: {
    backgroundColor: "#E8F5E9",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: "#2E7D32",
    marginBottom: 16,
  },
  protectionText: {
    color: "#2E7D32",
    fontWeight: "700",
    fontSize: 15,
    textAlign: "center",
  },
  featuresSection: {
    gap: 14,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#5D4000",
    marginBottom: 4,
  },
  tipBox: {
    backgroundColor: "#FFD700",
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 2,
    borderColor: "#FFA000",
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4A3000",
  },
  tipText: {
    fontSize: 14,
    color: "#5D4000",
    lineHeight: 20,
  },
});
