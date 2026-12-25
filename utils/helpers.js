export const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])
  );

export const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');

export const generateOrderNumber = () =>
  `MOD-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`;

export const generateInvoiceNumber = async (OrderModel) => {
  const lastOrder = await OrderModel.findOne({ invoiceNumber: { $exists: true, $ne: null } })
    .sort({ createdAt: -1 })
    .select('invoiceNumber');

  let nextSeq = 1;
  if (lastOrder?.invoiceNumber) {
    const parts = lastOrder.invoiceNumber.split('/');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastSeq)) nextSeq = lastSeq + 1;
  }

  const year = new Date().getFullYear().toString().slice(-2);
  const nextYear = (parseInt(year, 10) + 1).toString();
  return `MOD/${year}-${nextYear}/${nextSeq.toString().padStart(4, '0')}`;
};
