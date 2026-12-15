# Source structure

The maximum for each handwritten implementation file is 500 physical lines. Line 500 is allowed and line 501 exceeds the limit. The [shared metrics](../scripts/lib/code-structure.mjs) count blank lines and comments. A final newline adds no extra line. Cohesive short files need no padding.

Keep each function to one job, 15 physical lines, three nested control-flow levels and decision complexity 10. Codestyle permits an approved allowance for a named function of 16 to 30 lines only for a cohesive transaction, resource lifetime or error boundary. The strict checker has no such allowances. The 30-line ceiling, file limit, nesting and complexity limits cannot be waived.

[`npm run codestyle:structure`](../scripts/check-codestyle-structure.mjs) applies the strict limits to the content-source CLI, its policy module, the structure checker and its metric helpers, and the design-system validator and its expectation, contrast and surface modules. Functions, methods and callbacks count from their declaration or expression through the final body line, including internal comments and blanks and excluding decorators. A final newline terminates the last line. A callback starts a fresh function measurement.

Complexity starts at one and adds one per if, loop, case including default, catch, ternary, logical AND or logical OR. Nesting starts at zero and adds one for if, loop, switch, try, catch or ternary. A direct else-if and switch cases share the preceding if or switch level. Blocks and boolean operators add no nesting on their own.

Review each function's job and caller assumptions. The checker measures syntax. The wider legacy commands keep their own scopes and thresholds. [Quality checks](./05-quality-security-ops.md)
