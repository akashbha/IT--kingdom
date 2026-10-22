import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const carouselDir = path.resolve(__dirname, '../public/assets/carousel');

async function convertJpgToWebp() {
  const files = fs.readdirSync(carouselDir).filter(f => f.endsWith('.jpg'));
  console.log(`Converting ${files.length} images to WebP...`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (const file of files) {
    const inputPath = path.join(carouselDir, file);
    const outputPath = path.join(carouselDir, file.replace(/\.jpg$/, '.webp'));
    const imgBuffer = fs.readFileSync(inputPath);
    const base64 = `data:image/jpeg;base64,${imgBuffer.toString('base64')}`;

    const webpBase64 = await page.evaluate(async (dataUrl) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/webp', 0.82));
        };
        img.src = dataUrl;
      });
    }, base64);

    const webpData = Buffer.from(webpBase64.replace(/^data:image\/webp;base64,/, ''), 'base64');
    fs.writeFileSync(outputPath, webpData);
    const originalKb = (imgBuffer.length / 1024).toFixed(1);
    const webpKb = (webpData.length / 1024).toFixed(1);
    const savings = (((imgBuffer.length - webpData.length) / imgBuffer.length) * 100).toFixed(1);
    console.log(`  ✓ ${file}: ${originalKb} KB -> ${webpKb} KB (${savings}% smaller)`);
  }

  await browser.close();
  console.log('✅ WebP generation complete.');
}

convertJpgToWebp().catch(console.error);
