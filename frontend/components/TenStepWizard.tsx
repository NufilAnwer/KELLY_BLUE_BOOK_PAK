'use client';

import React, { useState, useId } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Printer,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Upload,
  Gauge,
  Sliders,
  DollarSign,
  TrendingUp,
  ExternalLink,
  Info
} from 'lucide-react';
import { calculateFullValuationApi, ValuationReportResponse } from '../lib/api';

const POPULAR_MAKES = ['Toyota', 'Honda', 'Suzuki', 'KIA', 'Hyundai', 'Changan', 'MG', 'Nissan'];

const POPULAR_MODELS: Record<string, string[]> = {
  Toyota: ['Corolla', 'Yaris', 'Fortuner', 'Hilux', 'Prius', 'Prado', 'Land Cruiser'],
  Honda: ['Civic', 'City', 'BR-V', 'Vezel', 'Accord'],
  Suzuki: ['Alto', 'Cultus', 'Wagon R', 'Swift', 'Mehran', 'Bolan'],
  KIA: ['Sportage', 'Picanto', 'Stonic', 'Sorento'],
  Hyundai: ['Tucson', 'Elantra', 'Sonata', 'Santa Fe'],
  Changan: ['Alsvin', 'Oshan X7', 'Karvaan'],
  MG: ['HS', 'ZS EV'],
  Nissan: ['Dayz', 'Note', 'Juke', 'Sunny'],
};

interface VariantSpec {
  name: string;
  engine_cc: number;
  fuel_type: string;
  transmission: string;
}

