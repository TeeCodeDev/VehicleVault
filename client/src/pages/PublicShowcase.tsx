import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Cpu,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Sparkles,
  Layers,
  ArrowUpRight,
  AlertTriangle,
  Wrench,
} from 'lucide-react';
import { LicensePlateBadge } from '../components/LicensePlateBadge.js';
import { formatLicensePlate } from '../utils/licensePlate.js';
import { getInspectionTerm } from '../utils/inspectionTerms.js';
import { ShowcaseGallery } from '../components/showcase/ShowcaseGallery.js';
import { PRICE_LABEL_KEYS } from '../components/showcase/showcaseConstants.js';
import { useLanguage } from '../context/LanguageContext.js';
import type { TranslationKey } from '../i18n/translations.js';

// Transmission labels the server puts into stats.brandstof_transmissie (Dutch) → UI label key.
const TRANSMISSION_KEYS: Record<string, TranslationKey> = {
  Handgeschakeld: 'transmissionManual',
  Automaat: 'transmissionAutomatic',
  'Semi-automaat / DCT': 'transmissionSemiAuto',
};

interface CompiledShowcase {
  id: string;
  vehicle_id: string;
  public_slug: string;
  is_active: boolean;
  asking_price: number | null;
  price_label: string;
  title: string;
  subtitle: string;
  highlights: { id: string; icon: string; title: string; description: string }[];
  options_list: { category: string; items: string[] }[];
  transparency_notes: string;
  contact_whatsapp: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  contact_location: string | null;
  show_maintenance_history: boolean;
  show_tire_status: boolean;
  show_rdw_specs: boolean;
  warranty_enabled?: boolean;
  warranty_text?: string;
  vehicle: {
    id: string;
    name: string;
    type: string;
    license_plate: string | null;
    plate_country?: string | null;
    vin: string | null;
    year: number | null;
    make: string | null;
    model: string | null;
    fuel_type: string | null;
    current_odometer: number;
    apk_expiration_date: string | null;
    apk_status?: string;
  };
  stats: {
    bouwjaar: string;
    herkomst?: string;
    kilometerstand: string;
    brandstof_transmissie: string;
    vermogen: string;
    apk_vervaldatum: string;
    apk_status: string;
    energielabel: string;
    nap_oordeel: string;
  };
  photos: {
    id: string;
    file_path: string;
    category: 'exterieur' | 'interieur' | 'details' | 'gebruikssporen';
    title?: string;
    description?: string;
    sort_order: number;
    is_primary: number;
  }[];
  specs: {
    basis: { label: string; value: string }[];
    motor: { label: string; value: string }[];
    milieu: { label: string; value: string }[];
  };
  maintenance_records: {
    date: string;
    odometer: number;
    category: string;
    description: string;
    has_invoice: boolean;
  }[];
  tires: {
    name: string;
    brand_model?: string;
    season: string;
    tire_size?: string;
    tread_depth_fl?: number;
    tread_depth_fr?: number;
    tread_depth_rl?: number;
    tread_depth_rr?: number;
    last_measured_date?: string;
  } | null;
}

