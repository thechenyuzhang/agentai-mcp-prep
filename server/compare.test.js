import assert from "node:assert/strict";
import test from "node:test";
import { compareAnswers } from "./compare.js";

function response() {
  return {
    code: 200,
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
}

test("both branches get the same trimmed question and only one gets the PDF", async () => {
  const calls = [];
  const handle = compareAnswers(
    async (...args) => { calls.push(args); return { text: "PDF" }; },
    async (...args) => { calls.push(args); return { text: "Web" }; },
    () => "example.pdf"
  );
  const res = response();
  await handle({ query: { question: "  How? " } }, res);
  assert.deepEqual(calls, [["example.pdf", "How?"], ["How?"]]);
  assert.deepEqual(res.body, { ragAnswer: "PDF", mcpAnswer: "Web" });
});

test("empty or repeated questions are rejected before invoking providers", async () => {
  let calls = 0;
  const count = () => { calls += 1; };
  const handle = compareAnswers(count, count, count);
  for (const question of [undefined, "  ", ["a", "b"]]) {
    const res = response();
    await handle({ query: { question } }, res);
    assert.equal(res.code, 400);
  }
  assert.equal(calls, 0);
});

test("provider errors stay out of the response and stop the sequence", async () => {
  let searched = false;
  const handle = compareAnswers(
    async () => { throw new Error("internal diagnostic"); },
    async () => { searched = true; },
    () => undefined
  );
  const res = response();
  await handle({ query: { question: "Why?" } }, res);
  assert.equal(res.code, 502);
  assert.deepEqual(res.body, { error: "Could not retrieve answers." });
  assert.equal(searched, false);
});
