"use client";

import { useEffect, useState } from "react";
import { IconX } from "@tabler/icons-react";

import { SubmListScoreBar } from "@/components/subm-table-score-bars";
import { statusTranslations } from "@/components/submission-table";
import { TextLink } from "@/components/ui/text-link";
import { getSubmissionClient, subscribeToSubmUpdates } from "@/lib/subms";
import { formatScore } from "@/lib/format-score";
import { submissionVerdictBlocks } from "@/lib/submission-verdict-cells";
import { DetailedSubmView, SubmEval, SubmListSseUpdate } from "@/types/subm";

const EVAL_POLL_MS = 2000;

const VERDICT_BOX_CLASS: Record<string, string> = {
	Q: "bg-[#a0aec0]",
	X: "bg-[#ecc94b] animate-pulse",
	A: "bg-[#38b2ac]",
	W: "bg-[#f56565]",
	T: "bg-[#f56565]",
	M: "bg-[#ecc94b]",
	R: "bg-[#f56565]",
	I: "bg-[#4a5568]",
	P: "bg-[#ecc94b]",
	U: "bg-[#9F7AEA]",
};

const VERDICT_LABEL: Record<string, string> = {
	Q: "Gaida",
	X: "Testē",
	A: "Pareizi",
	W: "Nepareiza atbilde",
	T: "Pārsniegts laiks",
	M: "Pārsniegta atmiņa",
	R: "Izpildes kļūda",
	I: "Neietekmē punktus",
	P: "Daļēji pareizi",
	U: "Nezināms",
};

function isEvalDone(ev: SubmEval): boolean {
	return ev.eval_stage === "finished" || Boolean(ev.eval_error);
}

const STAGE_RANK: Record<string, number> = {
	waiting: 0,
	received: 1,
	compiling: 2,
	testing: 3,
	finished: 4,
};

function evalProgress(ev: SubmEval): number {
	let verdictScore = 0;
	for (const c of ev.verdicts) {
		if (c === "Q") {
			continue;
		}
		verdictScore += c === "X" ? 1 : 2;
	}
	return (STAGE_RANK[ev.eval_stage] ?? 0) * 1_000_000 + verdictScore;
}

function shouldApplyEval(current: SubmEval | null, next: SubmEval): boolean {
	if (!current) {
		return true;
	}
	if (isEvalDone(current)) {
		return false;
	}
	if (isEvalDone(next)) {
		return true;
	}
	return evalProgress(next) > evalProgress(current);
}

function isFullScore(score: SubmEval["score_info"]): boolean {
	const received = score.received_tenths ?? score.received * 10;
	const possible = score.possible_tenths ?? score.possible * 10;
	return possible > 0 && received === possible;
}

function isZeroScore(score: SubmEval["score_info"]): boolean {
	return (score.received_tenths ?? score.received * 10) === 0;
}

function finishCopy(ev: SubmEval): string | null {
	if (ev.eval_error === "compilation") {
		return "Kompilācijas kļūda";
	}
	if (ev.eval_error === "internal") {
		return "Servera kļūda";
	}
	if (ev.eval_error === "tester_unavailable") {
		return "Testētājs nav pieejams";
	}
	if (ev.eval_stage !== "finished") {
		return null;
	}
	if (isFullScore(ev.score_info)) {
		return "Apsveicu!";
	}
	if (isZeroScore(ev.score_info)) {
		return "Mēģini vēlreiz";
	}
	return "Daļējs rezultāts";
}

type SubmitProgressProps = {
	subm: DetailedSubmView;
	onRunningChange?: (running: boolean) => void;
	onClose: () => void;
};

