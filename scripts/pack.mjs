import { packager } from '@electron/packager';
import { resolve } from 'node:path';

const [dir] = await packager({
  dir: '.', name: 'Loop', platform: 'win32', arch: 'x64', out: 'dist',
  overwrite: true, asar: true, icon: 'src/renderer/tema/marca/loop.ico',
  extraResource: [resolve('build/Selection.exe')],
  // O executável precisa somente do código, do tema preparado e do manifesto.
  prune: false,
  ignore: [/^\/(?!(?:src(?:\/|$)|package\.json$)).+/],
  win32metadata: { ProductName: 'Loop', FileDescription: 'Loop — Lembretes' }
});
console.log(resolve(dir, 'Loop.exe'));
