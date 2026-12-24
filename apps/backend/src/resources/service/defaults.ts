import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const provinces: { id: string; name: string }[] = load(
  'iran-cities-json/ostan.json',
);
const cities: { ostan: string; name: string }[] = load(
  'iran-cities-json/shahr.json',
);
const names: Record<string, string> = {
  districts: 'منطقه ۱|منطقه ۲',
  neighborhoods: 'تجریش|نیاوران',
  'service-areas': 'شمال تهران|مرکز تهران',
  'sports/categories': 'ورزش‌های گروهی|ورزش‌های انفرادی',
  disciplines:
    'فوتبال|والیبال|بسکتبال|بدمینتون|بدنسازی|بوکس|تنیس|دوچرخه‌سواری|شنا|پیلاتس|کشتی|یوگا',
  levels: 'مبتدی|متوسط|حرفه‌ای',
  'sports/specialties': 'استقامتی|قدرتی',
  attributes: 'سالنی|فضای باز',
  types: 'باشگاه ورزشی|استخر',
  'space-types': 'سالن|زمین چمن',
  'service-types': 'تمرین خصوصی|کلاس گروهی',
  'amenity-categories': 'رفاهی|بهداشتی',
  amenities: 'پارکینگ|کمد|دوش|دسترسی ویلچر',
  accessibility: 'رمپ|آسانسور',
  'equipment/categories': 'وزنه آزاد|هوازی',
  items: 'دمبل|هالتر|کتل‌بل|تردمیل|دوچرخه ثابت|تشک|کش ورزشی|نیمکت|طناب',
  brands: 'Technogym|Life Fitness',
  units: 'عدد|جفت|دستگاه',
  statuses: 'سالم|در حال تعمیر',
  genders: 'بانوان|آقایان',
  'age-groups': 'کودکان|نوجوانان|بزرگسالان',
  requirements: 'لباس ورزشی|کفش مناسب',
  documents: 'کارت ملی|بیمه ورزشی',
  restrictions: 'محدودیت سنی|محدودیت پزشکی',
  models: 'سانسی|اشتراکی',
  'session-types': 'خصوصی|گروهی',
  'cancellation-policies': 'بدون لغو|لغو تا ۲۴ ساعت قبل',
  'cancellation-reasons': 'تغییر برنامه|بیماری',
  'closure-reasons': 'تعمیرات|تعطیلات رسمی',
  'coaching/specialties': 'بدنسازی|آمادگی جسمانی',
  certificates: 'مربیگری درجه ۱|مربیگری درجه ۲',
  'experience-levels': 'کمتر از یک سال|یک تا سه سال|بیش از سه سال',
  'collaboration-types': 'تمام‌وقت|پاره‌وقت',
  'training-methods': 'حضوری|آنلاین',
  'rejection-reasons': 'مدارک ناقص|اطلاعات نادرست|مجوز منقضی',
  'ticket-categories': 'رزرو|پرداخت|پشتیبانی فنی',
  'ticket-priorities': 'عادی|مهم|فوری',
  'report-reasons': 'اطلاعات اشتباه|رفتار نامناسب',
  'notification-templates': 'رزرو شما ثبت شد|یادآوری زمان تمرین',
};
export function defaults(
  kind: string,
): { name: string; parent: string | null }[] {
  if (kind === 'admissions/business-documents')
    return [{ name: 'مجوز فعالیت باشگاه', parent: null }];
  if (kind === 'coaching/coach-documents')
    return [{ name: 'کارت مربیگری', parent: null }];
  if (kind === 'locations/province')
    return provinces.map((p) => ({ name: p.name.trim(), parent: null }));
  if (kind === 'locations/city')
    return cities.map((c) => ({
      name: c.name.trim(),
      parent: provinces.find((p) => p.id === c.ostan)!.name.trim(),
    }));
  const parent: Record<string, string> = {
    districts: 'تهران',
    neighborhoods: 'منطقه ۱',
    'service-areas': 'تهران',
    disciplines: 'ورزش‌های گروهی',
    items: 'وزنه آزاد',
    amenities: 'رفاهی',
  };
  const key = kind.split('/')[1];
  return (names[kind] ?? names[key])
    .split('|')
    .map((name) => ({
      name,
      parent:
        key === 'disciplines' &&
        !['فوتبال', 'والیبال', 'بسکتبال'].includes(name)
          ? 'ورزش‌های انفرادی'
          : key === 'items' && ['تردمیل', 'دوچرخه ثابت', 'طناب'].includes(name)
            ? 'هوازی'
            : key === 'amenities' && name === 'دوش'
              ? 'بهداشتی'
              : (parent[key] ?? null),
    }));
}
