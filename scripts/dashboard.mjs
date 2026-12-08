// Renders ops/DASHBOARD.md from ops/state.json and real synced metrics. No invented numbers.
import fs from 'fs';
const s = JSON.parse(fs.readFileSync('ops/state.json', 'utf8')), m = s.metrics;
const day = Math.max(0, Math.floor((Date.now() - Date.parse(s.start_date)) / 864e5));
const net = (m.revenue_gross_usd || 0) - (m.refunds_usd || 0) - (m.payment_fees_usd || 0) - (s.spent_usd || 0);
const pct = (100 * net / s.goal_net_profit_usd).toFixed(2);
const runRate = day > 0 ? net / day : 0, projected = runRate * s.deadline_days;
const f = v => v == null ? 'n/a (not measured yet)' : v;
const md = `# ${s.project} — dashboard
_Generated ${new Date().toISOString()} from ops/state.json. Numbers come only from connected systems; "n/a" means not measured._

| Metric | Value |
|---|---|
| Day | ${day} of ${s.deadline_days} (${s.deadline_days - day} left) |
| Phase | ${s.phase} |
| Gross revenue (excl. tax) | $${m.revenue_gross_usd} |
| Refunds | $${m.refunds_usd} |
| Payment fees (est.) | $${m.payment_fees_usd} |
| Spend (budget cap $${s.budget_cap_usd}) | $${s.spent_usd} |
| **Net profit (pre income tax)** | **$${net.toFixed(2)}** |
| Remaining to $${s.goal_net_profit_usd} | $${(s.goal_net_profit_usd - net).toFixed(2)} (${pct}% done) |
| Paying customers / orders | ${m.customers} / ${m.orders} |
| Active subscriptions | ${m.active_subscriptions} |
| Average order | $${m.avg_order_usd} |
| Visitors (30d) | ${f(m.visitors_30d)} |
| Conversion | ${f(m.conversion_rate)} |
| CAC | $${m.cac_usd} (organic only) |
| Run-rate projection at day ${s.deadline_days} | $${projected.toFixed(0)} |
| Owner time spent | ${s.owner_minutes_spent} min |
| Last sales sync | ${f(m.synced_at)} |

## Infrastructure
${Object.entries(s.infrastructure).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## Experiments
${s.experiments.map(e => `- ${e.id} ${e.name} — ${e.metric} — **${e.status}**`).join('\n')}

## Risks
${s.risks.map(r => `- ${r}`).join('\n')}

## Open owner actions
${s.owner_actions_open.join(', ') || 'none'} — see ops/OWNER_ACTIONS.md
`;
fs.writeFileSync('ops/DASHBOARD.md', md); console.log(md);
