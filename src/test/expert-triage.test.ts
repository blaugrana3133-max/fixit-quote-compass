import { describe, expect, it } from 'vitest';
import { buildExpertTriage, triageScenarios } from '@/lib/expert-triage';

describe('expert diagnostic triage', () => {
  it('offers camera and audio scenarios with actionable first-line checks', () => {
    const camera = triageScenarios.find(item => item.id === 'camera');
    const audio = triageScenarios.find(item => item.id === 'audio');
    expect(camera?.observations.length).toBeGreaterThanOrEqual(4);
    expect(audio?.observations.length).toBeGreaterThanOrEqual(4);
    expect(buildExpertTriage('camera', ['camera-one-app'])?.nextChecks.join(' ').toLowerCase()).toContain('autorisations');
    expect(buildExpertTriage('audio', ['audio-bluetooth-route'])?.nextChecks.join(' ').toLowerCase()).toContain('sortie audio');
  });

  it('keeps hypotheses explicitly provisional when evidence is limited', () => {
    const result = buildExpertTriage('camera', ['camera-one-app']);
    expect(result?.hypotheses[0]?.confidence).toBe('piste à examiner');
    expect(result?.message).toContain('uniquement');
  });

  it('stops relevant tests when a general battery or thermal warning is selected', () => {
    expect(buildExpertTriage('audio', ['abnormal-heat'])?.safetyStop).toBe(true);
    expect(buildExpertTriage('camera', ['smoke-fire'])?.safetyStop).toBe(true);
    expect(buildExpertTriage('camera', ['camera-one-app'])?.safetyStop).toBe(false);
  });


  it('offers startup and boot-loop triage with data-preserving first steps', () => {
    const startup = triageScenarios.find(item => item.id === 'startup');
    expect(startup?.observations.length).toBeGreaterThanOrEqual(7);
    const result = buildExpertTriage('startup', ['startup-logo-loop', 'startup-after-update']);
    expect(result?.hypotheses.map(item => item.id)).toContain('startup-software');
    expect(result?.nextChecks.join(' ').toLowerCase()).toContain('sans lancer d’effacement');
    expect(result?.safetyStop).toBe(false);
  });

  it('flags wet, hot or swollen devices during startup triage', () => {
    expect(buildExpertTriage('startup', ['recent-liquid'])?.safetyStop).toBe(true);
    expect(buildExpertTriage('startup', ['abnormal-heat'])?.safetyStop).toBe(true);
    expect(buildExpertTriage('startup', ['swelling'])?.safetyStop).toBe(true);
  });

  it('offers touch-screen triage that separates panel, accessory and charging clues', () => {
    const touch = triageScenarios.find(item => item.id === 'touch');
    expect(touch?.observations.length).toBeGreaterThanOrEqual(5);
    expect(buildExpertTriage('touch', ['touch-dead-zone'])?.hypotheses[0]?.id).toBe('touch-panel');
    expect(buildExpertTriage('touch', ['touch-charging-only'])?.hypotheses[0]?.id).toBe('touch-power');
    expect(buildExpertTriage('touch', ['touch-protector'])?.hypotheses[0]?.id).toBe('touch-accessory');
  });

  it('returns no result for an unknown scenario', () => {
    expect(buildExpertTriage('unknown', [])).toBeNull();
  });

  it('suppresses normal diagnostic hypotheses and checks when a safety stop is selected', () => {
    const result = buildExpertTriage('audio', ['audio-bluetooth-route', 'abnormal-heat']);
    expect(result?.safetyStop).toBe(true);
    expect(result?.hypotheses).toEqual([]);
    expect(result?.nextChecks.join(' ').toLowerCase()).toContain('charge');
    expect(result?.nextChecks.join(' ').toLowerCase()).not.toContain('sortie audio');
  });

  it('requires both multiple matching clues and meaningful evidence coverage for stronger wording', () => {
    const limited = buildExpertTriage('startup', ['startup-logo-loop', 'startup-after-impact']);
    expect(limited?.hypotheses.find(item => item.id === 'startup-power')?.confidence).toBe('piste à examiner');

    const concordant = buildExpertTriage('startup', ['startup-logo-loop', 'startup-after-update']);
    expect(concordant?.hypotheses.find(item => item.id === 'startup-software')?.confidence).toBe('indices concordants');
  });

  it('does not inflate evidence scores when an observation is selected more than once', () => {
    const once = buildExpertTriage('camera', ['camera-one-app']);
    const repeated = buildExpertTriage('camera', ['camera-one-app', 'camera-one-app']);
    expect(repeated?.hypotheses).toEqual(once?.hypotheses);
  });

});
