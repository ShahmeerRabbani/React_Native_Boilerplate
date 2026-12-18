const { execFileSync } = require('node:child_process');
const {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} = require('node:fs');
const { tmpdir } = require('node:os');
const { basename, dirname, join, resolve } = require('node:path');

const root = resolve(__dirname, '..');
const {
  placeholderName,
  titlePlaceholder,
} = require('../packaging/template.config');
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this command with npm run template:pack.');

execFileSync(
  process.execPath,
  [join(__dirname, 'security-scan.cjs'), '--source-only'],
  { stdio: 'inherit' },
);

const staging = mkdtempSync(join(tmpdir(), 'rn-template-'));
const template = join(staging, 'template');
const output = join(root, 'dist');
const generatedDirectories = new Set([
  'build',
  'coverage',
  'DerivedData',
  'dist',
  'node_modules',
  'Pods',
]);
const files = [
  'README.md',
  'LICENSE',
  'AGENTS.md',
  'MEMORY.md',
  'DECISIONS.md',
  'WORKFLOWS.md',
  '__tests__',
  'src',
  'public',
  'scripts/security-scan.cjs',
  'scripts/setup-firebase.cjs',
  'index.js',
  'notifications.json',
  'firebase.json',
  'react-native.config.js',
  'app.json',
  'babel.config.js',
  'metro.config.js',
  'jest.config.js',
  'jest.setup.js',
  'tsconfig.json',
  '.bundle/config',
  '.eslintrc.js',
  '.prettierrc.js',
  '.watchmanconfig',
  'Gemfile',
  'android/app/src',
  'android/app/build.gradle',
  'android/app/proguard-rules.pro',
  'android/build.gradle',
  'android/gradle.properties',
  'android/settings.gradle',
  'android/gradle/wrapper',
  'android/gradlew',
  'android/gradlew.bat',
  'ios/.xcode.env',
  'ios/Podfile',
  'ios/NativeTemplate',
  'ios/NativeTemplate.xcodeproj/project.pbxproj',
  'ios/NativeTemplate.xcodeproj/xcshareddata/xcschemes/NativeTemplate.xcscheme',
];

try {
  mkdirSync(template);
  for (const file of files) {
    const source = join(root, file);
    const target = join(template, file);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, {
      recursive: true,
      filter(path) {
        const stat = lstatSync(path);
        const name = basename(path);
        if (['GoogleService-Info.plist', 'google-services.json'].includes(name))
          return false;
        if (stat.isSymbolicLink()) {
          throw new Error(`Unexpected link in ${file}`);
        }
        if (stat.isDirectory() && generatedDirectories.has(name)) return false;
        return path === source || !name.startsWith('.') || name === '.gitkeep';
      },
    });
  }
  cpSync(join(root, '.gitignore'), join(template, '_gitignore'));
  for (const skill of ['ponytail', 'rtk']) {
    const target = join(template, '.agents', 'skills', skill);
    mkdirSync(target, { recursive: true });
    cpSync(join(root, 'skills', skill, 'SKILL.md'), join(target, 'SKILL.md'));
  }
  for (const name of ['package.json', 'template.config.js']) {
    cpSync(join(root, 'packaging', name), join(staging, name));
  }
  for (const name of ['README.md', 'LICENSE']) {
    cpSync(join(root, name), join(staging, name));
  }

  // Generated apps always start without project-specific push configuration.
  writeFileSync(
    join(template, 'notifications.json'),
    JSON.stringify({ android: false, ios: false }, null, 2) + '\n',
  );
  const app = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  delete app.scripts['template:pack'];
  delete app.scripts.web;
  writeFileSync(
    join(template, 'package.json'),
    `${JSON.stringify(app, null, 2)}\n`,
  );

  const appConfigPath = join(template, 'app.json');
  const appConfig = JSON.parse(readFileSync(appConfigPath, 'utf8'));
  appConfig.displayName = titlePlaceholder;
  writeFileSync(appConfigPath, `${JSON.stringify(appConfig, null, 2)}\n`);
  for (const file of [
    'android/app/src/main/res/values/strings.xml',
    `ios/${placeholderName}/Info.plist`,
  ]) {
    const path = join(template, file);
    const contents = readFileSync(path, 'utf8');
    writeFileSync(
      path,
      contents.replace(`>${app.name}<`, `>${titlePlaceholder}<`),
    );
  }

  // npm strips package-lock.json from tarballs. A shrinkwrap carries the same pinned tree.
  cpSync(
    join(root, 'package-lock.json'),
    join(template, 'npm-shrinkwrap.json'),
  );

  mkdirSync(output, { recursive: true });
  const packed = JSON.parse(
    execFileSync(
      process.execPath,
      [
        npm,
        'pack',
        '--ignore-scripts',
        '--json',
        '--cache',
        join(staging, '.npm-cache'),
        '--pack-destination',
        output,
        staging,
      ],
      { encoding: 'utf8' },
    ),
  );
  console.log(`Built ${join(output, packed[0].filename)}`);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
