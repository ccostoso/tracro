type UsdaNutrient = { nutrient: { id: number }; amount?: number }; // amount can be missing
export type UsdaPortion = {
    amount: number;
    gramWeight: number;           // weight of the WHOLE amount, not of one unit
    modifier?: string;
    measureUnit: { name: string };
};
export type UsdaFood = {
    fdcId: number;
    description: string;
    dataType: 'Foundation' | 'SR Legacy';
    foodNutrients: UsdaNutrient[];
    foodPortions?: UsdaPortion[]; // may be missing
};

type MappedFood = {
    food: {
        fdcId: number; description: string; dataType: 'FOUNDATION' | 'SR_LEGACY';
        protein: number; carbs: number; fat: number
    };
    portions: { label: string; gramWeight: number }[];
};
/**
 * Portion label rules:
 * - If the unit is "undetermined" (SR Legacy data), the modifier holds the whole
 *   description - e.g. "cup", "oz" or "cup, drained" - so use it as the label.
 * - Otherwise (Foundation data) use the unit, appending ` (${p.modifier})` when the
 *   modifier isn't empty - e.g. "cup (drained)" for canned green beans.
 */
export const portionLabel = (p: Pick<UsdaPortion, 'measureUnit' | 'modifier'>): string => {
    if (p.measureUnit.name === 'undetermined') return p.modifier || p.measureUnit.name;
    if (p.modifier) return `${p.measureUnit.name} (${p.modifier})`;
    return p.measureUnit.name;
};

export const mapFood = (raw: UsdaFood): MappedFood | null => {
    const amountOf = (food: UsdaFood, id: number) =>
        food.foodNutrients.find(n => n.nutrient.id === id)?.amount;

    const protein = amountOf(raw, 1003);
    const fat = amountOf(raw, 1004);
    const rawCarbs = amountOf(raw, 1005);

    if (protein == null || fat == null || rawCarbs == null) return null;

    const carbs = Math.max(0, rawCarbs);

    const portions = (raw.foodPortions ?? [])
        .filter(p => p.measureUnit.name !== 'RACC') // RACC portions: filter out p.measureUnit.name === 'RACC', which is not a user-understandable portion
        .filter(p => p.amount > 0) // Filter out portions with zero amount to avoid division by zero.
        .map(p => ({
            label: portionLabel(p),
            // Gram weight per unit: divide the total gram weight by the amount and round to 2 decimal places.
            gramWeight: Math.round((p.gramWeight / p.amount) * 100) / 100,
        }));

    return {
        food: {
            fdcId: raw.fdcId,
            description: raw.description,
            dataType: raw.dataType === 'Foundation' ? 'FOUNDATION' : 'SR_LEGACY',
            protein,
            carbs,
            fat,
        },
        portions,
    };
}
