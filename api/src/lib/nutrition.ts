type Macros = {
    protein: number;
    carbs: number;
    fat: number;
};

const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 } as const;

export const calories = (item: Macros): number => {
    const caloriesFloat = item.protein * KCAL_PER_GRAM.protein + item.carbs * KCAL_PER_GRAM.carbs + item.fat * KCAL_PER_GRAM.fat;
    return Math.round(caloriesFloat);
};