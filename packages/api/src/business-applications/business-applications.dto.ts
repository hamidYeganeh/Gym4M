export type Application = {
  ownerName: string;
  businessName: string;
  phone: string;
  city: string;
  description: string;
};
export type ApplicationPage = {
  items: (Application & {
    id: string;
    createdAt: string;
    reviewedAt: string | null;
  })[];
  hasMore: boolean;
};
