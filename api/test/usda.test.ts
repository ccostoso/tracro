import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { mapFood, portionLabel, type UsdaFood } from '../scripts/usda.js';
import { calories } from '../src/lib/nutrition.js';

const fixtures = JSON.parse(
    readFileSync(new URL('./fixtures/usda-foods.json', import.meta.url), 'utf-8'),
) as Record<string, UsdaFood>;

describe('usda tests', () => {
    it('maps the biscuit so its macros give 307 kcal', () => {
        const result = mapFood(fixtures.biscuit);

        expect(result).not.toBeNull();
        expect(calories(result!.food)).toBe(307);
    });

    it('maps the hummus portions correctly', () => {
        const result = mapFood(fixtures.hummus);

        expect(result).not.toBeNull();
        expect(result!.portions).toEqual([{ label: 'tablespoon', gramWeight: 16.95 }]);
    });

    it('maps the green beans drained portion correctly', () => {
        const result = mapFood(fixtures.greenBeansDrained);

        expect(result).not.toBeNull();
        expect(result!.portions).toEqual([{ label: 'cup (drained)', gramWeight: 129 }]);
    });

    it('maps the chicken drumstick portion correctly', () => {
        const result = mapFood(fixtures.chickenDrumstickRaw);

        expect(result).not.toBeNull();
        expect(result!.food.carbs).toBe(0);
        expect(result!.portions).toEqual([]);
    });

    it('maps the rennin portion correctly', () => {
        const result = mapFood(fixtures.rennin);

        expect(result).not.toBeNull();
        expect(result!.portions).toEqual([]);
    });

    it('returns null when macros are missing', () => {
        const result = mapFood(fixtures.missingMacros);

        expect(result).toBeNull();
    });

    it('maps the dataType correctly', () => {
        const hummusResult = mapFood(fixtures.hummus);
        const biscuitResult = mapFood(fixtures.biscuit);

        expect(hummusResult).not.toBeNull();
        expect(hummusResult!.food.dataType).toBe('FOUNDATION');

        expect(biscuitResult).not.toBeNull();
        expect(biscuitResult!.food.dataType).toBe('SR_LEGACY');
    });
});

describe('portionLabel', () => {
    it('uses the modifier when the unit is undetermined', () => {
        const portion = { measureUnit: { name: 'undetermined' }, modifier: 'cup, drained' };

        expect(portionLabel(portion)).toBe('cup, drained');
    });

    it('appends the modifier in parentheses when both a unit and a modifier exist', () => {
        const portion = { measureUnit: { name: 'cup' }, modifier: 'drained' };

        expect(portionLabel(portion)).toBe('cup (drained)');
    });

    it('uses just the unit name when there is no modifier', () => {
        const portion = { measureUnit: { name: 'cup' }, modifier: '' };

        expect(portionLabel(portion)).toBe('cup');
    });

    it('uses just the unit name when the modifier is missing entirely', () => {
        const portion = { measureUnit: { name: 'cup' } };

        expect(portionLabel(portion)).toBe('cup');
    });

    it('falls back to the unit name when undetermined with no modifier', () => {
        const portion = { measureUnit: { name: 'undetermined' } };

        expect(portionLabel(portion)).toBe('undetermined');
    });
});
