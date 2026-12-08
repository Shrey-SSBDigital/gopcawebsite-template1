import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { PageShell } from '../../components/common/PageShell';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const OrganicFarmingPage = ({ onNavigate }) => {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPageContent('organic-farming')
      .then((res) => setPage(res?.page || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading Organic Farming details..." />;
  }

  const data = page?.data || {};
  return (
    <PageShell section="More About GOPCA" label="Organic Farming" onNavigate={onNavigate}>
      <div className="space-y-8">
        <div className="bg-white rounded-3xl border border-[#D5CEBF] p-6 sm:p-10 shadow-sm text-center space-y-3">
          <div className="flex items-center justify-between max-w-2xl mx-auto gap-4 mb-3">
            <img src="/images/gopca_logo.png" alt="GOPCA Logo" className="w-20 h-20 sm:w-24 sm:h-24 object-contain" />
            <img src="/images/gujarat_govt_emblem.png" alt="Gujarat Government Emblem" className="h-20 sm:h-24 object-contain" />
            <img src="/images/pgs_india_natural.png" alt="PGS-INDIA NATURAL" className="h-20 sm:h-24 object-contain" />
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1B3826] leading-snug">
            {data.agencyName || 'ગુજરાત ઓર્ગેનિક પ્રોડક્ટ્સ સર્ટિફિકેશન એજન્સી (ગોપકા)'}
          </h1>
          <div className="text-sm sm:text-base font-semibold text-[#18231C]">
            {data.buildingName || '“બીજ પ્રમાણન ભવન”'}
          </div>
          <p className="text-sm text-[#46544A]">
            {data.address || 'ગોકુલ રો હાઉસ પાસે, શ્યામલ વિભાગ-૫ બસ સ્ટેશન સામે, સેટેલાઇટ, અમદાવાદ-૧૫,'}
          </p>
          <p className="text-sm font-mono text-[#1B3826]">
            {data.phone || 'ટે.નં. ૦૭૯-૨૬૭૪૦૦૩૧.'}{' '}
            <a href={`mailto:${data.email || 'dirgopca@gmail.com'}`} className="underline hover:text-[#8C6D37]">
              email- {data.email || 'dirgopca@gmail.com'}
            </a>
          </p>
          <div className="pt-3 border-t border-[#EDE7DC]">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#8C6D37]">
              {page?.title || 'પ્રાકૃતિક ખેતી પ્રમાણપત્ર — વિશ્વાસનો આધાર, ગુણવત્તાની ઓળખ'}
            </h2>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">પ્રાકૃતિક ખેતી શું છે?</h2>
          </div>
          <div className="p-6 sm:p-8 space-y-3 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <p className="font-medium text-[#18231C]">પ્રાકૃતિક ખેતી એ એવી પદ્ધતિ છે જેમાં</p>
            <ul className="space-y-2 pl-2">
              {[
                'રાસાયણિક ખાતર અને જંતુનાશકોનો ઉપયોગ થતો નથી.',
                'દેશી ગાય આધારિત જીવામૃત, ઘનજીવામૃત, બીજામૃત વગેરેનો ઉપયોગ થાય છે.',
                'જમીનની ફળદ્રુપતા અને જીવસૃષ્ટિનું સંરક્ષણ થાય છે.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 font-medium text-[#1B3826]">
              આ પદ્ધતિથી ઉત્પાદન વધુ સ્વસ્થ, પૌષ્ટિક અને પર્યાવરણને અનુકુળ બને છે.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">પ્રાકૃતિક ખેતી પ્રમાણપત્ર કેમ જરૂરી?</h2>
          </div>
          <div className="p-6 sm:p-8 space-y-3 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <ul className="space-y-2 pl-2">
              {[
                'બજારમાં વિશ્વાસ વધે.',
                'ગ્રાહકને શુદ્ધતાની ખાતરી મળે.',
                'યોગ્ય કિંમત અને સારો બજાર ભાવ મળે.',
                'સરકારની યોજનાઓનો લાભ મેળવવો સરળ બને.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 font-medium text-[#1B3826]">
              પ્રમાણપત્ર ખેડૂત અને ગ્રાહક વચ્ચેનો વિશ્વાસને જોડતી કડી છે.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">નેચરલ ફાર્મિંગ સર્ટિફિકેશન સીસ્ટમની મુખ્ય ખાસીયતો:</h2>
          </div>
          <div className="p-6 sm:p-8 space-y-3 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <ul className="space-y-3 pl-2">
              {[
                'પ્રાકૃતિક ખેતી હેઠળની સર્ટિફિકેશનની પધ્ધતિ અને તમામ કામગીરી અંગે ઓનલાઇન કાર્યવાહી તેમજ મોનીટરીંગ.',
                'ભારત સરકારશ્રીના કૃષિ અને ખેડૂત કલ્યાણ વિભાગ, નવી દિલ્હીના નેશનલ સેન્ટર ફોર ઓર્ગેનિક એન્ડ નેચરલ ફાર્મિંગ, (NCONF), ગાઝીયાબાદ દ્વારા આ સર્ટિફિકેશન પધ્ધતિનું નિયંત્રણ, વહીવટી કામગીરી અને અમલવારી.',
                'પ્રાકૃતિક ખેતી કરતા ખેડૂત જુથ દ્વારા નિયત કરેલ ધારા ધોરણો અનુસાર સ્વયં સર્ટિફિકેશનની કામગીરી અને તેના આધારે રીજીયોનલ કાઉન્સીલ (ઓડીટ કરતી એજન્સી) દ્વારા વેરીફીકેશન કરી ધારા ધોરણો પરીપૂર્ણ થતા તમામ કેસમાં પ્રમાણપત્ર ઇશ્યુ કરવામાં આવે છે.',
                'ખેડૂત જુથની રચના, સંચાલન અને પ્રાકૃતિક ખેતીના ઇન્સ્પેકશન, સર્ટિફિકેશનને લગત જરૂરી નિર્ણયો પ્રાકૃતિક ખેતી કરતા સ્થાનિક જુથ દ્વારા સ્વયં લેવાના થાય.',
                'સર્ટિફિકેશન માટે મહત્તમ બદલાવ (કન્વર્ઝન) સમયગાળો ૬ મહિનાનો. જયારે, અગાઉથી જ પ્રાકૃતિક ખેતી કરતા ખેડૂતો માટે 30 જેટલા પેરામીટર્સના આધારે બદલાવ (કન્વર્ઝન) સમયગાળામાં મુક્તિ અર્થાત, પ્રથમ પાકની સીઝનથી પાકનું સર્ટિફીકેશન શક્ય.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 font-medium text-[#1B3826]">
              સર્ટિફીકેશનની કામગીરી દર પાક સીઝનમાં પુનરાવર્તિત અને તમામ કામગીરીનું નોંધણી/ડોકયુમેન્ટેશન કરવાનું રહે છે.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">પ્રમાણપત્ર મેળવવાની સરળ પ્રક્રિયા</h2>
          </div>
          <div className="p-6 sm:p-8 space-y-3 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <ol className="space-y-2 pl-2">
              {[
                '૧. પી.જી.એસ પોર્ટલ ઉપર નોંધણી (Registration).',
                '૨. ખેતરની તપાસ અને દસ્તાવેજ ચકાસણી.',
                '૩. ધારા-ધોરણ મુજબ મૂલ્યાંકન.',
                '૪. પ્રમાણપત્ર જારી.'
              ].map((step, idx) => (
                <li key={idx} className="font-medium text-[#18231C]">{step}</li>
              ))}
            </ol>
            <p className="pt-2 font-medium text-[#1B3826]">
              આ સમગ્ર પ્રક્રિયા પારદર્શક અને નિયમસર હોય છે.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">કોણ અરજી કરી શકે?</h2>
          </div>
          <div className="p-6 sm:p-8 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <ul className="space-y-2 pl-2">
              {[
                'વ્યક્તિગત ખેડૂત.',
                'ખેડૂત જૂથ: ઓછામાં ઓછા નજીકના ૦૫ ખેડૂતોનું જૂથ બની શકે છે.',
                'ઉત્પાદન કંપની / FPO'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B3826] shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#D5CEBF] overflow-hidden shadow-sm">
          <div className="bg-[#1B3826] text-white px-6 py-3.5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">આપનું એક પગલું — સ્વસ્થ ભવિષ્ય તરફ</h2>
          </div>
          <div className="p-6 sm:p-8 space-y-6 text-sm sm:text-base text-[#38463D] leading-relaxed">
            <p>
              પ્રાકૃતિક ખેતી માત્ર ખેતી નથી, એ આપણી જમીન, પાણી અને આવનારી પેઢી માટેની જવાબદારી છે. આજે જ પ્રાકૃતિક ખેતી પ્રમાણપત્ર માટે સંપર્ક કરો અને આપના ખેત ઉત્પાદનોને આપો એક આગવી ઓળખ.
            </p>

            <div className="flex justify-center">
              <div className="p-2 bg-white rounded-2xl border-2 border-[#1B3826]/20 shadow-sm max-w-md w-full">
                <img
                  src="/images/pgs_scope_certificate.jpg"
                  alt="PGS-India Natural Scope Certificate Sample"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
            </div>

            <div className="border-t border-b border-[#D5CEBF] py-6 text-center space-y-2 bg-[#FAF8F5] rounded-2xl px-4">
              <div className="text-sm font-semibold text-[#18231C]">વધુ માહિતી માટે સંપર્ક સુત્ર:</div>
              <div className="font-serif text-xl sm:text-2xl font-bold text-[#1B3826]">
                ગુજરાત ઓર્ગેનિક પ્રોડક્ટ્સ સર્ટિફિકેશન એજન્સી
              </div>
              <div className="text-sm font-semibold text-[#18231C]">“બીજ પ્રમાણન ભવન”</div>
              <div className="text-sm text-[#46544A]">
                ગોકુલ રો હાઉસ પાસે, શ્યામલ વિભાગ-૫ બસ સ્ટેશન સામે, સેટેલાઇટ, અમદાવાદ-૧૫,
              </div>
              <div className="text-sm font-mono text-[#1B3826]">
                ટે.નં. ૦૭૯-૨૬૭૪૦૦૩૧.{' '}
                <a href="mailto:dirgopca@gmail.com" className="underline hover:text-[#8C6D37]">
                  email- dirgopca@gmail.com
                </a>
              </div>
              <div className="pt-2 font-serif text-base sm:text-lg font-bold text-[#8C6D37]">
                “પ્રકૃતિ સાથે ચાલીએ— સ્વસ્થ જીવન શૈલી અપનાવીએ”
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
