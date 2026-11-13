import { create } from 'zustand';
import { fetchDynamicCarImage, predictPriceApi, fetchSimilarListingsApi, type SimilarListing } from './api';

export type ConditionType = 'Genuine' | 'Touch-up' | 'Poteen' | 'Replaced';

export const INITIAL_PANELS: Record<string, ConditionType> = {
  front_bumper: 'Genuine',
  hood: 'Genuine',
  front_left_fender: 'Genuine',
  front_right_fender: 'Genuine',
  left_pillar: 'Genuine',
  right_pillar: 'Genuine',
  front_left_door: 'Genuine',
  rear_left_door: 'Genuine',
  front_right_door: 'Genuine',
  rear_right_door: 'Genuine',
  roof: 'Genuine',
  rear_left_fender: 'Genuine',
  rear_right_fender: 'Genuine',
  trunk: 'Genuine',
  rear_bumper: 'Genuine',
};

export interface ValuationState {
  make: string;
  model: string;
  variant: string;
  year: number;
  mileage: number;
  engine_cc: number;
  fuel_type: string;
  transmission: string;
  city: string;
  carImageUrl: string | null;
  panelConditions: Record<string, ConditionType>;
  predictedPrice: number | null;
  lowerBound: number | null;
  upperBound: number | null;
  totalGenuinePrice: number | null;
  conditionDepreciation: number | null;
  similarListings: SimilarListing[];
  isLoading: boolean;
  isLoadingSimilar: boolean;
  error: string | null;
  currentStep: number;

  setField: (field: keyof ValuationState, value: any) => void;
  setPanelCondition: (panelId: string, condition: ConditionType | string) => void;
  fetchDynamicImage: (make: string, model: string) => Promise<void>;
  submitValuation: () => Promise<void>;
  reset: () => void;
  nextStep: () => void;
  prevStep: () => void;
}

export const useValuationStore = create<ValuationState>((set, get) => ({
  make: 'Toyota',
  model: 'Corolla',
  variant: 'Altis Grande 1.8 CVT',
  year: 2021,
  mileage: 42000,
  engine_cc: 1800,
  fuel_type: 'Petrol',
  transmission: 'Automatic',
  city: 'Lahore',
  carImageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=85&w=1920&auto=format&fit=crop',
  panelConditions: { ...INITIAL_PANELS },
  predictedPrice: null,
  lowerBound: null,
  upperBound: null,
  totalGenuinePrice: null,
  conditionDepreciation: null,
  similarListings: [],
  isLoading: false,
  isLoadingSimilar: false,
  error: null,
  currentStep: 1,

  setField: (field, value) => {
    set({ [field]: value } as any);
  },

  setPanelCondition: (panelId, condition) => {
    set((state) => ({
      panelConditions: {
        ...state.panelConditions,
        [panelId]: condition as ConditionType,
      },
    }));
  },

  fetchDynamicImage: async (make: string, model: string) => {
    try {
      const url = await fetchDynamicCarImage(make, model);
      if (url) {
        set({ carImageUrl: url });
      }
    } catch (err) {
      console.warn('[Zustand] Could not update background image:', err);
    }
  },

  submitValuation: async () => {
    const state = get();
    set({ isLoading: true, error: null });

    try {
      const response = await predictPriceApi({
        make: state.make,
        model: state.model,
        variant: state.variant,
        year: state.year,
        mileage: state.mileage,
        engine_cc: state.engine_cc,
        fuel_type: state.fuel_type,
        transmission: state.transmission,
        city: state.city,
        panels: state.panelConditions,
      });

      set({
        predictedPrice: response.estimated_price,
        lowerBound: response.lower_bound,
        upperBound: response.upper_bound,
        totalGenuinePrice: response.total_genuine_price || response.estimated_price,
        conditionDepreciation: response.condition_depreciation || 0,
        isLoading: false,
        currentStep: 3,
      });

      // Fetch live market context asynchronously
      set({ isLoadingSimilar: true });
      fetchSimilarListingsApi(state.make, state.model, state.year, response.estimated_price)
        .then((listings) => {
          set({ similarListings: listings, isLoadingSimilar: false });
        })
        .catch(() => {
          set({ isLoadingSimilar: false });
        });
    } catch (err: any) {
      set({
        isLoading: false,
        error: err.message || 'Valuation computation failed. Please verify inputs.',
      });
    }
  },

  reset: () => {
    set({
      currentStep: 1,
      predictedPrice: null,
      panelConditions: { ...INITIAL_PANELS },
    });
  },

  nextStep: () => {
    set((state) => ({ currentStep: Math.min(3, state.currentStep + 1) }));
  },

  prevStep: () => {
    set((state) => ({ currentStep: Math.max(1, state.currentStep - 1) }));
  },
}));

