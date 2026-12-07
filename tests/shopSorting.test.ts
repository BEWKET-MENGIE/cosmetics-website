import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filterAndSortProducts } from '../src/lib/shop';
import type { Product } from '../src/types';

const products: Product[] = [
  {
    id: 'featured',
    name: 'Featured Cream',
    category: 'Skincare',
    description: 'Daily cream',
    image: '/featured.jpg',
    price: 100,
    rating: 5,
    reviewsCount: 1,
    isBestSeller: true,
  },
  {
    id: 'new',
    name: 'New Cream',
    category: 'Skincare',
    description: 'New daily cream',
    image: '/new.jpg',
    price: 200,
    rating: 4,
    reviewsCount: 0,
    isNew: true,
  },
];

describe('shop product ordering', () => {
  it('prioritizes new products for default and search results', () => {
    const result = filterAndSortProducts(products, {
      query: 'cream',
      category: undefined,
      sort: 'featured',
    });
    assert.deepEqual(result.map((product) => product.id), ['new', 'featured']);
  });

  it('keeps explicit customer-selected price sorting', () => {
    const result = filterAndSortProducts(products, {
      query: '',
      category: undefined,
      sort: 'price-low',
    });
    assert.deepEqual(result.map((product) => product.id), ['featured', 'new']);
  });
});
