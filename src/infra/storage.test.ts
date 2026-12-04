import { describe, expect, it } from 'vitest';
import { createInitialState } from '../engine/simulation';
import { migrateSave, SAVE_SCHEMA_VERSION } from './storage';

describe('Versioned storage & migration pipeline', () => {
  it('migrates a valid versioned save envelope cleanly', () => {
    const state = createInitialState();
    state.lastSoundCue = 'court';
    const migrated = migrateSave({
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    });
    expect(migrated).not.toBeNull();
    expect(migrated?.day).toBe(1);
    expect(migrated?.lastSoundCue).toBe('none');
  });

  it('migrates legacy unversioned saves and backfills missing assets/queues', () => {
    const legacy = createInitialState() as unknown as Record<string, unknown>;
    delete legacy.modalQueue;
    const assets = legacy.assets as Record<string, unknown>;
    delete assets.XAU; // simulate save created before Gold was added

    const migrated = migrateSave(legacy);
    expect(migrated).not.toBeNull();
    expect(migrated?.modalQueue).toEqual([]);
    expect(migrated?.assets.XAU).toBeDefined();
    expect(migrated?.assets.XAU.price).toBeGreaterThan(0);
  });

  it('rejects corrupted, partial, or NaN saves', () => {
    expect(migrateSave(null)).toBeNull();
    expect(migrateSave('broken')).toBeNull();
    expect(migrateSave({ day: 1, cash: Number.NaN })).toBeNull();
    expect(migrateSave({ day: 0, cash: 1000 })).toBeNull();
  });
});
