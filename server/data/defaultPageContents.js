const DEFAULT_CERT_INDIVIDUAL_SECTIONS = [
  {
    title: 'Initial Application',
    paragraphs: [
      'The first step for getting GOPCA certification is that the operator (the person responsible for the unit/farm to be certified) contacts the GOPCA office. GOPCA then sends a detailed application package including the application form, procedure for certification and copy of Indian Organic Standards. To apply for certification the operator needs to complete the application form and return it to the GOPCA office.'
    ]
  },
  {
    title: 'Pre-inspection procedure',
    paragraphs: [
      'After receiving the filled in application form, GOPCA sends a quotation for inspection and certification along with the scale of fees. On accepting the offer, the operator needs to send 100 % of the offer fees as advance in the form of DD / Cheque/ online mode in favor of M/s. GOPCA payable at Ahmedabad.'
    ]
  },
  {
    title: 'Inspection',
    paragraphs: [
      'Upon receipt of the advance payment GOPCA, in consultation with the operator, fixes the date and time for inspection. Prior to the inspection the operator must sign the inspection and certification contract.',
      'During the inspection the operator has to co-operate with the inspector as declared in the inspection and certification contract. The inspector completes the inspection report during the inspection visit. The operator acknowledges the same with his/her signature and receives a copy of the same. Also, Scale of sanctions and copies of relevant standards are handed over to the operator during inspection. The original inspection report will be forwarded to GOPCA office for further certification process.'
    ]
  },
  {
    title: 'Balance Payment',
    paragraphs: [
      'After inspection, the total inspection and certification costs are finalized if any changes found at the time of inspection and an invoice is sent to the operator. The operator must send the remaining amount of the final invoice to GOPCA.'
    ]
  },
  {
    title: 'Certification',
    paragraphs: [
      'Upon receipt of the full payment the inspection report and the file will be submitted to the certification committee. If additional documents are required, a communication will be sent to the operator.'
    ]
  },
  {
    title: 'Certification decision',
    paragraphs: [
      'The certification committee will take the certification decision based on the available documentation. Certification decisions will be intimated within one month after the inspection report, payment and relevant documents (if any) has been received at GOPCA.'
    ]
  },
  {
    title: 'Recognition of prior organic management',
    paragraphs: [
      'As per organic standards, the farm has to complete a conversion period of three years for perennial crops and two years for annual crops for getting certified as organic. However, operators who have been practicing organic farming for a long time may apply for recognition of prior organic management. For this, they must submit a proof for the same. As per the National Standards for Organic Production, one year conversion period is a must.'
    ]
  }
];

