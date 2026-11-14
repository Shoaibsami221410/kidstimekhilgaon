import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const standaloneDir = path.join(rootDir, '.next', 'standalone');
const staticDir = path.join(rootDir, '.next', 'static');
const publicDir = path.join(rootDir, 'public');
const targetStaticDir = path.join(standaloneDir, '.next', 'static');
const targetPublicDir = path.join(standaloneDir, 'public');
const zipFile = path.join(rootDir, 'deploy.zip');

console.log('====================================================');
console.log('   KIDSTIME KHILGAON - CPANEL DEPLOYMENT PACKAGER');
console.log('====================================================');

if (!fs.existsSync(standaloneDir)) {
  console.log('[*] Standalone build not found. Running "npm run build"...');
  execSync('npm run build', { stdio: 'inherit' });
}

console.log('[1/3] Copying static assets to standalone directory...');
if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, targetStaticDir, { recursive: true, force: true });
  console.log('  -> Copied .next/static successfully.');
}

console.log('[2/3] Copying public directory to standalone directory...');
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, targetPublicDir, { recursive: true, force: true });
  console.log('  -> Copied public/ assets successfully.');
}

console.log('[3/3] Creating deploy.zip...');
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

// Compress using PowerShell Compress-Archive on Windows
try {
  execSync(`powershell -Command "Compress-Archive -Path '${standaloneDir}\\*' -DestinationPath '${zipFile}' -Force"`, {
    stdio: 'inherit',
  });
  const stats = fs.statSync(zipFile);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log('====================================================');
  console.log(`[SUCCESS] deploy.zip created successfully (${sizeMB} MB)!`);
  console.log('Upload this single "deploy.zip" file to your cPanel.');
  console.log('====================================================');
} catch (err) {
  console.error('Error creating zip archive:', err);
  process.exit(1);
}
