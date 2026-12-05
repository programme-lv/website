import assert from "node:assert/strict";
import { test } from "node:test";
import { submissionVerdictBlocks } from "../lib/submission-verdict-cells.ts";

function blocks(verdicts, subtasks = [], test_groups = [], example_test_ids = []) {
    return submissionVerdictBlocks({ verdicts, subtasks, test_groups, example_test_ids })
        .map(block => [block.subtask, block.cells.map(cell => [cell.id, cell.verdict])]);
}

test("ungrouped tasks retain individual test cells and omit examples", () => {
    assert.deepEqual(blocks("AWQ", [], [], [2]), [
        [null, [["test-1", "A"], ["test-3", "Q"]]],
    ]);
});

test("subtask ranges can overlap and tests outside subtasks remain visible", () => {
    assert.deepEqual(blocks("AWTQ", [
        { st_tests: [[1, 2]] },
        { st_tests: [[2, 3]] },
    ]), [
        [1, [["test-1", "A"], ["test-2", "W"]]],
        [2, [["test-2", "W"], ["test-3", "T"]]],
        [null, [["test-4", "Q"]]],
    ]);
});

test("groups produce one cell each, including shared and unassigned groups", () => {
    assert.deepEqual(blocks("AWIAXQQA", [
        { st_tests: [[1, 4]] },
        { st_tests: [[2, 5]] },
    ], [
        { subtasks: [1, 2], tg_tests: [[2, 3]] },
        { subtasks: [2], tg_tests: [[5, 5]] },
        { subtasks: [], tg_tests: [[6, 8]] },
    ], [8]), [
        [1, [["group-1", "W"], ["test-1", "A"], ["test-4", "A"]]],
        [2, [["group-1", "W"], ["group-2", "X"], ["test-4", "A"]]],
        [null, [["group-3", "Q"]]],
    ]);
});

test("group verdict follows live member verdicts and distinguishes final outcomes", () => {
    const group = [{ subtasks: [], tg_tests: [[1, 2]] }];
    for (const [verdicts, summary] of [
        ["QQ", "Q"], ["XQ", "X"], ["AQ", "X"], ["AA", "A"],
        ["AP", "P"], ["TI", "T"], ["II", "I"], ["WU", "W"],
    ]) {
        assert.deepEqual(blocks(verdicts, [], group), [
            [null, [["group-1", summary]]],
        ]);
    }
});
