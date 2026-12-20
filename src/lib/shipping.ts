export type ShippingZoneType = "ASWAN_INTERNAL" | "GOVERNORATE";

export interface ShippingZoneItem {
  id: string;
  type: ShippingZoneType;
  nameAr: string;
  nameEn: string;
  detailsAr: string | null;
  detailsEn: string | null;
  price: number;
  sortOrder: number;
  isActive: boolean;
}

export interface DefaultShippingZoneSeed {
  type: ShippingZoneType;
  nameAr: string;
  nameEn: string;
  detailsAr: string;
  detailsEn: string;
  price: number;
  sortOrder: number;
}

/**
 * Cleanly organized and deduplicated shipping rates extracted from the user's sheet:
 * - ASWAN_INTERNAL: 14 distinct neighborhoods inside Aswan, sorted logically by rate & proximity.
 * - GOVERNORATE: 10 governorates / regional zones outside Aswan, sorted from lowest to highest rate.
 */
export const DEFAULT_SHIPPING_ZONES: DefaultShippingZoneSeed[] = [
  // ── 1. داخل أسوان (ASWAN_INTERNAL) ──
  {
    type: "ASWAN_INTERNAL",
    nameAr: "وسط البلد",
    nameEn: "Downtown Aswan (Wast El Balad)",
    detailsAr: "من وسط البلد (25 - 30 ج.م) | مطحن وسط البلد / الحكروب (40 ج.م)",
    detailsEn: "Downtown Aswan center (25-30 EGP; outer routes up to 40 EGP)",
    price: 30,
    sortOrder: 1,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "العقاد / مدينة ناصر",
    nameEn: "El Akkad / Nasr City",
    detailsAr: "مطحن العقاد / وسط البلد / الحصايا (40 ج.م) | الحكروب (45 ج.م) | السبيل (50 ج.م)",
    detailsEn: "El Akkad & Nasr City area",
    price: 40,
    sortOrder: 2,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "السبيل",
    nameEn: "El Sabeel",
    detailsAr: "مطحن السبيل / وسط البلد / الحصايا (40 ج.م) | الحكروب (45 ج.م)",
    detailsEn: "El Sabeel district",
    price: 40,
    sortOrder: 3,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "كيما",
    nameEn: "Kima",
    detailsAr: "من وسط البلد / السبيل / الحصايا (40 ج.م) | الحكروب (45 ج.م) | موقع 5 الفلاحي (55 ج.م)",
    detailsEn: "Kima area",
    price: 40,
    sortOrder: 4,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الأقاليم",
    nameEn: "El Aqalim",
    detailsAr: "من وسط البلد (40 ج.م)",
    detailsEn: "El Aqalim area",
    price: 40,
    sortOrder: 5,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "المحمودية",
    nameEn: "El Mahmoudia",
    detailsAr: "الحصايا (40 ج.م) | وسط البلد / السبيل (45 ج.م) | موقع 2 الفلاحي (50 ج.م)",
    detailsEn: "El Mahmoudia district",
    price: 45,
    sortOrder: 6,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الصداقة",
    nameEn: "El Sadaka",
    detailsAr: "من وسط البلد / السبيل / الحصايا (45 ج.م) | الحكروب (50 ج.م)",
    detailsEn: "El Sadaka district",
    price: 45,
    sortOrder: 7,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "عزب كيما",
    nameEn: "Ezab Kima",
    detailsAr: "وسط البلد / السبيل / الحصايا (45 ج.م) | مطحن عزب كيما / العقاد / الحكروب (50 ج.م)",
    detailsEn: "Ezab Kima area",
    price: 45,
    sortOrder: 8,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "أطلس",
    nameEn: "Atlas",
    detailsAr: "من السبيل (35 - 45 ج.م)",
    detailsEn: "Atlas district",
    price: 45,
    sortOrder: 9,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الريفي",
    nameEn: "El Rifi",
    detailsAr: "من السبيل (40 - 45 ج.م)",
    detailsEn: "El Rifi area",
    price: 45,
    sortOrder: 10,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "منشية النوبة / الكرور (وما بعد)",
    nameEn: "Manshiyat El Nuba / El Karour",
    detailsAr: "مطحن الكرور (45 ج.م) | وسط البلد / السبيل (50 ج.م) | الحصايا (55 ج.م)",
    detailsEn: "Manshiyat El Nuba, El Karour & beyond",
    price: 50,
    sortOrder: 11,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الصداقة الجديدة (صداقة ق)",
    nameEn: "New Sadaka (Sadaka Q)",
    detailsAr: "من وسط البلد (50 ج.م)",
    detailsEn: "New Sadaka area",
    price: 50,
    sortOrder: 12,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الصحراوي",
    nameEn: "El Sahrawi",
    detailsAr: "من العقاد (50 ج.م)",
    detailsEn: "El Sahrawi road area",
    price: 50,
    sortOrder: 13,
  },
  {
    type: "ASWAN_INTERNAL",
    nameAr: "الحصايا",
    nameEn: "El Hasaya",
    detailsAr: "من العقاد (60 ج.م)",
    detailsEn: "El Hasaya area",
    price: 60,
    sortOrder: 14,
  },

  // ── 2. خارج أسوان - المحافظات والمدن (GOVERNORATE) ──
  {
    type: "GOVERNORATE",
    nameAr: "القاهرة والجيزة",
    nameEn: "Cairo & Giza",
    detailsAr: "المناطق الرئيسية في القاهرة والجيزة",
    detailsEn: "Central Cairo & Giza districts",
    price: 86,
    sortOrder: 1,
  },
  {
    type: "GOVERNORATE",
    nameAr: "أطراف القاهرة",
    nameEn: "Cairo Outskirts & New Cairo",
    detailsAr: "التجمع، مدينتي، الرحاب، الشروق، العبور، بدر، المستقبل، العاصمة الإدارية",
    detailsEn: "Tagamoa, Madinaty, Rehab, Shorouk, Obour, Badr, Mostakbal, New Capital",
    price: 95,
    sortOrder: 2,
  },
  {
    type: "GOVERNORATE",
    nameAr: "أطراف الجيزة",
    nameEn: "Giza Outskirts",
    detailsAr: "الشيخ زايد، 6 أكتوبر، البدرشين، الصف",
    detailsEn: "Sheikh Zayed, 6th of October, Badrashein, El Saff",
    price: 95,
    sortOrder: 3,
  },
  {
    type: "GOVERNORATE",
    nameAr: "المدن الجديدة والأطراف",
    nameEn: "New Cities & Outskirts",
    detailsAr: "المدن الجديدة وأطراف القاهرة الكبرى",
    detailsEn: "New cities & Greater Cairo outskirts",
    price: 95,
    sortOrder: 4,
  },
  {
    type: "GOVERNORATE",
    nameAr: "الإسكندرية",
    nameEn: "Alexandria",
    detailsAr: "محافظة الإسكندرية",
    detailsEn: "Alexandria Governorate",
    price: 99,
    sortOrder: 5,
  },
  {
    type: "GOVERNORATE",
    nameAr: "مدن ومحافظات الدلتا",
    nameEn: "Delta Governorates",
    detailsAr: "القليوبية، الشرقية، الدقهلية، الغربية، المنوفية، كفر الشيخ، البحيرة، دمياط",
    detailsEn: "Qalyubia, Sharqia, Dakahlia, Gharbia, Monufia, Kafr El Sheikh, Beheira, Damietta",
    price: 103,
    sortOrder: 6,
  },
  {
    type: "GOVERNORATE",
    nameAr: "مدن القنال",
    nameEn: "Canal Cities",
    detailsAr: "الإسماعيلية، السويس، بورسعيد",
    detailsEn: "Ismailia, Suez, Port Said",
    price: 103,
    sortOrder: 7,
  },
  {
    type: "GOVERNORATE",
    nameAr: "شمال الصعيد",
    nameEn: "North Upper Egypt",
    detailsAr: "الفيوم، بني سويف، المنيا",
    detailsEn: "Fayoum, Beni Suef, Minya",
    price: 113,
    sortOrder: 8,
  },
  {
    type: "GOVERNORATE",
    nameAr: "جنوب الصعيد",
    nameEn: "South Upper Egypt",
    detailsAr: "أسيوط، سوهاج، قنا، الأقصر، ومراكز أسوان",
    detailsEn: "Assiut, Sohag, Qena, Luxor, Aswan Centers",
    price: 123,
    sortOrder: 9,
  },
  {
    type: "GOVERNORATE",
    nameAr: "المناطق الخارجية",
    nameEn: "Remote / Frontier Governorates",
    detailsAr: "سيناء، الوادي الجديد",
    detailsEn: "Sinai, New Valley",
    price: 155,
    sortOrder: 10,
  },
];

export function getShippingTypeLabel(type: ShippingZoneType, isAr: boolean): string {
  if (type === "ASWAN_INTERNAL") {
    return isAr ? "داخل أسوان" : "Inside Aswan";
  }
  return isAr ? "خارج أسوان (محافظات)" : "Governorates (Outside Aswan)";
}
