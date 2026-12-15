# Repository shell entrypoints

Invoke repository Bash scripts explicitly with `bash`. [run-package-command.sh](../scripts/run-package-command.sh) resolves managed tools before executing a command. Use `bash -n` on changed Bash scripts and exercise their public arguments and exit status.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f5b5214752b2cc7549f504a3be763f9ef7071b181d0227dc33cabbb955aa860e -->

[validate-codestyle.sh](../scripts/validate-codestyle.sh) keeps its current flags. Fast mode runs parity, `codestyle:foundation`, `validate:fast`, and `check` in that order. Default mode runs the same sequence, then `coding-policy:validate`, `quality:size`, and `quality:debt`. Report unavailable mise tools as setup blockers and report failures from checks that ran as validator failures.

<!-- /coderabbit-ai-generated:v1 -->
