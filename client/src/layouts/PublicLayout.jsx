import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const PublicLayout = ({ currentPage, onNavigate, onOpenApply, onOpenAdminCMS }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1F2621]">
      <Navbar
        currentPage={currentPage}
        onNavigate={onNavigate}
        onOpenApply={onOpenApply}
        onOpenAdminCMS={onOpenAdminCMS}
      />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer onNavigate={onNavigate} onOpenApply={onOpenApply} />
    </div>
  );
};
