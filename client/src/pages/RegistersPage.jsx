import React from 'react';
import { RegistryViews } from '../components/RegistryViews';

export const RegistersPage = ({ registerType, onNavigate, onSelectOperator }) => {
  return (
    <RegistryViews
      registerType={registerType}
      onNavigate={onNavigate}
      onSelectOperator={onSelectOperator}
    />
  );
};
