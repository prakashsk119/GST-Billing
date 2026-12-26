(function () {
    "use strict";

    const byId = id => document.getElementById(id);
    const money = n => "₹" + Number(n || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
    const field = "w-full min-w-0 p-2 rounded-lg border border-outline-variant/40 bg-surface-container-low text-sm text-on-surface";
    const btn = "px-4 py-2 rounded-lg border border-outline-variant/40 font-semibold text-sm";
    let editId = null;

    function toast(message) {
        if (typeof triggerToast === "function") triggerToast(message);
        else alert(message);
    }

    function getStore() {
        const store = window.gstStore;
        if (!store || typeof store.saveToStorage !== "function")
            throw Error("GST store is not available.");
        if (!Array.isArray(store.purchases)) store.purchases = [];
        return store;
    }

    function addRow(item = {}) {
        const row = document.createElement("tr");
        row.className = "border-b border-outline-variant/20";
        row.innerHTML = [
            ["name", "text", "Item name", ""],
            ["hsn", "text", "HSN", ""],
            ["quantity", "number", "Qty", 'min="0.000001" step="any"'],
            ["unit", "text", "Unit", ""],
            ["rate", "number", "Rate", 'min="0" step="any"'],
            ["discount", "number", "Discount ₹", 'min="0" step="0.01"']
        ].map(([k,t,ph,attrs]) =>
            `<td class="p-2"><input data-p="${k}" type="${t}" placeholder="${ph}" ${attrs} class="${field}" ${["name","quantity","unit","rate"].includes(k) ? "required" : ""}></td>`
        ).join("") + '<td class="p-2 text-right font-semibold" data-p-total>₹0.00</td><td class="p-2"><button type="button" data-remove class="text-red-600 font-bold">×</button></td>';
        for (const input of row.querySelectorAll("input"))
            input.value = item[input.dataset.p] ?? "";
        row.querySelector("[data-remove]").onclick = () => {
            row.remove();
            if (!byId("purchase-items").children.length) addRow();
            calculate();
        };
        byId("purchase-items").appendChild(row);
        calculate();
    }

    function getItems(validate = false) {
        return Array.from(byId("purchase-items").rows).map(row => {
            let item = {};
            row.querySelectorAll("input").forEach(input => {
                item[input.dataset.p] = input.type === "number"
                    ? Number(input.value || 0) : input.value.trim();
            });
            const gross = item.quantity * item.rate;
            if (validate && (!item.name || !item.unit || item.quantity <= 0 ||
                item.rate < 0 || item.discount < 0 || item.discount > gross))
                throw Error("Check item name, quantity, unit, rate and discount.");
            item.taxableAmount = round(gross - item.discount);
            row.querySelector("[data-p-total]").textContent = money(item.taxableAmount);
            return item;
        });
    }

    function calculate(validate = false) {
        const items = getItems(validate);
        const taxableAmount = round(items.reduce((s,i) => s + i.taxableAmount, 0));
        const num = id => Number(byId(id).value || 0);
        const cgst = num("purchase-cgst"), sgst = num("purchase-sgst");
        const igst = num("purchase-igst"), cess = num("purchase-cess");
        const adjustment = num("purchase-adjustment"), paidAmount = num("purchase-paid");
        const amount = round(taxableAmount + cgst + sgst + igst + cess + adjustment);
        const balanceDue = round(amount - paidAmount);
        if (validate && (![amount, paidAmount, cgst, sgst, igst, cess, adjustment].every(Number.isFinite)
            || [cgst,sgst,igst,cess,paidAmount].some(n => n < 0) || amount <= 0 || paidAmount > amount))
            throw Error("Check the total, taxes and amount paid against the supplier bill.");
        byId("purchase-taxable").textContent = money(taxableAmount);
        byId("purchase-total").textContent = money(amount);
        byId("purchase-due").textContent = money(balanceDue);
        return {items,taxableAmount,cgst,sgst,igst,cess,adjustment,amount,paidAmount,balanceDue};
    }

    function renderList() {
        const body = byId("purchase-table-body");
        body.replaceChildren();
        // Only show purchase bills entered through this module. Legacy records stay untouched.
        const bills = getStore().purchases.filter(p => p.source === "manual-purchase");
        for (const p of bills) {
            const tr = document.createElement("tr");
            for (const value of [p.date,p.billNo,p.vendor,p.gstin || "—",money(p.amount),money(p.balanceDue),p.paymentStatus]) {
                const td = document.createElement("td");
                td.className = "p-3 border-b border-outline-variant/20";
                td.textContent = value;
                tr.appendChild(td);
            }
            const td = document.createElement("td");
            td.className = "p-3";
            const button = document.createElement("button");
            button.type = "button"; button.className = btn; button.textContent = "Edit";
            button.onclick = () => openForm(p);
            td.appendChild(button); tr.appendChild(td); body.appendChild(tr);
        }
        byId("purchase-empty").hidden = bills.length > 0;
    }

    function openForm(p = null) {
        editId = p?.id || null;
        byId("purchase-form").reset();
        byId("purchase-form").classList.remove("hidden");
        for (const [id,key] of Object.entries({
            "purchase-vendor":"vendor","purchase-gstin":"gstin",
            "purchase-address":"address","purchase-no":"billNo","purchase-date":"date",
            "purchase-due-date":"dueDate","purchase-cgst":"cgst","purchase-sgst":"sgst",
            "purchase-igst":"igst","purchase-cess":"cess","purchase-adjustment":"adjustment",
            "purchase-paid":"paidAmount","purchase-notes":"notes"
        })) byId(id).value = p?.[key] ?? "";
        byId("purchase-items").replaceChildren();
        (p?.items?.length ? p.items : [{}]).forEach(addRow);
        byId("purchase-form-title").textContent = editId ? "Edit Purchase Bill" : "Enter Supplier Bill";
        calculate();
    }

    function saveBill(event) {
        event.preventDefault();
        try {
            const store = getStore(), val = id => byId(id).value.trim();
            const vendor = val("purchase-vendor"), gstin = val("purchase-gstin").toUpperCase();
            const billNo = val("purchase-no"), date = val("purchase-date");
            if (!vendor || !billNo || !date) throw Error("Enter supplier, bill number and bill date.");
            if (gstin && gstin !== "URP" && !/^[A-Z0-9]{15}$/.test(gstin))
                throw Error("Check supplier GSTIN (15 characters), or leave blank if not supplied.");
            const match = p => (gstin && gstin !== "URP")
                ? String(p.gstin || "").toUpperCase() === gstin
                : String(p.vendor || "").trim().toLowerCase() === vendor.toLowerCase();
            const fy = d => Number(d.slice(0,4)) - (Number(d.slice(5,7)) < 4 ? 1 : 0);
            if (store.purchases.some(p => p.id !== editId && match(p) &&
                String(p.billNo || "").toLowerCase() === billNo.toLowerCase() &&
                fy(String(p.date || "")) === fy(date)))
                throw Error("A bill with this supplier and bill number already exists in this financial year.");
            const totals = calculate(true);
            const entry = {
                id: editId || ("pur-manual-" + (window.crypto?.randomUUID?.() || Date.now())),
                source: "manual-purchase", vendor, gstin, billNo, date,
                address: val("purchase-address"), dueDate: val("purchase-due-date"),
                notes: val("purchase-notes"), ...totals,
                paymentStatus: totals.balanceDue === 0 ? "PAID" : totals.paidAmount > 0 ? "PARTIAL" : "UNPAID",
                itc: 0, status: "Pending ITC review"
            };
            const old = store.purchases.slice();
            const index = store.purchases.findIndex(p => p.id === editId);
            if (index >= 0) store.purchases[index] = entry; else store.purchases.unshift(entry);
            try {
                store.saveToStorage();
                const key = typeof GST_STORE_KEY !== "undefined" ? GST_STORE_KEY : "gst_billing_data_v3";
                const saved = JSON.parse(localStorage.getItem(key) || "{}");
                if (!saved.purchases?.some(p => p.id === entry.id &&
                    JSON.stringify(p) === JSON.stringify(entry))) throw Error("Local storage did not confirm the save.");
            } catch (error) { store.purchases = old; throw error; }
            byId("purchase-form").classList.add("hidden");
            editId = null; renderList();
            toast("Purchase bill saved locally.");
        } catch (error) { toast(error.message); }
    }

    window.renderPurchaseBills = function () {
        let section = byId("view-purchases");
        if (!section) {
            const main = document.querySelector("#main-workspace main");
            if (!main) { toast("Purchase workspace not found."); return; }
            section = document.createElement("section");
            section.id = "view-purchases";
            section.className = "view-container flex flex-col gap-4 pb-24 w-full min-w-0";
            const input = (id,label,type="text",required=false,attrs="") =>
                `<label class="block text-xs font-semibold">${label}<input id="${id}" type="${type}" class="${field} mt-2" ${required?"required":""} ${attrs}></label>`;
            section.innerHTML = `
                <div class="flex justify-between items-center gap-3">
                  <h1 class="text-xl font-bold">Purchase Bills</h1>
                  <button type="button" id="purchase-new" class="${btn}" style="background:#c6a45c;color:#191919">+ Add Purchase Bill</button>
                </div>
                <form id="purchase-form" class="hidden p-5 rounded-xl border border-outline-variant/30 bg-surface-container-lowest space-y-5">
                  <h2 id="purchase-form-title" class="font-bold text-lg">Enter Supplier Bill</h2>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    ${input("purchase-vendor","Supplier Name","text",true)}
                    ${input("purchase-gstin","Supplier GSTIN")}
                    ${input("purchase-no","Supplier Invoice Number","text",true)}
                    ${input("purchase-date","Invoice Date","date",true)}
                    ${input("purchase-due-date","Due Date","date")}
                    ${input("purchase-address","Supplier Address")}
                  </div>
                  <div class="flex items-center justify-between">
                    <h3 class="font-bold">Item Details</h3>
                    <button type="button" id="purchase-add-item" class="${btn}">+ Add Item</button>
                  </div>
                  <div class="overflow-x-auto"><table class="w-full min-w-[850px] text-sm">
                    <thead class="bg-surface-container-low"><tr>
                    ${["Item","HSN","Qty","Unit","Rate","Discount ₹","Taxable Amount",""].map(t=>`<th class="p-2 text-left">${t}</th>`).join("")}
                    </tr></thead><tbody id="purchase-items"></tbody>
                  </table></div>
                  <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                    ${input("purchase-cgst","CGST amount (₹)","number",false,'step="0.01" min="0"')}
                    ${input("purchase-sgst","SGST amount (₹)","number",false,'step="0.01" min="0"')}
                    ${input("purchase-igst","IGST amount (₹)","number",false,'step="0.01" min="0"')}
                    ${input("purchase-cess","Cess amount (₹)","number",false,'step="0.01" min="0"')}
                    ${input("purchase-adjustment","Other charges / round-off (₹)","number",false,'step="0.01"')}
                    ${input("purchase-paid","Already Paid (₹)","number",false,'step="0.01" min="0"')}
                  </div>
                  ${input("purchase-notes","Notes / Reference")}
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3 bg-surface-container-low rounded-lg p-4">
                    <div>Taxable Amount<br><strong id="purchase-taxable">₹0.00</strong></div>
                    <div>Invoice Total<br><strong id="purchase-total">₹0.00</strong></div>
                    <div>Balance Due<br><strong id="purchase-due">₹0.00</strong></div>
                  </div>
                  <div class="flex justify-end gap-3">
                    <button type="button" id="purchase-cancel" class="${btn}">Cancel</button>
                    <button type="submit" class="${btn}" style="background:#c6a45c;color:#191919">Save Purchase Bill</button>
                  </div>
                </form>
                <div class="rounded-xl border border-outline-variant/30 bg-surface-container-lowest overflow-x-auto">
                  <table class="w-full min-w-[800px] text-sm">
                    <thead class="bg-surface-container-low"><tr>
                    ${["Date","Bill No.","Supplier","GSTIN","Total","Due","Payment","Action"].map(t=>`<th class="p-3 text-left">${t}</th>`).join("")}
                    </tr></thead><tbody id="purchase-table-body"></tbody>
                  </table>
                  <p id="purchase-empty" class="p-6 text-center text-on-surface-variant">No manually entered purchase bills yet.</p>
                </div>`;
            main.appendChild(section);
            byId("purchase-new").onclick = () => openForm();
            byId("purchase-add-item").onclick = () => addRow();
            byId("purchase-cancel").onclick = () => {
                byId("purchase-form").classList.add("hidden"); editId = null;
            };
            byId("purchase-form").addEventListener("input", () => calculate());
            byId("purchase-form").addEventListener("submit", saveBill);
        }
        section.classList.remove("hidden");
        const header = byId("header-view-title");
        if (header) header.textContent = "Purchase Bills";
        renderList();
    };
})();



