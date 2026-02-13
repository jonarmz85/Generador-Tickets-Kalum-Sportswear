
export interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface BusinessInfo {
  name: string;
  logo: string | null;
}

export interface ClientInfo {
  name: string;
  email: string;
  whatsapp: string;
}

export type PaymentType = 'ANTICIPO' | 'TOTAL';

export interface TicketData {
  folio: string;
  date: string;
  business: BusinessInfo;
  client: ClientInfo;
  products: Product[];
  taxRate: number;
  paymentType: PaymentType;
  anticipo: number;
}
