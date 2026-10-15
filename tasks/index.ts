import { tscli } from '@nerdintheloop/tscli'
import { build } from './build'
import { publish } from './publish'
import { blue, green, Icon, red, yellow } from './shared'
import { cd, log, update } from './utilities'

tscli`
@ tscli-vscode

Main:

  build Builds extension

  publish Publishes extension to the Open VSX Registry or the Visual Studio Marketplace
    --ovsx-token -o string Open VSX Registry access token
    --vsce-token -v string Visual Studio Marketplace access token

Utilities:

  cd Change the current working directory
    . path The absolute or relative directory path

  log Logs a message with a timestamp, icon and/or label
    --error -e Writes to stderr and uses the error icon: ${red(Icon.Error)}
    --info -i Uses the info icon: ${blue(Icon.Info)}
    --label -l string The log label
    --start-timer -t Starts a timer
    --stop-timer -T Stops timer and outputs elapsed time
    --success -s Uses the success icon: ${green(Icon.Success)}
    --wait -w Uses the wait icon: ${yellow(Icon.Wait)}
    ...message string The log message

  update Updates dependencies to their latest versions

`.set({
  functions: { build, cd, log, publish, update },
  runtime: 'bun'
})
