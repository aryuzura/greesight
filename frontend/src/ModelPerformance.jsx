// Menu Performa Model: diambil dari branch fiyah_branch (komit e72b843).
// Perubahan: tombol "Perbesar" membuka halaman sendiri (#/performa/gambar/...), bukan popup.
import React,{useEffect,useState} from 'react';
import{CheckCircle2,Target,Search,Maximize2,RefreshCw,AlertCircle,BarChart3,Layers,Database,ArrowLeft}from'lucide-react';
import{LineChart,Line,ReferenceLine,Legend,XAxis,YAxis,Tooltip,ResponsiveContainer,BarChart,Bar,CartesianGrid}from'recharts';
import'./performa.css';

function Link({to,className,children}){return <a href={'#'+to} className={className}>{children}</a>}
function Stat({icon:Icon,label,value,unit,tone}){return <div className="panel stat-card"><div className={'stat-icon '+tone}><Icon size={19}/></div><div><span>{label}</span><div className="stat-value">{value}<small>{unit}</small></div></div></div>}

const EVAL_IMAGES={'confusion_matrix.png':'Confusion Matrix 30×30','misclassified_examples.png':'Contoh Kesalahan Prediksi','learning_curves.png':'Learning Curves','per_class_metrics.png':'Metrik per Kelas'};

// Halaman gambar evaluasi ukuran penuh (pengganti popup zoom).
export function EvalImagePage({api,name}){
 const title=EVAL_IMAGES[name];
 if(!title)return <div className="panel perf-empty"><AlertCircle size={30} color="#ba5972"/><b>Gambar tidak ditemukan</b><Link to="/performa" className="btn-primary">Kembali ke Performa Model</Link></div>;
 return <><Link to="/performa" className="back-link"><ArrowLeft size={15}/> Performa Model</Link><div className="page-heading"><div className="eyebrow"><BarChart3 size={14}/> MODEL EVALUATION</div><h1>{title}</h1><p>Gambar hasil evaluasi dari <code>backend/evaluation/{name}</code>.</p></div><section className="panel perf-panel"><a href={`${api}/model-performance/image/${name}`} target="_blank" rel="noopener noreferrer"><img className="eval-img eval-img-full" src={`${api}/model-performance/image/${name}`} alt={title}/></a></section></>;
}

