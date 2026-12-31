/**
 * Static pages sitemap for fikiandriyan.com
 *
 * GET /sitemap-static-pages.xml
 *
 * The portfolio is a one-page site plus the blog index; neither is EmDash
 * content, so the CMS sitemaps never listed them. Blog articles stay in
 * /sitemap-posts.xml, which EmDash generates from the database.
 *
 * The path is deliberately not `/sitemap-pages.xml`: that name would be
 * parsed as a per-collection sitemap, and a "pages" collection would collide
 * with it.
 */

import type { APIRoute } from "astro";

export const prerender = false;

const FALLBACK_SITE = "https://fikiandriyan.com";
const AMP_RE = /&/g;
const LT_RE = /</g;
const GT_RE = />/g;

/** Indexable static routes. /about, /work and /contact do not exist. */
const STATIC_PATHS = ["/", "/posts"];

export const GET: APIRoute = ({ site }) => {
	const siteUrl = (site ?? new URL(FALLBACK_SITE)).origin;

	const lines: string[] = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	];

	for (const path of STATIC_PATHS) {
		lines.push("  <url>");
		lines.push(`    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>`);
		lines.push("  </url>");
	}

	lines.push("</urlset>");

	return new Response(lines.join("\n"), {
		status: 200,
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};

/** Escape special XML characters in a string */
function escapeXml(str: string): string {
	return str.replace(AMP_RE, "&amp;").replace(LT_RE, "&lt;").replace(GT_RE, "&gt;");
}
