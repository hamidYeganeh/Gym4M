export const categories: Record<string, string> = {
  "locations/province": "موقعیت / استان",
  "locations/city": "موقعیت / شهر",
  "locations/districts": "موقعیت / منطقه",
  "locations/neighborhoods": "موقعیت / محله",
  "locations/service-areas": "موقعیت / محدوده‌فروش",
  "sports/categories": "ورزش / گروه",
  "sports/disciplines": "ورزش / رشته",
  "sports/levels": "ورزش / سطح",
  "sports/specialties": "ورزش / تخصص",
  "sports/attributes": "ورزش / ویژگی",
  "facilities/types": "امکانات / نوع‌مجموعه",
  "facilities/space-types": "امکانات / فضا",
  "facilities/service-types": "امکانات / خدمت",
  "facilities/amenity-categories": "امکانات / گروه‌امکانات",
  "facilities/amenities": "امکانات / امکانات",
  "facilities/accessibility": "امکانات / دسترسی",
  "equipment/categories": "تجهیزات / گروه",
  "equipment/items": "تجهیزات / تجهیزات",
  "equipment/brands": "تجهیزات / برند",
  "equipment/units": "تجهیزات / واحد",
  "equipment/statuses": "تجهیزات / وضعیت",
  "admissions/genders": "پذیرش / جنسیت",
  "admissions/age-groups": "پذیرش / سن",
  "admissions/requirements": "پذیرش / الزامات",
  "admissions/business-documents":"پذیرش / مدارک الزامی باشگاه",
  "coaching/coach-documents":"مربیگری / مدارک الزامی مربی",
  "admissions/documents": "پذیرش / مدارک",
  "admissions/restrictions": "پذیرش / محدودیت",
  "booking/models": "رزرو / مدل",
  "booking/session-types": "رزرو / سانس",
  "booking/cancellation-policies": "رزرو / قوانین‌لغو",
  "booking/cancellation-reasons": "رزرو / علت‌لغو",
  "booking/closure-reasons": "رزرو / علت‌تعطیلی",
  "coaching/specialties": "مربیگری / تخصص",
  "coaching/certificates": "مربیگری / مدارک",
  "coaching/experience-levels": "مربیگری / سابقه",
  "coaching/collaboration-types": "مربیگری / همکاری",
  "coaching/training-methods": "مربیگری / روش‌آموزش",
  "operations/rejection-reasons": "عملیات / دلیل‌رد",
  "operations/ticket-categories": "عملیات / گروه‌تیکت",
  "operations/ticket-priorities": "عملیات / اولویت",
  "operations/report-reasons": "عملیات / دلیل‌گزارش",
  "operations/notification-templates": "عملیات / الگوی‌اعلان",
};
export type Portal = "admin" | "business";
export type Resource = {
  latitude?: number | null;
  longitude?: number | null;
  id: string;
  owner: string | null;
  name: string;
  description?: string;
  iconName?: string;
  icon?: string;
  parentId?: string;
  imageId?: string;
  isActive: boolean;
  deletedAt?: string;
  version: number;
};
export type Filters = {
  page: number;
  pageSize: number;
  search: string;
  trash: boolean;
  parentId?: string;
  isActive?: boolean;
};
export type Page = { data: Resource[]; meta: { total: number } };
export type Mutation = {
  id?: string;
  action:
    | "create"
    | "update"
    | "activate"
    | "deactivate"
    | "restore"
    | "delete"
    | "hard-delete";
  body?: object;
};

export type Related = Pick<Resource, "id" | "owner" | "name" | "isActive"> & {
  kind: string;
  createdAt: string;
};
export type ResourceDetails = Resource & {
  createdAt: string;
  updatedAt: string;
  parent: Pick<Related, "kind" | "name" | "id"> | null;
  children: Related[];
};

export const resourceParents: Record<string, string> = {
  "locations/city": "locations/province",
  "locations/districts": "locations/city",
  "locations/neighborhoods": "locations/districts",
  "locations/service-areas": "locations/city",
  "sports/disciplines": "sports/categories",
  "equipment/items": "equipment/categories",
  "facilities/amenities": "facilities/amenity-categories",
};
