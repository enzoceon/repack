const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const zip = path.join(process.env.LOCALAPPDATA, 'electron', 'Cache', 'electron-v32.3.3-win32-x64.zip');
const dist = path.join(__dirname, 'node_modules', 'electron', 'dist');

if (!fs.existsSync(dist)) {
  fs.mkdirSync(dist, { recursive: true });
}

console.log('Extracting Electron from cache...');
execSync(`powershell -NoProfile -Command "Expand-Archive -LiteralPath '${zip}' -DestinationPath '${dist}' -Force"`, { stdio: 'inherit' });
fs.writeFileSync(path.join(__dirname, 'node_modules', 'electron', 'path.txt'), 'electron.exe');
console.log('Electron successfully installed!');
