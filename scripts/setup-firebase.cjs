const { existsSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const android = join(root, 'android/app/google-services.json');
const ios = join(
  root,
  'ios',
  require('../app.json').name,
  'GoogleService-Info.plist',
);
const config = join(root, 'notifications.json');

function configure() {
  const flags = { android: existsSync(android), ios: existsSync(ios) };
  if (flags.android) {
    const gradle = readFileSync(join(root, 'android/app/build.gradle'), 'utf8');
    const id = gradle.match(/applicationId\s+["']([^"']+)["']/)?.[1];
    let clients;
    try {
      clients = JSON.parse(readFileSync(android, 'utf8')).client;
    } catch {
      throw new Error('Cannot read android/app/google-services.json as JSON.');
    }
    if (
      !Array.isArray(clients) ||
      !clients.some(client => {
        const name = client?.client_info?.android_client_info?.package_name;
        return name && (!id || name === id);
      })
    ) {
      throw new Error(
        'Use a Firebase Android config matching the app applicationId.',
      );
    }
  }
  if (flags.ios) {
    const plist = readFileSync(ios, 'utf8');
    if (
      !plist.includes('<key>GOOGLE_APP_ID</key>') ||
      !plist.includes('<key>BUNDLE_ID</key>')
    ) {
      throw new Error(
        'Use the original Firebase GoogleService-Info.plist in the iOS app folder.',
      );
    }
  }
  writeFileSync(config, JSON.stringify(flags, null, 2) + '\n');
  console.log(
    'Firebase messaging enabled for',
    Object.keys(flags)
      .filter(key => flags[key])
      .join(', ') || 'neither platform',
  );
  if (flags.ios)
    console.log(
      'Check Xcode target membership and push capabilities, then run pod install.',
    );
  console.log(
    'See WORKFLOWS.md for native rebuild steps. Local notifications remain available.',
  );
}

try {
  configure();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
