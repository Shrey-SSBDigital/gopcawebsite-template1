import React from 'react';
import { BookOpen, CheckCircle2, ShieldCheck, ArrowRight, Download, ExternalLink } from 'lucide-react';

const internalStandardSections = [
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

export const StandardsView = ({ standardType, onNavigate }) => {
  return (
    <div className="py-12 sm:py-16 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#8C6D37] uppercase tracking-widest font-semibold mb-3">
          <button onClick={() => onNavigate('home')} className="hover:underline">
            Home
          </button>
          <span>/</span>
          <span>Our Standards</span>
          <span>/</span>
          <span className="text-[#18231C]">
            {standardType === 'internal' && 'GOPCA Internal Standard'}
            {standardType === 'npop' && 'NPOP 8th Edition'}
            {standardType === 'others' && 'Other Standards (EU/USDA/FSSAI)'}
          </span>
        </div>

        {/* View 1: Internal Standard */}
        {standardType === 'internal' && (
          <div className="space-y-8">
            <div className="max-w-3xl">
              <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
                GOPCA Internal Standards
              </h1>
              <p className="text-base text-[#46544A] leading-relaxed">
                Field management, soil biology, buffer zone specifications, and allowed inputs published by GOPCA for Gujarat agro-climatic zones.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
              <div className="border-b border-[#EDE7DC] pb-4">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#8C6D37] font-semibold">
                  Statutory Compliance Manual
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18231C] mt-1">
                  CROP PRODUCTION (Farming)
                </h2>
              </div>

              <div className="space-y-6">
                {internalStandardSections.map((section, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-5 sm:p-6 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] space-y-3"
                  >
                    <h3 className="font-serif text-xl font-bold text-[#1B3826]">
                      {section.title}
                    </h3>
                    {section.subNote && (
                      <p className="text-xs font-semibold text-[#8C6D37] bg-white px-3.5 py-2 rounded-xl border border-[#E3DBD0]">
                        {section.subNote}
                      </p>
                    )}
                    <ul className="space-y-2.5 text-xs sm:text-sm text-[#38463D] leading-relaxed">
                      {section.items.map((item, iIdx) => (
                        <li key={iIdx} className="flex items-start gap-2.5">
                          {section.numbered ? (
                            <span className="font-mono font-bold text-[#8C6D37] shrink-0 mt-0.5 w-5">
                              {iIdx + 1}.
                            </span>
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1" />
                          )}
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 2: NPOP 8th Edition */}
        {standardType === 'npop' && (
          <div className="space-y-8">
            <div className="max-w-3xl">
              <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
                National Programme for Organic Production (NPOP) 8th Edition
              </h1>
              <p className="text-base text-[#46544A] leading-relaxed">
                National benchmark organic standards established by the Ministry of Commerce & Industry, Government of India.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[#18231C]">
                Key Chapters & Statutory Directives
              </h2>
              <p className="text-sm text-[#4E5C52] leading-relaxed">
                The NPOP 8th Edition serves as the national legal framework for organic certification in India. It establishes strict rules governing accreditation, inspection methodology, grower group sampling, packaging integrity, and TraceNet electronic transaction accounting.
              </p>

              <div className="space-y-3 pt-2 text-xs">
                {[
                  'Section 3: Accreditation Criteria for Certification Bodies (NAB recognition standards)',
                  'Section 4: National Standards for Organic Production (NSOP) - Crop & Livestock',
                  'Section 5: Internal Control System (ICS) for Smallholder Grower Groups',
                  'Section 6: Organic Food Processing, Packaging, and Labeling Norms',
                  'Appendix 1: Lists of Approved Substances, Minerals, and Soil Amendments'
                ].map((text, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0]">
                    <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-0.5" />
                    <span className="text-[#2A372E] font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 3: Other Standards */}
        {standardType === 'others' && (
          <div className="space-y-8">
            <div className="max-w-3xl">
              <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#17221A] leading-tight mb-2">
                International &amp; Regulatory Equivalencies
              </h1>
              <p className="text-base text-[#46544A] leading-relaxed">
                Overview of European Union (EU), United States (USDA NOP), and domestic FSSAI Jaivik Bharat regulations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-[#D5CEBF] p-6 shadow-sm space-y-3">
                <div className="font-mono text-xs text-[#8C6D37] font-semibold">EUROPEAN UNION</div>
                <h3 className="font-serif text-xl font-bold text-[#18231C]">EU Equivalence Reg.</h3>
                <p className="text-xs text-[#526055] leading-relaxed">
                  Recognition of Indian NPOP certification under EU Organic Regulations for unprocessed plant products exported to European Union member nations.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#D5CEBF] p-6 shadow-sm space-y-3">
                <div className="font-mono text-xs text-[#8C6D37] font-semibold">UNITED STATES</div>
                <h3 className="font-serif text-xl font-bold text-[#18231C]">USDA NOP Alignment</h3>
                <p className="text-xs text-[#526055] leading-relaxed">
                  Conformance criteria with the United States Department of Agriculture National Organic Program, requiring USDA-accredited verifications for North American trade.
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#D5CEBF] p-6 shadow-sm space-y-3">
                <div className="font-mono text-xs text-[#8C6D37] font-semibold">INDIA DOMESTIC</div>
                <h3 className="font-serif text-xl font-bold text-[#18231C]">FSSAI Jaivik Bharat</h3>
                <p className="text-xs text-[#526055] leading-relaxed">
                  Mandatory domestic food safety regulation requiring the Jaivik Bharat organic logo and valid NPOP license number on all retail packaged organic food products sold in India.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#18231C]">
                Other Standards Reference Links
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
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
                ].map((item) => (
                  <a
                    key={item.num}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 p-5 bg-[#FAF8F5] rounded-2xl border border-[#DFD8CC] hover:border-[#8C6D37] hover:bg-[#F3EFE6] transition-all group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-serif text-xl font-bold text-[#1B3826] group-hover:underline">
                        <span className="font-mono text-[#8C6D37]">{item.num}</span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs text-[#526055]">{item.subtitle}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#8C6D37] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