export default function SubmitProgress({ subm, onRunningChange, onClose }: SubmitProgressProps) {
	const [evalData, setEvalData] = useState<SubmEval | null>(
		subm.curr_eval ?? null,
	);

	useEffect(() => {
		setEvalData(subm.curr_eval ?? null);
	}, [subm]);

	useEffect(() => {
		const running = !(evalData && isEvalDone(evalData));
		onRunningChange?.(running);
	}, [evalData, onRunningChange]);

	useEffect(() => {
		let cancelled = false;
		const evalRef = { current: subm.curr_eval ?? null };

		const applyEval = (next: SubmEval) => {
			if (!shouldApplyEval(evalRef.current, next)) {
				return;
			}
			evalRef.current = next;
			setEvalData(next);
		};

		const pull = async () => {
			if (evalRef.current && isEvalDone(evalRef.current)) {
				return;
			}
			try {
				const latest = await getSubmissionClient(subm.id);
				if (cancelled || !latest.curr_eval) {
					return;
				}
				applyEval(latest.curr_eval);
			} catch {
				// next poll or SSE
			}
		};

		void pull();
		const interval = setInterval(() => {
			void pull();
		}, EVAL_POLL_MS);

		const unsubscribe = subscribeToSubmUpdates((update: SubmListSseUpdate) => {
			if (!("eval_update" in update) || !update.eval_update) {
				return;
			}
			if (update.eval_update.subm_uuid !== subm.subm_uuid) {
				return;
			}
			applyEval(update.eval_update);
		});

		return () => {
			cancelled = true;
			clearInterval(interval);
			unsubscribe();
		};
	}, [subm]);

	useEffect(() => {
		if (
			!evalData ||
			evalData.eval_stage !== "finished" ||
			!isFullScore(evalData.score_info)
		) {
			return;
		}
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}
		let cancelled = false;
		void import("canvas-confetti").then((mod) => {
			if (cancelled) {
				return;
			}
			const confetti = mod.default;
			void confetti({
				particleCount: 80,
				spread: 70,
				origin: { x: 0.2, y: 0.55 },
				zIndex: 60,
			});
			void confetti({
				particleCount: 80,
				spread: 70,
				origin: { x: 0.8, y: 0.55 },
				zIndex: 60,
			});
		});
		return () => {
			cancelled = true;
		};
	}, [evalData, subm.subm_uuid]);

	const headline = evalData ? finishCopy(evalData) : null;
	const showBoxes =
		evalData &&
		evalData.verdicts.length > 0 &&
		evalData.eval_error !== "compilation" &&
		evalData.eval_error !== "internal" &&
		evalData.eval_error !== "tester_unavailable";
	const verdictBlocks = showBoxes ? submissionVerdictBlocks(evalData) : [];
	const statusLabel = evalData
		? (statusTranslations[evalData.eval_stage] ?? evalData.eval_stage)
		: "Gaida";

	return (
		<div className="shrink-0 border-b border-divider px-3 py-2">
			<div className="flex flex-col gap-2">
				<div className="flex items-start gap-2">
					<div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
						<p className="whitespace-nowrap text-sm">
							<TextLink color="primary" href={`/submissions/${subm.id}`}>
								Skatīt iesūtījumu
							</TextLink>.
						</p>
						<p className="text-sm text-default-700" aria-live="polite">
							{headline ?? statusLabel}
						</p>
						{evalData && (
							<>
								<span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-default-700">
									{formatScore(
										evalData.score_info.received,
										evalData.score_info.possible,
										evalData.score_info.received_tenths,
										evalData.score_info.possible_tenths,
									).replace(" / ", "/")}
								</span>
								<div className="min-w-12 flex-1 -translate-y-0.5">
									<SubmListScoreBar
										green={evalData.score_info.score_bar.green}
										red={evalData.score_info.score_bar.red}
										gray={evalData.score_info.score_bar.gray}
										yellow={evalData.score_info.score_bar.yellow}
										purple={evalData.score_info.score_bar.purple}
									/>
								</div>
							</>
						)}
					</div>
					<button
						aria-label="Aizvērt iesūtījuma rezultātu"
						className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-default-700 hover:bg-gray-100"
						onClick={onClose}
						type="button"
					>
						<IconX size={18} aria-hidden />
					</button>
				</div>
				{verdictBlocks.length > 0 && (
					<div className="flex max-h-40 flex-wrap items-center gap-2 overflow-y-auto">
						{verdictBlocks.map(block => (
							<div
								key={block.subtask ?? "other"}
								role={block.subtask !== null ? "group" : undefined}
								aria-label={block.subtask !== null ? `${block.subtask}. apakšuzdevums` : undefined}
								className={`flex max-w-full flex-wrap gap-1 ${
									block.subtask !== null ? "rounded-md border border-default-300 p-1" : ""
								}`}
							>
								{block.cells.map(cell => (
									<div
										key={cell.id}
										role="img"
										className={`size-4 shrink-0 rounded-sm ${VERDICT_BOX_CLASS[cell.verdict] ?? "bg-[#a0aec0]"}`}
										title={`${cell.label}: ${VERDICT_LABEL[cell.verdict] ?? cell.verdict}`}
										aria-label={`${cell.label}: ${VERDICT_LABEL[cell.verdict] ?? cell.verdict}`}
									/>
								))}
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
