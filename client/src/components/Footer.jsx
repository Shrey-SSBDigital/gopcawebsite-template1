import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useSiteConfig } from '../context/SiteConfigContext';
import { Reveal } from './common/Reveal';
import { ShieldCheck, MapPin, Phone, Mail, Clock, ExternalLink, Leaf } from 'lucide-react';

export const Footer = () => {
  const { siteConfig } = useSiteConfig();
  const navigate = useNavigate();
  const branding = siteConfig?.branding || {};
  const footerCfg = siteConfig?.footer || {};
  const handleNav = (to) => {
    navigate({ to });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#142B1D] text-[#ECE7DF] border-t border-[#22442D] pt-16 pb-12 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#244530]">
          {/* Col 1 & 2: Agency Identity */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={branding.footerLogoUrl || branding.logoUrl || '/images/gopca_logo.png'}
                alt={`${branding.shortName || 'GOPCA'} Logo`}
                className="w-11 h-11 object-contain rounded-full bg-white p-0.5 border border-[#3C694C] shrink-0 shadow-sm"
              />
              <div>
                <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wide text-white block">
                  {branding.shortName || 'GOPCA'}
                </span>
                <span className="text-[11px] text-[#A6BAAD] block">
                  {branding.fullName || 'Gujarat Organic Products Certification Agency'}
                </span>
              </div>
            </div>

            <p className="text-[#A4B5A8] text-xs leading-relaxed max-w-sm">
              {footerCfg.description}
            </p>

            <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-mono">
              {(footerCfg.badges || ['NPOP / NAB / 0028', 'APEDA TraceNet Certified', 'Govt. of Gujarat']).map((badge, idx) => (
                <span
                  key={idx}
                  className={`px-2.5 py-1 bg-[#1A3825] rounded border border-[#2D563B] ${
                    idx === 0 ? 'text-[#D4A373]' : 'text-[#C0D3C5]'
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Col 3: Certification & Procedures */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-widest text-[#D4A373] font-semibold">
              {footerCfg.col1Title || 'Certification'}
            </h4>
            <ul className="space-y-2 text-[#C0D3C5]">
              <li>
                <button onClick={() => handleNav('/certification')} className="hover:text-white transition-colors">
                  Certification Procedure
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/documents')} className="hover:text-white transition-colors">
                  Download Application Forms
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/registers/operators')} className="hover:text-white transition-colors">
                  Active Operators Registry
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/registers/approved-inputs')} className="hover:text-white transition-colors">
                  GOPCA Approved Inputs
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/registers/inspection-plan')} className="hover:text-white transition-colors">
                  Inspection Plan 2026
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/resources/ics-circular')} className="hover:text-white transition-colors">
                  ICS Circular (NPOP 2024)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Statutory & Standards */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-widest text-[#D4A373] font-semibold">
              {footerCfg.col2Title || 'Standards & Legal'}
            </h4>
            <ul className="space-y-2 text-[#C0D3C5]">
              <li>
                <button onClick={() => handleNav('/standards/internal')} className="hover:text-white transition-colors">
                  GOPCA Internal Standards
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/standards/npop')} className="hover:text-white transition-colors">
                  NPOP 8th Edition Directives
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/about/policy')} className="hover:text-white transition-colors">
                  Quality & Impartiality Policy
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/about/governing-board')} className="hover:text-white transition-colors">
                  Governing Board of Gujarat
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/resources/rti')} className="hover:text-white transition-colors">
                  Right to Information (RTI)
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('/resources/payment-qr')} className="hover:text-white transition-colors">
                  Fee Payment Bank & QR Code
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Head Office Contact */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-widest text-[#D4A373] font-semibold">
              {footerCfg.col3Title || 'Headquarters'}
            </h4>
            <div className="space-y-2.5 text-[#C0D3C5] leading-relaxed">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D4A373] shrink-0 mt-0.5" />
                <span>{footerCfg.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D4A373] shrink-0" />
                <a href={`tel:${(footerCfg.phone || '07926740031').replace(/[^0-9+]/g, '')}`} className="hover:text-white">
                  {footerCfg.phone || '079-26740031'}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D4A373] shrink-0" />
                <a href={`mailto:${footerCfg.email || 'dirgopca@gmail.com'}`} className="hover:text-white">
                  {footerCfg.email || 'dirgopca@gmail.com'}
                </a>
              </div>
              <div className="flex items-start gap-2 text-[11px] text-[#9CB3A3] pt-1">
                <Clock className="w-3.5 h-3.5 text-[#D4A373] shrink-0 mt-0.5" />
                <span>{footerCfg.officeHours}</span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#8C9E92]">
          <div>
            {footerCfg.copyrightText || `© ${new Date().getFullYear()} Gujarat Organic Products Certification Agency (GOPCA). All Statutory Rights Reserved.`}
          </div>
          <div className="flex items-center gap-4 text-[#98AAA0]">
            <button onClick={() => handleNav('/about/policy')} className="hover:text-white">Impartiality Charter</button>
            <span>·</span>
            <button onClick={() => handleNav('/resources/rti')} className="hover:text-white">RTI Disclosures</button>
            <span>·</span>
            <button onClick={() => handleNav('/resources/faq')} className="hover:text-white">Citizen Help</button>
            <span>·</span>
            <button onClick={() => handleNav('/contact')} className="hover:text-white">Contact Directorate</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
