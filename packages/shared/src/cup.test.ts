import { describe, expect, it } from 'vitest';
import { cupLabel, cupRound } from './types';

describe('NBA Cup notes', () => {
  it('reads the round', () => {
    expect(cupRound({ note: 'NBA Cup - Group Play' })).toBe('Group Play');
    expect(cupRound({ note: 'NBA Cup Championship' })).toBe('Championship');
    expect(cupRound({ note: null })).toBeNull();
  });
  it('labels games for cards', () => {
    expect(cupLabel({ note: 'NBA Cup - Group Play' })).toBe('NBA Cup');
    expect(cupLabel({ note: 'NBA Cup - Quarterfinals' })).toBe('Cup quarterfinal');
    expect(cupLabel({ note: 'NBA Cup - Semifinals' })).toBe('Cup semifinal');
    expect(cupLabel({ note: 'NBA Cup Championship' })).toBe('Cup final');
    expect(cupLabel({ note: 'Preseason' })).toBeNull();
  });
});
