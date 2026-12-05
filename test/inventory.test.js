const test = require('node:test');
const assert = require('node:assert/strict');

const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved = 0) {
  return { id: 7, sku: 'TEA-007', name: 'Tea', hsn: '0902', price: 12, stock, reserved };
}

function routeLineItem(qty) {
  // Match the line item assembled by routes/orders.js.
  return { id: 7, sku: 'TEA-007', name: 'Tea', hsn: '0902', price: 12, qty };
}

test('CURRENT BEHAVIOUR: exactly one sellable unit is accepted', () => {
  assert.deepEqual(inventory.check([product(1)], [routeLineItem(1)]), { ok: true });
});

test('CURRENT BEHAVIOUR: quantity two is rejected when one unit is sellable', () => {
  const result = inventory.check([product(1)], [routeLineItem(2)]);
  assert.equal(result.ok, false);
  assert.match(result.msg, /1 sellable available/);
});

test('CURRENT BEHAVIOUR: zero quantity is rejected', () => {
  const result = inventory.check([product(1)], [routeLineItem(0)]);
  assert.equal(result.ok, false);
  assert.match(result.msg, /must be greater than zero/);
});

test('CURRENT BEHAVIOUR: stock four with three reserved has one sellable unit', () => {
  assert.deepEqual(inventory.check([product(4, 3)], [routeLineItem(1)]), { ok: true });
  const result = inventory.check([product(4, 3)], [routeLineItem(2)]);
  assert.equal(result.ok, false);
  assert.match(result.msg, /1 sellable available/);
});

test('CURRENT BEHAVIOUR: reserving then cancelling restores pending order stock', () => {
  const item = routeLineItem(1);
  const db = {
    products: [product(4, 3)],
    orders: [],
    nextOrderId: 1001
  };

  const before = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  inventory.reserve(db.products, [item]);
  const afterReserve = { stock: db.products[0].stock, reserved: db.products[0].reserved };
  const order = orders.add(db, { status: 'pending', items: [item] });
  orders.cancel(db, order.id, 'test cancellation');
  const afterCancel = { stock: db.products[0].stock, reserved: db.products[0].reserved };

  assert.deepEqual(before, { stock: 4, reserved: 3 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.deepEqual(afterCancel, { stock: 4, reserved: 3 });
});

test('REGRESSION: a customer can buy exactly the remaining sellable quantity', () => {
  const stock = product(4, 3);
  assert.deepEqual(inventory.check([stock], [routeLineItem(1)]), { ok: true });
  assert.equal(inventory.check([stock], [routeLineItem(2)]).ok, false);
});

test('REGRESSION: duplicate order lines cannot exceed remaining sellable quantity', () => {
  const result = inventory.check([product(1)], [routeLineItem(1), routeLineItem(1)]);
  assert.equal(result.ok, false);
  assert.match(result.msg, /1 sellable available/);
});

test('REGRESSION: cancelling a pending order restores stock exactly once', () => {
  const item = routeLineItem(1);
  const db = { products: [product(4, 3)], orders: [], nextOrderId: 1001 };
  inventory.reserve(db.products, [item]);
  const order = orders.add(db, { status: 'pending', items: [item] });

  assert.equal(orders.cancel(db, order.id, 'ticket regression').ok, true);
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    { stock: 4, reserved: 3 }
  );
  assert.equal(orders.cancel(db, order.id, 'repeat').ok, false);
  assert.deepEqual(
    { stock: db.products[0].stock, reserved: db.products[0].reserved },
    { stock: 4, reserved: 3 }
  );
});
