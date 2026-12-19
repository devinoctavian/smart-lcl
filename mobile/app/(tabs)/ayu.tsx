import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AppTopBar } from '../../src/components/AppTopBar';
import { AyuAvatar } from '../../src/components/AyuAvatar';
import { PremiumButton } from '../../src/components/PremiumButton';
import { StatusPill } from '../../src/components/StatusPill';
import { useToast } from '../../src/components/ToastProvider';
import { AyuRichCard, useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

function EmbeddedAyuCard({
  card,
  onNavigate,
  onUploadDoc,
}: {
  card: AyuRichCard;
  onNavigate: (route: '/shipments' | '/book' | '/documents') => void;
  onUploadDoc: (id: string, name: string) => void;
}) {
  const { colors, statusPalette, fonts } = useM3Theme();

  if (card.type === 'quote') {
    return (
      <View
        style={[
          styles.richCard,
          { backgroundColor: colors.surfaceContainerLow, borderColor: colors.secondary },
        ]}
      >
        <View style={styles.richHead}>
          <Ionicons name="cube-outline" size={16} color={colors.secondary} />
          <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansBold, flex: 1 }]}>
            {card.corridor}
          </Text>
          <Text style={[M3Typography.labelSmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
            {card.fillPct}% full
          </Text>
        </View>
        <View style={styles.richMetricRow}>
          <Text style={[M3Typography.bodySmall, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
            {card.cbm.toFixed(2)} CBM × MYR {card.ratePerCbmMYR.toFixed(2)} · Cut-off {card.cutOffDate}
          </Text>
          <Text style={[M3Typography.titleMedium, M3Typography.tabularNums, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
            MYR {card.totalMYR.toFixed(2)}
          </Text>
        </View>
        <PremiumButton label="Book This Slot" size="sm" iconRight="arrow-forward" onPress={() => onNavigate('/book')} />
      </View>
    );
  }

  if (card.type === 'hs_code') {
    const okPal = statusPalette.delivered;
    return (
      <View style={[styles.richCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
        <View style={styles.richHead}>
          <Text style={[M3Typography.monoMedium, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
            HS {card.hsCode}
          </Text>
          <View style={[styles.tariffBadge, { backgroundColor: okPal.bg, borderColor: okPal.border }]}>
            <Text style={[{ fontSize: 10, color: okPal.fg, fontFamily: fonts.sansBold }]}>
              MFN {card.mfnPct}% → ATIGA {card.atigaPct}%
            </Text>
          </View>
        </View>
        <Text style={[M3Typography.bodySmall, { color: colors.onSurface, fontFamily: fonts.sansMedium }]}>
          {card.commodity} · {card.note}
        </Text>
        <PremiumButton label="Apply to New Quote" size="sm" variant="tonal" onPress={() => onNavigate('/book')} />
      </View>
    );
  }

  if (card.type === 'docs_checklist') {
    const warnPal = statusPalette.customsPending;
    return (
      <View style={[styles.richCard, { backgroundColor: warnPal.bg, borderColor: warnPal.border }]}>
        {card.docs.map((d) => (
          <View key={d.id} style={styles.docCardWrap}>
            <View style={styles.docCardRow}>
              <Ionicons name="warning" size={16} color={warnPal.fg} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[M3Typography.labelMedium, { color: warnPal.fg, fontFamily: fonts.sansSemiBold }]}>
                  {d.name}
                </Text>
                <Text style={[M3Typography.labelSmall, { color: warnPal.fg, opacity: 0.85, fontFamily: fonts.monoMedium }]}>
                  {d.shipmentId} · {d.dueDate ?? 'Required'}
                </Text>
              </View>
            </View>
            <PremiumButton
              label="Upload Form D"
              size="sm"
              variant="filled"
              onPress={() => onUploadDoc(d.id, d.name)}
            />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={[styles.richCard, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
      <View style={styles.richHead}>
        <Text style={[M3Typography.monoMedium, { color: colors.onSurface, fontFamily: fonts.monoSemiBold, flex: 1 }]}>
          {card.shipmentId}
        </Text>
        <StatusPill state={card.state} />
      </View>
      <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
        {card.corridor} · {card.locationLabel} · {card.etaLabel}
      </Text>
      <View style={[styles.miniTrack, { backgroundColor: colors.surfaceContainerHighest }]}>
        <View
          style={{
            width: `${card.progressPct}%`,
            height: '100%',
            backgroundColor: LatitudeTokens.statusDot.inTransit,
            borderRadius: 99,
          }}
        />
      </View>
      <PremiumButton label="Open Live Map & Timeline" size="sm" variant="outlined" onPress={() => onNavigate('/shipments')} />
    </View>
  );
}

export default function AyuAssistantScreen() {
  const router = useRouter();
  const { colors, fonts } = useM3Theme();
  const { showToast } = useToast();
  const {
    chatMessages,
    missingDocs,
    pendingAyuPrompt,
    setPendingAyuPrompt,
    sendAyuMessage,
    uploadDocument,
  } = useExporterStore();

  const [draft, setDraft] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  useEffect(() => {
    if (pendingAyuPrompt) {
      sendAyuMessage(pendingAyuPrompt);
      setPendingAyuPrompt(null);
    }
  }, [pendingAyuPrompt, sendAyuMessage, setPendingAyuPrompt]);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [chatMessages.length]);

  const promptChips = [
    ...(missingDocs.length > 0 ? ['Which documents are missing?'] : []),
    'Quote 1.2 CBM Batam to Pasir Gudang',
    'HS code for batik',
    'Track SLC-2026-0412',
  ];

  const handleSend = (text?: string) => {
    const msg = (text ?? draft).trim();
    if (!msg) return;
    sendAyuMessage(msg);
    setDraft('');
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="EXPORTER"
        title="AYU Assistant"
        subtitle="Online · Export Co-Pilot"
        showBrandMark={false}
        leftSlot={<AyuAvatar size={36} mood="active" />}
      />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={16}
      >
        {/* Scrollable Message History */}
        <ScrollView
          ref={scrollRef}
          style={styles.flex1}
          contentContainerStyle={styles.messagesContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.innerWidth}>
            {chatMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <View
                  key={msg.id}
                  style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAyu]}
                >
                  {!isUser ? <AyuAvatar size={28} /> : null}
                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.bubbleUserRadius : styles.bubbleAyuRadius,
                      {
                        backgroundColor: isUser ? colors.primary : colors.surfaceContainerLowest,
                        borderColor: isUser ? colors.primary : colors.outlineVariant,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        M3Typography.bodyMedium,
                        {
                          color: isUser ? colors.onPrimary : colors.onSurface,
                          fontFamily: fonts.sansRegular,
                        },
                      ]}
                    >
                      {msg.text}
                    </Text>
                    {!isUser && msg.card ? (
                      <EmbeddedAyuCard
                        card={msg.card}
                        onNavigate={(r) => router.push(r)}
                        onUploadDoc={(id, name) => {
                          uploadDocument(id);
                          showToast({
                            tone: 'success',
                            title: 'Document Verified',
                            description: `${name} uploaded and attached.`,
                          });
                        }}
                      />
                    ) : !isUser && msg.actionRoute && msg.actionLabel ? (
                      <PremiumButton
                        label={msg.actionLabel}
                        size="sm"
                        variant="tonal"
                        iconRight="arrow-forward"
                        onPress={() => router.push(msg.actionRoute!)}
                      />
                    ) : null}
                    {msg.timestamp ? (
                      <Text
                        style={[
                          {
                            fontSize: 10,
                            color: isUser ? 'rgba(255,255,255,0.68)' : colors.onSurfaceVariant,
                            alignSelf: 'flex-end',
                            fontFamily: fonts.monoMedium,
                          },
                        ]}
                      >
                        {msg.timestamp}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Pinned Bottom Dock: Prompt Chips + Pill Composer */}
        <View
          style={[
            styles.dock,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderTopColor: colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.innerWidth}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {promptChips.map((chip) => (
                <Pressable
                  key={chip}
                  onPress={() => handleSend(chip)}
                  style={[
                    styles.chip,
                    webStyle({ cursor: 'pointer' }),
                    {
                      backgroundColor: colors.secondaryContainer,
                      borderColor: colors.outlineVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      M3Typography.labelSmall,
                      { color: colors.onSecondaryContainer, fontFamily: fonts.sansSemiBold },
                    ]}
                  >
                    {chip}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.composerRow}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={() => handleSend()}
                placeholder="Ask about quotes, HS codes, or Form D…"
                placeholderTextColor={colors.onSurfaceVariant}
                returnKeyType="send"
                style={[
                  styles.input,
                  {
                    color: colors.onSurface,
                    backgroundColor: colors.surfaceContainerLow,
                    borderColor: colors.outlineVariant,
                    fontFamily: fonts.sansRegular,
                  },
                ]}
              />
              <Pressable
                onPress={() => handleSend()}
                disabled={!draft.trim()}
                accessibilityRole="button"
                accessibilityLabel="Send message"
                style={[
                  styles.sendBtn,
                  webStyle({ cursor: draft.trim() ? 'pointer' : 'not-allowed' }),
                  {
                    backgroundColor: draft.trim() ? colors.primary : colors.surfaceContainerHighest,
                  },
                ]}
              >
                <Ionicons
                  name="arrow-up"
                  size={20}
                  color={draft.trim() ? colors.onPrimary : colors.onSurfaceVariant}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex1: { flex: 1 },
  messagesContainer: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    alignItems: 'center',
  },
  innerWidth: {
    width: '100%',
    maxWidth: 560,
    gap: 10,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowAyu: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '84%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
  },
  bubbleUserRadius: {
    borderRadius: 18,
    borderBottomRightRadius: 4,
  },
  bubbleAyuRadius: {
    borderRadius: 18,
    borderBottomLeftRadius: 4,
  },
  richCard: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  richHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  richMetricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  tariffBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  docCardWrap: {
    gap: 8,
  },
  docCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniTrack: {
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
  },
  dock: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 88, // clear floating tab bar
    alignItems: 'center',
  },
  chipsRow: {
    gap: 6,
    paddingBottom: 2,
  },
  chip: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
