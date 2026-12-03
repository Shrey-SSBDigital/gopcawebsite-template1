import { navMenuConfig, procedurePhases } from './staticData';
import {
  DEFAULT_CERT_INDIVIDUAL_SECTIONS,
  DEFAULT_CERT_GROUP_SECTIONS,
  DEFAULT_INTERNAL_STANDARD_SECTIONS,
  DEFAULT_NPOP_CONTENT,
  DEFAULT_OTHER_STANDARDS_CONTENT,
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_SERVICES_CONTENT,
  DEFAULT_POLICY_CONTENT,
  DEFAULT_ACCREDITATION_CONTENT,
  DEFAULT_PAYMENT_QR_CONTENT,
  DEFAULT_RTI_CONTENT
} from './innerPageDefaults';

export const FONT_OPTIONS = {
  heading: [
    'Cormorant Garamond',
    'Playfair Display',
    'Merriweather',
    'Lora',
    'DM Serif Display',
    'Libre Baskerville',
    'Crimson Pro',
    'Poppins',
    'Plus Jakarta Sans',
    'Inter',
    'Montserrat'
  ],
  body: [
    'Plus Jakarta Sans',
    'Inter',
    'DM Sans',
    'Roboto',
    'Open Sans',
    'Lato',
    'Nunito',
    'Work Sans',
    'Poppins',
    'Source Sans 3'
  ],
  mono: [
    'JetBrains Mono',
    'Fira Code',
    'IBM Plex Mono',
    'Roboto Mono',
    'Space Mono'
  ]
};

const GOOGLE_FONT_SPECS = {
  'Cormorant Garamond': 'ital,wght@0,400;0,500;0,600;0,700;1,400;1,600',
  'Playfair Display': 'ital,wght@0,400;0,600;0,700;1,400',
  'Merriweather': 'ital,wght@0,400;0,700;1,400',
  'Lora': 'ital,wght@0,400;0,600;0,700;1,400',
  'DM Serif Display': 'ital@0;1',
  'Libre Baskerville': 'ital,wght@0,400;0,700;1,400',
  'Crimson Pro': 'ital,wght@0,400;0,600;0,700;1,400',
  'Poppins': 'wght@300;400;500;600;700',
  'Plus Jakarta Sans': 'wght@300;400;500;600;700',
  'Inter': 'wght@300;400;500;600;700',
  'Montserrat': 'wght@400;500;600;700',
  'DM Sans': 'wght@400;500;600;700',
  'Roboto': 'wght@300;400;500;700',
  'Open Sans': 'wght@400;600;700',
  'Lato': 'wght@300;400;700',
  'Nunito': 'wght@400;600;700',
  'Work Sans': 'wght@400;500;600;700',
  'Source Sans 3': 'wght@400;600;700',
  'JetBrains Mono': 'wght@400;500;700',
  'Fira Code': 'wght@400;500;700',
  'IBM Plex Mono': 'wght@400;500;700',
  'Roboto Mono': 'wght@400;500;700',
  'Space Mono': 'wght@400;700'
};

