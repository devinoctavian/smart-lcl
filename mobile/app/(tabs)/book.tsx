import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Polygon, Text as SvgText } from 'react-native-svg';
import { AppTopBar } from '../../src/components/AppTopBar';
import { AyuAvatar } from '../../src/components/AyuAvatar';
import { HorizontalBarRow } from '../../src/components/charts';
import { GradientHero } from '../../src/components/GradientHero';
import { PremiumButton } from '../../src/components/PremiumButton';
import { ScreenShell } from '../../src/components/ScreenShell';
import { StepperHeader } from '../../src/components/StepperHeader';
import { SurfaceCard } from '../../src/components/SurfaceCard';
import { useToast } from '../../src/components/ToastProvider';
import { calculateQuoteMYR, calculateVolumeCBM, round2 } from '../../src/domain/calculations';
import { ContainerMatch, ExporterShipmentView } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { webStyle } from '../../src/theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

const STEPS = ['Route', 'Cargo', 'Quote', 'Confirm'];

const HS_PRESETS = [
  { code: '6208.21', label: 'Cotton Batik Apparel', atiga: '0% ATIGA w/ Form D' },
  { code: '6214.90', label: 'Woven Scarves', atiga: '0% ATIGA w/ Form D' },
  { code: '5208.32', label: 'Dyed Indigo Fabric', atiga: '0% ATIGA w/ Form D' },
];

const PAYMENT_RAILS = [
  { id: 'bca-va', label: 'BCA Virtual Account', sub: 'Instant · Zero fee', icon: 'business-outline' as const },
  { id: 'qris', label: 'QRIS Business', sub: 'IDR auto-convert', icon: 'qr-code-outline' as const },
  { id: 'fpx', label: 'FPX Online Banking', sub: 'Malaysia MYR', icon: 'card-outline' as const },
];

function IsometricCargoBox({
  lengthCm,
  widthCm,
  heightCm,
  cbm,
}: {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  cbm: number;
}) {
  const { mode, colors } = useM3Theme();
  const scale = Math.max(0.65, Math.min(1.18, 0.72 + cbm * 0.14));
  const cx = 80;
  const cy = 62;
  const dx = 34 * scale * Math.min(1.25, Math.max(0.8, lengthCm / 60));
  const dy = 18 * scale * Math.min(1.25, Math.max(0.8, widthCm / 40));
  const h = 30 * scale * Math.min(1.25, Math.max(0.75, heightCm / 45));

  const top = `${cx},${cy - h} ${cx + dx},${cy - h + dy} ${cx},${cy - h + dy * 2} ${cx - dx},${cy - h + dy}`;
  const left = `${cx - dx},${cy - h + dy} ${cx},${cy - h + dy * 2} ${cx},${cy + dy * 2 - 4} ${cx - dx},${cy + dy - 4}`;
  const right = `${cx + dx},${cy - h + dy} ${cx},${cy - h + dy * 2} ${cx},${cy + dy * 2 - 4} ${cx + dx},${cy + dy - 4}`;

  return (
    <Svg width="100%" height={116} viewBox="0 0 160 116">
      <Polygon points={top} fill={mode === 'dark' ? '#1A5E7A' : '#B8F3FF'} stroke="#00B4DF" strokeWidth="1.5" />
      <Polygon points={left} fill={mode === 'dark' ? '#0D3B5E' : '#0D2B4E'} stroke="#00B4DF" strokeWidth="1" />
      <Polygon points={right} fill={mode === 'dark' ? '#104970' : '#1A4270'} stroke="#00B4DF" strokeWidth="1" />
      <SvgText
        x="80"
        y="108"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={colors.onSurfaceVariant}
      >
        {`${lengthCm}×${widthCm}×${heightCm} cm · ${cbm.toFixed(2)} CBM`}
      </SvgText>
    </Svg>
  );
}