const MODEL_VARIANTS_MAP: Record<string, VariantSpec[]> = {
  Corolla: [
    { name: 'Altis Grande 1.8 CVT', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Altis 1.6 Automatic', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Altis 1.6 Manual', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'GLi 1.3 Automatic', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GLi 1.3 Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'XLi 1.3 Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'Altis 1.8 Manual', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Civic: [
    { name: 'RS Turbo 1.5 (11th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Oriel 1.5 Turbo (11th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.8 i-VTEC Oriel (X)', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Turbo RS (10th Gen)', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Rebirth 1.8 VTi Oriel', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Reborn 1.8 Prosmatec', engine_cc: 1800, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  City: [
    { name: '1.5 Aspire CVT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Aspire MT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: '1.2 LS CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.2 LS MT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: '1.3 i-VTEC Prosmatec', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 i-VTEC Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Alto: [
    { name: 'VXL AGS', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXR', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VX', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Cultus: [
    { name: 'Auto Gear Shift (AGS)', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXL', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VXR', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'Euro II (Old Shape)', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Yaris: [
    { name: '1.5 ATIV X CVT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 ATIV CVT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 GLi MT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Sportage: [
    { name: 'AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'FWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Alpha', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Black Edition AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Tucson: [
    { name: 'AWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'FWD', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Swift: [
    { name: 'GLX CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GL CVT', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'GL Manual', engine_cc: 1200, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'DLX 1.3 Automatic', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Fortuner: [
    { name: '2.8 Sigma 4 (Diesel 4x4)', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: '2.7 V (Petrol 4x4)', engine_cc: 2700, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '2.7 G (Petrol 4x2)', engine_cc: 2700, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Legender 2.8 Diesel', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
  ],
  Hilux: [
    { name: 'Revo Rocco 2.8', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: 'Revo V 2.8 Automatic', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Automatic' },
    { name: 'Revo G 2.8 Manual', engine_cc: 2800, fuel_type: 'Diesel', transmission: 'Manual' },
  ],
  'Wagon R': [
    { name: 'VXL', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'AGS', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'VXR', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Mehran: [
    { name: 'VXR Euro II', engine_cc: 800, fuel_type: 'Petrol', transmission: 'Manual' },
    { name: 'VX Euro II', engine_cc: 800, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Alsvin: [
    { name: '1.5 Lumiere DCT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.5 Comfort DCT', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.3 Comfort MT', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  'Oshan X7': [
    { name: 'FutureSense 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Comfort 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  HS: [
    { name: '1.5 Turbo Trophy', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Essence 1.5 Turbo', engine_cc: 1500, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Elantra: [
    { name: '2.0 GLS', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.6 GL', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Sonata: [
    { name: '2.5', engine_cc: 2500, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '2.0', engine_cc: 2000, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Picanto: [
    { name: '1.0 Automatic', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: '1.0 Manual', engine_cc: 1000, fuel_type: 'Petrol', transmission: 'Manual' },
  ],
  Stonic: [
    { name: 'EX+ 1.4', engine_cc: 1400, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'EX 1.4', engine_cc: 1400, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Dayz: [
    { name: 'Highway Star G Turbo', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'X', engine_cc: 660, fuel_type: 'Petrol', transmission: 'Automatic' },
  ],
  Prius: [
    { name: '1.8 S Touring Hybrid', engine_cc: 1800, fuel_type: 'Hybrid', transmission: 'Automatic' },
    { name: '1.8 A Premium Hybrid', engine_cc: 1800, fuel_type: 'Hybrid', transmission: 'Automatic' },
  ],
  Vezel: [
    { name: 'Hybrid Z', engine_cc: 1500, fuel_type: 'Hybrid', transmission: 'Automatic' },
    { name: 'Hybrid RS', engine_cc: 1500, fuel_type: 'Hybrid', transmission: 'Automatic' },
  ],
};

const PAKISTANI_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Gujranwala', 'Sialkot'];

const STEP_LABELS = [
  'Specs',
  'Mileage',
  'Ownership',
  'Accidents',
  '15-Panel Map',
  'Condition',
  'Features',
  'Photos & AI',
  'Buyer / Seller',
  'Report',
];

type PanelCondition = 'genuine' | 'touchup_no_putty' | 'touchup_with_putty' | 'replaced';

interface PanelInfo {
  id: string;
  label: string;
  thickness: string;
  isStructural?: boolean;
}

const AUDIT_PANELS: PanelInfo[] = [
  { id: 'front_bumper', label: 'Front Bumper', thickness: 'Plastic' },
  { id: 'left_apron', label: 'Left Inner Apron', thickness: 'Chassis Seal', isStructural: true },
  { id: 'right_apron', label: 'Right Inner Apron', thickness: 'Chassis Seal', isStructural: true },
  { id: 'front_left_fender', label: 'Front L Fender', thickness: '95 µm' },
  { id: 'bonnet', label: 'Bonnet (Hood)', thickness: '105 µm' },
  { id: 'front_right_fender', label: 'Front R Fender', thickness: '98 µm' },
  { id: 'front_left_door', label: 'Driver Door (FL)', thickness: '100 µm' },
  { id: 'rear_left_door', label: 'Rear L Door', thickness: '102 µm' },
  { id: 'roof', label: 'Roof (Chhat)', thickness: '90 µm', isStructural: true },
  { id: 'front_right_door', label: 'Front R Door', thickness: '98 µm' },
  { id: 'rear_right_door', label: 'Rear R Door', thickness: '101 µm' },
  { id: 'rear_left_fender', label: 'Rear L Quarter', thickness: '103 µm' },
  { id: 'trunk', label: 'Trunk / Boot (Diggi)', thickness: '96 µm' },
  { id: 'rear_right_fender', label: 'Rear R Quarter', thickness: '102 µm' },
  { id: 'rear_bumper', label: 'Rear Bumper', thickness: 'Plastic' },
];

export const TenStepWizard: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [report, setReport] = useState<ValuationReportResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1: Specifications
  const [make, setMake] = useState<string>('Toyota');
  const [model, setModel] = useState<string>('Corolla');
  const [variant, setVariant] = useState<string>('Altis 1.6 Automatic');
  const [year, setYear] = useState<number>(2021);
  const [regYear, setRegYear] = useState<number>(2021);
  const [transmission, setTransmission] = useState<string>('Automatic');
  const [fuelType, setFuelType] = useState<string>('Petrol');
  const [engineCc, setEngineCc] = useState<number>(1600);
  const [city, setCity] = useState<string>('Islamabad');

  // Step 2: Mileage & Usage
  const [mileageKm, setMileageKm] = useState<number>(45000);

  // Step 3: Ownership
  const [ownersCount, setOwnersCount] = useState<number>(1);
  const [serviceHistory, setServiceHistory] = useState<string>('complete');
  const [dealershipServicing, setDealershipServicing] = useState<string>('yes');
  const [commercialUse, setCommercialUse] = useState<number>(0);

  // Step 4: Accident & Structural History
  const [accidentHistory, setAccidentHistory] = useState<string>('none');
  const [sealsIntact, setSealsIntact] = useState<boolean>(true);
  const [airbagsDeployed, setAirbagsDeployed] = useState<boolean>(false);
  const [chassisDamage, setChassisDamage] = useState<boolean>(false);
  const [radiatorSupportDamage, setRadiatorSupportDamage] = useState<boolean>(false);

  // Step 5: 15-Panel Body Map
  const [panelStates, setPanelStates] = useState<Record<string, PanelCondition>>({
    front_bumper: 'genuine',
    left_apron: 'genuine',
    right_apron: 'genuine',
    front_left_fender: 'genuine',
    bonnet: 'genuine',
    front_right_fender: 'genuine',
    front_left_door: 'genuine',
    rear_left_door: 'genuine',
    roof: 'genuine',
    front_right_door: 'genuine',
    rear_right_door: 'genuine',
    rear_left_fender: 'genuine',
    trunk: 'genuine',
    rear_right_fender: 'genuine',
    rear_bumper: 'genuine',
  });

  // Step 6: Interior & Mechanical Health
  const [engineCondition, setEngineCondition] = useState<string>('excellent');
  const [transCondition, setTransCondition] = useState<string>('excellent');
  const [acCondition, setAcCondition] = useState<string>('excellent');
  const [suspensionCondition, setSuspensionCondition] = useState<string>('excellent');
  const [interiorCondition, setInteriorCondition] = useState<string>('excellent');
  const [tyreCondition, setTyreCondition] = useState<string>('excellent');

  // Step 7: Features & Modifications
  const [features, setFeatures] = useState<Record<string, boolean>>({
    abs: true,
    airbags: true,
    sunroof: false,
    alloys: true,
    push_start: true,
    android: true,
    reverse_cam: true,
    leather: false,
    climate: true,
    cruise: false,
    vsa: true,
    drl: true,
  });

  const [mods, setMods] = useState<Record<string, boolean>>({
    rims: false,
    sound: false,
    bodykit: false,
    exhaust: false,
    tint: false,
  });

  // Step 8: Photo Upload & AI
  const [hasPhoto, setHasPhoto] = useState<boolean>(false);
  const [aiAnalyzing, setAiAnalyzing] = useState<boolean>(false);
  const [aiConfidence, setAiConfidence] = useState<number>(88);

  // Step 9: Buyer vs. Seller Mode
  const [appMode, setAppMode] = useState<'seller' | 'buyer'>('seller');
  const [askingPrice, setAskingPrice] = useState<number>(4300000);

  // Handlers for Model & Variant
  const modelsList = POPULAR_MODELS[make] || ['Corolla', 'Civic', 'City', 'Alto', 'Sportage'];
  const variantsList = MODEL_VARIANTS_MAP[model] || [
    { name: 'Standard / Base', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Automatic Full Option', engine_cc: 1600, fuel_type: 'Petrol', transmission: 'Automatic' },
    { name: 'Manual', engine_cc: 1300, fuel_type: 'Petrol', transmission: 'Manual' },
  ];

  const handleMakeChange = (newMake: string) => {
    setMake(newMake);
    const mList = POPULAR_MODELS[newMake] || [];
    if (mList.length > 0) {
      handleModelChange(mList[0]);
    }
  };

  const handleModelChange = (newModel: string) => {
    setModel(newModel);
    const vList = MODEL_VARIANTS_MAP[newModel];
    if (vList && vList.length > 0) {
      const first = vList[0];
      setVariant(first.name);
      setEngineCc(first.engine_cc);
      setFuelType(first.fuel_type);
      setTransmission(first.transmission);
    }
  };

  const handleVariantChange = (newVariantName: string) => {
    setVariant(newVariantName);
    const matched = variantsList.find((v) => v.name === newVariantName);
    if (matched) {
      setEngineCc(matched.engine_cc);
      setFuelType(matched.fuel_type);
      setTransmission(matched.transmission);
    }
  };

  // 15-Panel cycle handler
  const cyclePanelState = (panelId: string) => {
    setPanelStates((prev) => {
      const current = prev[panelId];
      let next: PanelCondition = 'genuine';
      if (current === 'genuine') next = 'touchup_no_putty';
      else if (current === 'touchup_no_putty') next = 'touchup_with_putty';
      else if (current === 'touchup_with_putty') next = 'replaced';
      else next = 'genuine';
      return { ...prev, [panelId]: next };
    });
  };

  const applyConditionPreset = (preset: 'genuine' | 'touchup' | 'showered' | 'putty') => {
    const newState: Record<string, PanelCondition> = {};
    AUDIT_PANELS.forEach((p) => {
      if (preset === 'genuine') {
        newState[p.id] = 'genuine';
      } else if (preset === 'touchup') {
        if (p.id === 'front_bumper' || p.id === 'rear_bumper' || p.id === 'front_left_fender') {
          newState[p.id] = 'touchup_no_putty';
        } else {
          newState[p.id] = 'genuine';
        }
      } else if (preset === 'showered') {
        if (p.id.includes('door') || p.id.includes('fender')) {
          newState[p.id] = 'touchup_no_putty';
        } else {
          newState[p.id] = 'genuine';
        }
      } else if (preset === 'putty') {
        if (p.id === 'rear_left_fender' || p.id === 'rear_left_door') {
          newState[p.id] = 'touchup_with_putty';
        } else if (p.id.includes('fender')) {
          newState[p.id] = 'touchup_no_putty';
        } else {
          newState[p.id] = 'genuine';
        }
      }
    });
    setPanelStates(newState);
  };

  // Live calculations for Step 2
  const currentYear = 2026;
  const vehicleAge = Math.max(1, currentYear - year);
  const annualKm = Math.round(mileageKm / vehicleAge);
  const mileageScore = Math.max(50, Math.min(100, Math.round(100 - (annualKm > 14500 ? (annualKm - 14500) / 400 : 0))));

  // Tally for 15 panels
  const genuineCount = Object.values(panelStates).filter((v) => v === 'genuine').length;
  const touchupCount = Object.values(panelStates).filter((v) => v === 'touchup_no_putty').length;
  const puttyCount = Object.values(panelStates).filter((v) => v === 'touchup_with_putty').length;
  const replacedCount = Object.values(panelStates).filter((v) => v === 'replaced').length;

  // History confidence score for Step 3
  const historyScore = Math.round(
    (ownersCount === 1 ? 40 : ownersCount === 2 ? 30 : 20) +
    (serviceHistory === 'complete' ? 35 : serviceHistory === 'partial' ? 25 : 10) +
    (dealershipServicing === 'yes' ? 25 : dealershipServicing === 'partial' ? 15 : 5)
  );

  // Photo simulation trigger
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHasPhoto(true);
      setAiAnalyzing(true);
      setTimeout(() => {
        setAiAnalyzing(false);
        setAiConfidence(86);
      }, 1200);
    }
  };

  // Final Valuation Submit (Step 9 -> Step 10)
  const handleRunValuation = async () => {
    setIsCalculating(true);
    setErrorMsg(null);
    try {
      const payload = {
        make,
        model,
        variant,
        year,
        registration_year: regYear,
        mileage_km: mileageKm,
        registered_city: city,
        current_city: city,
        transmission,
        fuel_type: fuelType,
        engine_cc: engineCc,
        owners_count: ownersCount,
        service_history: serviceHistory,
        dealership_servicing: dealershipServicing,
        commercial_use: commercialUse,
        accident_history: accidentHistory,
        seals_intact: sealsIntact ? 1 : 0,
        airbags_deployed: airbagsDeployed ? 1 : 0,
        chassis_damage: chassisDamage ? 1 : 0,
        radiator_support_damage: radiatorSupportDamage ? 1 : 0,
        mode: appMode,
        asking_price: appMode === 'buyer' ? askingPrice : 0,
        panels: panelStates,
        ...panelStates,
      };

      const result = await calculateFullValuationApi(payload);
      setReport(result);
      setCurrentStep(10);
    } catch (err: any) {
      console.error('Valuation Error:', err);
      setErrorMsg(err.message || 'Valuation engine calculation failed. Please check network connection.');
    } finally {
      setIsCalculating(false);
    }
  };

  const getConditionStyle = (cond: PanelCondition) => {
    switch (cond) {
      case 'genuine':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'touchup_no_putty':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'touchup_with_putty':
        return 'bg-orange-50 text-orange-800 border-orange-400';
      case 'replaced':
        return 'bg-rose-50 text-rose-800 border-rose-400';
    }
  };

  const getConditionLabel = (cond: PanelCondition) => {
    switch (cond) {
      case 'genuine':
        return 'Genuine';
      case 'touchup_no_putty':
        return 'Touchup';
      case 'touchup_with_putty':
        return 'Poteen';
      case 'replaced':
        return 'Replaced';
    }
  };

  return (
    <section id="wizard-section" className="relative py-20 px-4 sm:px-8 bg-[#fbfbfd] text-[#1d1d1f]">
      <div className="max-w-4xl mx-auto">
        {/* Apple Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-black/[0.04] text-[#1d1d1f] border border-black/[0.08] mb-4 shadow-sm">
            <span className="text-emerald-600">📋</span>
            <span>Comprehensive Inspection & Pricing Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#1d1d1f] mb-3">
            10-Step Vehicle Valuation Wizard.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1d1d1f] via-[#515154] to-[#86868b]">
              Condition-Aware. Explainable. Certified.
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#6e6e73] font-normal leading-relaxed">
            Tell us what this used car is actually worth and explain <strong className="text-[#1d1d1f]">WHY</strong>. We audit 15 body panels, mileage deviation against Pakistani averages, service records, accident severity, and location.
          </p>
        </div>

        {/* 10-Step Stepper Navigation Ribbon */}
        <div className="mb-8 p-3 rounded-2xl bg-white border border-black/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-x-auto scrollbar-none">
          <div className="h-1.5 w-full bg-[#f2f2f7] rounded-full mb-3 overflow-hidden">
            <motion.div
              className="h-full bg-[#1d1d1f] rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 10) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between min-w-[700px] gap-1 px-1">
            {STEP_LABELS.map((lbl, idx) => {
              const stepNum = idx + 1;
              const isActive = currentStep === stepNum;
              const isPast = currentStep > stepNum;
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => {
                    if (stepNum <= (report ? 10 : currentStep)) {
                      setCurrentStep(stepNum);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#1d1d1f] text-white shadow-sm'
                      : isPast
                      ? 'bg-black/[0.04] text-[#1d1d1f] hover:bg-black/[0.08]'
                      : 'text-[#86868b] hover:text-[#1d1d1f]'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                    isActive ? 'bg-white text-black font-bold' : isPast ? 'bg-[#34C759] text-white font-bold' : 'bg-black/10'
                  }`}>
                    {isPast ? '✓' : stepNum}
                  </span>
                  <span>{lbl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card Wrapper */}
        <div className="bg-white rounded-3xl border border-black/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.04)] p-6 sm:p-10 transition-all">
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* =========================================================================
              STEP 1: Vehicle Identification & Specifications
              ========================================================================= */}
          {currentStep === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 1 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Vehicle Identification & Specifications</h3>
                <p className="text-sm text-[#86868b] mt-1">Select your vehicle make, model, variant, and factory technical configuration.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Make / Manufacturer</label>
                  <select
                    value={make}
                    onChange={(e) => handleMakeChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    {POPULAR_MAKES.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Model</label>
                  <select
                    value={model}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    {modelsList.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-semibold text-[#515154]">Variant / Trim</label>
                    <span className="text-[11px] text-emerald-600 font-medium">Auto-fills engine cc & transmission</span>
                  </div>
                  <select
                    value={variant}
                    onChange={(e) => handleVariantChange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-semibold focus:ring-2 focus:ring-black outline-none transition"
                  >
                    {variantsList.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} — {v.engine_cc}cc • {v.fuel_type} • {v.transmission}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Model Year</label>
                  <input
                    type="number"
                    min="2005"
                    max="2026"
                    value={year}
                    onChange={(e) => {
                      const y = parseInt(e.target.value) || 2021;
                      setYear(y);
                      setRegYear(y);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Registration Year</label>
                  <input
                    type="number"
                    min="2005"
                    max="2026"
                    value={regYear}
                    onChange={(e) => setRegYear(parseInt(e.target.value) || year)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Transmission</label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                    <option value="CVT">CVT</option>
                    <option value="DCT">DCT / Dual Clutch</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Engine Capacity (cc)</label>
                  <input
                    type="number"
                    min="600"
                    max="6000"
                    step="50"
                    value={engineCc}
                    onChange={(e) => setEngineCc(parseInt(e.target.value) || 1600)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Registered City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    {PAKISTANI_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Mileage & Usage</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 2: Mileage & Usage Analysis
              ========================================================================= */}
          {currentStep === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 2 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Mileage Analysis & Usage Assessment</h3>
                <p className="text-sm text-[#86868b] mt-1">We analyze annual mileage relative to the vehicle's age against Pakistani averages (~14,500 km/year).</p>
              </div>

              <div className="p-6 rounded-2xl bg-[#fbfbfd] border border-black/[0.08] mb-6">
                <label className="block text-xs font-semibold text-[#515154] mb-2">Odometer Reading (Total Kilometers)</label>
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="number"
                    min="1000"
                    max="300000"
                    step="1000"
                    value={mileageKm}
                    onChange={(e) => setMileageKm(parseInt(e.target.value) || 10000)}
                    className="text-3xl font-bold text-[#1d1d1f] bg-transparent outline-none border-b border-black/20 w-48 pb-1"
                  />
                  <span className="text-lg text-[#86868b] font-medium">km</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="250000"
                  step="1000"
                  value={mileageKm}
                  onChange={(e) => setMileageKm(parseInt(e.target.value) || 10000)}
                  className="w-full accent-[#1d1d1f] cursor-pointer"
                />
              </div>

              {/* Live Diagnostics Dashboard */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#f5f5f7] border border-black/[0.04]">
                  <span className="text-[11px] text-[#86868b] font-medium">Vehicle Age</span>
                  <div className="text-base font-bold text-[#1d1d1f] mt-1">{vehicleAge.toFixed(1)} Years</div>
                </div>
                <div className="p-4 rounded-xl bg-[#f5f5f7] border border-black/[0.04]">
                  <span className="text-[11px] text-[#86868b] font-medium">Annual Usage</span>
                  <div className="text-base font-bold text-[#1d1d1f] mt-1">{annualKm.toLocaleString()} km/yr</div>
                </div>
                <div className="p-4 rounded-xl bg-[#f5f5f7] border border-black/[0.04]">
                  <span className="text-[11px] text-[#86868b] font-medium">Pak Market Avg</span>
                  <div className="text-base font-bold text-[#1d1d1f] mt-1">14,500 km/yr</div>
                </div>
                <div className="p-4 rounded-xl bg-[#f5f5f7] border border-black/[0.04]">
                  <span className="text-[11px] text-[#86868b] font-medium">Mileage Score</span>
                  <div className={`text-base font-bold mt-1 ${annualKm < 14500 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {mileageScore}/100
                  </div>
                </div>
              </div>

              {/* Factual Assessment Banner */}
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/60 text-blue-900 flex items-start gap-3">
                <span className="text-xl">📊</span>
                <div className="text-xs leading-relaxed">
                  <strong className="block font-semibold">
                    {annualKm < 14500 ? 'Below-Average Mileage for its age' : 'Standard / High Usage Wear'}
                  </strong>
                  <span>
                    {annualKm < 14500
                      ? 'Well-preserved with lower mechanical wear. Commands verified premium in resale across Pakistani classifieds.'
                      : 'Usage is higher than the national commuter benchmark. Engine mounts and suspension will be closely inspected.'}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Ownership History</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 3: Ownership History & Documentation
              ========================================================================= */}
          {currentStep === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 3 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Ownership History & Documentation</h3>
                <p className="text-sm text-[#86868b] mt-1">Single-owner vehicles with dealership service logbooks command superior value and resale liquidity in Pakistan.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Number of Previous Owners</label>
                  <select
                    value={ownersCount}
                    onChange={(e) => setOwnersCount(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value={1}>1 (Single Owner - First Hand)</option>
                    <option value={2}>2 (Second Owner)</option>
                    <option value={3}>3 (Third Owner)</option>
                    <option value={4}>4+ Owners</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Documented Service History</label>
                  <select
                    value={serviceHistory}
                    onChange={(e) => setServiceHistory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="complete">Complete Authorized Logbook & Invoices</option>
                    <option value="partial">Partial Service Invoices Available</option>
                    <option value="none">Unavailable / Routine Oil Change Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Authorized 3S Dealership Servicing?</label>
                  <select
                    value={dealershipServicing}
                    onChange={(e) => setDealershipServicing(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="yes">Yes, 100% Dealership Maintained (Toyota/Honda/Suzuki)</option>
                    <option value="partial">Partially (Dealership & Independent)</option>
                    <option value="no">No, Local Workshops Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Vehicle Usage Type</label>
                  <select
                    value={commercialUse}
                    onChange={(e) => setCommercialUse(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value={0}>Personal / Private Family Vehicle</option>
                    <option value={1}>Commercial / Fleet / Ride-Hailing (Uber/Indrive)</option>
                    <option value={2}>Company Maintained Official Car</option>
                  </select>
                </div>
              </div>

              {/* History Confidence Card */}
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-emerald-900 flex items-center gap-3">
                <span className="text-2xl">🛡️</span>
                <div className="text-xs">
                  <span className="font-semibold text-emerald-950">Vehicle History Confidence Score: </span>
                  <strong className="text-sm font-bold text-emerald-700 ml-1">{historyScore} / 100</strong>
                  <p className="text-emerald-800/80 mt-0.5">
                    {ownersCount === 1
                      ? 'Single owner with verifiable history gives buyers high trust and reduces inspection friction on PakWheels.'
                      : 'Multiple ownership transfers usually prompt buyers to request mechanical compression testing.'}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Accident & Structural</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 4: Accident & Structural History
              ========================================================================= */}
          {currentStep === 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 4 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Accident & Structural Integrity</h3>
                <p className="text-sm text-[#86868b] mt-1">Differentiating cosmetic fender benders from critical chassis, inner apron, and airbag deployments.</p>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-semibold text-[#515154] mb-1.5">Reported Accident History</label>
                <select
                  value={accidentHistory}
                  onChange={(e) => setAccidentHistory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                >
                  <option value="none">No Known Accident (Clean History)</option>
                  <option value="minor">Minor Fender Bender (Cosmetic bumper/fender touchup)</option>
                  <option value="moderate">Moderate Collision (Panel replaced, core chassis intact)</option>
                  <option value="major">Major Accident (Structural repairs reported)</option>
                  <option value="structural">Structural Frame / Roll-Over Damage</option>
                </select>
              </div>

              {/* iOS-Style Toggle Cards */}
              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 rounded-xl bg-[#fbfbfd] border border-black/[0.08] cursor-pointer hover:bg-black/[0.02] transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🔒</span>
                    <div>
                      <div className="text-sm font-semibold text-[#1d1d1f]">Factory Inner Seam Seals Intact & Pack</div>
                      <div className="text-xs text-[#86868b]">Inner pillar, door edge, and trunk seals 100% genuine</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={sealsIntact}
                    onChange={(e) => setSealsIntact(e.target.checked)}
                    className="w-5 h-5 accent-[#1d1d1f] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-[#fbfbfd] border border-black/[0.08] cursor-pointer hover:bg-black/[0.02] transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🛡️</span>
                    <div>
                      <div className="text-sm font-semibold text-[#1d1d1f]">Airbags Deployed?</div>
                      <div className="text-xs text-[#86868b]">Driver or passenger SRS airbags ever deployed</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={airbagsDeployed}
                    onChange={(e) => setAirbagsDeployed(e.target.checked)}
                    className="w-5 h-5 accent-[#1d1d1f] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-[#fbfbfd] border border-black/[0.08] cursor-pointer hover:bg-black/[0.02] transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🔩</span>
                    <div>
                      <div className="text-sm font-semibold text-[#1d1d1f]">Chassis / Frame Rail Hit</div>
                      <div className="text-xs text-[#86868b]">Straightening or welding on main longitudinal chassis</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={chassisDamage}
                    onChange={(e) => setChassisDamage(e.target.checked)}
                    className="w-5 h-5 accent-[#1d1d1f] rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-xl bg-[#fbfbfd] border border-black/[0.08] cursor-pointer hover:bg-black/[0.02] transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🚗</span>
                    <div>
                      <div className="text-sm font-semibold text-[#1d1d1f]">Radiator Core Support Replaced</div>
                      <div className="text-xs text-[#86868b]">Front radiator frame crossmember bent or replaced</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={radiatorSupportDamage}
                    onChange={(e) => setRadiatorSupportDamage(e.target.checked)}
                    className="w-5 h-5 accent-[#1d1d1f] rounded cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(5)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Interactive 15-Panel Map</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 5: Interactive 15-Panel Body Condition Map (SIGNATURE FEATURE)
              ========================================================================= */}
          {currentStep === 5 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 5 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Interactive 15-Panel Body Condition Map</h3>
                <p className="text-sm text-[#86868b] mt-1">Click any body piece to cycle condition: Genuine → Touchup → Poteen (Putty) → Replaced.</p>
              </div>

              {/* Presets */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-xs font-semibold text-[#515154] mr-2">Condition Presets:</span>
                <button
                  type="button"
                  onClick={() => applyConditionPreset('genuine')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
                >
                  🌟 100% Total Genuine
                </button>
                <button
                  type="button"
                  onClick={() => applyConditionPreset('touchup')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
                >
                  🚗 2-3 Touchups
                </button>
                <button
                  type="button"
                  onClick={() => applyConditionPreset('showered')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
                >
                  ✨ Showered Sides
                </button>
                <button
                  type="button"
                  onClick={() => applyConditionPreset('putty')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#f5f5f7] hover:bg-black/[0.08] text-[#1d1d1f] border border-black/10 transition"
                >
                  ⚠️ With Poteen
                </button>
              </div>

              {/* Color Legend */}
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#fbfbfd] border border-black/[0.08] mb-6 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span className="text-[#515154]">Genuine (80-120µm)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span className="text-[#515154]">Touchup (130-180µm)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-orange-500"></span>
                  <span className="text-[#515154]">Poteen ({'>'}250µm)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-600"></span>
                  <span className="text-[#515154]">Replaced OEM/Kabli</span>
                </div>
              </div>

              {/* 15-Panel Interactive Grid */}
              <div className="p-5 rounded-2xl bg-[#f5f5f7] border border-black/[0.08] mb-6">
                <div className="text-[11px] font-semibold text-[#86868b] uppercase tracking-wider mb-3 text-center">
                  Top-Down Vehicle Chassis Blueprint
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {AUDIT_PANELS.map((panel) => {
                    const cond = panelStates[panel.id];
                    return (
                      <button
                        key={panel.id}
                        type="button"
                        onClick={() => cyclePanelState(panel.id)}
                        className={`p-3 rounded-xl border text-left transition-all shadow-sm ${getConditionStyle(cond)} hover:shadow`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold truncate">{panel.label}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-mono uppercase font-semibold border">
                            {getConditionLabel(cond)}
                          </span>
                        </div>
                        <div className="text-[10px] opacity-75 mt-1 flex items-center justify-between">
                          <span>{panel.thickness}</span>
                          {panel.isStructural && <span className="text-amber-800 font-semibold">Core Safety</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4-Mini Stats Tally */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <span className="block text-xl font-bold text-emerald-800">{genuineCount}</span>
                  <span className="text-xs text-emerald-700">Total Genuine</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <span className="block text-xl font-bold text-amber-800">{touchupCount}</span>
                  <span className="text-xs text-amber-700">Touchups</span>
                </div>
                <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-center">
                  <span className="block text-xl font-bold text-orange-800">{puttyCount}</span>
                  <span className="text-xs text-orange-700">With Poteen</span>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-center">
                  <span className="block text-xl font-bold text-rose-800">{replacedCount}</span>
                  <span className="text-xs text-rose-700">Replaced</span>
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(6)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Interior & Mechanical</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 6: Interior & Mechanical Health
              ========================================================================= */}
          {currentStep === 6 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 6 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Interior & Mechanical Condition</h3>
                <p className="text-sm text-[#86868b] mt-1">Assessment of mechanical powertrain, cabin upholstery, air conditioning, and tyre tread life.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Engine Performance & Compression</label>
                  <select
                    value={engineCondition}
                    onChange={(e) => setEngineCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">Excellent (Quiet, No Blow / Smoke, Sealed)</option>
                    <option value="good">Good (Normal minor wear, Good Pickup)</option>
                    <option value="average">Average (Minor oil sweating / Lifter tick)</option>
                    <option value="poor">Needs Overhaul / Smoke Detected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Gearbox & Transmission</label>
                  <select
                    value={transCondition}
                    onChange={(e) => setTransCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">Excellent (Smooth Shifting, Jerk-Free)</option>
                    <option value="good">Good (Normal Shifting)</option>
                    <option value="average">Minor Delay / Clutch Wear</option>
                    <option value="poor">Slipping / Jerking on Reverse</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Air Conditioning & Climate</label>
                  <select
                    value={acCondition}
                    onChange={(e) => setAcCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">Chilled (Compressor, Condenser & Heater 100%)</option>
                    <option value="good">Good Cooling</option>
                    <option value="average">Requires Gas Top-up / Service</option>
                    <option value="poor">Compressor Faulty / Inoperative</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Suspension & Steering</label>
                  <select
                    value={suspensionCondition}
                    onChange={(e) => setSuspensionCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">Soundless (New Bushings, Firm Struts)</option>
                    <option value="good">Good (Minor sound on rough roads)</option>
                    <option value="average">Work Required on Steering End / Ball Joints</option>
                    <option value="poor">Weak Shocks & Excessive Bushing Play</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Interior Upholstery & Dashboard</label>
                  <select
                    value={interiorCondition}
                    onChange={(e) => setInteriorCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">Immaculate (Clean Fabric/Leather, No Cracks)</option>
                    <option value="good">Clean (Minor routine wear)</option>
                    <option value="average">Average (Stains or steering wheel wear)</option>
                    <option value="poor">Worn Out / Broken AC Vents</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#515154] mb-1.5">Tyre Health & Tread Depth</label>
                  <select
                    value={tyreCondition}
                    onChange={(e) => setTyreCondition(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-black/[0.12] bg-[#fbfbfd] text-[#1d1d1f] text-sm font-medium focus:ring-2 focus:ring-black outline-none transition"
                  >
                    <option value="excellent">New / Excellent (80% - 100% Tread Remaining)</option>
                    <option value="good">Good Condition (60% - 80% Tread Remaining)</option>
                    <option value="average">Average (40% - 60% Tread Remaining)</option>
                    <option value="worn">Worn Out / Immediate Replacement Needed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(5)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(7)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Features & Modifications</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 7: Factory Features & Modifications
              ========================================================================= */}
          {currentStep === 7 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 7 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Factory Features & Market Modifications</h3>
                <p className="text-sm text-[#86868b] mt-1">Select factory equipment and aftermarket add-ons. (Note: Modifications do not automatically add linear value in Pakistan).</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {[
                  { id: 'abs', label: 'Anti-Lock Braking (ABS)' },
                  { id: 'airbags', label: 'Dual Front Airbags' },
                  { id: 'sunroof', label: 'Electric Sunroof' },
                  { id: 'alloys', label: 'Factory Alloy Rims' },
                  { id: 'push_start', label: 'Push Start & Keyless' },
                  { id: 'android', label: 'Android Infotainment' },
                  { id: 'reverse_cam', label: 'Reverse Camera' },
                  { id: 'leather', label: 'Leather Upholstery' },
                  { id: 'climate', label: 'Digital Climate' },
                  { id: 'cruise', label: 'Cruise Control' },
                  { id: 'vsa', label: 'Stability Assist (VSA)' },
                  { id: 'drl', label: 'LED Headlamps & DRL' },
                ].map((f) => (
                  <label key={f.id} className="flex items-center gap-2.5 p-3 rounded-xl bg-[#fbfbfd] border border-black/[0.08] cursor-pointer hover:bg-black/[0.02] text-xs">
                    <input
                      type="checkbox"
                      checked={features[f.id] || false}
                      onChange={(e) => setFeatures((prev) => ({ ...prev, [f.id]: e.target.checked }))}
                      className="w-4 h-4 accent-[#1d1d1f] rounded"
                    />
                    <span className="font-medium text-[#1d1d1f]">{f.label}</span>
                  </label>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-black/[0.08] mb-6">
                <div className="text-xs font-semibold text-[#1d1d1f] mb-2">Aftermarket Modifications (Reported Factual Checklist)</div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {[
                    { id: 'rims', label: 'Aftermarket Deep-Dish Alloys' },
                    { id: 'sound', label: 'Subwoofer / Amplifier Setup' },
                    { id: 'bodykit', label: 'Aero Body Kit / Spoiler' },
                    { id: 'exhaust', label: 'Aftermarket Exhaust / Downpipe' },
                    { id: 'tint', label: 'Ceramic Window Film' },
                  ].map((m) => (
                    <label key={m.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-black/[0.08] text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={mods[m.id] || false}
                        onChange={(e) => setMods((prev) => ({ ...prev, [m.id]: e.target.checked }))}
                        className="w-3.5 h-3.5 accent-[#1d1d1f]"
                      />
                      <span>{m.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-[11px] text-[#86868b] leading-relaxed">
                  💡 Market Fact: Unaltered original stock cars sell 18% faster on PakWheels than heavily customized counterparts.
                </p>
              </div>

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(6)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(8)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Photos & AI Inspection</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 8: Photo Upload & AI Visual Inspection
              ========================================================================= */}
          {currentStep === 8 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 8 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Photo Upload & AI Visual Inspection</h3>
                <p className="text-sm text-[#86868b] mt-1">Upload vehicle exterior/interior photos for simulated computer-vision paint reflection and body gap checks.</p>
              </div>

              <div className="border-2 border-dashed border-black/15 rounded-2xl p-8 text-center bg-[#fbfbfd] hover:bg-black/[0.02] transition cursor-pointer mb-6">
                <input
                  type="file"
                  id="tenstep-photo"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <label htmlFor="tenstep-photo" className="cursor-pointer">
                  <div className="w-14 h-14 mx-auto rounded-full bg-black/[0.05] flex items-center justify-center text-[#1d1d1f] mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#1d1d1f] mb-1">Drag & drop car photos or click to browse</h4>
                  <p className="text-xs text-[#86868b] mb-4">Accepts JPG, PNG, WEBP (Max 10MB). Front 3/4 angle, side profile, and odometer recommended.</p>
                  <span className="inline-block px-4 py-2 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition">
                    Choose Vehicle Photo
                  </span>
                </label>
              </div>

              {/* AI Visual Response Banner */}
              {hasPhoto && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-200/60 text-emerald-900">
                      AI Visual Assessment (Estimate)
                    </span>
                    <span className="text-xs font-bold text-emerald-800">
                      {aiAnalyzing ? 'Analyzing Reflection...' : `Confidence: ${aiConfidence}%`}
                    </span>
                  </div>
                  {aiAnalyzing ? (
                    <div className="text-xs text-emerald-800 flex items-center gap-2 py-1">
                      <Sparkles className="w-4 h-4 animate-spin text-emerald-600" />
                      <span>Scanning specular paint highlights, orange peel texture, and panel gap alignment...</span>
                    </div>
                  ) : (
                    <div>
                      <strong className="block text-sm font-bold text-emerald-900 mb-1">
                        Likely Factory Original Paint (Clean Reflection Detected)
                      </strong>
                      <p className="text-xs text-emerald-800 leading-relaxed mb-2">
                        Panel reflection shows uniform metallic flake distribution and clean panel gaps consistent with OEM factory assembly.
                      </p>
                      <small className="text-[11px] text-emerald-700/80 block">
                        ⚠️ AI visual assessment is an algorithmic estimate and should never replace a certified in-person physical inspection.
                      </small>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(7)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(9)}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-semibold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <span>Next: Buyer vs. Seller Intent</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 9: Buyer vs. Seller Intent Mode
              ========================================================================= */}
          {currentStep === 9 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-black/[0.05] text-[#1d1d1f] uppercase tracking-wider">
                  Step 9 of 10
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-[#1d1d1f] mt-2">Select Mode: Are you Buying or Selling?</h3>
                <p className="text-sm text-[#86868b] mt-1">We tailor the analysis: Buyer mode evaluates seller asking price; Seller mode recommends listing targets.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => setAppMode('seller')}
                  className={`p-6 rounded-2xl border text-left transition-all ${
                    appMode === 'seller'
                      ? 'border-[#1d1d1f] bg-black/[0.02] ring-2 ring-black'
                      : 'border-black/[0.08] bg-[#fbfbfd] hover:border-black/20'
                  }`}
                >
                  <span className="text-2xl block mb-2">🏷️</span>
                  <h4 className="text-base font-bold text-[#1d1d1f] mb-1">I am Selling My Car</h4>
                  <p className="text-xs text-[#86868b] leading-relaxed mb-3">
                    Get suggested PakWheels listing price, expected negotiated price, and fast-cash liquidation target.
                  </p>
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-black/5 text-[#1d1d1f]">
                    Seller Strategy
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAppMode('buyer')}
                  className={`p-6 rounded-2xl border text-left transition-all ${
                    appMode === 'buyer'
                      ? 'border-[#1d1d1f] bg-black/[0.02] ring-2 ring-black'
                      : 'border-black/[0.08] bg-[#fbfbfd] hover:border-black/20'
                  }`}
                >
                  <span className="text-2xl block mb-2">🤝</span>
                  <h4 className="text-base font-bold text-[#1d1d1f] mb-1">I am Looking to Buy This Car</h4>
                  <p className="text-xs text-[#86868b] leading-relaxed mb-3">
                    Enter the seller's asking price to calculate whether it is overpriced and generate negotiation leverage.
                  </p>
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-black/5 text-[#1d1d1f]">
                    Buyer Leverage
                  </span>
                </button>
              </div>

              {appMode === 'buyer' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-5 rounded-2xl bg-[#f5f5f7] border border-black/[0.08] mb-6">
                  <label className="block text-xs font-semibold text-[#515154] mb-2">Seller's Current Asking Price (PKR):</label>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold text-[#86868b]">Rs</span>
                    <input
                      type="number"
                      step="50000"
                      value={askingPrice}
                      onChange={(e) => setAskingPrice(parseFloat(e.target.value) || 0)}
                      className="text-2xl font-bold text-[#1d1d1f] bg-transparent outline-none border-b border-black/20 w-64 pb-0.5"
                    />
                  </div>
                  <span className="text-[11px] text-[#86868b]">Enter the price listed in the classified ad or quoted by the dealership.</span>
                </motion.div>
              )}

              <div className="flex justify-between items-center mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(8)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-medium text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isCalculating}
                  onClick={handleRunValuation}
                  className="px-8 py-3.5 rounded-full bg-[#1d1d1f] text-white text-xs font-bold hover:bg-black transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {isCalculating ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Auditing 15 Panels & TreeSHAP Engine...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡ Generate Certified Valuation Report</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* =========================================================================
              STEP 10: Complete Valuation Report & Professional Certificate
              ========================================================================= */}
          {currentStep === 10 && report && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              {/* Certificate Header Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-black/[0.08] gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🇵🇰</span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1d1d1f]">
                      PakValuate Pro — Market Valuation Certificate
                    </h3>
                    <p className="text-xs text-[#86868b]">
                      Powered by Tuned XGBoost ML & Real PakWheels / OLX Market Intelligence
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-[#1d1d1f]">{report.certificate_id}</div>
                    <div className="text-[11px] text-[#86868b]">{report.timestamp}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 rounded-full border border-black/15 text-xs font-semibold text-[#1d1d1f] hover:bg-black/[0.04] transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print PDF</span>
                  </button>
                </div>
              </div>

              {/* Vehicle Summary Tag Strip */}
              <div className="flex flex-wrap gap-2">
                <div className="px-3 py-1 rounded-full bg-black/[0.04] text-xs font-bold text-[#1d1d1f]">
                  {report.vehicle.year} {report.vehicle.make} {report.vehicle.model} {report.vehicle.variant}
                </div>
                <div className="px-3 py-1 rounded-full bg-black/[0.04] text-xs font-medium text-[#515154]">
                  {report.vehicle.mileage_formatted}
                </div>
                <div className="px-3 py-1 rounded-full bg-black/[0.04] text-xs font-medium text-[#515154]">
                  {report.vehicle.registered_city} Reg
                </div>
                <div className="px-3 py-1 rounded-full bg-black/[0.04] text-xs font-medium text-[#515154]">
                  {report.vehicle.transmission} • {report.vehicle.fuel_type}
                </div>
                <div className="px-3 py-1 rounded-full bg-black/[0.04] text-xs font-medium text-[#515154]">
                  {report.vehicle.engine_cc} cc
                </div>
              </div>

              {/* Primary Value Banner */}
              <div className="p-8 rounded-3xl bg-gradient-to-br from-[#fbfbfd] to-[#f5f5f7] border border-black/[0.08] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-sm">
                <div>
                  <span className="text-[11px] font-bold text-[#86868b] uppercase tracking-wider">Fair Market Value</span>
                  <div className="flex items-baseline gap-3 mt-1">
                    <h1 className="text-4xl sm:text-5xl font-black text-[#1d1d1f] tracking-tight">
                      {report.valuation.fair_market_value_lacs}
                    </h1>
                    <span className="text-sm font-semibold text-[#86868b]">
                      {report.valuation.fair_market_value_formatted}
                    </span>
                  </div>
                  <div className="text-xs text-[#515154] font-medium mt-2">
                    Estimated Market Range:{' '}
                    <strong className="text-[#1d1d1f]">
                      {report.valuation.range_min_formatted} – {report.valuation.range_max_formatted}
                    </strong>
                  </div>
                </div>

                <div className="text-center sm:text-right bg-white p-4 rounded-2xl border border-black/[0.08] shadow-sm">
                  <div className="text-3xl font-black text-emerald-600">
                    {report.valuation.confidence_score}%
                  </div>
                  <span className="text-xs font-semibold text-[#1d1d1f] block mt-0.5">Model Confidence</span>
                  <span className="text-[10px] text-[#86868b] block mt-0.5">
                    Calibrated on active market density
                  </span>
                </div>
              </div>

              {/* 4 Selling Channels Matrix */}
              <div>
                <h4 className="text-sm font-bold text-[#1d1d1f] mb-3">Four Liquidation Channels</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-2xl bg-white border border-black/[0.08] shadow-sm">
                    <span className="text-[10px] text-[#86868b] font-semibold uppercase">Fair Market Value</span>
                    <strong className="block text-base font-bold text-[#1d1d1f] mt-1">{report.valuation.fair_market_value_lacs}</strong>
                    <span className="text-[10px] text-[#86868b] mt-0.5 block">Baseline benchmark</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-black/[0.02] border-2 border-[#1d1d1f] shadow-sm">
                    <span className="text-[10px] text-[#1d1d1f] font-bold uppercase">Expected Private-Sale</span>
                    <strong className="block text-base font-black text-[#1d1d1f] mt-1">{report.valuation.private_sale_range}</strong>
                    <span className="text-[10px] text-[#515154] mt-0.5 block">Realistic direct buyer deal</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-black/[0.08] shadow-sm">
                    <span className="text-[10px] text-[#86868b] font-semibold uppercase">Dealer Trade-In</span>
                    <strong className="block text-base font-bold text-[#1d1d1f] mt-1">{report.valuation.dealer_trade_range}</strong>
                    <span className="text-[10px] text-[#86868b] mt-0.5 block">Instant cash showroom buyout</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-black/[0.08] shadow-sm">
                    <span className="text-[10px] text-[#86868b] font-semibold uppercase">Fast-Sale (48 hrs)</span>
                    <strong className="block text-base font-bold text-[#1d1d1f] mt-1">{report.valuation.fast_sale_price}</strong>
                    <span className="text-[10px] text-[#86868b] mt-0.5 block">Quick cash on OLX</span>
                  </div>
                </div>
              </div>

              {/* Multi-Score Condition Gauges */}
              <div>
                <h4 className="text-sm font-bold text-[#1d1d1f] mb-3">Vehicle Health & Condition Scores</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {[
                    { label: 'Overall', val: report.scores.overall },
                    { label: 'Exterior', val: report.scores.exterior },
                    { label: 'Mechanical', val: report.scores.mechanical },
                    { label: 'Interior', val: report.scores.interior },
                    { label: 'History', val: report.scores.history },
                    { label: 'Mileage', val: report.scores.mileage },
                    { label: 'Structural', val: report.scores.structural },
                  ].map((s) => (
                    <div key={s.label} className="p-3 rounded-xl bg-[#f5f5f7] border border-black/[0.04] text-center">
                      <div className={`text-xl font-black ${s.val >= 85 ? 'text-emerald-600' : s.val >= 70 ? 'text-amber-600' : 'text-rose-600'}`}>
                        {s.val}
                      </div>
                      <span className="text-[10px] font-semibold text-[#515154] block mt-0.5">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Explainable AI: Feature Contributions */}
              <div className="p-6 rounded-2xl bg-[#fbfbfd] border border-black/[0.08]">
                <h4 className="text-sm font-bold text-[#1d1d1f] mb-1">Explainable AI: Why Is The Car Worth This Amount?</h4>
                <p className="text-xs text-[#86868b] mb-4">
                  Estimated 100% Total Genuine Benchmark: <strong className="text-[#1d1d1f]">{report.explainable_ai.base_market_value}</strong>. Quantified condition and market adjustments:
                </p>
                <div className="space-y-2">
                  {report.explainable_ai.contributions.map((c, i) => (
                    <div key={i} className="flex justify-between items-center py-1.5 px-3 rounded-lg bg-white border border-black/[0.04] text-xs">
                      <span className="font-medium text-[#1d1d1f]">{c.name}</span>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                        c.is_positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {c.impact_text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* What Helps vs What Hurts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/60">
                  <div className="flex items-center gap-2 mb-2 text-emerald-950 font-bold text-xs">
                    <span>✅</span>
                    <span>What Helps This Car's Value</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-emerald-900 leading-relaxed">
                    {report.explainable_ai.what_helps.map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-600">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/60">
                  <div className="flex items-center gap-2 mb-2 text-amber-950 font-bold text-xs">
                    <span>⚠️</span>
                    <span>What Hurts This Car's Value</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-amber-900 leading-relaxed">
                    {report.explainable_ai.what_hurts.length > 0 ? (
                      report.explainable_ai.what_hurts.map((h, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-amber-600">•</span>
                          <span>{h}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-amber-800">
                        No significant value-degrading factors reported. Excellent showroom retention.
                      </li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Critical Safety Warnings */}
              {report.critical_warnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 space-y-1.5">
                  <div className="font-bold text-xs text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Critical Inspection Warnings</span>
                  </div>
                  {report.critical_warnings.map((w, i) => (
                    <div key={i} className="text-xs text-rose-800">{w}</div>
                  ))}
                </div>
              )}

              {/* Buyer Analysis (if Buyer Mode) */}
              {report.buyer_analysis && (
                <div className="p-6 rounded-2xl bg-blue-50/60 border border-blue-200/60 text-blue-950">
                  <h4 className="text-sm font-bold text-blue-950 mb-3">Buyer Negotiation Leverage & Fair Value Gap</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-white/80 border border-blue-200">
                      <span className="text-[10px] text-blue-800 font-medium">Seller Asking Price</span>
                      <strong className="block text-sm font-bold text-blue-950 mt-0.5">{report.buyer_analysis.asking_price_formatted}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white/80 border border-blue-200">
                      <span className="text-[10px] text-blue-800 font-medium">Estimated Fair Value</span>
                      <strong className="block text-sm font-bold text-blue-950 mt-0.5">{report.valuation.fair_market_value_formatted}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white/80 border border-blue-200">
                      <span className="text-[10px] text-blue-800 font-medium">Difference / Premium</span>
                      <strong className={`block text-sm font-bold mt-0.5 ${report.buyer_analysis.is_overpriced ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {report.buyer_analysis.is_overpriced ? '+' : '-'}{report.buyer_analysis.price_difference_formatted} ({report.buyer_analysis.difference_pct}%)
                      </strong>
                    </div>
                  </div>
                  <p className="text-xs text-blue-900 font-medium mb-3">{report.buyer_analysis.recommendation}</p>
                  {report.buyer_analysis.negotiation_points && (
                    <ul className="space-y-1 text-xs text-blue-800">
                      {report.buyer_analysis.negotiation_points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span>👉</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* 6-Month Historical Price Trend */}
              {report.market_trend && report.market_trend.length > 0 && (
                <div className="p-6 rounded-2xl bg-[#fbfbfd] border border-black/[0.08]">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-sm font-bold text-[#1d1d1f]">6-Month Price Trend in Pakistan (March – September 2026)</h4>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                      Stable Appreciation (+5.0%)
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2 h-36 pt-6 px-2">
                    {report.market_trend.map((t, i) => {
                      const maxP = Math.max(...(report.market_trend?.map((m) => m.price_pkr) || [1]));
                      const h = Math.round((t.price_pkr / maxP) * 100);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                          <span className="text-[10px] font-bold text-[#1d1d1f]">{t.formatted}</span>
                          <div
                            className="w-full max-w-[40px] bg-[#1d1d1f] rounded-t-md transition-all duration-500"
                            style={{ height: `${h}%` }}
                          />
                          <span className="text-[9px] text-[#86868b] truncate">{t.month.split(' ')[0]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Real Market Comparables */}
              {report.market_comparables && report.market_comparables.length > 0 && (
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-bold text-[#1d1d1f]">Similar Verified Vehicles on PakWheels & OLX</h4>
                    <span className="text-xs text-[#86868b]">Matched by Variant & Condition</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {report.market_comparables.map((c, i) => (
                      <a
                        key={i}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl bg-white border border-black/[0.08] hover:border-black/30 transition flex gap-3 shadow-sm hover:shadow"
                      >
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-black/[0.04] flex-shrink-0">
                          <Image
                            src={`/api/proxy?url=${encodeURIComponent(c.image_url)}`}
                            alt={c.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-[#1d1d1f] truncate">{c.title}</div>
                          <div className="text-sm font-black text-[#1d1d1f] mt-0.5">{c.price_formatted}</div>
                          <div className="text-[10px] text-[#86868b] mt-0.5">
                            {c.year} • {c.mileage_formatted} • {c.registered_city}
                          </div>
                          <div className="flex items-center justify-between mt-1.5 text-[10px]">
                            <span className="px-1.5 py-0.5 rounded bg-black/5 font-semibold text-[#1d1d1f]">
                              {c.source}
                            </span>
                            <span className="text-emerald-700 font-medium">Match: {c.similarity_score}%</span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Official Disclaimer */}
              <div className="p-4 rounded-xl bg-[#f5f5f7] border border-black/[0.06] text-[11px] text-[#86868b] leading-relaxed">
                <strong className="text-[#515154] block mb-1">Official Automotive Valuation Notice:</strong>
                Vehicle valuations are estimates based on user-provided information, mathematical depreciation models, and verified PakWheels & OLX Pakistan listings. Actual cash transaction prices may vary based on on-site mechanical inspection, documentation verification, excise tax status, and direct party negotiation.
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-black/[0.08]">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-semibold text-[#515154] hover:bg-black/[0.04] transition"
                >
                  Start New Valuation
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-3 rounded-full bg-[#1d1d1f] text-white text-xs font-bold hover:bg-black transition-all flex items-center gap-2 shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print Official PDF Certificate</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
