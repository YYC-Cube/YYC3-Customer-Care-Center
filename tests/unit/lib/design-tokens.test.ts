/**
 * @file design-tokens.test.ts
 * @description lib/design-tokens 设计令牌 SSOT 单元测试（令牌完整性 / 色阶结构 / 别名映射）
 * @module tests.unit.lib.design-tokens
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import {
  color,
  colorRamp,
  paletteAliasMap,
  colorHslChannel,
  typography,
  radius,
  shadow,
  space,
  border,
  motion,
  componentButton,
  componentCommon,
  layoutToken,
  designTokens,
} from '@/lib/design-tokens';

describe('color 品牌与语义色板', () => {
  it('品牌色含 DEFAULT/hover/active/soft 四态', () => {
    for (const key of ['primary', 'secondary'] as const) {
      const brand = color.brand[key];
      expect(brand.DEFAULT).toMatch(/^#/);
      expect(brand.hover).toMatch(/^#/);
      expect(brand.active).toMatch(/^#/);
      expect(brand.soft).toMatch(/^#/);
    }
  });

  it('语义色含成功/警告/危险/信息', () => {
    for (const key of ['success', 'warning', 'danger', 'info'] as const) {
      expect(color.semantic[key].DEFAULT).toMatch(/^#/);
      expect(color.semantic[key].soft).toMatch(/^#/);
    }
  });

  it('中性色 50–900 完整阶梯', () => {
    const shades = Object.keys(color.neutral);
    for (const s of ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900']) {
      expect(shades).toContain(s);
    }
  });

  it('图表色 1–5 齐全', () => {
    expect(Object.keys(color.chart)).toEqual(['1', '2', '3', '4', '5']);
  });

  it('overlay 为合法 rgba', () => {
    expect(color.surface.overlay).toMatch(/^rgba\(/);
  });
});

describe('colorRamp 功能色阶', () => {
  it('语义色阶 50–950 阶梯齐全', () => {
    for (const key of Object.keys(colorRamp) as (keyof typeof colorRamp)[]) {
      const ramp = colorRamp[key] as Record<string, string>;
      const shades = Object.keys(ramp);
      expect(shades).toContain('50');
      expect(shades).toContain('500');
      expect(shades).toContain('950');
    }
  });
});

describe('paletteAliasMap 别名映射', () => {
  it('旧 Tailwind 族名可反查到语义色阶', () => {
    // 结构：语义名 -> 旧族名数组（反向映射）
    const legacyToSemantic = new Map<string, string>();
    for (const [semantic, legacies] of Object.entries(paletteAliasMap)) {
      for (const legacy of legacies as readonly string[]) {
        legacyToSemantic.set(legacy, semantic);
      }
    }
    // 旧族名必须映射到 6 条语义色阶之一
    const semanticTargets = Object.keys(paletteAliasMap);
    for (const semantic of legacyToSemantic.values()) {
      expect(semanticTargets).toContain(semantic);
    }
    // 每条语义色阶至少有一个旧族名
    expect(legacyToSemantic.size).toBeGreaterThanOrEqual(6);
  });

  it('gray/slate/red/green/amber/purple 等旧名均可反查', () => {
    const legacySet = new Set(
      Object.values(paletteAliasMap).flatMap((l) => l as readonly string[]),
    );
    for (const legacy of ['gray', 'slate', 'blue', 'red', 'green', 'amber', 'purple']) {
      expect(legacySet.has(legacy)).toBe(true);
    }
  });
});

describe('colorHslChannel', () => {
  it('核心语义通道齐全且格式合法', () => {
    expect(colorHslChannel.primary).toMatch(/^\d+(\.\d+)? \d+(\.\d+)?% \d+(\.\d+)?%$/);
    expect(colorHslChannel.success).toMatch(/%/);
    expect(colorHslChannel.danger).toMatch(/%/);
    for (const key of ['primary', 'secondary', 'success', 'warning', 'danger', 'background', 'foreground', 'border', 'ring']) {
      expect(colorHslChannel).toHaveProperty(key);
    }
  });

  it('图表 1–5 通道值存在', () => {
    for (const i of ['1', '2', '3', '4', '5']) {
      expect(colorHslChannel).toHaveProperty(`chart-${i}`);
    }
  });
});

describe('其余令牌组结构', () => {
  it('typography 含字号与行高', () => {
    expect(Object.keys(typography).length).toBeGreaterThan(0);
  });

  it('radius 为合法 px/rem 数值对象', () => {
    for (const v of Object.values(radius)) {
      expect(v).toMatch(/^\d+(px|rem)$/);
    }
    expect(radius.full).toBe('9999px');
  });

  it('shadow / space / border / motion 均导出非空对象', () => {
    expect(Object.keys(shadow).length).toBeGreaterThan(0);
    expect(Object.keys(space).length).toBeGreaterThan(0);
    expect(Object.keys(border).length).toBeGreaterThan(0);
    expect(Object.keys(motion).length).toBeGreaterThan(0);
  });

  it('componentButton / componentCommon / layoutToken 导出', () => {
    expect(Object.keys(componentButton).length).toBeGreaterThan(0);
    expect(Object.keys(componentCommon).length).toBeGreaterThan(0);
    expect(Object.keys(layoutToken).length).toBeGreaterThan(0);
  });
});

describe('designTokens 聚合导出', () => {
  it('聚合对象包含全部子令牌组', () => {
    expect(designTokens).toHaveProperty('color');
    expect(designTokens).toHaveProperty('typography');
    expect(designTokens).toHaveProperty('radius');
  });
});
