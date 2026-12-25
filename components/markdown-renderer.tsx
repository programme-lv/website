"use client";
import React from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import GenericTable, { Column } from "./generic-table";
import { cn } from "./cn";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { cssLength, remarkPandocImageAttrs } from "@/lib/pandoc-image-attrs";
import { CODE_BLOCK_CLASS } from "@/lib/render-md";
import { rehypeNoBreakMathPunctuation } from "@/lib/rehype-no-break-math-punctuation";
import 'katex/dist/katex.min.css' // `rehype-katex` does not import the CSS for you

type JsonComponent = {
    component: string;
    [key: string]: any;
};

type TableJsonSpec = {
    component: "table";
    cols: Array<{ header: string, width?: string, code?: boolean }>;
    data: Array<Array<string>>;
};

function isTableSpec(json: JsonComponent): json is TableJsonSpec {
    return json && json.component === "table" && Array.isArray(json.cols) && Array.isArray(json.data);
}

function renderTableFromJson(spec: TableJsonSpec) {
    type Row = { cells: string[] };
    const rows: Row[] = spec.data.map((r) => ({ cells: r }));

    const columns: Column<Row>[] = spec.cols.map((c, idx) => ({
        header: c.header,
        key: `col-${idx}`,
        width: c.width,
        render: (item: Row) => {
            if(c.code) {
                return (<pre className="p-1 rounded"><code>{item.cells[idx]}</code></pre>);
            }
            // Allow inline HTML like <br> and inline code already present in the JSON
            // <div dangerouslySetInnerHTML={{ __html: item.cells[idx] ?? "" }} />
            return (<MarkdownRenderer content={item.cells[idx].replaceAll("\n", "\n\n") ?? ""} />);
        },
        verticalAlign: "top",
    }));

    return (
        <div className="border-small border-divider rounded-sm p-1 my-2">
        <div className="overflow-x-auto">
            <GenericTable<Row>
                data={rows}
                columns={columns}
                keyExtractor={(item, i) => `row-${i}`}
                rowHeight="compact"
                className="min-w-full"
            />
        </div>
        </div>
    );
}

export default function MarkdownRenderer({ content }: { content: string }) {
    const components: Components = {
        pre: ({node, children, ...props }) => {
            // A json block may be a table, which must not sit inside <pre>.
            if (
                React.isValidElement<{ className?: string }>(children) &&
                children.props.className?.includes("language-json")
            ) {
                return <>{children}</>;
            }
            return <pre className={CODE_BLOCK_CLASS} {...props}>{children}</pre>;
        },
        code({ node, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const value = String(children).replace(/\n$/, "");

            if (match && match[1] === "json") {
                try {
                    const json = JSON.parse(value) as JsonComponent;
                    if (json.component) {
                        if (isTableSpec(json)) {
                            return renderTableFromJson(json);
                        }
                    }
                } catch (e){
                    console.error(e);
                    // fall through to default rendering if invalid JSON
                }
            }

            return (
                <code className={className} {...props}>
                    {children}
                </code>
            );
        },
        p: ({node, children, className, ...props}) => {
            return <p className={cn(className, "mb-2")} {...props}>{children}</p>;
        },
        a: ({node, children, ...props}) => {
            return (
                <a
                    className="text-blue-800 underline underline-offset-2 decoration-blue-800/30 hover:decoration-blue-800/90"
                    {...props}
                >
                    {children}
                </a>
            );
        },
        img: ({ width, height, style, alt, ...props }) => {
            const sizedStyle: React.CSSProperties =
                typeof style === "object" && style != null ? { ...style } : {};
            const cssWidth = width != null ? cssLength(String(width)) : undefined;
            const cssHeight = height != null ? cssLength(String(height)) : undefined;
            if (cssWidth) {
                sizedStyle.width = cssWidth;
            }
            if (cssHeight) {
                sizedStyle.height = cssHeight;
            }
            return <img alt={alt} style={sizedStyle} {...props} />;
        },
    };
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath, remarkPandocImageAttrs]}
            rehypePlugins={[rehypeKatex, rehypeNoBreakMathPunctuation]}
            components={components}
        >
            {content}
        </ReactMarkdown>
    );
}

