export function getLineSubtotal(item) {
  return Number(item?.qty || 0) * Number(item?.rate || 0);
}

export function getLineTotal(item) {
  if (item?.lineTotal !== undefined && item?.lineTotal !== null) {
    return Number(item.lineTotal);
  }
  const subtotal = getLineSubtotal(item);
  return subtotal * (1 + Number(item?.tax || 0) / 100);
}

export function computeInvoiceTotals(items = []) {
  let subtotal = 0;
  let taxTotal = 0;

  for (const item of items) {
    const lineSubtotal = getLineSubtotal(item);
    const lineTax = (lineSubtotal * Number(item?.tax || 0)) / 100;
    subtotal += lineSubtotal;
    taxTotal += lineTax;
  }

  return {
    subtotal,
    taxTotal,
    total: subtotal + taxTotal,
  };
}
