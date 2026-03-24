// Advanced Stochastic Models for Market Simulation

// Helper to generate standard normal random variable (Box-Muller)
export const randomNormal = (): number => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
};

// Helper for correlated normals
export const correlatedNormals = (rho: number): [number, number] => {
  const z1 = randomNormal();
  const z2 = randomNormal();
  const z3 = rho * z1 + Math.sqrt(1 - rho * rho) * z2;
  return [z1, z3];
};

// 1. Geometric Brownian Motion (GBM)
export const simulateGBM = (S: number, mu: number, sigma: number, dt: number): number => {
  const z = randomNormal();
  return S * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z);
};

// 2. Ornstein-Uhlenbeck (OU)
export const simulateOU = (X: number, theta: number, mu: number, sigma: number, dt: number): number => {
  const z = randomNormal();
  return X + theta * (mu - X) * dt + sigma * Math.sqrt(dt) * z;
};

// 3. Merton Jump Diffusion
export const simulateMerton = (S: number, mu: number, sigma: number, lambda: number, muJ: number, sigmaJ: number, dt: number): number => {
  const z = randomNormal();
  let jumps = 0;
  // Poisson process for number of jumps
  const L = Math.exp(-lambda * dt);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  const numJumps = k - 1;

  for (let i = 0; i < numJumps; i++) {
    jumps += muJ + sigmaJ * randomNormal();
  }

  return S * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z + jumps);
};

// 4. Heston Model
export const simulateHeston = (S: number, v: number, mu: number, kappa: number, theta: number, xi: number, rho: number, dt: number): { S: number, v: number } => {
  const [z1, z2] = correlatedNormals(rho);
  
  // Ensure variance doesn't go negative (Full truncation scheme)
  const v_plus = Math.max(v, 0);
  
  const v_next = v + kappa * (theta - v_plus) * dt + xi * Math.sqrt(v_plus) * Math.sqrt(dt) * z2;
  const S_next = S * Math.exp((mu - 0.5 * v_plus) * dt + Math.sqrt(v_plus) * Math.sqrt(dt) * z1);
  
  return { S: S_next, v: Math.max(v_next, 0.0001) };
};

// 5. GARCH(1,1)
export const simulateGARCH = (S: number, sigma2: number, mu: number, omega: number, alpha: number, beta: number, dt: number): { S: number, sigma2: number } => {
  const z = randomNormal();
  const sigma = Math.sqrt(sigma2);
  const r = mu * dt + sigma * Math.sqrt(dt) * z;
  const S_next = S * Math.exp(r);
  
  // Update variance for next step
  const epsilon = r - mu * dt; // Innovation
  const sigma2_next = omega + alpha * epsilon * epsilon + beta * sigma2;
  
  return { S: S_next, sigma2: sigma2_next };
};

// 6. Regime-Switching
export const simulateRegimeSwitching = (S: number, state: number, P: number[][], mus: number[], sigmas: number[], dt: number): { S: number, state: number } => {
  // Transition state
  const rand = Math.random();
  let nextState = state;
  let cumulativeP = 0;
  for (let i = 0; i < P[state].length; i++) {
    cumulativeP += P[state][i];
    if (rand < cumulativeP) {
      nextState = i;
      break;
    }
  }
  
  const mu = mus[nextState];
  const sigma = sigmas[nextState];
  const S_next = simulateGBM(S, mu, sigma, dt);
  
  return { S: S_next, state: nextState };
};

// 7. Bates Model (Heston + Merton Jumps)
export const simulateBates = (S: number, v: number, mu: number, kappa: number, theta: number, xi: number, rho: number, lambda: number, muJ: number, sigmaJ: number, dt: number): { S: number, v: number } => {
  const [z1, z2] = correlatedNormals(rho);
  const v_plus = Math.max(v, 0);
  
  const v_next = v + kappa * (theta - v_plus) * dt + xi * Math.sqrt(v_plus) * Math.sqrt(dt) * z2;
  
  let jumps = 0;
  const L = Math.exp(-lambda * dt);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  const numJumps = k - 1;

  for (let i = 0; i < numJumps; i++) {
    jumps += muJ + sigmaJ * randomNormal();
  }
  
  const S_next = S * Math.exp((mu - 0.5 * v_plus) * dt + Math.sqrt(v_plus) * Math.sqrt(dt) * z1 + jumps);
  
  return { S: S_next, v: Math.max(v_next, 0.0001) };
};

// 8. Kou Jump Diffusion (Double Exponential)
export const simulateKou = (S: number, mu: number, sigma: number, lambda: number, p_up: number, eta1: number, eta2: number, dt: number): number => {
  const z = randomNormal();
  let jumps = 0;
  
  const L = Math.exp(-lambda * dt);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  const numJumps = k - 1;

  for (let i = 0; i < numJumps; i++) {
    if (Math.random() < p_up) {
      // Up jump ~ Exp(eta1)
      jumps += -Math.log(Math.random()) / eta1;
    } else {
      // Down jump ~ Exp(eta2)
      jumps -= -Math.log(Math.random()) / eta2;
    }
  }

  return S * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z + jumps);
};

// 9. Hawkes Process (Self-exciting jumps)
export const simulateHawkes = (S: number, mu: number, sigma: number, lambda: number, alpha: number, beta: number, jumpSize: number, dt: number): { S: number, lambda: number } => {
  const z = randomNormal();
  
  // Decay lambda
  let lambda_next = lambda * Math.exp(-beta * dt);
  
  // Base intensity + decayed intensity
  const current_lambda = 0.01 + lambda_next; // Base intensity = 0.01
  
  let jumps = 0;
  const probJump = 1 - Math.exp(-current_lambda * dt);
  if (Math.random() < probJump) {
    jumps = jumpSize * (Math.random() > 0.5 ? 1 : -1);
    lambda_next += alpha; // Self-excitation
  }
  
  const S_next = S * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z) * Math.exp(jumps);
  
  return { S: S_next, lambda: lambda_next };
};

// 10. Hurst (Fractional Brownian Motion Approximation via AR(1))
export const simulateHurst = (S: number, mu: number, sigma: number, dt: number, prevZ: number, H: number): { S: number, z: number } => {
  // Rough approximation: H > 0.5 means positive correlation, H < 0.5 means negative correlation
  const phi = H === 0.5 ? 0 : (H > 0.5 ? 0.5 : -0.5); // AR(1) coefficient approximation
  const z_uncorrelated = randomNormal();
  const z_correlated = phi * prevZ + Math.sqrt(1 - phi * phi) * z_uncorrelated;
  
  const S_next = S * Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z_correlated);
  return { S: S_next, z: z_correlated };
};
