import { nodeIsSupported, unsupportedNodeMessage } from '../generators/app/node-version.js';

describe('the Node.js version the generator runs on', () => {
  it('takes what yeoman-generator 10 takes', () => {
    for (const v of ['22.18.0', '22.22.3', 'v22.23.4', '24.11.0', '24.22.2', '25.0.0', '26.1.0']) {
      expect(nodeIsSupported(v)).toBe(true);
    }
  });

  it('refuses the versions its imports fail on', () => {
    for (const v of ['18.19.1', '20.19.2', 'v20.19.2', '22.17.9', '23.11.0', '24.10.0']) {
      expect(nodeIsSupported(v)).toBe(false);
    }
  });

  it('says which Node.js it found and which release still runs on Node.js 20', () => {
    const message = unsupportedNodeMessage('20.19.2');
    expect(message).toContain('Node.js 20.19.2');
    expect(message).toContain('1.9.18');
  });
});
