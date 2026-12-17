import { describe, expect, it } from 'vitest';
import tokensJson from '../../design-tokens/tokens.json';
import { LatitudeTokens, M3Colors } from '../src/theme/tokens';

describe('Design Tokens Parity (design-tokens/tokens.json <-> mobile/src/theme/tokens.ts)', () => {
  it('matches every Material 3 light color role', () => {
    expect(M3Colors.light).toEqual(tokensJson.system.color.light);
  });

  it('matches every Material 3 dark color role', () => {
    expect(M3Colors.dark).toEqual(tokensJson.system.color.dark);
  });

  it('matches Flexport Latitude status and container fill tokens', () => {
    expect(LatitudeTokens.status).toEqual(tokensJson.latitude.status);
    expect(LatitudeTokens.containerFill).toEqual({
      low: tokensJson.latitude.containerFill.low.color,
      optimal: tokensJson.latitude.containerFill.optimal.color,
      nearFull: tokensJson.latitude.containerFill.nearFull.color,
    });
  });
});
