export type StaffRole = 'Owner' | 'Cashier' | 'Kitchen';

export type OrderStatus =
  | 'Pending Approval'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Rejected'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Paid';

export type TableStatus = 'Available' | 'Occupied';

export type DiningSessionStatus = 'Active' | 'Closed';

export interface RestaurantSettings {
  id: string;
  name: string;
  logoUrl: string;
  address: string;
  contactNumber: string;
  description: string;
  openingHours: string;
  currency: string;
  taxEnabled: boolean;
  taxRate: number; // percentage e.g. 10
  serviceChargeEnabled: boolean;
  serviceChargeRate: number; // percentage e.g. 5
  isServiceChargeTaxable: boolean;
}

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  isActive: boolean;
}

export interface RestaurantTable {
  id: string;
  name: string; // e.g., "Table 01", "Table 05"
  isActive: boolean;
  status: TableStatus;
  activeSessionId: string | null;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  isActive: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  instructions?: string;
}

export interface Order {
  id: string;
  reference: string; // e.g. "ORD-001"
  tableId: string;
  tableName: string;
  sessionId: string;
  items: OrderItem[];
  subtotal: number;
  status: OrderStatus;
  createdAt: string;
  acceptedAt?: string;
  readyAt?: string;
  servedAt?: string;
  editedByCashier?: boolean;
  rejectionReason?: string;
  cancellationReason?: string;
  cancelledBy?: string;
}

export interface DiningSession {
  id: string;
  reference: string; // e.g. "SES-001"
  tableId: string;
  tableName: string;
  status: DiningSessionStatus;
  paymentStatus: PaymentStatus;
  startedAt: string;
  closedAt?: string;
}

export interface Payment {
  id: string;
  sessionId: string;
  method: 'Cash';
  amountDue: number;
  amountReceived: number;
  changeDue: number;
  paidAt: string;
  cashierName: string;
}

export interface Receipt {
  id: string;
  reference: string; // e.g. "RCP-001"
  sessionId: string;
  sessionReference: string;
  tableName: string;
  items: OrderItem[];
  subtotal: number;
  serviceChargeAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: 'Cash';
  amountReceived: number;
  changeDue: number;
  issuedAt: string;
  cashierName: string;
}

export interface PosStoreState {
  restaurant: RestaurantSettings;
  categories: Category[];
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  staff: StaffMember[];
  sessions: DiningSession[];
  orders: Order[];
  payments: Payment[];
  receipts: Receipt[];
  orderCounter: number;
  sessionCounter: number;
  receiptCounter: number;
}
