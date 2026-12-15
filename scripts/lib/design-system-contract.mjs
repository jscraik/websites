/** Extract literal primary-link metadata while ignoring comments and unrelated objects. */
export function extractStartLinkRecords(source) {
  return extractObjectBlocks(stripJavaScriptComments(source))
    .map(parseDirectProperties)
    .filter(({ primary }) => primary === true)
    .filter(({ href, title, label }) => typeof href === "string" && typeof title === "string" && typeof label === "string")
    .map(({ href, title, label }) => ({ href, title, label }));
}

/** Check that one primary link binds the SkillsProof demo route, title, and supporting label. */
export function hasPrimarySkillsBarLink(source) {
  return extractStartLinkRecords(source).some(
    ({ href, title, label }) => href === "/demos/skillsbar/" && title === "Try SkillsProof" && label === "Explore the interactive demo"
  );
}

function quotedEnd(source, start) {
  for (let index = start + 1; index < source.length; index++) {
    if (source[index] === "\\") index++;
    else if (source[index] === source[start]) return index + 1;
  }
  return source.length;
}

function commentEnd(source, index) {
  if (source.startsWith("//", index)) {
    const end = source.indexOf("\n", index + 2);
    return end < 0 ? source.length : end;
  }
  if (!source.startsWith("/*", index)) return index;
  const end = source.indexOf("*/", index + 2);
  return end < 0 ? source.length : end + 2;
}

/** Replace comments with whitespace while preserving quoted strings and source offsets. */
function stripJavaScriptComments(source) {
  let output = "";
  let index = 0;
  while (index < source.length) {
    const quoted = ["'", '"', "`"].includes(source[index]);
    const end = quoted ? quotedEnd(source, index) : commentEnd(source, index);
    const chunk = source.slice(index, end === index ? index + 1 : end);
    output += quoted || end === index ? chunk : chunk.replace(/[^\n]/g, " ");
    index += chunk.length;
  }
  return output;
}

/** Collect brace-delimited object blocks without treating quoted braces as structure. */
function extractObjectBlocks(source) {
  const blocks = [];
  const starts = [];
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"' || character === "'") index = quotedEnd(source, index) - 1;
    else if (character === "{") starts.push(index);
    else if (character === "}") {
      const start = starts.pop();
      if (start !== undefined) blocks.push(source.slice(start, index + 1));
    }
  }
  return blocks;
}

function readProperty(block, index, properties) {
  const match = block.slice(index - 1).match(/^[\s,{](href|title|label|primary)\s*:\s*/);
  if (!match) return index;
  const key = match[1];
  const start = index + match[0].length - 1;
  if (key === "primary") {
    if (/^true\s*(?=[,}])/.test(block.slice(start))) properties.primary = true;
  } else {
    const value = block.slice(start).match(/^["']([^"']*)["']/)?.[1];
    if (value !== undefined) properties[key] = value;
  }
  return start - 1;
}

/** Read supported literal properties only at the direct object depth and name boundary. */
function parseDirectProperties(block) {
  const properties = {};
  let depth = 0;
  for (let index = 0; index < block.length; index++) {
    const character = block[index];
    if (character === '"' || character === "'") index = quotedEnd(block, index) - 1;
    else if (character === "{") depth++;
    else if (character === "}") depth--;
    else if (depth === 1) index = readProperty(block, index, properties);
  }
  return properties;
}
