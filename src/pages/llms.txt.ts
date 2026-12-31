/**
 * llms.txt for fikiandriyan.com
 *
 * GET /llms.txt
 *
 * Follows the llmstxt.org convention: an H1 with the site name, a blockquote
 * summary, then link sections. The article list comes from the EmDash "posts"
 * collection at request time, so new articles appear without a code change.
 *
 * Nothing else is generated here: no extra files, no markup changes.
 */

import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";

export const prerender = false;

const FALLBACK_SITE = "https://fikiandriyan.com";
const SITE_NAME = "Fiki Andriyan";
const PAGE_LIMIT = 50;
const MAX_POSTS = 500;
const MAX_DESCRIPTION = 240;

type PostEntry = {
	id: string;
	data: {
		title?: unknown;
		excerpt?: unknown;
		content?: unknown;
	};
};

export const GET: APIRoute = async ({ site }) => {
	const siteUrl = (site ?? new URL(FALLBACK_SITE)).origin;

	const posts: PostEntry[] = [];
	let cursor: string | undefined;

	do {
		const page = await getEmDashCollection("posts", {
			orderBy: { published_at: "desc" },
			limit: PAGE_LIMIT,
			cursor,
		});
		posts.push(...(page.entries as unknown as PostEntry[]));
		cursor = page.nextCursor;
	} while (cursor && posts.length < MAX_POSTS);

	const lines: string[] = [
		`# ${SITE_NAME}`,
		"",
		"> Portfolio and blog of Fiki Andriyan, a web designer and developer based in Bali, Indonesia.",
		"",
		"Fiki designs and builds websites across industries, with technical SEO as a specialty. The portfolio covers selected client work; the blog collects notes on web design, development and technical SEO.",
		"",
		"## Pages",
		"",
		`- [Home](${siteUrl}/): Portfolio, services, process and selected client work.`,
		`- [All posts](${siteUrl}/posts): The full article archive, newest first.`,
	];

	if (posts.length > 0) {
		lines.push("", "## Articles", "");
		for (const post of posts) {
			const title = oneLine(text(post.data.title)) || "Untitled";
			const url = `${siteUrl}/posts/${post.id}`;
			const description = oneLine(text(post.data.excerpt)) || firstParagraph(post.data.content);
			lines.push(description ? `- [${title}](${url}): ${description}` : `- [${title}](${url})`);
		}
	}

	lines.push("");

	return new Response(lines.join("\n"), {
		status: 200,
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};

function text(value: unknown): string {
	return typeof value === "string" ? value : "";
}

/** Collapse whitespace so every entry stays on one line, then trim on a word boundary. */
function oneLine(value: string): string {
	const flat = value.replace(/\s+/g, " ").trim();
	if (flat.length <= MAX_DESCRIPTION) return flat;
	const clipped = flat.slice(0, MAX_DESCRIPTION - 1);
	const lastSpace = clipped.lastIndexOf(" ");
	const cut = lastSpace > MAX_DESCRIPTION * 0.6 ? clipped.slice(0, lastSpace) : clipped;
	return `${cut.trimEnd()}…`;
}

/** Fallback description: the first text block of the portable-text body. */
function firstParagraph(content: unknown): string {
	if (!Array.isArray(content)) return "";
	for (const block of content) {
		if (!block || typeof block !== "object") continue;
		const children = (block as { children?: unknown }).children;
		if (!Array.isArray(children)) continue;
		const paragraph = children
			.map((child) =>
				child && typeof child === "object" ? text((child as { text?: unknown }).text) : "",
			)
			.join(" ")
			.trim();
		if (paragraph) return oneLine(paragraph);
	}
	return "";
}
