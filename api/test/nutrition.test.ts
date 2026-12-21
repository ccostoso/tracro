import { describe, it, expect } from 'vitest';
import { calories } from '../src/lib/nutrition.js';

describe('Calorie calculator', () => {
    it('should calculate biscuit calories correctly', () => {
        const biscuit = {
            protein: 5.88,
            carbs: 41.2,
            fat: 13.2
        };

        expect(calories(biscuit)).toBe(307);
    });

    it('should return 0 for items with no macros', () => {
        const item = {
            protein: 0,
            carbs: 0,
            fat: 0
        };

        expect(calories(item)).toBe(0);
    });

    it('should return 40 calories for an item with 10g of protein and nothing else', () => {
        const item = {
            protein: 10,
            carbs: 0,
            fat: 0
        };

        expect(calories(item)).toBe(40);
    });

    it('should return 40 calories for an item with 10g of carbohydrates and nothing else', () => {
        const item = {
            protein: 0,
            carbs: 10,
            fat: 0
        };

        expect(calories(item)).toBe(40);
    });

    it('should return 90 calories for an item with 10g of fat and nothing else', () => {
        const item = {
            protein: 0,
            carbs: 0,
            fat: 10
        };

        expect(calories(item)).toBe(90);
    });
});