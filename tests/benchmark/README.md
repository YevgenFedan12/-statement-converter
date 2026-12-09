# Third-party benchmark statements

The five PDFs here are the published "basic" tier of the Bankstatemently Open Benchmark
(https://github.com/bankstatemently/bank-statement-parsing-benchmark, commit 2d8d31d), MIT licensed (see LICENSE).
They are synthetic statements from fictional banks. Ground truth is not public, so `tests/benchmark.test.mjs`
checks what can be verified locally: transaction counts, statement month, running-balance continuity, and spot values.
Known gap: bsb-003 row "22 mei Vattenfall" overlaps the page footer in the PDF and is not extracted (21 of 22).
