export type TraceMessage = {
	side: "judge" | "solution";
	text: string;
};

/** Splits an example of an interactive task into messages. The judge starts. */
export function parseTrace(trace: string): TraceMessage[] {
	const messages: TraceMessage[] = [];
	let block: string[] = [];
	let blockIndex = 0;
	const flush = () => {
		const text = block.join("\n");
		if (text.trim() !== "") {
			messages.push({ side: blockIndex % 2 === 0 ? "judge" : "solution", text });
		}
		blockIndex += 1;
		block = [];
	};
	for (const line of trace.replace(/\n$/, "").split("\n")) {
		if (line === "---") {
			flush();
		} else {
			block.push(line);
		}
	}
	flush();
	return messages;
}
