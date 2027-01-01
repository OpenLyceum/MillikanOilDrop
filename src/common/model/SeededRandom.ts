/**
 * SeededRandom.ts
 *
 * Random numbers that are the same for the same seed.
 */

/** Numerical Recipes' linear congruential generator. */
const MULTIPLIER = 1664525;
const INCREMENT = 1013904223;
const MODULUS = 2 ** 32;

export class SeededRandom {
  private state: number;

  public constructor(seed: number) {
    this.state = seed;
  }

  /** Uniform between 0 and 1, without either. */
  public nextUniform(): number {
    this.state = (Math.imul(this.state, MULTIPLIER) + INCREMENT) >>> 0;
    return (this.state + 0.5) / MODULUS;
  }

  /** Normal with mean 0 and standard deviation 1, by the Box–Muller transform. */
  public nextGaussian(): number {
    const radius = Math.sqrt(-2 * Math.log(this.nextUniform()));
    return radius * Math.cos(2 * Math.PI * this.nextUniform());
  }
}
