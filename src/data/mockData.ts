export interface Product {
  id: string;
  name: string;
  category: string;
  purchaseCost: number;
  sellingPrice: number;
  stockQty: number;
  lowStockLimit: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  balance: number;
  lastActivity: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface SaleRecord {
  id: string;
  date: string;
  time: string;
  isToday: boolean;
  customerName: string;
  paymentStatus: 'Paid' | 'Credit';
  items: SaleItem[];
  total: number;
  estimatedProfit: number;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'A4 Register (200 Pages)',
    category: 'Stationery',
    purchaseCost: 180,
    sellingPrice: 240,
    stockQty: 34,
    lowStockLimit: 10,
  },
  {
    id: 'p2',
    name: 'Dollar Ballpoint Pen (Pack of 10)',
    category: 'Stationery',
    purchaseCost: 140,
    sellingPrice: 190,
    stockQty: 6,
    lowStockLimit: 12,
  },
  {
    id: 'p3',
    name: 'Tapal Danedar Tea (400g)',
    category: 'Grocery',
    purchaseCost: 520,
    sellingPrice: 600,
    stockQty: 18,
    lowStockLimit: 8,
  },
  {
    id: 'p4',
    name: 'Olpers Milk 1L Carton',
    category: 'Dairy',
    purchaseCost: 265,
    sellingPrice: 300,
    stockQty: 4,
    lowStockLimit: 15,
  },
  {
    id: 'p5',
    name: 'Geometry Box (Classic)',
    category: 'Stationery',
    purchaseCost: 210,
    sellingPrice: 280,
    stockQty: 0,
    lowStockLimit: 6,
  },
  {
    id: 'p6',
    name: 'National Cooking Oil (1L)',
    category: 'Grocery',
    purchaseCost: 480,
    sellingPrice: 540,
    stockQty: 22,
    lowStockLimit: 10,
  },
  {
    id: 'p7',
    name: 'Casio Scientific Calculator',
    category: 'Electronics',
    purchaseCost: 1450,
    sellingPrice: 1850,
    stockQty: 3,
    lowStockLimit: 5,
  },
  {
    id: 'p8',
    name: 'USB Flash Drive 32GB',
    category: 'Electronics',
    purchaseCost: 750,
    sellingPrice: 980,
    stockQty: 14,
    lowStockLimit: 5,
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Bilal Ahmed',
    phone: '0301-4455667',
    balance: 1450,
    lastActivity: 'Today, 11:20 AM',
  },
  {
    id: 'c2',
    name: 'Sana Tariq',
    phone: '0321-8899001',
    balance: 600,
    lastActivity: 'Yesterday',
  },
  {
    id: 'c3',
    name: 'Usman General Store',
    phone: '0333-2211445',
    balance: 3200,
    lastActivity: '2 days ago',
  },
  {
    id: 'c4',
    name: 'Ayesha Khan',
    phone: '0345-7766554',
    balance: 0,
    lastActivity: '3 days ago',
  },
  {
    id: 'c5',
    name: 'Hamza Raza',
    phone: '0312-9988776',
    balance: 850,
    lastActivity: '5 days ago',
  },
];

export const INITIAL_SALES: SaleRecord[] = [
  {
    id: 'INV-1042',
    date: 'Today',
    time: '04:15 PM',
    isToday: true,
    customerName: 'Walk-in Customer',
    paymentStatus: 'Paid',
    items: [
      { productId: 'p1', productName: 'A4 Register (200 Pages)', quantity: 2, unitPrice: 240, unitCost: 180 },
      { productId: 'p2', productName: 'Dollar Ballpoint Pen (Pack of 10)', quantity: 1, unitPrice: 190, unitCost: 140 },
    ],
    total: 670,
    estimatedProfit: 170,
  },
  {
    id: 'INV-1041',
    date: 'Today',
    time: '01:50 PM',
    isToday: true,
    customerName: 'Bilal Ahmed',
    paymentStatus: 'Credit',
    items: [
      { productId: 'p7', productName: 'Casio Scientific Calculator', quantity: 1, unitPrice: 1850, unitCost: 1450 },
    ],
    total: 1850,
    estimatedProfit: 400,
  },
  {
    id: 'INV-1040',
    date: 'Today',
    time: '10:30 AM',
    isToday: true,
    customerName: 'Walk-in Customer',
    paymentStatus: 'Paid',
    items: [
      { productId: 'p3', productName: 'Tapal Danedar Tea (400g)', quantity: 2, unitPrice: 600, unitCost: 520 },
      { productId: 'p4', productName: 'Olpers Milk 1L Carton', quantity: 3, unitPrice: 300, unitCost: 265 },
    ],
    total: 2100,
    estimatedProfit: 265,
  },
  {
    id: 'INV-1039',
    date: 'Yesterday',
    time: '06:40 PM',
    isToday: false,
    customerName: 'Sana Tariq',
    paymentStatus: 'Credit',
    items: [
      { productId: 'p6', productName: 'National Cooking Oil (1L)', quantity: 2, unitPrice: 540, unitCost: 480 },
    ],
    total: 1080,
    estimatedProfit: 120,
  },
  {
    id: 'INV-1038',
    date: 'Yesterday',
    time: '02:15 PM',
    isToday: false,
    customerName: 'Walk-in Customer',
    paymentStatus: 'Paid',
    items: [
      { productId: 'p8', productName: 'USB Flash Drive 32GB', quantity: 1, unitPrice: 980, unitCost: 750 },
      { productId: 'p1', productName: 'A4 Register (200 Pages)', quantity: 1, unitPrice: 240, unitCost: 180 },
    ],
    total: 1220,
    estimatedProfit: 290,
  },
];

export function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}
