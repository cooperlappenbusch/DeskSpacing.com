import {
  tabletopPresets,
  tabletopOptions,
  presetById,
} from '../catalog/tabletops.js';
import { materials, materialById } from '../catalog/materials.js';
import { element } from './dom.js';
import { objectToRecord } from '../sharing/sceneRecords.js';

function control(document, container, prefix, suffix, title, options) {
  const field = element(document, options ? 'select' : 'input');
  field.id = prefix + suffix;
  const label = element(document, 'label', '', title);
  label.htmlFor = field.id;
  if (options) {
    for (const { id, name } of options) {
      const option = element(document, 'option', '', name);
      option.value = id;
      field.append(option);
    }
  } else {
    field.type = 'number';
    field.min = '0';
    field.step = 'any';
    field.value = '0';
    field.required = true;
  }
  container.append(label, field);
}

export function renderTabletopControls(document, container, prefix) {
  const catalog = prefix === 'customDesk';
  if (catalog) {
    const canvas = element(document, 'canvas', 'tabletop-preview');
    canvas.id = 'tabletopPreview';
    canvas.setAttribute('role', 'img');
    container.append(canvas);
  }
  control(document, container, prefix, 'Size', 'Tabletop size', [
    { id: 'custom', name: 'Custom size' },
    ...tabletopPresets,
  ]);
  if (catalog) {
    const thickness = element(
      document,
      'p',
      'muted',
      'Fixed sizes are 30 mm thick.',
    );
    thickness.id = 'customDeskThicknessHint';
    thickness.hidden = true;
    container.append(thickness);
  }
  if (!catalog)
    control(document, container, prefix, 'Form', 'Material', materials);
  const details = element(document, 'details', 'tabletop-details');
  details.append(element(document, 'summary', '', 'Edges and grain'));
  control(document, details, prefix, 'Edge', 'Edge profile', [
    { id: 'square', name: 'Square' },
    { id: 'bevel', name: 'Bevel' },
  ]);
  control(document, details, prefix, 'Radius', 'Corner radius (mm)');
  control(document, details, prefix, 'Grain', 'Grain direction', [
    { id: 'width', name: 'Along width' },
    { id: 'depth', name: 'Along depth' },
  ]);
  container.append(details);
}

function readOptions(document, prefix, dimensions, radius) {
  const field = (suffix) => document.getElementById(prefix + suffix);
  const preset = field('Size').value || 'custom';
  return tabletopOptions({
    preset,
    dimensions: preset === 'custom' ? dimensions : undefined,
    material: field('Form').value,
    edge: field('Edge').value,
    radius: radius ?? field('Radius').valueAsNumber / 25.4,
    grain: field('Grain').value,
  });
}
export function readTabletopDraft(document, readInches) {
  return readOptions(
    document,
    'customDesk',
    ['L', 'H', 'W'].map((axis) =>
      readInches(document.getElementById('customDesk' + axis)),
    ),
  );
}

