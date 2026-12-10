import { nodeIsSupported, unsupportedNodeMessage } from './node-version.js';

// Checked before the generator and its dependencies are imported: see node-version.js.
if (!nodeIsSupported(process.versions.node)) {
  throw new Error(unsupportedNodeMessage(process.versions.node));
}

const { default: LivingAtlasGenerator } = await import('./generator.js');

export default LivingAtlasGenerator;
