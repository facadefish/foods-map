import { h, foodHref, foodImage, summaryFor, evidenceFor } from './content.js';
import { getJourney } from './journey-data.js';
import { openDialog, toast } from './ui.js';

let request = 0;
export const cancelShare = () => { request += 1; };
const loadImage = src => new Promise(resolve => {
  if (!src) { resolve(null); return; }
  const image = new Image();
  image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = src;
});
function lines(ctx, text, x, y, width, height, maximum = 5) {
  let line = '', row = 0;
  for (const char of text) {
    if (ctx.measureText(line + char).width > width && line) {
      ctx.fillText(line, x, y + row * height); line = ''; row += 1;
      if (row >= maximum) return;
    }
    line += char;
  }
  if (line) ctx.fillText(line, x, y + row * height);
}

export async function shareFood(food, opener) {
  const version = ++request;
  toast('正在把这一味收进画里…');
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  const journey = getJourney(food.id), source = evidenceFor(food.id), image = await loadImage(foodImage(food));
  const gradient = ctx.createRadialGradient(740, 560, 100, 600, 800, 1100);
  gradient.addColorStop(0, '#f7efdf'); gradient.addColorStop(1, '#e5dac5');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 1600);
  ctx.strokeStyle = '#ad9368'; ctx.lineWidth = 1.5; ctx.strokeRect(42, 42, 1116, 1516);
  ctx.fillStyle = '#a34b31'; ctx.strokeStyle = '#a34b31'; ctx.strokeRect(82, 82, 78, 88);
  ctx.font = '28px "Noto Serif SC", serif'; ctx.textAlign = 'center';
  ctx.fillText('食味', 121, 118); ctx.fillText('山河', 121, 154);
  ctx.fillStyle = '#2c4939'; ctx.textAlign = 'left'; ctx.font = '32px "Noto Serif SC", serif'; ctx.fillText('食味山河', 185, 120);
  ctx.fillStyle = '#798069'; ctx.font = '14px "Noto Sans SC", sans-serif'; ctx.fillText('SHI WEI SHAN HE', 187, 150);
  ctx.textAlign = 'right'; ctx.font = '22px "Noto Serif SC", serif'; ctx.fillText(journey?.theme || '风土与日常', 1110, 128);
  ctx.textAlign = 'center'; ctx.fillStyle = '#2c4939'; ctx.font = `${food.name.length > 5 ? 72 : 90}px "Noto Serif SC", serif`; ctx.fillText(food.name, 600, 302);
  ctx.fillStyle = '#897650'; ctx.font = '23px "Noto Sans SC", sans-serif'; ctx.fillText(journey ? `${journey.region} · ${journey.locationRole}` : `${food.origin.province} · 地方风味`, 600, 360);
  if (image) {
    ctx.save(); ctx.beginPath(); ctx.rect(105, 410, 990, 610); ctx.clip();
    const ratio = journey ? Math.min(990 / image.width, 680 / image.height) : Math.max(990 / image.width, 610 / image.height);
    ctx.drawImage(image, 600 - image.width * ratio / 2, 715 - image.height * ratio / 2, image.width * ratio, image.height * ratio); ctx.restore();
  } else {
    ctx.fillStyle = '#36553b'; ctx.font = '200px "Noto Serif SC", serif'; ctx.fillText(food.name.slice(0, 2), 600, 765);
    ctx.fillStyle = '#9b6544'; ctx.font = '28px "Noto Serif SC", serif'; ctx.fillText('人间至味 · 待你相逢', 600, 850);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#304736'; ctx.font = '29px "Noto Serif SC", serif'; lines(ctx, summaryFor(food), 112, 1090, 975, 50, 4);
  ctx.fillStyle = '#7b816b'; ctx.font = '19px "Noto Sans SC", sans-serif'; lines(ctx, source ? `循文有据 · ${source.sourceTitle}` : '一味地方风物，具体来历仍待继续整理。', 112, 1310, 900, 30, 2);
  ctx.strokeStyle = '#b6a584'; ctx.beginPath(); ctx.moveTo(112, 1370); ctx.lineTo(1088, 1370); ctx.stroke();
  ctx.fillStyle = '#304736'; ctx.font = '36px "Noto Serif SC", serif'; ctx.fillText('循味入山河', 112, 1440);
  ctx.fillStyle = '#7b816b'; ctx.font = '21px "Noto Serif SC", serif'; ctx.fillText('从一味美食，走进一段人间。', 112, 1490);
  const url = new URL(foodHref(food), location.origin).href;
  const { default: QRCode } = await import('qrcode');
  const qr = await loadImage(await QRCode.toDataURL(url, { width: 200, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#2c4939', light: '#e9dfcd' } }));
  ctx.drawImage(qr, 944, 1400, 136, 136);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG generation failed');
  if (version !== request) return;
  const objectUrl = URL.createObjectURL(blob), file = new File([blob], `${food.id}-shiwei-shanhe.png`, { type: 'image/png' });
  const nativeShare = navigator.canShare?.({ files: [file] });
  openDialog(`<div class="share-dialog"><p class="eyebrow">把一次相逢，带给另一个人</p><h2>分享${h(food.name)}</h2><img data-share-image src="${objectUrl}" alt="${h(food.name)}的文化分享图片"><p>长按图片保存，也可以下载后分享。</p><div class="share-actions"><a class="primary-button" href="${objectUrl}" download="${file.name}">下载图片 ↓</a>${nativeShare ? '<button class="outline-button" type="button" data-native-share>分享图片 ↗</button>' : ''}</div><label class="share-link-label">故事链接<input readonly aria-label="故事链接" value="${h(url)}"></label><button class="text-link" type="button" data-copy-share>复制故事链接</button></div>`, () => URL.revokeObjectURL(objectUrl), opener);
  const dialog = document.getElementById('app-dialog');
  dialog.querySelector('[data-copy-share]').onclick = async () => {
    try { await navigator.clipboard.writeText(url); toast('故事链接已复制'); }
    catch { dialog.querySelector('input').select(); toast('请复制已选中的故事链接'); }
  };
  const nativeButton = dialog.querySelector('[data-native-share]');
  if (nativeButton) nativeButton.onclick = () => navigator.share({ title: `食味山河 · ${food.name}`, files: [file] }).catch(error => { if (error.name !== 'AbortError') toast('暂时无法分享，请下载图片后再试'); });
}
