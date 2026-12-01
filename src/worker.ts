import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

export { PluginBridge };

const CANONICAL_ORIGIN = "https://fikiandriyan.com";

// Old workers.dev address and www: send visitors permanently to the apex.
// The EmDash admin stays reachable on workers.dev because its passkey is
// registered for that hostname. The Search Console verification file is kept too.
function legacyRedirect(request: Request): Response | null {
	const url = new URL(request.url);
	const isWorkersDev = url.hostname.endsWith(".workers.dev");
	const isWww = url.hostname === "www.fikiandriyan.com";
	if (!isWorkersDev && !isWww) return null;
	if (isWorkersDev) {
		if (url.pathname.startsWith("/_emdash")) return null;
		if (/^\/google[0-9a-f]+\.html$/.test(url.pathname)) return null;
	}
	return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301);
}

export default {
	...handler,
	fetch(request, env, ctx) {
		const redirect = legacyRedirect(request);
		if (redirect) return redirect;
		return handler.fetch(request, env, ctx);
	},
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
