import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { mergeSiteConfig, resetSiteSection } from '../data/defaultSiteConfig';
import { applySiteTheme } from '../utils/applySiteTheme';

const SiteConfigContext = createContext(null);
const SITE_CONFIG_STORAGE_KEY = 'gopca_site_config_v1';

/**
 * MAIN FILE FOR WEBSITE CUSTOMIZATION (Logos, Fonts, Colors, Header, Footer, Sections, Pages)
 *
 * - Loads saved config from backend (/api/site-config) with localStorage fallback
 * - Applies fonts, colors, title, favicon, and custom CSS to the browser
 * - Provides saveSiteConfig() and resetSection() for SiteCustomizerTab.jsx
 */
export const SiteConfigProvider = ({ children }) => {
  const [siteConfig, setSiteConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(SITE_CONFIG_STORAGE_KEY);
      if (saved) return mergeSiteConfig(JSON.parse(saved));
    } catch (e) {}
    return mergeSiteConfig({});
  });
  const [loading, setLoading] = useState(true);

  // 1. Load latest site customization from backend on first page load
  useEffect(() => {
    setLoading(true);
    api
      .getSiteConfig()
      .then((res) => {
        if (res?.config) {
          const merged = mergeSiteConfig(res.config);
          setSiteConfig(merged);
          localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(merged));
        }
      })
      .catch(() => {
        // Backend offline: keep localStorage / default config
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // 2. Apply fonts, theme colors, title, favicon, and custom CSS whenever siteConfig changes
  useEffect(() => {
    applySiteTheme(siteConfig);
  }, [siteConfig]);

  // 3. Save full siteConfig to state, localStorage, and backend database
  const saveSiteConfig = async (nextConfig) => {
    const merged = mergeSiteConfig(nextConfig);
    setSiteConfig(merged);
    localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(merged));
    const res = await api.updateSiteConfig(merged);
    toast.success('Website customization saved & published.');
    return res;
  };

  // 4. Reset ONLY one section to default and save immediately
  const resetSection = async (currentConfig, sectionName, selectedSection, selectedPage) => {
    const nextConfig = resetSiteSection(currentConfig, sectionName, selectedSection, selectedPage);
    await saveSiteConfig(nextConfig);
    return nextConfig;
  };

  return (
    <SiteConfigContext.Provider value={{ siteConfig, loading, saveSiteConfig, resetSection }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => {
  const context = useContext(SiteConfigContext);
  if (!context) {
    throw new Error('useSiteConfig must be used within a SiteConfigProvider');
  }
  return context;
};
