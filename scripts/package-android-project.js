import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const rootDir = path.resolve('.');
const outputZipPath = path.resolve('public/yam-scripts-android-project.zip');

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  '.gradle',
  'build',
  '.idea',
  '.aistudio'
]);

const EXCLUDED_FILES = new Set([
  'yam-scripts-app.zip',
  'yam-scripts-app.tar.gz',
  'yam-scripts-android-project.zip',
  'local.properties'
]);

function addFolderToZip(dirPath, zipFolder) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (
      EXCLUDED_DIRS.has(entry.name) ||
      EXCLUDED_FILES.has(entry.name) ||
      entry.name.endsWith('.apk') ||
      entry.name.endsWith('.aab')
    ) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const sub = zipFolder.folder(entry.name);
      addFolderToZip(fullPath, sub);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(fullPath);
      const options = entry.name === 'gradlew' ? { unixPermissions: '755' } : undefined;
      zipFolder.file(entry.name, content, options);
    }
  }
}

async function run() {
  console.log('Packaging complete Android Studio + Capacitor project...');
  const zip = new JSZip();
  addFolderToZip(rootDir, zip);

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  fs.writeFileSync(outputZipPath, buffer);
  console.log(
    `Created public/yam-scripts-android-project.zip (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`
  );
}

run().catch((err) => {
  console.error('Failed to package Android project:', err);
  process.exit(1);
});
