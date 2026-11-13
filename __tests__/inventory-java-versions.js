import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Which JDK a VM service runs under is decided here, as a per-service ternary over
// `<svc>_version`, and nowhere else: `use_openjdk*` goes straight into the inventory
// and ala-install installs and selects the JDK from it. The thresholds themselves are
// maintained in the toolkit backend's assets/dependencies.yaml (`<svc>: {'>= X': [{java:
// 'N'}]}`), which is also what the toolkit lints a project against -- so a service can
// be flagged as "needs java 17" in the toolkit while the inventory this generator
// writes still installs 11. That is not a cosmetic mismatch: the container or the war
// is compiled for the newer bytecode and the service dies at startup with
// UnsupportedClassVersionError.
//
// It happened with alerts. [alerts-service:vars] carried a hardcoded
//
//   use_openjdk11 = "{{ alerts_version is version('2.0.0', '>=') }}"
//   use_openjdk17 = false
//
// while dependencies.yaml had said `alerts >= 5.2.5 -> java 17` since 2026-11-06, so
// any portal moving to alerts 5.2.5+ on a VM would have come up on java 11. alerts was
// the only service of the eighteen with a java 17 rule whose block ignored it.
//
// There is no automatic cross-check against dependencies.yaml here: it lives in another
// repository that CI does not check out, and this repo has no YAML parser among its
// dependencies. So the thresholds are pinned by hand below. When dependencies.yaml
// changes, this test is the second place to edit.
const TEMPLATE = fs.readFileSync(
  path.join(__dirname, '../generators/app/templates/quick-start-inventory.ini'),
  'utf8'
);

// The use_openjdk* lines that follow a section header, up to the next one. EJS
// conditionals in between are irrelevant: the flags are plain lines either way.
function javaFlags(section) {
  const start = TEMPLATE.indexOf(`[${section}:vars]`);
  expect(start).toBeGreaterThan(-1);
  const rest = TEMPLATE.slice(start + 1);
  const next = rest.search(/^\[[^\]]+:vars\]/m);
  const block = next === -1 ? rest : rest.slice(0, next);
  const flags = {};
  for (const line of block.split('\n')) {
    const m = line.match(/^\s*(use_openjdk\d+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in flags)) flags[m[1]] = m[2];
  }
  return flags;
}

describe('alerts picks its JDK by version', () => {
  const flags = javaFlags('alerts-service');

  it('runs 5.2.5 and later on java 17', () => {
    expect(flags.use_openjdk17).toBe(
      `"{{ alerts_version is version('5.2.5', '>=') }}"`
    );
  });

  it('stops using java 11 at that same version', () => {
    expect(flags.use_openjdk11).toBe(
      `"{{ alerts_version is version('2.0.0', '>=') and alerts_version is version('5.2.5', '<') }}"`
    );
  });

  it('keeps java 8 for the releases before 2.0.0', () => {
    expect(flags.use_openjdk8).toBe(
      `"{{ alerts_version is version('2.0.0', '<') }}"`
    );
  });
});

// Independent of any single service: a version-gated flag opens at some version, and
// the flag it takes over from has to close at exactly that version. Otherwise two JDKs
// claim the same release (ala-install installs both and the selected one is a toss-up)
// or none does. This does not know which services need java 17 -- that is the block
// above -- but it does catch the half-applied edit that adds a branch and forgets to
// bound the one below it.
describe('the JDK branches of a service do not overlap', () => {
  it('closes every branch where the next one opens', () => {
    const offenders = [];
    const sections = [...TEMPLATE.matchAll(/^\[([^\]]+):vars\]/gm)].map((m) => m[1]);

    for (const section of new Set(sections)) {
      const flags = javaFlags(section);
      const lines = Object.values(flags).join('\n');
      for (const [flag, value] of Object.entries(flags)) {
        // `>= X` is taken over from a `< X`; `> X` from a `<= X`.
        for (const [, version, op] of value.matchAll(
          /is version\('([^']+)',\s*'(>=?)'\)/g
        )) {
          const closing = op === '>=' ? '<' : '<=';
          const expected = `is version('${version}', '${closing}')`;
          if (!lines.includes(expected)) {
            offenders.push(`[${section}:vars] ${flag} opens at ${version}, nothing closes at it`);
          }
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
