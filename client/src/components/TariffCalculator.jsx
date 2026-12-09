import React, { useState, useMemo } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { Reveal } from './common/Reveal';
import { Copy, Check, Sprout, Users, FlaskConical, ShieldCheck } from 'lucide-react';

const MODE_ICONS = {
  individual: Sprout,
  ics: Users,
  input: FlaskConical
};

const DEFAULT_TARIFF_MODES = {
  individual: {
    id: 'individual',
    label: '1. Individual Farmer (Final)',
    subtitle: 'Rate ₹12/km · Min Reg. ₹1,500',
    travelRatePerKm: 12,
    minTravelFee: 1000,
    areaRatePerHa: 375,
    minRegistrationFee: 1500,
    inspectionFee: 2000,
    scopeCertFee: 1000,
    subsidyPercent: 75,
    defaultSubsidyEnabled: true
  },
  ics: {
    id: 'ics',
    label: '2. ICS (Local Group)',
    subtitle: 'Rate ₹10/km · Min Reg. ₹1,500',
    travelRatePerKm: 10,
    minTravelFee: 1000,
    areaRatePerHa: 375,
    minRegistrationFee: 1500,
    inspectionFee: 2000,
    scopeCertFee: 1000,
    subsidyPercent: 75,
    defaultSubsidyEnabled: true
  },
  input: {
    id: 'input',
    label: '3. Commercial Input Unit',
    subtitle: 'Rate ₹12/km · Fresh Standard',
    travelRatePerKm: 12,
    minTravelFee: 1000,
    registrationFee: 5000,
    inspectionFee: 16000,
    scopeCertFee: 1000,
    labelRatePerProduct: 1000,
    travelDayRate: 2000,
    subsidyPercent: 75,
    defaultSubsidyEnabled: false
  }
};