export function ModelPerformance({api}){
 const [data,setData]=useState(null),[loading,setLoading]=useState(true),[err,setErr]=useState('');
 const [curveMode,setCurveMode]=useState('accuracy'),[tab,setTab]=useState('classes'),[query,setQuery]=useState(''),[sortBy,setSortBy]=useState('f1_desc');
 function load(){
  setLoading(true);setErr('');
  fetch(api+'/model-performance').then(r=>{if(!r.ok)throw new Error('Gagal memuat data evaluasi.');return r.json();}).then(d=>setData(d)).catch(e=>setErr(e.message.includes('fetch')?'Backend FastAPI belum aktif. Jalankan server pada port 8000.':e.message)).finally(()=>setLoading(false));
 }
 useEffect(()=>{load();},[]);
 const m=data?.metadata?.test_metrics;
 const pct=v=>v!=null?(v*100).toFixed(2)+'%':'—';
 const sortedClasses=(data?.per_class||[]).filter(c=>c.label.toLowerCase().includes(query.toLowerCase().replaceAll(' ','_'))||c.label.replaceAll('_',' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sortBy==='f1_desc'?b.f1-a.f1:sortBy==='f1_asc'?a.f1-b.f1:a.label.localeCompare(b.label));
 const top5=[...(data?.per_class||[])].sort((a,b)=>b.f1-a.f1).slice(0,5);
 const low4=[...(data?.per_class||[])].sort((a,b)=>a.f1-b.f1).slice(0,4);
 const ctx=data?.context_evaluation||[];
 const defAcc=ctx.find(x=>x.context==='default')?.accuracy;
 const rwAcc=ctx.find(x=>x.context==='real_world')?.accuracy;
 const domainGap=(defAcc!=null&&rwAcc!=null)?(defAcc-rwAcc).toFixed(2):null;
 return <>
  <div className="perf-head-row">
   <div className="page-heading" style={{marginBottom:0}}>
    <div className="eyebrow"><BarChart3 size={14}/> MODEL EVALUATION · GOOGLE COLAB</div>
    <h1>Performa Model</h1>
    <p>Ringkasan metrik pengujian, kurva pelatihan, evaluasi lintas domain, dan analisis kesalahan model aktual.</p>
   </div>
   <button className="btn-outline" onClick={load}><RefreshCw size={15}/> Muat ulang data</button>
  </div>
  {loading&&<div className="panel perf-empty"><RefreshCw size={28}/><b>Memuat data evaluasi dari backend...</b></div>}
  {!loading&&err&&<div className="panel perf-empty"><AlertCircle size={30} color="#ba5972"/><b>Tidak dapat terhubung ke backend</b><p>{err}</p></div>}
  {!loading&&!err&&data&&!data.available&&<div className="panel perf-empty"><Database size={32} color="#919131"/><b>File hasil evaluasi Colab belum ditemukan</b><p>Salin file hasil eksekusi notebook dari <code>/content/greesight_outputs/</code> ke folder <code>backend/evaluation/</code>, lalu klik Muat ulang data.</p><div className="missing-chips">{(data.missing_files||[]).map(f=><span key={f}>{f}</span>)}<span>confusion_matrix.png</span><span>misclassified_examples.png</span></div></div>}
  {!loading&&!err&&data&&data.available&&<>
   {data.missing_files?.length>0&&<div className="perf-warn"><AlertCircle size={15}/><span>Sebagian berkas belum ada di <code>backend/evaluation/</code>: {data.missing_files.join(', ')}</span></div>}
   <div className="stats-grid">
    <Stat icon={CheckCircle2} label="Test Accuracy" value={pct(m?.accuracy)} unit="2.250 uji" tone="olive"/>
    <Stat icon={Target} label="Macro Precision" value={pct(m?.macro_precision)} unit="30 kelas" tone="pink"/>
    <Stat icon={Layers} label="Macro Recall" value={pct(m?.macro_recall)} unit="30 kelas" tone="gold"/>
    <Stat icon={BarChart3} label="Macro F1-Score" value={pct(m?.macro_f1)} unit="seimbang" tone="orange"/>
   </div>
   <div className="perf-grid-2">
    <section className="panel perf-panel">
     <div className="panel-title">
      <div><h3>Dinamika Pelatihan (25 Epoch)</h3><p>Garis putus-putus menandai transisi Tahap 1 (Head) ke Tahap 2 (Fine-Tuning).</p></div>
      <div className="seg-toggle">
       <button className={curveMode==='accuracy'?'active':''} onClick={()=>setCurveMode('accuracy')}>Accuracy</button>
       <button className={curveMode==='loss'?'active':''} onClick={()=>setCurveMode('loss')}>Loss</button>
      </div>
     </div>
     {data.history?.length?<div className="perf-chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.history} margin={{top:10,right:14,left:-12,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee9df"/><XAxis dataKey="epoch" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} domain={curveMode==='accuracy'?[0,100]:['auto','auto']} unit={curveMode==='accuracy'?'%':''}/><Tooltip formatter={(v)=>curveMode==='accuracy'?`${v}%`:v}/><Legend wrapperStyle={{fontSize:11}}/><ReferenceLine x={15} stroke="#c1a669" strokeDasharray="4 4" label={{value:'Fine-tune',position:'top',fontSize:10,fill:'#8b7440'}}/><Line type="monotone" dataKey={curveMode==='accuracy'?'accuracy':'loss'} name={curveMode==='accuracy'?'Train Acc (%)':'Train Loss'} stroke="#919131" strokeWidth={2.5} dot={false}/><Line type="monotone" dataKey={curveMode==='accuracy'?'val_accuracy':'val_loss'} name={curveMode==='accuracy'?'Val Acc (%)':'Val Loss'} stroke="#ba5972" strokeWidth={2.5} dot={false}/></LineChart></ResponsiveContainer></div>:<p className="perf-muted">File <code>training_history.csv</code> belum tersedia.</p>}
    </section>
    <section className="panel perf-panel">
     <div className="panel-title">
      <div><h3>Evaluasi Lintas Domain</h3><p>Perbandingan akurasi foto studio vs. foto lapangan pada data uji.</p></div>
      {domainGap&&<span className="chart-chip">SELISIH {domainGap}%</span>}
     </div>
     {ctx.length?<><div className="perf-chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={ctx} margin={{top:14,right:14,left:-12,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee9df"/><XAxis dataKey="label" tick={{fontSize:11}}/><YAxis domain={[0,100]} unit="%" tick={{fontSize:11}}/><Tooltip formatter={(v)=>`${v}%`}/><Bar dataKey="accuracy" name="Akurasi (%)" fill="#919131" radius={[8,8,0,0]} barSize={56}/></BarChart></ResponsiveContainer></div><div className="domain-summary">{ctx.map(c=><div key={c.context}><span>{c.label}</span><b>{c.accuracy.toFixed(2)}%</b></div>)}</div></>:<p className="perf-muted">File <code>context_evaluation.csv</code> belum tersedia.</p>}
    </section>
   </div>
   <div className="perf-grid-2">
    <section className="panel perf-panel">
     <div className="panel-title"><div><h3>Konfigurasi Eksperimen (Google Colab)</h3><p>Parameter arsitektur dan pembagian dataset yang digunakan saat pelatihan.</p></div><span className="chart-chip">CRISP-DM</span></div>
     <div className="meta-grid">
      <div><span>Arsitektur</span><b>{data.metadata?.architecture||'MobileNetV2 Transfer Learning + Fine-tuning'}</b></div>
      <div><span>Ukuran Input</span><b>{(data.metadata?.input_size||[224,224]).join(' × ')} × 3 (RGB)</b></div>
      <div><span>Jumlah Kelas</span><b>{data.metadata?.num_classes||30} kategori sampah</b></div>
      <div><span>Rasio Split (Stratified)</span><b>{data.metadata?.split?`${Math.round(data.metadata.split.train*100)}% / ${Math.round(data.metadata.split.validation*100)}% / ${Math.round(data.metadata.split.test*100)}%`:'70% / 15% / 15%'}</b></div>
      <div><span>Random Seed</span><b>{data.metadata?.seed??42}</b></div>
      <div><span>Pra-pemrosesan</span><b>{data.metadata?.preprocessing||'preprocess_input di dalam model'}</b></div>
     </div>
    </section>
    <section className="panel perf-panel">
     <div className="panel-title"><div><h3>Ringkasan Kelas Terkuat &amp; Terlemah</h3><p>Otomatis diringkas dari <code>classification_report.csv</code> pada data uji.</p></div><span className="chart-chip">30 KELAS</span></div>
     {data.per_class?.length?<div className="hl-grid"><div><span className="hl-tag good">5 KELAS F1 TERTINGGI</span>{top5.map(c=><div className="hl-row" key={c.label}><span>{c.label.replaceAll('_',' ')}</span><b>{c.f1.toFixed(1)}%</b></div>)}</div><div><span className="hl-tag warn">4 KELAS F1 TERENDAH</span>{low4.map(c=><div className="hl-row" key={c.label}><span>{c.label.replaceAll('_',' ')}</span><b>{c.f1.toFixed(1)}%</b></div>)}</div></div>:<p className="perf-muted">File <code>classification_report.csv</code> belum tersedia.</p>}
    </section>
   </div>
   <section className="panel perf-panel">
    <div className="perf-tabs">
     <button className={tab==='classes'?'active':''} onClick={()=>setTab('classes')}>Tabel 30 Kelas ({data.per_class?.length||0})</button>
     <button className={tab==='cm'?'active':''} onClick={()=>setTab('cm')}>Confusion Matrix (30×30)</button>
     <button className={tab==='errors'?'active':''} onClick={()=>setTab('errors')}>Analisis Kesalahan Prediksi</button>
    </div>
    {tab==='classes'&&<>
     <div className="table-controls">
      <div className="search-box"><Search size={15}/><input placeholder="Cari nama kelas sampah..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
      <div className="seg-toggle">
       <button className={sortBy==='f1_desc'?'active':''} onClick={()=>setSortBy('f1_desc')}>F1 Tertinggi</button>
       <button className={sortBy==='f1_asc'?'active':''} onClick={()=>setSortBy('f1_asc')}>F1 Terendah</button>
       <button className={sortBy==='name'?'active':''} onClick={()=>setSortBy('name')}>A–Z</button>
      </div>
     </div>
     <div className="perf-table-wrap"><table className="perf-table"><thead><tr><th>Kelas Sampah</th><th>Precision</th><th>Recall</th><th>F1-Score</th><th>Support</th></tr></thead><tbody>{sortedClasses.map(c=><tr key={c.label}><td className="cls-name">{c.label.replaceAll('_',' ')}</td><td>{c.precision.toFixed(1)}%</td><td>{c.recall.toFixed(1)}%</td><td><div className="f1-cell"><span>{c.f1.toFixed(1)}%</span><div className="mini-bar"><i style={{width:`${c.f1}%`,background:c.f1>=80?'#919131':c.f1>=65?'#c1a669':'#ba5972'}}/></div></div></td><td>{c.support}</td></tr>)}</tbody></table></div>
    </>}
    {tab==='cm'&&<div className="img-tab">{data.images?.['confusion_matrix.png']?<><div className="img-bar"><p>Matriks kekeliruan 30×30 hasil evaluasi aktual pada 2.250 citra uji.</p><Link to="/performa/gambar/confusion_matrix.png" className="btn-outline"><Maximize2 size={15}/> Perbesar</Link></div><Link to="/performa/gambar/confusion_matrix.png"><img className="eval-img" src={`${api}/model-performance/image/confusion_matrix.png`} alt="Confusion Matrix 30x30"/></Link></>:<p className="perf-muted">Salin <code>confusion_matrix.png</code> ke folder <code>backend/evaluation/</code> untuk menampilkan matriks di sini.</p>}</div>}
    {tab==='errors'&&<div className="img-tab">{data.images?.['misclassified_examples.png']?<><div className="img-bar"><p>12 contoh kesalahan prediksi dengan tingkat kepercayaan (confidence) tertinggi pada data uji.</p><Link to="/performa/gambar/misclassified_examples.png" className="btn-outline"><Maximize2 size={15}/> Perbesar</Link></div><Link to="/performa/gambar/misclassified_examples.png"><img className="eval-img" src={`${api}/model-performance/image/misclassified_examples.png`} alt="Contoh Kesalahan Prediksi"/></Link></>:<p className="perf-muted">Salin <code>misclassified_examples.png</code> ke folder <code>backend/evaluation/</code> untuk menampilkan analisis kesalahan di sini.</p>}</div>}
   </section>
  </>}
 </>;
}
