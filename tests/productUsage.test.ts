import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getProductUsageInstructions } from '../src/lib/productUsage';

describe('product usage guidance', () => {
  it('gives rinse-off advice for cleansers and exfoliants', () => {
    const instructions = getProductUsageInstructions('Gentle Face Cleanser', 'Skincare');
    assert.match(instructions[0] ?? '', /rinse-off cleansers/);
  });

  it('uses the product category for lip and makeup guidance', () => {
    assert.match(getProductUsageInstructions('Lip Balm', 'Lip Care')[0] ?? '', /clean lips/);
    assert.match(getProductUsageInstructions('Eye Liner', 'Eye & Face Makeup')[0] ?? '', /clean hands or tools/);
  });

  it('recognizes product types by name when order history has no category', () => {
    assert.match(getProductUsageInstructions('Botanical Velvet Lip Butter')[0] ?? '', /clean lips/);
    assert.match(getProductUsageInstructions('Argan Radiance Oil')[0] ?? '', /small amount/);
  });

  it('falls back to label-led guidance for unknown categories', () => {
    const instructions = getProductUsageInstructions('New product');
    assert.match(instructions[0] ?? '', /product label/);
  });
});
