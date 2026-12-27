/** Returns the index of the quote that closes the string opening at `start`. */
function stringEnd(source, start) {
  let index = start + 1;
  while (index < source.length && source[index] !== source[start]) index += source[index] === "\\" ? 2 : 1;
  return index;
}

/** Returns the text of the {…} expression that opens at `start`, ignoring braces inside strings. */
function expressionAt(source, start) {
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (/["'`]/.test(source[index])) index = stringEnd(source, index);
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") depth -= 1;
    if (depth === 0) return source.slice(start + 1, index);
  }
  return source.slice(start + 1);
}

function classValues(source, start) {
  const quote = source[start];
  if (quote === "{") {
    const expression = expressionAt(source, start);
    const strings = [...expression.matchAll(/(["'`])((?:(?!\1)[\s\S])*)\1/g)].map((match) => match[2]);
    const keys = [...expression.matchAll(/[{,]\s*([A-Za-z_][\w-]*)\s*:/g)].map((match) => match[1]);
    return [...strings, ...keys];
  }
  return [source.slice(start + 1, source.indexOf(quote, start + 1))];
}

/** Lists the class names in class="…", class={…} and class:list={…} attributes. */
export function astroClassNames(source) {
  const values = [...source.matchAll(/\sclass(?::list)?\s*=\s*(?=["'{])/g)]
    .flatMap((match) => classValues(source, match.index + match[0].length));
  return new Set(values.flatMap((value) => value.split(/[\s"'`${}]+/)).filter(Boolean));
}

/** True when the markup uses the class, or one of its __part or --variant names. */
export function usesClass(source, className) {
  return [...astroClassNames(source)].some((name) =>
    name === className || name.startsWith(`${className}__`) || name.startsWith(`${className}--`));
}

/** Matches the class in a stylesheet, with its __part and --variant names. */
export function classSelector(className) {
  return new RegExp(`\\.${className}(?:__|--|(?![\\w-]))`);
}
