# Repository shell entrypoints

Invoke repository Bash scripts explicitly with `bash`. [run-package-command.sh](../scripts/run-package-command.sh) resolves managed tools before executing a command. Use `bash -n` on changed Bash scripts and exercise their public arguments and exit status.

[validate-codestyle.sh](../scripts/validate-codestyle.sh) keeps its current flags. Its fast mode runs parity, fast site validation and Astro diagnostics. Its default mode runs parity and Astro diagnostics. Diagnose unavailable mise tools separately from validator failures.