export default function BookShipmentScreen() {
  const router = useRouter();
  const { colors, statusPalette, fonts } = useM3Theme();
  const { containers, bookShipment } = useExporterStore();
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [selectedContainer, setSelectedContainer] = useState<ContainerMatch>(containers[0]);
  const [commodity, setCommodity] = useState('Batik Cotton Apparel');
  const [hsCode, setHsCode] = useState('6208.21');
  const [lengthCm, setLengthCm] = useState(60);
  const [widthCm, setWidthCm] = useState(40);
  const [heightCm, setHeightCm] = useState(50);
  const [cartons, setCartons] = useState(10);
  const [weightKg, setWeightKg] = useState(340);
  const [formDUploaded, setFormDUploaded] = useState(false);
  const [paymentRail, setPaymentRail] = useState(PAYMENT_RAILS[0].id);
  const [confirmedShipment, setConfirmedShipment] = useState<ExporterShipmentView | null>(null);

  const cbm = useMemo(
    () => Math.max(0.2, calculateVolumeCBM(lengthCm, widthCm, heightCm, cartons)),
    [lengthCm, widthCm, heightCm, cartons]
  );

  const ownSharePct = Math.min(100, Math.round((cbm / 28) * 1000) / 10);
  const estimatedFreight = calculateQuoteMYR(cbm, selectedContainer.ratePerCbmMYR);
  const estimatedSst = round2(estimatedFreight * 0.1);
  const estimatedDuty = formDUploaded ? 0 : round2(estimatedFreight * 0.15);
  const estimatedFclSavings = round2(Math.max(420, 1180 - estimatedFreight));

  const handleConfirmBook = () => {
    const created = bookShipment({
      commodity,
      cbm,
      weightKg,
      container: selectedContainer,
      formDUploaded,
    });
    setConfirmedShipment(created);
    showToast({
      tone: 'success',
      title: `Booking Confirmed · ${created.id}`,
      description: `Matched to ${created.corridor} (${cbm.toFixed(2)} CBM).`,
    });
  };

  const resetWizard = () => {
    setConfirmedShipment(null);
    setStep(0);
    setFormDUploaded(false);
  };

  if (confirmedShipment) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
        <AppTopBar currentRole="EXPORTER" title="Booking Confirmed" subtitle={confirmedShipment.id} />
        <ScreenShell>
          <GradientHero variant="maritime" padding={22} gap={14}>
            <View style={{ alignItems: 'center', gap: 10 }}>
              <AyuAvatar size={64} mood="active" />
              <Text style={[M3Typography.headlineSmall, { color: '#FFFFFF', fontFamily: fonts.displayExtraBold }]}>
                You’re Booked, Rina!
              </Text>
              <View style={styles.ticketBadge}>
                <Text
                  style={[
                    M3Typography.monoLarge,
                    M3Typography.tabularNums,
                    { color: '#0D2B4E', fontFamily: fonts.monoSemiBold },
                  ]}
                >
                  {confirmedShipment.id}
                </Text>
              </View>
              <Text
                style={[
                  M3Typography.bodyMedium,
                  { color: 'rgba(255,255,255,0.85)', textAlign: 'center', fontFamily: fonts.sansRegular },
                ]}
              >
                {confirmedShipment.commodity} ({confirmedShipment.declaredCbm.toFixed(2)} CBM) locked on {confirmedShipment.corridor}. Total paid MYR {confirmedShipment.quoteTotalMYR.toFixed(2)}.
              </Text>
            </View>
          </GradientHero>

          <SurfaceCard variant="elevated" padding={16} gap={10}>
            <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.6 }]}>
              DOCUMENTS GENERATED AUTOMATICALLY
            </Text>
            {confirmedShipment.documents.map((doc) => {
              const pal =
                doc.status === 'Verified'
                  ? statusPalette.delivered
                  : statusPalette.customsPending;
              return (
                <View key={doc.id} style={[styles.docLine, { backgroundColor: pal.bg, borderColor: pal.border }]}>
                  <Ionicons
                    name={doc.status === 'Verified' ? 'checkmark-circle' : 'warning'}
                    size={18}
                    color={pal.fg}
                  />
                  <Text style={[M3Typography.bodyMedium, { color: pal.fg, fontFamily: fonts.sansMedium, flex: 1 }]}>
                    {doc.name}
                  </Text>
                  <Text style={[M3Typography.labelSmall, { color: pal.fg, fontFamily: fonts.sansBold }]}>
                    {doc.status}
                  </Text>
                </View>
              );
            })}
          </SurfaceCard>

          <View style={{ gap: 10 }}>
            <PremiumButton
              label="Track Shipment"
              icon="navigate-outline"
              onPress={() => router.push('/shipments')}
            />
            <PremiumButton
              label="Go to Document Vault"
              variant="tonal"
              icon="document-text-outline"
              onPress={() => router.push('/documents')}
            />
            <PremiumButton
              label="Book Another Shipment"
              variant="outlined"
              onPress={resetWizard}
            />
          </View>
        </ScreenShell>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.surfaceDim }]}>
      <AppTopBar
        currentRole="EXPORTER"
        title="Book Shared LCL"
        subtitle={`Step ${step + 1} of 4 · ${STEPS[step]}`}
      />

      <ScreenShell>
        {/* Connected Stepper Header */}
        <SurfaceCard variant="elevated" padding={14} gap={4}>
          <StepperHeader
            steps={STEPS}
            currentStep={step}
            onSelectStep={(idx) => setStep(idx)}
          />
        </SurfaceCard>

        {/* STEP 1 — ROUTE & CORRIDOR */}
        {step === 0 ? (
          <View style={{ gap: 12 }}>
            <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displaySemiBold }]}>
              Choose a shared 20GP sailing
            </Text>
            {containers.map((c, idx) => {
              const selected = selectedContainer.id === c.id;
              const fillColor =
                c.fillPct >= 91
                  ? LatitudeTokens.containerFill.nearFull
                  : c.fillPct >= 60
                  ? LatitudeTokens.containerFill.optimal
                  : LatitudeTokens.containerFill.low;

              return (
                <SurfaceCard
                  key={c.id}
                  variant="elevated"
                  padding={16}
                  gap={10}
                  onPress={() => setSelectedContainer(c)}
                  style={
                    selected
                      ? { borderColor: colors.secondary, borderWidth: 2 }
                      : undefined
                  }
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      <View style={styles.badgeRow}>
                        {idx === 0 ? (
                          <View style={[styles.bestBadge, { backgroundColor: colors.secondaryContainer }]}>
                            <Text style={[{ fontSize: 10, color: colors.onSecondaryContainer, fontFamily: fonts.sansBold }]}>
                              BEST MATCH
                            </Text>
                          </View>
                        ) : null}
                        <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium }]}>
                          {c.code.split('—')[0].trim()}
                        </Text>
                      </View>
                      <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.sansBold }]}>
                        {c.corridor}
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular }]}>
                        Cut-off {c.cutOffDate} · {c.transitDays} · {`★\u00A04.${9 - idx}`}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text
                        style={[
                          M3Typography.titleMedium,
                          M3Typography.tabularNums,
                          { color: colors.primary, fontFamily: fonts.monoSemiBold },
                        ]}
                      >
                        MYR {c.ratePerCbmMYR.toFixed(2)}
                      </Text>
                      <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                        per CBM
                      </Text>
                    </View>
                  </View>

                  <HorizontalBarRow
                    label="Shared container fill"
                    valueText={`${c.fillPct}% full`}
                    pct={c.fillPct}
                    color={fillColor}
                    targetPct={91}
                  />
                </SurfaceCard>
              );
            })}
            <PremiumButton
              label="Continue to Cargo Details"
              iconRight="arrow-forward"
              onPress={() => setStep(1)}
            />
          </View>
        ) : null}

        {/* STEP 2 — CARGO DIMENSIONS & HS HELPER */}
        {step === 1 ? (
          <View style={{ gap: 12 }}>
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displaySemiBold }]}>
                Cargo dimensions & classification
              </Text>

              <View style={{ gap: 6 }}>
                <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
                  Commodity Description
                </Text>
                <TextInput
                  value={commodity}
                  onChangeText={setCommodity}
                  placeholder="e.g. Batik Cotton Textiles"
                  placeholderTextColor={colors.onSurfaceVariant}
                  style={[
                    styles.input,
                    {
                      color: colors.onSurface,
                      borderColor: colors.outlineVariant,
                      backgroundColor: colors.surfaceContainerLow,
                      fontFamily: fonts.sansMedium,
                    },
                  ]}
                />
              </View>

              {/* Isometric SVG Cargo Box */}
              <View
                style={[
                  styles.boxPreview,
                  { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
                ]}
              >
                <IsometricCargoBox
                  lengthCm={lengthCm}
                  widthCm={widthCm}
                  heightCm={heightCm}
                  cbm={cbm}
                />
                <View style={styles.shareWrap}>
                  <HorizontalBarRow
                    label="20GP share (28 CBM)"
                    valueText={`${cbm.toFixed(2)} CBM (${ownSharePct}%)`}
                    pct={ownSharePct}
                    color={colors.secondary}
                  />
                </View>
              </View>

              {/* Direct numeric inputs */}
              <View style={styles.dimGrid}>
                {[
                  { label: 'L (cm)', value: lengthCm, set: setLengthCm, min: 10 },
                  { label: 'W (cm)', value: widthCm, set: setWidthCm, min: 10 },
                  { label: 'H (cm)', value: heightCm, set: setHeightCm, min: 10 },
                  { label: 'Cartons', value: cartons, set: setCartons, min: 1 },
                ].map((f) => (
                  <View key={f.label} style={styles.dimCell}>
                    <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
                      {f.label}
                    </Text>
                    <TextInput
                      keyboardType="numeric"
                      value={String(f.value)}
                      onChangeText={(txt) => {
                        const n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
                        f.set(Number.isFinite(n) ? Math.max(f.min, n) : f.min);
                      }}
                      style={[
                        styles.dimInput,
                        M3Typography.tabularNums,
                        {
                          color: colors.onSurface,
                          borderColor: colors.outlineVariant,
                          backgroundColor: colors.surfaceContainerLow,
                          fontFamily: fonts.monoSemiBold,
                        },
                      ]}
                    />
                  </View>
                ))}
              </View>

              {/* Weight stepper */}
              <View style={styles.rowBetween}>
                <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
                  Total Gross Weight (kg)
                </Text>
                <View style={styles.weightRow}>
                  <Pressable
                    onPress={() => setWeightKg((w) => Math.max(20, w - 20))}
                    style={[styles.miniStepBtn, { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLow }]}
                  >
                    <Ionicons name="remove" size={16} color={colors.onSurface} />
                  </Pressable>
                  <Text style={[M3Typography.titleSmall, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold, minWidth: 64, textAlign: 'center' }]}>
                    {weightKg} kg
                  </Text>
                  <Pressable
                    onPress={() => setWeightKg((w) => w + 20)}
                    style={[styles.miniStepBtn, { borderColor: colors.outlineVariant, backgroundColor: colors.surfaceContainerLow }]}
                  >
                    <Ionicons name="add" size={16} color={colors.onSurface} />
                  </Pressable>
                </View>
              </View>

              {/* HS Code Helper Chips */}
              <View style={{ gap: 6 }}>
                <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold, letterSpacing: 0.5 }]}>
                  AYU HS CODE HELPER
                </Text>
                <View style={{ gap: 6 }}>
                  {HS_PRESETS.map((p) => {
                    const active = hsCode === p.code;
                    return (
                      <Pressable
                        key={p.code}
                        onPress={() => {
                          setHsCode(p.code);
                          setCommodity(p.label);
                        }}
                        style={[
                          styles.hsChip,
                          webStyle({ cursor: 'pointer' }),
                          {
                            backgroundColor: active ? colors.secondaryContainer : colors.surfaceContainerLow,
                            borderColor: active ? colors.secondary : colors.outlineVariant,
                          },
                        ]}
                      >
                        <Text style={[M3Typography.monoSmall, { color: active ? colors.onSecondaryContainer : colors.primary, fontFamily: fonts.monoSemiBold }]}>
                          {p.code}
                        </Text>
                        <Text style={[M3Typography.labelMedium, { color: colors.onSurface, fontFamily: fonts.sansMedium, flex: 1 }]}>
                          {p.label}
                        </Text>
                        <Text style={[{ fontSize: 10, color: LatitudeTokens.statusDot.delivered, fontFamily: fonts.sansBold }]}>
                          {p.atiga}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </SurfaceCard>

            <View style={styles.navActions}>
              <PremiumButton label="Back" variant="outlined" onPress={() => setStep(0)} style={{ flex: 1 }} />
              <PremiumButton
                label={`View Quote · MYR ${estimatedFreight.toFixed(0)}`}
                iconRight="arrow-forward"
                onPress={() => setStep(2)}
                style={{ flex: 1.8 }}
              />
            </View>
          </View>
        ) : null}

        {/* STEP 3 — TRANSPARENT QUOTE BREAKDOWN */}
        {step === 2 ? (
          <View style={{ gap: 12 }}>
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <View style={styles.rowBetween}>
                <View style={{ gap: 2 }}>
                  <Text style={[M3Typography.labelSmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansSemiBold }]}>
                    TRANSPARENT LCL QUOTE
                  </Text>
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displayBold }]}>
                    {selectedContainer.corridor}
                  </Text>
                </View>
                <View style={[styles.savingsPill, { backgroundColor: statusPalette.delivered.bg, borderColor: statusPalette.delivered.border }]}>
                  <Text style={[{ fontSize: 11, color: statusPalette.delivered.fg, fontFamily: fonts.sansBold }, M3Typography.tabularNums]}>
                    Save ~MYR {Math.round(estimatedFclSavings).toLocaleString('en-US')} vs FCL
                  </Text>
                </View>
              </View>

              <View style={[styles.quoteRows, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
                <View style={styles.quoteLine}>
                  <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular, flex: 1 }]}>
                    Consolidation Freight ({cbm.toFixed(2)} × {selectedContainer.ratePerCbmMYR.toFixed(2)})
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.bodyMedium, M3Typography.tabularNums, { color: colors.onSurface, fontFamily: fonts.monoSemiBold, flexShrink: 0 }]}
                  >
                    {`MYR\u00A0${estimatedFreight.toFixed(2)}`}
                  </Text>
                </View>
                <View style={styles.quoteLine}>
                  <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular, flex: 1 }]}>
                    Est. Import Duty ({formDUploaded ? '0% ATIGA Form D' : '15% MFN'})
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.bodyMedium, M3Typography.tabularNums, { color: formDUploaded ? LatitudeTokens.statusDot.delivered : colors.error, fontFamily: fonts.monoSemiBold, flexShrink: 0 }]}
                  >
                    {`MYR\u00A0${estimatedDuty.toFixed(2)}`}
                  </Text>
                </View>
                <View style={styles.quoteLine}>
                  <Text style={[M3Typography.bodyMedium, { color: colors.onSurfaceVariant, fontFamily: fonts.sansRegular, flex: 1 }]}>
                    Est. Malaysia SST (10% · Buyer)
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.bodyMedium, M3Typography.tabularNums, { color: colors.onSurfaceVariant, fontFamily: fonts.monoMedium, flexShrink: 0 }]}
                  >
                    {`MYR\u00A0${estimatedSst.toFixed(2)}`}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />
                <View style={styles.quoteLine}>
                  <Text style={[M3Typography.titleSmall, { color: colors.onSurface, fontFamily: fonts.displayBold, flex: 1 }]}>
                    Exporter Payable Now
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[M3Typography.titleLarge, M3Typography.tabularNums, { color: colors.primary, fontFamily: fonts.monoSemiBold, flexShrink: 0 }]}
                  >
                    {`MYR\u00A0${estimatedFreight.toFixed(2)}`}
                  </Text>
                </View>
              </View>

              {/* Form D Toggle */}
              <Pressable
                onPress={() => setFormDUploaded((v) => !v)}
                style={[
                  styles.formDToggle,
                  webStyle({ cursor: 'pointer' }),
                  {
                    backgroundColor: formDUploaded
                      ? statusPalette.delivered.bg
                      : statusPalette.customsPending.bg,
                    borderColor: formDUploaded
                      ? statusPalette.delivered.border
                      : statusPalette.customsPending.border,
                  },
                ]}
              >
                <Ionicons
                  name={formDUploaded ? 'checkmark-circle' : 'document-attach-outline'}
                  size={20}
                  color={formDUploaded ? statusPalette.delivered.fg : statusPalette.customsPending.fg}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      M3Typography.labelLarge,
                      {
                        color: formDUploaded ? statusPalette.delivered.fg : statusPalette.customsPending.fg,
                        fontFamily: fonts.sansSemiBold,
                      },
                    ]}
                  >
                    {formDUploaded ? 'Form D Attached (0% Duty Locked)' : 'Attach Certificate of Origin (Form D)'}
                  </Text>
                  <Text
                    style={[
                      M3Typography.bodySmall,
                      {
                        color: formDUploaded ? statusPalette.delivered.fg : statusPalette.customsPending.fg,
                        fontFamily: fonts.sansRegular,
                        opacity: 0.9,
                      },
                    ]}
                  >
                    {formDUploaded ? 'Ready for CEISA 4.0 preferential tariff' : 'Tap to attach now or upload later before cut-off'}
                  </Text>
                </View>
              </Pressable>
            </SurfaceCard>

            <View style={styles.navActions}>
              <PremiumButton label="Back" variant="outlined" onPress={() => setStep(1)} style={{ width: 92 }} />
              <PremiumButton label="Continue to Payment" iconRight="arrow-forward" onPress={() => setStep(3)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}

        {/* STEP 4 — REVIEW & PAYMENT */}
        {step === 3 ? (
          <View style={{ gap: 12 }}>
            <SurfaceCard variant="elevated" padding={16} gap={12}>
              <Text style={[M3Typography.titleMedium, { color: colors.onSurface, fontFamily: fonts.displaySemiBold }]}>
                Select payment method
              </Text>
              {PAYMENT_RAILS.map((rail) => {
                const active = paymentRail === rail.id;
                return (
                  <Pressable
                    key={rail.id}
                    onPress={() => setPaymentRail(rail.id)}
                    style={[
                      styles.railRow,
                      webStyle({ cursor: 'pointer' }),
                      {
                        backgroundColor: active ? colors.primaryContainer : colors.surfaceContainerLow,
                        borderColor: active ? colors.primary : colors.outlineVariant,
                      },
                    ]}
                  >
                    <Ionicons
                      name={rail.icon}
                      size={20}
                      color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[M3Typography.labelLarge, { color: active ? colors.onPrimaryContainer : colors.onSurface, fontFamily: fonts.sansSemiBold }]}>
                        {rail.label}
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant, opacity: 0.8 }]}>
                        {rail.sub}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={active ? colors.onPrimaryContainer : colors.outline}
                    />
                  </Pressable>
                );
              })}

              <View style={[styles.summaryBox, { borderColor: colors.outlineVariant }]}>
                <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant, fontFamily: fonts.sansMedium }]}>
                  {commodity} · HS {hsCode} · {cbm.toFixed(2)} CBM · {weightKg} kg
                </Text>
                <Text style={[M3Typography.headlineSmall, M3Typography.tabularNums, { color: colors.primary, fontFamily: fonts.monoSemiBold }]}>
                  MYR {estimatedFreight.toFixed(2)}
                </Text>
              </View>
            </SurfaceCard>

            <View style={styles.navActions}>
              <PremiumButton label="Back" variant="outlined" onPress={() => setStep(2)} style={{ width: 92 }} />
              <PremiumButton
                label="Confirm & Pay"
                icon="lock-closed-outline"
                onPress={handleConfirmBook}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : null}
      </ScreenShell>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bestBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: M3Shape.cornerFull,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: M3Shape.cornerControl,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  boxPreview: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  shareWrap: {
    width: '100%',
  },
  dimGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dimCell: {
    flex: 1,
    gap: 4,
  },
  dimInput: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: M3Shape.cornerSmall,
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 14,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniStepBtn: {
    width: 36,
    height: 36,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hsChip: {
    minHeight: 44,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  savingsPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  quoteRows: {
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  quoteLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  divider: {
    height: 1,
  },
  formDToggle: {
    minHeight: 56,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  railRow: {
    minHeight: 56,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryBox: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 2,
  },
  ticketBadge: {
    backgroundColor: '#00D4FF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: M3Shape.cornerFull,
  },
  docLine: {
    minHeight: 44,
    borderRadius: M3Shape.cornerSmall,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
