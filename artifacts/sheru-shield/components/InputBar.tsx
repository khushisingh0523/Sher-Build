import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  ScrollView,
} from "react-native";
import * as Haptics from "expo-haptics";

interface InputBarProps {
  onSend: (text: string, inputType: string) => void;
  disabled?: boolean;
}

const INPUT_TYPES = [
  { key: "text", emoji: "📝", label: "Text / SMS" },
  { key: "link", emoji: "🌐", label: "Website Link" },
  { key: "phone", emoji: "📞", label: "Phone Number" },
  { key: "image", emoji: "📸", label: "Image / Screenshot" },
  { key: "audio", emoji: "🎤", label: "Audio / Voice" },
  { key: "video", emoji: "🎥", label: "Video" },
];

const PLACEHOLDERS: Record<string, string> = {
  text: "Koi bhi SMS ya message paste karo...",
  link: "Website URL paste karo (e.g. https://...)",
  phone: "Phone number daalo (e.g. +91-9876543210)",
  image: "Image ka description likhlo...",
  audio: "Audio content describe karo...",
  video: "Video content describe karo...",
};

const SAMPLE_INPUTS: Record<string, string[]> = {
  text: [
    "Congratulations! Aapne ₹50,000 jeete hain! OTP share karein: 847293",
    "Kal meeting 3 baje hai. Confirm karo please.",
    "URGENT: Your SBI account suspended. Call 9999XXXXX immediately!",
  ],
  link: [
    "http://win-prize-click-here.com/claim",
    "https://www.google.com",
    "http://bank-verify-otp.in/secure",
  ],
  phone: [
    "+91-9999-FRAUD (unknown caller)",
    "+91-98765-43210 (known contact)",
    "1800-11-2211 (SBI helpline)",
  ],
};

export function InputBar({ onSend, disabled }: InputBarProps) {
  const [text, setText] = useState("");
  const [inputType, setInputType] = useState("text");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [samplesVisible, setSamplesVisible] = useState(false);

  const currentType = INPUT_TYPES.find((t) => t.key === inputType)!;

  const handleSend = () => {
    if (!text.trim() || disabled) return;
    onSend(text.trim(), inputType);
    setText("");
    setSamplesVisible(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleSample = (sample: string) => {
    setText(sample);
    setSamplesVisible(false);
  };

  return (
    <View style={styles.wrapper}>
      {samplesVisible && SAMPLE_INPUTS[inputType] && (
        <View style={styles.samplesPanel}>
          <Text style={styles.samplesTitle}>💡 Examples — tap to use:</Text>
          {SAMPLE_INPUTS[inputType].map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.sampleChip}
              onPress={() => handleSample(s)}
              activeOpacity={0.7}
            >
              <Text style={styles.sampleText} numberOfLines={2}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.typeRow}>
        {INPUT_TYPES.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.typeBtn, inputType === t.key && styles.typeBtnActive]}
            onPress={() => { setInputType(t.key); setSamplesVisible(false); }}
            activeOpacity={0.8}
          >
            <Text style={styles.typeEmoji}>{t.emoji}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TouchableOpacity
          style={styles.sampleBtn}
          onPress={() => setSamplesVisible((v) => !v)}
          activeOpacity={0.8}
        >
          <Text style={styles.sampleBtnText}>💡</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder={PLACEHOLDERS[inputType]}
          placeholderTextColor="#BDBDBD"
          value={text}
          onChangeText={setText}
          multiline
          maxLength={600}
          editable={!disabled}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        <TouchableOpacity
          style={[styles.sendBtn, (!text.trim() || disabled) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim() || disabled}
          activeOpacity={0.8}
        >
          <Text style={styles.sendBtnText}>🐯</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>
        {currentType.emoji} {currentType.label} — Sheru check karega!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#FFF",
    borderTopWidth: 1.5,
    borderTopColor: "#FFCC80",
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  samplesPanel: {
    backgroundColor: "#FFF3E0",
    borderRadius: 14,
    padding: 12,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#FFCC80",
  },
  samplesTitle: { fontSize: 13, fontWeight: "700", color: "#E65100" },
  sampleChip: {
    backgroundColor: "#FFECB3",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#FFD54F",
  },
  sampleText: { fontSize: 13, color: "#5D4000" },
  typeRow: {
    flexDirection: "row",
    gap: 6,
  },
  typeBtn: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
  },
  typeBtnActive: {
    backgroundColor: "#FFF3E0",
    borderColor: "#FF6B00",
  },
  typeEmoji: { fontSize: 18 },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  sampleBtn: {
    width: 40,
    height: 44,
    backgroundColor: "#FFF3E0",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#FFCC80",
  },
  sampleBtnText: { fontSize: 18 },
  input: {
    flex: 1,
    backgroundColor: "#F9F9F9",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#E0E0E0",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: "#222",
    maxHeight: 100,
    minHeight: 44,
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: "#E65100",
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#E65100",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  sendBtnDisabled: { backgroundColor: "#BDBDBD", shadowOpacity: 0 },
  sendBtnText: { fontSize: 20 },
  hint: { fontSize: 11, color: "#BDBDBD", textAlign: "center" },
});
