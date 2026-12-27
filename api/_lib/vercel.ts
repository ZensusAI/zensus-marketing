import type { IncomingMessage, ServerResponse } from "node:http";

/*
 * The request and response helpers Vercel's Node runtime adds to a function,
 * limited to what the handlers use. Declared here because `@vercel/node`, which
 * also exports them, is Vercel's whole function builder: it pulled in old copies
 * of undici and tar (34 security alerts) for two types. Vercel builds the
 * functions with its own copy either way.
 */
export interface VercelRequest extends IncomingMessage {
  query: Partial<Record<string, string | string[]>>;
  cookies: Partial<Record<string, string>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- parsed JSON of unknown shape; the validators check it.
  body: any;
}

export interface VercelResponse extends ServerResponse {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  send(body: any): VercelResponse;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  json(body: any): VercelResponse;
  status(statusCode: number): VercelResponse;
}
