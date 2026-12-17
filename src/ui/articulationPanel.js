import { Vector3 } from 'three';
import { articulationOf } from '../models/articulation.js';
import { panels, compatiblePanel } from '../catalog/articulations.js';
import { isAccessory, isTabletop } from '../catalog/deskFrames.js';
import { describeObject } from './objectPresentation.js';
import { element } from './dom.js';

export function bindArticulationPanel({
  document,
  selection,
  actions,
  state,
  measurements,
  view,
  feedback,
}) {
  const arm = actions.articulation;
  const byId = (id) => document.getElementById(id);
  const section = byId('assemblyControls');
  const lock = byId('toggleBase');
  const component = byId('assemblyComponent');
  const picker = byId('mountPanel');
  const duplicate = byId('duplicateAssembly');
  const fields = byId('jointFields');
  const hint = byId('jointHint');
  const defaultHint = hint.textContent;
  const cleanup = [];
  let disposed = false;
  let indicators = [];
  let anchor = null;
  let rig, selected;
  const pending = new WeakSet();
  const badge = element(document, 'span', 'component-marker');
  badge.setAttribute('aria-hidden', 'true');
  badge.hidden = true;
  byId('rightSideContainer').append(badge);
  const point = new Vector3();
  function project() {
    if (!anchor) return;
    anchor.getAnchor(point).project(view.camera);
    badge.hidden =
      Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 1;
    badge.style.left = (point.x + 1) * 50 + '%';
    badge.style.top = (1 - point.y) * 50 + '%';
  }

  function option(value, label) {
    const node = element(document, 'option', '', label);
    node.value = value;
    return node;
  }
  function populatePanels() {
    const mount = rig?.mounts.get(component.value);
    byId('mountOptions').hidden = !mount || !rig.locked;
    if (!mount || !rig.locked) return;
    const compatible = (id) =>
      compatiblePanel(rig.definition, component.value, id);
    picker.replaceChildren(
      option('', mount.panel ? 'Remove monitor' : 'Empty mount'),
    );
    for (const object of state.objects) {
      const id = object.userData.objectName;
      if (compatible(id))
        picker.append(option(object.uuid, 'In setup · ' + object.name));
    }
    for (const [product, info] of Object.entries(panels))
      if (compatible(product)) picker.append(option(product, info.label));
    picker.value = mount.panel?.product ?? '';
    picker.disabled = pending.has(mount);
  }

  const topPicker = byId('deskTop');
  const items = byId('deskItems');
  let displayedDeck = [];
  function populateDesk() {
    if (!rig?.locked || !rig.deck) return;
    displayedDeck = rig.deck.slice();
    const [top, ...attached] = rig.deck;
    const objects = state.objects;
    const label = (o) =>
      describeObject(o).name + ' · ' + (objects.indexOf(o) + 1);
    topPicker.replaceChildren(option('', 'No tabletop'));
    const controls = [];
    for (const o of objects) {
      const owner = actions.desks.owner(o);
      if (owner && owner !== selected) continue;
      if (isTabletop(o.userData.objectName))
        topPicker.append(option(o.uuid, label(o)));
      if (!top || !isAccessory(o.userData.objectName)) continue;
      const row = element(document, 'label');
      const check = element(document, 'input');
      check.type = 'checkbox';
      check.value = o.uuid;
      check.checked = attached.includes(o);
      row.append(check, element(document, 'span', '', label(o)));
      controls.push(row);
    }
    topPicker.value = top?.uuid ?? '';
    byId('deskContents').hidden = !top || !controls.length;
    byId('deskItemCount').textContent =
      'Move with desk (' + attached.length + ')';
    items.replaceChildren(...controls);
  }

  function addJoint(joint) {
    const { def } = joint;
    const object = selected;
    const field = element(document, 'div', 'joint-field');
    const slide = def.type === 'prismatic';
    const frame = rig.definition.frame;
    const unit = frame ? 'cm' : slide ? measurements.unit : '°';
    const scale = slide ? (unit === 'cm' ? 10 : 25.4) : 1;
    const display = (value) => String(Number((value / scale).toFixed(6)));
    const label = element(document, 'label', '', def.label + ' (' + unit + ')');
    const slider = element(document, 'input');
    slider.type = 'range';
    const sliderScale = frame ? scale : 1;
    slider.min = def.min / sliderScale;
    slider.max = def.max / sliderScale;
    slider.step = frame ? 0.1 : Number.isInteger(def.min) ? 1 : 0.1;
    const input = element(document, 'input');
    input.type = 'number';
    input.min = display(def.min);
    input.max = display(def.max);
    input.step = 'any';
    input.title = slider.title = input.min + ' to ' + input.max + ' ' + unit;
    input.id = 'joint-' + def.id;
    input.setAttribute('aria-describedby', 'jointHint');
    label.htmlFor = input.id;
    slider.setAttribute('aria-label', def.label + ' slider');
    const refresh = () => {
      const value = joint.read();
      slider.value = value / sliderScale;
      if (frame) {
        const top = rig.deck[0];
        byId('surfaceHeight').textContent = top
          ? 'Tabletop surface · ' +
            Number(
              (value / 10 + actions.desks.thickness(top) * 2.54).toFixed(2),
            ) +
            ' cm'
          : 'Frame only. Add a standalone tabletop from Desks.';
      }
      input.value = display(value);
      slider.setAttribute('aria-valuetext', input.value + ' ' + unit);
    };
    let drag;
    function apply(value, group) {
      try {
        arm.adjust(object, def.id, value, group);
      } catch (error) {
        feedback.error(error);
      }
      refresh();
    }
    slider.addEventListener('input', () =>
      apply(slider.valueAsNumber * sliderScale, (drag ??= {})),
    );
    slider.addEventListener('change', () => {
      drag = undefined;
    });
    input.addEventListener('change', () => {
      if (!input.checkValidity()) {
        feedback.error(
          new Error(
            `Enter ${input.min} to ${input.max} ${unit} for ${def.label.toLowerCase()}.`,
          ),
        );
        refresh();
        return;
      }
      // Map displayed, rounded endpoints back to exact stops.
      const number = input.valueAsNumber;
      if (!Number.isFinite(number) || number === Number(display(joint.read())))
        return refresh();
      apply(
        number === Number(input.min)
          ? def.min
          : number === Number(input.max)
            ? def.max
            : number * scale,
      );
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') refresh();
      if (['Escape', 'Enter'].includes(event.key)) {
        event.preventDefault();
        input.blur();
      }
    });
    field.append(label, slider, input);
    fields.append(field);
    indicators.push(refresh);
    anchor = joint;
  }

  function render() {
    displayedDeck = [];
    selected = selection.pickedObject;
    rig = articulationOf(selected);
    section.hidden = !rig;
    badge.hidden = true;
    anchor = null;
    indicators = [];
    fields.replaceChildren();
    if (!rig) return;
    const { locked, definition } = rig;
    byId('deskAttachments').hidden = !definition.frame;
    component.hidden =
      byId('componentLabel').hidden =
      byId('resetComponent').hidden =
        Boolean(definition.frame);
    byId('resetAssembly').textContent = definition.frame
      ? 'Reset height'
      : 'Reset all';
    hint.textContent = definition.frame
      ? definition.warning
      : definition.warning
        ? defaultHint + ' ' + definition.warning
        : defaultHint;
    byId('assemblyMode').textContent = locked
      ? 'Adjust · Base locked'
      : definition.frame
        ? 'Standing desk'
        : 'Assembly';
    lock.textContent = locked
      ? 'Unlock base'
      : definition.frame
        ? 'Lock base & adjust height'
        : 'Lock base & adjust';
    lock.setAttribute('aria-expanded', String(locked));
    lock.setAttribute('aria-controls', 'adjustments');
    byId('adjustments').hidden = !locked;
    if (!locked) return;
    component.replaceChildren(
      ...Object.entries(definition.components).map(([id, name]) =>
        option(id, name),
      ),
    );
    component.value = selection.pickedComponent;
    badge.textContent = definition.components[component.value];
    populatePanels();
    populateDesk();
    for (const joint of rig.joints.values())
      if (joint.def.component === component.value) addJoint(joint);
    indicators.forEach((refresh) => refresh());
    project();
  }
  function listen(node, type, callback) {
    node.addEventListener(type, callback);
    cleanup.push(() => node.removeEventListener(type, callback));
  }
  function changeDesk(handler) {
    try {
      handler();
    } catch (error) {
      feedback.error(error);
    }
    populateDesk();
  }
  listen(topPicker, 'change', () =>
    changeDesk(() =>
      actions.desks.attach(
        selected,
        state.objects.find((o) => o.uuid === topPicker.value),
      ),
    ),
  );
  listen(items, 'change', (event) =>
    changeDesk(() =>
      actions.desks.include(
        selected,
        state.objects.find((o) => o.uuid === event.target.value),
        event.target.checked,
      ),
    ),
  );
  listen(lock, 'click', () => arm.lock(selected, !rig.locked));
  listen(component, 'change', () => selection.pick(selected, component.value));
  listen(byId('resetComponent'), 'click', () =>
    arm.reset(selected, component.value),
  );
  listen(byId('resetAssembly'), 'click', () => arm.reset(selected));
  listen(picker, 'change', async () => {
    const slot = component.value;
    const mount = rig.mounts.get(slot);
    const choice =
      state.objects.find((o) => o.uuid === picker.value) ||
      picker.value ||
      null;
    pending.add(mount);
    picker.disabled = true;
    try {
      await arm.mount(selected, slot, choice);
    } catch (error) {
      if (!disposed) feedback.error(error);
    } finally {
      pending.delete(mount);
      if (!disposed) populatePanels();
    }
  });
  listen(duplicate, 'click', async () => {
    duplicate.disabled = true;
    try {
      if ((await arm.duplicate(selected)) && !disposed)
        feedback.success(
          'Copy selected at the original position.' +
            (rig?.locked ? ' Unlock its base to move it.' : ''),
        );
    } catch (error) {
      if (!disposed) feedback.error(error);
    } finally {
      duplicate.disabled = false;
    }
  });
  cleanup.push(
    selection.subscribe(render),
    measurements.subscribe(render),
    view.subscribeRender(project),
    state.subscribe(() => {
      populatePanels();
      populateDesk();
    }),
    actions.history.subscribe(() => {
      if (!rig?.locked || actions.history.isPending) return;
      if (
        rig.deck &&
        (rig.deck.length !== displayedDeck.length ||
          rig.deck.some((item, i) => item !== displayedDeck[i]))
      )
        populateDesk();
      indicators.forEach((refresh) => refresh());
      const mount = rig.mounts.get(component.value);
      if (mount && picker.value !== (mount.panel?.product ?? ''))
        populatePanels();
    }),
  );
  return () => {
    disposed = true;
    cleanup.forEach((remove) => remove());
    fields.replaceChildren();
    badge.remove();
  };
}
