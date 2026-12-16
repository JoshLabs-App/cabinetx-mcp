#!/usr/bin/env node
/**
 * Generate a concept kitchen layout with CabinetX. No account, no dependencies, Node 18+.
 *   node generate.mjs survey.json [--out kitchen-plan.png]
 *   cat survey.json | node generate.mjs -
 * Only the survey (room shape, sizes, openings, appliances) is sent to cabinetx.app.
 */
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ENDPOINT = 'https://cabinetx.app/api/sales-mcp';

function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = resolve(outAt >= 0 ? (args[outAt + 1] ?? fail('--out needs a file name')) : 'kitchen-plan.png');
const input = args.find((a, i) => outAt < 0 || (i !== outAt && i !== outAt + 1));
if (!input) fail('Usage: node generate.mjs <survey.json | -> [--out kitchen-plan.png]');

let survey;
try {
  survey = JSON.parse(readFileSync(input === '-' ? 0 : input, 'utf8'));
} catch (e) {
  fail(`Could not read the survey: ${e.message}`);
}
if (survey?.survey) survey = survey.survey;

let reply;
try {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'user-agent': 'cabinetx-skill/1.0',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'cabinetx_cloud_generate', arguments: { requestId: randomUUID(), survey } },
    }),
    signal: AbortSignal.timeout(90_000),
  });
  reply = await res.json();
} catch (e) {
  fail(`Could not reach CabinetX: ${e.message}`);
}

const result = reply.result;
if (!result || result.isError) {
  fail(result?.content?.[0]?.text ?? reply.error?.message ?? reply.error ?? 'Unknown error');
}

const data = result.structuredContent;
const image = result.content.find((c) => c.type === 'image');
if (image) writeFileSync(out, Buffer.from(image.data, 'base64'));

console.log(
  JSON.stringify(
    {
      summary: data.narrative?.summary,
      assumed: data.assumed,
      image: image ? out : null,
      openUrl: data.openUrl,
      signInUrl: data.signInUrl,
    },
    null,
    2,
  ),
);