const DEFAULT_CERT_GROUP_SECTIONS = [
  {
    title: 'About Grower Group inspection & Certification',
    paragraphs: [
      'GOPCA offers inspection and certification services to small holder groups with Internal Control System (ICS) as per NSOP standards. Group certification can be applied for groups of small farmers, which are covered by an Internal Control System (ICS), usually cultivating the same crops, using the same inputs and production practices and marketing their products under the same label or marketing system.',
      'To avail this service, under the NPOP the producer group must have satisfied the criteria as mentioned in 5.1, 5.2 and 5.3 of Section 5 of NPOP.',
      'The production system should be based on the internal quality system and should apply to producer groups, farmer’s cooperatives, contract production and small scale processing units. The producers in the group must apply similar production systems and the farms should be in geographical proximity. Farms with land holding of 4 ha and above can also belong to a group but will have to be inspected annually by GOPCA. The total area of such farms shall be less than 50% of the total area of the group.',
      'Processors and exporters can be a part of the group but will be inspected annually by GOPCA. The group should have a legal status or constitution of the organization and should be presented by an organizational chart.',
      'Group certification is based on the concept of an Internal Quality System comprising of the following:'
    ],
    bullets: [
      'Implementation of the internal control system',
      'Internal standards',
      'Risk assessment.'
    ],
    afterParagraphs: [
      'GOPCA will evaluate by checking the IQS documentation, staff qualifications and re-inspecting some farms.',
      'The farm of each group member must have been already inspected and approved by the ICS. If needed, a pre-assessment visit will be conducted by GOPCA before actual inspection. During external inspection, GOPCA evaluates the functioning of the ICS including documentation, personnel and the policies and conducts random inspections (sampling as per section 5 - 5.12 NPOP) of individual farms to check whether they are in accordance with relevant standards or not. The subcontracted units, if any, (e.g., for processing, storage, transport etc.) will also be inspected by GOPCA.',
      'The certificate will be issued in the name of the group only and not in the individual farmer’s name.'
    ]
  },
  {
    title: 'Initial Application',
    paragraphs: [
      'The first step for getting GOPCA certification is that the operator (the person responsible for the grower group to be certified) contacts the GOPCA office or staff. Upon request GOPCA sends a detailed application package including the application form, GOPCA procedure for grower group certification and copy of Indian Organic Standards on payment of Rs.175/- by money order/DD/cash. To apply for certification the operator needs to complete the application form, Grower group operating manual (ICS manual), Documentary proof to show legal status (eg. Registration documents) and return it to the GOPCA office.'
    ]
  },
  {
    title: 'Pre-inspection procedure',
    paragraphs: [
      'After receiving the filled in application form along with ICS Grower group operating manual (ICS manual as per Section 5 NSOP), Documentary proof to show legal status (eg. Registration documents), GOPCA sends quotation for inspection and certification along with the scale of fees. On accepting the offer, the operator needs to send 75 % of the offer fees as advance in the form of DD in favour of GOPCA payable at Ahmedabad. After receiving initial advance GOPCA will perform the application review and informs ICS if any changes, additional requirements needed. Once all the additional requirements or changes (if any) are fulfilled GOPCA registers the grower group. The ICS should conduct two internal inspections as per NSOP Clause 5.11 and enter those details in its record system. Only after conducting the internal inspection the external inspection by GOPCA will be conducted. (Before inspection it is mandatory that the ICS should ensure that the ICS quality system is implemented and 100 % internal inspection are completed).'
    ]
  },
  {
    title: 'Inspection',
    paragraphs: [
      'Once the Pre inspection procedures as mentioned above are completed GOPCA in consultation with the operator, fixes the date and time for inspection. Prior to the inspection the person responsible for the ICS must sign the inspection and certification contract. During the inspection, the GOPCA staff will abide to the principles laid out for the inspector. The operator has to co-operate with the inspector as declared in the inspection and certification contract.'
    ]
  },
  {
    title: 'Inspection procedure',
    paragraphs: ['The inspections will be carried out in two stages:'],
    subSections: [
      {
        heading: 'Office assessment',
        text: 'Office assessment – to assess the effectiveness of the internal control system as per NSOP.'
      },
      {
        heading: 'Field inspection',
        text: 'Inspecting some farms in the grower group to assess the compliance of the internal control system as per NPOP. For field assessment samples will be drawn as per section 5 - 5.12 NPOP.'
      },
      {
        heading: 'Report writing',
        text: 'Based on the objective evidence obtained from office assessment and individual farm inspection the inspector completes the inspection report. (If the detailed inspection report writing is not possible at the time of inspection visit the inspector will provide a short description of NC observed, later on a detailed inspection report will be sent to the operator). The operator acknowledges the inspection report with his/her signature and receives a copy of the same. The original inspection report will be forwarded to GOPCA office for further certification process.'
      }
    ]
  },
  {
    title: 'Balance Payment',
    paragraphs: [
      'After inspection, the total inspection and certification costs are finalized and an invoice is sent to the operator. The operator must send the remaining amount of the final invoice to GOPCA.'
    ]
  },
  {
    title: 'Closure of Non conformities',
    paragraphs: [
      'After inspections the ICS should submit corrective action taken report with supporting documents for the entire NC mentioned in the inspection report within the stipulated time period.'
    ]
  },
  {
    title: 'Certification',
    paragraphs: [
      'Upon receipt of the full payment and NC closure letter with supporting documents, the certification committee will review inspection report & effectiveness of action taken against NCs raised in the inspection report and the file will be submitted to the certification committee. If any further clarifications, additional documents are required, a communication will be sent to the operator.'
    ],
    note: 'If the ICS fail to send the Corrective action taken report, any clarifications, additional documents as required by GOPCA and final invoice amount within six months from the date of inspection, the ICS is informed that a fresh inspection is required for certification.'
  },
  {
    title: 'Certification decision',
    paragraphs: [
      'The certification committee takes the certification decision based on the available documentation. Certification decisions will be intimated within two months after the inspection report, payment and relevant documents (if any) has been received at GOPCA.'
    ]
  },
  {
    title: 'Certificates & Renewal',
    paragraphs: [
      'Once the certification decision is taken, the certificate will be sent to the operator. Validity of this certificate is for one year from the date of certification. But according to NSOP, inspections of farm must be carried out annually for renewing certification status. Therefore, GOPCA will send renewal application form in the beginning of the calendar year or six month before the expiry date of certificate to all operators and upon receipt of the completed application form with information on changes from last year and the advance payment, GOPCA will conduct the annual inspection and send the invoice. After receiving the full payment, the certification committee will take the decision and the same will be informed to the operator. The fees for annual inspections will approximately be same as that of the initial year, unless there is a change in the operator’s unit (e.g.: increase in area, number of plots, addition or deletion of products, change in number of farmers in the ICS etc.).'
    ],
    note: 'Those who fail to renew their certification status annually in the stipulated time period leads to the closure of operator file and the operator has to cease using GOPCA logo.'
  },
  {
    title: 'Certificates & GOPCA logo',
    paragraphs: [
      'Once the certification decision is taken, the certificate/confirmation letter or the decision letter will be sent to the operator. Validity of this certificate will be for one year from the date of certification. But according to NSOP inspections of farm must be carried out annually for renewing certification status. Therefore, GOPCA will send renewal application form in the beginning of the calendar year to all operators and upon receipt of the completed application form with information on changes from last year and the advance payment, GOPCA will conduct the annual inspection and send the invoice. After receiving the full payment, the certification committee will take the decision and the same will be informed to the operator. The fees for annual inspections will be more or less same as that of the initial year, unless there is a change in the operator’s unit (e.g.: increase in area, number of plots, addition or deletion of products, change in number of farmers in the ICS etc.) and GOPCA Scale of Fees.',
      'Those who fail to renew their certification status annually will be out of the certification programme. If the operator wants to use GOPCA logo, he/she may send a request for the same to GOPCA after receiving the certificate. GOPCA logo will then be sent to operator as soft copy.'
    ]
  },
  {
    title: 'Label approval',
    paragraphs: [
      'The operator can make the label incorporating the logo and other relevant details and should send to GOPCA for approval. After approval GOPCA sends the approval decision to the operator. Operator may use the label for marketing only after the label approval.'
    ]
  },
  {
    title: 'Appeals',
    paragraphs: [
      'If the operator does not accept the certification decision, he/she can request for reconsideration of the decision in writing. The file is submitted to the certification committee for re-consideration. If the operator still does not agree with the revised decision, he/she can appeal to the appeals committee in writing within 30 days of the notification of certification decision. The file will then be submitted to the appeals committee, which takes final decision on the case.'
    ]
  },
  {
    title: 'Handling complaints',
    paragraphs: [
      'Operators are free to approach GOPCA for any type of complaints against the GOPCA staff, the GOPCA certification system or other operators certified by GOPCA. Any complaints may be verbally directed to GOPCA staff and/or through e-mail or post to the GOPCA office. Complaints will be handled confidentially.'
    ]
  },
  {
    title: 'Export',
    paragraphs: [
      'GOPCA currently does not certify any produce for exports. This service will be available soon.'
    ]
  },
  {
    title: 'Standards',
    paragraphs: [
      'The up to date version of the standards under the National Programme for Organic Production (NPOP) is available from APEDA or from GOPCA. An electronic version of NPOP standards can be downloaded from www.apeda.gov.in'
    ]
  }
];

