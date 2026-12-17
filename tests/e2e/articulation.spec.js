import { expect, test } from '@playwright/test';

async function ready(page) {
  await page.evaluate(async () => {
    window.planner = (
      await import(new URL('./src/main.js', window.location.href))
    ).app;
    await window.planner.ready;
  });
}

async function openSetup(page, record = '') {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173\/)/, (route) =>
    route.abort(),
  );
  await page.goto(
    'mainApp.html?customSetup=' + encodeURIComponent('[ ' + record + ' ]'),
  );
  await ready(page);
}

async function start(page, record) {
  await openSetup(page, record);
  await page.locator('#toggleBase').click();
  await expect(page.locator('#selectionTransforms')).toBeHidden();
  await expect(page.locator('#selectionNumericalTransforms')).toBeHidden();
  await expect(page.locator('#selectionPreciseSpacing')).toBeHidden();
}

test('finds an adjustable LX variant and preserves precise collar height across units and unlocking', async ({
  page,
}) => {
  await openSetup(page);
  await page.locator('#catalogSearch').fill('adjustable arm');
  const card = page.locator('[data-card="asusPG32UCWMPanel"]');
  await card
    .getByRole('button', { name: 'ASUS ROG Swift PG32UCWM options' })
    .click();
  const hint = card.getByText('Adjustable arm', { exact: false });
  await expect(hint).toBeHidden();
  await card.getByLabel('Configuration').selectOption('asusPG32UCWMLXPro');
  await expect(hint).toBeVisible();
  await card
    .getByRole('button', { name: 'Add: ASUS ROG Swift PG32UCWM', exact: true })
    .click();
  const lock = page.locator('#toggleBase');
  await lock.click();
  await setNumber(page, 'height', -2);
  await page
    .locator('#measurementUnit')
    .getByText('CM', { exact: true })
    .click();
  await expect(page.locator('#joint-height')).toHaveValue('-5.08');
  await setNumber(page, 'roll', 90);
  await lock.click();
  await expect(page.locator('#selectionNumericalTransforms')).toBeVisible();
  expect((await snapshot(page))[0].pose).toEqual({
    locked: false,
    joints: { height: -50.8, roll: 90 },
    mounts: {},
  });
});

const snapshot = (page) =>
  page.evaluate(() => window.planner.sharing.snapshot());
async function setNumber(page, id, value) {
  const input = page.locator('#joint-' + id);
  await input.fill(String(value));
  await input.press('Enter');
  await expect(input).toHaveValue(String(value));
}

test('mounts a portrait display, reloads the scene and edits a separate copy', async ({
  page,
}) => {
  await start(page, 'Misc|ergotronHXDualCrossbar|0,31.2,-63.5,|0,0,0,|');
  const picker = page.locator('#mountPanel');
  const slot = page.locator('#assemblyComponent');
  await picker.selectOption('lg27GM950BBPanel');
  await expect(picker).toBeEnabled();
  await setNumber(page, 'leftRoll', 90);
  await slot.selectOption('right');
  await picker.selectOption('asusPG32UCWMPanel');
  await expect(picker).toBeEnabled();
  await slot.selectOption('arm');
  await expect(picker).toBeHidden();
  await setNumber(page, 'lift', 10);
  const [original] = await snapshot(page);
  expect(original.pose).toEqual({
    locked: true,
    joints: { leftRoll: 90, lift: 10 },
    mounts: { left: 'lg27GM950BBPanel', right: 'asusPG32UCWMPanel' },
  });
  await page.reload();
  await ready(page);
  expect(await snapshot(page)).toEqual([original]);
  await page.locator('#duplicateAssembly').click();
  await expect.poll(async () => (await snapshot(page)).length).toBe(2);
  await slot.selectOption('left');
  await expect(picker).toHaveValue('lg27GM950BBPanel');
  await page.locator('#resetComponent').click();
  await picker.selectOption('');
  await expect(picker).toBeEnabled();
  await page.locator('#toggleBase').click();
  await expect(page.locator('#selectionTransforms')).toBeVisible();
  const [first, copy] = await snapshot(page);
  expect(first).toEqual(original);
  expect(copy.pose).toEqual({
    locked: false,
    joints: { lift: 10 },
    mounts: { right: 'asusPG32UCWMPanel' },
  });
});

