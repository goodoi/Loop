const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

if (process.platform !== 'win32') throw new Error('Execute a preparação no Windows.');
process.chdir(path.join(__dirname, '..'));
// Só os recursos da ilha. O cenário de demonstração e os dados fictícios ficam no Design.
const source = path.resolve('Design/tema');
for (const file of ['icones.js', 'ilha.css', 'ilha.js', 'tokens.css', 'MIT-Phosphor.txt',
  'fontes', 'marca', 'arte/mare.svg', 'arte/mare-fundo.svg']) {
  fs.cpSync(path.join(source, file), path.join('src/renderer/tema', file), { recursive: true });
}
fs.mkdirSync('build', { recursive: true });
const framework = path.join(process.env.SystemRoot, 'Microsoft.NET/Framework64/v4.0.30319');
const refs = ['UIAutomationClient', 'UIAutomationTypes', 'WindowsBase']
  .map(name => '/reference:' + path.join(framework, 'WPF', name + '.dll'));
execFileSync(path.join(framework, 'csc.exe'), [
  '/nologo', '/optimize+', '/target:exe', '/out:' + path.resolve('build/Selection.exe'),
  ...refs, path.resolve('native/Selection.cs')
], { stdio: 'inherit', windowsHide: true });
