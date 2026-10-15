import { CommandFunctionContext, tscli } from '@nerdintheloop/tscli'
import { file, write } from 'bun'
import { readdir } from 'node:fs/promises'
import { EOL } from 'node:os'
import { resolve } from 'node:path'
import { chdir, cwd } from 'node:process'
import { format } from 'node:util'
import { blue, green, Icon, red, yellow } from './shared'

type CDCommandArguments = {
  path?: string
}

export type LogTaskFunctionArguments = {
  error?: boolean
  label: string
  message: string
  startTimer?: boolean
  stopTimer?: boolean
  success?: boolean
  wait?: boolean
}

const LOG_LABEL = 'tscli-vscode'

export const cd = async ({ path }: CDCommandArguments, context: CommandFunctionContext) => {
  if (!path) {
    context.printHelp()
    return 1
  }

  // TODO: Project restriction and error handling
  chdir(resolve(cwd(), path))
}

export const log = ({ error, message, success, wait }: LogTaskFunctionArguments) => {
  const icon = error ? Icon.Error : success ? Icon.Success : wait ? Icon.Wait : Icon.Info
  let prefix = (error ? red : success ? green : wait ? yellow : blue)(`${icon} ${LOG_LABEL} `)

  message ||= ''

  if (typeof message !== 'string') message = format(message)

  const output = `${
    prefix
      ? (message as string)
          .split(EOL)
          .map((line) => `${prefix}${line}`)
          .join(EOL)
      : message
  }${EOL}`

  process[error ? 'stderr' : 'stdout'].write(output)
}

export const update = async () => {
  await tscli.$`
    log -tWyl update Updating npm modules to their latest versions...
    cd ${new URL('..', import.meta.url).pathname}
    bun update --latest
    log -Wyl update Auditing/fixing npm modules...
    bun audit fix --latest
    log -Wyl update Modifying executable shebangs...
  `.capture({ errors: true, output: false })

  await Promise.all(((await readdir('node_modules/.bin')).map(async (name: string) => {
    const path = `node_modules/.bin/${name}`

    await write(path, (await file(path).text()).replace('#!/usr/bin/env node', '#!/usr/bin/env bun'))
  })))

  await tscli.$`log -CgTl update Update completed`
}