const DEFAULT_INTERNAL_STANDARD_SECTIONS = [
  {
    title: 'Conversion Requirements',
    items: [
      'The whole farm, including livestock, should be converted according to the standards over a period of three years.',
      'The standards requirements shall be met during the conversion period. All the standards requirements shall be applied on the relevant aspects from the beginning of the conversion period onward.',
      'If the whole farm is not converted, GOPCA shall ensure that the organic and conventional parts of the farm are separate and inspectable.',
      'Before products from a farm/project can be certified as organic, GOPCA will carry out inspection during the conversion period. The start of the conversion period may be calculated from the date of application to the certification programme or from the date of last application of unapproved farm inputs provided it can demonstrate that standards requirements have been met from that date of implementation.',
      'Simultaneous production of conventional, in conversion and/or organic crops or animal products which cannot be clearly distinguished from each other, is not allowed.',
      'To ensure a clear separation between organic and conventional production, GOPCA will inspect the whole production system, where appropriate.',
      'A full conversion period is not required where de facto full standards requirements have been met for several years and where this can be verified through several means and sources. In such cases inspection shall be carried out with a reasonable time interval before the first harvest.',
      'Converted land and animals should not get switched back and forth between organic and conventional management.',
      'The farming practices should facilitate biodiversity and nature conservation.'
    ]
  },
  {
    title: 'Crop Production',
    items: [
      'When organic seed and plant materials are available, they shall be used. GOPCA will set time limits for the requirement of certified organic seed and other plant material.',
      'When certified organic seed and plant materials are not available, chemically untreated conventional materials shall be used.',
      'The use of genetically engineered seeds, pollen, transgene plants or plant material is not allowed.'
    ]
  },
  {
    title: 'Duration of Conversion Period',
    items: [
      'Plant products produced can be certified organic when the standards requirements have been met during a conversion period of at least two years before sowing or in the case of perennial crops, at least three years (thirty-six months) before the first harvest of products. GOPCA may decide in certain cases (such as idle use for two years or more) to extend or reduce the conversion period in the light of previous status of the land but the period must equal or exceed twelve months.',
      'The conversion period can be extended by GOPCA depending on e.g. past use of the land and environmental conditions.',
      'GOPCA may allow plant products to be sold as "produce of organic agriculture in process of conversion" or a similar description during the conversion period of the farm.',
      'For the calculation of inputs for feeding, the feed produced on the farm unit during the first year of organic management, may be classed as organic. This refers only to feed for animals which are themselves being produced within the farm unit and such feed may not be sold or otherwise marketed as organic. Feed produced on the farms in accordance with the national standards is to be preferred over conventionally grown, brought-in feeds.'
    ]
  },
  {
    title: 'Diversity in Crop Production',
    items: [
      'Where appropriate, GOPCA shall require that sufficient diversity is obtained in time or place in a manner that takes into account pressure from insects, weeds, diseases and other pests, while maintaining or increasing soil, organic matter, fertility, microbial activity and general soil health. For non perennial crops, this is normal, but not exclusive, achieved by means of crop rotation.'
    ]
  },
  {
    title: 'Fertilization Policy',
    numbered: true,
    items: [
      'Biodegradable material of microbial plant or animal origin shall form the basis of the fertilization programme.',
      'GOPCA shall set limitations to the total amount of biodegradable material of microbial, plant or animal origin brought onto the farm unit, taking into account local conditions and the specific nature of the crops.',
      'Brought-in material (including potting compost) shall be in accordance with Appendices I and 2.',
      'Manures containing human excreta (faeces and urine) shall not be used on vegetation for human consumption.',
      'Mineral fertilisers shall only be used in a supplementary role to carbon based materials. Permission for use shall only be given when other fertility management practices have been optimised.',
      'Mineral fertilisers shall be applied in their natural composition and shall not be rendered more soluble by chemical treatment. The certification programme may grant exceptions which shall be well justified. These exceptions shall not include mineral fertilisers containing nitrogen (see Appendix 1).',
      'The certification programme shall lay down restrictions for the use of inputs such as mineral potassium, magnesium fertilisers, trace elements, manures and fertilisers with a relatively high heavy metal content and/or other unwanted substances, e.g. basic slag, rock phosphate and sewage sludge (Appendices I and 2).',
      'Chilean nitrate and all synthetic nitrogenous fertilisers, including urea, are prohibited.',
      'Urea, DAP, SSP and such other synthetic fertilizers are not allowed.'
    ]
  },
  {
    title: 'Pest, Disease and Weed Management including Growth Regulators',
    items: [
      'Products used for pest, disease and weed management, prepared at the farm from local plants, animals and micro-organisms, are allowed. If the ecosystem or the quality of organic products might be jeopardised, the Procedure to Evaluate Additional Inputs to Organic Agriculture (Appendix 3) and other relevant criteria shall be used to judge if the product is acceptable. Brand name products that have been approved as organic can be used.',
      'Thermic weed control and physical methods for pest, disease and weed management are permitted.',
      'Thermic sterilization of soils to combat pests and diseases is restricted to circumstances where a proper rotation or renewal of soil cannot take place.',
      'All equipment from conventional farming systems shall be properly cleaned and free from residues before being used on organically managed areas.',
      'The use of synthetic herbicides, fungicides, insecticides and other pesticides is prohibited. Permitted products for plant pest and disease control are listed in Appendix 2.',
      'The use of synthetic growth regulators and synthetic dyes are prohibited.',
      'The use of genetically engineered organisms or products is prohibited.',
      'Farmer should ensure that measures are in place to prevent transmission of pests, parasites and infectious agents.'
    ]
  },
  {
    title: 'Contamination Control',
    items: [
      'All relevant measures should be taken to minimize contamination from outside and within the farm.',
      'Accumulation of heavy metals and other pollutants should not occur.',
      'In case of reasonable suspicion of contamination GOPCA shall make sure that an analysis of the relevant products and possible sources of pollution (soil and water) will be done to determine the level of contamination.',
      'For protected structure coverings, plastic mulches, fleeces, insect netting and silage rapping, only products based on polyethylene and polypropylene or other polycarbonates are allowed. These shall be removed from the soil after use and shall not be burnt on the farmland. The use of polychloride based products is not allowed.'
    ]
  },
  {
    title: 'Soil and Water Conservation',
    items: [
      'Clearing of land through the means of burning organic matter, e.g. slash-and-burn, straw burning shall be restricted to the minimum.',
      'The clearing of primary forest is prohibited.',
      'Relevant measures shall be taken to prevent erosion.',
      'Excessive exploitation and depletion of water resources shall not be allowed.',
      'The certification programme shall require appropriate stocking rates which do not lead to land degradation and pollution of ground and surface water.',
      'Relevant measures shall be taken to prevent salination of soil and water.'
    ]
  },
  {
    title: 'Collection of Non Cultivated Material of Plant Origin and Honey',
    items: [
      'Wild harvested products shall only be certified organic if derived from a stable and sustainable growing environment. Harvesting or gathering the product shall not exceed the sustainable yield of the ecosystem, or threaten the existence of plant or animal species.',
      'Products can only be certified organic if derived from a clearly defined collecting area, which is not exposed to prohibited substances, and which is subject to inspection.',
      'The collection area shall be at an appropriate distance from conventional farming, pollution and contamination.',
      'The operator managing the harvesting or gathering of the products shall be clearly identified and be familiar with the collecting area in question.'
    ]
  },
  {
    title: 'Processing Methods',
    subNote: 'The following kinds of processes are approved: Mechanical and physical, Biological, Smoking, Extraction, Precipitation, Filtration.',
    items: [
      'Extraction shall only take place with water, ethanol, plant and animal oils, vinegar, carbon dioxide, nitrogen or carboxylic acids. These shall be of food grade quality, appropriate for the purpose.',
      'Irradiation is not allowed.',
      'Filtration substances shall not be made of asbestos nor may they be permeated with substances which may negatively affect the product.'
    ]
  },
  {
    title: 'Packaging',
    items: [
      'Unnecessary packaging materials should be avoided.',
      'Recycling and reusable systems shall be used wherever possible.',
      'Biodegradable packaging materials shall be used.',
      'Material used for packaging shall not contaminate food.'
    ]
  },
  {
    title: 'Labelling',
    numbered: true,
    items: [
      'The person or company legally responsible for the production or processing of the product shall be identifiable.',
      'Single ingredient products may be labelled as "produce of organic agriculture" or a similar description when all Standards requirements have been met.',
      'Mixed products where not all ingredients, including additives, are of organic origin may be labelled in the following way (raw material weight): (a) Where a minimum of 95% of the ingredients are of certified organic origin, products may be labelled "certified organic" or similar and should carry the logo of the certification programme. (b) Where less than 95% but not less than 70% of the ingredients are of certified organic origin, products may not be called "organic"; the word "organic" may be used on the principal display in statements like "made with organic ingredients" provided there is a clear statement of the proportion of the organic ingredients, and an indication that the product is covered by the certification programme may be used close to the indication of proportion of organic ingredients. (c) Where less than 70% of the ingredients are of certified organic origin, the indication that an ingredient is organic may appear in the ingredients list; such product may not be called "organic".',
      'Added water and salt shall not be included in the percentage calculations of organic ingredients.',
      'The label for conversion products shall be clearly distinguishable from the label for organic products.',
      'All raw materials of a multi-ingredient product shall be listed on the product label in order of their weight percentage. It shall be apparent which raw materials are of organic certified origin and which are not. All additives shall be listed with their full name. If herbs and/or spices constitute less than 2% of the total weight of the product, they may be listed as "spices" or "herbs" without stating the percentage.',
      'Organic products shall not be labelled as GE (genetic engineering) or GM (genetic modification) free in order to avoid potentially misleading claims about the end product. Any reference to genetic engineering on product labels shall be limited to the production method.'
    ]
  },
  {
    title: 'Storage & Transport',
    items: [
      'Where only part of the unit is certified and other products are non-organic, the organic products should be stored and handled separately to maintain their identity.',
      'Bulk stores for organic product should be separate from conventional product stores and clearly labeled to that effect.',
      'Storage areas and transport containers for organic product should be cleaned using methods and materials permitted in organic production. Measures should be taken to prevent possible contamination from any pesticide or other treatment not listed in Appendix – 2.'
    ]
  }
];

