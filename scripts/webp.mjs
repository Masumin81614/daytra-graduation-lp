// =========================================
// 画像をまとめて webp に変える道具（npm run webp）
//
// src/img/ に入れた画像を、public/img/ に入れ直す
//   - png・jpg・jpeg … webp に変えて入れる（品質 80）
//   - svg・gif・ico・webp … そのままコピーする
//   - ogp・favicon・apple-touch-icon … SNSやブラウザが webp を読めないことがあるので、そのままコピーする
// フォルダの形（src/img/top/fv.png → public/img/top/fv.webp）はそのまま
// すでに新しい webp があるときは、作り直さない（時間の節約）
// =========================================

import { readdir, mkdir, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC_DIR = 'src/img';
const OUT_DIR = 'public/img';
const QUALITY = 80;

// webp に変える画像
const CONVERT_EXT = ['.png', '.jpg', '.jpeg'];
// 名前がこれで始まる画像は、変えずにそのままコピーする
const KEEP_AS_IS = ['ogp', 'favicon', 'apple-touch-icon'];

// フォルダの中のファイルを、下の階層まで全部集める
async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue; // .DS_Store などは飛ばす
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(fullPath)));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

// out のほうが新しければ true（作り直しを省く）
async function isUpToDate(src, out) {
  try {
    const [srcStat, outStat] = await Promise.all([stat(src), stat(out)]);
    return outStat.mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false; // out がまだない
  }
}

async function main() {
  let files;
  try {
    files = await listFiles(SRC_DIR);
  } catch {
    console.log(`「${SRC_DIR}」フォルダがありません。書き出した画像をここに入れてから、もう一度実行してください。`);
    return;
  }

  let converted = 0;
  let copied = 0;
  let skipped = 0;

  for (const src of files) {
    const relative = path.relative(SRC_DIR, src);
    const ext = path.extname(src).toLowerCase();
    const baseName = path.basename(src, ext).toLowerCase();
    const keepAsIs = KEEP_AS_IS.some((name) => baseName.startsWith(name));

    const shouldConvert = CONVERT_EXT.includes(ext) && !keepAsIs;
    const out = shouldConvert
      ? path.join(OUT_DIR, relative.slice(0, -ext.length) + '.webp')
      : path.join(OUT_DIR, relative);

    if (await isUpToDate(src, out)) {
      skipped++;
      continue;
    }

    await mkdir(path.dirname(out), { recursive: true });

    if (shouldConvert) {
      await sharp(src).webp({ quality: QUALITY }).toFile(out);
      converted++;
      console.log(`webpに変換：${relative} → ${path.relative(OUT_DIR, out)}`);
    } else {
      await copyFile(src, out);
      copied++;
      console.log(`そのままコピー：${relative}`);
    }
  }

  console.log(`\n完了：webpに変換 ${converted}枚／そのままコピー ${copied}枚／変更なし ${skipped}枚`);
}

main().catch((error) => {
  console.error('変換の途中でエラーが出ました：', error.message);
  process.exit(1);
});
