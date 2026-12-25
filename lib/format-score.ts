export function formatScore(
    received: number,
    possible: number,
    receivedTenths?: number,
    possibleTenths?: number,
): string {
    if (receivedTenths != null) {
        const r = receivedTenths / 10;
        const p = (possibleTenths ?? possible * 10) / 10;
        return `${formatPoints(r)} / ${formatPoints(p)}`;
    }
    return `${received} / ${possible}`;
}

function formatPoints(value: number): string {
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

type TenthsScore = { received_tenths: number; possible_tenths: number };

/** `65 → 90 / 100`, or `65 / 80 → 90 / 100` if the maximum changed too. */
export function formatScoreChange(from: TenthsScore, to: TenthsScore): string {
    const format = (s: TenthsScore) => formatScore(0, 0, s.received_tenths, s.possible_tenths);
    const before = from.possible_tenths === to.possible_tenths
        ? formatPoints(from.received_tenths / 10)
        : format(from);
    return `${before} → ${format(to)}`;
}
