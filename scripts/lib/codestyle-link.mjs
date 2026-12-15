function withoutFences(markdown) {
  let fence;
  return markdown.split(/\r?\n/).map((line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (!fence) {
      if (!marker || (marker[1][0] === "`" && marker[2].includes("`"))) return line;
      fence = marker[1];
    } else if (marker && marker[1].startsWith(fence) && /^[ \t]*$/.test(marker[2])) {
      fence = undefined;
    }
    return "";
  }).join("\n");
}

function withoutCodeSpans(paragraph) {
  // Both delimiters must consume a complete run, including across soft line breaks.
  return paragraph.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g, "code");
}

export function linksToCodestyle(markdown) {
  const prose = withoutFences(markdown.replace(/<!--[\s\S]*?(?:-->|$)/g, " "))
    .split(/\n[ \t]*\n/)
    .map(withoutCodeSpans)
    .join("\n\n");
  const links = prose.matchAll(/(?<![!\\])\[[^\]\n]*\]\(\s*(?:<([^<>\n]+)>|([^\s()]+))(?:\s+"[^"\n]*")?\s*\)/g);
  const base = new URL("https://repository.invalid/repo/AGENTS.md");
  return [...links].some(([, angle, bare]) => {
    const destination = angle ?? bare;
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(destination)) return false;
    const url = URL.parse(destination.startsWith("/") ? "." + destination : destination, base);
    return url?.origin === base.origin && url.pathname === "/repo/CODESTYLE.md";
  });
}
