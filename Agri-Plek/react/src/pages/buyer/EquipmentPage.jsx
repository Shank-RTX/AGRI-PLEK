import React from 'react';

export default function EquipmentPage({ active, sensors, live }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>Equipment</h1><p>Sensors registered to your farm</p></div>
        <div className="tool-note">Device management is supplied by the tools in your library.</div>
        <div className="panel table-wrap"><table>
          <thead><tr><th>Device</th><th>Field</th><th>Battery</th><th>Signal</th><th>Last reading</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>📡 RootSense 01</td><td>Field 01</td><td>{sensors.f1.battery}%</td><td>{live.signal} dBm</td><td>Just now</td><td><span className="dot" />Online</td></tr>
            <tr><td>📡 RootSense 02</td><td>Field 02</td><td>{sensors.f2.battery}%</td><td>{sensors.f2.signal} dBm</td><td>2 min ago</td><td><span className="dot" />Online</td></tr>
            <tr><td>📡 RootSense 03</td><td>Field 03</td><td>{sensors.f3.battery}%</td><td>{sensors.f3.signal} dBm</td><td>{live.reading3}</td><td><span className="dot" />Online</td></tr>
            <tr><td>📡 RootSense 04</td><td>Field 04</td><td>12%</td><td>—</td><td>3 days ago</td><td><span className="dot off" />Offline</td></tr>
          </tbody>
        </table></div>
      </section>
  );
}
