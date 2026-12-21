import React from 'react';

export default function FieldNotesPage({ active, sensors, activeField, setActiveField, pushToast, currentSensor, live, openProduct }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>Field Notes</h1><p>Live readings from your land</p></div>
        <div className="tool-note">📡 This workspace is included with RootSense Pro, purchased through the Chronicle marketplace. <a href="#" onClick={(e) => { e.preventDefault(); openProduct('rootsense'); }}>View the listing</a></div>
        <section className="panel map-panel">
          <div className="panel-head"><div><h2>Field map</h2><p>Tap a sensor pin for the latest reading</p></div><span className="badge">3 sensors online</span></div>
          <div className="map-layout">
            <div className="map-canvas">
              <div className="plot plot-a"><span>Field 01 · Wheat</span></div><div className="plot plot-b"><span>Field 02 · Berries</span></div>
              <div className="plot plot-c"><span>Field 03 · Maize</span></div><div className="plot plot-d"><span>Field 04 · Potato</span></div>
              <div className="road" />
              {['f1', 'f2', 'f3', 'f4'].map((f) => (
                <button key={f} className={'pin pin-' + f.slice(1) + (f === activeField ? ' active' : '') + (f === 'f4' ? ' offline' : '')}
                  title={sensors[f].device} onClick={() => { setActiveField(f); pushToast('Inspecting ' + sensors[f].device); }}>📡</button>
              ))}
            </div>
            <div className="map-detail">
              <h3>{currentSensor.name}</h3><p className="sub">{currentSensor.crop} · {currentSensor.device}</p>
              <div className="big">{currentSensor.moisture === null ? '—' : Math.round(currentSensor.moisture) + '%'} <small>soil moisture</small></div>
              <div className="detail-grid">
                <div><small>Soil temp</small><strong>{currentSensor.temp === null ? '—' : Math.round(currentSensor.temp) + '°C'}</strong></div>
                <div><small>Battery</small><strong>{currentSensor.battery}%</strong></div>
                <div><small>Signal</small><strong>{currentSensor.signal === null ? '—' : currentSensor.signal + ' dBm'}</strong></div>
                <div><small>Status</small><strong>{currentSensor.status}</strong></div>
              </div>
            </div>
          </div>
          <div className="map-hint">Readings are sampled every 15 minutes. Offline sensors display their last known values.</div>
        </section>
        <div className="field-grid">
          <article className="panel field-card"><h3>Field 01 — North Plot</h3><p>Wheat · 12,4 ha</p><div className="field-foot"><span className="badge">Online</span><strong>{Math.round(live.moisture + 3)}%</strong></div></article>
          <article className="panel field-card"><h3>Field 02 — Berries</h3><p>Strawberry · 4,1 ha</p><div className="field-foot"><span className="badge">Online</span><strong>{Math.round(sensors.f2.moisture)}%</strong></div></article>
          <article className="panel field-card"><h3>Field 03 — East Block</h3><p>Maize · 8,7 ha</p><div className="field-foot"><span className="badge warn">Low</span><strong>{Math.round(live.moisture - 6)}%</strong></div></article>
          <article className="panel field-card"><h3>Field 04 — South Plot</h3><p>Potato · 6,2 ha</p><div className="field-foot"><span className="badge off">Offline</span><strong>—</strong></div></article>
        </div>
      </section>
  );
}
