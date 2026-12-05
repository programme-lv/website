import type { SubmEval } from "../types/subm";

type VerdictCell = {
	id: string;
	label: string;
	verdict: string;
};

type VerdictBlock = {
	subtask: number | null;
	cells: VerdictCell[];
};

function summarizeGroup(verdicts: string[]): string {
	if (verdicts.every(verdict => verdict === "Q")) return "Q";
	if (verdicts.some(verdict => verdict === "Q" || verdict === "X")) return "X";
	// Report a failure rather than the ignored tests that may follow it.
	return verdicts.find(verdict => !["A", "P", "I"].includes(verdict))
		?? (verdicts.includes("P") ? "P" : verdicts.includes("I") ? "I" : "A");
}

export function submissionVerdictBlocks(evalData: SubmEval): VerdictBlock[] {
	const examples = new Set(evalData.example_test_ids ?? []);
	const tests = Array.from(evalData.verdicts, (verdict, index) => ({
		number: index + 1,
		verdict,
	})).filter(test => !examples.has(test.number));

	const groupedTests = new Set<number>();
	const groups = (evalData.test_groups ?? []).flatMap((group, index) => {
		const members = tests.filter(test =>
			group.tg_tests.some(([start, end]) => start <= test.number && test.number <= end),
		);
		if (members.length === 0) return [];
		members.forEach(test => groupedTests.add(test.number));
		return [{
			subtasks: group.subtasks ?? [],
			cell: {
				id: `group-${index + 1}`,
				label: `${index + 1}. grupa`,
				verdict: summarizeGroup(members.map(test => test.verdict)),
			},
		}];
	});

	const individualTests = tests.filter(test => !groupedTests.has(test.number));
	const testCell = (test: typeof tests[number]): VerdictCell => ({
		id: `test-${test.number}`,
		label: `Tests ${test.number}`,
		verdict: test.verdict,
	});

	const assignedTests = new Set<number>();
	const assignedGroups = new Set<string>();
	const blocks: VerdictBlock[] = (evalData.subtasks ?? []).map((subtask, index) => {
		const subtaskNumber = index + 1;
		const cells = groups.filter(group => group.subtasks.includes(subtaskNumber)).map(group => {
			assignedGroups.add(group.cell.id);
			return group.cell;
		});
		for (const test of individualTests) {
			if (subtask.st_tests.some(([start, end]) => start <= test.number && test.number <= end)) {
				assignedTests.add(test.number);
				cells.push(testCell(test));
			}
		}
		return { subtask: subtaskNumber, cells };
	});
	blocks.push({
		subtask: null,
		cells: [
			...groups.filter(group => !assignedGroups.has(group.cell.id)).map(group => group.cell),
			...individualTests.filter(test => !assignedTests.has(test.number)).map(testCell),
		],
	});

	return blocks.filter(block => block.cells.length > 0);
}
