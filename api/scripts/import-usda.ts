import { readFileSync } from 'node:fs';
import { prisma } from '../src/db.js';
import { mapFood } from './usda.js';
import type { UsdaFood } from './usda.js';

const BATCH_SIZE = 10; // foods written in parallel

const files = process.argv.slice(2);

if (files.length === 0) {
    console.error('Usage: pnpm --filter api import:usda <file.json> [more.json ...]');
    process.exit(1);
}

// Each USDA file looks like { "<SomeKey>": [ ...foods ] }: one top-level array.
export const loadFoods = (file: string): UsdaFood[] => {
    const parsed = JSON.parse(readFileSync(file, 'utf-8')) as Record<string, unknown>;
    const [foods] = Object.values(parsed);
    if (!Array.isArray(foods)) throw new Error(`${file}: expected one top-level array`);
    return foods as UsdaFood[];
};

// Prisma validation errors render the whole pretty-printed query; take just the
// last non-empty line (the actual reason) so failure logs stay readable.
const errorSummary = (error: unknown): string => {
    const message = error instanceof Error ? error.message : String(error);
    const lines = message.trim().split('\n');
    return lines[lines.length - 1];
};

export const importFile = async (file: string) => {
    const foods = loadFoods(file);
    let imported = 0;
    let zeroPortions = 0;
    const skipped: string[] = [];
    const failed: string[] = [];

    for (let i = 0; i < foods.length; i += BATCH_SIZE) {
        const batch = foods.slice(i, i + BATCH_SIZE);
        // Settle every item in the batch before moving on - one bad record
        // shouldn't abort siblings that are still mid-upsert.
        await Promise.all(
            batch.map(async (raw) => {
                try {
                    const mapped = mapFood(raw);
                    if (!mapped) {
                        skipped.push(`${raw.fdcId} ${raw.description}`);
                        return;
                    }
                    const { food, portions } = mapped;
                    await prisma.food.upsert({
                        where: { fdcId: food.fdcId },
                        create: { ...food, portions: { create: portions } },
                        update: { ...food, portions: { deleteMany: {}, create: portions } },
                    });
                    imported++;
                    if (portions.length === 0) zeroPortions++;
                } catch (error) {
                    failed.push(`${raw.fdcId} ${raw.description}: ${errorSummary(error)}`);
                }
            }),
        );
    }

    console.log(`${file}: ${imported} imported, ${skipped.length} skipped, ${failed.length} failed, ${zeroPortions} with zero portions (of ${foods.length})`);
    return { skipped, failed };
};

try {
    for (const file of files) {
        const { skipped, failed } = await importFile(file);
        if (skipped.length > 0) console.log('  skipped:', skipped.join('\n           '));
        if (failed.length > 0) console.log('  failed:', failed.join('\n          '));
    }
    console.log('Foods in database:', await prisma.food.count());
} catch (error) {
    console.error(error);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}