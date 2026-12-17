import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { M3Button } from '../../src/components/M3Button';
import { M3Card } from '../../src/components/M3Card';
import { ScreenShell } from '../../src/components/ScreenShell';
import { calculateQuoteMYR, round2 } from '../../src/domain/calculations';
import { ContainerMatch, ExporterShipmentView } from '../../src/domain/types';
import { useExporterStore } from '../../src/state/ExporterStore';
import { useM3Theme } from '../../src/theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../../src/theme/tokens';

export default function BookShipmentScreen() {
  const router = useRouter();
  const { colors } = useM3Theme();
  const { containers, bookShipment } = useExporterStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [commodity, setCommodity] = useState('Batik Cotton Apparel');
  const [cbm, setCbm] = useState(1.2);
  const [weightKg, setWeightKg] = useState(340);
  const [selectedContainer, setSelectedContainer] = useState<ContainerMatch>(containers[0]);
  const [formDUploaded, setFormDUploaded] = useState(false);
  const [confirmedShipment, setConfirmedShipment] = useState<ExporterShipmentView | null>(null);

  const estimatedTotal = calculateQuoteMYR(cbm, selectedContainer.ratePerCbmMYR);

  const handleConfirmBook = () => {
    const created = bookShipment({
      commodity,
      cbm,
      weightKg,
      container: selectedContainer,
      formDUploaded,
    });
    setConfirmedShipment(created);
  };

  const resetWizard = () => {
    setConfirmedShipment(null);
    setStep(1);
    setFormDUploaded(false);
  };

  if (confirmedShipment) {
    return (
      <ScreenShell>
        <M3Card>
          <View style={styles.successHeader}>
            <View
              style={[
                styles.successCircle,
                { backgroundColor: LatitudeTokens.status.delivered.bg },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={48}
                color={LatitudeTokens.status.delivered.fg}
              />
            </View>
            <Text style={[M3Typography.headlineSmall, { color: colors.onSurface }]}>
              Booking Confirmed!
            </Text>
            <Text
              style={[
                M3Typography.titleMedium,
                M3Typography.tabularNums,
                { color: colors.secondary },
              ]}
            >
              {confirmedShipment.id}
            </Text>
            <Text
              style={[
                M3Typography.bodyMedium,
                { color: colors.onSurfaceVariant, textAlign: 'center' },
              ]}
            >
              {confirmedShipment.commodity} ({confirmedShipment.declaredCbm.toFixed(2)} CBM) matched to {confirmedShipment.corridor}. Total paid MYR {confirmedShipment.quoteTotalMYR.toFixed(2)}.
            </Text>
          </View>
          <M3Button label="Track Shipment" onPress={() => router.push('/shipments')} />
          <M3Button label="Book Another Shipment" variant="outlined" onPress={resetWizard} />
        </M3Card>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      {/* Stepper Indicator */}
      <M3Card variant="tonal">
        <View style={styles.stepRow}>
          {[
            [1, '1. Cargo'],
            [2, '2. Match'],
            [3, '3. Docs + Pay'],
          ].map(([num, label]) => {
            const active = step === num;
            const done = step > (num as number);
            return (
              <View
                key={label}
                style={[
                  styles.stepPill,
                  {
                    backgroundColor: active
                      ? colors.primary
                      : done
                      ? LatitudeTokens.status.cleared.bg
                      : colors.surfaceContainerLowest,
                  },
                ]}
              >
                <Text
                  style={[
                    M3Typography.labelMedium,
                    {
                      color: active
                        ? colors.onPrimary
                        : done
                        ? LatitudeTokens.status.cleared.fg
                        : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>
      </M3Card>

      {/* Step 1: Cargo Size & Commodity */}
      {step === 1 && (
        <M3Card>
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            Tell AYU your cargo size
          </Text>
          <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
            Commodity Description
          </Text>
          <TextInput
            value={commodity}
            onChangeText={setCommodity}
            style={[
              styles.input,
              {
                color: colors.onSurface,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.surfaceContainerLow,
              },
            ]}
            placeholder="e.g. Batik Cotton Textiles"
            placeholderTextColor={colors.onSurfaceVariant}
          />

          <View style={styles.stepperRow}>
            <View style={styles.stepperBlock}>
              <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
                Volume (CBM)
              </Text>
              <View style={styles.stepperControls}>
                <Pressable
                  onPress={() => setCbm((v) => Math.max(0.2, round2(v - 0.2)))}
                  accessibilityRole="button"
                  style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                >
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>-</Text>
                </Pressable>
                <Text
                  style={[
                    M3Typography.titleMedium,
                    M3Typography.tabularNums,
                    { color: colors.onSurface },
                  ]}
                >
                  {cbm.toFixed(2)}
                </Text>
                <Pressable
                  onPress={() => setCbm((v) => round2(v + 0.2))}
                  accessibilityRole="button"
                  style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                >
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.stepperBlock}>
              <Text style={[M3Typography.labelMedium, { color: colors.onSurfaceVariant }]}>
                Weight (kg)
              </Text>
              <View style={styles.stepperControls}>
                <Pressable
                  onPress={() => setWeightKg((w) => Math.max(20, w - 20))}
                  accessibilityRole="button"
                  style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                >
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>-</Text>
                </Pressable>
                <Text
                  style={[
                    M3Typography.titleMedium,
                    M3Typography.tabularNums,
                    { color: colors.onSurface },
                  ]}
                >
                  {weightKg}
                </Text>
                <Pressable
                  onPress={() => setWeightKg((w) => w + 20)}
                  accessibilityRole="button"
                  style={[styles.stepBtn, { borderColor: colors.outlineVariant }]}
                >
                  <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <M3Button label="Find Matched Containers" onPress={() => setStep(2)} />
        </M3Card>
      )}

      {/* Step 2: Matched Shared Containers */}
      {step === 2 && (
        <>
          {containers.map((c) => {
            const isSel = selectedContainer.id === c.id;
            const fillColor =
              c.fillPct >= 91
                ? LatitudeTokens.containerFill.nearFull
                : c.fillPct >= 60
                ? LatitudeTokens.containerFill.optimal
                : LatitudeTokens.containerFill.low;

            return (
              <Pressable
                key={c.id}
                onPress={() => setSelectedContainer(c)}
                accessibilityRole="button"
              >
                <M3Card
                  style={
                    isSel ? { borderColor: colors.secondary, borderWidth: 2 } : undefined
                  }
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.flex1}>
                      <Text style={[M3Typography.titleSmall, { color: colors.onSurface }]}>
                        {c.corridor}
                      </Text>
                      <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
                        {c.code} · Cut-off {c.cutOffDate}
                      </Text>
                    </View>
                    <Text
                      style={[
                        M3Typography.titleMedium,
                        M3Typography.tabularNums,
                        { color: colors.primary },
                      ]}
                    >
                      MYR {c.ratePerCbmMYR.toFixed(2)}/CBM
                    </Text>
                  </View>

                  <View style={[styles.fillTrack, { backgroundColor: colors.outlineVariant }]}>
                    <View
                      style={[
                        styles.fillBar,
                        { width: `${c.fillPct}%`, backgroundColor: fillColor },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      M3Typography.labelSmall,
                      M3Typography.tabularNums,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {c.fillPct}% full — fits your {cbm.toFixed(2)} CBM · {c.transitDays}
                  </Text>
                </M3Card>
              </Pressable>
            );
          })}

          <View style={styles.navActions}>
            <M3Button
              label="Back"
              variant="outlined"
              onPress={() => setStep(1)}
              style={styles.flex1}
            />
            <M3Button
              label="Continue to Docs"
              onPress={() => setStep(3)}
              style={styles.flex1}
            />
          </View>
        </>
      )}

      {/* Step 3: Auto-Filled Export Documents + Book & Pay */}
      {step === 3 && (
        <M3Card>
          <Text style={[M3Typography.titleMedium, { color: colors.onSurface }]}>
            AYU Auto-Filled Export Documents
          </Text>

          {['Commercial Invoice (Auto-filled)', 'Packing List (Auto-filled)'].map((doc) => (
            <View
              key={doc}
              style={[
                styles.docRow,
                {
                  backgroundColor: LatitudeTokens.status.cleared.bg,
                  borderColor: LatitudeTokens.status.cleared.border,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={LatitudeTokens.status.cleared.fg}
              />
              <Text
                style={[
                  M3Typography.bodyMedium,
                  { color: LatitudeTokens.status.cleared.fg, flex: 1 },
                ]}
              >
                {doc}
              </Text>
            </View>
          ))}

          <View
            style={[
              styles.docRow,
              {
                backgroundColor: formDUploaded
                  ? LatitudeTokens.status.cleared.bg
                  : LatitudeTokens.status.customsPending.bg,
                borderColor: formDUploaded
                  ? LatitudeTokens.status.cleared.border
                  : LatitudeTokens.status.customsPending.border,
              },
            ]}
          >
            <Ionicons
              name={formDUploaded ? 'checkmark-circle' : 'warning'}
              size={20}
              color={
                formDUploaded
                  ? LatitudeTokens.status.cleared.fg
                  : LatitudeTokens.status.customsPending.fg
              }
            />
            <Text
              style={[
                M3Typography.bodyMedium,
                {
                  color: formDUploaded
                    ? LatitudeTokens.status.cleared.fg
                    : LatitudeTokens.status.customsPending.fg,
                  flex: 1,
                },
              ]}
            >
              {formDUploaded
                ? 'Certificate of Origin (Form D) — Uploaded'
                : 'Certificate of Origin (Form D) — Required'}
            </Text>
            {!formDUploaded && (
              <M3Button
                label="Upload"
                variant="tonal"
                onPress={() => setFormDUploaded(true)}
              />
            )}
          </View>

          <View style={[styles.summaryBox, { borderColor: colors.outlineVariant }]}>
            <Text style={[M3Typography.bodySmall, { color: colors.onSurfaceVariant }]}>
              Matched Corridor: {selectedContainer.corridor}
            </Text>
            <Text
              style={[
                M3Typography.titleLarge,
                M3Typography.tabularNums,
                { color: colors.primary },
              ]}
            >
              Total: MYR {estimatedTotal.toFixed(2)}
            </Text>
          </View>

          <View style={styles.navActions}>
            <M3Button
              label="Back"
              variant="outlined"
              onPress={() => setStep(2)}
              style={styles.flex1}
            />
            <M3Button
              label="Book + Pay"
              onPress={handleConfirmBook}
              style={styles.flex1}
            />
          </View>
        </M3Card>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  stepRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepPill: {
    flex: 1,
    minHeight: 40,
    borderRadius: M3Shape.cornerMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderWidth: 1,
    borderRadius: M3Shape.cornerMedium,
    paddingHorizontal: 12,
    ...M3Typography.bodyMedium,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: 12,
  },
  stepperBlock: {
    flex: 1,
    gap: 6,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepBtn: {
    width: LatitudeTokens.density.minTouchTarget,
    height: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
  fillTrack: {
    height: 8,
    borderRadius: M3Shape.cornerFull,
    overflow: 'hidden',
  },
  fillBar: {
    height: '100%',
    borderRadius: M3Shape.cornerFull,
  },
  navActions: {
    flexDirection: 'row',
    gap: 10,
  },
  docRow: {
    minHeight: LatitudeTokens.density.spaciousRowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1,
  },
  summaryBox: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 4,
  },
  successHeader: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
