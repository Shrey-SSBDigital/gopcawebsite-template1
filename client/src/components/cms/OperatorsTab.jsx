import React from 'react';
import { OperatorsIcsTab } from './OperatorsIcsTab';

export const OperatorsTab = ({ refreshKey = 0, onOpenAddModal, onSwitchTab }) => (
  <OperatorsIcsTab
    mode="operators"
    refreshKey={refreshKey}
    onOpenAddModal={onOpenAddModal}
    onSwitchTab={onSwitchTab}
  />
);
