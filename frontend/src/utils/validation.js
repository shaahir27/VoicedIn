export const GST_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidGst(value) {
  return GST_PATTERN.test(String(value || '').trim().toUpperCase());
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim());
}

export function isValidPhone(value) {
  return String(value || '').replace(/[\s\-()]/g, '').length >= 10;
}

export function normalizeClientForm(client = {}) {
  return {
    name: String(client.name || '').trim(),
    email: String(client.email || '').trim(),
    phone: String(client.phone || '').trim(),
    companyName: String(client.companyName || '').trim(),
    gstNumber: String(client.gstNumber || '').trim().toUpperCase(),
    address: String(client.address || '').trim(),
  };
}

export function validateClientForm(client) {
  if (!client.name) throw new Error('Client name is required');
  if (!client.companyName) throw new Error('Company name is required');
  if (client.email && !isValidEmail(client.email)) throw new Error('Enter a valid email address');
  if (!client.gstNumber) throw new Error('GST number is required');
  if (!isValidGst(client.gstNumber)) throw new Error('Enter a valid GST number');
  if (!client.address) throw new Error('Address is required');
}
