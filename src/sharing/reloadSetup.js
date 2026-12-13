import { importedType } from '../projects/projectRecords.js';
import { articulationOf } from '../models/articulation.js';
import { encodeSetup } from './legacyCodec.js';

// Consume a tab-local snapshot only on reload of the same URL. No writes
// during drags, changes to shared links or implicit storage of imported files.
export function bindReloadSetup({ host, state, sharing, onError }) {
  const key = 'deskspacing.armReload';
  let ready = false;
  let startedWithAssembly = false;
  async function load() {
    let raw;
    try {
      raw = host.sessionStorage.getItem(key);
      if (raw) host.sessionStorage.removeItem(key);
    } catch {
      // Storage may be disabled.
    }
    if (
      raw &&
      host.performance?.getEntriesByType?.('navigation')?.[0]?.type === 'reload'
    ) {
      try {
        const { href, setup, imports } = JSON.parse(raw);
        if (href === host.location.href) {
          const restored = await sharing.restore(setup);
          // A reload can itself restore a deletion. Keep that empty result
          // across further reloads until the user actually opens a new link.
          startedWithAssembly = true;
          if (imports)
            onError(
              new Error(
                'Catalog items restored. Open a saved project to recover imported models.',
              ),
            );
          return restored;
        }
      } catch (error) {
        onError(error);
      }
    }
    return sharing.loadFromUrl();
  }
  function save() {
    if (!ready || (!startedWithAssembly && !state.objects.some(articulationOf)))
      return;
    try {
      const records = sharing.snapshot();
      const catalog = records.filter((record) => record.type !== importedType);
      host.sessionStorage.setItem(
        key,
        JSON.stringify({
          href: host.location.href,
          setup: encodeSetup(catalog),
          imports: catalog.length !== records.length,
        }),
      );
    } catch {
      // A blocked or full tab store does not affect explicit project saves.
    }
  }
  host.addEventListener('pagehide', save);
  return {
    load,
    markReady() {
      startedWithAssembly ||= state.objects.some(articulationOf);
      ready = true;
    },
    dispose() {
      host.removeEventListener('pagehide', save);
    },
  };
}
