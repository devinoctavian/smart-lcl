import React from 'react';
import { UserRole } from '../domain/types';
import { WorkspaceTrigger } from './WorkspaceSwitcherSheet';

export function RoleSwitcherButton({ currentRole }: { currentRole: UserRole }) {
  return <WorkspaceTrigger currentRole={currentRole} />;
}
