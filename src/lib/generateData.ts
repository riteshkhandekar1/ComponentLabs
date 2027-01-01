import type { InventoryRecord, UserRecord } from '../types/datasets';

const firstNames = [
  'Avery',
  'Maya',
  'Noah',
  'Priya',
  'Liam',
  'Sofia',
  'Ethan',
  'Zara',
  'Theo',
  'Iris',
  'Leo',
  'Mina',
] as const;
const lastNames = [
  'Chen',
  'Patel',
  'Morgan',
  'Kim',
  'Silva',
  'Williams',
  'Nguyen',
  'Khan',
] as const;
const teams = ['Platform', 'Growth', 'Design', 'Operations', 'Security'] as const;
const categories = ['Workspace', 'Audio', 'Lighting', 'Storage', 'Accessories'] as const;

function dateAt(dayOffset: number) {
  const date = new Date(Date.UTC(2024, 0, 1 + dayOffset));
  return date.toISOString().slice(0, 10);
}

export function generateUsers(count = 50_000): UserRecord[] {
  return Array.from({ length: count }, (_, index) => {
    const firstName = firstNames[index % firstNames.length];
    const lastName = lastNames[Math.floor(index / firstNames.length) % lastNames.length];
    const name = `${firstName} ${lastName}`;
    const role = (['Viewer', 'Editor', 'Admin'] as const)[index % 11 === 0 ? 2 : index % 3];
    const status = (['Active', 'Active', 'Invited', 'Suspended'] as const)[index % 4];

    return {
      id: `usr_${String(index + 1).padStart(6, '0')}`,
      name,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${index + 1}@example.com`,
      role,
      status,
      createdAt: dateAt(index % 720),
      team: teams[index % teams.length],
      active: status === 'Active',
    };
  });
}

export function generateInventory(count = 50_000): InventoryRecord[] {
  return Array.from({ length: count }, (_, index) => {
    const category = categories[index % categories.length];
    const stock = (index * 17) % 401;
    return {
      id: `prd_${String(index + 1).padStart(6, '0')}`,
      name: `${category} ${['Studio', 'Desk', 'Pro', 'Mini'][Math.floor(index / 5) % 4]} ${index + 1}`,
      category,
      price: Number((19 + ((index * 137) % 2_800) / 10).toFixed(2)),
      stock,
      available: stock > 0,
      updatedAt: dateAt(index % 720),
      sku: `CL-${category.slice(0, 2).toUpperCase()}-${String(index + 1).padStart(6, '0')}`,
    };
  });
}
