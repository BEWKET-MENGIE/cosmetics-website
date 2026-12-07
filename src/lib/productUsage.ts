export function getProductUsageInstructions(name: string, category?: string): string[] {
  const normalizedName = name.toLowerCase();
  const normalizedCategory = category?.toLowerCase() ?? '';

  if (normalizedCategory === 'lip care' || /lip balm|lip butter|lip care/.test(normalizedName)) {
    return [
      'Apply a thin layer to clean lips and reapply as directed on the product label.',
      'Do not share lip products. Stop using it if irritation occurs.',
    ];
  }

  if (
    normalizedCategory === 'eye & face makeup' ||
    /makeup|mascara|eyeliner|blush|foundation|concealer/.test(normalizedName)
  ) {
    return [
      'Apply with clean hands or tools, only to the areas specified on the product label.',
      'Remove makeup before bed, and do not share eye makeup or applicators.',
    ];
  }

  if (normalizedCategory === 'natural oils' || /\boil\b/.test(normalizedName)) {
    return [
      'Start with a small amount on clean skin or hair, following the product label.',
      'Patch-test before first use and avoid contact with your eyes.',
    ];
  }

  if (
    normalizedCategory === 'skincare' ||
    /serum|moistur|cream|cleanser|face wash|scrub|exfoliat|toner/.test(normalizedName)
  ) {
    if (/cleanser|face wash|scrub|exfoliat/.test(normalizedName)) {
      return [
        'Use as directed on the label; rinse-off cleansers and scrubs should be gently rinsed away.',
        'Patch-test first and avoid overuse of exfoliating products.',
      ];
    }

    return [
      'Apply to clean skin in the order and amount stated on the product label.',
      'Introduce one new product at a time and patch-test before regular use.',
    ];
  }

  return [
    'Read and follow the directions and precautions on the product label.',
    'Patch-test new skincare products and stop use if irritation occurs.',
  ];
}
