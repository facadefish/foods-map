
import { content, h } from './content.js';
export function corpusArticle(food) {
 const entry = content.culture.items[food.id];
 if (!entry) return '';
 const ids = [...new Set(entry.sections.flatMap(s=>s.sourceIds))];
 return `<div class="corpus-article"><p class="eyebrow">${h(entry.scope)}</p><h2>${h(entry.deck)}</h2>${entry.sections.map(section=>`<section><small>${h(section.kind)}</small><p>${h(section.text)}</p>${section.sourceIds.map(id=>{const source=content.culture.sources[id];return `<a href="${h(source.url)}" target="_blank" rel="noopener">${h(source.title)} ↗</a>`;}).join('')}</section>`).join('')}${entry.steps.length?`<ol class="corpus-steps">${entry.steps.map(step=>`<li>${h(step.title)}</li>`).join('')}</ol><p class="local-note">工序为文化示意，不作古法复原或完整食谱。</p>`:''}<details class="source-details"><summary>资料范围与核对时间</summary><p>核对日期 ${entry.reviewedAt}。${h(content.culture.policy)}</p>${ids.map(id=>`<p>${h(content.culture.sources[id].publisher)}</p>`).join('')}</details></div>`;
}
