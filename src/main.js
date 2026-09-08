import { content, appUrl, h, loadContent, getFood, DYNASTIES, PROVINCE_SLUGS } from './content.js';
import { favorites, loadSaved, toggleSaved, clearSaved } from './saved.js';
import { header, openDialog, syncSavedButtons, toast } from './ui.js';
import { getJourney } from './journey-data.js';
import { renderJourney, mountJourney } from './journey.js';
import './fonts.css';
import './style.css';

let cleanup;
let renderVersion = 0;
let renderedLocation = '';
let shareModule;
function route() {
  let segments;
  try { segments = location.pathname.slice(import.meta.env.BASE_URL.length - 1).split('/').filter(Boolean).map(decodeURIComponent); }
  catch { return { type: 'missing' }; }
  const [section, value] = segments;
  if (!section) return { type: 'home' };
  if (section === 'story') return getJourney(value) ? { type: 'story', id: value } : { type: 'missing' };
  if (section === 'food') return getFood(value) ? { type: 'food', id: value } : { type: 'missing' };
  if (['chapters', 'explore', 'collections', 'about'].includes(section) && !value) return { type: section };
  if (section === 'province') {
    const region = value ? Object.entries(PROVINCE_SLUGS).find(([, slug]) => slug === value)?.[0] : '';
    return region !== undefined ? { type: 'explore', region } : { type: 'missing' };
  }
  if (section === 'dynasty') {
    const era = value ? DYNASTIES.find(item => item.slug === value)?.name : '';
    return era !== undefined ? { type: 'explore', era } : { type: 'missing' };
  }
  return { type: 'missing' };
}

async function render({ restoreScroll = false } = {}) {
  const version = ++renderVersion;
  renderedLocation = location.pathname + location.search;
  cleanup?.(); cleanup = null; shareModule?.cancelShare();
  const dialog = document.getElementById('app-dialog');
  if (dialog.open) dialog.close();
  const current = route(), app = document.getElementById('app');
  if (['home', 'story'].includes(current.type)) {
    app.innerHTML = renderJourney({ route: current, appUrl, escapeHtml: h, favorites });
    cleanup = mountJourney({ route: current, appUrl, escapeHtml: h, stories: content.stories, favorites });
  } else {
    const views = await import('./library.js');
    if (version !== renderVersion) return;
    app.innerHTML = current.type === 'chapters' ? views.renderChapters()
      : current.type === 'explore' ? views.renderLibrary(current)
      : current.type === 'collections' ? views.renderCollections()
      : current.type === 'food' ? views.renderArticle(getFood(current.id))
      : current.type === 'about' ? views.renderAbout() : views.renderNotFound();
    if (current.type === 'explore') cleanup = views.mountLibrary(current);
    document.title = `${document.querySelector('main h1')?.textContent.replace(/\s+/g, '') || '寻味'}｜食味山河`;
  }
  syncSavedButtons();
  if (restoreScroll) requestAnimationFrame(() => { if (version === renderVersion) window.scrollTo({ top: history.state?.scroll || 0, behavior: 'instant' }); });
}

async function navigate(url) {
  const next = new URL(url, location.origin);
  if (next.href === location.href) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  history.replaceState({ ...history.state, scroll: scrollY }, '', location.href);
  history.pushState({}, '', next);
  await render(); window.scrollTo({ top: 0, behavior: 'instant' });
}

document.addEventListener('click', async event => {
  const link = event.target.closest('a[data-route]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0 && link.target !== '_blank') {
    event.preventDefault(); navigate(link.href); return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const food = getFood(button.dataset.foodId);
  switch (button.dataset.action) {
    case 'toggle-favorite':
      if (food) { try { toast(toggleSaved(food.id) ? '这一味，已收进珍藏' : '已从珍藏中移出'); } catch { toast('暂时无法保存珍藏，请检查浏览器存储权限'); } }
      break;
    case 'share-food':
      if (!food || button.disabled) return;
      button.disabled = true;
      try { const version = renderVersion; shareModule = await import('./share.js'); if (version === renderVersion) await shareModule.shareFood(food, button); }
      catch { toast('分享图片暂时无法生成，请稍后再试'); }
      finally { if (button.isConnected) button.disabled = false; }
      break;
    case 'clear-favorites':
      openDialog(`<div class="simple-dialog"><p class="eyebrow">整理珍藏</p><h2>要清空这一页的珍藏吗？</h2><p>这会移除当前浏览器里保存的 ${favorites.size} 道美食。</p><button class="outline-button" type="button" data-action="close-dialog">先留着</button><button class="primary-button" type="button" data-action="confirm-clear">清空珍藏</button></div>`);
      break;
    case 'confirm-clear':
      try { clearSaved(); document.getElementById('app-dialog').close(); toast('珍藏已清空'); } catch { toast('暂时无法清空，原有珍藏已保留'); }
      break;
    case 'close-dialog': document.getElementById('app-dialog').close(); break;
    case 'retry-load': bootstrap(); break;
  }
});
document.addEventListener('savedchange', () => { syncSavedButtons(); if (route().type === 'collections') render({ restoreScroll: true }); });
document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.closest('.taste-art,.article-art,.chapter-cover-art,.culture-hero,.people-illustration,.scroll-card,.atlas-feature')) return;
  image.hidden = true; image.parentElement.classList.add('art-unavailable');
}, true);
const dialog = document.getElementById('app-dialog');
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
window.addEventListener('popstate', () => {
  // Native fragment navigation belongs to the document. Recreating the view
  // here would discard the 3D scene whenever a reader follows a footnote.
  if (location.pathname + location.search !== renderedLocation) render({ restoreScroll: true });
});
async function bootstrap() {
  document.getElementById('app').innerHTML = `<div class="editorial-page">${header()}<div class="loading-page"><span class="loading-stamp">山河<br>将启</span><p>正在展开这一卷人间…</p></div></div>`;
  try { await loadContent(); loadSaved(); await render(); }
  catch { document.getElementById('app').innerHTML = `<div class="editorial-page">${header()}<main class="loading-page"><h1>山河稍候，故事还在。</h1><p>资料暂时无法载入，请稍后再试。</p><button class="primary-button" type="button" data-action="retry-load">重新展开</button></main></div>`; }
}
bootstrap();
