import { DEFAULT_SITE_CONFIG, buildGoogleFontsUrl } from '../data/defaultSiteConfig';

/**
 * Applies saved siteConfig (fonts, theme colors, title, favicon, custom CSS)
 * to the browser document so changes take effect immediately across the site.
 */
export function applySiteTheme(siteConfig) {
  const { branding = {}, typography = {}, theme = {}, customCss = '' } = siteConfig || {};
  const root = document.documentElement;

  const headingFont = typography.headingFont || 'Cormorant Garamond';
  const bodyFont = typography.bodyFont || 'Plus Jakarta Sans';
  const monoFont = typography.monoFont || 'JetBrains Mono';
  const baseSize = Math.min(22, Math.max(12, Number(typography.baseFontSize) || 16));

  // 1. Set CSS font & color variables on <html>
  root.style.setProperty('--font-serif', `'${headingFont}', Georgia, serif`);
  root.style.setProperty('--font-sans', `'${bodyFont}', system-ui, -apple-system, sans-serif`);
  root.style.setProperty('--font-mono', `'${monoFont}', monospace`);
  root.style.fontSize = `${baseSize}px`;

  root.style.setProperty('--gopca-bg', theme.backgroundColor || '#FAF8F5');
  root.style.setProperty('--gopca-text', theme.textColor || '#1F2621');
  root.style.setProperty('--gopca-primary', theme.primaryColor || '#1B3826');

  // 2. Load selected Google Fonts
  setGoogleFontsLink('gopca-dynamic-fonts', buildGoogleFontsUrl([headingFont, bodyFont, monoFont]));

  // 3. Update browser tab title & favicon
  if (branding.pageTitle) document.title = branding.pageTitle;
  if (branding.logoUrl) {
    const icon = document.querySelector('link[rel="icon"]');
    const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (icon) icon.href = branding.logoUrl;
    if (appleIcon) appleIcon.href = branding.logoUrl;
  }

  // 4. Apply color overrides only when user customized away from default theme
  const defaultTheme = DEFAULT_SITE_CONFIG.theme;
  const hasCustomColors = Object.keys(defaultTheme).some((k) => theme[k] && theme[k] !== defaultTheme[k]);
  setHeadCssTag(
    'gopca-theme-overrides',
    hasCustomColors
      ? `
        .bg-\\[\\#1B3826\\] { background-color: ${theme.primaryColor} !important; }
        .text-\\[\\#1B3826\\] { color: ${theme.primaryColor} !important; }
        .border-\\[\\#1B3826\\] { border-color: ${theme.primaryColor} !important; }
        .bg-\\[\\#142B1D\\] { background-color: ${theme.primaryDarkColor} !important; }
        .text-\\[\\#8C6D37\\] { color: ${theme.accentColor} !important; }
        .border-\\[\\#8C6D37\\] { border-color: ${theme.accentColor} !important; }
        .text-\\[\\#D4A373\\] { color: ${theme.accentLightColor} !important; }
        .bg-\\[\\#D4A373\\] { background-color: ${theme.accentLightColor} !important; }
        .bg-\\[\\#FAF8F5\\] { background-color: ${theme.backgroundColor} !important; }
        .text-\\[\\#17221A\\], .text-\\[\\#18231C\\], .text-\\[\\#1F2621\\] { color: ${theme.textColor} !important; }
        .text-\\[\\#526055\\], .text-\\[\\#47544B\\], .text-\\[\\#4A574E\\] { color: ${theme.mutedTextColor} !important; }
        .border-\\[\\#D5CEBF\\], .border-\\[\\#DFD8CC\\] { border-color: ${theme.borderColor} !important; }
      `
      : ''
  );

  // 5. Apply optional custom CSS
  setHeadCssTag('gopca-custom-css', customCss?.trim() ? customCss : '');
}

function setGoogleFontsLink(id, href) {
  let linkTag = document.getElementById(id);
  if (!linkTag) {
    linkTag = document.createElement('link');
    linkTag.id = id;
    linkTag.rel = 'stylesheet';
    document.head.appendChild(linkTag);
  }
  linkTag.href = href;
}

function setHeadCssTag(id, cssText) {
  let styleTag = document.getElementById(id);
  if (cssText && !styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = id;
    document.head.appendChild(styleTag);
  }
  if (styleTag) styleTag.textContent = cssText || '';
}
