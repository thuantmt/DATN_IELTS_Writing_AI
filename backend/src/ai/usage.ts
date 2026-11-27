import { Prisma } from "@prisma/client";

type Metering = {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  cost?: Prisma.Decimal;
  currency?: string;
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function tokens(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 2147483647
    ? value : undefined;
}

function money(value: unknown) {
  if (typeof value !== "number" && typeof value !== "string") return;
  if (!/^\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(String(value))) return;
  const amount = new Prisma.Decimal(value);
  if (amount.isFinite() && amount.decimalPlaces() <= 30 && amount.lessThan("1e35")) return amount;
}

// Chat Completions may put its cumulative usage in the final SSE chunk.
// Some gateways include this metadata with an error response too.
export function recordUsage(envelope: unknown, measured: Metering) {
  const body = record(envelope);
  const usage = record(body.usage ?? record(body.error).usage);
  const billing = record(usage.cost);
  const inputTokens = tokens(usage.prompt_tokens ?? usage.input_tokens);
  const outputTokens = tokens(usage.completion_tokens ?? usage.output_tokens);
  const totalTokens = tokens(usage.total_tokens);
  const cost = money(billing.amount ?? usage.cost);
  const currency = billing.currency ?? usage.cost_currency ?? usage.currency;
  if (inputTokens !== undefined) measured.inputTokens = inputTokens;
  if (outputTokens !== undefined) measured.outputTokens = outputTokens;
  if (totalTokens !== undefined) measured.totalTokens = totalTokens;
  if (cost !== undefined) measured.cost = cost;
  if (typeof currency === "string" && /^[A-Za-z]{3}$/.test(currency)) measured.currency = currency.toUpperCase();
}

export async function providerMetrics(db: Prisma.TransactionClient) {
  const usage = await db.aiInvocation.aggregate({
    _count: {_all: true, inputTokens:true, outputTokens:true, totalTokens:true},
    _sum: {inputTokens:true, outputTokens:true, totalTokens:true},
  });
  const costs = await db.aiInvocation.groupBy({
    by: ["currency"], where: {cost: {not: null}, currency: {not: null}},
    _sum: {cost:true}, _count: {_all:true}, orderBy: {currency:"asc"},
  });
  return {
    invocations: usage._count._all,
    tokens: usage._sum,
    reporting: {
      inputTokens: usage._count.inputTokens,
      outputTokens: usage._count.outputTokens,
      totalTokens: usage._count.totalTokens,
    },
    costs: costs.length ? costs.map(c=>({
      currency:c.currency, amount:c._sum.cost?.toString(), invocations:c._count._all,
    })) : null,
  };
}
