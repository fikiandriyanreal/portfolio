/**
 * Sitemap index for fikiandriyan.com
 *
 * GET /sitemap.xml
 *
 * EmDash's built-in index only lists its content collections, so the static
 * portfolio pages (home and the blog index) never appeared in the sitemap.
 * This override keeps the dynamic per-collection child sitemap (new articles
 * show up there automatically) and adds a child sitemap for the static pages.
 *
 * EmDash skips injecting its own /sitemap.xml when the project defines one
 * (`hasUserDefinedPublicRoute` in the integration's routes.ts), so this file
 * is the only handler for the index.
 */

import type { APIRoute } from "astro";

export const prerender = false;

const FALLBACK_SITE = "https://fikiandriyan.com";
const AMP_RE = /&/g;
const LT_RE = /</g;
const GT_RE = />/g;

/** Static pages child sitemap, then the CMS-generated posts child sitemap. */
const CHILDREN = ["/sitemap-static-pages.xml", "/sitemap-posts.xml"];

export const GET: APIRoute = ({ site }) => {
	const siteUrl = (site ?? new URL(FALLBACK_SITE)).origin;

	const lines: string[] = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	];

	for (const path of CHILDREN) {
		lines.push("  <sitemap>");
		lines.push(`    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>`);
		lines.push("  </sitemap>");
	}

	lines.push("</sitemapindex>");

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
