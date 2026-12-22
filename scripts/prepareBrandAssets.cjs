const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const sharp = require('sharp');

const projectRoot = path.resolve(__dirname, '..');
const themeModule = { exports: {} };
const themeSource = fs.readFileSync(path.join(projectRoot, 'src/theme/colors.ts'), 'utf8');
new Function('exports', ts.transpileModule(themeSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(themeModule.exports);
const { colors } = themeModule.exports;

// HomeEasy mark: matte house with the check cut out of it. All exports share this geometry.
const brand = { tileTop: '#0B7282', tileBase: '#086373', houseTop: '#A9D0D3', houseBase: '#8FC0C5', edge: '#E4F5F5', shadow: '#02313B' };
const housePath = 'M233 111Q256 92 279 111L419 226A25 25 0 0 1 403 270H388V364Q388 408 344 408H168Q124 408 124 364V270H109A25 25 0 0 1 93 226Z';
const checkPath = 'M194 292L238 336L326 240';
const cutout = `<mask id="cutout" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><path d="${housePath}" fill="#fff"/><path d="${checkPath}" fill="none" stroke="#000" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/></mask>`;
// Flat mark for the symbol file, Android monochrome and notification.
function symbolMarkup(paint) {
  return `<defs>${cutout}</defs><rect width="512" height="512" fill="${paint}" mask="url(#cutout)"/>`;
}
// Matte mark: petrol tint, soft shadow and a light edge.
function matteMark() {
  return `<defs>${cutout}
  <linearGradient id="house" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${brand.houseTop}"/><stop offset="1" stop-color="${brand.houseBase}"/></linearGradient>
  <linearGradient id="roofLight" x1="93" x2="419" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".3" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
  <clipPath id="houseClip"><path d="${housePath}"/></clipPath>
  <filter id="matte" filterUnits="userSpaceOnUse" x="0" y="0" width="512" height="560" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="16" result="farBlur"/><feOffset in="farBlur" dy="16" result="farOffset"/><feFlood flood-color="${brand.shadow}" flood-opacity=".42" result="farColor"/><feComposite in="farColor" in2="farOffset" operator="in" result="farShadow"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="nearBlur"/><feOffset in="nearBlur" dy="4" result="nearOffset"/><feFlood flood-color="${brand.shadow}" flood-opacity=".22" result="nearColor"/><feComposite in="nearColor" in2="nearOffset" operator="in" result="nearShadow"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="edgeBlur"/><feFlood flood-color="${brand.edge}" flood-opacity=".85" result="edgeColor"/><feComposite in="edgeColor" in2="edgeBlur" operator="out" result="edgeOut"/><feComposite in="edgeOut" in2="SourceAlpha" operator="in" result="edgeLight"/>
    <feMerge><feMergeNode in="farShadow"/><feMergeNode in="nearShadow"/><feMergeNode in="SourceGraphic"/><feMergeNode in="edgeLight"/></feMerge>
  </filter></defs>
  <g filter="url(#matte)"><rect width="512" height="512" fill="url(#house)" mask="url(#cutout)"/></g>
  <path d="M93 226L233 111Q256 92 279 111L419 226" fill="none" stroke="url(#roofLight)" stroke-width="9" stroke-linecap="round" clip-path="url(#houseClip)"/>`;
}
// Petrol tile, full bleed: the system crops the corners, so there is never a white canvas around it.
function tileMarkup() {
  return `<defs><linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${brand.tileTop}"/><stop offset="1" stop-color="${brand.tileBase}"/></linearGradient></defs><rect width="512" height="512" fill="url(#tile)"/>`;
}
// Drawn wordmark: single-stroke letters with a small house inside the "o".
function wordmarkMarkup(letters, house) {
  return `<g fill="none" stroke="${letters}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 0)"><path d="M40 62V260M40 190A49 49 0 0 1 138 190V260"/></g><g transform="translate(12 0)"><circle cx="244" cy="200" r="60"/></g><g transform="translate(24 0)"><path d="M350 260V186L400 142L450 186V260M450 186L500 142L550 186V260"/></g><g transform="translate(36 0)"><path d="M596 200H716A60 60 0 1 0 698 243"/></g><g transform="translate(48 0)"><path d="M764 200H884A60 60 0 1 0 866 243"/></g><g transform="translate(60 0)"><circle cx="988" cy="200" r="60"/></g><g transform="translate(60 0)"><path d="M1048 142V260"/></g><g transform="translate(72 0)"><path d="M1180 166C1170 147 1152 141 1134 141C1108 141 1093 154 1093 171C1093 214 1185 187 1185 230C1185 248 1166 259 1138 259C1116 259 1099 252 1089 235"/></g><g transform="translate(84 0)"><path d="M1226 142V204A32 32 0 0 0 1290 204M1290 142V262C1290 322 1240 330 1222 306"/></g></g><path transform="translate(12 0)" d="M244 176L265 195V221H223V195Z" fill="${house}" stroke="${house}" stroke-width="8" stroke-linejoin="round"/>`;
}
const wordmarkBox = '19 41 1376 303';
function svgDocument(content, viewBox = '0 0 512 512') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>`;
}
// Rasterized at the final size, so the soft edges are never upscaled.
function sized(markup, width, height = width) {
  return Buffer.from(markup.replace('<svg ', `<svg width="${width}" height="${height}" `));
}
async function exportPng(filename, markup, size, opaque = false) {
  let image = sharp(sized(markup, size));
  if (opaque) image = image.flatten({ background: brand.tileBase }).removeAlpha();
  await image.png().toFile(path.join(projectRoot, 'assets', filename));
}
async function exportWordmark(filename, markup) {
  await sharp(sized(markup, 1376, 303)).png().toFile(path.join(projectRoot, 'assets/brand', filename));
}
async function prepareBrandAssets() {
  const symbol = svgDocument(symbolMarkup(colors.brand));
  fs.writeFileSync(path.join(projectRoot, 'assets/brand/symbol.svg'), symbol);
  await exportPng('brand/symbol.png', symbol, 1024);
  await exportPng('brand/symbolMatte.png', svgDocument(matteMark(), '56 60 400 400'), 1024);
  const launcher = svgDocument(`${tileMarkup()}${matteMark()}`);
  await exportPng('brand/launcherSource.png', launcher, 1024, true);
  await exportPng('icon.png', launcher, 1024, true);
  await exportPng('favicon.png', launcher, 64, true);
  // Android shows the inner 72 of 108 units; .64 keeps the house clear of round masks.
  const adaptive = content => svgDocument(`<g transform="translate(92.16 92.16) scale(.64)">${content}</g>`);
  await exportPng('android-icon-foreground.png', adaptive(matteMark()), 1024);
  await exportPng('android-icon-monochrome.png', adaptive(symbolMarkup(colors.white)), 1024);
  await exportPng('android-icon-background.png', svgDocument(tileMarkup()), 1024, true);
  await exportPng('splash-icon.png', svgDocument(matteMark(), '56 60 400 400'), 1024);
  await exportPng('notificationIcon.png', svgDocument(symbolMarkup(colors.white), '76 76 360 360'), 96);

  const wordmark = svgDocument(wordmarkMarkup(colors.primary, '#5FA3A9'), wordmarkBox);
  fs.writeFileSync(path.join(projectRoot, 'assets/brand/wordmark.svg'), wordmark);
  await exportWordmark('wordmark.png', wordmark);
  await exportWordmark('wordmarkLight.png', svgDocument(wordmarkMarkup(colors.white, brand.houseTop), wordmarkBox));

  const fontPath = path.join(projectRoot, 'node_modules/@expo-google-fonts/plus-jakarta-sans/700Bold/PlusJakartaSans_700Bold.ttf');
  const fontBytes = fs.readFileSync(fontPath);
  fs.writeFileSync(path.join(projectRoot, 'src/vendor/mapFont.ts'), `// Generated by scripts/prepareBrandAssets.cjs.\nexport const mapFontSource = 'data:font/ttf;base64,${fontBytes.toString('base64')}';\n`);
}
prepareBrandAssets().catch(error => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
