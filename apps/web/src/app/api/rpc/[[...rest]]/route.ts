import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import type { NextRequest } from "next/server";
import { createContext } from "@/server/api/context";
import { appRouter } from "@/server/api/routers";

const rpcHandler = new RPCHandler(appRouter, {
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});

// Development only: the reference page needs no login and loads its viewer from
// a CDN, on the same origin as user sessions.
const apiReferencePlugins =
	process.env.NODE_ENV === "production"
		? []
		: [
				new OpenAPIReferencePlugin({
					schemaConverters: [new ZodToJsonSchemaConverter()],
				}),
			];

const apiHandler = new OpenAPIHandler(appRouter, {
	plugins: apiReferencePlugins,
	interceptors: [
		onError((error) => {
			console.error(error);
		}),
	],
});

// The largest input is a 1 MB reference import (ADMIN-09); the rest is room for
// the multipart envelope.
const MAX_BODY_BYTES = 1.25 * 1024 * 1024;

/**
 * The request with its body read up to the limit, or null when it is larger.
 * oRPC's BodyLimitPlugin cannot be used: it copies the request in a way that
 * throws on a `NextRequest`.
 */
async function withLimitedBody(req: NextRequest) {
	if (!req.body) return req;
	if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return null;

	const chunks: Uint8Array<ArrayBuffer>[] = [];
	let size = 0;
	const reader = req.body.getReader();
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > MAX_BODY_BYTES) {
			await reader.cancel();
			return null;
		}
		chunks.push(value);
	}
	return new Request(req.url, {
		method: req.method,
		headers: req.headers,
		body: new Blob(chunks),
		signal: req.signal,
	});
}

async function handleRequest(req: NextRequest) {
	const request = await withLimitedBody(req);
	if (!request) return new Response("Payload too large", { status: 413 });

	const rpcResult = await rpcHandler.handle(request, {
		prefix: "/api/rpc",
		context: await createContext(req),
	});
	if (rpcResult.response) return rpcResult.response;

	const apiResult = await apiHandler.handle(request, {
		prefix: "/api/rpc/api-reference",
		context: await createContext(req),
	});
	if (apiResult.response) return apiResult.response;

	return new Response("Not found", { status: 404 });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
