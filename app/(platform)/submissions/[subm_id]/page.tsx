import { getExec } from "@/lib/exec/get";
import { isAdmin } from "@/lib/dal";
import Layout from "@/components/layout";
import SubmInfoHeader from "./header";
import TestingSystem from "./testing-system";
import CodeBlock from "@/components/code-block";
import "katex/dist/katex.min.css";
import TestResultTable from "@/components/test-result-table";
import ShikiCodeBlock from "@/components/ro-shiki-code";
import { getSubmission } from "@/lib/fetch-subm";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ subm_id: string }>;
}): Promise<Metadata> {
	const { subm_id } = await params;
	try {
		const subm = await getSubmission(subm_id);
		return {
			title: `Iesūtījums #${subm?.id ?? subm_id}`,
		};
	} catch {
		return {
			title: `Iesūtījums #${subm_id}`,
		};
	}
}

export default async function Page({
	params,
}: {
	params: Promise<{ subm_id: string }>;
}) {
	const { subm_id } = await params;

	const submData = await getSubmission(subm_id);
	if (!submData) notFound();
	if (!submData.curr_eval) throw new Error("submission has no evaluation");

	if (subm_id !== submData.id) {
		redirect(`/submissions/${submData.id}`);
	}

	// Test details (input, expected answer, stderr, checker output) are admin-only: they leak
	// test data for tasks with short inputs, which users could then hardcode.
	// Fail closed: a `/role` failure must not expose them.
	const admin = await isAdmin().catch(() => false);

	const execData = await getExec(
		submData.curr_eval.eval_uuid,
		admin,
	).catch(() => null);

	return (
		<Layout active="submissions">
			<div className="flex flex-col gap-3 py-4">
				<SubmInfoHeader
					possible={submData.curr_eval.score_info.possible}
					received={submData.curr_eval.score_info.received}
					receivedTenths={submData.curr_eval.score_info.received_tenths}
					possibleTenths={submData.curr_eval.score_info.possible_tenths}
					language={submData.pr_lang.display}
					created_at={submData.created_at}
					task_name={submData.task_name}
					task_id={submData.task_id}
					username={submData.username}
					eval_status={
						submData.curr_eval.eval_error === "compilation"
							? "compile_error"
							: submData.curr_eval.eval_error === "internal"
								? "internal_error"
								: submData.curr_eval.eval_error ||
									submData.curr_eval.eval_stage
					}
				/>
				<div className="bg-white p-3 rounded-sm border-small border-divider overflow-x-auto">
					{!submData.content && (
						<div className="text-small text-default-900 select-none mb-1">
							Risinājuma kods ir redzams tikai tiem lietotājiem, kuri paši ir atrisinājuši šo uzdevumu.
						</div>
					)}
					{submData.content && (
						<ShikiCodeBlock lang={submData.pr_lang.monaco_id}>
							{submData.content}
						</ShikiCodeBlock>
					)}
				</div>
				{execData === null ? (
					<div className="bg-white p-3 rounded-sm border-small border-divider text-default-700">
						Rezultāti vēl nav pieejami — iesūtījums tiek apstrādāts.
					</div>
				) : (
					<>
						{(!execData.subm_comp || execData.subm_comp.exit === 0) && (
							<div className="bg-white p-3 rounded-sm border-small border-divider overflow-x-auto">
								<TestResultTable
									visible_details={admin}
									subm_eval={submData.curr_eval}
									test_results={execData.test_res.map((x) => ({ ...x }))}
									exampleTestIds={submData.curr_eval.example_test_ids ?? []}
									limits={execData.params}
								/>
							</div>
						)}
						{execData.subm_comp && (
							<div className="bg-white p-3 rounded-sm border-small border-divider overflow-x-auto">
								<p className="text-small text-default-900 select-none mb-1">Kompilācijas izvaddati:</p>
								<CodeBlock content={execData.subm_comp.out + execData.subm_comp.err || ""}/>
							</div>
						)}
						<TestingSystem info={execData.sys_info} />
					</>
				)}
			</div>
		</Layout>
	);
}
