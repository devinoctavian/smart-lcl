import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AyuAvatar } from '../../src/components/AyuAvatar';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

const QUICK_PROMPTS = [
  'Track SLC-2026-0412',
  'Which documents are missing?',
  'Quote 1.2 CBM batik',
  'Customs status SLC-2026-0315',
];

export default function AyuAssistantScreen() {
  const router = useRouter();
  const { colors } = useM3Theme();
  const { chatMessages, sendAyuMessage } = useExporterStore();
  const [draft, setDraft] = useState('');

  const submit = () => {
    if (!draft.trim()) return;
    sendAyuMessage(draft);
    setDraft('');
  };

  return (
    <ScreenShell>
      {/* Quick Prompts */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.promptsRow}>
        {QUICK_PROMPTS.map((q) => (
          <Pressable
            key={q}
            onPress={() => sendAyuMessage(q)}
            accessibilityRole="button"
            style={[
              styles.promptChip,
              {
                backgroundColor: colors.secondaryContainer,
                borderColor: colors.secondary,
              },
            ]}
          >
            <Text style={[M3Typography.labelMedium, { color: colors.onSecondaryContainer }]}>
              {q}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Messages */}
      <View style={styles.thread}>
        {chatMessages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <View
              key={msg.id}
              style={[
                styles.msgRow,
                isUser ? styles.msgRowUser : styles.msgRowAyu,
              ]}
            >
              {!isUser && <AyuAvatar size={32} />}
              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: isUser ? colors.primary : colors.surfaceContainerLowest,
                    borderColor: isUser ? colors.primary : colors.outlineVariant,
                  },
                ]}
              >
                <Text
                  style={[
                    M3Typography.bodyMedium,
                    { color: isUser ? colors.onPrimary : colors.onSurface },
                  ]}
                >
                  {msg.text}
                </Text>
                {msg.actionRoute && msg.actionLabel && (
                  <M3Button
                    label={msg.actionLabel}
                    variant="tonal"
                    onPress={() => router.push(msg.actionRoute!)}
                    style={styles.actionBtn}
                  />
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* Composer */}
      <M3Card>
        <View style={styles.composerRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={submit}
            placeholder="Ask AYU about tracking, docs, or CBM quotes..."
            placeholderTextColor={colors.onSurfaceVariant}
            style={[
              styles.input,
              {
                color: colors.onSurface,
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          />
          <M3Button label="Send" onPress={submit} />
        </View>
      </M3Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  promptsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  promptChip: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    paddingHorizontal: 14,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    justifyContent: 'center',
  },
  thread: {
    gap: 10,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  msgRowUser: {
    justifyContent: 'flex-end',
  },
  msgRowAyu: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: M3Shape.cornerLarge,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  actionBtn: {
    marginTop: 4,
  },
  composerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderWidth: 1,
    borderRadius: M3Shape.cornerMedium,
    paddingHorizontal: 12,
    ...M3Typography.bodyMedium,
  },
});
