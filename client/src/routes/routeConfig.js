export const PAGE_PATHS = {
  home: '/',
  about: '/about',
  'governing-board': '/about/governing-board',
  staff: '/about/staff',
  services: '/about/services',
  policy: '/about/policy',
  accreditation: '/about/accreditation',
  certification: '/certification',
  'internal-standard': '/standards/internal',
  'npop-standard': '/standards/npop',
  'other-standards': '/standards/others',
  'active-individual': '/registers/operators',
  'active-ics': '/registers/ics',
  'approved-inputs': '/registers/approved-inputs',
  'inspection-plan': '/registers/inspection-plan',
  discontinued: '/registers/discontinued',
  terminated: '/registers/terminated',
  suspended: '/registers/suspended',
  downloads: '/documents',
  photos: '/media/photos',
  videos: '/media/videos',
  'payment-qr': '/resources/payment-qr',
  'ics-circular': '/resources/ics-circular',
  'organic-farming': '/resources/organic-farming',
  rti: '/resources/rti',
  faq: '/resources/faq',
  inquiry: '/inquiry',
  contact: '/contact',
  cms: '/cms'
};

const PATH_TO_PAGE = Object.entries(PAGE_PATHS).reduce((acc, [pageId, path]) => {
  acc[path] = pageId;
  return acc;
}, {});

export const getPathForPage = (pageId) => {
  if (!pageId) return '/';
  if (pageId.startsWith('/')) return pageId;
  return PAGE_PATHS[pageId] || '/';
};

export const getPageForPath = (pathname) => {
  if (!pathname || pathname === '/') return 'home';
  const normalized = pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  return PATH_TO_PAGE[normalized] || 'home';
};
