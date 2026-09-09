import { content, h, appUrl, foodImage, foodHref, summaryFor, evidenceFor } from './content.js';
import { getJourney } from './journey-data.js';
import { favorites } from './saved.js';

export function header(active = 'home') {
  const links = [['home', '/', '山河长卷'], ['chapters', '/chapters', '循味成章'], ['explore', '/explore', '寻味集'], ['collections', '/collections', '我的珍藏']];
  return `<header class="site-header"><a class="brand" data-route href="${appUrl('/')}" aria-label="食味山河首页"><span class="brand-stamp" aria-hidden="true">食味<br>山河</span><span><strong>食味山河</strong><small>SHI WEI SHAN HE</small></span></a><nav aria-label="主导航">${links.map(([key, href, name]) => `<a data-route href="${appUrl(href)}" ${active === key ? 'aria-current="page"' : ''}>${name}${key === 'collections' ? `<span data-favorite-count>${favorites.size || ''}</span>` : ''}</a>`).join('')}</nav><span class="edition">山川风物 · 人间烟火</span></header>`;
}

export const footer = () => `<footer class="site-footer"><a data-route href="${appUrl('/')}">食味山河<small>以食为脉，漫游山河。</small></a><p>在一日三餐里，与千年相逢。</p><a data-route href="${appUrl('/about')}">关于这部长卷 <span aria-hidden="true">↗</span></a></footer>`;
export const pageShell = (body, active = 'explore') => `<div class="editorial-page">${header(active)}<main id="page-content" tabindex="-1">${body}</main>${footer()}</div>`;
export const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.4"/></svg>';

export function foodArt(food, eager = false) {
  const image = foodImage(food);
  return image
    ? `<img class="${getJourney(food.id) ? 'culture-portrait' : 'food-illustration'}" src="${h(image)}" alt="${h(food.name)}的艺术呈现" loading="${eager ? 'eager' : 'lazy'}">`
    : `<div class="letter-art" aria-hidden="true"><span>${h(food.name.slice(0, 2))}</span><i>人间<br>至味</i></div>`;
}

export function foodCard(food, index = 0) {
  const journey = getJourney(food.id);
  const saved = favorites.has(food.id);
  return `<article class="taste-card" data-card-id="${food.id}" style="--card-order:${index % 12}"><a class="taste-art" data-route href="${foodHref(food)}" aria-label="走近${h(food.name)}">${foodArt(food)}<span class="taste-label">${journey ? '图文长卷' : h(food.origin.province)}</span></a><button class="save-button" type="button" data-action="toggle-favorite" data-food-id="${food.id}" aria-pressed="${saved}" aria-label="${saved ? '取消收藏' : '收藏'}${h(food.name)}">${saved ? '♥' : '♡'}</button><div class="taste-card-copy"><p>${h(journey?.theme || food.origin.province)} <span>·</span> ${journey ? '循味成章' : (content.culture.items[food.id] || evidenceFor(food.id)) ? '有文可循' : '地方风味'}</p><h2><a data-route href="${foodHref(food)}">${h(food.name)}${arrow}</a></h2><p class="taste-excerpt">${h(summaryFor(food))}</p></div></article>`;
}

let toastTimer;
export function toast(message) {
  const root = document.getElementById('toast-root');
  clearTimeout(toastTimer);
  root.textContent = message;
  root.classList.add('is-visible');
  toastTimer = setTimeout(() => root.classList.remove('is-visible'), 3200);
}

export function openDialog(markup, onClose = () => {}, opener = document.activeElement) {
  const dialog = document.getElementById('app-dialog');
  if (dialog.open) dialog.close();
  const previous = opener;
  dialog.innerHTML = `<button class="dialog-close" data-action="close-dialog" type="button" aria-label="关闭">×</button>${markup}`;
  const close = () => { onClose(); dialog.innerHTML = ''; if (previous?.isConnected) previous.focus({preventScroll:true}); };
  dialog.addEventListener('close', close, { once: true });
  dialog.showModal();
}

export function syncSavedButtons() {
  document.querySelectorAll('[data-action="toggle-favorite"]').forEach(button => {
    const saved = favorites.has(button.dataset.foodId);
    button.setAttribute('aria-pressed', String(saved));
    if (button.classList.contains('save-button')) {
      button.textContent = saved ? '♥' : '♡';
      button.setAttribute('aria-label', `${saved ? '取消收藏' : '收藏'}${button.closest('[data-card-id]')?.querySelector('h2')?.textContent || '这一味'}`);
    } else button.textContent = saved ? '已收藏' : '收藏这一味';
  });
  document.querySelectorAll('[data-favorite-count]').forEach(node => { node.textContent = favorites.size || ''; });
}