exports.DEFAULT_PAGES = {
  about: {
    eyebrow: 'Agency Profile',
    title: 'About Gujarat Organic Products Certification Agency',
    subtitle: 'Autonomous statutory certification body established by the Government of Gujarat under the Societies Registration Act, 1860.',
    data: {
      sectionTitle: 'Establishment & Statutory Scope',
      bodyParagraph: 'GOPCA is Gujarat state run an organic certification body, applied to accreditation as per National Programme for Organic Production (NPOP), Govt. of India and as per EN 45011/ISO 65, to carry out inspections and issue certificates for organic production systems. GOPCA offers certification for the domestic market. The inspection and certification is based on the National Standards for Organic Production.',
      visionEyebrow: 'Statutory Direction',
      visionTitle: 'Our Vision',
      visionText: 'To be the Agency that best understands and satisfies the organic inspection & certification service and fulfills needs of organic operators - nationally.',
      missionEyebrow: 'Commitment to Farmers',
      missionTitle: 'Our Mission',
      missionText: 'It is the Mission GOPCA to provide farmers and operators with the organic certification related services that are fulfilled at the right price. Our friendly, knowledgeable and professional staff will render best of services to our farmers & operators which will be a true value addition to their products.'
    }
  },
  services: {
    eyebrow: 'Statutory Scope',
    title: 'Certification & Inspection Services',
    subtitle: 'Impartial third-party inspection and certification services under NPOP.',
    data: {
      sectionEyebrow: 'Active Operational Scope',
      sectionTitle: 'Inspection & Certification',
      sectionIntro: 'At present the following certification activity is undertaken:',
      cards: [
        {
          title: '1. Organic Agricultural Production',
          items: [
            'Crop production (Individual and Grower Group Certification / ICS)',
            'Wild Harvest collection and forest produce validation'
          ],
          desc: 'Comprehensive field audits, soil quality sampling, and crop tissue gas-chromatography testing for farms growing cotton, groundnut, kesar mango, cumin, wheat, and pulses.'
        },
        {
          title: '2. Organic Grower Groups (ICS)',
          items: [
            'Group certification for small & marginal farmers',
            'Internal Control System (ICS) manual audits & square-root sampling'
          ],
          desc: 'Cost-effective certification for organized farmer mandalis and cooperatives under a shared internal quality management system.'
        },
        {
          title: '3. Commercial Bio-Input Approvals',
          items: [
            'Validation against NPOP Appendix 1 & 2',
            'Verification of bio-fertilizers, bio-pesticides, and botanicals'
          ],
          desc: 'Rigorous laboratory analysis and formulation evaluation for commercial organic inputs marketed across Gujarat.'
        },
        {
          title: '4. TraceNet Scope Certificate Issuance',
          items: [
            'Direct synchronization with APEDA TraceNet portal',
            'Tamper-proof digital scope certificate with verifiable QR code'
          ],
          desc: 'Authoritative national scope documentation recognized for domestic and institutional certified organic trade.'
        }
      ]
    }
  },
  policy: {
    eyebrow: 'ISO/IEC 17065 Mandate',
    title: 'Quality & Impartiality Policy',
    subtitle: 'Commitment to non-discriminatory, transparent, and conflict-free organic certification.',
    data: {
      quoteLabel: 'Official Quality Policy Declaration',
      quoteText: '"We are committed to being aggressive in our attitude towards quality and customer service, primarily since we want to be ranked as the \'best\' in our business. Quality is not just another goal, it is our basic strategy for survival and future growth."',
      heading: 'ISO/IEC 17065 & NPOP Impartiality Charter',
      intro: 'GOPCA understands the vital importance of impartiality in executing third-party organic certification activities. Our structure enforces strict operational mechanisms to manage conflict of interest and safeguard complete objectivity.',
      principles: [
        'Zero Commercial Conflict: GOPCA does not provide consultancy, commercial farming, or input distribution services to operators.',
        'Separation of Evaluation & Decision: Organic inspectors conducting field visits cannot serve on the Certification Committee deciding the certification grant.',
        'Annual Neutrality Declarations: All staff, evaluators, and board members execute mandatory annual neutrality and financial disclosure undertakings.',
        'Independent Impartiality Oversight: An independent governance structure including farmer representatives, consumer advocates, and agricultural scientists oversees agency neutrality.'
      ]
    }
  },
  accreditation: {
    eyebrow: 'National Recognition',
    title: 'APEDA Accreditation (NPOP/NAB/0028)',
    subtitle: 'Accredited Certification Body under the National Programme for Organic Production.',
    data: {
      accreditationNumber: 'NPOP / NAB / 0028',
      validUntil: 'Accreditation valid up to 19/06/2026',
      description: 'Under Section 3 of the National Programme for Organic Production (NPOP), the National Accreditation Body (NAB) under the Agricultural and Processed Food Products Export Development Authority (APEDA), Ministry of Commerce and Industry, Government of India, has granted accreditation to Gujarat Organic Products Certification Agency (GOPCA) as an authorized Certification Body.',
      scopesLabel: 'Accredited Scopes:',
      scopesValue: 'Crops, Grower Groups (ICS), Processing & Input Approvals',
      registryLabel: 'National Registry:',
      registryValue: 'APEDA TraceNet System Integrated'
    }
  },
  certification: {
    eyebrow: 'Certification Process',
    title: 'Certification Procedure & Guidelines',
    subtitle: 'Step-by-step workflow for Individual Operators and ICS Grower Groups.',
    data: {
      individualTabLabel: 'Individual',
      groupTabLabel: 'Group Certification (ICS)',
      individualSections: DEFAULT_CERT_INDIVIDUAL_SECTIONS,
      groupSections: DEFAULT_CERT_GROUP_SECTIONS
    }
  },
  'internal-standard': {
    eyebrow: 'GOPCA Standards',
    title: 'GOPCA Internal Organic Standards',
    subtitle: 'Crop production, animal husbandry, processing, and handling criteria.',
    data: {
      sections: DEFAULT_INTERNAL_STANDARD_SECTIONS
    }
  },
  'npop-standard': {
    eyebrow: 'National Standards',
    title: 'NPOP 8th Edition Directives',
    subtitle: 'National Programme for Organic Production standards issued by APEDA.',
    data: {
      heading: 'Key Chapters & Statutory Directives',
      intro: 'The NPOP 8th Edition serves as the national legal framework for organic certification in India. It establishes strict rules governing accreditation, inspection methodology, grower group sampling, packaging integrity, and TraceNet electronic transaction accounting.',
      directives: [
        'Section 3: Accreditation Criteria for Certification Bodies (NAB recognition standards)',
        'Section 4: National Standards for Organic Production (NSOP) - Crop & Livestock',
        'Section 5: Internal Control System (ICS) for Smallholder Grower Groups',
        'Section 6: Organic Food Processing, Packaging, and Labeling Norms',
        'Appendix 1: Lists of Approved Substances, Minerals, and Soil Amendments'
      ]
    }
  },
  'other-standards': {
    eyebrow: 'International & FSSAI',
    title: 'Other Organic Standards (EU / USDA / FSSAI)',
    subtitle: 'Equivalence and domestic Jaivik Bharat regulatory frameworks.',
    data: {
      cards: [
        {
          badge: 'EUROPEAN UNION',
          title: 'EU Equivalence Reg.',
          description: 'Recognition of Indian NPOP certification under EU Organic Regulations for unprocessed plant products exported to European Union member nations.'
        },
        {
          badge: 'UNITED STATES',
          title: 'USDA NOP Alignment',
          description: 'Conformance criteria with the United States Department of Agriculture National Organic Program, requiring USDA-accredited verifications for North American trade.'
        },
        {
          badge: 'INDIA DOMESTIC',
          title: 'FSSAI Jaivik Bharat',
          description: 'Mandatory domestic food safety regulation requiring the Jaivik Bharat organic logo and valid NPOP license number on all retail packaged organic food products sold in India.'
        }
      ],
      links: [
        {
          num: '1.',
          title: 'NOP',
          subtitle: 'USDA National Organic Program — General Standard (PDF)',
          url: 'https://www.orgfoodfed.com/Downloads/1200%20NOP%20General.pdf'
        },
        {
          num: '2.',
          title: 'EUROPEAN STANDARD',
          subtitle: 'European Commission — Organic Farming Regulation',
          url: 'https://ec.europa.eu/agriculture/organic/_redirect.htm?lang=en'
        }
      ]
    }
  },
  'payment-qr': {
    eyebrow: 'Statutory Remittance',
    title: 'Fee Payment Bank Details & QR Code',
    subtitle: 'Official Bharat QR and bank transfer details for GOPCA certification fees.',
    data: {
      bankHeading: 'Official Banking Coordinates',
      bankName: 'State Bank of India (SBI)',
      accountName: 'Gujarat Organic Products Certification Agency',
      accountNumber: '30987654321',
      ifscCode: 'SBIN0003055',
      branch: 'Satellite Branch, Ahmedabad',
      instructions: [
        '1. Payments can be submitted via RTGS / NEFT / IMPS / UPI or Demand Draft.',
        '2. Demand Drafts must be drawn in favour of "M/s. GOPCA" payable at Ahmedabad.',
        '3. After remitting payment, email the UTR transaction slip with your Farm / Application tracking number to dirgopca@gmail.com.'
      ],
      qrTitle: 'UPI Instant Fee Payment',
      qrSubtitle: 'Scan using BHIM, Google Pay, PhonePe, or any authorized UPI mobile application.',
      qrImageUrl: '/images/gopca_payment_qr.png',
      qrLabel: 'GOPCA Bharat QR / UPI Code'
    }
  },
  'ics-circular': {
    eyebrow: 'NPOP 2024 Update',
    title: 'Circular for ICS / OGG as per NPOP 2024',
    subtitle: 'Ref: GOPCA/CIR/ICS-OGG/2024/02 · Issued by the Directorate for Organic Grower Groups across Gujarat.',
    data: {
      subject: 'SUBJECT: Mandatory adherence to enhanced Internal Control System (ICS) and Organic Grower Group (OGG) guidelines under NPOP 2024 amendments.',
      intro: 'In compliance with directives issued by the National Accreditation Body (APEDA) under NPOP 2024, all registered grower groups, farmer cooperatives, and FPOs certified under GOPCA are hereby instructed to execute the following operational mandates:',
      sections: [
        {
          heading: '1. Internal Quality System Audits',
          text: 'No grower group application or annual scope renewal will be cleared by GOPCA until the appointed Internal Quality Manager (IQM) submits 100% completed internal inspection records for every registered smallholder member.'
        },
        {
          heading: '2. GPS Farm Parcel Tagging',
          text: 'Each member plot must be geotagged with 4-corner coordinates and uploaded to the digital group register. Buffer zone violations or synthetic drift incidents will lead to immediate group sanction under NPOP Clause 5.4.'
        },
        {
          heading: '3. Sub-Sampling Ratios',
          text: 'External audits by GOPCA will mandate unannounced soil sampling across a minimum of 20% of the sample parcels, with testing executed exclusively in ISO 17025 accredited laboratories.'
        }
      ]
    }
  },
  'organic-farming': {
    eyebrow: 'Knowledge Base',
    title: 'પ્રાકૃતિક ખેતી પ્રમાણપત્ર — વિશ્વાસનો આધાર, ગુણવત્તાની ઓળખ',
    subtitle: 'ગુજરાત ઓર્ગેનિક પ્રોડક્ટ્સ સર્ટિફિકેશન એજન્સી (ગોપકા)',
    data: {
      agencyName: 'ગુજરાત ઓર્ગેનિક પ્રોડક્ટ્સ સર્ટિફિકેશન એજન્સી (ગોપકા)',
      buildingName: '“બીજ પ્રમાણન ભવન”',
      address: 'ગોકુલ રો હાઉસ પાસે, શ્યામલ વિભાગ-૫ બસ સ્ટેશન સામે, સેટેલાઇટ, અમદાવાદ-૧૫,',
      phone: 'ટે.નં. ૦૭૯-૨૬૭૪૦૦૩૧.',
      email: 'dirgopca@gmail.com',
      slogan: '“પ્રકૃતિ સાથે ચાલીએ— સ્વસ્થ જીવન શૈલી અપનાવીએ”'
    }
  },
  rti: {
    eyebrow: 'Transparency Act',
    title: 'Right to Information (RTI) Disclosures',
    subtitle: 'Statutory disclosures under Section 4(1)(b) of the Right to Information Act, 2005.',
    data: {
      officers: [
        {
          role: 'Appellate Authority',
          name: 'Shri Anil Patel',
          designation: 'DIRECTOR, GOPCA',
          contact: 'Contact: (079) 26740031 / 9898420421',
          email: 'Email: dirgopca@gmail.com',
          office: 'Beej Pramanan Bhavan, Satellite, Ahmedabad'
        },
        {
          role: 'Public Information Officer (PIO)',
          name: 'Shri R. D. Prajapati',
          designation: 'Quality Manager, GOPCA',
          contact: 'Contact: (079) 26740031 / 9909228399',
          email: 'Email: gopca.quality@gmail.com',
          office: 'Quality Wing, GOPCA Directorate'
        },
        {
          role: 'Assistant PIO (APIO)',
          name: 'Ms. P. K. Bhabhor',
          designation: 'Evaluator / Inspector, GOPCA',
          contact: 'Contact: (079) 26740031 / 9574744954',
          email: 'Email: gopca.sauthcentral@gmail.com',
          office: 'Evaluation Cell, GOPCA Directorate'
        }
      ]
    }
  },
  videos: {
    eyebrow: 'Multimedia',
    title: 'Educational Video Documentaries',
    subtitle: 'Educational documentaries explaining the NPOP inspection methodology, internal control standards, and organic package of practices.',
    data: {
      videos: [
        {
          id: 'vid-01',
          title: 'NPOP Organic Inspection & Field Verification Methodology',
          category: 'Inspection Protocol',
          duration: '12:40',
          date: '2025-11-18',
          thumbnailUrl: '/BannerImageFile/WELCOMINGDYNEMICDIRECTION1214202541117PM.jpg',
          description: 'Step-by-step walkthrough of how GOPCA inspectors conduct soil, buffer-zone, and harvest verification under NPOP 8th Edition.'
        },
        {
          id: 'vid-02',
          title: 'Internal Control System (ICS) for Grower Groups in Gujarat',
          category: 'Grower Groups',
          duration: '15:20',
          date: '2025-09-10',
          thumbnailUrl: '/BannerImageFile/PRAKRUTIKDANGICSCERTIFICATION762022124731PM.jpg',
          description: 'Training guide for FPOs and cooperative societies on maintaining 100% internal farm inspection records and TraceNet compliance.'
        },
        {
          id: 'vid-03',
          title: 'Prakrutik Kheti & PGS-India Natural Certification Awareness',
          category: 'Natural Farming',
          duration: '10:15',
          date: '2025-06-22',
          thumbnailUrl: '/BannerImageFile/GOVERNINGBOARDMEETING2726202163026PM.jpeg',
          description: 'Overview of natural farming certification standards, Jeevamrut preparation, and market linkage opportunities for Gujarat farmers.'
        }
      ]
    }
  }
};
