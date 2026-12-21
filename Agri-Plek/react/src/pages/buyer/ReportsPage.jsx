import React from 'react';
import { chartData } from '../../data.js';

export default function ReportsPage({ active, live, range, setRange, pushToast, chartValues }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>Reports</h1><p>Seasonal figures from your connected tools</p></div>
        <div className="metrics">
          <div className="panel metric"><span>Rainfall · 30 days</span><strong>64 mm</strong><small>↑ 12% on last month</small></div>
          <div className="panel metric"><span>Average moisture</span><strong>{Math.round(live.moisture + 4)}%</strong><small>In target band</small></div>
          <div className="panel metric"><span>Average temperature</span><strong>{Math.round(live.temp)}°C</strong><small>Last 30 days</small></div>
          <div className="panel metric"><span>Water saved</span><strong>18%</strong><small>Against manual irrigation</small></div>
        </div>
        <section className="panel chart-panel">
          <div className="panel-head"><div><h2>Moisture history</h2><p>{chartData[range].subtitle}</p></div>
            <div className="range-btns">{['week', 'month', 'year'].map((r) => (
              <button key={r} className={'btn-ghost btn-small' + (range === r ? ' active' : '')}
                onClick={() => { setRange(r); pushToast('Chart updated: ' + r); }}>{r}</button>
            ))}</div>
          </div>
          <div className="chart">
            {chartValues.map((v, i) => (
              <div className="bar" key={i} style={{ '--h': v + '%' }}><i /><span>{chartData[range].labels[i]}</span></div>
            ))}
          </div>
          <div className="chart-note">Collected from three active sensors every fifteen minutes.</div>
        </section>
      </section>
  );
}
