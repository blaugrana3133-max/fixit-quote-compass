// @ts-nocheck -- imported V84 code, strict typing pending
/** Pure, dependency-free mathematical helpers. Inputs are validated; no hidden persistence. */
export function gcd(a: number, b: number): number {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) throw new RangeError('gcd requires safe integers');
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}
export function lcm(a: number, b: number): number {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) throw new RangeError('lcm requires safe integers');
  if (a === 0 || b === 0) return 0;
  const result = Math.abs((a / gcd(a, b)) * b);
  if (!Number.isSafeInteger(result)) throw new RangeError('lcm exceeds safe integer range');
  return result;
}
export function isPrime(n: number): boolean {
  if (!Number.isSafeInteger(n)) throw new RangeError('isPrime requires a safe integer');
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d <= Math.sqrt(n); d += 2) if (n % d === 0) return false;
  return true;
}
export function primeFactorization(n: number): Array<{ prime: number; exponent: number }> {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError('primeFactorization requires a positive safe integer');
  const factors: Array<{ prime: number; exponent: number }> = [];
  for (let p = 2; p <= Math.sqrt(n); p += p === 2 ? 1 : 2) {
    if (n % p !== 0) continue;
    let exponent = 0;
    while (n % p === 0) { n /= p; exponent += 1; }
    factors.push({ prime: p, exponent });
  }
  if (n > 1) factors.push({ prime: n, exponent: 1 });
  return factors;
}
export function mean(values: readonly number[]): number {
  if (!values.length || values.some(v => !Number.isFinite(v))) throw new RangeError('mean requires finite non-empty values');
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
export function variance(values: readonly number[], sample = false): number {
  if (values.length < (sample ? 2 : 1) || values.some(v => !Number.isFinite(v))) throw new RangeError('insufficient finite values');
  const m = mean(values);
  return values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (values.length - (sample ? 1 : 0));
}
export function median(values: readonly number[]): number {
  if (!values.length || values.some(v => !Number.isFinite(v))) throw new RangeError('median requires finite non-empty values');
  const sorted = [...values].sort((a, b) => a - b), mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
export function dot(a: readonly number[], b: readonly number[]): number {
  if (!a.length || a.length !== b.length || [...a, ...b].some(v => !Number.isFinite(v))) throw new RangeError('dot requires equally sized finite vectors');
  return a.reduce((sum, v, i) => sum + v * b[i], 0);
}
export function multiplyMatrices(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  if (!a.length || !b.length || !a[0].length || !b[0].length || a.some(r => r.length !== a[0].length) || b.some(r => r.length !== b[0].length) || a[0].length !== b.length || [...a.flat(), ...b.flat()].some(v => !Number.isFinite(v))) throw new RangeError('incompatible or non-finite matrices');
  return a.map(row => b[0].map((_, j) => row.reduce((sum, value, k) => sum + value * b[k][j], 0)));
}
export function determinant2x2([[a, b], [c, d]]: readonly [readonly [number, number], readonly [number, number]]): number { return a * d - b * c; }
export function bisection(f: (x: number) => number, left: number, right: number, tolerance = 1e-10, maxIterations = 200): { root: number; iterations: number; residual: number } {
  if (![left, right, tolerance].every(Number.isFinite) || !(left < right) || tolerance <= 0 || !Number.isInteger(maxIterations) || maxIterations < 1) throw new RangeError('invalid bisection bounds or settings');
  let fl = f(left), fr = f(right);
  if (!Number.isFinite(fl) || !Number.isFinite(fr) || fl * fr > 0) throw new RangeError('interval must bracket a root with finite endpoint values');
  if (fl === 0) return { root: left, iterations: 0, residual: 0 };
  if (fr === 0) return { root: right, iterations: 0, residual: 0 };
  for (let i = 1; i <= maxIterations; i++) {
    const mid = left + (right - left) / 2, fm = f(mid);
    if (!Number.isFinite(fm)) throw new RangeError('function returned a non-finite value');
    if (fm === 0 || (right - left) / 2 <= tolerance) return { root: mid, iterations: i, residual: Math.abs(fm) };
    if (Math.sign(fl) === Math.sign(fm)) { left = mid; fl = fm; } else { right = mid; fr = fm; }
  }
  const root = left + (right - left) / 2;
  return { root, iterations: maxIterations, residual: Math.abs(f(root)) };
}
export function linearRegression(x: readonly number[], y: readonly number[]): { slope: number; intercept: number; rSquared: number } {
  if (x.length !== y.length || x.length < 2 || [...x, ...y].some(v => !Number.isFinite(v))) throw new RangeError('regression requires paired finite values');
  const mx = mean(x), my = mean(y), sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  if (sxx === 0) throw new RangeError('x values must vary');
  const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0), slope = sxy / sxx, intercept = my - slope * mx;
  const sst = y.reduce((s, v) => s + (v - my) ** 2, 0), sse = y.reduce((s, v, i) => s + (v - (slope * x[i] + intercept)) ** 2, 0);
  return { slope, intercept, rSquared: sst === 0 ? 1 : 1 - sse / sst };
}

/** Composite Simpson integration for a continuous, sufficiently smooth scalar function. */
export function simpsonIntegral(f: (x: number) => number, a: number, b: number, intervals = 1000): number {
  if (![a, b].every(Number.isFinite) || !Number.isInteger(intervals) || intervals < 2 || intervals % 2 !== 0) {
    throw new RangeError('Simpson integration requires finite bounds and a positive even interval count');
  }
  if (a === b) return 0;
  const h = (b - a) / intervals;
  let sum = f(a) + f(b);
  for (let i = 1; i < intervals; i++) {
    const value = f(a + i * h);
    if (!Number.isFinite(value)) throw new RangeError('integrand returned a non-finite value');
    sum += (i % 2 === 0 ? 2 : 4) * value;
  }
  const result = (h / 3) * sum;
  if (!Number.isFinite(result)) throw new RangeError('integral result is not finite');
  return result;
}

/** Central finite-difference derivative; step selection is scale-aware but remains approximate. */
export function centralDerivative(f: (x: number) => number, x: number, step = Math.cbrt(Number.EPSILON) * Math.max(1, Math.abs(x))): number {
  if (![x, step].every(Number.isFinite) || step <= 0) throw new RangeError('derivative requires a finite point and positive step');
  const left = f(x - step), right = f(x + step);
  if (!Number.isFinite(left) || !Number.isFinite(right)) throw new RangeError('function returned a non-finite value');
  return (right - left) / (2 * step);
}

/** Newton iteration using a numerical central derivative; convergence is not guaranteed. */
export function newtonRoot(f: (x: number) => number, initial: number, tolerance = 1e-10, maxIterations = 50): { root: number; iterations: number; residual: number; converged: boolean } {
  if (![initial, tolerance].every(Number.isFinite) || tolerance <= 0 || !Number.isInteger(maxIterations) || maxIterations < 1) {
    throw new RangeError('invalid Newton settings');
  }
  let x = initial;
  for (let i = 0; i <= maxIterations; i++) {
    const fx = f(x);
    if (!Number.isFinite(fx)) throw new RangeError('function returned a non-finite value');
    if (Math.abs(fx) <= tolerance) return { root: x, iterations: i, residual: Math.abs(fx), converged: true };
    if (i === maxIterations) break;
    const derivative = centralDerivative(f, x);
    if (!Number.isFinite(derivative) || Math.abs(derivative) <= Number.EPSILON * Math.max(1, Math.abs(fx))) {
      return { root: x, iterations: i, residual: Math.abs(fx), converged: false };
    }
    const next = x - fx / derivative;
    if (!Number.isFinite(next)) return { root: x, iterations: i, residual: Math.abs(fx), converged: false };
    x = next;
  }
  const residual = Math.abs(f(x));
  return { root: x, iterations: maxIterations, residual, converged: Number.isFinite(residual) && residual <= tolerance };
}

/** Evaluate a polynomial whose coefficients are ordered from constant to highest degree. */
export function evaluatePolynomial(coefficients: readonly number[], x: number): number {
  if (!coefficients.length || !Number.isFinite(x) || coefficients.some(value => !Number.isFinite(value))) {
    throw new RangeError('polynomial evaluation requires finite coefficients and input');
  }
  return coefficients.reduceRight((value, coefficient) => value * x + coefficient, 0);
}

/** Solve A x = b with Gaussian elimination and partial pivoting. Throws on singular pivots. */
export function solveLinearSystem(matrix: readonly (readonly number[])[], vector: readonly number[]): number[] {
  const n = matrix.length;
  if (!n || vector.length !== n || matrix.some(row => row.length !== n) || [...matrix.flat(), ...vector].some(value => !Number.isFinite(value))) {
    throw new RangeError('linear system requires a finite square matrix and matching vector');
  }
  const a = matrix.map((row, i) => [...row, vector[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    if (Math.abs(a[pivot][col]) <= Number.EPSILON * Math.max(1, ...a[pivot].slice(0, n).map(Math.abs))) {
      throw new RangeError('matrix is singular or numerically rank deficient');
    }
    [a[col], a[pivot]] = [a[pivot], a[col]];
    for (let row = col + 1; row < n; row++) {
      const factor = a[row][col] / a[col][col];
      for (let j = col; j <= n; j++) a[row][j] -= factor * a[col][j];
    }
  }
  const result = Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let value = a[row][n];
    for (let col = row + 1; col < n; col++) value -= a[row][col] * result[col];
    result[row] = value / a[row][row];
    if (!Number.isFinite(result[row])) throw new RangeError('linear solve produced a non-finite result');
  }
  return result;
}

export function transposeMatrix(matrix: readonly (readonly number[])[]): number[][] {
  if (!matrix.length || !matrix[0].length || matrix.some(row => row.length !== matrix[0].length) || matrix.flat().some(value => !Number.isFinite(value))) {
    throw new RangeError('transpose requires a non-empty rectangular finite matrix');
  }
  return matrix[0].map((_, column) => matrix.map(row => row[column]));
}
