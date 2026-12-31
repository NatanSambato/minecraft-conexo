import overhauledPuzzles from '@/app/data/overhauledPuzzles.json'

export function wasOverhauled(puzzleId: number): boolean {
    return (overhauledPuzzles as number[]).includes(puzzleId)
}

export function puzzleContentMatches(items: string[], savedLabels: string[]): boolean {
    if (!savedLabels) return false;

    const currentItems = [...items].sort();
    const savedItems = [...savedLabels].sort();

    if (currentItems.length !== savedItems.length) return false;
    return currentItems.every((item, i) => item === savedItems[i]);
}