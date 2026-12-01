import React from 'react';
import { ProcedureView } from '../components/ProcedureView';

export const CertificationPage = ({ onOpenApply, onNavigate }) => {
  return (
    <ProcedureView
      onOpenApply={() => onOpenApply()}
      onNavigate={onNavigate}
    />
  );
};
