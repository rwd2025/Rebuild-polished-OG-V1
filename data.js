/* Rolling Wrench local data layer - blank by default, no demo customers/trucks/engines. */
(function(){
  const KEY = 'rwcc_stable_v1';
  const DEFAULTS = Object.freeze({
    version: 1,
    settings: {
      shopName: 'Rolling Wrench Diesel LLC',
      phone: '260-502-6222',
      laborRate: 135,
      serviceCall: 250,
      taxRate: 7,
      aiEnabled: false,
      backendEnabled: false
    },
    customers: [],
    equipment: [],
    jobs: [],
    quotes: [],
    invoices: [],
    workOrders: [],
    clocks: { A:null, B:null, C:null },
    modules: {}
  });
  function clone(x){ return JSON.parse(JSON.stringify(x)); }
  function load(){
    try {
      const raw = localStorage.getItem(KEY);
      if(!raw) return clone(DEFAULTS);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(DEFAULTS), parsed || {});
    } catch(e){
      console.warn('Local data reset after read error:', e);
      return clone(DEFAULTS);
    }
  }
  function save(db){
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch(e){ console.error('Save failed:', e); return false; }
  }
  function reset(){ localStorage.removeItem(KEY); return load(); }
  window.RWData = { load, save, reset, KEY };
})();
