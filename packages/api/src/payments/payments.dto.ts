export type Portal = "admin" | "business";
export type Entry = {
  refundClaimed: boolean;
  refundCode: string | null;
  canRefund: boolean;
  channel: string;
  fee: string;
  requested: string | null;
  owner: boolean;
  id: string;
  rial: string;
  clubId: string;
  club: string;
  date: string;
  reference: string | null;
  receipt: string | null;
  status: string;
};
export type Reconcile = {
  id: string;
  receipt: string;
  action: "settled" | "refunded";
};
export type Checkout =
  | {
      method: "GET";
      url: string;
      orderId: string;
      amountRial: number;
      expiresAt: string;
    }
  | {
      orderId: string;
      amountRial: number;
      expiresAt: string;
      method: "POST";
      url: string;
      fields: { Token: string; RedirectURL: string };
    };
