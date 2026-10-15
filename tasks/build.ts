import { tscli } from '@nerdintheloop/tscli'
import { file, write } from 'bun'
import { resolve } from 'node:path'
import tscliJSON from '../source/tscli.yaml'

export const build = async () => {
  const projectDirectoryPath = new URL('..', import.meta.url).pathname
  const packageJSON = Object.assign(await file(resolve(projectDirectoryPath, './package.json')).json())
  const { version } = packageJSON

  await tscli.$`
    log -wtl build Building tscli-vscode version ${version}...
    cd ${projectDirectoryPath}
    rm -rf build dist
    mkdir build
    cp CHANGELOG.md LICENSE.txt README.md source/icon.png build
  `

  delete packageJSON.devDependencies

  await Promise.all([
    write('build/.vscodeignore', ''),
    write('build/package.json', JSON.stringify(packageJSON, null, '  ')),
    write('build/tscli.json', JSON.stringify(tscliJSON, null, '  ')),
  ])

  await tscli.$`
    log -wl build Packaging extension...
    cd build
  `

  const { exitCode } = await tscli.$`vsce package --no-dependencies`.capture({ errors: false })

  if (exitCode) return exitCode

  await tscli.$`
    log -wl build Cleaning up...
    cd ..
    mkdir dist
    cp build/tscli-vscode-${version}.vsix dist
    rm -rf build
    log -sTl build Build completed
  `
}
