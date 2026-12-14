/**
 * notesStore.versions.test.js (Release 1.11.6)
 *
 * Regresión del historial de versiones de una nota (`saveVersion`).
 *
 * El bug: el podado de versiones usaba `orderBy(...)` sobre una Collection de
 * Dexie (`where('noteId').equals(...)`). `orderBy` sólo existe en Table, así
 * que cada intento de podar tiraba "…orderBy is not a function", se reportaba
 * como RUNTIME_ERROR (operación `saveVersion`) y la nota quedaba SIN podar
 * (crecimiento indefinido de `note_versions`). El resto del guardado funcionaba
 * porque el `add` venía antes del fallo.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import appDB from '../../core/db/appDB';
import { reportError } from '../../core/error/reportError';
import { saveVersion, getVersions } from './notesStore';

// Se mockea el reportero para poder afirmar que el podado NO vuelve a fallar
// (con el bug, reportError se llamaba con la TypeError en cada guardado).
vi.mock('../../core/error/reportError', () => ({
  reportError: vi.fn(),
}));

const NOTE_ID = 15;
const MAX = 50;

/** Sembrado determinístico: versiones con createdAt estrictamente creciente. */
async function sembrarVersiones(cantidad, inicio = 0) {
  const filas = [];
  for (let i = 0; i < cantidad; i++) {
    const n = inicio + i;
    filas.push({
      noteId: NOTE_ID,
      title: `v${n}`,
      content: `contenido ${n}`,
      // ISO con segundos únicos: `sortBy('createdAt')` tiene orden total.
      createdAt: `2026-01-01T00:00:${String(n).padStart(2, "0")}.000Z`,
    });
  }
  await appDB.note_versions.bulkAdd(filas);
  return filas;
}

const contar = () => appDB.note_versions.where('noteId').equals(NOTE_ID).count();

describe('notesStore · historial de versiones (1.11.6)', () => {
  beforeEach(async () => {
    await appDB.note_versions.clear();
    vi.clearAllMocks();
  });

  it('podado real: deja exactamente 50 versiones y no reporta errores', async () => {
    await sembrarVersiones(55); // 55 versiones de la nota 15
    // Ids de las sembradas en orden ASC por createdAt (el podado debe seguir
    // ESE orden, no el de llegada).
    const idsSembradas = (await appDB.note_versions.where('noteId').equals(NOTE_ID).toArray())
      .map((v) => ({ id: v.id, createdAt: v.createdAt }))
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
      .map((v) => v.id);
    expect(await contar()).toBe(55);

    // Este guardado es el que disparaba el RUNTIME_ERROR en producción.
    await saveVersion(NOTE_ID, { title: 'nueva', content: 'ok' });

    expect(await contar()).toBe(MAX);
    // Se conservan las 50 MÁS RECIENTES por createdAt y se eliminan las 6 más
    // viejas (el orden debe ser por fecha, no por orden de llegada).
    const sobrevivientes = (await appDB.note_versions.where('noteId').equals(NOTE_ID).toArray())
      .map((v) => v.id);
    idsSembradas.slice(0, 6).forEach((id) => {
      expect(sobrevivientes, `id viejo ${id} debió podarse`).not.toContain(id);
    });
    idsSembradas.slice(6).forEach((id) => {
      expect(sobrevivientes, `id ${id} debía conservarse`).toContain(id);
    });
    // La versión recién guardada sigue siendo la última.
    const lista = await getVersions(NOTE_ID);
    expect(lista[0].title).toBe('nueva');
    // Sin esto, el bug volvía a aparecer en cada escritura.
    expect(reportError).not.toHaveBeenCalled();
  });

  it('no poda si al guardar se llega exactamente al tope', async () => {
    const sembradas = await sembrarVersiones(49);
    const idsReales = (await appDB.note_versions.where('noteId').equals(NOTE_ID).toArray())
      .map((v) => ({ id: v.id, createdAt: v.createdAt }))
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    const masVieja = idsReales[0].id;

    await saveVersion(NOTE_ID, { title: 'ultima', content: '' }); // 50 en total

    expect(await contar()).toBe(MAX);
    // Nada se eliminó: la versión más vieja sigue ahí.
    expect(
      (await appDB.note_versions.where('id').equals(masVieja).count())
    ).toBe(1);
    expect(sembradas).toHaveLength(49);
    expect(reportError).not.toHaveBeenCalled();
  });

  it('podado incremental: guardar sucesivamente nunca supera el tope', async () => {
    await sembrarVersiones(52);
    for (let i = 0; i < 10; i++) {
      await saveVersion(NOTE_ID, { title: `guardada ${i}`, content: '' });
    }
    expect(await contar()).toBe(MAX);
    expect(reportError).not.toHaveBeenCalled();
  });

  it('el historial de una nota no afecta al de otra', async () => {
    await sembrarVersiones(55);
    await appDB.note_versions.add({
      noteId: 99,
      title: 'otra',
      content: '',
      createdAt: '2026-01-02T00:00:00.000Z',
    });
    await saveVersion(NOTE_ID, { title: 'nueva', content: '' });
    expect(await contar()).toBe(MAX);
    expect(await appDB.note_versions.where('noteId').equals(99).count()).toBe(1);
    expect(reportError).not.toHaveBeenCalled();
  });
});
