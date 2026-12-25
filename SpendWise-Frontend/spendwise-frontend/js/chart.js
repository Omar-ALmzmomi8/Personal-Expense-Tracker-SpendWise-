/*
 * chart.js — draws the "budget vs actual" bar chart as SVG (US7).
 * Written by hand so the project needs no external chart library.
 */
const Chart = {
  budgetVsActual(container, rows) {
    container.classList.remove('loading');
    if (!rows.length) {
      container.innerHTML = '<p class="empty">No spending recorded for this month.</p>';
      return;
    }
    const W = 640, H = 300, left = 56, right = 12, top = 16, bottom = 48;
    const plotW = W - left - right, plotH = H - top - bottom;
    const max = Math.max(...rows.map(r => Math.max(r.spent, r.limit || 0))) * 1.1 || 1;
    const y = v => top + plotH - (v / max) * plotH;
    const groupW = plotW / rows.length;
    const barW = Math.min(28, groupW / 3);

    // 4 horizontal grid lines with labels
    let svg = '';
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i;
      svg += `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e8f0"/>
              <text x="${left - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#64748b">${Math.round(v)}</text>`;
    }

    rows.forEach((r, i) => {
      const cx = left + groupW * i + groupW / 2;
      const over = r.limit && r.spent > r.limit;
      if (r.limit) {
        svg += `<rect x="${cx - barW - 2}" y="${y(r.limit)}" width="${barW}" height="${y(0) - y(r.limit)}" rx="4" fill="#cbd5e1">
                  <title>${UI.escape(r.categoryName)} budget: ${UI.money(r.limit)}</title></rect>`;
      }
      const sx = r.limit ? cx + 2 : cx - barW / 2;
      svg += `<rect x="${sx}" y="${y(r.spent)}" width="${barW}" height="${y(0) - y(r.spent)}" rx="4" fill="${over ? '#dc2626' : '#0f766e'}">
                <title>${UI.escape(r.categoryName)} spent: ${UI.money(r.spent)}</title></rect>
              <text x="${cx}" y="${H - bottom + 18}" font-size="12" text-anchor="middle" fill="#1d2733">${UI.escape(r.categoryName)}</text>`;
      if (r.percent !== null) {
        svg += `<text x="${cx}" y="${H - bottom + 34}" font-size="11" text-anchor="middle" fill="${over ? '#dc2626' : '#64748b'}">${r.percent}%</text>`;
      }
    });

    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Budget versus actual spending by category">${svg}</svg>`;
  }
};
