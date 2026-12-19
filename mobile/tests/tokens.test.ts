import { describe, expect, it } from 'vitest';
import tokensJson from '../../design-tokens/tokens.json';
import {
  LatitudeTokens,
  M3Colors,
  M3Elevation,
  M3Glass,
  M3Gradients,
  M3Spacing,
} from '../src/theme/tokens';

describe('Design Tokens Parity (design-tokens/tokens.json <-> mobile/src/theme/tokens.ts)', () => {
  it('matches every Material 3 light color role', () => {
    expect(M3Colors.light).toEqual(tokensJson.system.color.light);
  });

  it('matches every Material 3 dark color role', () => {
    expect(M3Colors.dark).toEqual(tokensJson.system.color.dark);
  });

  it('matches Flexport Latitude status, dark status, dot, and container fill tokens', () => {
    expect(LatitudeTokens.status).toEqual(tokensJson.latitude.status);
    expect(LatitudeTokens.statusDark).toEqual(tokensJson.latitude.statusDark);
    expect(LatitudeTokens.statusDot).toEqual(tokensJson.latitude.statusDot);
    expect(LatitudeTokens.containerFill).toEqual({
      low: tokensJson.latitude.containerFill.low.color,
      optimal: tokensJson.latitude.containerFill.optimal.color,
      nearFull: tokensJson.latitude.containerFill.nearFull.color,
    });
  });

  it('matches v2 elevation, gradients, glass, and spacing tokens', () => {
    expect(M3Elevation).toEqual(tokensJson.system.elevation);
    expect(M3Gradients).toEqual(tokensJson.system.gradients);
    expect(M3Glass).toEqual(tokensJson.system.glass);
    expect(M3Spacing).toEqual(tokensJson.system.spacing);
  });
});
