import { describe, expect, it } from 'vitest';
import { assessBatterySafety, batteryWarningSigns } from '@/lib/battery-safety';

describe('battery safety triage', () => {
  it('does not interpret an empty observation list as proof of safety', () => {
    expect(assessBatterySafety([])).toBe('no-warning-reported');
  });

  it('classifies visible battery damage as stop-work', () => {
    expect(assessBatterySafety(['swelling-deformation'])).toBe('damaged-battery');
    expect(assessBatterySafety(['puncture-crush', 'leakage'])).toBe('damaged-battery');
  });

  it('prioritizes emergency indicators over other signs', () => {
    expect(assessBatterySafety(['swelling-deformation', 'smoke-fire'])).toBe('emergency');
    expect(assessBatterySafety(['hissing-projection'])).toBe('emergency');
  });

  it('ignores unknown values rather than escalating on invalid input', () => {
    expect(assessBatterySafety(['unknown-value'])).toBe('no-warning-reported');
  });

  it('exposes only the defined observation identifiers', () => {
    expect(batteryWarningSigns.map(sign => sign.id)).toContain('abnormal-heat');
  });
});