export const PublicShowcase: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [showcase, setShowcase] = useState<CompiledShowcase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { lang, t, translateCategory } = useLanguage();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/public/showcase/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || t('showcasePublicNotFound'));
        }
        return res.json();
      })
      .then((data) => {
        setShowcase(data.showcase);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [slug]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIndex === null || !showcase) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : showcase.photos.length - 1));
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev !== null && prev < showcase.photos.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, showcase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-500 font-sans">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">{t('showcasePublicLoading')}</p>
        </div>
      </div>
    );
  }

  if (error || !showcase) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">{t('showcasePublicUnavailableTitle')}</h1>
          <p className="text-sm text-slate-500">
            {error || t('showcasePublicUnavailableHint')}
          </p>
          <div className="pt-2">
            <Link
              to="/login"
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              <span>{t('showcasePublicLoginLink')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const v = showcase.vehicle;

  const priceFormatted = showcase.asking_price
    ? new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(showcase.asking_price)
    : null;

  const stats = showcase.stats;
  const inspectionTerm = getInspectionTerm(v.plate_country, lang);
  const priceLabelKey = PRICE_LABEL_KEYS[showcase.price_label];
  const priceLabelText = priceLabelKey ? t(priceLabelKey) : showcase.price_label;
  const plateText = formatLicensePlate(v.license_plate) || '';
  const isNapLogical =
    !!stats.nap_oordeel &&
    stats.nap_oordeel.toLowerCase().includes('logisch') &&
    !stats.nap_oordeel.toLowerCase().includes('onlogisch');
  // The server sends 'Origineel Nederlands' or 'Geïmporteerd (in NL geregistreerd)'.
  const isImport = !!stats.herkomst && stats.herkomst !== 'Origineel Nederlands';
  const powertrainText = stats.brandstof_transmissie
    .split(' • ')
    .map((part) => (TRANSMISSION_KEYS[part] ? t(TRANSMISSION_KEYS[part]) : part))
    .join(' • ');
  const powerText =
    stats.vermogen === 'Fabrieksopgave'
      ? t('showcasePowerFactorySpec')
      : stats.vermogen.replace(/\bpk\b/, t('showcasePowerUnit'));

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center shadow-xs text-sm sm:text-base">
              VV
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug line-clamp-1">
                {showcase.title}
              </h1>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                {t('showcasePublicTagline')}
              </p>
            </div>
          </div>

          <nav className="flex items-center space-x-1 sm:space-x-3">
            <a
              href="#fotos"
              className="hidden md:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
            >
              {t('showcaseTabPhotos', { count: showcase.photos.length })}
            </a>
            <a
              href="#highlights"
              className="hidden md:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
            >
              {t('showcaseNavHighlights')}
            </a>
            <a
              href="#specificaties"
              className="hidden md:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
            >
              {t('showcaseNavSpecs')}
            </a>
            <a
              href="#opties"
              className="hidden md:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
            >
              {t('showcaseNavOptions')}
            </a>
            <a
              href="#historie"
              className="hidden md:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
            >
              {t('showcaseNavHistory')}
            </a>
            <a
              href={`/api/public/showcase/${encodeURIComponent(slug || showcase.public_slug)}/export-pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition border border-slate-200 flex items-center space-x-1.5"
              title={t('showcasePdfTitle')}
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              <span>PDF</span>
            </a>
            <a
              href="#contact"
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center space-x-1.5"
            >
              <span>{t('showcaseNavContact')}</span>
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Showcase Section */}
      <section className="bg-white border-b border-slate-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            {v.license_plate && (
              <LicensePlateBadge plate={v.license_plate} country={v.plate_country} size="lg" showCopy={true} />
            )}

            {/* Prijsbadge: alleen tonen als vraagprijs ingevuld is of expliciet 'Prijs op aanvraag' gekozen is */}
            {showcase.price_label !== 'Geen prijs tonen' && showcase.price_label !== 'Geen prijs' && (
              priceFormatted ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
                  💰 {priceLabelText}: {priceFormatted}
                </span>
              ) : showcase.price_label === 'Prijs op aanvraag' ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
                  💰 {t('showcasePriceOnRequest')}
                </span>
              ) : null
            )}

            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              🛡️ {t('showcaseInspectionValidUntil', { term: inspectionTerm.short, date: stats.apk_vervaldatum })}
            </span>

            {/* NAP Tellerstand: alleen tonen als oordeel daadwerkelijk Logisch is (verbergen bij 'Geen oordeel' of onbekend) */}
            {isNapLogical && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                ✓ {t('showcaseNapVerified')}
              </span>
            )}

            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-800 border border-purple-200">
              ⚡ {t('showcaseEnergyLabel', { label: stats.energielabel })}
            </span>

            {showcase.warranty_enabled && showcase.warranty_text && (
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>{showcase.warranty_text}</span>
              </span>
            )}
          </div>

          {/* Title & Subtitle */}
          <div className="max-w-4xl space-y-2 mb-8">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {showcase.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed whitespace-pre-line">
              {showcase.subtitle}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('showcaseStatYear')}
              </span>
              <span className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 block">{stats.bouwjaar}</span>
              <span className="text-[11px] text-slate-500 font-medium">
                {t(isImport ? 'showcaseOriginImport' : 'showcaseOriginNl')}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('odometer')}
              </span>
              <span
                className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 block font-mono"
                title={t('showcaseOdometerTitle')}
              >
                {v.current_odometer.toLocaleString(lang === 'nl' ? 'nl-NL' : 'en-US')} km
                <span className="text-amber-500 font-bold ml-0.5 cursor-help" title={t('showcaseOdometerAsteriskTitle')}>*</span>
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {t(isNapLogical ? 'showcaseMileageVerified' : 'showcaseMileageDocumented')}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('showcaseStatPowertrain')}
              </span>
              <span className="text-base sm:text-lg font-black text-slate-900 mt-0.5 block truncate">
                {powertrainText}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {t('showcasePowertrainHint')}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {t('showcaseStatPower')}
              </span>
              <span className="text-base sm:text-lg font-black text-slate-900 mt-0.5 block">
                {powerText}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {t('showcasePowerHint')}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 col-span-2 sm:col-span-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {inspectionTerm.dateLabel}
              </span>
              <span className="text-base sm:text-lg font-black text-slate-900 mt-0.5 block text-emerald-700">
                {stats.apk_vervaldatum}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {t('showcaseInspectionHint')}
              </span>
            </div>
          </div>

          {/* Asterisk explanation note */}
          <div className="mt-2 text-[11px] text-slate-400 flex items-center space-x-1.5 italic">
            <span className="text-amber-500 font-bold not-italic">*</span>
            <span>
              {t('showcaseOdometerNote')}
            </span>
          </div>
        </div>
      </section>

      {/* Highlights / Pluspunten */}
      {(showcase.highlights.length > 0 || (showcase.warranty_enabled && showcase.warranty_text)) && (
        <section id="highlights" className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <span className="text-xs font-black uppercase tracking-widest text-blue-600 block mb-1">
                {t('showcaseHighlightsKicker')}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t('showcaseHighlightsTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t('showcaseHighlightsHint')}
              </p>
            </div>

            <div
              className={`grid gap-4 ${
                (showcase.warranty_enabled && showcase.warranty_text ? 1 : 0) + showcase.highlights.length === 5
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                  : (showcase.warranty_enabled && showcase.warranty_text ? 1 : 0) + showcase.highlights.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              }`}
            >
              {showcase.warranty_enabled && showcase.warranty_text && (
                <div className="bg-teal-50/70 border border-teal-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold mb-3.5">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900 mb-1">
                      {t('showcaseWarranty')}
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">{showcase.warranty_text}</p>
                  </div>
                </div>
              )}
              {showcase.highlights.map((h, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3.5">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900 mb-1">{h.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{h.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery & Lightbox */}
      <section id="fotos" className="py-12 sm:py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-blue-600 block mb-1">
              {t('showcaseGalleryKicker')}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('showcaseGalleryTitle', { count: showcase.photos.length })}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t('showcaseGalleryHint')}
            </p>
          </div>

          <ShowcaseGallery
            photos={showcase.photos}
            onOpenLightbox={(idx) => setLightboxIndex(idx)}
          />
        </div>
      </section>

      {/* RDW Specifications */}
      {showcase.show_rdw_specs && (
        <section id="specificaties" className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <span className="text-xs font-black uppercase tracking-widest text-blue-600 block mb-1">
                {t('showcaseSpecsKicker')}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t('showcaseSpecsTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t('showcaseSpecsHint')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Basis & Registratie */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <h4 className="text-sm font-extrabold text-slate-900 pb-3 mb-3 border-b border-slate-100 flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>{t('showcaseSpecsBasis')}</span>
                </h4>
                <div className="space-y-2 text-xs">
                  {showcase.specs.basis.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">{item.label}</span>
                      <span className="font-bold text-slate-900 text-right">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Motor & Aandrijving */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <h4 className="text-sm font-extrabold text-slate-900 pb-3 mb-3 border-b border-slate-100 flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>{t('showcaseSpecsMotor')}</span>
                </h4>
                <div className="space-y-2 text-xs">
                  {showcase.specs.motor.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">{item.label}</span>
                      <span className="font-bold text-slate-900 text-right">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milieu & Gewichten */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
                <h4 className="text-sm font-extrabold text-slate-900 pb-3 mb-3 border-b border-slate-100 flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>{t('showcaseSpecsEnvironment')}</span>
                </h4>
                <div className="space-y-2 text-xs">
                  {showcase.specs.milieu.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-50">
                      <span className="text-slate-500 font-medium">{item.label}</span>
                      <span className="font-bold text-slate-900 text-right">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Options & Equipment */}
      {showcase.options_list.length > 0 && (
        <section id="opties" className="py-12 sm:py-16 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <span className="text-xs font-black uppercase tracking-widest text-blue-600 block mb-1">
                {t('showcaseOptionsKicker')}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t('showcaseOptionsSectionTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {t('showcaseOptionsSectionHint')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcase.options_list.map((group, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5">
                  <h4 className="text-sm font-extrabold text-slate-900 mb-3 pb-2 border-b border-slate-200">
                    {group.category}
                  </h4>
                  <ul className="space-y-2 text-xs font-medium text-slate-700">
                    {group.items.map((opt, optIdx) => (
                      <li key={optIdx} className="flex items-start space-x-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Maintenance & Honest Transparency */}
      <section id="historie" className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-blue-600 block mb-1">
              {t('showcaseHistoryKicker')}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('showcaseHistoryTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {t('showcaseHistoryHint')}
            </p>
          </div>

          {/* Transparency Card */}
          <div className="bg-white border-l-4 border-l-blue-600 border border-slate-200 rounded-2xl p-6 shadow-xs">
            <h4 className="text-base font-extrabold text-slate-900 mb-2 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span>{t('showcaseTransparencyTitle')}</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-line">
              {showcase.transparency_notes}
            </p>
          </div>

          {/* Maintenance Records Table */}
          {showcase.show_maintenance_history && showcase.maintenance_records.length > 0 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs overflow-hidden">
              <h4 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center space-x-2">
                <Wrench className="w-4 h-4 text-blue-600" />
                <span>{t('showcaseMaintenanceRecords')}</span>
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                      <th className="pb-3">{t('date')}</th>
                      <th className="pb-3">{t('odometer')}</th>
                      <th className="pb-3">{t('showcaseColCategory')}</th>
                      <th className="pb-3">{t('showcaseColDescription')}</th>
                      <th className="pb-3 text-right">{t('invoice')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {showcase.maintenance_records.map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 font-medium text-slate-700">{r.date}</td>
                        <td className="py-2.5 font-bold font-mono text-slate-900">{r.odometer.toLocaleString('nl-NL')} km</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                            {translateCategory(r.category)}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-600 font-medium">{r.description || '—'}</td>
                        <td className="py-2.5 text-right">
                          {r.has_invoice ? (
                            <span className="text-emerald-600 font-bold text-[11px] inline-flex items-center space-x-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>{t('showcaseInvoicePresent')}</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Mounted Tire Set */}
          {showcase.show_tire_status && showcase.tires && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
              <h4 className="text-sm font-extrabold text-slate-900 mb-2">
                🛞 {t('showcaseMountedTires')}
              </h4>
              <p className="text-xs text-slate-600 font-medium mb-4">
                <strong>{showcase.tires.name}</strong> ({showcase.tires.season}
                {showcase.tires.brand_model ? ` • ${showcase.tires.brand_model}` : ''}
                {showcase.tires.tire_size ? ` • ${showcase.tires.tire_size}` : ''})
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">{t('showcaseTireFrontLeft')}</span>
                  <span className="text-base font-black text-emerald-600 font-mono">
                    {showcase.tires.tread_depth_fl ? `${showcase.tires.tread_depth_fl} mm` : '—'}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">{t('showcaseTireFrontRight')}</span>
                  <span className="text-base font-black text-emerald-600 font-mono">
                    {showcase.tires.tread_depth_fr ? `${showcase.tires.tread_depth_fr} mm` : '—'}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">{t('showcaseTireRearLeft')}</span>
                  <span className="text-base font-black text-emerald-600 font-mono">
                    {showcase.tires.tread_depth_rl ? `${showcase.tires.tread_depth_rl} mm` : '—'}
                  </span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">{t('showcaseTireRearRight')}</span>
                  <span className="text-base font-black text-emerald-600 font-mono">
                    {showcase.tires.tread_depth_rr ? `${showcase.tires.tread_depth_rr} mm` : '—'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contact & Inruil CTA Banner */}
      <section id="contact" className="py-12 sm:py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl space-y-6">
            <div className="max-w-xl mx-auto space-y-2">
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                {t('showcaseContactTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 font-medium">
                {t('showcaseContactHint')}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {showcase.contact_whatsapp && (
                <a
                  href={`https://wa.me/${showcase.contact_whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(t('showcaseWhatsappMessage', { title: showcase.title, plate: plateText }))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#25d366] hover:bg-[#20ba5a] text-white font-bold text-xs sm:text-sm inline-flex items-center space-x-2 transition shadow-md hover:scale-105"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('showcaseWhatsappButton')}</span>
                </a>
              )}

              {showcase.contact_phone && (
                <a
                  href={`tel:${showcase.contact_phone.replace(/[^0-9+]/g, '')}`}
                  className="px-5 py-3 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-bold text-xs sm:text-sm inline-flex items-center space-x-2 transition shadow-md hover:scale-105"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t('showcaseCallButton', { phone: showcase.contact_phone })}</span>
                </a>
              )}

              {showcase.contact_email && (
                <a
                  href={`mailto:${showcase.contact_email}?subject=${encodeURIComponent(t('showcaseEmailSubject', { title: showcase.title, plate: plateText }))}`}
                  className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs sm:text-sm inline-flex items-center space-x-2 transition hover:scale-105"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t('showcaseEmailButton')}</span>
                </a>
              )}
            </div>

            {showcase.contact_location && (
              <p className="text-xs text-blue-200 font-medium flex items-center justify-center space-x-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{t('showcaseViewingRegion')} <strong>{showcase.contact_location}</strong></span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="text-white font-bold">
            {showcase.title} {v.license_plate ? `(${formatLicensePlate(v.license_plate)})` : ''}
          </p>
          <p className="text-[11px] text-slate-500">
            {t('showcaseFooterNote')}
          </p>
        </div>
      </footer>

      {/* Fullscreen Lightbox Modal */}
      {lightboxIndex !== null && showcase.photos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Top Controls */}
          <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
            <span className="text-xs font-bold text-slate-400">
              {lightboxIndex + 1} / {showcase.photos.length}
            </span>
            <button
              onClick={() => setLightboxIndex(null)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Central Image & Nav Arrows */}
          <div className="relative flex items-center justify-center max-w-6xl max-h-[75vh] mx-auto w-full my-auto" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() =>
                setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : showcase.photos.length - 1))
              }
              className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white transition shadow-lg"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <img
              src={`/uploads/vehicles/${showcase.photos[lightboxIndex].file_path}`}
              alt={showcase.photos[lightboxIndex].title || t('showcaseVehiclePhoto')}
              className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl"
            />

            <button
              onClick={() =>
                setLightboxIndex((prev) => (prev !== null && prev < showcase.photos.length - 1 ? prev + 1 : 0))
              }
              className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white transition shadow-lg"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Caption */}
          <div className="text-center text-white pb-2" onClick={(e) => e.stopPropagation()}>
            <strong className="text-sm sm:text-base font-bold block">
              {showcase.photos[lightboxIndex].title || t('showcaseVehiclePhoto')}
            </strong>
            {showcase.photos[lightboxIndex].description && (
              <p className="text-xs text-slate-400 mt-0.5">{showcase.photos[lightboxIndex].description}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
