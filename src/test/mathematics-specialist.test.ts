import { describe, expect, it } from 'vitest';
import { mathematicsCases, mathematicsKnowledge, mathematicsQuiz } from '@/lib/mathematics-specialist';

describe('mathematics specialist knowledge', () => {
  it('contains the advanced research domains added in V59', () => {
    const ids = new Set(mathematicsKnowledge.map(article => article.id));
    for (const id of [
      'math-measure-probability', 'math-functional-analysis-advanced-v59',
      'math-calculus-variations', 'math-pde-advanced', 'math-differential-geometry',
      'math-algebraic-topology', 'math-homological-algebra', 'math-representation-theory',
      'math-coding-theory', 'math-information-theory-advanced-v59',
      'math-stochastic-calculus', 'math-causal-inference', 'math-bayesian-computation',
      'math-numerical-pde', 'math-convex-duality', 'math-quantum-information',
      'math-category-theory-advanced-v59', 'math-proof-assistant',
    ]) expect(ids.has(id)).toBe(true);
  });

  it('keeps article, quiz and case identifiers unique', () => {
    for (const ids of [
      mathematicsKnowledge.map(item => item.id),
      mathematicsQuiz.map(item => item.id),
      mathematicsCases.map(item => item.id),
    ]) expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every article learning checks and every case a valid article', () => {
    const ids = new Set(mathematicsKnowledge.map(article => article.id));
    for (const article of mathematicsKnowledge) {
      expect(article.questions.length).toBeGreaterThan(0);
      expect(article.checks.length).toBeGreaterThan(0);
      expect(article.stopConditions.length).toBeGreaterThan(0);
      expect(article.record.length).toBeGreaterThan(0);
    }
    for (const item of mathematicsCases) {
      expect(ids.has(item.articleId)).toBe(true);
      expect(item.options.some(option => option.id === item.answer)).toBe(true);
    }
    for (const item of mathematicsQuiz) expect(item.options.some(option => option.id === item.answer)).toBe(true);
  });
});

describe('mathematics specialist V60 expansion', () => {
  it('contains deep specialist topics across pure and applied mathematics', () => {
    const ids = new Set(mathematicsKnowledge.map(article => article.id));
    for (const id of [
      'math-analytic-number-theory-v60', 'math-algebraic-number-theory-v60', 'math-diophantine-v60',
      'math-harmonic-analysis-v60', 'math-microlocal-analysis-v60', 'math-differential-forms-v60',
      'math-symplectic-geometry-v60', 'math-k-theory-v60', 'math-operator-algebras-v60',
      'math-model-theory-v60', 'math-proof-computability-v60', 'math-tropical-geometry-v60',
      'math-persistent-homology-v60', 'math-optimal-control-v60', 'math-inverse-problems-v60',
      'math-numerical-linear-algebra-v60', 'math-automatic-differentiation-v60', 'math-fractional-calculus-v60',
    ]) expect(ids.has(id)).toBe(true);
  });
  it('keeps new identifiers unique and all new references valid', () => {
    expect(new Set(mathematicsKnowledge.map(item => item.id)).size).toBe(mathematicsKnowledge.length);
    expect(new Set(mathematicsQuiz.map(item => item.id)).size).toBe(mathematicsQuiz.length);
    expect(new Set(mathematicsCases.map(item => item.id)).size).toBe(mathematicsCases.length);
    const ids = new Set(mathematicsKnowledge.map(item => item.id));
    for (const item of mathematicsCases) {
      expect(ids.has(item.articleId)).toBe(true);
      expect(item.options.some(option => option.id === item.answer)).toBe(true);
    }
    for (const item of mathematicsQuiz) expect(item.options.some(option => option.id === item.answer)).toBe(true);
  });
});

describe('mathematics specialist V69 expansion', () => {
  it('covers advanced applied mathematics and engineering methods', () => {
    const ids = new Set(mathematicsKnowledge.map(article => article.id));
    for (const id of [
      'math-stochastic-processes-v69', 'math-time-series-v69', 'math-design-experiments-v69',
      'math-reliability-survival-v69', 'math-information-theory-v69', 'math-perturbation-asymptotics-v69',
      'math-finite-element-v69', 'math-finite-volume-v69', 'math-optimization-algorithms-v69',
      'math-uncertainty-propagation-v69', 'math-dimensional-analysis-v69',
      'math-signal-processing-v69', 'math-graphical-models-v69',
    ]) expect(ids.has(id)).toBe(true);
  });
  it('adds applied quiz and case studies with valid article links', () => {
    const quizIds = new Set(mathematicsQuiz.map(item => item.id));
    for (const id of [
      'math-v69-markov', 'math-v69-timeseries', 'math-v69-reliability', 'math-v69-uncertainty',
      'math-v69-fem', 'math-v69-signal', 'math-v69-optimization', 'math-v69-dimension',
    ]) expect(quizIds.has(id)).toBe(true);
    const caseIds = new Set(mathematicsCases.map(item => item.id));
    for (const id of [
      'math-v69-case-markov', 'math-v69-case-series', 'math-v69-case-fem',
      'math-v69-case-uncertainty', 'math-v69-case-signal', 'math-v69-case-doe',
    ]) expect(caseIds.has(id)).toBe(true);
    const articles = new Set(mathematicsKnowledge.map(item => item.id));
    for (const item of mathematicsCases) {
      expect(articles.has(item.articleId)).toBe(true);
      expect(item.options.some(option => option.id === item.answer)).toBe(true);
    }
  });
});