export const TariffCalculator = ({ feeStructure = {} }) => {
  const { siteConfig } = useSiteConfig();
  const tariffCfg = siteConfig?.sections?.tariff || {};

  const tariffModes = useMemo(() => {
    const source = feeStructure && typeof feeStructure === 'object' ? feeStructure : {};
    const validDbKeys = ['individual', 'ics', 'input'].filter((k) => source[k]);
    if (validDbKeys.length === 0) return DEFAULT_TARIFF_MODES;
    return {
      individual: { ...DEFAULT_TARIFF_MODES.individual, ...(source.individual || {}) },
      ics: { ...DEFAULT_TARIFF_MODES.ics, ...(source.ics || {}) },
      input: { ...DEFAULT_TARIFF_MODES.input, ...(source.input || {}) }
    };
  }, [feeStructure]);

  const [selectedMode, setSelectedMode] = useState('individual');
  const [landHectares, setLandHectares] = useState(1);
  const [farmerCount, setFarmerCount] = useState(25);
  const [distanceKm, setDistanceKm] = useState(100);
  const [productCount, setProductCount] = useState(1);
  const [travelDays, setTravelDays] = useState(1);
  const [subsidyEnabled, setSubsidyEnabled] = useState(true);
  const [copied, setCopied] = useState(false);

  const modeConfig = tariffModes[selectedMode] || tariffModes.individual;

  const handleSelectMode = (modeId) => {
    setSelectedMode(modeId);
    setSubsidyEnabled(tariffModes[modeId]?.defaultSubsidyEnabled ?? false);
  };

  const calculation = useMemo(() => {
    const safeLand = Math.max(0, Number(landHectares) || 0);
    const safeFarmers = Math.max(1, Math.round(Number(farmerCount) || 1));
    const safeDistance = Math.max(0, Number(distanceKm) || 0);
    const safeProducts = Math.max(0, Math.round(Number(productCount) || 0));
    const safeDays = Math.max(0, Math.round(Number(travelDays) || 0));

    const travelFee = Math.max(
      modeConfig.minTravelFee,
      Math.round(safeDistance * modeConfig.travelRatePerKm)
    );

    const isInputUnit = selectedMode === 'input';
    const isIcs = selectedMode === 'ics';
    const icsMandays = isIcs ? Math.max(1, Math.ceil(Math.sqrt(safeFarmers) / 6)) : 1;

    const registrationFee = isInputUnit
      ? modeConfig.registrationFee
      : Math.max(modeConfig.minRegistrationFee, Math.round(safeLand * modeConfig.areaRatePerHa));

    const inspectionFee = isIcs ? modeConfig.inspectionFee * icsMandays : modeConfig.inspectionFee;
    const scopeCertFee = modeConfig.scopeCertFee;
    const labelApprovalFee = isInputUnit ? safeProducts * modeConfig.labelRatePerProduct : 0;
    const travelTimeDaysFee = isInputUnit ? safeDays * modeConfig.travelDayRate : 0;

    const grossTotal =
      registrationFee +
      inspectionFee +
      travelFee +
      scopeCertFee +
      labelApprovalFee +
      travelTimeDaysFee;

    const subsidyRate = subsidyEnabled ? ((modeConfig.subsidyPercent ?? 75) / 100) : 0;
    const subsidyAmount = Math.round(grossTotal * subsidyRate);
    const netPayable = grossTotal - subsidyAmount;

    return {
      safeLand,
      safeFarmers,
      icsMandays,
      safeDistance,
      safeProducts,
      safeDays,
      registrationFee,
      inspectionFee,
      travelFee,
      scopeCertFee,
      labelApprovalFee,
      travelTimeDaysFee,
      grossTotal,
      subsidyPct: subsidyRate * 100,
      subsidyAmount,
      netPayable
    };
  }, [selectedMode, landHectares, farmerCount, distanceKm, productCount, travelDays, subsidyEnabled, modeConfig]);

  const handleCopyMemo = () => {
    const isInputUnit = selectedMode === 'input';
    const lines = [
      '================================================================================',
      'GUJARAT ORGANIC PRODUCTS CERTIFICATION AGENCY (GOPCA)',
      'OFFICIAL TARIFF ESTIMATE & QUOTATION MEMO',
      '================================================================================',
      `Certification Category : ${modeConfig.label}`,
      isInputUnit
        ? `Products / Labels      : ${calculation.safeProducts} Product(s) | Travel Time: ${calculation.safeDays} Day(s)`
        : selectedMode === 'ics'
        ? `Certified Land Area    : ${calculation.safeLand} Hectares | Farmers: ${calculation.safeFarmers} (${calculation.icsMandays} Manday(s))`
        : `Certified Land Area    : ${calculation.safeLand} Hectares`,
      `Travel Distance        : ${calculation.safeDistance} km (@ ₹${modeConfig.travelRatePerKm}/km, Min ₹${modeConfig.minTravelFee})`,
      '',
      'FEE BREAKDOWN:',
      `- Registration Fees        : ₹${calculation.registrationFee.toLocaleString()}`,
      `- Inspection Fees          : ₹${calculation.inspectionFee.toLocaleString()}`,
      `- Travel Fees              : ₹${calculation.travelFee.toLocaleString()}`,
      `- Scope Certification Fee  : ₹${calculation.scopeCertFee.toLocaleString()}`
    ];

    if (isInputUnit) {
      lines.push(`- Label Approval Fee (${calculation.safeProducts}x)  : ₹${calculation.labelApprovalFee.toLocaleString()}`);
      lines.push(`- Travel Time Days (${calculation.safeDays}x)    : ₹${calculation.travelTimeDaysFee.toLocaleString()}`);
    }

    lines.push(
      '--------------------------------------------------------------------------------',
      `Total Fees (Gross)         : ₹${calculation.grossTotal.toLocaleString()}`,
      `Gujarat Govt. Subsidy (${calculation.subsidyPct}%) : - ₹${calculation.subsidyAmount.toLocaleString()}`,
      '--------------------------------------------------------------------------------',
      `NET ADVANCE PAYABLE        : ₹${calculation.netPayable.toLocaleString()}`,
      '================================================================================',
      'Payment Mode: Demand Draft / Cheque / Online in favour of "M/s. GOPCA" payable at Ahmedabad.',
      '================================================================================'
    );

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section id="tariff" className="py-16 sm:py-24 bg-[#F4EFE6] border-b border-[#E3DCD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal variant="up" className="max-w-3xl mb-12 sm:mb-16">
          <div className="text-xs uppercase tracking-[0.2em] text-[#8C6D37] font-semibold mb-2">
            {tariffCfg.eyebrow || 'Statutory Transparency'}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#17221A] leading-tight mb-4">
            {tariffCfg.title || 'Interactive NPOP Tariff Calculator'}
          </h2>
          <p className="text-sm sm:text-base text-[#47544B] leading-relaxed">
            {tariffCfg.description ||
              'Select your certification category and enter your variable details (land area, travel distance, products, or travel days). All standard government tariff rates are applied automatically.'}
          </p>
        </Reveal>

        {/* Main Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls Form */}
          <Reveal variant="left" delay={80} className="lg:col-span-7 h-full">
          <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-8 flex flex-col justify-between gap-6 h-full shadow-sm">
            <div className="space-y-6">
            {/* 3 Certification Category Options */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#738278] font-semibold mb-2.5">
                Certification Category &amp; Tariff Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {Object.values(tariffModes).map((mode) => {
                  const Icon = MODE_ICONS[mode.id] || Sprout;
                  const active = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleSelectMode(mode.id)}
                      className={`text-left p-3.5 rounded-2xl border transition-all duration-200 active:scale-[0.98] ${
                        active
                          ? 'bg-[#1B3826] text-white border-[#1B3826] shadow-md shadow-[#1B3826]/15 scale-[1.01]'
                          : 'bg-[#FAF8F5] text-[#2C3830] border-[#E0D9CD] hover:bg-[#F2ECE0] gopca-hover-lift'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#D4A373]' : 'text-[#8C6D37]'}`} />
                        <span className="text-xs font-semibold leading-snug">{mode.label}</span>
                      </div>
                      <div className={`text-[11px] pl-6 ${active ? 'text-[#CBE0D2]' : 'text-[#6E7D73]'}`}>
                        {mode.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gujarat State Govt. 75% Subsidy Toggle */}
            <div
              onClick={() => setSubsidyEnabled((prev) => !prev)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSubsidyEnabled((prev) => !prev);
                }
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                subsidyEnabled
                  ? 'bg-[#EAF2ED] border-[#9EC5AC]'
                  : 'bg-[#FAF8F5] border-[#DFD8CC]'
              }`}
            >
              <div>
                <div className="text-xs font-bold text-[#18231C]">
                  75% Gujarat State Government Subsidy
                </div>
                <div className="text-[11px] text-[#526055] mt-0.5">
                  {subsidyEnabled
                    ? `75% subsidy deducted (- ₹${calculation.subsidyAmount.toLocaleString()}); applicant pays 25%`
                    : '100% Full applicant share (no subsidy applied)'}
                </div>
              </div>
              <div
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  subsidyEnabled ? 'bg-[#1B3826]' : 'bg-[#C9C1B2]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    subsidyEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </div>

            {/* Variable User Inputs ONLY */}
            <div key={selectedMode} className="gopca-fade-in space-y-4 pt-2 border-t border-[#EDE7DC]">
              <div className="text-xs uppercase tracking-wider text-[#738278] font-semibold">
                Variable Inputs
              </div>

              {selectedMode !== 'input' ? (
                <div className={`grid grid-cols-1 ${selectedMode === 'ics' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
                  <div>
                    <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                      Land Area (Hectares)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={landHectares}
                      onChange={(e) => setLandHectares(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                    />
                    <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                      Reg. Fee: Max(₹1,500, ₹375 × Ha)
                    </span>
                  </div>

                  {selectedMode === 'ics' && (
                    <div>
                      <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                        No. of Farmers
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={farmerCount}
                        onChange={(e) => setFarmerCount(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                      />
                      <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                        {calculation.icsMandays} Audit Manday(s) (@ ₹2,000/day)
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                      Travel Distance (km)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                    />
                    <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                      Travel Rate: ₹{modeConfig.travelRatePerKm}/km (Min ₹{modeConfig.minTravelFee.toLocaleString()})
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                      No. of Products / Labels
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={productCount}
                      onChange={(e) => setProductCount(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                    />
                    <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                      Label Fee: ₹1,000 / label
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                      Travel Distance (km)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                    />
                    <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                      Rate: ₹12/km (Min ₹1,000)
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2E3C32] mb-1.5">
                      Travel Time (Days)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={travelDays}
                      onChange={(e) => setTravelDays(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DFD8CC] rounded-xl text-xs font-mono text-[#18231C] focus:outline-none focus:border-[#1B3826]"
                    />
                    <span className="text-[10px] text-[#78887D] font-mono block mt-1">
                      Rate: ₹2,000 / day
                    </span>
                  </div>
                </div>
              )}
            </div>
            </div>

            {/* Read-only Fixed Standard Rates Reference */}
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E3DCD0] space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C6D37]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Fixed Tariff Rates Applied ({modeConfig.label})</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <span className="text-[10px] text-[#6F7D73] block">Travel Rate</span>
                  <span className="font-mono font-semibold text-[#18231C]">₹{modeConfig.travelRatePerKm}/km</span>
                </div>
                {selectedMode !== 'input' ? (
                  <div>
                    <span className="text-[10px] text-[#6F7D73] block">Area Rate</span>
                    <span className="font-mono font-semibold text-[#18231C]">₹{modeConfig.areaRatePerHa}/Ha</span>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-[#6F7D73] block">Reg. Fee (Fresh)</span>
                    <span className="font-mono font-semibold text-[#18231C]">₹{modeConfig.registrationFee.toLocaleString()}</span>
                  </div>
                )}
                <div>
                  <span className="text-[10px] text-[#6F7D73] block">Inspection Fee</span>
                  <span className="font-mono font-semibold text-[#18231C]">₹{modeConfig.inspectionFee.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#6F7D73] block">Scope Cert Fee</span>
                  <span className="font-mono font-semibold text-[#18231C]">₹{modeConfig.scopeCertFee.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
          </Reveal>

          {/* Tariff & Fee Breakdown Summary Card */}
          <Reveal variant="right" delay={160} className="lg:col-span-5 h-full">
          <div className="bg-[#142B1D] text-white rounded-3xl border border-[#264A34] p-6 sm:p-8 flex flex-col justify-between h-full shadow-md">
            <div>
            <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-5">
              <div>
                <div className="text-[10px] uppercase font-mono tracking-wider text-[#D4A373] font-semibold">
                  Estimate
                </div>
                <div className="font-serif text-xl font-bold text-white">
                  Tariff &amp; Fee Breakdown
                </div>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 bg-white/10 text-[#D4A373] font-semibold rounded-lg border border-white/15">
                ₹{modeConfig.travelRatePerKm}/km rate
              </span>
            </div>

            <div key={selectedMode} className="gopca-fade-up space-y-3 text-xs">
              <div className="flex justify-between text-[#DCE8E0]">
                <span>Registration Fees</span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  ₹{calculation.registrationFee.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#DCE8E0]">
                <span>
                  Inspection Fees
                  {selectedMode === 'input'
                    ? ` (${calculation.safeProducts} products)`
                    : selectedMode === 'ics'
                    ? ` (${calculation.icsMandays} manday(s) · ${calculation.safeFarmers} farmers)`
                    : ''}
                </span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  ₹{calculation.inspectionFee.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#DCE8E0]">
                <span>
                  Travel Fees ({calculation.safeDistance} km × ₹{modeConfig.travelRatePerKm}/km)
                </span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  ₹{calculation.travelFee.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[#DCE8E0]">
                <span>Scope Certification Fee</span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  ₹{calculation.scopeCertFee.toLocaleString()}
                </span>
              </div>

              {selectedMode === 'input' && (
                <>
                  <div className="flex justify-between text-[#DCE8E0]">
                    <span>Label Approval Fee ({calculation.safeProducts} labels)</span>
                    <span className="font-mono tabular-nums font-semibold text-white">
                      ₹{calculation.labelApprovalFee.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#DCE8E0]">
                    <span>Travel Time Days Fee ({calculation.safeDays} days)</span>
                    <span className="font-mono tabular-nums font-semibold text-white">
                      ₹{calculation.travelTimeDaysFee.toLocaleString()}
                    </span>
                  </div>
                </>
              )}

              <div className="pt-3 border-t border-white/15 flex justify-between font-semibold text-white text-sm">
                <span>Total Fees (Gross)</span>
                <span className="font-mono tabular-nums">₹{calculation.grossTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#A8BEAF]">
                <span>Gujarat Govt. Subsidy ({calculation.subsidyPct}%)</span>
                <span className="font-mono tabular-nums">
                  {calculation.subsidyAmount > 0 ? `- ₹${calculation.subsidyAmount.toLocaleString()}` : '₹0'}
                </span>
              </div>
            </div>
            </div>

            {/* Net Advance Payable Box & Copy Button */}
            <div className="mt-6">
              <div className="p-4 bg-[#1B3826] rounded-2xl border border-[#346446] flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#8BE0A4] font-bold">
                    NET ADVANCE PAYABLE
                  </div>
                  <div className="text-[11px] font-mono text-[#BED1C4] mt-0.5">
                    Gross ₹{calculation.grossTotal.toLocaleString()} − Subsidy ₹{calculation.subsidyAmount.toLocaleString()}
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums">
                  ₹{calculation.netPayable.toLocaleString()}
                </div>
              </div>

              {/* Copy Button */}
              <div className="mt-5 pt-4 border-t border-white/15">
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="gopca-btn-shine w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#17221A] bg-[#D4A373] rounded-xl hover:bg-[#C69362] active:scale-[0.97] transition-all shadow-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Quotation Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Quotation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
