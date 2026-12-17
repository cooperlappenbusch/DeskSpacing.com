import { test, expect } from '@playwright/test';
import { products } from '../../src/catalog/products.js';
import { createRecord } from '../../src/catalog/configuration.js';

test('production loader resolves all available catalog models and their sidecars', async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors = [];
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.on('console', (message) => {
    if (message.text().includes("Couldn't load texture"))
      errors.push(message.text());
  });
  await page.goto('mainApp.html?customSetup=%5B%20%5D');
  const records = Object.keys(products)
    .filter((id) => id !== 'drawerDesk' && products[id].modelPath)
    .map((id) => createRecord(id));
  await page.evaluate(async (records) => {
    const { app } = await import('./src/main.js');
    await app.ready;
    for (const record of records) {
      try {
        await app.actions.restore([record]);
        const root = app.state.objects[0];
        let vertices = 0;
        root.traverse((node) => {
          if (node.isMesh) vertices += node.geometry.attributes.position.count;
        });
        if (!vertices) throw new Error('Empty model');
      } catch (error) {
        throw new Error(record.product + ' ' + error.message, { cause: error });
      }
    }
  }, records);
  expect(errors).toEqual([]);
});