test('picks a panel on the canvas and keeps per-head changes separate from the shared crossbar', async ({
  page,
}) => {
  await start(page, 'Monitor|hftekTripleMP230CN|0,31.2,-63.5,|0,0.2,0,|');
  const slot = page.locator('#assemblyComponent');
  await slot.selectOption('arm');
  await expect(page.locator('#joint-bar')).toBeVisible();
  await page.evaluate(() => {
    const { view, selection } = window.planner;
    const root = selection.pickedObject;
    const marker = root
      .getObjectsByProperty('isObject3D', true)
      .find((n) => n.userData.name === 'VESA_RIGHT');
    const target = marker.getWorldPosition(root.position.clone());
    view.controls.target.copy(target);
    view.camera.position.copy(target);
    view.camera.position.z += 55;
    view.controls.update();
    view.invalidate();
  });
  const canvas = page.locator('#threeCanvas');
  await canvas.click();
  await expect(slot).toHaveValue('right');
  await expect(page.locator('.component-marker')).toHaveText('Right monitor');
  await expect(page.locator('#joint-bar')).toHaveCount(0);
  await setNumber(page, 'rightTilt', -10);
  await canvas.focus();
  await page.keyboard.press('Control+z');
  await expect(page.locator('#joint-rightTilt')).toHaveValue('0');
  await page.keyboard.press('Control+Shift+z');
  await expect(page.locator('#joint-rightTilt')).toHaveValue('-10');
  await slot.selectOption('center');
  await expect(page.locator('#joint-centerTilt')).toHaveValue('0');
  await expect(page.locator('#joint-centerSlide')).toHaveCount(0);
  await page.locator('#resetAssembly').click();
  expect((await snapshot(page))[0].pose.joints).toEqual({});
});

test('attaches a legacy top and restores standing height, accessories and independent copies', async ({
  page,
}) => {
  await start(
    page,
    'FurnitureDeskNoSelect|ikeaGertonBeech|0,28.56,-53,|0,0,0,| Mouse|defaultMouse|9,29.70,-50,|0,0,0,| Furniture|ergolutionsPrimusSchwerlast|0,1,-53,|0,0,0,|',
  );
  const input = page.locator('#joint-height');
  const slider = page.getByRole('slider', { name: 'Frame height slider' });
  await expect(slider).toHaveAttribute('min', '62');
  await expect(slider).toHaveAttribute('max', '128');
  await expect(input).toHaveValue('72');
  await page.locator('#deskTop').selectOption({ index: 1 });
  await expect(page.locator('#deskItemCount')).toContainText('(1)');
  await slider.press('End');
  await expect(input).toHaveValue('128');
  await setNumber(page, 'height', 111.5);
  await expect(page.locator('#surfaceHeight')).toContainText('114.4 cm');
  const records = await snapshot(page);
  expect(records[2].pose.deck).toEqual([0, 1]);
  await page.reload();
  await ready(page);
  await expect(input).toHaveValue('111.5');
  await page.locator('#duplicateAssembly').click();
  await expect.poll(async () => (await snapshot(page)).length).toBe(6);
  await page.locator('#resetAssembly').click();
  await expect(input).toHaveValue('72');
  const after = await snapshot(page);
  expect(after.slice(0, 3)).toEqual(records);
  expect(after[3].pose.deck).toEqual([4, 5]);
  expect(after[5].position[1]).toBeCloseTo(
    records[1].position[1] - 395 / 25.4,
    5,
  );
});
