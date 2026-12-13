import { test, expect } from '@playwright/test';

test('previews fixed and custom tops, edits in place and retains settings in links and projects', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('mainApp.html?customSetup=%5B%20%5D');
  await page.evaluate(async () => {
    window.planner = (
      await import(new URL('./src/main.js', window.location.href))
    ).app;
    await window.planner.ready;
  });
  await page.locator('#catalogSearch').fill('tabletop');
  await page.locator('[data-options="customDesk"]').click();
  const preview = page.locator('#tabletopPreview');
  await expect(preview).toBeVisible();
  const pixel = () =>
    preview.evaluate((c) =>
      Array.from(
        c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data,
      ),
    );
  await expect.poll(async () => (await pixel())[3]).toBe(255);
  const before = await pixel();
  await page.locator('#customDeskSize').selectOption('100x60');
  await expect(page.locator('#customDeskL')).toBeHidden();
  await page.locator('#customDeskForm').selectOption('smoked-oak');
  await page.locator('#customDeskOptions summary').click();
  await page.locator('#customDeskEdge').selectOption('bevel');
  await page.locator('#customDeskRadius').fill('25');
  await expect
    .poll(async () => (await pixel())[0])
    .toBeLessThan(before[0] - 20);
  await page.locator('[data-product="customDesk"]').click();
  await expect(page.locator('#selectionDimensionsWidth')).toHaveAttribute(
    'readonly',
    '',
  );
  await expect(page.locator('#selectionDeskSize')).toHaveValue('100x60');
  const uuid = await page.evaluate(
    () => window.planner.selection.pickedObject.uuid,
  );
  await page.locator('#selectionDeskSize').selectOption('custom');
  await page.locator('#selectionDeskForm').selectOption('american-walnut');
  await page.locator('.tabletop-controls summary').click();
  await page.locator('#selectionDeskGrain').selectOption('depth');
  const height = page.locator('#selectionDimensionsHeight');
  await height.fill('2');
  await height.press('Enter');
  const snapshot = await page.evaluate(() => window.planner.sharing.snapshot());
  expect(snapshot[0]).toMatchObject({
    dimensions: [100 / 2.54, 2, 60 / 2.54],
    texture: 'american-walnut',
    tabletop: {
      preset: 'custom',
      edge: 'bevel',
      radius: 25 / 25.4,
      grain: 'depth',
    },
  });
  expect(
    await page.evaluate(() => window.planner.selection.pickedObject.uuid),
  ).toBe(uuid);
  const link = await page.evaluate(async () => {
    const app = window.planner;
    await app.projects.save('wood');
    app.actions.reset();
    await app.projects.open('wood');
    return app.sharing.createLink();
  });
  expect(await page.evaluate(() => window.planner.sharing.snapshot())).toEqual(
    snapshot,
  );
  await page.goto(link);
  expect(
    await page.evaluate(async () => {
      const { app } = await import(
        new URL('./src/main.js', window.location.href)
      );
      await app.ready;
      return app.sharing.snapshot();
    }),
  ).toEqual(snapshot);
  expect(errors).toEqual([]);
});

test('edits an original tabletop and rejects an impossible radius without losing the selection', async ({
  page,
}) => {
  const legacy =
    '[ ^FurniturePrimitiveBoxDeskNoSelect|customDesk|0,30.2,-53,|0,0,0,|50,1,20,|italianOak|^ ]';
  await page.goto('mainApp.html?customSetup=' + encodeURIComponent(legacy));
  await page.evaluate(async () => {
    window.planner = (
      await import(new URL('./src/main.js', window.location.href))
    ).app;
    await window.planner.ready;
    window.planner.selection.pick(window.planner.state.objects[0]);
  });
  const form = page.locator('#selectionDeskForm');
  await expect(form).toHaveValue('italianOak');
  await page.locator('#selectionDeskSize').selectOption('custom');
  await expect(page.locator('#selectionDimensionsHeight')).toBeEditable();
  await page.locator('.tabletop-controls summary').click();
  const radius = page.locator('#selectionDeskRadius');
  await radius.fill('350');
  await radius.press('Tab');
  await expect(page.locator('.tabletop-controls .card-error')).toContainText(
    'radius',
  );
  await expect(radius).toHaveValue('0');
  await page.evaluate(() => window.planner.actions.history.undo());
  await expect(form).toHaveValue('italianOak');
  await expect(page.locator('#selectionDimensionsHeight')).toHaveAttribute(
    'readonly',
    '',
  );
  expect(
    await page.evaluate(() =>
      new URL(window.planner.sharing.createLink()).searchParams.get(
        'customSetup',
      ),
    ),
  ).toBe(legacy);
});

test('keeps the custom size draft while browsing presets in a narrow library', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 560 });
  await page.goto('mainApp.html?customSetup=%5B%20%5D');
  await page.locator('#openLibrary').click();
  await page.locator('#catalogSearch').fill('220x90');
  await page.locator('[data-options="customDesk"]').click();
  const width = page.locator('#customDeskL');
  await width.fill('72');
  const size = page.locator('#customDeskSize');
  await size.selectOption('220x90');
  await expect(width).toBeHidden();
  await size.selectOption('custom');
  await expect(width).toHaveValue('72');
  await page.locator('#customDeskOptions summary').click();
  const card = page.locator('[data-card="customDesk"]');
  expect(
    await card.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await page.locator('[data-product="customDesk"]').click();
  await expect(page.locator('#libraryPanel')).toBeHidden();
  await page.locator('#toggleSelectionPanel').click();
  await expect(page.locator('#selectionDimensionsWidth')).toHaveValue('72');
  await expect(page.locator('#selectionDeskForm')).toHaveValue('natural-oak');
});