export function buildGoogleFontsUrl(fonts = []) {
  const unique = [...new Set(fonts.filter(Boolean))];
  const params = unique.map((name) => {
    const encoded = encodeURIComponent(name).replace(/%20/g, '+');
    const spec = GOOGLE_FONT_SPECS[name];
    return spec ? `family=${encoded}:${spec}` : `family=${encoded}`;
  });
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

export const THEME_PRESETS = [
  {
    name: 'GOPCA Heritage (Default)',
    theme: {
      primaryColor: '#1B3826',
      primaryDarkColor: '#142B1D',
      accentColor: '#8C6D37',
      accentLightColor: '#D4A373',
      backgroundColor: '#FAF8F5',
      surfaceColor: '#FFFFFF',
      borderColor: '#D5CEBF',
      textColor: '#1F2621',
      mutedTextColor: '#526055'
    }
  },
  {
    name: 'Royal Emerald & Gold',
    theme: {
      primaryColor: '#0F4C3A',
      primaryDarkColor: '#093326',
      accentColor: '#B45309',
      accentLightColor: '#F59E0B',
      backgroundColor: '#F7FAF8',
      surfaceColor: '#FFFFFF',
      borderColor: '#D1E0D8',
      textColor: '#11221B',
      mutedTextColor: '#4B6358'
    }
  },
  {
    name: 'Civic Slate & Navy',
    theme: {
      primaryColor: '#1E3A5F',
      primaryDarkColor: '#13263E',
      accentColor: '#9A6B2F',
      accentLightColor: '#D9A760',
      backgroundColor: '#F8FAFC',
      surfaceColor: '#FFFFFF',
      borderColor: '#CBD5E1',
      textColor: '#0F172A',
      mutedTextColor: '#475569'
    }
  },
  {
    name: 'Earthy Terracotta & Olive',
    theme: {
      primaryColor: '#3F4F2E',
      primaryDarkColor: '#2A361E',
      accentColor: '#9C4221',
      accentLightColor: '#DD6B20',
      backgroundColor: '#FBF9F5',
      surfaceColor: '#FFFFFF',
      borderColor: '#E2D9C8',
      textColor: '#24291E',
      mutedTextColor: '#5C6453'
    }
  }
];

export const DEFAULT_SITE_CONFIG = {
  branding: {
    shortName: 'GOPCA',
    fullName: 'Gujarat Organic Products Certification Agency',
    pageTitle: 'GOPCA - Gujarat Organic Products Certification Agency',
    logoUrl: '/images/gopca_logo.png',
    footerLogoUrl: '/images/gopca_logo.png',
    accreditationLabel: 'APEDA Accreditation: NPOP/NAB/0028',
    accreditationCode: 'NPOP/NAB/0028',
    topBarItem1: 'TraceNet Integrated Inspection Body',
    topBarItem2: 'Government of Gujarat',
    phone: '079-26740031',
    email: 'dirgopca@gmail.com',
    loaderEnabled: true,
    loaderSubtitle: 'GOPCA · Government of Gujarat',
    loaderBadge: 'APEDA NPOP / NAB / 0028'
  },
  typography: {
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
    baseFontSize: 16
  },
  theme: {
    primaryColor: '#1B3826',
    primaryDarkColor: '#142B1D',
    accentColor: '#8C6D37',
    accentLightColor: '#D4A373',
    backgroundColor: '#FAF8F5',
    surfaceColor: '#FFFFFF',
    borderColor: '#D5CEBF',
    textColor: '#1F2621',
    mutedTextColor: '#526055'
  },
  navigation: {
    showTopBar: true,
    menus: navMenuConfig.map((m) => ({
      ...m,
      visible: true,
      items: (m.items || []).map((item) => ({ ...item, visible: true }))
    }))
  },
  footer: {
    description:
      'Autonomous statutory certification body established by the Government of Gujarat under the Societies Registration Act, 1860. Accredited under the National Programme for Organic Production (NPOP/NAB/0028) by APEDA, Ministry of Commerce & Industry, Government of India.',
    badges: ['NPOP / NAB / 0028', 'APEDA TraceNet Certified', 'Govt. of Gujarat'],
    col1Title: 'Certification',
    col2Title: 'Standards & Legal',
    col3Title: 'Headquarters',
    address:
      'Beej Pramanan Bhavan, Opp. Gokul Row Houses, Shyamal Cross Road, Near FCI, Satellite, Ahmedabad – 380015, Gujarat.',
    phone: '079-26740031',
    email: 'dirgopca@gmail.com',
    officeHours: 'Mon – Sat: 10:30 AM to 06:10 PM (Closed 2nd & 4th Sat, Sun)',
    copyrightText: '© 2026 Gujarat Organic Products Certification Agency (GOPCA). All rights reserved.'
  },
  homeSectionsOrder: [
    'hero',
    'stats',
    'registry',
    'aboutFlow',
    'streams',
    'tariff',
    'downloads',
    'circulars',
    'contact'
  ],
  sections: {
    hero: {
      visible: true,
      taglineLeft: 'Government Certification Body of Gujarat State',
      taglineRight: 'Societies Registration Act, 1860',
      titleLine1: 'Gujarat Organic Products',
      titleLine2: 'Certification Agency',
      titleLine3: '(GOPCA)',
      paragraphs: [
        'Gujarat Organic Products Certification Agency (GOPCA) is a Government Certification Body of the Gujarat State that carries out impartial third party inspection & certification in organic production and handling. GOPCA works in accordance with the criteria laid down under the NPOP (National Program for Organic Production) 2005-Jun,2015. GOPCA is an autonomous body and is registered under Societies Registration Act, 1860.',
        'The Agency is non-profit certification program developed in response to the changing market requirements and regulatory nature of organic certification. The aim of GOPCA is to provide reliable and efficient inspection & certification services to the smallest of operators/farmers in a cost efficient way and thus promote certified organic farming in the state.',
        'The Agency is committed to inspecting and certifying environmentally sound production systems and the preservation of natural resources, improvement of the soil quality and health through organic and sustainable farming practices.',
        'According to GOPCA, organic certification will not be a declaration of the quality, food safety and absolute residue free guarantee for food and food products and will not provide guarantee for efficiency of agriculture inputs, but it will be a verification process of determining that the products, said to be organic, are in compliance with organic certification standards of NPOP.'
      ],
      primaryButtonText: 'View Procedure',
      secondaryButtonText: 'Operator Registry (346)',
      trustPoint1: 'NPOP / NAB / 0028 Accredited',
      trustPoint2: 'TraceNet Scope Records',
      trustPoint3: 'Govt. Subsidized Tariff',
      viewGalleryText: 'View Gallery'
    },
    stats: {
      visible: true,
      items: null // null means use CMSContext.stats
    },
    registry: {
      visible: true,
      eyebrow: 'Public Transparency Register',
      title: 'Gujarat Certified Operator Registry',
      description:
        'Official public record of accredited individual farmers, grower groups (ICS), and processors certified by GOPCA under NPOP criteria.',
      searchPlaceholder: 'Search operator, crop, reg no...'
    },
    aboutFlow: {
      visible: true,
      eyebrow: 'Standard Operating Protocol',
      title: 'Four-Phase Verification & Certification Flow',
      description:
        'GOPCA adheres strictly to the ISO/IEC 17065 framework and NPOP 8th Edition mandates, enforcing complete separation between field evaluation, laboratory residue analysis, and certification committee decision-making.',
      deliverablesHeading: 'Key Verifiable Deliverables & Mandatory Audit Items:',
      phases: procedurePhases
    },
    streams: {
      visible: true,
      eyebrow: 'Statutory Scope Framework',
      title: 'Official Certification Streams',
      description:
        'Accredited by APEDA under NPOP/NAB/0028, GOPCA audits and certifies across four comprehensive operational streams spanning agricultural fields, community collectives, milling factories, and approved bio-inputs.'
    },
    tariff: {
      visible: true,
      eyebrow: 'Statutory Fee Schedule',
      title: 'Certification Tariff Estimator',
      description:
        'Calculate transparent inspection, application, scrutiny, and NABL residue sampling fees prescribed by GOPCA.'
    },
    downloads: {
      visible: true,
      eyebrow: 'Statutory Resources',
      title: 'Documents & Prescribed Forms',
      description:
        'Official application packages, internal control checklists, Farm Diary baselines, and NPOP guidelines issued by GOPCA.'
    },
    circulars: {
      visible: true,
      eyebrow: 'Official Directives',
      title: 'Gazette Circulars & Notifications',
      description:
        'Statutory notices issued under the National Programme for Organic Production (NPOP) and Government of Gujarat administrative guidelines.'
    },
    contact: {
      visible: true,
      eyebrow: 'Citizen Contact & Grievance Redressal',
      title: 'Directorate Contact & Inquiries',
      description:
        'Reach out to our certification officers, technical evaluators, or public grievance redressal cell for guidance on certification dossiers, soil testing, or inspection schedules.',
      officeTag: 'State Headquarters',
      officeName: 'Beej Pramanan Bhavan',
      officeAddress:
        'Opp. Gokul Row Houses, Shyamal Cross Road, Near Food Corporation of India (FCI), Satellite, Ahmedabad – 380015, Gujarat, India.',
      mapLinkText: 'Open GOPCA Office in Google Maps',
      mapUrl: 'https://goo.gl/maps/M1dVXCXfawpHXLAa7',
      phoneLabel: 'Statutory Telephone / Fax',
      phone: '079-26740031',
      emailLabel: 'Official Directorate Email',
      email: 'dirgopca@gmail.com',
      hoursLabel: 'Working Hours',
      hoursText: 'Mon – Sat: 10:30 AM to 06:10 PM (Closed 2nd & 4th Sat, Sun)'
    }
  },
  pages: {
    about: {
      eyebrow: 'Agency Profile',
      title: 'About Gujarat Organic Products Certification Agency',
      subtitle: 'Autonomous statutory certification body established by the Government of Gujarat under the Societies Registration Act, 1860.',
      ...DEFAULT_ABOUT_CONTENT
    },
    'governing-board': {
      eyebrow: 'Governance & Oversight',
      title: 'Governing Board of GOPCA',
      subtitle: 'High-level state committee ensuring impartiality, policy alignment, and statutory oversight.'
    },
    staff: {
      eyebrow: 'Human Resources',
      title: 'Personnel & Technical Staff Directory',
      subtitle: 'Qualified organic inspectors, quality managers, and administrative officers.'
    },
    services: {
      eyebrow: 'Statutory Scope',
      title: 'Certification & Inspection Services',
      subtitle: 'Impartial third-party inspection and certification services under NPOP.',
      ...DEFAULT_SERVICES_CONTENT
    },
    policy: {
      eyebrow: 'ISO/IEC 17065 Mandate',
      title: 'Quality & Impartiality Policy',
      subtitle: 'Commitment to non-discriminatory, transparent, and conflict-free organic certification.',
      ...DEFAULT_POLICY_CONTENT
    },
    accreditation: {
      eyebrow: 'National Recognition',
      title: 'APEDA Accreditation (NPOP/NAB/0028)',
      subtitle: 'Accredited Certification Body under the National Programme for Organic Production.',
      ...DEFAULT_ACCREDITATION_CONTENT
    },
    certification: {
      eyebrow: 'Certification Process',
      title: 'Certification Procedure & Guidelines',
      subtitle: 'Step-by-step workflow for Individual Operators and ICS Grower Groups.',
      individualTabLabel: 'Individual',
      groupTabLabel: 'Group Certification (ICS)',
      individualSections: DEFAULT_CERT_INDIVIDUAL_SECTIONS,
      groupSections: DEFAULT_CERT_GROUP_SECTIONS
    },
    'internal-standard': {
      eyebrow: 'GOPCA Standards',
      title: 'GOPCA Internal Organic Standards',
      subtitle: 'Crop production, animal husbandry, processing, and handling criteria.',
      sections: DEFAULT_INTERNAL_STANDARD_SECTIONS
    },
    'npop-standard': {
      eyebrow: 'National Standards',
      title: 'NPOP 8th Edition Directives',
      subtitle: 'National Programme for Organic Production standards issued by APEDA.',
      ...DEFAULT_NPOP_CONTENT
    },
    'other-standards': {
      eyebrow: 'International & FSSAI',
      title: 'Other Organic Standards (EU / USDA / FSSAI)',
      subtitle: 'Equivalence and domestic Jaivik Bharat regulatory frameworks.',
      ...DEFAULT_OTHER_STANDARDS_CONTENT
    },
    photos: {
      eyebrow: 'Visual Archive',
      title: 'Photo Gallery & Event Albums',
      subtitle: 'Field inspections, trainings, governing board meetings, and Biofach participation.'
    },
    videos: {
      eyebrow: 'Multimedia',
      title: 'Video Documentaries & Awareness',
      subtitle: 'Training videos and farmer success stories across Gujarat.'
    },
    'active-individual': {
      eyebrow: 'Public Registry',
      title: "Active Operator's List (Crop - Individual)",
      subtitle: 'Certified and in-conversion individual farmers registered under GOPCA.'
    },
    'active-ics': {
      eyebrow: 'Public Registry',
      title: "Active Operator's List (Grower Group / ICS)",
      subtitle: 'Internal Control System (ICS) grower groups certified under GOPCA.'
    },
    'approved-inputs': {
      eyebrow: 'Input Directory',
      title: 'GOPCA Approved Inputs List',
      subtitle: 'Approved bio-fertilizers, bio-pesticides, and soil conditioners for organic farming.'
    },
    'inspection-plan': {
      eyebrow: 'Annual Audit Schedule',
      title: 'Annual Inspection Plan',
      subtitle: 'District-wise planned organic operator inspections across Gujarat.'
    },
    suspended: {
      eyebrow: 'Compliance Action',
      title: 'Suspended Operators List',
      subtitle: 'Operators currently under temporary suspension pending corrective actions.'
    },
    terminated: {
      eyebrow: 'Compliance Action',
      title: 'Terminated Operators List',
      subtitle: 'Operators whose organic certification has been terminated.'
    },
    discontinued: {
      eyebrow: 'Registry Status',
      title: 'Discontinued Operators List',
      subtitle: 'Operators who have voluntarily discontinued or not renewed certification.'
    },
    inquiry: {
      eyebrow: 'Public Redressal',
      title: 'Inquiry & Grievance Portal',
      subtitle: 'Submit certification questions, feedback, or complaints directly to GOPCA.'
    },
    'payment-qr': {
      eyebrow: 'Statutory Remittance',
      title: 'Fee Payment Bank Details & QR Code',
      subtitle: 'Official Bharat QR and bank transfer details for GOPCA certification fees.',
      ...DEFAULT_PAYMENT_QR_CONTENT
    },
    'ics-circular': {
      eyebrow: 'NPOP 2024 Update',
      title: 'Circular for ICS / OGG (NPOP 2024)',
      subtitle: 'Updated compliance directives for Organic Grower Groups.'
    },
    'organic-farming': {
      eyebrow: 'Knowledge Base',
      title: 'Organic Farming Details & Principles',
      subtitle: 'Core principles, conversion periods, and sustainable farming practices.'
    },
    rti: {
      eyebrow: 'Transparency Act',
      title: 'Right to Information (RTI) Disclosures',
      subtitle: 'Public Information Officer (PIO) and Appellate Authority details.',
      ...DEFAULT_RTI_CONTENT
    },
    faq: {
      eyebrow: 'Help Center',
      title: 'Frequently Asked Questions (FAQ)',
      subtitle: 'Common questions on organic certification, fees, conversion, and TraceNet.'
    }
  },
  customCss: ''
};

function isPlainObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val);
}

