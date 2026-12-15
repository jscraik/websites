# npm and the Node runtime

Use `npm ci` with [package-lock.json](../package-lock.json) for reproducible site installs. [package.json](../package.json) owns the Node engine floor and scripts. [.mise.toml](../.mise.toml) pins Node 26.15.0 LTS for development. The CircleCI governance jobs bootstrap that pin through mise. Scan and Pages jobs use the matching official Node image.

The harness bootstrap can provision other package tooling for its operator jobs. Site installs and source validation use npm. Use the repository audit and source checks on dependency changes.
