(function(){
  'use strict';
  const state = { db: window.RWData.load(), route: 'home' };
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

  const modules = [
    ['repair-hud','Repair HUD','Active repair command screen for notes, checklists, parts, photos, and clock.'],
    ['camera-ocr','Camera / OCR','VIN, part tags, receipts, handwritten notes, and fault screenshots later.'],
    ['gps','GPS / Pin Drop','Service call pins, mileage, and customer location history later.'],
    ['memory','Memory','Customer, truck, parts, warranty, and fault history later.'],
    ['suppliers','Suppliers','Vendor list, phone numbers, websites, and account notes later.'],
    ['reports','Reports','Revenue, hours, invoices, expenses, and profit reports later.'],
    ['ai','Rolling Wrench AI','Under construction until the shop app is stable.']
  ];

  function safe(fn){
    try { fn(); }
    catch(err){
      console.error(err);
      $('#view').innerHTML = `<section class="panel error"><h1>Module Error</h1><p>The app caught the error instead of crashing.</p><pre>${escapeHtml(String(err.message || err))}</pre><button class="primary" data-nav="home">Back Home</button></section>`;
    }
  }
  function escapeHtml(s){ return s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function uid(prefix){ return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`; }
  function money(n){ return Number(n||0).toLocaleString(undefined,{style:'currency',currency:'USD'}); }
  function save(){ window.RWData.save(state.db); }

  function render(route='home'){
    state.route = route;
    $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === route));
    safe(() => {
      if(route === 'home') return renderHome();
      if(route === 'jobs') return renderJobs();
      if(route === 'money') return renderMoney();
      if(route === 'modules') return renderModules();
      if(route === 'settings') return renderSettings();
      if(route === 'customers') return renderListEditor('customers','Customers',['name','phone','email','notes']);
      if(route === 'equipment') return renderListEditor('equipment','Trucks / Equipment',['unit','vin','makeModel','mileageHours','notes']);
      if(route === 'time-clock') return renderClock();
      if(route.startsWith('module:')) return renderModule(route.split(':')[1]);
      renderHome();
    });
  }

  function renderHome(){
    $('#view').innerHTML = $('#tpl-home').innerHTML;
    const openJobs = state.db.jobs.filter(j => j.status !== 'closed').length;
    $('#activeJobCard').innerHTML = `<strong>${openJobs}</strong> open job${openJobs===1?'':'s'}<br><span class="muted">No demo data is loaded. Add real customers and equipment when ready.</span>`;
  }

  function renderJobs(){
    $('#view').innerHTML = `
      <section class="page-head"><h1>Jobs</h1><p>Work orders, quotes, invoices, and A/B/C clocks.</p></section>
      <section class="grid two">
        <button class="action" data-open="new-work-order">New Work Order</button>
        <button class="action" data-open="new-quote">New Quote</button>
        <button class="action" data-open="new-invoice">New Invoice</button>
        <button class="action" data-nav="time-clock">Time Clock</button>
      </section>
      <section class="panel"><h2>Saved Documents</h2>${docList()}</section>`;
  }
  function docList(){
    const docs = [...state.db.workOrders, ...state.db.quotes, ...state.db.invoices].sort((a,b)=>(b.created||'').localeCompare(a.created||''));
    if(!docs.length) return '<div class="empty-card">No saved documents yet.</div>';
    return docs.map(d=>`<div class="list-row"><b>${escapeHtml(d.type)}</b><span>${escapeHtml(d.title || 'Untitled')}</span><em>${escapeHtml(d.created || '')}</em></div>`).join('');
  }

  function renderMoney(){
    const invoices = state.db.invoices || [];
    const total = invoices.reduce((sum,i)=>sum+Number(i.total||0),0);
    $('#view').innerHTML = `
      <section class="page-head"><h1>Money</h1><p>Blank until real invoices are saved.</p></section>
      <section class="metric-grid">
        <div class="metric"><span>Invoices</span><b>${invoices.length}</b></div>
        <div class="metric"><span>Total</span><b>${money(total)}</b></div>
        <div class="metric"><span>Labor Rate</span><b>${money(state.db.settings.laborRate)}/hr</b></div>
      </section>
      <section class="panel"><h2>Expenses</h2><div class="empty-card">Reports and expense tracking are installed as a safe module for the next phase.</div></section>`;
  }

  function renderModules(){
    $('#view').innerHTML = `<section class="page-head"><h1>Modules</h1><p>Backend-ready placeholders. They open safely now and can be wired in later.</p></section><section class="module-grid">${modules.map(m=>`<button class="module-card" data-nav="module:${m[0]}"><b>${m[1]}</b><span>${m[2]}</span><em>Under Construction</em></button>`).join('')}</section>`;
  }
  function renderModule(id){
    const m = modules.find(x=>x[0]===id) || [id, id, ''];
    $('#view').innerHTML = `<section class="panel construction"><h1>${escapeHtml(m[1])}</h1><p>${escapeHtml(m[2])}</p><div class="notice">Installed, hidden from active workflow, and safe to connect later.</div><button class="primary" data-nav="modules">Back to Modules</button></section>`;
  }

  function renderSettings(){
    const s = state.db.settings;
    $('#view').innerHTML = `
      <section class="page-head"><h1>Settings</h1><p>Shop defaults. No example customer, truck, or engine data.</p></section>
      <section class="panel form-panel">
        <label>Shop Name <input id="shopName" value="${escapeHtml(s.shopName)}"></label>
        <label>Phone <input id="phone" value="${escapeHtml(s.phone)}"></label>
        <label>Labor Rate <input id="laborRate" type="number" value="${s.laborRate}"></label>
        <label>Service Call <input id="serviceCall" type="number" value="${s.serviceCall}"></label>
        <label>Indiana Tax % <input id="taxRate" type="number" value="${s.taxRate}"></label>
        <button class="primary" id="saveSettings">Save Settings</button>
        <button class="danger" id="resetData">Reset Local Data</button>
      </section>`;
    $('#saveSettings').onclick = () => {
      Object.assign(s, {
        shopName: $('#shopName').value.trim(), phone: $('#phone').value.trim(), laborRate: Number($('#laborRate').value||0), serviceCall: Number($('#serviceCall').value||0), taxRate: Number($('#taxRate').value||0)
      }); save(); toast('Settings saved');
    };
    $('#resetData').onclick = () => { if(confirm('Clear local app data?')){ state.db = window.RWData.reset(); render('home'); } };
  }

  function renderListEditor(key,title,fields){
    const rows = state.db[key] || [];
    $('#view').innerHTML = `<section class="page-head"><h1>${title}</h1><p>Add real records only. No preloaded examples.</p></section><section class="panel form-panel">${fields.map(f=>`<label>${labelize(f)} <input id="f_${f}" autocomplete="off"></label>`).join('')}<button class="primary" id="addRow">Save ${title.slice(0,-1)}</button></section><section class="panel"><h2>Saved</h2>${rows.length?rows.map(r=>`<div class="list-row"><b>${escapeHtml(r[fields[0]]||'Untitled')}</b><span>${escapeHtml(r.notes||'')}</span></div>`).join(''):'<div class="empty-card">Nothing saved yet.</div>'}</section>`;
    $('#addRow').onclick = () => { const obj={id:uid(key), created:new Date().toISOString()}; fields.forEach(f=>obj[f]=$(`#f_${f}`).value.trim()); state.db[key].push(obj); save(); render(key); };
  }

  function renderClock(){
    $('#view').innerHTML = `<section class="page-head"><h1>Time Clock</h1><p>Three safe clocks. They do not auto-start.</p></section><section class="grid three">${['A','B','C'].map(k=>clockCard(k)).join('')}</section>`;
  }
  function clockCard(k){
    const c = state.db.clocks[k];
    return `<div class="clock-card"><h2>Job ${k}</h2><p>${c?'Running':'Stopped'}</p><button class="primary" data-clock-start="${k}">Start</button><button data-clock-stop="${k}">Stop</button></div>`;
  }

  function openDoc(kind){
    $('#view').innerHTML = `<section class="page-head"><h1>New ${kind}</h1><p>Simple stable builder. More line-item power can be added next without changing the shell.</p></section><section class="panel form-panel"><label>Title <input id="docTitle" placeholder=""></label><label>Customer <input id="docCustomer" placeholder=""></label><label>Equipment / Unit <input id="docUnit" placeholder=""></label><label>Work Requested <textarea id="docWork" rows="5"></textarea></label><label>Labor Hours <input id="docHours" type="number" step="0.1"></label><label>Parts Total <input id="docParts" type="number" step="0.01"></label><button class="primary" id="saveDoc">Save ${kind}</button></section>`;
    $('#saveDoc').onclick = () => {
      const hours = Number($('#docHours').value||0), parts = Number($('#docParts').value||0), labor = hours * Number(state.db.settings.laborRate||0);
      const doc = {id:uid(kind), type:kind, title:$('#docTitle').value.trim(), customer:$('#docCustomer').value.trim(), unit:$('#docUnit').value.trim(), work:$('#docWork').value.trim(), hours, parts, labor, total:labor+parts, created:new Date().toLocaleString()};
      const bucket = kind === 'Invoice' ? 'invoices' : kind === 'Quote' ? 'quotes' : 'workOrders';
      state.db[bucket].push(doc); save(); render('jobs'); toast(`${kind} saved`);
    };
  }

  function labelize(s){ return s.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase()); }
  function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),1800); }

  document.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]'); if(nav){ render(nav.dataset.nav); return; }
    const open = e.target.closest('[data-open]'); if(open){ const map={'new-work-order':'Work Order','new-quote':'Quote','new-invoice':'Invoice'}; if(open.dataset.open==='time-clock') return render('time-clock'); openDoc(map[open.dataset.open]); return; }
    const st = e.target.closest('[data-clock-start]'); if(st){ state.db.clocks[st.dataset.clockStart]={started:Date.now()}; save(); render('time-clock'); return; }
    const sp = e.target.closest('[data-clock-stop]'); if(sp){ state.db.clocks[sp.dataset.clockStop]=null; save(); render('time-clock'); return; }
  });

  window.addEventListener('error', e => console.error('Global error caught', e.error || e.message));
  if('serviceWorker' in navigator){ window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(console.warn)); }
  render('home');
})();