export function deepMergeConfig(base, override) {
  if (!isPlainObject(override)) return base;
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const ovVal = override[key];
    if (isPlainObject(baseVal) && isPlainObject(ovVal)) {
      result[key] = deepMergeConfig(baseVal, ovVal);
    } else if (ovVal !== undefined) {
      result[key] = ovVal;
    }
  }
  return result;
}

export function mergeSiteConfig(saved) {
  return deepMergeConfig(DEFAULT_SITE_CONFIG, saved || {});
}

/**
 * Makes a copy of currentConfig and resets ONLY one section back to default values.
 * All other sections stay untouched.
 */
export function resetSiteSection(currentConfig, sectionName, selectedSection, selectedPage) {
  const updated = JSON.parse(JSON.stringify(currentConfig || DEFAULT_SITE_CONFIG));
  const defaults = JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));

  switch (sectionName) {
    case 'logos':
      updated.branding.logoUrl = defaults.branding.logoUrl;
      updated.branding.footerLogoUrl = defaults.branding.footerLogoUrl;
      break;
    case 'identity':
      updated.branding.shortName = defaults.branding.shortName;
      updated.branding.accreditationCode = defaults.branding.accreditationCode;
      updated.branding.fullName = defaults.branding.fullName;
      updated.branding.pageTitle = defaults.branding.pageTitle;
      updated.branding.phone = defaults.branding.phone;
      updated.branding.email = defaults.branding.email;
      updated.branding.loaderEnabled = defaults.branding.loaderEnabled;
      break;
    case 'typography':
      updated.typography = defaults.typography;
      break;
    case 'theme':
      updated.theme = defaults.theme;
      break;
    case 'customCss':
      updated.customCss = defaults.customCss;
      break;
    case 'header':
      updated.navigation = defaults.navigation;
      updated.branding.accreditationLabel = defaults.branding.accreditationLabel;
      updated.branding.topBarItem2 = defaults.branding.topBarItem2;
      break;
    case 'footer':
      updated.footer = defaults.footer;
      break;
    case 'homeOrder':
      updated.homeSectionsOrder = defaults.homeSectionsOrder;
      Object.keys(defaults.sections).forEach((key) => {
        if (!updated.sections[key]) updated.sections[key] = {};
        updated.sections[key].visible = defaults.sections[key].visible;
      });
      break;
    case 'homeSection':
      updated.sections[selectedSection] = defaults.sections[selectedSection];
      break;
    case 'innerPage':
      updated.pages[selectedPage] = defaults.pages[selectedPage] || { eyebrow: '', title: '', subtitle: '' };
      break;
    default:
      break;
  }

  return updated;
}
