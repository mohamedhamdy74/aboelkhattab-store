import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CustomerProfile {
  name: string;
  phone: string;
  address: string;
  shippingZoneId: string;
  streetAddress: string;
}

interface CustomerStore {
  profile: CustomerProfile;
  lastOrderNumber: string | null;
  setProfile: (profile: Partial<CustomerProfile>) => void;
  setLastOrderNumber: (orderNumber: string) => void;
  clearProfile: () => void;
}

export const useCustomer = create<CustomerStore>()(
  persist(
    (set, get) => ({
      profile: {
        name: "",
        phone: "",
        address: "",
        shippingZoneId: "",
        streetAddress: "",
      },
      lastOrderNumber: null,
      setProfile: (partial) =>
        set({
          profile: {
            ...get().profile,
            ...partial,
          },
        }),
      setLastOrderNumber: (orderNumber) => set({ lastOrderNumber: orderNumber }),
      clearProfile: () =>
        set({
          profile: {
            name: "",
            phone: "",
            address: "",
            shippingZoneId: "",
            streetAddress: "",
          },
          lastOrderNumber: null,
        }),
    }),
    {
      name: "alkhattab-customer",
    }
  )
);
