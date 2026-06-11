import crypto from 'node:crypto';

export function generateId(prefix = 'schem'): string {
  const random = crypto.randomBytes(10).toString('hex');
  return `${prefix}-${random.slice(0, 8)}-${random.slice(8, 12)}-${random.slice(12, 16)}-${random.slice(16, 20)}`;
}
