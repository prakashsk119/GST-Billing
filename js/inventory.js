/* GST Billing inventory module - uses the existing catalog and bill store. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const key = x => String(x ?? "").trim().replace(/\s+/g," ").toLowerCase();
  const unitKey = x => ({kgs:"kg",kilogram:"kg",kilograms:"kg",bags:"bag",units:"unit",unt:"unit",pcs:"pc",pieces:"pc"}[key(x)] || key(x));
  const number = x => Number.isFinite(Number(x)) ? Number(x) : 0;
  const qty = x => number(x).toLocaleString("en-IN",{maximumFractionDigits:6});
  const money = x => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(number(x));
  const today = () => { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"); };
  const dateKey = x => {
    const s=String(x??"");
    let m=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/);
    if(m)return m.slice(1,4).join("-");
    m=s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    return m ? [m[3],m[2],m[1]].join("-") : "";
  };
  const store = () => window.gstStore;
  const managed = () => (store()?.catalog || []).filter(i=>i.inventoryManaged === true);
  const message = s => typeof triggerToast==="function" ? triggerToast(s) : alert(s);
  const btn = "inv-btn";
  let tab="all", page=1, editing=null;

  function isPosted(d) {
    const status=key(d.status);
    return !d.isDeleted && !d.deleted && !d.isCancelled && !["draft","cancelled","canceled","void","voided","deleted"].includes(status);
  }
  function matches(item,line) {
    return key(item.name)===key(line.name) && unitKey(item.unit)===unitKey(line.unit)
      && (!key(item.hsn)||!key(line.hsn)||key(item.hsn)===key(line.hsn));
  }
  function calculateStock(item, s, asOf=today()) {
    const from=dateKey(item.inventoryOpeningDate);
    const moves=[]; let bought=0,sold=0;
    if (!from) return {bought,sold,stock:number(item.inventoryOpeningQty),moves};
    const seen=new Set();
    for (const [type,docs] of [["purchase",s.purchases||[]],["sale",s.invoices||[]]]) {
      for (const d of docs) {
        if(!isPosted(d) || (type==="purchase"&&d.source!=="manual-purchase")) continue;
        const date=dateKey(type==="sale"?d.issueDate:d.date);
        if(!date||date<from||date>asOf||!Array.isArray(d.items)) continue;
        const id=String(d.id||d.invoiceNumber||d.billNo||"");
        if(id&&seen.has(type+":"+id))continue;
        if(id)seen.add(type+":"+id);
        for(const line of d.items) {
          if(!matches(item,line))continue;
          const q=number(line.quantity ?? line.qty);
          if(q<=0)continue;
          if(type==="purchase")bought+=q;else sold+=q;
          moves.push({date,type,ref:d.invoiceNumber||d.billNo||id,quantity:q});
        }
      }
    }
    moves.sort((a,b)=>b.date.localeCompare(a.date));
    const stock=Number((number(item.inventoryOpeningQty)+bought-sold).toFixed(6));
    return {bought,sold,stock,moves};
  }
  function allRows() {
    return managed().map(i=>({...i,...calculateStock(i,store())}));
  }
  function saveCatalog(next) {
    const s=store(), old=s.catalog;
    s.catalog=next;
    try {
      s.saveToStorage();
      const storageKey=typeof GST_STORE_KEY!=="undefined"?GST_STORE_KEY:"gst_billing_data_v3";
      const saved=JSON.parse(localStorage.getItem(storageKey)||"null");
      if(!Array.isArray(saved?.catalog)||JSON.stringify(saved.catalog)!==JSON.stringify(next))
        throw Error("The catalog could not be verified in local storage.");
    } catch(e) {
      s.catalog=old;
      throw e;
    }
  }
  function installStyle() {
    if($("gst-inventory-style"))return;
    const css=document.createElement("style");
    css.id="gst-inventory-style";
    css.textContent=`
      #view-inventory {color:inherit;min-width:0;max-width:100%;font-size:13px}
      #view-inventory .inv-panel {background:var(--color-surface-container-lowest,#fff);border:1px solid var(--color-outline-variant,#dfdbd1);border-radius:14px;padding:16px;min-width:0}
      #view-inventory .inv-toolbar {display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      #view-inventory .inv-btn {border:1px solid var(--color-outline-variant,#dcd8cf);border-radius:8px;padding:8px 12px;font-size:12px;font-weight:600;background:var(--color-surface-container-low,#f7f5f0);color:inherit;cursor:pointer}
      #view-inventory .inv-primary {background:#C9A45C;color:#171717;border-color:#C9A45C}
      #view-inventory .inv-btn:disabled {opacity:.4;cursor:default}
      #view-inventory input,#view-inventory select {width:100%;min-width:0;padding:9px 10px;border:1px solid var(--color-outline-variant,#ddd9d0);border-radius:8px;background:var(--color-surface-container-low,#f7f5f0);color:inherit;box-sizing:border-box}
      #view-inventory .inv-search {flex:1 1 210px;max-width:350px}
      #view-inventory .inv-filter {width:auto;max-width:100%;min-width:110px}
      #view-inventory .inv-scroll {overflow-x:auto;margin-top:15px;max-width:100%}
      #view-inventory table {width:100%;min-width:820px;border-collapse:collapse;text-align:left;font-variant-numeric:tabular-nums}
      #view-inventory th {background:var(--color-surface-container-low,#f4f1e9);font-weight:600;white-space:nowrap}
      #view-inventory th,#view-inventory td {padding:13px 12px;border-bottom:1px solid var(--color-outline-variant,#e7e4dd);vertical-align:middle}
      #view-inventory td {overflow-wrap:anywhere}
      #view-inventory .inv-num {text-align:right;white-space:nowrap}
      #view-inventory .inv-negative {color:#c2413c;font-weight:700}
      #view-inventory .inv-muted {opacity:.7;font-size:12px}
      #view-inventory .inv-formgrid {display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:14px 0}
      #view-inventory label {display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:600}
      #view-inventory .inv-tabs {display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      #view-inventory .inv-group {background:var(--color-surface-container-low,#f4f1e9);font-weight:700}
      #view-inventory .inv-actions {display:flex;gap:5px;flex-wrap:wrap}
      #view-inventory .inv-actions button {padding:6px 8px}
      #view-inventory .inv-bottom {display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:14px}
      #view-inventory [hidden] {display:none!important}
      @media(max-width:620px){#view-inventory .inv-panel{padding:12px}#view-inventory .inv-search{max-width:100%}#view-inventory .inv-filter{flex:1 1 115px}}
    `;
    document.head.appendChild(css);
  }
  function selectRows() {
    const search=key($("inv-search").value),cat=$("inv-cat").value,status=$("inv-stock-filter").value;
    let rows=allRows().filter(r=>
      (!search||key([r.name,r.hsn,r.inventoryCategory,r.unit].join(" ")).includes(search))&&
      (!cat||r.inventoryCategory===cat)&&
      (!status||(status==="positive"&&r.stock>0)||(status==="zero"&&r.stock===0)||(status==="negative"&&r.stock<0)));
    const sort=$("inv-sort").value;
    rows.sort((a,b)=> {
      if(tab==="category") {const c=String(a.inventoryCategory||"Uncategorized").localeCompare(String(b.inventoryCategory||"Uncategorized"));if(c)return c;}
      if(sort==="stock")return a.stock-b.stock;
      return sort==="za"?b.name.localeCompare(a.name):a.name.localeCompare(b.name);
    });
    return rows;
  }
  function updateCategories() {
    const filter=$("inv-cat"), value=filter.value;
    const cats=[...new Set(managed().map(i=>i.inventoryCategory).filter(Boolean))].sort();
    filter.replaceChildren(new Option("All categories",""),...cats.map(c=>new Option(c,c)));
    filter.value=cats.includes(value)?value:"";
  }
  function renderRows() {
    const rows=selectRows(),size=Number($("inv-size").value)||10,maxPage=Math.max(1,Math.ceil(rows.length/size));
    page=Math.max(1,Math.min(page,maxPage));const start=(page-1)*size;
    let group=null;
    $("inv-rows").innerHTML=rows.slice(start,start+size).map(r=>{
      const cat=r.inventoryCategory||"Uncategorized", isGroup=tab==="category"&&group!==cat;
      group=cat;
      const val=r.stock*number(r.inventoryPurchasePrice);
      return (isGroup?`<tr class="inv-group"><td colspan="7">${esc(cat)}</td></tr>`:"")+
       `<tr><td>${esc(r.hsn||"—")}</td><td><strong>${esc(r.name)}</strong><div class="inv-muted">${esc(cat)}</div></td>
       <td class="inv-num">${money(val)}</td><td class="inv-num">${money(r.inventoryPurchasePrice)}</td>
       <td class="inv-num">${money(r.defaultRate)}</td><td class="inv-num ${r.stock<0?"inv-negative":""}">${qty(r.stock)} ${esc(r.unit)}</td>
       <td><div class="inv-actions"><button class="${btn}" data-action="view" data-id="${esc(r.id)}">View</button><button class="${btn}" data-action="edit" data-id="${esc(r.id)}">Edit</button><button class="${btn}" data-action="delete" data-id="${esc(r.id)}">Delete</button></div></td></tr>`;
    }).join("") || '<tr><td colspan="7" style="text-align:center;padding:35px">No inventory items found. Use Add Item to get started.</td></tr>';
    $("inv-count").textContent=rows.length?`${start+1}–${Math.min(start+size,rows.length)} of ${rows.length}`:"0 items";
    $("inv-prev").disabled=page<=1;$("inv-next").disabled=page>=maxPage;
    $("inv-page").textContent=page+" / "+maxPage;
    const all=allRows();
    $("inv-total").textContent=String(all.length);
    $("inv-value").textContent=money(all.reduce((n,i)=>n+i.stock*number(i.inventoryPurchasePrice),0));
    $("inv-low").textContent=String(all.filter(i=>i.stock<0).length);
  }
  function openForm(item=null) {
    editing=item?.id||null;
    const form=$("inv-form");form.reset();form.hidden=false;$("inv-detail").hidden=true;
    $("inv-form-title").textContent=item?"Edit item":"Add inventory item";
    const fields={name:item?.name,hsn:item?.hsn,unit:item?.unit,category:item?.inventoryCategory,
      opening:item?.inventoryOpeningQty??0,date:item?.inventoryOpeningDate||today(),purchase:item?.inventoryPurchasePrice,
      sales:item?.defaultRate,gst:item?.defaultGstRate};
    for(const [k,v] of Object.entries(fields))$("inv-f-"+k).value=v??"";
    const locked=!!item && calculateStock(item,store()).moves.length>0;
    for(const k of ["name","unit","hsn"])$("inv-f-"+k).readOnly=locked;
    $("inv-f-name").focus();form.scrollIntoView({block:"nearest"});
  }
  function saveForm(e) {
    e.preventDefault();
    const val=k=>$("inv-f-"+k).value.trim();
    const name=val("name"),unit=val("unit"),hsn=val("hsn"),cat=val("category"),date=val("date");
    const opening=Number(val("opening")),purchase=Number(val("purchase")),sales=Number(val("sales")),gst=Number(val("gst"));
    if([name,unit,hsn,cat].some(v=>/[<>]/.test(v))){message("Item text cannot contain angle brackets.");return;}
    if(!name||!unit||!date||date>today()||!val("purchase")||!val("sales")||!val("gst")||
       ![opening,purchase,sales,gst].every(Number.isFinite)||opening<0||purchase<0||sales<0||gst<0||gst>100){
      message("Check item details, prices, opening date and GST rate.");return;
    }
    const s=store(),existing=s.catalog.find(i=>i.id===editing);
    if(existing) {
      const old=calculateStock(existing,s);
      if(old.moves.length){const identityChanged=key(name)!==key(existing.name)||unitKey(unit)!==unitKey(existing.unit)||key(hsn)!==key(existing.hsn);
        if(identityChanged){message("Name, unit and HSN cannot be changed for items with linked transactions.");return;}}
    }
    const other=s.catalog.find(i=>i.id!==editing&&key(i.name)===key(name)&&unitKey(i.unit)===unitKey(unit));
    if(other?.inventoryManaged){message("That item and unit already exist.");return;}
    if(other&&!confirm("This item already exists in the invoice catalog. Enable inventory tracking for it?"))return;
    const old=existing||other;
    if(existing&&other){message("Another catalog item already uses this name and unit.");return;}
    const item={...(old||{}),id:old?.id||("inventory-"+(window.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2))),
      name,unit,hsn,defaultRate:sales,defaultGstRate:gst,inventoryManaged:true,inventoryCategory:cat,
      inventoryOpeningQty:opening,inventoryOpeningDate:date,inventoryPurchasePrice:purchase};
    try {
      saveCatalog(old?s.catalog.map(i=>i.id===old.id?item:i):[...s.catalog,item]);
      $("inv-form").hidden=true;editing=null;updateCategories();renderRows();message("Inventory item saved.");
    } catch(err){message(err.message);}
  }
  function detail(id) {
    const item=managed().find(i=>i.id===id);if(!item)return;
    const r=calculateStock(item,store()),panel=$("inv-detail");panel.hidden=false;$("inv-form").hidden=true;
    $("inv-detail-title").textContent=item.name;
    $("inv-detail-summary").textContent=`Opening: ${qty(item.inventoryOpeningQty)} ${item.unit} from ${item.inventoryOpeningDate} · Purchased: ${qty(r.bought)} · Sold: ${qty(r.sold)} · Stock: ${qty(r.stock)}`;
    $("inv-movements").innerHTML=r.moves.map(m=>`<tr><td>${esc(m.date)}</td><td>${esc(m.ref)}</td><td>${m.type==="purchase"?"Purchase":"Sale"}</td><td>${m.type==="purchase"?"+":"−"}${qty(m.quantity)}</td></tr>`).join("")||'<tr><td colspan="4">No matching transactions since opening date.</td></tr>';
    panel.scrollIntoView({block:"nearest"});
  }
  function remove(id) {
    const item=managed().find(i=>i.id===id);if(!item)return;
    if(calculateStock(item,store()).moves.length){message("This item has linked transactions and cannot be deleted.");return;}
    if(!confirm("Remove "+item.name+" from inventory and the invoice catalog?"))return;
    try{saveCatalog(store().catalog.filter(i=>i.id!==id));updateCategories();renderRows();message("Item removed.");}
    catch(e){message(e.message);}
  }
  const headers=["HSN","Item name","Category","Stock value (INR)","Purchase price (INR)","Sales price (INR)","Stock","Unit"];
  const exportData=()=>selectRows().map(r=>[r.hsn,r.name,r.inventoryCategory,Number((r.stock*number(r.inventoryPurchasePrice)).toFixed(2)),number(r.inventoryPurchasePrice),number(r.defaultRate),r.stock,r.unit]);
  function csvCell(value) {let s=String(value??"");if(typeof value==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function exportCsv(){
    const rows=[headers,...exportData()];
    const blob=new Blob(["\ufeff"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="inventory-"+today()+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function exportPdf(){
    const w=window.open("","_blank","width=1000,height=750");
    if(!w){message("Allow pop-ups to print the inventory report.");return;}
    w.document.write(`<!doctype html><html><head><meta charset="UTF-8"><title>Inventory report</title><style>body{font:13px Arial,sans-serif;padding:20px;color:#222}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f0ece3}h1{font-size:20px}@page{size: A4 landscape;margin:12mm}</style></head><body><h1>Inventory report</h1><p>As of ${today()} · Stock valued at entered purchase price</p><table><thead><tr>${headers.map(h=>"<th>"+esc(h)+"</th>").join("")}</tr></thead><tbody>${exportData().map(r=>"<tr>"+r.map(v=>"<td>"+esc(v)+"</td>").join("")+"</tr>").join("")}</tbody></table></body></html>`);
    w.document.close();w.focus();w.print();
  }
  window.renderInventoryView=function(){
    const workspace=document.querySelector("#main-workspace main");
    if(!workspace||!store()||!Array.isArray(store().catalog)){message("Inventory cannot access the GST catalog.");return;}
    installStyle();
    let section=$("view-inventory");
    if(!section){section=document.createElement("section");section.id="view-inventory";section.className="view-container";workspace.appendChild(section);}
    section.classList.remove("hidden");
    tab="all";page=1;editing=null;
    section.innerHTML=`
      <div class="inv-panel">
        <div class="inv-toolbar" style="justify-content:space-between">
          <div><h2 style="font-size:20px;font-weight:700">Inventory</h2><p class="inv-muted">Track items, pricing and recorded stock movements.</p></div>
          <button class="${btn} inv-primary" id="inv-add">+ Add Item</button>
        </div>
        <div class="inv-toolbar" style="margin:15px 0 20px;gap:22px">
          <div><div class="inv-muted">Tracked items</div><strong id="inv-total" style="font-size:19px">0</strong></div>
          <div><div class="inv-muted">Stock value (purchase price)</div><strong id="inv-value" style="font-size:19px">₹0.00</strong></div>
          <div><div class="inv-muted">Negative stock items</div><strong id="inv-low" style="font-size:19px">0</strong></div>
        </div>
        <div class="inv-tabs" style="margin-bottom:12px">
          <button class="${btn} inv-primary" id="inv-all">All Items</button><button class="${btn}" id="inv-category">Category Wise</button>
        </div>
        <div class="inv-toolbar">
          <input id="inv-search" class="inv-search" type="search" placeholder="Search item, HSN or category" aria-label="Search inventory">
          <select class="inv-filter" id="inv-sort" aria-label="Sort"><option value="az">Item name A–Z</option><option value="za">Item name Z–A</option><option value="stock">Lowest stock</option></select>
          <select class="inv-filter" id="inv-cat" aria-label="Category"><option value="">All categories</option></select>
          <select class="inv-filter" id="inv-stock-filter" aria-label="Stock filter"><option value="">All stock</option><option value="positive">In stock</option><option value="zero">Zero stock</option><option value="negative">Negative stock</option></select>
          <button class="${btn}" id="inv-pdf">PDF / Print</button><button class="${btn}" id="inv-csv">Excel CSV</button>
        </div>
        <div class="inv-scroll"><table><thead><tr><th>HSN</th><th>Item</th><th class="inv-num">Stock value</th><th class="inv-num">Purchase price</th><th class="inv-num">Sales price</th><th class="inv-num">Stock in hand</th><th>Actions</th></tr></thead><tbody id="inv-rows"></tbody></table></div>
        <div class="inv-bottom"><div class="inv-toolbar"><span>Rows per page</span><select id="inv-size" class="inv-filter" aria-label="Rows per page"><option>10</option><option>25</option><option>50</option></select><span id="inv-count"></span></div><div class="inv-toolbar"><button class="${btn}" id="inv-prev">Previous</button><span id="inv-page"></span><button class="${btn}" id="inv-next">Next</button></div></div>
        <p class="inv-muted" style="margin-top:12px">Stock = opening quantity + matching purchase bills − matching posted invoices, from the opening date. Negative stock indicates a shortage or missing purchase records.</p>
      </div>
      <form id="inv-form" class="inv-panel" style="margin-top:14px" hidden>
        <div class="inv-toolbar" style="justify-content:space-between"><h3 id="inv-form-title" style="font-weight:700;font-size:17px">Add item</h3><button type="button" class="${btn}" id="inv-cancel">Cancel</button></div>
        <div class="inv-formgrid">
          <label>Item name<input id="inv-f-name" required placeholder="Enter item name"></label>
          <label>HSN / SAC<input id="inv-f-hsn" placeholder="HSN / SAC"></label>
          <label>Category<input id="inv-f-category" placeholder="Category"></label>
          <label>Unit<input id="inv-f-unit" required placeholder="e.g. KGS or BAG"></label>
          <label>Opening quantity<input id="inv-f-opening" type="number" min="0" step="any" required value="0"></label>
          <label>Opening date (start of day)<input id="inv-f-date" type="date" required max="${today()}"></label>
          <label>Purchase price (INR)<input id="inv-f-purchase" type="number" min="0" step="any" required></label>
          <label>Sales price (INR)<input id="inv-f-sales" type="number" min="0" step="any" required></label>
          <label>GST rate (%)<input id="inv-f-gst" type="number" min="0" max="100" step="any" required placeholder="Enter applicable rate"></label>
        </div>
        <p class="inv-muted">Enter opening stock as of the beginning of the opening date; saved bills from that date onward will affect it.</p>
        <button type="submit" class="${btn} inv-primary" style="margin-top:12px">Save Item</button>
      </form>
      <div id="inv-detail" class="inv-panel" style="margin-top:14px" hidden>
        <div class="inv-toolbar" style="justify-content:space-between"><h3 id="inv-detail-title" style="font-weight:700;font-size:17px"></h3><button class="${btn}" id="inv-detail-close">Close</button></div>
        <p id="inv-detail-summary" style="margin:12px 0"></p>
        <div class="inv-scroll"><table><thead><tr><th>Date</th><th>Document</th><th>Movement</th><th>Quantity</th></tr></thead><tbody id="inv-movements"></tbody></table></div>
      </div>`;
    $("inv-add").onclick=()=>openForm();
    $("inv-cancel").onclick=()=>{$("inv-form").hidden=true;editing=null;};
    $("inv-detail-close").onclick=()=>{$("inv-detail").hidden=true;};
    $("inv-form").onsubmit=saveForm;
    for(const id of ["inv-search","inv-sort","inv-cat","inv-stock-filter","inv-size"]){
      $(id).addEventListener(id==="inv-search"?"input":"change",()=>{page=1;renderRows();});
    }
    for(const [id,t] of [["inv-all","all"],["inv-category","category"]])$(id).onclick=()=>{
      tab=t;page=1;$("inv-all").classList.toggle("inv-primary",t==="all");$("inv-category").classList.toggle("inv-primary",t==="category");renderRows();
    };
    $("inv-prev").onclick=()=>{page--;renderRows();};$("inv-next").onclick=()=>{page++;renderRows();};
    $("inv-rows").onclick=e=>{const b=e.target.closest("button[data-action]");if(!b)return;const item=managed().find(i=>i.id===b.dataset.id);if(!item)return;if(b.dataset.action==="edit")openForm(item);else if(b.dataset.action==="view")detail(item.id);else remove(item.id);};
    $("inv-csv").onclick=exportCsv;$("inv-pdf").onclick=exportPdf;
    updateCategories();renderRows();
  };
  window.gstInventory={calculateStock};
})();



