import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ShipmentState } from '../domain/types';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';

const STATE_CONFIG: Record<
  ShipmentState,
  { label: string; tokenKey: keyof typeof LatitudeTokens.status }
> = {
  DRAFT_QUOTE: { label: 'Draft Quote', tokenKey: 'booked' },
  BOOKED_PAID: { label: 'Booked & Paid', tokenKey: 'booked' },
  INCOMING_CFS: { label: 'At Batam CFS', tokenKey: 'atCfs' },
  SIZE_MISMATCH_ALERT: { label: 'Size Mismatch', tokenKey: 'mismatchAlert' },
  LOADED_SEALED: { label: 'Sealed & Loaded', tokenKey: 'sealedLoaded' },
  CUSTOMS_REVIEW: { label: 'Customs Review', tokenKey: 'customsPending' },
  HS_FLAGGED: { label: 'HS Flagged', tokenKey: 'hsFlagged' },
  CUSTOMS_CLEARED: { label: 'Cleared', tokenKey: 'cleared' },
  IN_TRANSIT: { label: 'In Transit', tokenKey: 'inTransit' },
  DUTY_PENDING: { label: 'Duty Pending', tokenKey: 'dutyDue' },
  DELIVERED_PAID_OUT: { label: 'Delivered', tokenKey: 'delivered' },
};

export function StatusBadge({ state }: { state: ShipmentState }) {
  const cfg = STATE_CONFIG[state];
  const palette = LatitudeTokens.status[cfg.tokenKey];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: palette.fg }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  label: {
    ...M3Typography.labelSmall,
  },
});
