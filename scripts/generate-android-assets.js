import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const resDir = path.resolve('android/app/src/main/res');
const logoPath = path.resolve('public/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png');
const logoBufferInput = fs.readFileSync(logoPath);

const mipmaps = [
  { folder: 'mipmap-mdpi', size: 48, fgSize: 108 },
  { folder: 'mipmap-hdpi', size: 72, fgSize: 162 },
  { folder: 'mipmap-xhdpi', size: 96, fgSize: 216 },
  { folder: 'mipmap-xxhdpi', size: 144, fgSize: 324 },
  { folder: 'mipmap-xxxhdpi', size: 192, fgSize: 432 },
];

const splashFolders = [
  { folder: 'drawable', width: 480, height: 800 },
  { folder: 'drawable-port-mdpi', width: 320, height: 480 },
  { folder: 'drawable-port-hdpi', width: 480, height: 800 },
  { folder: 'drawable-port-xhdpi', width: 720, height: 1280 },
  { folder: 'drawable-port-xxhdpi', width: 960, height: 1600 },
  { folder: 'drawable-port-xxxhdpi', width: 1280, height: 1920 },
  { folder: 'drawable-land-mdpi', width: 480, height: 320 },
  { folder: 'drawable-land-hdpi', width: 800, height: 480 },
  { folder: 'drawable-land-xhdpi', width: 1280, height: 720 },
  { folder: 'drawable-land-xxhdpi', width: 1600, height: 960 },
  { folder: 'drawable-land-xxxhdpi', width: 1920, height: 1280 },
];

async function generate() {
  console.log('Generating Android mipmap launcher icons from custom logo...');
  for (const m of mipmaps) {
    const dir = path.join(resDir, m.folder);
    fs.mkdirSync(dir, { recursive: true });

    await sharp(logoBufferInput)
      .resize(m.size, m.size, { fit: 'cover' })
      .png()
      .toFile(path.join(dir, 'ic_launcher.png'));

    const roundCircleMask = Buffer.from(
      `<svg width="${m.size}" height="${m.size}"><circle cx="${m.size / 2}" cy="${m.size / 2}" r="${m.size / 2}" fill="#fff"/></svg>`
    );
    await sharp(logoBufferInput)
      .resize(m.size, m.size, { fit: 'cover' })
      .composite([{ input: roundCircleMask, blend: 'dest-in' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_round.png'));

    const safeLogoSize = Math.round(m.fgSize * 0.72);
    const fgLogo = await sharp(logoBufferInput)
      .resize(safeLogoSize, safeLogoSize, { fit: 'contain' })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: m.fgSize,
        height: m.fgSize,
        channels: 4,
        background: { r: 10, g: 10, b: 12, alpha: 0 }
      }
    })
      .composite([{ input: fgLogo, gravity: 'center' }])
      .png()
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  console.log('Generating Android dark splash screens from custom logo...');
  for (const s of splashFolders) {
    const dir = path.join(resDir, s.folder);
    if (!fs.existsSync(dir)) continue;

    const logoSize = Math.round(Math.min(s.width, s.height) * 0.36);
    const logoBuffer = await sharp(logoBufferInput)
      .resize(logoSize, logoSize, { fit: 'contain' })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: s.width,
        height: s.height,
        channels: 4,
        background: { r: 8, g: 13, b: 26, alpha: 1 }
      }
    })
      .composite([{ input: logoBuffer, gravity: 'center' }])
      .png()
      .toFile(path.join(dir, 'splash.png'));
  }

  console.log('Android native icons and splash screens generated successfully!');
}

generate().catch((err) => {
  console.error('Failed to generate Android assets:', err);
  process.exit(1);
});
