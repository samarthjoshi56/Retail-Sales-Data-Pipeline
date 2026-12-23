import { useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Boxes, CalendarDays, CheckCircle2, ChevronDown, CircleAlert, Clock3, Database, Download, FileSpreadsheet, Filter, LayoutDashboard, RefreshCw, Search, Settings2, ShoppingBag, Store, TrendingUp, Truck } from 'lucide-react';

const sales = [
  { date: '2026-12-22', order: 'ORD-10482', store: 'Bengaluru Central', product: 'Wireless Mouse', category: 'Electronics', units: 2, revenue: 1798, status: 'Complete' },
  { date: '2026-12-22', order: 'ORD-10481', store: 'Mysuru Road', product: 'Cotton T-Shirt', category: 'Apparel', units: 3, revenue: 1497, status: 'Complete' },
  { date: '2026-12-22', order: 'ORD-10480', store: 'Indiranagar', product: 'Steel Bottle', category: 'Home', units: 1, revenue: 699, status: 'Complete' },
  { date: '2026-12-21', order: 'ORD-10479', store: 'Bengaluru Central', product: 'Running Shoes', category: 'Footwear', units: 1, revenue: 3499, status: 'Complete' },
  { date: '2026-12-21', order: 'ORD-10478', store: 'Hubballi', product: 'Desk Lamp', category: 'Home', units: 2, revenue: 2198, status: 'Complete' },
  { date: '2026-12-21', order: 'ORD-10477', store: 'Indiranagar', product: 'Notebook Set', category: 'Stationery', units: 4, revenue: 796, status: 'Complete' },
  { date: '2026-12-20', order: 'ORD-10476', store: 'Mysuru Road', product: 'Bluetooth Speaker', category: 'Electronics', units: 1, revenue: 2499, status: 'Complete' },
];

const runs = [
  { id: 'RUN-2026-1222-01', task: 'Daily sales ingestion', time: 'Today, 06:05 AM', duration: '00:01:42', status: 'Succeeded', rows: '1,248' },
  { id: 'RUN-2026-1221-01', task: 'Daily sales ingestion', time: 'Yesterday, 06:05 AM', duration: '00:01:39', status: 'Succeeded', rows: '1,196' },
  { id: 'RUN-2026-1220-01', task: 'Daily sales ingestion', time: 'Dec 20, 06:05 AM', duration: '00:02:11', status: 'Succeeded', rows: '1,302' },
];

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

