const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const sourcePath = path.join(
  __dirname,
  "..",
  "src",
  "const",
  "historicalPerformance.ts"
);
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;
const moduleRef = { exports: {} };

vm.runInNewContext(compiled, {
  module: moduleRef,
  exports: moduleRef.exports,
  require,
});

const {
  historicalPerformanceRange,
  historicalPerformanceTotals,
  historicalPerformanceYears,
} = moduleRef.exports;

const aggregateFields = [
  "signals",
  "trades",
  "wins",
  "losses",
  "breakeven",
  "notEntered",
  "netPips",
  "profitUsd",
];

const assertClose = (actual, expected, label) => {
  if (Math.abs(Number(actual) - Number(expected)) > 0.01) {
    throw new Error(`${label}: expected ${expected}, received ${actual}`);
  }
};

for (const year of historicalPerformanceYears) {
  for (const month of year.months) {
    const monthIndex = Number(month.monthKey.split("-")[1]) - 1;
    const expectedMonthName = new Intl.DateTimeFormat("en-US", {
      month: "long",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2020, monthIndex, 15, 12)));

    if (month.month !== expectedMonthName) {
      throw new Error(
        `${month.monthKey}: expected ${expectedMonthName}, received ${month.month}`
      );
    }
  }

  for (const field of aggregateFields) {
    const monthTotal = year.months.reduce(
      (sum, month) => sum + Number(month[field] || 0),
      0
    );
    assertClose(year[field], monthTotal, `${year.year}.${field}`);
  }

  const expectedWinRate = year.trades
    ? Number(((year.wins / year.trades) * 100).toFixed(2))
    : 0;
  assertClose(year.winRate, expectedWinRate, `${year.year}.winRate`);
}

for (const field of aggregateFields) {
  const yearTotal = historicalPerformanceYears.reduce(
    (sum, year) => sum + Number(year[field] || 0),
    0
  );
  assertClose(historicalPerformanceTotals[field], yearTotal, `totals.${field}`);
}

const expectedTotalWinRate = historicalPerformanceTotals.trades
  ? Number(
      (
        (historicalPerformanceTotals.wins /
          historicalPerformanceTotals.trades) *
        100
      ).toFixed(2)
    )
  : 0;
assertClose(
  historicalPerformanceTotals.winRate,
  expectedTotalWinRate,
  "totals.winRate"
);

if (historicalPerformanceRange.endMonth !== "2026-12") {
  throw new Error("Historical range must end at 2026-12.");
}

const july = historicalPerformanceYears
  .find((year) => year.year === 2026)
  ?.months.find((month) => month.monthKey === "2026-07");

if (!july || july.trades !== 13 || july.netPips !== 681) {
  throw new Error("Verified July 2026 performance is missing or incorrect.");
}

const months = historicalPerformanceYears.find((year) => year.year === 2026).months;
const august = months.find((month) => month.monthKey === "2026-08");
const september = months.find((month) => month.monthKey === "2026-09");
if (!august || august.trades !== 8 || august.netPips !== 615) {
  throw new Error("Verified August 2026 performance is missing or incorrect.");
}
if (!september || september.signals !== 12 || september.trades !== 5 ||
    september.wins !== 5 || september.losses !== 0 || september.notEntered !== 7 ||
    september.netPips !== 422 || september.winRate !== 100) {
  throw new Error("Verified September 2026 performance is missing or incorrect.");
}
const october = months.find((month) => month.monthKey === "2026-10");
if (!october || october.signals !== 10 || october.trades !== 8 ||
    october.wins !== 7 || october.losses !== 1 || october.notEntered !== 2 ||
    october.netPips !== 1137 || october.winRate !== 87.5) {
  throw new Error("Verified October 2026 month-to-date performance is missing or incorrect.");
}
const november = months.find((month) => month.monthKey === "2026-11");
if (!november || november.signals !== 13 || november.trades !== 9 ||
    november.wins !== 8 || november.losses !== 1 || november.notEntered !== 4 ||
    november.netPips !== 890 || november.winRate !== 88.89) {
  throw new Error("Verified November 2026 performance is missing or incorrect.");
}
const december = months.find((month) => month.monthKey === "2026-12");
if (!december || december.signals !== 2 || december.trades !== 2 ||
    december.wins !== 1 || december.losses !== 1 || december.netPips !== 86 ||
    december.winRate !== 50) {
  throw new Error("Verified December 2026 performance is missing or incorrect.");
}
console.log("Historical performance aggregates are valid through December 8, 2026.");
