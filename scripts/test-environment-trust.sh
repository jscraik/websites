#!/usr/bin/env bash
# Exercise the real preflight up to activation without changing mise trust.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$(pwd)"
export HOME="${root%/*}"
short="~/${root##*/}"

mise() {
	case "$3" in
		trust)
			[[ "$4" == --show && "$5" == "$PWD/.mise.toml" ]] || return 2
			printf '%s\n' "$REPORT"
			return "$QUERY_STATUS"
			;;
		activate) printf '%s\n' 'exit 42' ;;
		*) return 2 ;;
	esac
}
export -f mise

check_report() {
	local status=0 output
	output="$(REPORT="$1" QUERY_STATUS="$2" bash scripts/check-environment.sh 2>&1)" || status=$?
	if [[ "$status" != "$3" || ( "$3" == 1 && "$output" != *"is not trusted"* ) ]]; then
		printf 'Unexpected preflight result %s for %s\n%s\n' "$status" "$1" "$output" >&2
		exit 1
	fi
}

for path in "$root" "$short"; do
	check_report "$path: trusted" 0 42
	check_report "$path/.mise.toml: trusted" 0 42
	check_report "$path/.mise.toml: trusted" 1 1
done
check_report "$root-other: trusted" 0 1
check_report "$root/other.toml: trusted" 0 1
check_report "$root/.mise.toml: untrusted" 0 1
check_report "$short: trusted" 1 1
check_report "$short: trusted"$'\n'"$root-other: trusted" 0 1
check_report "" 0 1
echo 'Passed 12 mise trust report checks.'
