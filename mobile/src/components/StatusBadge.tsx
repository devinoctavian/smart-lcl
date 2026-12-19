import React from 'react';
import { ShipmentState } from '../domain/types';
import { StatusPill } from './StatusPill';

export function StatusBadge({ state }: { state: ShipmentState }) {
  return <StatusPill state={state} />;
}
