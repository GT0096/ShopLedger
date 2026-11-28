'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: order #1001 uses the supplied 5% and 12% GST rates without a coupon',
    order: {
      items: [
        { name: '5% item', sku: 'TEST-5', hsn: '1006', price: 90, qty: 1, gstRate: 5 },
        { name: '12% item', sku: 'TEST-12', hsn: '0405', price: 520, qty: 1, gstRate: 12 }
      ],
      coupon: ''
    },
    invoiceExpected: {
      subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [
        { name: '5% item', sku: 'TEST-5', hsn: '1006', qty: 1, price: 90, gstPercent: 5, line: 90, lineTax: 4.5 },
        { name: '12% item', sku: 'TEST-12', hsn: '0405', qty: 1, price: 520, gstPercent: 12, line: 520, lineTax: 62.4 }
      ]
    },
    checkoutExpected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1002 applies SAVE10 before 5% GST',
    order: {
      items: [{ name: '5% item', sku: 'TEST-5', hsn: '1006', price: 1020, qty: 1, gstRate: 5 }],
      coupon: 'SAVE10'
    },
    invoiceExpected: {
      subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [
        { name: '5% item', sku: 'TEST-5', hsn: '1006', qty: 1, price: 1020, gstPercent: 5, line: 1020, lineTax: 45.9 }
      ]
    },
    checkoutExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1004 applies the SAVE10 cap before 5% GST',
    order: {
      items: [{ name: '5% item', sku: 'TEST-5', hsn: '1006', price: 2240, qty: 1, gstRate: 5 }],
      coupon: 'SAVE10'
    },
    invoiceExpected: {
      subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [
        { name: '5% item', sku: 'TEST-5', hsn: '1006', qty: 1, price: 2240, gstPercent: 5, line: 2240, lineTax: 104.5 }
      ]
    },
    checkoutExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1008 computes an 18% no-coupon invoice matching checkout',
    order: {
      items: [{ name: '18% item', sku: 'TEST-18', hsn: '0902', price: 500, qty: 1, gstRate: 18 }],
      coupon: ''
    },
    invoiceExpected: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { name: '18% item', sku: 'TEST-18', hsn: '0902', qty: 1, price: 500, gstPercent: 18, line: 500, lineTax: 90 }
      ]
    },
    checkoutExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

for (const { name, order, invoiceExpected, checkoutExpected } of cases) {
  test(name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(invoiceFigures, invoiceExpected);
    assert.deepEqual({
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    }, checkoutExpected);
  });
}

test('INVOICE MATCHES CHECKOUT: HSN slab and capped SAVE10 discount determine GST and total', () => {
  const order = {
    items: [{ name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 2240, qty: 1 }],
    coupon: 'SAVE10'
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    rows: invoiceFigures.rows.map((row) => ({
      name: row.name,
      hsn: row.hsn,
      gstPercent: row.gstPercent,
      line: row.line,
      lineTax: row.lineTax
    }))
  }, {
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total,
    rows: checkoutFigures.lines.map((line) => ({
      name: line.name,
      hsn: line.hsn || '-',
      gstPercent: line.gstPercent,
      line: line.gross,
      lineTax: line.tax
    }))
  });
});
