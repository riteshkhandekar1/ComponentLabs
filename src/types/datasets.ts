export type UserRole = 'Admin' | 'Editor' | 'Viewer';
export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  team: string;
  active: boolean;
}

export interface InventoryRecord {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  available: boolean;
  updatedAt: string;
  sku: string;
}

export type DatasetId = 'users' | 'inventory';
export type ExplorerRecord = UserRecord | InventoryRecord;
