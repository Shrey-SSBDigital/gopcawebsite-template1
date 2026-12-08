import React from 'react';
import { OperatorsIcsTab } from './OperatorsIcsTab';

export const IcsTab = ({ refreshKey = 0, onOpenAddModal, onSwitchTab }) => (
  <OperatorsIcsTab
    mode="ics"
    refreshKey={refreshKey}
    onOpenAddModal={onOpenAddModal}
    onSwitchTab={onSwitchTab}
  />
);
