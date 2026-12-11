import { describe, expect, it, vi } from "vitest";
import { contactClient } from "./client";
import { MIN_AGE_MS } from "./timing";
const input = {
  name: "Ana",
  email: "ana@example.com",
  subject: "A new site",
  message: "Hello there, a quote please.",
  lang: "en" as const,
  website: "",
};
const flush = () => new Promise((resolve) => setTimeout(resolve));
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
function setup(...posts: Array<Response | Error>) {
  let clock = 0;
  let tokens = 0;
  const waits: number[] = [];
  const bodies: Record<string, unknown>[] = [];
  const fetcher = vi.fn<typeof fetch>(async (url, init) => {
    if (url === "/api/contact/token") return reply(200, { token: `t${++tokens}` });
    bodies.push(JSON.parse(String(init?.body)));
    const next = posts.shift();
    if (next instanceof Error) throw next;
    return next ?? reply(200, { ok: true });
  });
  const wait = async (ms: number) => {
    waits.push(ms);
    clock += ms;
  };
  const client = contactClient({ fetcher, now: () => clock, wait });
  return { client, fetcher, waits, bodies, tick: (ms: number) => (clock += ms) };
}
describe("contactClient", () => {
  it("waits until the token is old enough, then sends it with the message", async () => {
    const { client, waits, bodies } = setup();
    expect(await client.send(input)).toEqual({ outcome: "sent" });
    expect(waits).toEqual([MIN_AGE_MS + 250]);
    expect(bodies[0]).toEqual({ ...input, token: "t1" });
  });
  it("doesn't wait when the token was fetched on focus long enough ago", async () => {
    const { client, waits, tick, fetcher } = setup();
    client.prime();
    client.prime();
    await flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    tick(10_000);
    await client.send(input);
    expect(waits).toEqual([]);
  });
  it("uses a new token for the next message", async () => {
    const { client, bodies } = setup();
    await client.send(input);
    await client.send(input);
    expect(bodies.map((b) => b.token)).toEqual(["t1", "t2"]);
  });
  it("refreshes a token that is about to expire", async () => {
    const { client, bodies, tick } = setup();
    client.prime();
    await flush();
    tick(55 * 60 * 1000);
    await client.send(input);
    expect(bodies[0]?.token).toBe("t2");
  });
  it("retries once with a fresh token when the server refuses it", async () => {
    const refused = () => reply(400, { ok: false, error: "token" });
    const once = setup(refused());
    expect(await once.client.send(input)).toEqual({ outcome: "sent" });
    expect(once.bodies.map((b) => b.token)).toEqual(["t1", "t2"]);
    const twice = setup(refused(), refused());
    expect(await twice.client.send(input)).toEqual({ outcome: "failed" });
  });
  it.each([
    [
      reply(400, { ok: false, error: "invalid", fields: { email: "email" } }),
      { outcome: "invalid", fields: { email: "email" } },
    ],
    [reply(429, { ok: false, error: "rate_limited" }), { outcome: "rate_limited" }],
    [reply(503, { ok: false, error: "unavailable" }), { outcome: "unavailable" }],
    [reply(502, { ok: false, error: "send_failed" }), { outcome: "failed" }],
    [new Response("<html>", { status: 500 }), { outcome: "failed" }],
    [new TypeError("offline"), { outcome: "failed" }],
  ])("maps the reply %# to an outcome", async (response, outcome) => {
    expect(await setup(response).client.send(input)).toEqual(outcome);
  });
  it("reports a disabled form when no token can be had", async () => {
    const unavailable = contactClient({ fetcher: async () => reply(503, {}), wait: async () => {} });
    expect(await unavailable.send(input)).toEqual({ outcome: "unavailable" });
    const offline = contactClient({
      fetcher: async () => {
        throw new TypeError("offline");
      },
    });
    expect(await offline.send(input)).toEqual({ outcome: "failed" });
  });
});
