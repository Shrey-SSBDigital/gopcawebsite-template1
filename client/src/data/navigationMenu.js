export const navMenuConfig = [
  {
    id: 'main',
    label: 'Main',
    items: [
      { id: 'home', to: '/', label: 'Home Overview' },
      { id: 'certification', to: '/certification', label: 'Certification Procedure' },
      { id: 'downloads', to: '/documents', label: 'Downloads & Forms' },
      { id: 'photos', to: '/media/photos', label: 'Photo Gallery (Albums)' },
      { id: 'videos', to: '/media/videos', label: 'Video Documentaries' }
    ]
  },
  {
    id: 'gopca',
    label: 'GOPCA',
    items: [
      { id: 'about', to: '/about', label: 'About Agency Profile' },
      { id: 'governing-board', to: '/about/governing-board', label: 'Governing Board' },
      { id: 'staff', to: '/about/staff', label: 'Personnel & Staff' },
      { id: 'services', to: '/about/services', label: 'Statutory Services' },
      { id: 'policy', to: '/about/policy', label: 'Quality & Impartiality Policy' },
      { id: 'accreditation', to: '/about/accreditation', label: 'APEDA Accreditation (NPOP/NAB/0028)' }
    ]
  },
  {
    id: 'standards',
    label: 'Our Standards',
    items: [
      { id: 'internal-standard', to: '/standards/internal', label: 'GOPCA Internal Standard' },
      { id: 'npop-standard', to: '/standards/npop', label: 'NPOP 8th Edition (APEDA)' },
      { id: 'other-standards', to: '/standards/others', label: 'Other Standards (EU/USDA/FSSAI)' }
    ]
  },
  {
    id: 'more',
    label: 'Registers & Resources',
    items: [
      { id: 'active-individual', to: '/registers/operators', label: "Active Operator's List (Crop - Individual)" },
      { id: 'active-ics', to: '/registers/ics', label: "Active Operator's List (Grower Group / ICS)" },
      { id: 'approved-inputs', to: '/registers/approved-inputs', label: 'GOPCA Approved Inputs List' },
      { id: 'inspection-plan', to: '/registers/inspection-plan', label: 'Annual Inspection Plan' },
      { id: 'ics-circular', to: '/resources/ics-circular', label: 'Circular for ICS / OGG (NPOP 2024)' },
      { id: 'payment-qr', to: '/resources/payment-qr', label: 'QR Code for Fees Payments' },
      { id: 'suspended', to: '/registers/suspended', label: 'Suspended Operators List' },
      { id: 'terminated', to: '/registers/terminated', label: 'Terminated Operators List' },
      { id: 'discontinued', to: '/registers/discontinued', label: 'Discontinued Operators List' },
      { id: 'rti', to: '/resources/rti', label: 'RTI Disclosures' },
      { id: 'faq', to: '/resources/faq', label: 'Statutory FAQ' },
      { id: 'organic-farming', to: '/resources/organic-farming', label: 'Organic Farming Details' }
    ]
  },
  {
    id: 'inquiry',
    to: '/inquiry',
    label: 'Inquiry & Contact',
    isDirect: true,
    items: []
  }
];
