import React from 'react';
import { Outlet } from '@tanstack/react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const PublicLayout = ({ onOpenAdminCMS }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1F2621]">
      <Navbar onOpenAdminCMS={onOpenAdminCMS} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
