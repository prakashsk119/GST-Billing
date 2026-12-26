/* SASMITH TRADERS - independent A4 invoice PDF layout.
   Load after html2pdf.bundle.min.js. No dashboard CSS required. */
(function () {
  'use strict';

  const CSS = `
  .sss-pdf, .sss-pdf * { box-sizing:border-box; }
  .sss-pdf { width:558pt; background:#fff; color:#000; font:8.5pt/1.23 Arial,sans-serif; text-align:left; padding:0; margin:0; }
  .sss-pdf p, .sss-pdf h1, .sss-pdf h2, .sss-pdf h3 { margin:0; padding:0; color:#000; font-family:Arial,sans-serif; }
  .sss-pdf .sss-heading { height:55pt; position:relative; text-align:center; padding-top:18pt; }
  .sss-pdf .sss-thanks-top { font-size:7pt; font-style:italic; }
  .sss-pdf .sss-copy { position:absolute; right:5pt; top:32pt; font-size:7pt; font-style:italic; }
  .sss-pdf h1 { font-size:12pt; line-height:1.1; font-weight:bold; margin-top:8pt; }
  .sss-pdf .sss-sheet { border:1.3pt solid #000; }
  .sss-pdf .sss-top { display:grid; grid-template-columns:1fr 1fr; min-height:118pt; border-bottom:.8pt solid #000; }
  .sss-pdf .sss-seller { display:flex; align-items:flex-start; gap:7pt; padding:5pt 5pt 4pt 2pt; border-right:.8pt solid #000; }
  .sss-pdf .sss-logo { width:59pt; height:59pt; flex:none; object-fit:contain; }
  .sss-pdf .sss-info { min-width:0; flex:1; overflow-wrap:anywhere; }
  .sss-pdf h2 { font-weight:bold; font-size:12pt; line-height:1.1; margin:3pt 0 5pt; }
  .sss-pdf .sss-info p, .sss-pdf .sss-party-body p { margin:0 0 4pt; line-height:1.25; }
  .sss-pdf .sss-state { border:.65pt solid #000; border-radius:2pt; padding:0 3pt; display:inline-block; margin-left:5pt; white-space:nowrap; font-size:8pt; }
  .sss-pdf .sss-meta { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-content:start; text-align:center; }
  .sss-pdf .sss-meta > div { padding:3pt 2pt; min-width:0; overflow-wrap:anywhere; }
  .sss-pdf .sss-meta > div:nth-child(-n+3) { border-bottom:.8pt solid #000; }
  .sss-pdf .sss-meta strong { display:block; font-size:8.5pt; line-height:1.2; }
  .sss-pdf .sss-parties { display:grid; grid-template-columns:1fr 1fr; min-height:118pt; border-bottom:.8pt solid #000; }
  .sss-pdf .sss-parties > div:first-child { border-right:.8pt solid #000; }
  .sss-pdf .sss-party-title { font-size:8.5pt; font-weight:bold; padding:3pt 3pt; border-bottom:.8pt solid #000; }
  .sss-pdf .sss-party-body { padding:7pt 6pt 3pt; overflow-wrap:anywhere; }
  .sss-pdf table { border-collapse:collapse; width:100%; table-layout:fixed; margin:0; font:7.1pt/1.15 Arial,sans-serif; color:#000; }
  .sss-pdf th, .sss-pdf td { padding:2.2pt 1.2pt; border-right:.45pt solid #bbb; text-align:center; vertical-align:middle; overflow-wrap:anywhere; }
  .sss-pdf th:last-child, .sss-pdf td:last-child { border-right:0; }
  .sss-pdf thead th { background:#d3e7f9; font-weight:bold; font-size:7.5pt; }
  .sss-pdf thead tr:first-child th[colspan] { border-bottom:.45pt solid #a4a4a4; }
  .sss-pdf thead { border-bottom:.8pt solid #000; }
  .sss-pdf .sss-line { border-bottom:.65pt solid #000; }
  .sss-pdf .sss-product { text-align:left; font-weight:bold; padding-left:2pt; }
  .sss-pdf .sss-taxable { background:#d3e7f9; }
  .sss-pdf .sss-summary td { text-align:right; padding:1.4pt 2pt; }
  .sss-pdf .sss-summary td:last-child { font-weight:bold; }
  .sss-pdf .sss-words { border-top:1pt solid #000; border-bottom:1pt solid #000; display:grid; grid-template-columns:83% 17%; min-height:21pt; font-size:7.5pt; }
  .sss-pdf .sss-words > div { padding:5pt 4pt; }
  .sss-pdf .sss-words > div:first-child { display:flex; justify-content:space-between; align-items:center; gap:5pt; }
  .sss-pdf .sss-words > div:last-child { border-left:.8pt solid #000; text-align:right; font-weight:bold; }
  .sss-pdf .sss-footer { display:grid; grid-template-columns:54% 46%; min-height:109pt; }
  .sss-pdf .sss-bank { padding:6pt 4pt 5pt 14pt; border-right:.8pt solid #000; }
  .sss-pdf .sss-bank h3 { font-size:8pt; color:#1266b2; font-weight:bold; margin-bottom:4pt; }
  .sss-pdf .sss-bank > div { display:flex; justify-content:space-between; gap:6pt; margin-bottom:4pt; overflow-wrap:anywhere; }
  .sss-pdf .sss-sign { padding:5pt 3pt 4pt; text-align:center; display:flex; flex-direction:column; align-items:center; }
  .sss-pdf .sss-sign p { font-size:8pt; }
  .sss-pdf .sss-sign h3 { font-size:10pt; font-weight:bold; }
  .sss-pdf .sss-sign-space { height:66pt; flex:1; display:flex; align-items:center; justify-content:center; }
  .sss-pdf .sss-sign img { object-fit:contain; width:95pt; max-height:60pt; }
  .sss-pdf .sss-terms { border-top:.8pt solid #000; min-height:31pt; padding:4pt 5pt; font-size:7pt; overflow-wrap:anywhere; }
  .sss-pdf .sss-terms p { margin-top:4pt; }
  .sss-pdf .sss-thanks-bottom { text-align:center; font-size:7pt; font-style:italic; padding:7pt 0 0; }
  .sss-pdf tr, .sss-pdf .sss-top, .sss-pdf .sss-parties, .sss-pdf .sss-footer { break-inside:avoid; }
  `;

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const amount = v => Number(v ?? 0).toLocaleString('en-IN', {minimumFractionDigits:2,maximumFractionDigits:2});
  const percent = n => Number(n ?? 0).toFixed(2) + '%';
  const date = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('-') : (d || '');
  const safeImage = value => typeof value === 'string' && /^(data:image\/(png|jpeg|jpg|webp);base64,|https?:\/\/|blob:|\.?\/?assets\/|\.?\/?js\/assets\/)/i.test(value) ? value : '';
  const titleCase = s => String(s || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  function createPage(inv, seller, items, offset, last, pageNo, pages) {
    const same = String(inv.stateCode ?? '') === String(seller.stateCode ?? '');
    const state = String(inv.placeOfSupply || '').replace(/^\d+\s*-\s*/, '');
    const domLogo = document.querySelector('img[data-company-logo]')?.getAttribute('src');
    const logo = [seller.logo, seller.logoUrl, seller.logoData, seller.logoDataUrl, domLogo].map(safeImage).find(Boolean) || 'assets/sasmith-logo.jpg';
    const signature = [seller.signatureData, seller.signatureUrl, seller.signature].map(safeImage).find(Boolean);
    const cols = [5.3,34.7,7.7,4,4,5,6.8,4.6,6.8,4.1,6.8,10.2];
    const rupees = v => '₹ ' + amount(v);
    const val = (label, v) => `<div>${esc(label)}<strong>${esc(v || '-')}</strong></div>`;
    const row = (item,i) => `<tr class="sss-line"><td>${offset+i+1}</td><td class="sss-product">${esc(item.name)}</td><td>${esc(item.hsn)}</td><td>${esc(item.quantity)}</td><td>${esc(item.unit)}</td><td>${amount(item.rate)}</td><td class="sss-taxable">${amount(item.taxableAmount)}</td><td>${percent(same?item.cgstRate:item.igstRate)}</td><td>${amount(same?item.cgstAmount:item.igstAmount)}</td><td>${same?percent(item.sgstRate):'—'}</td><td>${same?amount(item.sgstAmount):'—'}</td><td><b>${rupees(item.total)}</b></td></tr>`;
    const summary = (label,v) => `<tr class="sss-summary">${cols.map((_,i) => `<td class="${i===6?'sss-taxable':''}">${i===1?esc(label):i===11?rupees(v):''}</td>`).join('')}</tr>`;
    const words = inv.amountInWords || (typeof window.numberToWordsINR === 'function' ? window.numberToWordsINR(inv.grandTotal) : '');
    const page = document.createElement('div');
    page.className = 'sss-pdf';
    page.innerHTML = `
      <div class="sss-heading">
        <div class="sss-thanks-top">Thank-you for doing business with us</div>
        <div class="sss-copy">${esc(titleCase(inv.docCategory || 'Original For Recipient'))}${pages>1?' · '+pageNo+'/'+pages:''}</div>
        <h1>${esc(inv.docType || 'TAX INVOICE')}</h1>
      </div>
      <div class="sss-sheet">
        <div class="sss-top">
          <div class="sss-seller">
            <img class="sss-logo" src="${esc(logo)}" alt="Company logo">
            <div class="sss-info">
              <h2>${esc(seller.companyName || seller.tradeName)}</h2>
              <p>${esc(seller.address)}</p><p>${esc(seller.email)}</p>
              <p>GSTIN : <b>${esc(seller.gstin)}</b> <span class="sss-state">State Code : ${esc(seller.stateCode)}</span></p>
              <p>PAN : <b>${esc(seller.pan)}</b></p>
              <p>Mobile Number : ${esc(seller.phone)}</p>
            </div>
          </div>
          <div class="sss-meta">
            ${val('Invoice Number',inv.invoiceNumber)}
            ${val('Invoice Date',date(inv.issueDate))}
            ${val('Reverse Charge',inv.reverseCharge)}
            ${val('Vehicle Number',inv.vehicleNumber)}
            ${val('Transportation Mode',inv.transportMode)}
            ${val('Sales Person',inv.salesPerson)}
          </div>
        </div>
        <div class="sss-parties">
          <div><div class="sss-party-title">Details of Receiver | Billed to</div>
            <div class="sss-party-body">
              <p>Name: <b>${esc(inv.customerName)}</b></p>
              <p>Address: ${esc(inv.customerAddress)}</p>
              <p>Mobile: ${esc(inv.customerPhone)}</p>
              <p>GSTIN: ${esc(inv.customerGstin || 'URP')} <span class="sss-state">State Code : ${esc(inv.stateCode)}</span></p>
              <p>State: ${esc(state)}</p>
            </div></div>
          <div><div class="sss-party-title">Details of Consignee | Shipped to</div>
            <div class="sss-party-body">
              <p>Name: <b>${esc(inv.consigneeName || inv.customerName)}</b></p>
              <p>Address: ${esc(inv.shippingAddress || inv.consigneeAddress || inv.customerAddress)}</p>
              <p>State: ${esc(inv.consigneeState || state)}</p>
            </div></div>
        </div>
        <table class="sss-items">
          <colgroup>${cols.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>
          <thead><tr>
            <th rowspan="2">Sr.<br>No.</th><th rowspan="2">Name of Product</th><th rowspan="2">HSN/SAC</th><th rowspan="2">QTY</th><th rowspan="2">Unit</th><th rowspan="2">Rate</th><th rowspan="2">Taxable<br>Value</th><th colspan="2">${same?'CGST':'IGST'}</th><th colspan="2">${same?'SGST':'—'}</th><th rowspan="2">Total</th>
          </tr><tr><th>Rate</th><th>Amount</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            ${items.map(row).join('')}
            <tr class="sss-filler">${cols.map((_,i)=>`<td class="${i===6?'sss-taxable':''}"></td>`).join('')}</tr>
            ${last ? summary('Taxable Amount',inv.taxableSubtotal) + summary('TOTAL',inv.grandTotal) + summary('Balance Due',inv.dueAmount ?? inv.grandTotal) : ''}
          </tbody>
        </table>
        ${last ? `
        <div class="sss-words"><div><span><b>Total Amount in words :-</b> ${esc(words)}</span><b>Total</b></div><div>${rupees(inv.grandTotal)}</div></div>
        <div class="sss-footer">
          <div class="sss-bank"><h3>▥ Bank and Payment Details</h3>
            ${[['Account Name',seller.accountName||seller.companyName],['Account No.',seller.accountNumber],['IFSC Code',seller.ifsc],['Bank Name',seller.bankName],['Branch Name',seller.branch]].map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
          </div>
          <div class="sss-sign"><p>Certified that the particulars given above are true and correct</p><h3>For, ${esc(seller.companyName)}</h3><div class="sss-sign-space">${signature?`<img src="${esc(signature)}" alt="Authorised signature">`:''}</div><p>Authorised Signatory</p></div>
        </div>
        <div class="sss-terms"><b>Terms And Conditions</b><p>${esc(inv.terms || '').replace(/\\n|\n/g,' ')}</p></div>
        ` : '<div class="sss-terms">Continued on next page</div>'}
      </div>
      <div class="sss-thanks-bottom">Thank you for your business</div>
    `;
    return page;
  }

  function addStyle() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.append(style);
    return style;
  }

  function fit(page) {
    const filler = page.querySelector('.sss-filler');
    if (!filler) return;
    filler.style.height = '0px';
    // Reference bottom of bordered document is about 765pt from page top.
    const sheet = page.querySelector('.sss-sheet');
    const target = 765 * 96 / 72;
    const bottom = sheet.getBoundingClientRect().bottom - page.getBoundingClientRect().top;
    filler.style.height = Math.max(0, target - bottom) + 'px';
  }

  async function download(inv) {
    if (!inv) throw new Error('Invoice not found');
    if (!window.html2pdf) throw new Error('html2pdf library is not loaded');
    const seller = window.gstStore?.seller || {};
    const style = addStyle();
    const staging = document.createElement('div');
    staging.style.cssText = 'position:fixed;left:0;top:0;width:558pt;background:white;overflow:visible;pointer-events:none;z-index:-10000;';
    document.body.append(staging);
    try {
      const items = Array.isArray(inv.items) ? inv.items : [];
      const chunks = [];
      for(let i=0;i<items.length;i+=10) chunks.push(items.slice(i,i+10));
      if(!chunks.length) chunks.push([]);
      let pdf = null, offset = 0;
      const options = {
        margin:[0,6.5,0,6.5],
        filename:String(inv.invoiceNumber || 'invoice').replace(/[\\/]/g,'-')+'.pdf',
        image:{type:'jpeg',quality:1},
        html2canvas:{
          scale:3,useCORS:true,backgroundColor:'#ffffff',
          windowWidth:Math.max(window.innerWidth,800),
          windowHeight:Math.max(window.innerHeight,1200),
          scrollX:0,scrollY:0,
          onclone(doc){
            for(const node of [doc.documentElement,doc.body]){
              node.style.setProperty('overflow','visible','important');
            }
            const container=doc.querySelector('.html2pdf__container');
            if(container)Object.assign(container.style,{
              left:'0px',right:'auto',top:'0px',margin:'0px',overflow:'visible'
            });
          }
        },
        jsPDF:{unit:'mm',format:'a4',orientation:'portrait',compress:true},
        pagebreak:{mode:[]}
      };
      for(let i=0;i<chunks.length;i++) {
        const page = createPage(inv,seller,chunks[i],offset,i===chunks.length-1,i+1,chunks.length);
        staging.replaceChildren(page);
        await document.fonts.ready;
        await Promise.all([...page.querySelectorAll('img')].map(async img=>{
          try { await img.decode(); }
          catch { img.style.display='none'; }
        }));
        fit(page);
        const rect = page.getBoundingClientRect();
        if (rect.height > 1100 && chunks[i].length>1) {
          // Split long item descriptions instead of shrinking text or clipping.
          const half = Math.ceil(chunks[i].length/2);
          chunks.splice(i,1,chunks[i].slice(0,half),chunks[i].slice(half));
          // Rebuild earlier pages with consistent page numbering if necessary.
          i=-1; offset=0; pdf=null; continue;
        }
        if(rect.height>1100) throw new Error('Invoice content is too long to fit an A4 page. Shorten unusually long fields or terms.');
        let worker = window.html2pdf().set(options).from(page).toContainer();
        const capture = await worker.get('container');
        Object.assign(capture.style,{
          left:'0px',right:'auto',top:'0px',margin:'0px',overflow:'visible'
        });
        worker = worker.toCanvas();
        const canvas = await worker.get('canvas');
        if(!pdf) {
          pdf = await worker.toPdf().get('pdf');
          if(pdf.internal.getNumberOfPages()!==1) throw new Error('Unexpected PDF page break.');
        } else {
          pdf.addPage('a4','portrait');
          const width=pdf.internal.pageSize.getWidth()-13;
          const height=canvas.height/canvas.width*width;
          pdf.addImage(canvas.toDataURL('image/jpeg',1),'JPEG',6.5,0,width,height);
        }
        offset += chunks[i].length;
      }
      pdf.save(options.filename);
    } finally {
      staging.remove();
      style.remove();
    }
  }

  // Expose a testable layout as well as the production downloader.
  window.GSTInvoicePDF = { download, createPage, fit, addStyle };
})();