export function bindTabletopControls({
  document,
  selection,
  actions,
  measurementUI,
  factory,
  preview,
}) {
  const form = document.getElementById('customDeskOptions');
  const sizes = form.querySelector('.tabletop-sizes');
  const canvas = document.getElementById('tabletopPreview');
  const panel = element(
    document,
    'section',
    'inspector-section tabletop-controls',
  );
  panel.hidden = true;
  document.getElementById('selectionNumericalTransforms').before(panel);
  renderTabletopControls(document, panel, 'selectionDesk');
  const classic = element(document, 'option', '', 'Original size');
  classic.value = '';
  classic.disabled = true;
  const originalFinish = element(document, 'option', '', 'Original finish');
  originalFinish.value = '';
  originalFinish.disabled = true;
  document.getElementById('selectionDeskSize').prepend(classic);
  document.getElementById('selectionDeskForm').prepend(originalFinish);
  const error = element(document, 'p', 'card-error');
  error.setAttribute('role', 'alert');
  panel.append(error);
  let draft;
  function refreshDraft() {
    if (form.hidden) {
      draft?.dispose();
      draft = null;
      return;
    }
    const preset = presetById(document.getElementById('customDeskSize').value);
    sizes.hidden = Boolean(preset);
    document.getElementById('customDeskThicknessHint').hidden = !preset;
    for (const input of sizes.querySelectorAll('input'))
      input.disabled = Boolean(preset);
    let options;
    try {
      options = readTabletopDraft(document, measurementUI.readInches);
    } catch {
      canvas.hidden = true;
      return;
    }
    const { dimensions, tabletop, texture } = options;
    draft ??= factory.createTabletopMesh();
    draft.prepare(dimensions, tabletop, texture).commit();
    canvas.hidden = false;
    canvas.setAttribute(
      'aria-label',
      (preset?.name ?? 'Custom tabletop') + ' · ' + materialById(texture).name,
    );
    preview.draw(canvas, draft.mesh);
  }
  const observer = new document.defaultView.MutationObserver(refreshDraft);
  observer.observe(form, { attributes: true, attributeFilter: ['hidden'] });
  form.addEventListener('input', refreshDraft);

  const field = (suffix) => document.getElementById('selectionDesk' + suffix);
  let lastGeometry, lastConfig;
  function refreshSelection(force = false) {
    const object = selection.pickedObject;
    panel.hidden = object?.userData.objectName !== 'customDesk';
    if (panel.hidden) {
      lastGeometry = lastConfig = null;
      return;
    }
    const mesh = object.children[0];
    const { tabletop, texture } = objectToRecord(object);
    // Geometry and frozen configuration change independently on undo.
    if (!force && lastGeometry === mesh.geometry && lastConfig === tabletop)
      return;
    lastGeometry = mesh.geometry;
    lastConfig = tabletop;
    error.hidden = true;
    classic.hidden = Boolean(tabletop);
    originalFinish.hidden = materials.some((m) => m.id === texture);
    field('Size').value = tabletop?.preset ?? '';
    field('Form').value = originalFinish.hidden ? texture : '';
    field('Edge').value = tabletop?.edge ?? 'square';
    field('Grain').value = tabletop?.grain ?? 'width';
    field('Radius').value = String(
      Number(((tabletop?.radius ?? 0) * 25.4).toFixed(8)),
    );
    const image = document.getElementById('selectionPreview');
    const variation = document.getElementById('selectionVariation');
    if (tabletop) {
      variation.textContent =
        materialById(texture).name +
        ' · ' +
        (presetById(tabletop.preset)?.name ?? 'Custom size');
    } else {
      variation.textContent = originalFinish.hidden
        ? materialById(texture).name
        : 'Original finish';
    }
    const live =
      image.querySelector('canvas') ??
      element(document, 'canvas', 'tabletop-preview');
    image.replaceChildren(live);
    live.hidden = false;
    preview.draw(live, object.children[0]);
    document.getElementById('selectionStatus').textContent =
      'Selected Custom Desk, ' + variation.textContent + '.';
  }
  function change(event) {
    const object = selection.pickedObject;
    if (panel.hidden) return;
    try {
      const current = objectToRecord(object);
      const options = readOptions(
        document,
        'selectionDesk',
        current.dimensions,
        event.target === field('Radius') ? undefined : current.tabletop?.radius,
      );
      actions.configureTabletop(object, options);
    } catch (reason) {
      refreshSelection(true);
      error.hidden = false;
      error.textContent = reason.message;
    }
  }
  panel.addEventListener('change', change);
  const unselect = selection.subscribe(() => refreshSelection(true));
  const unsubscribe = actions.history.subscribe(() => {
    if (!actions.history.isPending) refreshSelection();
  });
  return {
    refresh() {
      refreshDraft();
      refreshSelection(true);
    },
    dispose() {
      observer.disconnect();
      draft?.dispose();
      unselect();
      unsubscribe();
      panel.removeEventListener('change', change);
      form.removeEventListener('input', refreshDraft);
      panel.remove();
    },
  };
}
