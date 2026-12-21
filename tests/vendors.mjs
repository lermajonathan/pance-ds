// No file in the repository names the agent vendors (Jonathan Lerma is the only author).
// The pattern is built from pieces so this file does not trip its own check.
import path from 'node:path'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const root = path.resolve(import.meta.dirname, '..')
const vendors = new RegExp(['cl', 'aude|anthr', 'opic'].join(''), 'i')
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)
const failures = []

for (const file of files) {
  if (vendors.test(file)) failures.push(`${file}: the file name names an agent vendor`)
  const buf = fs.readFileSync(path.join(root, file))
  if (buf.includes(0)) continue // binary
  buf.toString('utf8').split('\n').forEach((line, i) => {
    if (vendors.test(line)) failures.push(`${file}:${i + 1}: names an agent vendor`)
  })
}

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log(`vendors: ${files.length} tracked files, none names an agent vendor`)
