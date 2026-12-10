import { readFile, rename, writeFile } from "node:fs/promises";
import { diagnose } from "../lib/reading/engine.ts";
import { selectStrategy } from "../lib/reading/pedagogy.ts";
import { readingProvider } from "../lib/reading/provider.ts";
import type { ModelProvider } from "../lib/reading/provider.ts";
import { evaluationCases } from "./cases.ts";

const output = process.argv[2] || "reports/diagnosis-evaluation.json";
const provider = readingProvider();
if (!provider) throw new Error("Set READING_MODEL_BASE_URL and READING_MODEL_ID before evaluation.");

async function evaluate(model: ModelProvider, { id, dimension, material }: (typeof evaluationCases)[number]) {
  const start = performance.now();
  try {
    const diagnosis = await diagnose(model, material);
    return { id, dimension, material, diagnosis, strategy: selectStrategy(diagnosis),
      match: diagnosis.candidate_error_types[0] === dimension, exactQuotes: true,
      milliseconds: Math.round(performance.now() - start) };
  } catch (error) {
    return { id, dimension, material, error: error instanceof Error ? error.message : String(error),
      milliseconds: Math.round(performance.now() - start) };
  }
}
type Row = Awaited<ReturnType<typeof evaluate>>;
const rows: Row[] = [];
if (process.argv.includes("--resume")) {
  const previous = JSON.parse(await readFile(output, "utf8")) as { model: string; rows: Row[] };
  if (previous.model !== provider.model) throw new Error("Resume requires the same model and unchanged test set.");
  for (const row of previous.rows) {
    const expected = evaluationCases.find(item => item.id === row.id);
    if (JSON.stringify(expected?.material) !== JSON.stringify(row.material)) throw new Error("Test material has changed.");
    rows.push(row);
  }
}
const concurrency = Math.max(1, Math.min(4, parseInt(process.env.READING_EVAL_CONCURRENCY || "1", 10) || 1));
const remaining = evaluationCases.filter(testCase => !rows.some(row => row.id === testCase.id))
  .sort((left, right) => Number(left.id.split("-")[1]) - Number(right.id.split("-")[1]));
for (let index = 0; index < remaining.length; index += concurrency) {
  const batch = await Promise.all(remaining.slice(index, index + concurrency).map(item => evaluate(provider, item)));
  rows.push(...batch);
  const temporary = output + ".tmp";
  await writeFile(temporary, JSON.stringify({ model: provider.model, expected: evaluationCases.length, rows }, null, 2) + "\n");
  await rename(temporary, output);
  for (const row of batch) console.log(row.id, row.milliseconds, row.error ?? row.match);
}
