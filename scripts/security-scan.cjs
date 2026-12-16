const { execFileSync } = require('node:child_process');
const { readFileSync, readdirSync } = require('node:fs');
const { join, relative, resolve, sep } = require('node:path');

const root = resolve(__dirname, '..');
const findings = [];
const skippedDirectories = new Set([
  '.git',
  '.gradle',
  '.cxx',
  '.kotlin',
  '.ruby-lsp',
  'node_modules',
  'Pods',
  'build',
  'DerivedData',
  'coverage',
  'dist',
]);
const sensitiveFile =
  /^(?:\.env(?:\..+)?|\.npmrc|\.netrc|id_(?:rsa|ed25519)|.+\.(?:p12|pfx|jks|keystore|mobileprovision))$/i;
const publicFile =
  /^(?:\.env\.(?:example|sample|template)|android\/app\/debug\.keystore)$/;
const fileRules = [
  [
    'download piped into a shell',
    /\b(?:curl|wget)\b[^\r\n|]{0,240}\|\s*(?:[\w/.-]+\/)?(?:ba|z|da)?sh\b/i,
  ],
  [
    'encoded shell or PowerShell command',
    /(?:\bbase64\b[^\r\n|]{0,100}\|\s*(?:ba|z)?sh\b|\bpowershell(?:\.exe)?\b[^\r\n]{0,100}\s-(?:enc|encodedcommand)\s)/i,
  ],
  ['private key material', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  [
    'token-like credential',
    /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,}|npm_[A-Za-z0-9]{36,}|AKIA[A-Z0-9]{16})\b/,
  ],
];
let filesRead = 0;
let binaryFiles = 0;

function scanDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const name = relative(root, path).split(sep).join('/');
    if (skippedDirectories.has(entry.name) || name === 'vendor/bundle') {
      continue;
    }
    if (sensitiveFile.test(entry.name) && !publicFile.test(name)) {
      findings.push(
        `${name}: review potential credentials or registry configuration`,
      );
    }
    if (entry.isSymbolicLink()) {
      findings.push(`${name}: review symbolic link before running the project`);
    } else if (entry.isDirectory()) {
      scanDirectory(path);
    } else if (entry.isFile()) {
      const contents = readFileSync(path);
      if (contents.includes(0)) {
        binaryFiles += 1;
        continue;
      }
      filesRead += 1;
      const source = contents.toString('utf8');
      for (const [label, rule] of fileRules) {
        const match = rule.exec(source);
        if (match) {
          const line = source.slice(0, match.index).split('\n').length;
          findings.push(`${name}:${line}: ${label}`);
        }
      }
    }
  }
}

function reviewManifest() {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  for (const script of Object.keys(manifest.scripts ?? {})) {
    if (
      /^(?:pre|post)?(?:install|prepare|publish|pack)$|^(?:pre|post)(?:start|android|ios)$/.test(
        script,
      )
    ) {
      findings.push(
        `package.json: review automatic lifecycle script ${script}`,
      );
    }
  }
  let lock;
  for (const name of ['npm-shrinkwrap.json', 'package-lock.json']) {
    try {
      lock = JSON.parse(readFileSync(join(root, name), 'utf8'));
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (!lock?.packages) {
    findings.push(
      'npm lockfile with a packages index required for dependency review',
    );
    return;
  }
  let installHooks = 0;
  for (const [name, pkg] of Object.entries(lock.packages)) {
    if (!name) continue;
    if (pkg.hasInstallScript) installHooks += 1;
    if (
      !pkg.resolved?.startsWith('https://registry.npmjs.org/') ||
      !pkg.integrity
    ) {
      findings.push(
        `npm lockfile: review source or missing integrity for ${name}`,
      );
    }
  }
  console.log(
    `Lockfile reviewed. ${installHooks} dependencies declare install hooks.`,
  );
}

function scanProcesses() {
  const options = {
    encoding: 'utf8',
    timeout: 10000,
    maxBuffer: 8 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  };
  const command = process.platform === 'win32' ? 'powershell.exe' : '/bin/ps';
  const args =
    process.platform === 'win32'
      ? [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          'Get-CimInstance Win32_Process | ForEach-Object { "{0} {1}" -f $_.ProcessId, $_.CommandLine }',
        ]
      : ['-axww', '-o', 'pid=', '-o', 'args='];
  let rows;
  try {
    rows = execFileSync(command, args, options).trim().split(/\r?\n/);
  } catch {
    findings.push(
      'Process inventory unavailable. Re-run in a terminal with process visibility.',
    );
    return;
  }
  const processes = rows
    .map(row => /^\s*(\d+)\s+(.+)$/.exec(row))
    .filter(Boolean);
  if (!processes.some(([, pid]) => Number(pid) === process.pid)) {
    findings.push(
      'Process inventory incomplete. The scanner could not see its own PID.',
    );
  }
  const suspiciousExecutable =
    /^(?:"[^"\r\n]*[/\\]|"?|\S+[/\\])(?:xmrig(?:-proxy)?|kinsing|kdevtmpfsi)(?:\.exe)?(?:["\s]|$)/i;
  const shellExecutable =
    /^(?:"[^"\r\n]*[/\\]|"?|\S+[/\\])(?:bash|zsh|sh|powershell|pwsh)(?:\.exe)?(?:["\s]|$)/i;
  for (const [, pid, argsLine] of processes) {
    if (suspiciousExecutable.test(argsLine)) {
      findings.push(
        `PID ${pid}: executable name matches a known unwanted process indicator`,
      );
    }
    if (argsLine.includes(root) && shellExecutable.test(argsLine)) {
      for (const [label, rule] of fileRules.slice(0, 2)) {
        if (rule.test(argsLine))
          findings.push(`PID ${pid}: project-linked shell matches ${label}`);
      }
    }
  }
  console.log(
    `Reviewed ${processes.length} visible process command lines. Arguments are omitted from the report.`,
  );
}

try {
  scanDirectory(root);
  reviewManifest();
  if (!process.argv.includes('--source-only')) scanProcesses();
  else console.log('Process scan skipped in source-only mode.');
  console.log(
    `Reviewed ${filesRead} project text files and inventoried ${binaryFiles} binary files.`,
  );
  if (findings.length) {
    for (const finding of findings) console.error(finding);
    process.exitCode = 1;
  } else {
    console.log('No configured indicators matched.');
  }
} catch (error) {
  console.error(`Security scan incomplete (${error.code ?? error.name}).`);
  process.exitCode = 1;
}
