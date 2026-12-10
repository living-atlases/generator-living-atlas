// yeoman-generator 10 needs Node.js 22.18 or later (24.11 or later in the 24 line).
// On an older Node its imports fail with an error that says nothing useful
// ("TEXT_ENCODINGS.union is not a function"), so index.js checks this first.

export const LAST_FOR_NODE_20 = '1.9.18';

export function nodeIsSupported(version) {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
  if (major === 22) return minor >= 18;
  if (major === 24) return minor >= 11;
  return major > 24;
}

export function unsupportedNodeMessage(version) {
  return (
    `generator-living-atlas needs Node.js 22.18 or later, and this is Node.js ${version}. ` +
    `Use Node.js 22, or generator-living-atlas ${LAST_FOR_NODE_20}, the last release that runs on Node.js 20.`
  );
}
