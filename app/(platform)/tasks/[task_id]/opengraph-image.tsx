import { readFile } from "node:fs/promises";
import path from "node:path";

import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";

import { DIFFICULTIES } from "@/lib/task/difficulty";
import { PPS_SOURCE_NAME } from "@/lib/task/origin-compact";
import { getTaskById } from "@/lib/task/tasks";

export const alt = "Programmēšanas uzdevums vietnē Programme.lv";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (name: string) => readFile(path.join(process.cwd(), "assets/fonts", name));

/** Shown when somebody shares a task link in a chat or on social media. */
export default async function TaskLinkPreview({
  params,
}: {
  params: Promise<{ task_id: string }>;
}) {
  const { task_id } = await params;
  const task = (await getTaskById(task_id)).data;
  if (!task) notFound();

  const [regular, semiBold, logo] = await Promise.all([
    font("UbuntuSans-Regular.ttf"),
    font("UbuntuSans-SemiBold.ttf"),
    readFile(path.join(process.cwd(), "public/og-logo.png"), "base64"),
  ]);
  const difficulty = DIFFICULTIES[task.difficulty_rating];
  const origin = task.source_id === "PPS"
    ? PPS_SOURCE_NAME
    : task.origin_notes_short?.lv || task.origin_notes?.lv;
  const name = task.task_full_name;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#ffffff",
          color: "#161616",
          fontFamily: "Ubuntu Sans",
          borderBottom: "16px solid #0f62fe",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 40, marginLeft: -12 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" height={72} src={`data:image/png;base64,${logo}`} width={72} />
          Programme.lv
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: name.length > 28 ? 76 : 100, fontWeight: 600, lineHeight: 1.1 }}>
            {name}
          </div>
          {origin && <div style={{ fontSize: 38, color: "#525252" }}>{origin}</div>}
        </div>
        <div style={{ display: "flex", height: 60 }}>
          {difficulty && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 28px",
                borderRadius: 30,
                fontSize: 34,
                background: difficulty.background,
                color: difficulty.color,
              }}
            >
              {difficulty.label}
            </div>
          )}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Ubuntu Sans", data: regular, weight: 400 },
        { name: "Ubuntu Sans", data: semiBold, weight: 600 },
      ],
    },
  );
}