function App() {
  const [period, setPeriod] = useState('7 days');
  const [query, setQuery] = useState('');
  const [activeNav, setActiveNav] = useState('Overview');
  const filtered = useMemo(() => sales.filter(row => [row.order, row.store, row.product, row.category].join(' ').toLowerCase().includes(query.toLowerCase())), [query]);
  const total = sales.reduce((sum, row) => sum + row.revenue, 0);
  const nav = [{label:'Overview',icon:LayoutDashboard},{label:'Sales records',icon:ShoppingBag},{label:'Pipeline runs',icon:Activity},{label:'Data quality',icon:CheckCircle2}];

  const exportCsv = () => {
    const header = ['date','order_id','store','product','category','units','revenue'];
    const rows = filtered.map(r => [r.date,r.order,r.store,r.product,r.category,r.units,r.revenue]);
    const csv = [header,...rows].map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv'}));
    const a = document.createElement('a'); a.href = url; a.download = 'retail-sales-export.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Store size={19}/></div><div><strong>Northstar Retail</strong><span>DATA OPERATIONS</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace"><div className="workspace-icon">NR</div><div><strong>Retail analytics</strong><span>Development</span></div><ChevronDown size={15}/></div>
      <nav>{nav.map(({label,icon:Icon})=><button key={label} className={activeNav===label?'nav-item active':'nav-item'} onClick={()=>{setActiveNav(label); const target={Overview:'page-top','Sales records':'sales-records','Pipeline runs':'pipeline-runs','Data quality':'data-quality'}[label]; document.getElementById(target)?.scrollIntoView({behavior:'smooth'});}}><Icon size={17}/>{label}{label==='Data quality'&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="connection"><span className="live-dot"/><div><strong>Data warehouse</strong><small>PostgreSQL · Not connected</small></div></div><button className="nav-item"><Settings2 size={17}/> Settings</button><div className="user"><div className="avatar">SJ</div><div><strong>Sam Joshi</strong><small>Administrator</small></div><ChevronDown size={15}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Retail analytics <span>/</span> {activeNav}</div><div className="top-actions"><span className="env-pill"><span className="live-dot"/> Demo environment</span><button className="icon-btn" aria-label="Refresh" onClick={()=>window.location.reload()}><RefreshCw size={17}/></button><div className="avatar small">SJ</div></div></header>
      <div className="content">
        <section className="page-heading" id="page-top"><div><div className="eyebrow">TUESDAY, 23 DECEMBER 2026</div><h1>{activeNav}</h1><p>Monitor sales data, pipeline activity, and data quality.</p></div><div className="heading-actions"><button className="button secondary" onClick={exportCsv}><Download size={16}/> Export CSV</button><select value={period} onChange={e=>setPeriod(e.target.value)} className="period-select"><option>7 days</option><option>30 days</option><option>90 days</option></select></div></section>
        <div className="demo-note" id="data-quality"><span className="note-icon"><FileSpreadsheet size={16}/></span><span><strong>Sample data preview</strong> — This dashboard currently uses a small demo dataset. Connect the pipeline database to show live results.</span></div>
        <section className="metric-grid">
          <Metric icon={ShoppingBag} label="Total orders" value="1,284" change="+8.2%" note="vs previous period" positive/>
          <Metric icon={TrendingUp} label="Gross sales" value={money(total*18)} change="+12.6%" note="vs previous period" positive/>
          <Metric icon={Boxes} label="Units sold" value="2,416" change="+4.1%" note="vs previous period" positive/>
          <Metric icon={Store} label="Active stores" value="12" change="0%" note="vs previous period"/>
        </section>
        <section className="panel-grid">
          <div className="panel sales-panel"><div className="panel-head"><div><h2>Sales overview</h2><p>Revenue performance · {period}</p></div><button className="subtle-btn"><CalendarDays size={15}/> {period}<ChevronDown size={14}/></button></div><div className="chart-total"><strong>{money(total*18)}</strong><span className="positive"><ArrowUpRight size={15}/> 12.6%</span></div><div className="chart"><div className="y-labels"><span>₹40k</span><span>₹30k</span><span>₹20k</span><span>₹10k</span><span>₹0</span></div><div className="chart-area"><div className="grid-lines"><i/><i/><i/><i/><i/></div><svg viewBox="0 0 620 190" preserveAspectRatio="none" role="img" aria-label="Sales revenue trend"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4f806b" stopOpacity=".22"/><stop offset="100%" stopColor="#4f806b" stopOpacity="0"/></linearGradient></defs><path d="M0 145 C35 133 42 112 86 120 S137 150 176 104 S225 111 264 86 S313 100 352 72 S398 90 440 57 S486 80 526 44 S580 55 620 19 L620 190 L0 190Z" fill="url(#area)"/><path d="M0 145 C35 133 42 112 86 120 S137 150 176 104 S225 111 264 86 S313 100 352 72 S398 90 440 57 S486 80 526 44 S580 55 620 19" fill="none" stroke="#4f806b" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg><div className="x-labels"><span>Dec 17</span><span>Dec 18</span><span>Dec 19</span><span>Dec 20</span><span>Dec 21</span><span>Dec 22</span><span>Dec 23</span></div></div></div></div>
          <div className="panel pipeline-panel" id="pipeline-runs"><div className="panel-head"><div><h2>Pipeline health</h2><p>Example execution</p></div><span className="status success"><CheckCircle2 size={13}/> Sample status</span></div><div className="pipeline-summary"><div className="pipeline-icon"><Activity size={20}/></div><div><strong>Daily sales ingestion</strong><span>Example run · Today at 06:05 AM</span></div></div><div className="pipeline-stats"><div><span>Duration</span><strong>1m 42s</strong></div><div><span>Rows loaded</span><strong>1,248</strong></div></div><div className="run-line"><span className="live-dot"/><span>Example run history</span><button onClick={()=>setActiveNav('Pipeline runs')}>View runs <ArrowUpRight size={14}/></button></div></div>
        </section>
        <section className="panel records-panel" id="sales-records"><div className="panel-head records-head"><div><h2>Recent sales records</h2><p>Latest records from the cleaned sales table</p></div><div className="table-actions"><div className="search-box"><Search size={15}/><input placeholder="Search records..." value={query} onChange={e=>setQuery(e.target.value)}/></div><button className="subtle-btn"><Filter size={15}/> Filter</button></div></div><div className="table-wrap"><table><thead><tr><th>ORDER ID</th><th>DATE</th><th>STORE</th><th>PRODUCT</th><th>CATEGORY</th><th>UNITS</th><th className="align-right">REVENUE</th><th>STATUS</th></tr></thead><tbody>{filtered.map(row=><tr key={row.order}><td className="order-id">{row.order}</td><td>{row.date}</td><td>{row.store}</td><td className="product-name">{row.product}</td><td><span className="category">{row.category}</span></td><td>{row.units}</td><td className="align-right amount">{money(row.revenue)}</td><td><span className="status success"><span className="tiny-dot"/> {row.status}</span></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty">No records match your search.</div>}</div><div className="table-footer"><span>Showing {filtered.length} of {sales.length} sample records</span><button onClick={()=>setActiveNav('Sales records')}>View all records <ArrowUpRight size={14}/></button></div></section>
        <footer><span>Retail Sales Data Pipeline <span className="footer-dot">·</span> v1.0.0</span><span>Sample data only <span className="footer-dot">·</span> <span className="footer-live">No live database connected</span></span></footer>
      </div>
    </main>
  </div>;
}

function Metric({icon:Icon,label,value,change,note,positive}) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={17}/></div></div><strong className="metric-value">{value}</strong><div className="metric-change">{positive?<span className="positive"><ArrowUpRight size={14}/>{change}</span>:<span>{change}</span>}<span>{note}</span></div></div>;
}

export default App;