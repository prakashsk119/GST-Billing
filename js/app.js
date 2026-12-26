// GST Billing Platform - Application Controller & Dynamic Router

let currentView = 'dashboard';
let activeCreateInvoiceItems = [];
let activeCreateQuotationItems = [];
let chartMode = 'monthly'; // 'monthly' | 'quarterly'

// Dropdown Toggle for Sidebar Sales Menu
function toggleSalesDropdown(forceState = null) {
  const menu = document.getElementById('sales-dropdown-menu');
  const chevron = document.getElementById('sales-dropdown-chevron');
  if (!menu) return;
  const isHidden = menu.classList.contains('hidden');
  const shouldOpen = forceState !== null ? forceState : isHidden;
  if (shouldOpen) {
    menu.classList.remove('hidden');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
  } else {
    menu.classList.add('hidden');
    if (chevron) chevron.style.transform = 'rotate(-90deg)';
  }
}
window.toggleSalesDropdown = toggleSalesDropdown;

// Navigation & Router
function navigateTo(view, param = null) {
  if (view !== 'login' && !gstAuthSession) { view = 'login'; param = 'LOGIN_OTP'; }
  const salesViews = ['invoices', 'quotations', 'payment-receipts', 'refund-vouchers', 'tds-vouchers', 'proforma', 'delivery-challans', 'ewaybills', 'ledgers', 'create', 'create-quotation', 'create-proforma', 'create-delivery-challan'];
  if (salesViews.includes(view)) {
    toggleSalesDropdown(true);
  }
// Remember the current page
try {
    if (view !== 'login') {
        sessionStorage.setItem('gst_last_page', view);
    } else {
        sessionStorage.removeItem('gst_last_page');
    }
} catch (error) {
    console.warn('Page memory unavailable');
}
  closeMobileMenu();

  // Handle Full-Bleed Login View vs Dashboard Chrome
  const sidebar = document.getElementById('app-sidebar');
  const header = document.getElementById('app-header');
  const workspace = document.getElementById('main-workspace');

  if (view === 'login') {
    if (sidebar) sidebar.classList.add('hidden');
    if (header) header.classList.add('hidden');
    if (workspace) {
      workspace.classList.remove('lg:pl-64');
      workspace.classList.add('p-0');
    }
  } else {
    if (sidebar) sidebar.classList.remove('hidden');
    if (header) header.classList.remove('hidden');
    if (workspace) {
      workspace.classList.add('lg:pl-64');
      workspace.classList.remove('p-0');
    }
  }

  // Hide all view containers
  document.querySelectorAll('.view-container').forEach(el => el.classList.add('hidden'));

  // Update active sidebar nav styling
  document.querySelectorAll('[data-nav-view]').forEach(el => {
    const navView = el.getAttribute('data-nav-view');
    if (navView === view || (view === 'create-quotation' && navView === 'quotations') || (view === 'create' && navView === 'invoices') || (view === 'create-payment-receipt' && navView === 'payment-receipts') || (view === 'create-tds-voucher' && navView === 'tds-vouchers') || (view === 'create-proforma' && navView === 'proforma') || (view === 'create-delivery-challan' && navView === 'delivery-challans')) {
      el.classList.add('bg-tertiary-container', 'text-surface-container-lowest', 'font-label-md', 'shadow-sm');
      el.classList.remove('text-outline-variant', 'hover:text-surface-container-lowest');
    } else {
      el.classList.remove('bg-tertiary-container', 'text-surface-container-lowest', 'shadow-sm');
      el.classList.add('text-outline-variant', 'hover:text-surface-container-lowest');
    }
  });

  // Update header title
  const headerTitle = document.getElementById('header-view-title');
  if (headerTitle) {
    if (view === 'dashboard') headerTitle.textContent = 'Dashboard';
    else if (view === 'invoices') headerTitle.textContent = 'Sales Invoices';
    else if (view === 'create') headerTitle.textContent = 'Create Tax Invoice';
    else if (view === 'invoice-detail') headerTitle.textContent = 'Tax Invoice Document';
    else if (view === 'quotations') headerTitle.textContent = 'Quotation';
    else if (view === 'create-quotation') headerTitle.textContent = 'Create Quotation';
    else if (view === 'proforma') headerTitle.textContent = 'Proforma Invoice';
    else if (view === 'create-proforma') headerTitle.textContent = 'Create Proforma Invoice';
    else if (view === 'delivery-challans') headerTitle.textContent = 'Delivery Challans';
    else if (view === 'create-delivery-challan') headerTitle.textContent = 'Create Delivery Challan';
    else if (view === 'ewaybills') headerTitle.textContent = 'e-Waybills';
    else if (view === 'ledgers') headerTitle.textContent = 'Customer Ledgers & Balances';
    else if (view === 'banking') headerTitle.textContent = 'Banking';
    else if (view === 'inventory') headerTitle.textContent = 'Inventory';
    else if (view === 'settings') headerTitle.textContent = 'Settings';
    else if (view === 'reports') headerTitle.textContent = 'GST Compliance & Reports';
    else if (view === 'login') headerTitle.textContent = 'Sign In / Authentication';
    else headerTitle.textContent = 'GST Billing';
  }

  // Render view
  if (view === 'dashboard') {
    renderDashboard();
    document.getElementById('view-dashboard').classList.remove('hidden');
  } else if (view === 'login') {
    renderLoginView(param);
    document.getElementById('view-login').classList.remove('hidden');
  } else if (view === 'invoices') {
    renderInvoicesList();
    document.getElementById('view-invoices').classList.remove('hidden');
  } else if (view === 'create') {
    initCreateInvoiceForm();
    document.getElementById('view-create').classList.remove('hidden');
 } else if (view === 'invoice-detail') {

    const invId = param ||
        window.gstStore.activeInvoiceId;

    const inv = window.gstStore.getInvoiceById(
        invId
    );

    renderInvoiceDetail(invId);

    document.getElementById(
        'view-invoice-detail'
    ).classList.remove('hidden');

    requestAnimationFrame(() => {

        renderSavedInvoiceWorkspace(inv);

    });

classList.remove('hidden');

} else if (view === 'quotations') {
    renderQuotationsView();
    document.getElementById('view-quotations').classList.remove('hidden');
  } else if (view === 'create-quotation') {
    initCreateQuotationForm(param);
    document.getElementById('view-create-quotation').classList.remove('hidden');
  } else if (view === 'payment-receipts') {
    renderPaymentReceiptsView();
    document.getElementById('view-payment-receipts').classList.remove('hidden');
  } else if (view === 'create-payment-receipt') {
    initCreatePaymentReceiptForm(param);
    document.getElementById('view-create-payment-receipt').classList.remove('hidden');
  } else if (view === 'refund-vouchers') {
    renderRefundVouchersView();
    document.getElementById('view-refund-vouchers').classList.remove('hidden');
  } else if (view === 'tds-vouchers') {
    renderTdsVouchersView();
    document.getElementById('view-tds-vouchers').classList.remove('hidden');
  } else if (view === 'create-tds-voucher') {
    initCreateTdsVoucherForm(param);
    document.getElementById('view-create-tds-voucher').classList.remove('hidden');
  } else if (view === 'proforma') {
    renderProformaView();
    document.getElementById('view-proforma').classList.remove('hidden');
  } else if (view === 'create-proforma') {
    initCreateProformaForm(param);
    document.getElementById('view-create-proforma').classList.remove('hidden');
  } else if (view === 'delivery-challans') {
    renderDeliveryChallansView();
    document.getElementById('view-delivery-challans').classList.remove('hidden');
  } else if (view === 'create-delivery-challan') {
    initCreateDeliveryChallanForm(param);
    document.getElementById('view-create-delivery-challan').classList.remove('hidden');
  } else if (view === 'ewaybills') {
    renderEwaybillsView();
    document.getElementById('view-ewaybills').classList.remove('hidden');
  } else if (view === 'ledgers') {
    renderLedgersView();
    document.getElementById('view-ledgers').classList.remove('hidden');
  }    else if (view === 'banking') {

    const bankingView = document.getElementById(
      'view-banking'
    );

    const workspace = document.querySelector(
      '#main-workspace main'
    );

    if (bankingView && workspace) {

      if (bankingView.parentElement !== workspace) {
        workspace.appendChild(bankingView);
      }

      bankingView.classList.remove('hidden');

      renderBankingView();

    } else {
      console.error('Banking workspace not found');
    }

  } else if (view === 'settings') {

    document.getElementById('view-settings')
      .classList.remove('hidden');

    initGSTSettings();

  } else if (view === 'inventory') {

    renderInventoryView();

} else if (view === 'purchases') {

    renderPurchaseBills();

} else if (view === 'reports') {

    document.getElementById('view-reports')
      .classList.remove('hidden');

    initGSTReports();

  } else {

    renderPlaceholderView(view);

    document.getElementById('view-placeholder')
      .classList.remove('hidden');
  }

   if (view !== 'login') {
    renderCompanySupplierDetails();
  }

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// Toast notification helper
// Toast notification helper
function triggerToast(message) {
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  if (!toast || !toastText) return;
  toastText.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-[-8px]', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');
  setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-[-8px]', 'pointer-events-none');
  }, 2600);
}
window.triggerToast = triggerToast;

// ==========================================
// 1. DASHBOARD VIEW (FULLY DYNAMIC)
// ==========================================
function renderDashboard() {
  const metrics = window.gstStore.getMetrics();
  
  const totalSalesEl = document.getElementById('dash-total-sales');
  if (totalSalesEl) totalSalesEl.textContent = formatINR(metrics.totalSales);

  const unpaidEl = document.getElementById('dash-unpaid-amount');
  if (unpaidEl) unpaidEl.textContent = formatINR(metrics.unpaidTotal);

  const pendingCountEl = document.getElementById('dash-pending-count');
  if (pendingCountEl) pendingCountEl.textContent = `${metrics.unpaidCount} pending (${metrics.overdueCount} overdue)`;

  const gstLiabEl = document.getElementById('dash-gst-liability');
  if (gstLiabEl) gstLiabEl.textContent = formatINR(metrics.netGstLiability);

  const purchasesEl = document.getElementById('dash-purchases-amount');
  if (purchasesEl) purchasesEl.textContent = formatINR(metrics.totalPurchases);

  const itcEl = document.getElementById('dash-itc-amount');
  if (itcEl) itcEl.textContent = `Eligible ITC: ${formatINR(metrics.claimableItc)}`;

  renderDynamicTurnoverChart();

  const recentTable = document.getElementById('dash-recent-invoices-body');
  if (recentTable) {
    const recent = window.gstStore.invoices.slice(0, 5);
    recentTable.innerHTML = recent.map(inv => {
      const statusBadge = getStatusBadgeHTML(inv.status);
      return `
        <tr class="hover:bg-surface-container-low transition-colors cursor-pointer group" onclick="navigateTo('invoice-detail', '${inv.id}')">
          <td class="py-3 px-space-md">
            <span class="font-label-md text-on-surface group-hover:text-tertiary-container font-semibold">${escapeHtml(inv.internalReference || inv.invoiceNumber)}</span>
            <span class="block text-body-sm text-[11px] text-outline">${inv.issueDate}</span>
          </td>
          <td class="py-3 px-space-md">
            <span class="font-label-md text-on-surface block truncate max-w-[180px]">${escapeHtml(inv.customerName)}</span>
            <span class="font-mono text-[11px] text-outline">${escapeHtml(inv.customerGstin) || 'Unregistered'}</span>
          </td>
          <td class="py-3 px-space-md text-right font-tabular">
            <span class="font-label-md text-on-surface font-bold">${formatINR(inv.grandTotal)}</span>
          </td>
          <td class="py-3 px-space-md text-center">
            ${statusBadge}
          </td>
          <td class="py-3 px-space-md text-right">
            <button class="p-1 hover:bg-surface-container rounded text-outline group-hover:text-on-surface" title="View Detail">
              <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }
}

function setChartMode(mode) {
  chartMode = mode;
  const btnMonthly = document.getElementById('chart-btn-monthly');
  const btnQuarterly = document.getElementById('chart-btn-quarterly');
  if (btnMonthly && btnQuarterly) {
    if (mode === 'monthly') {
      btnMonthly.className = 'px-2.5 py-1 bg-surface-container-lowest rounded text-on-surface shadow-sm font-bold';
      btnQuarterly.className = 'px-2.5 py-1 text-on-surface-variant hover:text-on-surface';
    } else {
      btnQuarterly.className = 'px-2.5 py-1 bg-surface-container-lowest rounded text-on-surface shadow-sm font-bold';
      btnMonthly.className = 'px-2.5 py-1 text-on-surface-variant hover:text-on-surface';
    }
  }
  renderDynamicTurnoverChart();
}

function renderDynamicTurnoverChart() {
  const container = document.getElementById('dynamic-turnover-chart-svg');
  if (!container) return;

  if (chartMode === 'monthly') {
    const data = window.gstStore.getMonthlyTurnover();
    const width = 360;
    const barWidth = 32;
    const spacing = (width - 30) / data.length;

    let barsHTML = `
      <line class="text-surface-container-high" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="${width}" y1="20" y2="20"></line>
      <line class="text-surface-container-high" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="${width}" y1="60" y2="60"></line>
      <line class="text-surface-container-high" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="${width}" y1="95" y2="95"></line>
      <line class="text-surface-container-highest" stroke="currentColor" stroke-width="1.5" x1="0" x2="${width}" y1="105" y2="105"></line>
    `;

    data.forEach((d, i) => {
      const x = 15 + i * spacing + (spacing - barWidth) / 2;
      const barH = Math.max(10, (d.heightPercent / 100) * 85);
      const y = 105 - barH;
      const isCurrent = i === data.length - 1;
      const fillClass = isCurrent ? 'fill-secondary-container hover:fill-secondary-fixed' : 'fill-surface-container-high hover:fill-secondary';

      barsHTML += `
        <rect class="${fillClass} transition-all duration-300 cursor-pointer" height="${barH}" rx="4" width="${barWidth}" x="${x}" y="${y}" onclick="triggerToast('${d.month} Invoiced: ${formatINR(d.total)}')">
          <title>${d.month}: ${formatINR(d.total)}</title>
        </rect>
        <text class="${isCurrent ? 'fill-on-surface font-bold' : 'fill-on-surface-variant'} text-[10px]" text-anchor="middle" x="${x + barWidth / 2}" y="118">${d.month}</text>
        <text class="${isCurrent ? 'fill-on-surface font-bold' : 'fill-outline'} text-[9px]" text-anchor="middle" x="${x + barWidth / 2}" y="${y - 4}">${d.formatted}</text>
      `;
    });

    container.innerHTML = barsHTML;
  } else {
    const qData = window.gstStore.getQuarterlyTurnover();
    const width = 360;
    const barWidth = 64;
    const spacing = (width - 40) / qData.length;

    let barsHTML = `
      <line class="text-surface-container-high" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="${width}" y1="20" y2="20"></line>
      <line class="text-surface-container-high" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="${width}" y1="60" y2="60"></line>
      <line class="text-surface-container-highest" stroke="currentColor" stroke-width="1.5" x1="0" x2="${width}" y1="105" y2="105"></line>
    `;

    qData.forEach((q, i) => {
      const x = 20 + i * spacing + (spacing - barWidth) / 2;
      const barH = Math.max(15, (q.heightPercent / 100) * 85);
      const y = 105 - barH;
      const isCurrent = i === qData.length - 1;
      const fillClass = isCurrent ? 'fill-secondary-container hover:fill-secondary-fixed' : 'fill-surface-container-high hover:fill-secondary';

      barsHTML += `
        <rect class="${fillClass} transition-all duration-300 cursor-pointer" height="${barH}" rx="6" width="${barWidth}" x="${x}" y="${y}" onclick="triggerToast('${q.label}: ${formatINR(q.total)}')">
          <title>${q.label}: ${formatINR(q.total)}</title>
        </rect>
        <text class="${isCurrent ? 'fill-on-surface font-bold' : 'fill-on-surface-variant'} text-[10px]" text-anchor="middle" x="${x + barWidth / 2}" y="118">${q.label.split(' ')[0]}</text>
        <text class="${isCurrent ? 'fill-on-surface font-bold' : 'fill-outline'} text-[10px]" text-anchor="middle" x="${x + barWidth / 2}" y="${y - 4}">${q.formatted}</text>
      `;
    });

    container.innerHTML = barsHTML;
  }
}

// ==========================================
// 2. SALES INVOICES LIST VIEW (DYNAMIC)
// ==========================================
function renderInvoicesList() {
  const metrics = window.gstStore.getMetrics();
  
  document.getElementById('metric-total-sales').textContent = formatINR(metrics.totalSales);
  document.getElementById('metric-total-count').textContent = `Total Sales (${metrics.totalCount})`;
  
  document.getElementById('metric-unpaid-amount').textContent = formatINR(metrics.unpaidTotal);
  document.getElementById('metric-unpaid-count').textContent = `Unpaid (${metrics.unpaidCount})`;
  document.getElementById('metric-overdue-tag').textContent = `${metrics.overdueCount} Overdue`;

  document.getElementById('metric-paid-amount').textContent = formatINR(metrics.paidTotal);
  document.getElementById('metric-paid-count').textContent = `Paid (${metrics.paidCount})`;

  document.getElementById('metric-partial-amount').textContent = formatINR(metrics.partialTotal);
  document.getElementById('metric-partial-count').textContent = `Partially Paid (${metrics.partialCount})`;

  const tabAllCount = document.getElementById('tab-count-all');
  if (tabAllCount) tabAllCount.textContent = `(${metrics.totalCount})`;
  const tabUnpaidCount = document.getElementById('tab-count-unpaid');
  if (tabUnpaidCount) tabUnpaidCount.textContent = `(${metrics.unpaidCount})`;
  const tabPaidCount = document.getElementById('tab-count-paid');
  if (tabPaidCount) tabPaidCount.textContent = `(${metrics.paidCount})`;
  const tabPartialCount = document.getElementById('tab-count-partial');
  if (tabPartialCount) tabPartialCount.textContent = `(${metrics.partialCount})`;
  const tabOverdueCount = document.getElementById('tab-count-overdue');
  if (tabOverdueCount) tabOverdueCount.textContent = `(${metrics.overdueCount})`;

  document.querySelectorAll('.filter-tab-btn').forEach(btn => {
    const filter = btn.getAttribute('data-filter');
    if (filter === window.gstStore.activeFilter) {
      btn.className = 'filter-tab-btn bg-primary-container text-surface-container-lowest px-3 py-1.5 rounded font-label-sm text-label-sm transition-colors whitespace-nowrap shadow-sm font-bold';
    } else {
      btn.className = 'filter-tab-btn text-on-surface-variant hover:text-on-surface px-3 py-1.5 rounded font-label-sm text-label-sm transition-colors whitespace-nowrap';
    }
  });

  const filtered = window.gstStore.getFilteredInvoices();
  const tableBody = document.getElementById('invoices-table-body');
  const emptyState = document.getElementById('invoices-empty-state');
  const invoiceCountBadge = document.getElementById('invoice-table-count');

  const selectedCount = window.gstStore.selectedInvoices.size;
  if (invoiceCountBadge) {
    if (selectedCount > 0) {
      invoiceCountBadge.textContent = `${selectedCount} of ${filtered.length} Invoices selected`;
      invoiceCountBadge.className = 'font-label-sm text-label-sm text-tertiary font-bold cursor-pointer';
    } else {
      invoiceCountBadge.textContent = `Select all ${filtered.length} invoices on ledger`;
      invoiceCountBadge.className = 'font-label-sm text-label-sm text-on-surface-variant cursor-pointer';
    }
  }

  const batchActionBar = document.getElementById('batch-actions-tools');
  if (batchActionBar) {
    if (selectedCount > 0) {
      batchActionBar.classList.remove('opacity-50', 'pointer-events-none');
    } else {
      batchActionBar.classList.add('opacity-50', 'pointer-events-none');
    }
  }

  if (filtered.length === 0) {
    if (tableBody) tableBody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }
  if (emptyState) emptyState.classList.add('hidden');

  if (tableBody) {
    tableBody.innerHTML = filtered.map(inv => {
      const isSelected = window.gstStore.selectedInvoices.has(inv.id);
      const statusBadge = getStatusBadgeHTML(inv.status);
      const isOverdue = inv.status === 'OVERDUE';
      const agingTag = isOverdue
        ? `<span class="bg-error-container text-on-error-container font-label-sm text-[10px] px-2 py-0.5 rounded font-bold flex items-center gap-1 w-fit"><span class="material-symbols-outlined text-[13px]">warning</span> Overdue</span>`
        : `<span class="text-body-sm text-[11px] text-outline">Due: ${inv.dueDate}</span>`;

      return `
        <tr class="hover:bg-surface-container-low transition-colors group cursor-pointer ${isSelected ? 'bg-secondary-fixed/20' : ''}" data-inv-id="${inv.id}">
          <td class="py-3.5 px-space-md text-center" onclick="event.stopPropagation();">
            <input type="checkbox" class="w-4 h-4 rounded cursor-pointer accent-primary-container inv-checkbox" data-id="${inv.id}" ${isSelected ? 'checked' : ''} onchange="toggleSelectInvoice('${inv.id}')" />
          </td>
          <td class="py-3.5 px-space-md" onclick="navigateTo('invoice-detail', '${inv.id}')">
            <div class="flex flex-col">
              <div class="flex items-center gap-1.5">
                <span class="font-label-lg text-label-lg text-on-surface group-hover:text-tertiary-container font-semibold transition-colors">${inv.invoiceNumber.replace(
    /^SSS\/INV\/2627\/(\d+)$/,
    'SSS/INV/26-27/$1'
)}</span>
                <span class="bg-primary-container text-surface-container-lowest font-label-sm text-[9px] px-1.5 py-0.2 rounded uppercase font-bold tracking-wider">e-INV</span>
              </div>
              <span class="font-body-sm text-[11px] text-outline font-mono">IRN: ${inv.irn ? inv.irn.substring(0, 10) + '...' + inv.irn.substring(58) : 'Verified'}</span>
            </div>
          </td>
          <td class="py-3.5 px-space-md font-body-md text-body-md text-on-surface" onclick="navigateTo('invoice-detail', '${inv.id}')">
            <span>${inv.issueDate}</span>
            <span class="block text-body-sm text-[11px] text-outline">${inv.issueTime || '11:00 AM'}</span>
          </td>
          <td class="py-3.5 px-space-md" onclick="navigateTo('invoice-detail', '${inv.id}')">
            <div class="flex flex-col">
              <span class="font-label-md text-label-md text-on-surface font-semibold">${inv.customerName}</span>
              <span class="font-body-sm text-[11px] text-outline font-mono">${inv.customerGstin || 'Unregistered'}</span>
            </div>
          </td>
          <td class="py-3.5 px-space-md" onclick="navigateTo('invoice-detail', '${inv.id}')">
            ${agingTag}
          </td>
          <td class="py-3.5 px-space-md text-right font-tabular" onclick="navigateTo('invoice-detail', '${inv.id}')">
            <div class="flex flex-col items-end">
              <span class="font-currency-stat text-[15px] font-bold text-on-surface">${formatINR(inv.grandTotal)}</span>
              <span class="text-body-sm text-[11px] text-outline">Tax: ${formatINR((inv.cgstTotal || 0) + (inv.sgstTotal || 0) + (inv.igstTotal || 0))}</span>
            </div>
          </td>
          <td class="py-3.5 px-space-md text-center" onclick="navigateTo('invoice-detail', '${inv.id}')">
            ${statusBadge}
          </td>
          <td class="py-3.5 px-space-md text-right" onclick="event.stopPropagation();">
            <div class="flex items-center justify-end gap-1">
              <button class="p-1.5 hover:bg-secondary-fixed/50 text-secondary rounded transition-colors" title="Send WhatsApp" onclick="openWhatsAppModal('${inv.id}')">
                <span class="material-symbols-outlined text-[18px]">chat</span>
              </button>
              <button class="p-1.5 hover:bg-surface-container text-outline hover:text-on-surface rounded transition-colors" title="Print/PDF" onclick="printInvoice('${inv.id}')">
                <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              </button>
              <div class="relative inline-block text-left">
                <button class="p-1.5 hover:bg-surface-container text-outline hover:text-on-surface rounded transition-colors" onclick="toggleRowMenu('${inv.id}')" id="menu-btn-${inv.id}">
                  <span class="material-symbols-outlined text-[18px]">more_vert</span>
                </button>
                <div class="hidden absolute right-0 mt-1 w-48 bg-surface-container-lowest rounded-xl shadow-xl py-1 text-left z-40 border border-outline-variant/30 row-dropdown" id="row-menu-${inv.id}">
                  <div class="px-3 py-2 hover:bg-surface-container-low flex items-center gap-2 text-body-sm text-on-surface cursor-pointer" onclick="navigateTo('invoice-detail', '${inv.id}')">
                    <span class="material-symbols-outlined text-[16px]">visibility</span>
                    <span>View Detail</span>
                  </div>
                  <div class="px-3 py-2 hover:bg-surface-container-low flex items-center gap-2 text-body-sm text-on-surface cursor-pointer" onclick="duplicateInvoice('${inv.id}')">
                    <span class="material-symbols-outlined text-[16px]">content_copy</span>
                    <span>Duplicate Invoice</span>
                  </div>
                  ${inv.status !== 'PAID' ? `
                    <div class="px-3 py-2 hover:bg-obsidian-50 flex items-center gap-2 text-body-sm text-obsidian-700 cursor-pointer" onclick="openPaymentModal('${inv.id}')">
                      <span class="material-symbols-outlined text-[16px]">payments</span>
                      <span>Record Payment</span>
                    </div>
                  ` : ''}
                  <div class="px-3 py-2 hover:bg-surface-container-low flex items-center gap-2 text-body-sm text-surface-tint cursor-pointer" onclick="openEWayModal('${inv.id}')">
                    <span class="material-symbols-outlined text-[16px]">local_shipping</span>
                    <span>Gen e-Way Bill</span>
                  </div>
                  <div class="border-t border-outline-variant/30 my-1"></div>
                  <div class="px-3 py-2 hover:bg-red-50 flex items-center gap-2 text-body-sm text-error cursor-pointer" onclick="deleteInvoice('${inv.id}')">
                    <span class="material-symbols-outlined text-[16px]">delete</span>
                    <span>Delete</span>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  updateSelectAllCheckbox();
}

function batchMarkAsPaid() {
  const ids = Array.from(window.gstStore.selectedInvoices);
  if (ids.length === 0) return;
  ids.forEach(id => window.gstStore.markAsPaid(id));
  window.gstStore.selectedInvoices.clear();
  triggerToast(`Marked ${ids.length} invoice(s) as PAID`);
  renderInvoicesList();
  renderDashboard();
}

function batchDelete() {
  const ids = Array.from(window.gstStore.selectedInvoices);
  if (ids.length === 0) return;
  if (confirm(`Delete ${ids.length} selected invoices?`)) {
    ids.forEach(id => window.gstStore.deleteInvoice(id));
    window.gstStore.selectedInvoices.clear();
    triggerToast(`Deleted ${ids.length} invoices`);
    renderInvoicesList();
    renderDashboard();
  }
}

function getStatusBadgeHTML(status) {
  if (status === 'PAID') {
    return `<span class="bg-obsidian-50 text-obsidian-800 font-label-sm text-[11px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 border border-obsidian-200">
      <span class="w-1.5 h-1.5 rounded-full bg-obsidian-600"></span> PAID
    </span>`;
  } else if (status === 'OVERDUE') {
    return `<span class="bg-red-50 text-red-700 font-label-sm text-[11px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 border border-red-200">
      <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span> OVERDUE
    </span>`;
  } else if (status === 'PARTIALLY_PAID') {
    return `<span class="bg-amber-50 text-amber-800 font-label-sm text-[11px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 border border-amber-200">
      <span class="w-1.5 h-1.5 rounded-full bg-amber-600"></span> PARTIAL
    </span>`;
  } else if (status === 'DRAFT') {
    return `<span class="bg-slate-100 text-slate-700 font-label-sm text-[11px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 border border-slate-300">
      <span class="w-1.5 h-1.5 rounded-full bg-slate-500"></span> DRAFT
    </span>`;
  } else {
    return `<span class="bg-error-container/60 text-error font-label-sm text-[11px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
      <span class="w-1.5 h-1.5 rounded-full bg-error"></span> UNPAID
    </span>`;
  }
}

function toggleSelectInvoice(id) {
  if (window.gstStore.selectedInvoices.has(id)) {
    window.gstStore.selectedInvoices.delete(id);
  } else {
    window.gstStore.selectedInvoices.add(id);
  }
  renderInvoicesList();
}

function toggleSelectAll(checked) {
  const filtered = window.gstStore.getFilteredInvoices();
  if (checked) {
    filtered.forEach(i => window.gstStore.selectedInvoices.add(i.id));
  } else {
    window.gstStore.selectedInvoices.clear();
  }
  renderInvoicesList();
}

function updateSelectAllCheckbox() {
  const selectAll = document.getElementById('selectAll');
  const filtered = window.gstStore.getFilteredInvoices();
  if (selectAll) {
    selectAll.checked = filtered.length > 0 && filtered.every(i => window.gstStore.selectedInvoices.has(i.id));
  }
}

function setInvoicesFilter(filter) {
  window.gstStore.activeFilter = filter;
  renderInvoicesList();
}

function setDateRangeFilter(filter) {
  window.gstStore.dateRangeFilter = filter;
  const labelEl = document.getElementById('active-date-range-label');
  if (labelEl) {
    if (filter === 'THIS_MONTH') labelEl.textContent = 'This Month (Nov 2026)';
    else if (filter === 'Q3') labelEl.textContent = 'Q3 (Oct-Dec 2026)';
    else if (filter === 'Q2') labelEl.textContent = 'Q2 (Jul-Sep 2026)';
    else labelEl.textContent = 'FY 2026-27 (Full Year)';
  }
  closeDateRangeModal();
  renderInvoicesList();
  triggerToast(`Date filter applied: ${labelEl ? labelEl.textContent : filter}`);
}

function openDateRangeModal() {
  const m = document.getElementById('date-range-modal');
  if (m) m.classList.remove('hidden');
}

function closeDateRangeModal() {
  const m = document.getElementById('date-range-modal');
  if (m) m.classList.add('hidden');
}

function toggleRowMenu(id) {
  document.querySelectorAll('.row-dropdown').forEach(el => {
    if (el.id !== `row-menu-${id}`) el.classList.add('hidden');
  });
  const menu = document.getElementById(`row-menu-${id}`);
  if (menu) menu.classList.toggle('hidden');
}

document.addEventListener('click', function(e) {
  if (!e.target.closest('[id^="menu-btn-"]') && !e.target.closest('.row-dropdown')) {
    document.querySelectorAll('.row-dropdown').forEach(el => el.classList.add('hidden'));
  }
});

function duplicateInvoice(id) {
  const cloned = window.gstStore.duplicateInvoice(id);
  if (cloned) {
    triggerToast(`Invoice duplicated as Draft: ${cloned.invoiceNumber}`);
    renderInvoicesList();
    renderDashboard();
    navigateTo('invoice-detail', cloned.id);
  }
}

function deleteInvoice(id) {
  if (confirm(`Are you sure you want to delete invoice ${id}?`)) {
    window.gstStore.deleteInvoice(id);
    triggerToast(`Invoice ${id} deleted`);
    renderInvoicesList();
    renderDashboard();
  }
}

// ==========================================
// 3. CREATE INVOICE VIEW (1-CLICK TEMPLATE BILLS)
// ==========================================
// Manual Dispatch & Shipping Address Handlers
window.activeCustomDispatchAddress = null;
window.activeCustomShippingAddress = null;

function resetAddressPreviews() {
  const pDisp = document.getElementById('preview-dispatch-address');
  const bDisp = document.getElementById('btn-add-dispatch-address');
  if (pDisp) pDisp.classList.add('hidden');
  if (bDisp) bDisp.classList.remove('hidden');

  const pShip = document.getElementById('preview-shipping-address');
  const bShip = document.getElementById('btn-add-shipping-address');
  if (pShip) pShip.classList.add('hidden');
  if (bShip) bShip.classList.remove('hidden');
}

function openDispatchAddressModal() {
  const modal = document.getElementById('dispatch-address-modal');
  if (!modal) return;
  modal.classList.remove('hidden');

  if (window.activeCustomDispatchAddress) {
    const d = window.activeCustomDispatchAddress;
    const nameEl = document.getElementById('modal-dispatch-name');
    const addrEl = document.getElementById('modal-dispatch-address');
    const cityEl = document.getElementById('modal-dispatch-city');
    const pinEl = document.getElementById('modal-dispatch-pincode');
    const stateEl = document.getElementById('modal-dispatch-state');
    if (nameEl) nameEl.value = d.name || '';
    if (addrEl) addrEl.value = d.address || '';
    if (cityEl) cityEl.value = d.city || '';
    if (pinEl) pinEl.value = d.pincode || '';
    if (stateEl && d.state) stateEl.value = d.state;
  } else {
    const nameEl = document.getElementById('modal-dispatch-name');
    if (nameEl && !nameEl.value) copySupplierToDispatchModal();
  }
}

function closeDispatchAddressModal() {
  const modal = document.getElementById('dispatch-address-modal');
  if (modal) modal.classList.add('hidden');
}

function copySupplierToDispatchModal() {
  const nameEl = document.getElementById('modal-dispatch-name');
  const addrEl = document.getElementById('modal-dispatch-address');
  const cityEl = document.getElementById('modal-dispatch-city');
  const pinEl = document.getElementById('modal-dispatch-pincode');
  const stateEl = document.getElementById('modal-dispatch-state');

  if (nameEl) nameEl.value = 'SASMITH TRADERS (Central Warehouse)';
  if (addrEl) addrEl.value = 'Plot No. 42, Tech Horizon Park, Baner Road';
  if (cityEl) cityEl.value = 'Pune';
  if (pinEl) pinEl.value = '411057';
  if (stateEl) stateEl.value = '27 - Maharashtra';
}

function saveDispatchAddressFromModal() {
  const name = document.getElementById('modal-dispatch-name')?.value.trim() || 'Central Warehouse';
  const address = document.getElementById('modal-dispatch-address')?.value.trim();
  const city = document.getElementById('modal-dispatch-city')?.value.trim();
  const pincode = document.getElementById('modal-dispatch-pincode')?.value.trim();
  const state = document.getElementById('modal-dispatch-state')?.value || '27 - Maharashtra';

  if (!address || !city) {
    triggerToast('Please enter dispatch street address and city');
    return;
  }

  const fullText = `${name}, ${address}, ${city}, ${state} - ${pincode || '411057'}`;
  window.activeCustomDispatchAddress = { name, address, city, pincode, state, fullText };

  const textEl = document.getElementById('text-dispatch-address');
  const preview = document.getElementById('preview-dispatch-address');
  const btn = document.getElementById('btn-add-dispatch-address');

  if (textEl) textEl.textContent = fullText;
  if (preview) preview.classList.remove('hidden');
  if (btn) btn.classList.add('hidden');

  closeDispatchAddressModal();
  triggerToast('Dispatch (Consignor) address applied');
}

function removeDispatchAddress() {
  window.activeCustomDispatchAddress = null;
  const preview = document.getElementById('preview-dispatch-address');
  const btn = document.getElementById('btn-add-dispatch-address');
  if (preview) preview.classList.add('hidden');
  if (btn) btn.classList.remove('hidden');
  triggerToast('Dispatch address removed');
}

function openShippingAddressModal() {
  const modal = document.getElementById('shipping-address-modal');
  if (!modal) return;
  modal.classList.remove('hidden');

  if (window.activeCustomShippingAddress) {
    const s = window.activeCustomShippingAddress;
    const nameEl = document.getElementById('modal-shipping-name');
    const gstinEl = document.getElementById('modal-shipping-gstin');
    const addrEl = document.getElementById('modal-shipping-address');
    const cityEl = document.getElementById('modal-shipping-city');
    const pinEl = document.getElementById('modal-shipping-pincode');
    const stateEl = document.getElementById('modal-shipping-state');
    if (nameEl) nameEl.value = s.name || '';
    if (gstinEl) gstinEl.value = s.gstin || '';
    if (addrEl) addrEl.value = s.address || '';
    if (cityEl) cityEl.value = s.city || '';
    if (pinEl) pinEl.value = s.pincode || '';
    if (stateEl && s.state) stateEl.value = s.state;
  } else {
    const nameEl = document.getElementById('modal-shipping-name');
    if (nameEl && !nameEl.value) copyBuyerBillingToShippingModal();
  }
}

function closeShippingAddressModal() {
  const modal = document.getElementById('shipping-address-modal');
  if (modal) modal.classList.add('hidden');
}

function copyBuyerBillingToShippingModal() {
    const custSelect = document.getElementById(
        'create-inv-customer'
    );

    const custId = custSelect ? custSelect.value : null;

    const customers = window.gstStore.customers || [];

    const cust = customers.find(
        c => c.id === custId
    ) || customers[0];

    if (cust) {
        const nameEl = document.getElementById('modal-shipping-name');
        const gstinEl = document.getElementById('modal-shipping-gstin');
        const addrEl = document.getElementById('modal-shipping-address');
        const cityEl = document.getElementById('modal-shipping-city');
        const pinEl = document.getElementById('modal-shipping-pincode');
        const stateEl = document.getElementById('modal-shipping-state');

        if (nameEl) nameEl.value = cust.name || '';
        if (gstinEl) gstinEl.value = cust.gstin || '';
        if (addrEl) addrEl.value = cust.address || '';
        if (cityEl) cityEl.value = cust.city || '';
        if (pinEl) pinEl.value = cust.pincode || '';
        if (stateEl) stateEl.value = cust.state || '';
    }
}

function saveShippingAddressFromModal() {
  const name = document.getElementById('modal-shipping-name')?.value.trim() || 'Consignee Recipient';
  const gstin = document.getElementById('modal-shipping-gstin')?.value.trim().toUpperCase();
  const address = document.getElementById('modal-shipping-address')?.value.trim();
  const city = document.getElementById('modal-shipping-city')?.value.trim();
  const pincode = document.getElementById('modal-shipping-pincode')?.value.trim();
  const state = document.getElementById('modal-shipping-state')?.value || '27 - Maharashtra';

  if (!address || !city) {
    triggerToast('Please enter delivery street address and city');
    return;
  }

  const fullText = `${name}${gstin ? ` (GSTIN: ${gstin})` : ''}, ${address}, ${city}, ${state} - ${pincode || '411014'}`;
  window.activeCustomShippingAddress = { name, gstin, address, city, pincode, state, fullText };

  const textEl = document.getElementById('text-shipping-address');
  const preview = document.getElementById('preview-shipping-address');
  const btn = document.getElementById('btn-add-shipping-address');

  if (textEl) textEl.textContent = fullText;
  if (preview) preview.classList.remove('hidden');
  if (btn) btn.classList.add('hidden');

  closeShippingAddressModal();
  triggerToast('Shipping (Consignee) address applied');
}

function removeShippingAddress() {
  window.activeCustomShippingAddress = null;
  const preview = document.getElementById('preview-shipping-address');
  const btn = document.getElementById('btn-add-shipping-address');
  if (preview) preview.classList.add('hidden');
  if (btn) btn.classList.remove('hidden');
  triggerToast('Shipping address removed');
}

function initCreateInvoiceForm() {
  window.activeCustomDispatchAddress = null;
  window.activeCustomShippingAddress = null;
  resetAddressPreviews();
[
    'create-inv-vehicle-number',
    'create-inv-transport-mode',
    'create-inv-sales-person'
].forEach(id => {

    const element = document.getElementById(id);

    if (element) {
        element.value = '';
    }
renderAdditionalInvoiceDetails();
});
  const nextNum = window.gstStore.getNextInvoiceNumber();
  const numInput = document.getElementById('create-inv-number');
  if (numInput) numInput.value = nextNum;

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('create-inv-date');
  if (dateInput) dateInput.value = today;

  const preferences = getGSTPreferences();

setPaymentTermsDays(preferences.dueDays ?? 15);
  populateCustomerDropdown();
  populateCatalogPicker();

 if (activeCreateInvoiceItems.length === 0) {
    addCreateInvoiceItem();
} else {
    renderCreateInvoiceItems();

  }const termsInput = document.getElementById(
    'create-inv-terms'
);

if (termsInput) {

    termsInput.value =
        preferences.invoiceTerms ??
        'Payment due within 15 days of invoice date.';

}
}

// 1-Click Bill Structure Templates
function loadBillTemplate(templateType) {
  if (templateType === 'it-services') {
    populateCustomerDropdown('cust-1'); // Reliance Retail
    activeCreateInvoiceItems = [
      {
        id: 'ci-1',
        name: 'Enterprise Cloud Server Hosting',
        description: 'Annual SLA License, Dedicated CPU & Cloud Storage',
        hsn: '998315',
        quantity: 1,
        unit: 'Unit',
        rate: 45000,
        discountPercent: 0,
        gstRate: 18
      },
      {
        id: 'ci-2',
        name: 'GST Automated e-Invoicing API Gateway',
        description: 'Integration Pack (10k docs) with real-time IRN generation',
        hsn: '998313',
        quantity: 2,
        unit: 'Packs',
        rate: 10000,
        discountPercent: 0,
        gstRate: 18
      },
      {
        id: 'ci-3',
        name: 'Compliance Onboarding & Training Session',
        description: 'Certified CA Consultation & Staff Onboarding',
        hsn: '998319',
        quantity: 1,
        unit: 'Session',
        rate: 6339,
        discountPercent: 0,
        gstRate: 18
      }
    ];
    triggerToast('Loaded Structured Template: Corporate IT & SaaS Services');
  } else if (templateType === 'hardware-interstate') {
    populateCustomerDropdown('cust-4'); // Infosys Karnataka (Inter-State IGST)
    activeCreateInvoiceItems = [
      {
        id: 'ci-1',
        name: 'Network Firewall Appliance (10Gbps)',
        description: 'Hardware security appliance with 3-yr license',
        hsn: '8517',
        quantity: 2,
        unit: 'Unit',
        rate: 32000,
        discountPercent: 5,
        gstRate: 18
      },
      {
        id: 'ci-2',
        name: 'Hardware Setup & Installation',
        description: 'Onsite edge server config & peripherals',
        hsn: '8471',
        quantity: 2,
        unit: 'Unit',
        rate: 12500,
        discountPercent: 0,
        gstRate: 18
      }
    ];
    triggerToast('Loaded Structured Template: Hardware & Setup (Inter-State IGST)');
  } else if (templateType === 'consulting') {
    populateCustomerDropdown('cust-2'); // Mahindra Logistics
    activeCreateInvoiceItems = [
      {
        id: 'ci-1',
        name: 'Industrial ERP Consultation',
        description: 'System workflow blueprint & audit',
        hsn: '998313',
        quantity: 1,
        unit: 'Session',
        rate: 45000,
        discountPercent: 0,
        gstRate: 18
      },
      {
        id: 'ci-2',
        name: 'Annual Software Maintenance Contract',
        description: '24/7 Priority Support & Version Updates',
        hsn: '9987',
        quantity: 1,
        unit: 'Year',
        rate: 24000,
        discountPercent: 0,
        gstRate: 18
      }
    ];
    triggerToast('Loaded Structured Template: ERP Consulting & AMC Support');
  }
  renderCreateInvoiceItems();
}

function setPaymentTermsDays(days) {
  const dateInput = document.getElementById('create-inv-date');
  const baseDate = dateInput && dateInput.value ? new Date(dateInput.value) : new Date();
  baseDate.setDate(baseDate.getDate() + days);
  const dueInput = document.getElementById('create-inv-due-date');
  if (dueInput) dueInput.value = baseDate.toISOString().split('T')[0];

  document.querySelectorAll('.payment-term-pill').forEach(pill => {
    const pDays = parseInt(pill.getAttribute('data-days'), 10);
    if (pDays === days) {
      pill.className = 'payment-term-pill bg-primary-container text-white px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer';
    } else {
      pill.className = 'payment-term-pill bg-surface-container text-on-surface-variant hover:text-on-surface px-2 py-0.5 rounded text-[11px] cursor-pointer';
    }
  });
}

function populateCustomerDropdown(selectedId = null) {
  const custSelect = document.getElementById('create-inv-customer');
  if (custSelect) {
    custSelect.innerHTML = window.gstStore.customers.map(c => 
      `<option value="${c.id}">${c.name} (${c.stateCode} - ${c.state})</option>`
    ).join('');
    
    if (selectedId) {
      custSelect.value = selectedId;
    } else {
      custSelect.value = window.gstStore.customers[0].id;
    }
    const current = window.gstStore.customers.find(c => c.id === custSelect.value);
    updateSelectedCustomerDisplay(current);
  }
}

function populateCatalogPicker() {
  const catSelect = document.getElementById('catalog-item-picker');
  if (catSelect) {
    catSelect.innerHTML = `<option value="">-- Add Catalog Item --</option>` +
      window.gstStore.catalog.map(cat => 
        `<option value="${cat.id}">${cat.name} (HSN ${cat.hsn} • ₹${cat.defaultRate})</option>`
      ).join('');
  }
}

function addCatalogItemToInvoice(catId) {
  if (!catId) return;
  const item = window.gstStore.catalog.find(c => c.id === catId);
  if (!item) return;

  activeCreateInvoiceItems.push({
    id: `ci-${Date.now()}`,
    name: item.name,
    description: item.desc || `HSN/SAC: ${item.hsn}`,
    hsn: item.hsn,
    quantity: 1,
    unit: item.unit,
    rate: item.defaultRate,
    discountPercent: 0,
  gstRate: Number(item.defaultGstRate ?? 18)
  });

  renderCreateInvoiceItems();
  triggerToast(`Added "${item.name}" from catalog`);
  
  const catSelect = document.getElementById('catalog-item-picker');
  if (catSelect) catSelect.value = '';
}

function updateSelectedCustomerDisplay(cust) {
  if (!cust) return;
  document.getElementById('create-cust-name').textContent = cust.name;
  document.getElementById('create-cust-gstin').textContent = `GSTIN: ${cust.gstin}`;
  document.getElementById('create-cust-pos').textContent = `${cust.state} (${cust.stateCode})`;
  document.getElementById('create-cust-category').textContent = cust.category || 'Regular Taxpayer';
  document.getElementById('create-cust-address').textContent = cust.address;

  const sellerStateCode = window.gstStore.seller.stateCode || '27';
  const isIntraState = cust.stateCode === sellerStateCode;
  const tag = document.getElementById('create-tax-jurisdiction-tag');
  if (tag) {
    tag.textContent = isIntraState
      ? `Intra-State (${sellerStateCode} → ${cust.stateCode} : CGST + SGST)`
      : `Inter-State (${sellerStateCode} → ${cust.stateCode} : IGST)`;
    tag.className = isIntraState
      ? 'bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-2.5 py-1 rounded-full'
      : 'bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm px-2.5 py-1 rounded-full font-bold';
  }

  recalculateCreateInvoice();
}

function handleCustomerChange(e) {
  const custId = e.target.value;
  const cust = window.gstStore.customers.find(c => c.id === custId);
  if (cust) updateSelectedCustomerDisplay(cust);
}

function openNewCustomerModal() {
  const modal = document.getElementById('new-customer-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeNewCustomerModal() {
  const modal = document.getElementById('new-customer-modal');
  if (modal) modal.classList.add('hidden');
}

function saveNewCustomerSubmit() {
  const name = document.getElementById('new-cust-name').value.trim();
  const gstin = document.getElementById('new-cust-gstin').value.trim().toUpperCase();
  const state = document.getElementById('new-cust-state').value;
  const stateCode = document.getElementById('new-cust-state-code').value.trim() || gstin.substring(0, 2) || '27';
  const address = document.getElementById('new-cust-address').value.trim();
  const phone = document.getElementById('new-cust-phone').value.trim();
  const email = document.getElementById('new-cust-email').value.trim();

  if (!name || !gstin) {
    triggerToast('Please provide customer name and GSTIN');
    return;
  }

  const newCust = window.gstStore.addCustomer({
    name,
    gstin,
    state,
    stateCode,
    address,
    phone,
    email
  });

  closeNewCustomerModal();
  populateCustomerDropdown(newCust.id);
  triggerToast(`Added customer "${name}" to directory!`);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function handleDocTypeChange(val) {
  const exportPanel = document.getElementById(
    'export-invoice-details'
);

const isExport = val === 'export-invoice';

if (exportPanel) {
    exportPanel.classList.toggle('hidden', !isExport);
}

const heading = document.querySelector(
    '#view-create h1'
);

if (heading) {
    heading.textContent = isExport
        ? 'Create Export Invoice'
        : 'Create Invoice';
}

const header = document.getElementById(
    'header-view-title'
);

if (header) {
    header.textContent = isExport
        ? 'Create Export Invoice'
        : 'Create Invoice';
}
  const prefixSelect = document.getElementById('create-inv-prefix');
  if (val === 'bill-of-supply') {
    if (prefixSelect) prefixSelect.value = 'BOS/26/';
    triggerToast('Switched to Bill of Supply format (Composition / Nil-rated)');
  } else if (val === 'export-invoice') {
    if (prefixSelect) prefixSelect.value = 'EXP/26/';
    triggerToast('Switched to Export Invoice format (Zero-Rated / LUT)');
  } else {
    if (prefixSelect) prefixSelect.value = 'SSS/INV/26-27/';
    triggerToast('Switched to Regular Tax Invoice format');
  }
}

function handlePrefixChange(prefix) {

    const input = document.getElementById(
        'create-inv-number'
    );

    if (!input) return;

    const match = input.value.trim().match(/(\d+)$/);

    const serial = match ? match[1] : '001';

    input.value = (prefix || '') + serial;
}

function focusCustomerPicker() {
  const custSelect = document.getElementById('create-inv-customer');
  if (custSelect) {
    custSelect.focus();
    custSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
    triggerToast('Select buyer from dropdown or click "+ Add New Buyer"');
  }
}

function toggleOtherChargesInput(show) {
  const row = document.getElementById('other-charges-row');
  if (!row) return;
  if (show === undefined) row.classList.toggle('hidden');
  else if (show) row.classList.remove('hidden');
  else {
    row.classList.add('hidden');
    const input = document.getElementById('input-other-charges');
    if (input) { input.value = 0; recalculateCreateInvoice(); }
  }
}

function toggleInvoiceDiscountInput(show) {
  const row = document.getElementById('invoice-discount-row');
  if (!row) return;
  if (show === undefined) row.classList.toggle('hidden');
  else if (show) row.classList.remove('hidden');
  else {
    row.classList.add('hidden');
    const input = document.getElementById('input-invoice-discount');
    if (input) { input.value = 0; recalculateCreateInvoice(); }
  }
}

function renderCreateInvoiceItems() {
  const container = document.getElementById('create-line-items-container');
  if (!container) return;

  const countBadge = document.getElementById('create-line-items-count');
  if (countBadge) countBadge.textContent = `${activeCreateInvoiceItems.length} Items`;

  container.innerHTML = activeCreateInvoiceItems.map((item, idx) => {
    const qty = parseFloat(item.quantity) || 1;
    const rate = parseFloat(item.rate) || 0;
    const discPercent = parseFloat(item.discountPercent) || 0;
    const gstRate = item.gstRate !== undefined ? parseFloat(item.gstRate) : 18;
    const taxType = item.taxType || 'Exclusive';

    let gross = qty * rate;
    let discAmt = gross * (discPercent / 100);
    let taxableVal = 0;
    let lineTotal = 0;

    if (taxType === 'Inclusive') {
      let eff = gross - discAmt;
      taxableVal = eff / (1 + (gstRate / 100));
      lineTotal = eff;
    } else {
      taxableVal = gross - discAmt;
      let tax = taxableVal * (gstRate / 100);
      lineTotal = taxableVal + tax;
    }

    return `
      <tr class="hover:bg-surface-container-low/50 transition-colors border-b border-outline-variant/20" data-item-idx="${idx}">
        <!-- # Column with drag grip -->
        <td class="py-2.5 px-2 text-center text-on-surface-variant font-mono">
          <div class="flex items-center justify-center gap-1">
            <span class="material-symbols-outlined text-[15px] text-outline opacity-60 cursor-grab">drag_indicator</span>
            <span class="font-bold text-xs">${idx + 1}</span>
          </div>
        </td>

        <!-- Item Name & Description with Search icon -->
        <td class="py-2.5 px-3">
          <div class="flex flex-col gap-1">
            <div class="relative flex items-center">
              <input type="text" value="${escapeHtml(item.name || '')}" placeholder="Select Item / Service Name" 
                class="w-full bg-surface-container-low text-on-surface font-semibold text-xs pl-2.5 pr-7 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
                onchange="updateItemField(${idx}, 'name', this.value)" />
              <span class="material-symbols-outlined text-[15px] text-outline absolute right-2 pointer-events-none">search</span>
            </div>
            <input type="text" value="${escapeHtml(item.description || '')}" placeholder="Description / Specification" 
              class="w-full bg-transparent text-on-surface-variant text-[11px] px-1 py-0.5 border-b border-dashed border-outline-variant/30 focus:border-outline-variant outline-none" 
              onchange="updateItemField(${idx}, 'description', this.value)" />
          </div>
        </td>

        <!-- HSN Code -->
        <td class="py-2.5 px-2 text-center">
          <input type="text" value="${escapeHtml(item.hsn || '998315')}" placeholder="HSN" 
            class="w-full bg-surface-container-low text-on-surface font-mono font-bold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
            onchange="updateItemField(${idx}, 'hsn', this.value)" />
        </td>

        <!-- Qty & Unit Dropdown -->
        <td class="py-2.5 px-2">
          <div class="flex items-center gap-1">
            <input type="number" min="0.01" step="any" value="${qty}" 
              class="w-14 bg-surface-container-low text-on-surface font-bold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
              oninput="updateItemField(${idx}, 'quantity', parseFloat(this.value) || 1)" />
            <select class="w-16 bg-surface-container-low text-on-surface text-[11px] font-semibold px-1 py-1.5 rounded-lg border border-outline-variant/30 outline-none cursor-pointer" 
              onchange="updateItemField(${idx}, 'unit', this.value)">
              <option value="Unit" ${item.unit === 'Unit' ? 'selected' : ''}>Unit</option>
              <option value="Packs" ${item.unit === 'Packs' ? 'selected' : ''}>Packs</option>
              <option value="Nos" ${item.unit === 'Nos' ? 'selected' : ''}>Nos</option>
              <option value="Session" ${item.unit === 'Session' ? 'selected' : ''}>Session</option>
              <option value="Hours" ${item.unit === 'Hours' ? 'selected' : ''}>Hours</option>
              <option value="Year" ${item.unit === 'Year' ? 'selected' : ''}>Year</option>
              <option value="Kg" ${item.unit === 'Kg' ? 'selected' : ''}>Kg</option>
            </select>
          </div>
        </td>

        <!-- Unit Price (₹) -->
        <td class="py-2.5 px-2 text-right">
          <div class="relative flex items-center">
            <span class="absolute left-2 text-outline text-xs">₹</span>
            <input type="number" min="0" step="any" value="${rate}" 
              class="w-full bg-surface-container-low text-on-surface font-bold text-right text-xs pl-5 pr-2 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none font-tabular" 
              oninput="updateItemField(${idx}, 'rate', parseFloat(this.value) || 0)" />
          </div>
        </td>

        <!-- Tax Type (Exclusive / Inclusive) -->
        <td class="py-2.5 px-2 text-center">
          <select class="w-full bg-surface-container-low text-on-surface font-semibold text-[11px] px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none cursor-pointer" 
            onchange="updateItemField(${idx}, 'taxType', this.value)">
            <option value="Exclusive" ${taxType !== 'Inclusive' ? 'selected' : ''}>Exclusive</option>
            <option value="Inclusive" ${taxType === 'Inclusive' ? 'selected' : ''}>Inclusive</option>
          </select>
        </td>

        <!-- Discount % -->
        <td class="py-2.5 px-2 text-center">
          <input type="number" min="0" max="100" step="any" value="${discPercent}" 
            placeholder="0%" 
            class="w-full bg-surface-container-low text-on-surface font-semibold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
            oninput="updateItemField(${idx}, 'discountPercent', parseFloat(this.value) || 0)" />
        </td>

        <!-- Taxable Value (Computed) -->
        <td class="py-2.5 px-2 text-right font-mono font-bold text-xs text-on-surface font-tabular">
          ${formatINR(taxableVal)}
        </td>

        <!-- GST Rate Dropdown -->
        <td class="py-2.5 px-2 text-center">
          <select class="w-full bg-surface-container-low text-on-surface font-bold text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none cursor-pointer" 
            onchange="updateItemField(${idx}, 'gstRate', parseFloat(this.value))">
            <option value="18" ${gstRate === 18 ? 'selected' : ''}>18%</option>
            <option value="12" ${gstRate === 12 ? 'selected' : ''}>12%</option>
            <option value="5" ${gstRate === 5 ? 'selected' : ''}>5%</option>
            <option value="28" ${gstRate === 28 ? 'selected' : ''}>28%</option>
            <option value="0" ${gstRate === 0 ? 'selected' : ''}>0%</option>
          </select>
        </td>

        <!-- Total Amt (Computed) -->
        <td class="py-2.5 px-3 text-right font-mono font-bold text-xs text-on-surface font-tabular">
          ${formatINR(lineTotal)}
        </td>

        <!-- Delete Action -->
        <td class="py-2.5 px-2 text-center">
          <button type="button" class="w-7 h-7 rounded-md flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors mx-auto" 
            title="Delete Item" onclick="removeCreateInvoiceItem(${idx})">
            <span class="material-symbols-outlined text-[16px] text-red-500 hover:text-red-700">delete</span>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  recalculateCreateInvoice();
}

function updateItemField(idx, field, value) {
  if (activeCreateInvoiceItems[idx]) {
    activeCreateInvoiceItems[idx][field] = value;
    recalculateCreateInvoice();
  }
}

function addCreateInvoiceItem() {
  activeCreateInvoiceItems.push({
    id: `ci-${Date.now()}`,
    name: '',
    description: '',
    hsn: '998315',
    quantity: 1,
    unit: 'Unit',
    rate: 0,
    taxType: 'Exclusive',
    discountPercent: 0,
    gstRate: 18
  });
  renderCreateInvoiceItems();
}

function removeCreateInvoiceItem(idx) {
  if (activeCreateInvoiceItems.length <= 1) {
    triggerToast('Invoice must have at least one line item');
    return;
  }
  activeCreateInvoiceItems.splice(idx, 1);
  renderCreateInvoiceItems();
}

function recalculateCreateInvoice() {
  const custSelect = document.getElementById('create-inv-customer');
  const custId = custSelect ? custSelect.value : window.gstStore.customers[0].id;
  const cust = window.gstStore.customers.find(c => c.id === custId) || window.gstStore.customers[0];
  
  const sellerStateCode = window.gstStore.seller.stateCode || '27';
const isIntraState =
    String(getInvoiceSupply(cust).code) ===
    String(sellerStateCode);

  let subtotal = 0;
  let totalDiscount = 0;
  let taxableSubtotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

activeCreateInvoiceItems.forEach((item, idx) => {
    const qty = parseFloat(item.quantity) || 1;
    const rate = parseFloat(item.rate) || 0;
    const discPercent = parseFloat(item.discountPercent) || 0;
    const gstRate = item.gstRate !== undefined ? parseFloat(item.gstRate) : 18;
    const taxType = item.taxType || 'Exclusive';

    const gross = qty * rate;
    const disc = gross * (discPercent / 100);
    subtotal += gross;
    totalDiscount += disc;

    let lineTaxable = 0;
    let lineGst = 0;

    if (taxType === 'Inclusive') {
      const eff = gross - disc;
      lineTaxable = eff / (1 + (gstRate / 100));
      lineGst = eff - lineTaxable;
    } else {
      lineTaxable = gross - disc;
      lineGst = lineTaxable * (gstRate / 100);
    }

    taxableSubtotal += lineTaxable;
    // Update the displayed invoice row immediately
const row = document.querySelector(
    `#create-line-items-container tr[data-item-idx="${idx}"]`
);

if (row && row.cells.length >= 10) {
    row.cells[7].textContent = formatINR(lineTaxable);

    row.cells[9].textContent = formatINR(
        lineTaxable + lineGst
    );
}

    if (isIntraState) {
      const halfTax = lineGst / 2;
      cgstTotal += halfTax;
      sgstTotal += halfTax;
    } else {
      igstTotal += lineGst;
    }
  });

  // Factor other charges and invoice level discount
  const otherChargesInput = document.getElementById('input-other-charges');
  const otherCharges = otherChargesInput ? parseFloat(otherChargesInput.value) || 0 : 0;

  const invDiscountInput = document.getElementById('input-invoice-discount');
  const invDiscount = invDiscountInput ? parseFloat(invDiscountInput.value) || 0 : 0;

  const totalGst = cgstTotal + sgstTotal + igstTotal;
  const totalBeforeRound = Math.max(0, taxableSubtotal + totalGst + otherCharges - invDiscount);
  const grandTotalRounded = Math.round(totalBeforeRound);
  const roundOff = grandTotalRounded - totalBeforeRound;

  // Update UI Elements
  const taxableEl = document.getElementById('create-summary-taxable');
  if (taxableEl) taxableEl.textContent = formatINR(taxableSubtotal);

  const totalGstEl = document.getElementById('create-summary-total-gst');
  if (totalGstEl) totalGstEl.textContent = formatINR(totalGst);

  const cgstEl = document.getElementById('create-summary-cgst');
  if (cgstEl) cgstEl.textContent = formatINR(cgstTotal);

  const sgstEl = document.getElementById('create-summary-sgst');
  if (sgstEl) sgstEl.textContent = formatINR(sgstTotal);

  const igstEl = document.getElementById('create-summary-igst');
  if (igstEl) igstEl.textContent = formatINR(igstTotal);

  const subtotalEl = document.getElementById('create-summary-subtotal');
  if (subtotalEl) subtotalEl.textContent = formatINR(taxableSubtotal + totalGst);

  const discountEl = document.getElementById('create-summary-discount');
  if (discountEl) discountEl.textContent = (totalDiscount + invDiscount) > 0 ? `-${formatINR(totalDiscount + invDiscount)}` : '₹0.00';

  const roundOffEl = document.getElementById('create-summary-roundoff');
  if (roundOffEl) roundOffEl.textContent = (roundOff >= 0 ? '+' : '') + formatINR(roundOff);

  const grandTotalEl = document.getElementById('create-summary-grandtotal');
  if (grandTotalEl) grandTotalEl.textContent = formatINR(grandTotalRounded, true, 0);

  const wordsEl = document.getElementById('create-summary-words');
  if (wordsEl) wordsEl.textContent = numberToWordsINR(grandTotalRounded);

  return {
    subtotal,
    totalDiscount: totalDiscount + invDiscount,
    taxableSubtotal,
    cgstTotal,
    sgstTotal,
    igstTotal,
    totalGst,
    otherCharges,
    invDiscount,
    roundOff,
    grandTotal: grandTotalRounded,
    words: numberToWordsINR(grandTotalRounded)
  };
}

// Save & Generate Invoice Handler
function submitCreateInvoice(isDraft = false) {

    // ==========================================
    // INVOICE NUMBER - PREVENT DUPLICATE PREFIX
    // ==========================================

    const rawNumber =
        document.getElementById('create-inv-number').value.trim()
        || window.gstStore.getNextInvoiceNumber();

    const match = rawNumber.match(/(\d+)$/);

    if (!match) {
        triggerToast('Invalid invoice number');
        return;
    }

    const serialNumber = match[1];

    const docTypeRadio = document.querySelector(
        'input[name="create-doc-type"]:checked'
    );

    let prefix = 'SSS/INV/2627/';
    let referencePrefix = 'SSS/INV/26-27/';
    let selectedDocType = 'TAX INVOICE';

    if (docTypeRadio?.value === 'bill-of-supply') {

        prefix = 'BOS/26/';
        referencePrefix = prefix;
        selectedDocType = 'BILL OF SUPPLY';

    } else if (docTypeRadio?.value === 'export-invoice') {

        prefix = 'EXP/26/';
        referencePrefix = prefix;
        selectedDocType = 'EXPORT INVOICE';

    }

    const invNumber = prefix + serialNumber;

    const internalReference =
        referencePrefix + serialNumber;

    if (invNumber.length > 16) {
        triggerToast('Invoice number exceeds 16 characters');
        return;
    }

    if (window.gstStore.invoices.some(
        inv => inv.invoiceNumber === invNumber
    )) {
        triggerToast('Invoice number already exists');
        return;
    }

    // ==========================================
    // INVOICE DATE AND CUSTOMER
    // ==========================================

    const issueDate = document.getElementById(
        'create-inv-date'
    ).value;

    const dueDate = document.getElementById(
        'create-inv-due-date'
    ).value;

    const custSelect = document.getElementById(
        'create-inv-customer'
    );

    const custId = custSelect.value;

    const cust = window.gstStore.customers.find(
        c => c.id === custId
    );

    if (!cust) {
        triggerToast('Please select a buyer');
        return;
    }

    const isIntraState =
        cust.stateCode === window.gstStore.seller.stateCode;

    const totals = recalculateCreateInvoice();

    // ==========================================
    // INVOICE ITEMS
    // ==========================================

    const formattedItems = activeCreateInvoiceItems.map(
        (it, idx) => {

            const qty = parseFloat(it.quantity) || 1;
            const rate = parseFloat(it.rate) || 0;
            const discPercent = parseFloat(it.discountPercent) || 0;

            const gst = it.gstRate !== undefined
                ? parseFloat(it.gstRate)
                : 18;

            const taxType = it.taxType || 'Exclusive';

            let gross = qty * rate;
            let disc = gross * (discPercent / 100);
            let taxable = 0;
            let gstAmt = 0;

            if (taxType === 'Inclusive') {

                let eff = gross - disc;

                taxable = eff / (1 + gst / 100);
                gstAmt = eff - taxable;

            } else {

                taxable = gross - disc;
                gstAmt = taxable * (gst / 100);

            }

            return {
                id: `item-${idx + 1}`,
                name: it.name || 'Goods / Service Item',
                description: it.description || '',
                hsn: it.hsn || '998315',
                quantity: qty,
                unit: it.unit || 'Unit',
                rate: rate,
                taxType: taxType,
                discountPercent: discPercent,
                taxableAmount: taxable,
                gstRate: gst,

                cgstRate: isIntraState ? gst / 2 : 0,
                sgstRate: isIntraState ? gst / 2 : 0,
                igstRate: isIntraState ? 0 : gst,

                cgstAmount: isIntraState ? gstAmt / 2 : 0,
                sgstAmount: isIntraState ? gstAmt / 2 : 0,
                igstAmount: isIntraState ? 0 : gstAmt,

                total: taxable + gstAmt
            };

        }
    );

    // ==========================================
    // CREATE INVOICE OBJECT
    // ==========================================

    const newInvoice = {

        id: invNumber,
        invoiceNumber: invNumber,
        internalReference: internalReference,

        docType: selectedDocType,
        docCategory: 'ORIGINAL FOR RECIPIENT',

        issueDate: issueDate,

        issueTime: new Date().toLocaleTimeString(
            'en-US',
            {
                hour: '2-digit',
                minute: '2-digit'
            }
        ),

        dueDate: dueDate,

        customerId: cust.id,
        customerName: cust.name,
        customerGstin: cust.gstin,
        customerAddress: cust.address,

        dispatchAddress: window.activeCustomDispatchAddress
            ? window.activeCustomDispatchAddress.fullText
            : (
                cust.dispatchAddress ||
                window.gstStore.seller.address
            ),

        shippingAddress: window.activeCustomShippingAddress
            ? window.activeCustomShippingAddress.fullText
            : cust.address,

        consigneeName: window.activeCustomShippingAddress
            ? window.activeCustomShippingAddress.name
            : cust.name,

        consigneeGstin: window.activeCustomShippingAddress
            ? (
                window.activeCustomShippingAddress.gstin ||
                cust.gstin
            )
            : cust.gstin,

        consigneeAddress: window.activeCustomShippingAddress
            ? window.activeCustomShippingAddress.fullText
            : cust.address,

        consigneeState: window.activeCustomShippingAddress
            ? window.activeCustomShippingAddress.state
            : cust.state,

        placeOfSupply: `${cust.stateCode} - ${cust.state}`,
        stateCode: cust.stateCode,

        reverseCharge: 'No',

        vehicleNumber: document.getElementById(
            'create-inv-vehicle-number'
        )?.value.trim() || '',

        transportMode: document.getElementById(
            'create-inv-transport-mode'
        )?.value || '',

        salesPerson: document.getElementById(
            'create-inv-sales-person'
        )?.value.trim() || '',

        isEInvoiced: false,
        irn: '',

        status: isDraft ? 'DRAFT' : 'UNPAID',

        items: formattedItems,

        taxableSubtotal: totals.taxableSubtotal,

        cgstTotal: totals.cgstTotal,
        sgstTotal: totals.sgstTotal,
        igstTotal: totals.igstTotal,

        roundOff: totals.roundOff,

        grandTotal: totals.grandTotal,
        amountInWords: totals.words,

        paidAmount: 0,
        dueAmount: totals.grandTotal,

        settlementDetails: null,

        terms: document.getElementById(
            'create-inv-terms'
        )?.value || '1. Payment due within 15 days.'

    };

    // ==========================================
    // ADDITIONAL INVOICE DETAILS
    // ==========================================

    Object.assign(
        newInvoice,
        getAdditionalInvoiceData()
    );

    const supply = getInvoiceSupply(cust);

    newInvoice.placeOfSupply =
        supply.code + ' - ' + supply.name;

    newInvoice.placeOfSupplyCode = supply.code;

    // ==========================================
    // SAVE INVOICE
    // ==========================================

    window.gstStore.addInvoice(newInvoice);

    activeCreateInvoiceItems = [];

    window.activeCustomDispatchAddress = null;
    window.activeCustomShippingAddress = null;

    resetAddressPreviews();

    triggerToast(
        isDraft
            ? `Draft ${invNumber} saved`
            : `Invoice ${invNumber} saved successfully`
    );

    renderInvoicesList();
    renderDashboard();

    navigateTo(
        'invoice-detail',
        newInvoice.id
    );

}
// ==========================================
// 4. INVOICE DETAIL VIEW (HIGH-STRUCTURE TAX INVOICE)
// ==========================================
function getHsnSummary(items, isIntraState) {
  const map = {};
  items.forEach(item => {
    const hsn = item.hsn || '998315';
    if (!map[hsn]) {
      map[hsn] = {
        hsn: hsn,
        taxableAmount: 0,
        cgstRate: item.cgstRate || 0,
        sgstRate: item.sgstRate || 0,
        igstRate: item.igstRate || 0,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        totalTax: 0
      };
    }
    map[hsn].taxableAmount += item.taxableAmount || 0;
    map[hsn].cgstAmount += item.cgstAmount || 0;
    map[hsn].sgstAmount += item.sgstAmount || 0;
    map[hsn].igstAmount += item.igstAmount || 0;
    map[hsn].totalTax += (item.cgstAmount || 0) + (item.sgstAmount || 0) + (item.igstAmount || 0);
  });
  return Object.values(map);
}

function renderInvoiceDetail(invId) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;
  window.gstStore.activeInvoiceId = inv.id;

  const seller = window.gstStore.seller;
  const logoEl = document.getElementById(
    'detail-seller-logo'
);

if (logoEl) {

    logoEl.src =
        seller.logo ||
        seller.logoUrl ||
        seller.logoData ||
        'assets/sasmith-logo.jpg';

}
  const isIntraState = inv.stateCode === seller.stateCode;

  // Header meta
  const invNoEl = document.getElementById('detail-inv-no');
  if (invNoEl) invNoEl.textContent = inv.invoiceNumber;

  const statusBadge = document.getElementById('detail-status-badge');
  if (statusBadge) statusBadge.innerHTML = getStatusBadgeHTML(inv.status);

  const dateEl = document.getElementById('detail-date');
  if (dateEl) {
    const dParts = (inv.issueDate || '').split('-');
    const formattedDate = dParts.length === 3 && dParts[0].length === 4 ? `${dParts[2]}-${dParts[1]}-${dParts[0]}` : inv.issueDate;
    dateEl.textContent = formattedDate;
  }

  // Transport & Dispatch meta
  const revEl = document.getElementById('detail-reverse-charge');
  if (revEl) revEl.textContent = inv.reverseCharge || 'NO';

  const vehEl = document.getElementById('detail-vehicle-no');
  if (vehEl) vehEl.textContent = inv.vehicleNumber || '-';

  const transEl = document.getElementById('detail-transport-mode');
  if (transEl) transEl.textContent = inv.transportMode || '-';

  const spEl = document.getElementById('detail-salesperson');
  if (spEl) spEl.textContent = inv.salesPerson || '-';

  // IRN Strip
  const shortIrn = inv.irn ? `${inv.irn.substring(0, 14)}...${inv.irn.substring(56)}` : 'IRN Verified';
  const irnTextEl = document.getElementById('detail-irn-text');
  if (irnTextEl) irnTextEl.textContent = `IRN: ${shortIrn}`;
  const copyBtn = document.getElementById('detail-irn-copy-btn');
  if (copyBtn) {
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(inv.irn || '');
      triggerToast('Full 64-character IRN Hash copied!');
    };
  }

  // Seller Details
  const selNameEl = document.getElementById('detail-seller-name');
  if (selNameEl) selNameEl.textContent = seller.companyName;

  const selAddrEl = document.getElementById('detail-seller-address');
  if (selAddrEl) selAddrEl.textContent = seller.address;

  const selEmailEl = document.getElementById('detail-seller-email');
  if (selEmailEl) selEmailEl.textContent = seller.email || 'sathishnivi8866@gmail.com';

  const selGstinEl = document.getElementById('detail-seller-gstin');
  if (selGstinEl) selGstinEl.textContent = seller.gstin;

  const selStateCodeEl = document.getElementById('detail-seller-state-code');
  if (selStateCodeEl) selStateCodeEl.textContent = seller.stateCode || '33';

  const selStateEl = document.getElementById('detail-seller-state');
  if (selStateEl) selStateEl.textContent = `${seller.state} (${seller.stateCode})`;

  const selPanEl = document.getElementById('detail-seller-pan');
  if (selPanEl) selPanEl.textContent = seller.pan;

  const selPhoneEl = document.getElementById('detail-seller-phone');
  if (selPhoneEl) selPhoneEl.textContent = seller.phone || '9976644440';

  // Buyer Details
  const buyNameEl = document.getElementById('detail-buyer-name');
  if (buyNameEl) buyNameEl.textContent = inv.customerName;

  const buyAddrEl = document.getElementById('detail-buyer-address');
  if (buyAddrEl) buyAddrEl.textContent = inv.customerAddress;

  const buyPhoneEl = document.getElementById('detail-buyer-phone');
  if (buyPhoneEl) buyPhoneEl.textContent = inv.customerPhone || '9842371148';

  const buyGstinEl = document.getElementById('detail-buyer-gstin');
  if (buyGstinEl) buyGstinEl.textContent = inv.customerGstin || 'URP';

  const buyStateCodeEl = document.getElementById('detail-buyer-state-code');
  if (buyStateCodeEl) buyStateCodeEl.textContent = inv.stateCode || '33';

  const buyStateEl = document.getElementById('detail-buyer-state');
  if (buyStateEl) buyStateEl.textContent = inv.placeOfSupply ? inv.placeOfSupply.replace(/^\d+\s*-\s*/, '') : 'Tamil Nadu';

  const buyStatePosEl = document.getElementById('detail-buyer-state-pos');
  if (buyStatePosEl) buyStatePosEl.textContent = `State: ${inv.placeOfSupply} | POS: ${inv.stateCode || '33'}`;

  // Consignee Details
  const conNameEl = document.getElementById('detail-consignee-name');
  if (conNameEl) conNameEl.textContent = inv.consigneeName || inv.customerName;

  const conAddrEl = document.getElementById('detail-consignee-address');
  if (conAddrEl) conAddrEl.textContent = inv.shippingAddress || inv.consigneeAddress || inv.customerAddress;

  const conStateEl = document.getElementById('detail-consignee-state');
  if (conStateEl) conStateEl.textContent = inv.consigneeState || (inv.placeOfSupply ? inv.placeOfSupply.replace(/^\d+\s*-\s*/, '') : 'Tamil Nadu');

  const dispatchAddrEl = document.getElementById('detail-dispatch-address');
  if (dispatchAddrEl) dispatchAddrEl.textContent = inv.dispatchAddress || inv.sellerAddress || 'Plot No. 42, Tech Horizon Park, Baner Road, Pune, Maharashtra - 411057';

  const dueDateEl = document.getElementById('detail-due-date');
  if (dueDateEl) dueDateEl.textContent = inv.dueDate;

  // Items List Table (with blue #e0edff tinted Taxable Value column and authentic vertical borders)
  const itemsContainer = document.getElementById('detail-items-container');
  if (itemsContainer) {
    const itemsCountEl = document.getElementById('detail-items-count');
    if (itemsCountEl) itemsCountEl.textContent = `${inv.items.length} Line Items`;

    const itemRows = inv.items.map((item, idx) => {
      const cgstR = (item.cgstRate || 0).toFixed(2) + '%';
      const cgstA = (item.cgstAmount || 0).toFixed(2);
      const sgstR = (item.sgstRate || 0).toFixed(2) + '%';
      const sgstA = (item.sgstAmount || 0).toFixed(2);
      const rateVal = Number(item.rate || 0).toFixed(2);
      const taxVal = Number(item.taxableAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const totVal = Number(item.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      return `
        <tr class="text-xs text-slate-900 divide-x divide-slate-900 border-b border-slate-900 hover:bg-slate-50/50">
          <td class="p-1.5 text-center font-medium">${idx + 1}</td>
          <td class="p-1.5 text-left font-bold text-slate-950">${item.name}</td>
          <td class="p-1.5 text-center font-mono">${item.hsn}</td>
          <td class="p-1.5 text-center font-medium">${item.quantity}</td>
          <td class="p-1.5 text-center font-medium">${item.unit}</td>
          <td class="p-1.5 text-right font-medium">${rateVal}</td>
          <td class="p-1.5 text-right font-medium">${taxVal}</td>
          <td class="p-1 text-center font-medium">${cgstR}</td>
          <td class="p-1 text-right font-medium">${cgstA}</td>
          <td class="p-1 text-center font-medium">${sgstR}</td>
          <td class="p-1 text-right font-medium">${sgstA}</td>
          <td class="p-1.5 text-right font-bold text-slate-950 whitespace-nowrap">₹ ${totVal}</td>
        </tr>
      `;
    }).join('');

    // Add empty rows to match authentic paper invoice height
    let emptyRows = '';
    const minRows = 7;
    const remaining = Math.max(0, minRows - inv.items.length);
    for (let i = 0; i < remaining; i++) {
      emptyRows += `
        <tr class="text-xs divide-x divide-slate-900 border-b border-slate-900/30 h-8">
          <td class="p-1.5 text-center text-transparent">-</td>
          <td class="p-1.5"></td>
          <td class="p-1.5"></td>
          <td class="p-1.5"></td>
          <td class="p-1.5"></td>
          <td class="p-1.5"></td>
          <td class="p-1.5"></td>
          <td class="p-1"></td>
          <td class="p-1"></td>
          <td class="p-1"></td>
          <td class="p-1"></td>
          <td class="p-1.5"></td>
        </tr>
      `;
    }

    itemsContainer.innerHTML = itemRows + emptyRows;
  }

  // Statutory HSN / SAC Tax Summary Grid
  const hsnContainer = document.getElementById('detail-hsn-summary-body');
  const thCgst = document.getElementById('detail-hsn-th-cgst');
  const thSgst = document.getElementById('detail-hsn-th-sgst');
  if (thCgst) thCgst.textContent = isIntraState ? 'CGST (Rate/Amt)' : 'IGST (Rate/Amt)';
  if (thSgst) thSgst.textContent = isIntraState ? 'SGST (Rate/Amt)' : '-';

  if (hsnContainer) {
    const hsnRows = getHsnSummary(inv.items, isIntraState);
    hsnContainer.innerHTML = hsnRows.map(h => `
      <tr class="hover:bg-surface-container-low transition-colors border-b border-outline-variant/15 text-[10px] font-tabular">
        <td class="py-1 px-2.5 font-mono font-bold text-on-surface border-r border-outline-variant/30">${h.hsn}</td>
        <td class="py-1 px-2.5 text-right font-semibold border-r border-outline-variant/30">${formatINR(h.taxableAmount)}</td>
        ${isIntraState ? `
          <td class="py-1 px-2.5 text-right border-r border-outline-variant/30">${h.cgstRate}% (${formatINR(h.cgstAmount)})</td>
          <td class="py-1 px-2.5 text-right border-r border-outline-variant/30">${h.sgstRate}% (${formatINR(h.sgstAmount)})</td>
        ` : `
          <td class="py-1 px-2.5 text-right border-r border-outline-variant/30">${h.igstRate}% (${formatINR(h.igstAmount)})</td>
          <td class="py-1 px-2.5 text-right text-outline border-r border-outline-variant/30">-</td>
        `}
        <td class="py-1 px-2.5 text-right font-bold text-on-surface">${formatINR(h.totalTax)}</td>
      </tr>
    `).join('');
  }

  // Financial Breakdown
  const taxSubEl = document.getElementById('detail-taxable-subtotal');
  if (taxSubEl) taxSubEl.textContent = `₹ ${inv.taxableSubtotal.toFixed(2)}`;

  const grandSubEl = document.getElementById('detail-grand-total-sub');
  if (grandSubEl) grandSubEl.textContent = `₹ ${inv.grandTotal.toFixed(1)}`;

  const balDueEl = document.getElementById('detail-balance-due');
  if (balDueEl) {
    const dueAmt = inv.dueAmount !== undefined ? inv.dueAmount : inv.grandTotal;
    balDueEl.textContent = `₹ ${dueAmt.toFixed(2)}`;
  }

  const cgstRow = document.getElementById('detail-cgst-row');
  const sgstRow = document.getElementById('detail-sgst-row');
  const igstRow = document.getElementById('detail-igst-row');

  if (isIntraState) {
    if (cgstRow) {
      cgstRow.classList.remove('hidden');
      const cgstValEl = document.getElementById('detail-cgst-val');
      if (cgstValEl) cgstValEl.textContent = formatINR(inv.cgstTotal);
    }
    if (sgstRow) {
      sgstRow.classList.remove('hidden');
      const sgstValEl = document.getElementById('detail-sgst-val');
      if (sgstValEl) sgstValEl.textContent = formatINR(inv.sgstTotal);
    }
    if (igstRow) igstRow.classList.add('hidden');
  } else {
    if (cgstRow) cgstRow.classList.add('hidden');
    if (sgstRow) sgstRow.classList.add('hidden');
    if (igstRow) {
      igstRow.classList.remove('hidden');
      const igstValEl = document.getElementById('detail-igst-val');
      if (igstValEl) igstValEl.textContent = formatINR(inv.igstTotal);
    }
  }

  const roundOffEl = document.getElementById('detail-roundoff-val');
  if (roundOffEl) {
    const ro = inv.roundOff || 0;
    roundOffEl.textContent = (ro >= 0 ? '+' : '') + formatINR(ro);
  }

  const grandTotEl = document.getElementById('detail-grand-total');
  if (grandTotEl) grandTotEl.textContent = `₹ ${inv.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const wordsEl = document.getElementById('detail-amount-words');
  if (wordsEl) wordsEl.textContent = inv.amountInWords || numberToWordsINR(inv.grandTotal);

  // Bank Info
  const bankAccNameEl = document.getElementById('detail-bank-acc-name');
  if (bankAccNameEl) bankAccNameEl.textContent = seller.companyName;

  const bankNameEl = document.getElementById('detail-bank-name');
  if (bankNameEl) bankNameEl.textContent = seller.bankName;

  const bankBranchEl = document.getElementById('detail-bank-branch');
  if (bankBranchEl) bankBranchEl.textContent = seller.branch;

  const bankAccEl = document.getElementById('detail-bank-account');
  if (bankAccEl) bankAccEl.textContent = seller.accountNumber;

  const bankIfscEl = document.getElementById('detail-bank-ifsc');
  if (bankIfscEl) bankIfscEl.textContent = seller.ifsc;

  const sealEl = document.getElementById('detail-company-seal-tag');
  if (sealEl) sealEl.textContent = `For, ${seller.companyName}`;

  const sigEl = document.getElementById('detail-signatory');
  if (sigEl) sigEl.textContent = seller.authorizedSignatory || 'Authorised Signatory';

  const termsEl = document.getElementById('detail-terms-text');
  if (termsEl && inv.terms) termsEl.textContent = inv.terms.replace(/\\n/g, ' ');

  // Settlement & Audit Section
  const settlementCard = document.getElementById('detail-settlement-card');
  if (settlementCard) {
    if (inv.status === 'PAID' && inv.settlementDetails) {
      settlementCard.innerHTML = `
        <div class="flex items-start gap-space-sm">
          <div class="w-9 h-9 rounded-full bg-obsidian-100 text-obsidian-800 flex items-center justify-center shrink-0 mt-0.5">
            <span class="material-symbols-outlined text-[20px]">account_balance_wallet</span>
          </div>
          <div class="flex flex-col min-w-0 flex-1">
            <div class="flex items-center justify-between">
              <span class="font-label-lg text-label-lg text-on-surface font-bold">Full Payment Received</span>
              <span class="font-label-lg text-label-lg text-obsidian-700 font-bold font-tabular">${formatINR(inv.grandTotal)}</span>
            </div>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Settled via ${inv.settlementDetails.paymentMode} (Ref: <span class="font-mono font-bold text-on-surface">${inv.settlementDetails.referenceNumber}</span>)
            </p>
            <div class="flex items-center gap-space-xs mt-2 text-surface-tint font-body-sm text-[11px]">
              <span class="material-symbols-outlined text-[14px]">event</span>
              <span>${inv.settlementDetails.settlementDate}</span>
              <span class="mx-1">•</span>
              <span class="text-obsidian-700 font-bold">Auto-Reconciled</span>
            </div>
          </div>
        </div>
        <div class="p-space-sm rounded-lg bg-surface-container-low flex items-center justify-between mt-2">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px] text-surface-tint">verified</span>
            <span class="font-body-sm text-body-sm text-on-surface">Bank Voucher: #${inv.settlementDetails.voucherNumber}</span>
          </div>
          <button class="font-label-sm text-label-sm text-primary hover:underline font-bold" onclick="triggerToast('Opening digital bank voucher #${inv.settlementDetails.voucherNumber}')">
            View Voucher
          </button>
        </div>
      `;
    } else {
      const isPartial = inv.status === 'PARTIALLY_PAID';
      settlementCard.innerHTML = `
        <div class="flex items-start gap-space-sm">
          <div class="w-9 h-9 rounded-full ${isPartial ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'} flex items-center justify-center shrink-0 mt-0.5">
            <span class="material-symbols-outlined text-[20px]">${isPartial ? 'pie_chart' : 'pending_actions'}</span>
          </div>
          <div class="flex flex-col min-w-0 flex-1">
            <div class="flex items-center justify-between">
              <span class="font-label-lg text-label-lg text-on-surface font-bold">${isPartial ? 'Partially Paid' : (inv.status === 'OVERDUE' ? 'Payment Overdue' : 'Awaiting Payment')}</span>
              <span class="font-label-lg text-label-lg text-error font-bold font-tabular">Due: ${formatINR(inv.dueAmount || inv.grandTotal)}</span>
            </div>
            ${isPartial ? `
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Paid so far: <strong class="text-obsidian-700">${formatINR(inv.paidAmount)}</strong> of ${formatINR(inv.grandTotal)}
              </p>
            ` : `
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Due Date: <span class="font-semibold text-on-surface">${inv.dueDate}</span>
              </p>
            `}
            <div class="flex items-center gap-2 mt-3 flex-wrap">
              <button class="px-3.5 py-1.5 rounded-lg bg-obsidian-600 hover:bg-obsidian-700 text-white font-label-sm text-label-sm font-bold transition-all shadow-sm flex items-center gap-1" onclick="openPaymentModal('${inv.id}')">
                <span class="material-symbols-outlined text-[16px]">payments</span>
                <span>Record Payment</span>
              </button>
              <button class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm transition-all flex items-center gap-1 font-semibold" onclick="openWhatsAppModal('${inv.id}')">
                <span class="material-symbols-outlined text-[16px]">chat</span>
                <span>Send WhatsApp Reminder</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }
  }
renderCommonInvoicePreview(inv);
  // Wire buttons on detail screen
  document.getElementById('detail-whatsapp-btn').onclick = () => openWhatsAppModal(inv.id);
  document.getElementById('detail-pdf-btn').onclick = () => printInvoice(inv.id);
  document.getElementById('detail-more-eway').onclick = () => openEWayModal(inv.id);
  document.getElementById('detail-more-duplicate').onclick = () => duplicateInvoice(inv.id);
  document.getElementById('detail-more-credit').onclick = () => openCreditNoteModal(inv.id);
document.getElementById('detail-pdf-btn').onclick =
    () => downloadWhatsAppInvoicePdf(inv);
}

// ==========================================
// 5. RECORD PAYMENT MODAL (DYNAMIC PARTIAL/FULL)
// ==========================================
let currentPaymentInvoiceId = null;

function openPaymentModal(invId) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;
  currentPaymentInvoiceId = inv.id;

  const modal = document.getElementById('payment-record-modal');
  document.getElementById('pay-modal-inv-num').textContent = inv.invoiceNumber;
  document.getElementById('pay-modal-buyer').textContent = inv.customerName;
  document.getElementById('pay-modal-total').textContent = formatINR(inv.grandTotal);
  document.getElementById('pay-modal-due').textContent = formatINR(inv.dueAmount || inv.grandTotal);

  const amtInput = document.getElementById('pay-modal-amount');
  if (amtInput) amtInput.value = inv.dueAmount || inv.grandTotal;

  const dateInput = document.getElementById('pay-modal-date');
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

  const refInput = document.getElementById('pay-modal-ref');
  if (refInput) refInput.value = `HDFC-N${Math.floor(10000000 + Math.random() * 90000000)}`;

  if (modal) modal.classList.remove('hidden');
}

function closePaymentModal() {
  const modal = document.getElementById('payment-record-modal');
  if (modal) modal.classList.add('hidden');
}

function submitPaymentRecord() {
  if (!currentPaymentInvoiceId) return;
  const amt = parseFloat(document.getElementById('pay-modal-amount').value) || 0;
  const mode = document.getElementById('pay-modal-mode').value;
  const ref = document.getElementById('pay-modal-ref').value.trim() || `REF-${Date.now()}`;

  if (amt <= 0) {
    triggerToast('Please enter a valid payment amount');
    return;
  }

  window.gstStore.recordPayment(currentPaymentInvoiceId, amt, mode, ref);
  closePaymentModal();
  triggerToast(`Payment of ${formatINR(amt)} recorded successfully!`);

  renderInvoicesList();
  renderDashboard();
  if (currentView === 'invoice-detail') {
    renderInvoiceDetail(currentPaymentInvoiceId);
  }
}

// ==========================================
// 6. CREDIT NOTE MODAL
// ==========================================
function openCreditNoteModal(invId) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;

  const modal = document.getElementById('credit-note-modal');
  document.getElementById('cn-inv-num').textContent = inv.invoiceNumber;
  document.getElementById('cn-customer').textContent = inv.customerName;
  document.getElementById('cn-amount').value = Math.round(inv.grandTotal * 0.1);

  if (modal) modal.classList.remove('hidden');
}

function closeCreditNoteModal() {
  const modal = document.getElementById('credit-note-modal');
  if (modal) modal.classList.add('hidden');
}

function submitCreditNote() {
  const cnNum = `CN-2026-${Math.floor(100 + Math.random() * 900)}`;
  closeCreditNoteModal();
  triggerToast(`Credit Note #${cnNum} issued against invoice`);
}

// ==========================================
// 7. QUOTATIONS CONTROLLER & ESTIMATES BUILDER
// ==========================================
function renderQuotationsView() {
  const tbody = document.getElementById('quotations-table-body');
  if (!tbody) return;

  const metrics = window.gstStore.getQuotationMetrics();

  // Update 4 KPI Cards Across Top
  const countAll = document.getElementById('quote-count-all');
  if (countAll) countAll.textContent = metrics.allCount;
  const amtAll = document.getElementById('quote-amount-all');
  if (amtAll) amtAll.textContent = formatINR(metrics.allTotal, true, 0);

  const countPending = document.getElementById('quote-count-pending');
  if (countPending) countPending.textContent = metrics.pendingCount;
  const amtPending = document.getElementById('quote-amount-pending');
  if (amtPending) amtPending.textContent = formatINR(metrics.pendingTotal, true, 0);

  const countAccepted = document.getElementById('quote-count-accepted');
  if (countAccepted) countAccepted.textContent = metrics.acceptedCount;
  const amtAccepted = document.getElementById('quote-amount-accepted');
  if (amtAccepted) amtAccepted.textContent = formatINR(metrics.acceptedTotal, true, 0);

  const countCancelled = document.getElementById('quote-count-cancelled');
  if (countCancelled) countCancelled.textContent = metrics.cancelledCount;
  const amtCancelled = document.getElementById('quote-amount-cancelled');
  if (amtCancelled) amtCancelled.textContent = formatINR(metrics.cancelledTotal, true, 0);

  // Update Active Tab Styling
  const currentTab = window.gstStore.quotationFilter || 'ALL';
  const tabs = [
    { id: 'quote-tab-all', key: 'ALL' },
    { id: 'quote-tab-pending', key: 'PENDING' },
    { id: 'quote-tab-accepted', key: 'ACCEPTED' },
    { id: 'quote-tab-cancelled', key: 'CANCELLED' }
  ];

  tabs.forEach(t => {
    const el = document.getElementById(t.id);
    if (!el) return;
    const indicator = el.querySelector('div:last-child');
    if (t.key === currentTab) {
      el.className = 'quote-kpi-card cursor-pointer bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-3 border-2 border-[#533db5] dark:border-purple-400 shadow-sm transition-all';
      if (indicator) indicator.className = 'h-1 w-12 bg-[#533db5] dark:bg-purple-400 rounded-full mt-2';
    } else {
      el.className = 'quote-kpi-card cursor-pointer bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-3 border border-outline-variant/30 shadow-sm transition-all';
      if (indicator) indicator.className = 'h-1 w-12 bg-transparent rounded-full mt-2';
    }
  });

  const quotations = window.gstStore.getFilteredQuotations();
  const emptyState = document.getElementById('quotations-empty-state');
  const paginationInfo = document.getElementById('quotation-pagination-info');

  if (paginationInfo) {
    paginationInfo.textContent = quotations.length > 0 ? `1-${quotations.length} of ${quotations.length}` : '0 of 0';
  }

  if (quotations.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');

  tbody.innerHTML = quotations.map(q => {
    let statusClass = 'bg-surface-container-high text-on-surface-variant';
    if (q.status === 'ACCEPTED') {
      statusClass = 'bg-obsidian-100 text-obsidian-900 border border-obsidian-300 font-bold';
    } else if (q.status === 'PENDING') {
      statusClass = 'bg-amber-100 text-amber-900 border border-amber-300 font-bold';
    } else if (q.status === 'CANCELLED') {
      statusClass = 'bg-slate-100 text-slate-700 border border-slate-300';
    }

    return `
      <tr class="hover:bg-surface-container-low/50 transition-colors border-b border-outline-variant/20">
        <td class="py-3 px-4">
          <span class="font-mono font-bold text-xs text-on-surface block">${q.quotationNumber}</span>
          <span class="text-[11px] text-on-surface-variant">Valid: ${q.validUntil}</span>
        </td>
        <td class="py-3 px-3 text-xs font-semibold text-on-surface-variant">${q.date}</td>
        <td class="py-3 px-3">
          <span class="font-bold text-xs text-on-surface block">${escapeHtml(q.customerName)}</span>
          <span class="font-mono text-[11px] text-on-surface-variant">${q.customerGstin || 'Unregistered'}</span>
        </td>
        <td class="py-3 px-3 text-right font-mono font-bold text-xs text-on-surface font-tabular">
          ${formatINR(q.grandTotal)}
        </td>
        <td class="py-3 px-3 text-center">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] ${statusClass}">${q.status}</span>
        </td>
        <td class="py-3 px-4 text-right">
          <div class="flex items-center justify-end gap-1.5">
            <button class="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-lg shadow-sm transition-transform active:scale-95 flex items-center gap-1" 
              title="Convert this Quotation into a Tax Invoice"
              onclick="convertQuotationToInvoice('${q.id}')">
              <span class="material-symbols-outlined text-[14px]">receipt_long</span>
              <span>Convert to Invoice</span>
            </button>
            <button class="w-7 h-7 rounded-md flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors" 
              title="Delete Quotation" onclick="deleteQuotationItem('${q.id}')">
              <span class="material-symbols-outlined text-[15px] text-red-500 hover:text-red-700">delete</span>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function setQuotationFilter(filter) {
  window.gstStore.quotationFilter = filter;
  renderQuotationsView();
}

function handleQuotationSearch(query) {
  window.gstStore.quotationSearch = query;
  renderQuotationsView();
}

function cycleQuotationSort() {
  const current = window.gstStore.quotationSortBy || 'DATE_DESC';
  let next = 'DATE_DESC';
  let label = 'Date (Newest)';

  if (current === 'DATE_DESC') {
    next = 'AMOUNT_DESC';
    label = 'Amount (High)';
  } else if (current === 'AMOUNT_DESC') {
    next = 'AMOUNT_ASC';
    label = 'Amount (Low)';
  } else if (current === 'AMOUNT_ASC') {
    next = 'DATE_ASC';
    label = 'Date (Oldest)';
  } else {
    next = 'DATE_DESC';
    label = 'Date (Newest)';
  }

  window.gstStore.quotationSortBy = next;
  const labelEl = document.getElementById('quote-sort-label');
  if (labelEl) labelEl.textContent = label;
  renderQuotationsView();
}

function deleteQuotationItem(id) {
  if (confirm('Are you sure you want to delete this quotation?')) {
    window.gstStore.deleteQuotation(id);
    triggerToast(`Quotation ${id} deleted`);
    renderQuotationsView();
  }
}

function convertQuotationToInvoice(quoteId) {
  const inv = window.gstStore.convertQuotationToInvoice(quoteId);
  if (!inv) {
    triggerToast('Could not convert quotation');
    return;
  }
  triggerToast(`Quotation ${quoteId} converted to Tax Invoice ${inv.invoiceNumber}!`);
  renderInvoicesList();
  renderDashboard();
  renderQuotationsView();
  navigateTo('invoice-detail', inv.id);
}

// ==========================================
// CREATE QUOTATION FORM CONTROLLER
// ==========================================
function initCreateQuotationForm(existingId = null) {
  const nextNum = window.gstStore.getNextQuotationNumber();
  const numInput = document.getElementById('create-quote-number');
  if (numInput) numInput.value = nextNum;

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('create-quote-date');
  if (dateInput) dateInput.value = today;

  setQuotationValidityDays(15);
  populateQuotationCustomerDropdown();
  populateQuotationCatalogPicker();

  if (existingId) {
    const quote = window.gstStore.getQuotationById(existingId);
    if (quote && quote.items) {
      activeCreateQuotationItems = JSON.parse(JSON.stringify(quote.items));
    }
  } else if (activeCreateQuotationItems.length === 0) {
    activeCreateQuotationItems = [
      {
        id: 'qi-1',
        name: 'Enterprise Cloud Server Hosting',
        description: 'Annual SLA License, Dedicated CPU & Cloud Storage',
        hsn: '998315',
        quantity: 1,
        unit: 'Unit',
        rate: 45000,
        taxType: 'Exclusive',
        discountPercent: 0,
        gstRate: 18
      },
      {
        id: 'qi-2',
        name: 'GST Automated e-Invoicing API Gateway',
        description: 'Integration Pack (10k docs) with real-time IRN generation',
        hsn: '998313',
        quantity: 2,
        unit: 'Packs',
        rate: 10000,
        taxType: 'Exclusive',
        discountPercent: 0,
        gstRate: 18
      }
    ];
  }

  renderCreateQuotationItems();
  setTimeout(() => initSignaturePad(), 60);
}

function setQuotationValidityDays(days) {
  const dateInput = document.getElementById('create-quote-date');
  const baseDate = dateInput && dateInput.value ? new Date(dateInput.value) : new Date();
  baseDate.setDate(baseDate.getDate() + days);
  const dueInput = document.getElementById('create-quote-validity');
  if (dueInput) dueInput.value = baseDate.toISOString().split('T')[0];
}

function handleQuotationPrefixChange(prefix) {
  const numInput = document.getElementById('create-quote-number');
  if (!numInput) return;
  let current = numInput.value.trim();
  current = current.replace(/^(QT-2026-|EST\/26-27\/|PROP\/26\/)/, '');
  numInput.value = (prefix || '') + current;
}

function focusQuotationCustomerPicker() {
  const custSelect = document.getElementById('create-quote-customer');
  if (custSelect) {
    custSelect.focus();
    custSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
    triggerToast('Select buyer for this quotation');
  }
}

function populateQuotationCustomerDropdown(selectedId = null) {
  const custSelect = document.getElementById('create-quote-customer');
  if (!custSelect) return;

  custSelect.innerHTML = window.gstStore.customers.map(c => 
    `<option value="${c.id}">${c.name} (${c.stateCode} - ${c.state})</option>`
  ).join('');

  if (selectedId) {
    custSelect.value = selectedId;
  } else {
    custSelect.value = window.gstStore.customers[0].id;
  }

  const current = window.gstStore.customers.find(c => c.id === custSelect.value);
  updateQuotationSelectedCustomerDisplay(current);
}

function handleQuotationCustomerChange(e) {
  const custId = e.target.value;
  const cust = window.gstStore.customers.find(c => c.id === custId);
  if (cust) updateQuotationSelectedCustomerDisplay(cust);
}

function updateQuotationSelectedCustomerDisplay(cust) {
  if (!cust) return;
  const nameEl = document.getElementById('create-quote-cust-name');
  if (nameEl) nameEl.textContent = cust.name;
  const gstinEl = document.getElementById('create-quote-cust-gstin');
  if (gstinEl) gstinEl.textContent = `GSTIN: ${cust.gstin}`;
  const posEl = document.getElementById('create-quote-cust-pos');
  if (posEl) posEl.textContent = `${cust.state} (${cust.stateCode})`;
  const catEl = document.getElementById('create-quote-cust-category');
  if (catEl) catEl.textContent = cust.category || 'Regular Taxpayer';
  const addrEl = document.getElementById('create-quote-cust-address');
  if (addrEl) addrEl.textContent = cust.address;

  const contactName = document.getElementById('quote-contact-name');
  if (contactName) contactName.value = cust.contactPerson || cust.name.split(' ')[0] + ' (Admin)';
  const contactPhone = document.getElementById('quote-contact-phone');
  if (contactPhone) contactPhone.value = cust.phone || '+91 98200 11223';
  const contactEmail = document.getElementById('quote-contact-email');
  if (contactEmail) contactEmail.value = cust.email || 'accounts@company.com';

  const sellerStateCode = window.gstStore.seller.stateCode || '27';
  const isIntraState = cust.stateCode === sellerStateCode;
  const tag = document.getElementById('create-quote-tax-tag');
  if (tag) {
    tag.textContent = isIntraState
      ? `Intra-State (${sellerStateCode} → ${cust.stateCode} : CGST + SGST)`
      : `Inter-State (${sellerStateCode} → ${cust.stateCode} : IGST)`;
    tag.className = isIntraState
      ? 'bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm px-2.5 py-1 rounded-full'
      : 'bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm px-2.5 py-1 rounded-full font-bold';
  }

  recalculateCreateQuotation();
}

function populateQuotationCatalogPicker() {
  const catSelect = document.getElementById('quote-catalog-picker');
  if (catSelect) {
    catSelect.innerHTML = `<option value="">-- Add Catalog Item --</option>` +
      window.gstStore.catalog.map(cat => 
        `<option value="${cat.id}">${cat.name} (HSN ${cat.hsn} • ₹${cat.defaultRate})</option>`
      ).join('');
  }
}

function addCatalogItemToQuotation(catId) {
  if (!catId) return;
  const item = window.gstStore.catalog.find(c => c.id === catId);
  if (!item) return;

  activeCreateQuotationItems.push({
    id: `qi-${Date.now()}`,
    name: item.name,
    description: item.desc || `HSN/SAC: ${item.hsn}`,
    hsn: item.hsn,
    quantity: 1,
    unit: item.unit,
    rate: item.defaultRate,
    taxType: 'Exclusive',
    discountPercent: 0,
 gstRate: Number(item.defaultGstRate ?? 18)
  });

  renderCreateQuotationItems();
  triggerToast(`Added "${item.name}" to quotation`);

  const catSelect = document.getElementById('quote-catalog-picker');
  if (catSelect) catSelect.value = '';
}

function renderCreateQuotationItems() {
  const container = document.getElementById('create-quote-items-container');
  if (!container) return;

  const countBadge = document.getElementById('create-quote-items-count');
  if (countBadge) countBadge.textContent = `${activeCreateQuotationItems.length} Items`;

  container.innerHTML = activeCreateQuotationItems.map((item, idx) => {
    const qty = parseFloat(item.quantity) || 1;
    const rate = parseFloat(item.rate) || 0;
    const discPercent = parseFloat(item.discountPercent) || 0;
    const gstRate = item.gstRate !== undefined ? parseFloat(item.gstRate) : 18;
    const taxType = item.taxType || 'Exclusive';

    let gross = qty * rate;
    let discAmt = gross * (discPercent / 100);
    let taxableVal = 0;
    let lineTotal = 0;

    if (taxType === 'Inclusive') {
      let eff = gross - discAmt;
      taxableVal = eff / (1 + (gstRate / 100));
      lineTotal = eff;
    } else {
      taxableVal = gross - discAmt;
      let tax = taxableVal * (gstRate / 100);
      lineTotal = taxableVal + tax;
    }

    return `
      <tr class="hover:bg-surface-container-low/50 transition-colors border-b border-outline-variant/20" data-quote-item-idx="${idx}">
        <!-- # Column with drag grip -->
        <td class="py-2.5 px-2 text-center text-on-surface-variant font-mono">
          <div class="flex items-center justify-center gap-1">
            <span class="material-symbols-outlined text-[15px] text-outline opacity-60 cursor-grab">drag_indicator</span>
            <span class="font-bold text-xs">${idx + 1}</span>
          </div>
        </td>

        <!-- Item Name & Description with Search icon -->
        <td class="py-2.5 px-3">
          <div class="flex flex-col gap-1">
            <div class="relative flex items-center">
              <input type="text" value="${escapeHtml(item.name || '')}" placeholder="Select Item / Service Name" 
                class="w-full bg-surface-container-low text-on-surface font-semibold text-xs pl-2.5 pr-7 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
                onchange="updateQuotationItemField(${idx}, 'name', this.value)" />
              <span class="material-symbols-outlined text-[15px] text-outline absolute right-2 pointer-events-none">search</span>
            </div>
            <input type="text" value="${escapeHtml(item.description || '')}" placeholder="Description / Specification" 
              class="w-full bg-transparent text-on-surface-variant text-[11px] px-1 py-0.5 border-b border-dashed border-outline-variant/30 focus:border-outline-variant outline-none" 
              onchange="updateQuotationItemField(${idx}, 'description', this.value)" />
          </div>
        </td>

        <!-- HSN Code -->
        <td class="py-2.5 px-2 text-center">
          <input type="text" value="${escapeHtml(item.hsn || '998315')}" placeholder="HSN" 
            class="w-full bg-surface-container-low text-on-surface font-mono font-bold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
            onchange="updateQuotationItemField(${idx}, 'hsn', this.value)" />
        </td>

        <!-- Qty & Unit Dropdown -->
        <td class="py-2.5 px-2">
          <div class="flex items-center gap-1">
            <input type="number" min="0.01" step="any" value="${qty}" 
              class="w-14 bg-surface-container-low text-on-surface font-bold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
              oninput="updateQuotationItemField(${idx}, 'quantity', parseFloat(this.value) || 1)" />
            <select class="w-16 bg-surface-container-low text-on-surface text-[11px] font-semibold px-1 py-1.5 rounded-lg border border-outline-variant/30 outline-none cursor-pointer" 
              onchange="updateQuotationItemField(${idx}, 'unit', this.value)">
              <option value="Unit" ${item.unit === 'Unit' ? 'selected' : ''}>Unit</option>
              <option value="Packs" ${item.unit === 'Packs' ? 'selected' : ''}>Packs</option>
              <option value="Nos" ${item.unit === 'Nos' ? 'selected' : ''}>Nos</option>
              <option value="Session" ${item.unit === 'Session' ? 'selected' : ''}>Session</option>
              <option value="Hours" ${item.unit === 'Hours' ? 'selected' : ''}>Hours</option>
              <option value="Year" ${item.unit === 'Year' ? 'selected' : ''}>Year</option>
              <option value="Kg" ${item.unit === 'Kg' ? 'selected' : ''}>Kg</option>
            </select>
          </div>
        </td>

        <!-- Unit Price (₹) -->
        <td class="py-2.5 px-2 text-right">
          <div class="relative flex items-center">
            <span class="absolute left-2 text-outline text-xs">₹</span>
            <input type="number" min="0" step="any" value="${rate}" 
              class="w-full bg-surface-container-low text-on-surface font-bold text-right text-xs pl-5 pr-2 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none font-tabular" 
              oninput="updateQuotationItemField(${idx}, 'rate', parseFloat(this.value) || 0)" />
          </div>
        </td>

        <!-- Tax Type (Exclusive / Inclusive) -->
        <td class="py-2.5 px-2 text-center">
          <select class="w-full bg-surface-container-low text-on-surface font-semibold text-[11px] px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none cursor-pointer" 
            onchange="updateQuotationItemField(${idx}, 'taxType', this.value)">
            <option value="Exclusive" ${taxType !== 'Inclusive' ? 'selected' : ''}>Exclusive</option>
            <option value="Inclusive" ${taxType === 'Inclusive' ? 'selected' : ''}>Inclusive</option>
          </select>
        </td>

        <!-- Discount % -->
        <td class="py-2.5 px-2 text-center">
          <input type="number" min="0" max="100" step="any" value="${discPercent}" 
            placeholder="0%" 
            class="w-full bg-surface-container-low text-on-surface font-semibold text-center text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none" 
            oninput="updateQuotationItemField(${idx}, 'discountPercent', parseFloat(this.value) || 0)" />
        </td>

        <!-- Taxable Value (Computed) -->
        <td class="py-2.5 px-2 text-right font-mono font-bold text-xs text-on-surface font-tabular">
          ${formatINR(taxableVal)}
        </td>

        <!-- GST Rate Dropdown -->
        <td class="py-2.5 px-2 text-center">
          <select class="w-full bg-surface-container-low text-on-surface font-bold text-xs px-1 py-1.5 rounded-lg border border-outline-variant/30 focus:border-primary outline-none cursor-pointer" 
            onchange="updateQuotationItemField(${idx}, 'gstRate', parseFloat(this.value))">
            <option value="18" ${gstRate === 18 ? 'selected' : ''}>18%</option>
            <option value="12" ${gstRate === 12 ? 'selected' : ''}>12%</option>
            <option value="5" ${gstRate === 5 ? 'selected' : ''}>5%</option>
            <option value="28" ${gstRate === 28 ? 'selected' : ''}>28%</option>
            <option value="0" ${gstRate === 0 ? 'selected' : ''}>0%</option>
          </select>
        </td>

        <!-- Total Amt (Computed) -->
        <td class="py-2.5 px-3 text-right font-mono font-bold text-xs text-on-surface font-tabular">
          ${formatINR(lineTotal)}
        </td>

        <!-- Delete Action -->
        <td class="py-2.5 px-2 text-center">
          <button type="button" class="w-7 h-7 rounded-md flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors mx-auto" 
            title="Delete Item" onclick="removeCreateQuotationItem(${idx})">
            <span class="material-symbols-outlined text-[16px] text-red-500 hover:text-red-700">delete</span>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  recalculateCreateQuotation();
}

function updateQuotationItemField(idx, field, value) {
  if (activeCreateQuotationItems[idx]) {
    activeCreateQuotationItems[idx][field] = value;
    recalculateCreateQuotation();
  }
}

function addCreateQuotationItem() {
  activeCreateQuotationItems.push({
    id: `qi-${Date.now()}`,
    name: '',
    description: '',
    hsn: '998315',
    quantity: 1,
    unit: 'Unit',
    rate: 0,
    taxType: 'Exclusive',
    discountPercent: 0,
    gstRate: 18
  });
  renderCreateQuotationItems();
}

function removeCreateQuotationItem(idx) {
  if (activeCreateQuotationItems.length <= 1) {
    triggerToast('Quotation must have at least one line item');
    return;
  }
  activeCreateQuotationItems.splice(idx, 1);
  renderCreateQuotationItems();
}

function recalculateCreateQuotation() {
  const custSelect = document.getElementById('create-quote-customer');
  const custId = custSelect ? custSelect.value : window.gstStore.customers[0].id;
  const cust = window.gstStore.customers.find(c => c.id === custId) || window.gstStore.customers[0];
  
  const sellerStateCode = window.gstStore.seller.stateCode || '27';
  const isIntraState = cust.stateCode === sellerStateCode;

  let subtotal = 0;
  let totalDiscount = 0;
  let taxableSubtotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

activeCreateQuotationItems.forEach((item, idx) => {
    const qty = parseFloat(item.quantity) || 1;
    const rate = parseFloat(item.rate) || 0;
    const discPercent = parseFloat(item.discountPercent) || 0;
    const gstRate = item.gstRate !== undefined ? parseFloat(item.gstRate) : 18;
    const taxType = item.taxType || 'Exclusive';

    const gross = qty * rate;
    const disc = gross * (discPercent / 100);
    subtotal += gross;
    totalDiscount += disc;

    let lineTaxable = 0;
    let lineGst = 0;

    if (taxType === 'Inclusive') {
      const eff = gross - disc;
      lineTaxable = eff / (1 + (gstRate / 100));
      lineGst = eff - lineTaxable;
    } else {
      lineTaxable = gross - disc;
      lineGst = lineTaxable * (gstRate / 100);
    }
const row = document.querySelector(
    `#create-quote-items-container tr[data-quote-item-idx="${idx}"]`
);

if (row && row.cells.length >= 10) {
    row.cells[7].textContent = formatINR(lineTaxable);
    row.cells[9].textContent = formatINR(lineTaxable + lineGst);
}
    taxableSubtotal += lineTaxable;

    if (isIntraState) {
      const halfTax = lineGst / 2;
      cgstTotal += halfTax;
      sgstTotal += halfTax;
    } else {
      igstTotal += lineGst;
    }
  });

  // Factor Other Charges & Quotation Discount
  const otherChargesInput = document.getElementById('input-quote-other-charges');
  const otherCharges = otherChargesInput ? parseFloat(otherChargesInput.value) || 0 : 0;

  const quoteDiscountInput = document.getElementById('input-quote-discount');
  const quoteDiscount = quoteDiscountInput ? parseFloat(quoteDiscountInput.value) || 0 : 0;

  const totalGst = cgstTotal + sgstTotal + igstTotal;
  const totalBeforeRound = Math.max(0, taxableSubtotal + totalGst + otherCharges - quoteDiscount);
  const grandTotalRounded = Math.round(totalBeforeRound);

  // Update UI Elements
  const taxableEl = document.getElementById('create-quote-summary-taxable');
  if (taxableEl) taxableEl.textContent = formatINR(taxableSubtotal);

  const totalGstEl = document.getElementById('create-quote-summary-total-gst');
  if (totalGstEl) totalGstEl.textContent = formatINR(totalGst);

  const cgstEl = document.getElementById('create-quote-summary-cgst');
  if (cgstEl) cgstEl.textContent = formatINR(cgstTotal);

  const sgstEl = document.getElementById('create-quote-summary-sgst');
  if (sgstEl) sgstEl.textContent = formatINR(sgstTotal);

  const igstEl = document.getElementById('create-quote-summary-igst');
  if (igstEl) igstEl.textContent = formatINR(igstTotal);

  const subtotalEl = document.getElementById('create-quote-summary-subtotal');
  if (subtotalEl) subtotalEl.textContent = formatINR(taxableSubtotal + totalGst);

  const grandTotalEl = document.getElementById('create-quote-summary-grandtotal');
  if (grandTotalEl) grandTotalEl.textContent = formatINR(grandTotalRounded, true, 0);

  const wordsEl = document.getElementById('create-quote-summary-words');
  if (wordsEl) wordsEl.textContent = numberToWordsINR(grandTotalRounded);

  return {
    subtotal,
    taxableSubtotal,
    cgstTotal,
    sgstTotal,
    igstTotal,
    totalGst,
    otherCharges,
    quoteDiscount,
    grandTotal: grandTotalRounded,
    words: numberToWordsINR(grandTotalRounded)
  };
}

function toggleQuotationOtherChargesInput(show) {
  const row = document.getElementById('quote-other-charges-row');
  if (!row) return;
  if (show === undefined) row.classList.toggle('hidden');
  else if (show) row.classList.remove('hidden');
  else {
    row.classList.add('hidden');
    const input = document.getElementById('input-quote-other-charges');
    if (input) { input.value = 0; recalculateCreateQuotation(); }
  }
}

function toggleQuotationDiscountInput(show) {
  const row = document.getElementById('quote-discount-row');
  if (!row) return;
  if (show === undefined) row.classList.toggle('hidden');
  else if (show) row.classList.remove('hidden');
  else {
    row.classList.add('hidden');
    const input = document.getElementById('input-quote-discount');
    if (input) { input.value = 0; recalculateCreateQuotation(); }
  }
}

function toggleAccordion(panelId) {
  const panel = document.getElementById(panelId);
  const chevron = document.getElementById(`chevron-${panelId}`);
  if (!panel) return;
  panel.classList.toggle('hidden');
  if (chevron) {
    chevron.textContent = panel.classList.contains('hidden') ? 'expand_more' : 'expand_less';
  }
  if (panelId === 'panel-quote-signature' && !panel.classList.contains('hidden')) {
    setTimeout(() => initSignaturePad(), 50);
  }
  if (panelId === 'panel-challan-signature' && !panel.classList.contains('hidden')) {
    setTimeout(() => initChallanSignaturePad(), 50);
  }
}

let currentCustomFieldTarget = 'quotation';

function openCustomFieldModal(target = 'quotation') {
  currentCustomFieldTarget = target;
  const modal = document.getElementById('custom-field-modal');
  const nameInput = document.getElementById('modal-custom-field-name');
  const valInput = document.getElementById('modal-custom-field-value');
  if (nameInput) nameInput.value = '';
  if (valInput) valInput.value = '';
  if (modal) {
    modal.classList.remove('hidden');
    setTimeout(() => { if (nameInput) nameInput.focus(); }, 100);
  }
}

function closeCustomFieldModal() {
  const modal = document.getElementById('custom-field-modal');
  if (modal) modal.classList.add('hidden');
}

function saveCustomFieldSubmit() {
  const nameInput = document.getElementById('modal-custom-field-name');
  const valInput = document.getElementById('modal-custom-field-value');
  const name = nameInput ? nameInput.value.trim() : '';
  const val = valInput ? valInput.value.trim() : '';

  if (!name) {
    triggerToast('Please enter a Field Name');
    if (nameInput) nameInput.focus();
    return;
  }

  if (currentCustomFieldTarget === 'proforma') {
    addProformaCustomField(name, val);
  } else if (currentCustomFieldTarget === 'challan') {
    addChallanCustomField(name, val);
  } else {
    addQuotationCustomField(name, val);
  }
  closeCustomFieldModal();
  triggerToast(`Added custom field "${name}"`);
}

function addQuotationCustomField(name = '', val = '') {
  const container = document.getElementById('quote-custom-fields-container');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'flex flex-col sm:flex-row items-center gap-2 bg-surface-container-low p-2 rounded-lg border border-outline-variant/20 custom-field-row';
  row.innerHTML = `
    <input type="text" value="${escapeHtml(name)}" placeholder="Field Name (e.g. Project Code)" class="w-full sm:w-48 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-bold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <input type="text" value="${escapeHtml(val)}" placeholder="Field Value" class="w-full sm:flex-1 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-semibold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <button type="button" onclick="this.closest('.custom-field-row').remove()" class="text-error hover:text-red-700 p-1">
      <span class="material-symbols-outlined text-[16px]">close</span>
    </button>
  `;
  container.appendChild(row);
  triggerToast('Custom field added');
}

function clearQuotationTerms() {
  const terms = document.getElementById('create-quote-terms');
  if (terms) {
    terms.value = '';
    triggerToast('Terms cleared');
  }
}

function selectPresetQuotationTerms() {
  const terms = document.getElementById('create-quote-terms');
  if (!terms) return;
  terms.value = `1. This is an electronically generated document.
2. All disputes are subject to seller city jurisdiction.
3. Quotation valid for 15 days from issue date.
4. 50% advance along with purchase order, balance against delivery.
5. Statutory GST applicable at prevailing rates.`;
  triggerToast('Applied Standard B2B Terms Preset');
}

function addQuotationNotePrompt() {
  const notes = document.getElementById('create-quote-notes');
  if (!notes) return;
  const noteTemplate = '\n• Goods once sold will be serviced per vendor warranty SLA.';
  notes.value = notes.value ? (notes.value + noteTemplate) : noteTemplate.trim();
  triggerToast('Note template appended');
}

let isDrawingSignature = false;
let activeQuotationSignatureData = null;
let activeQuotationStampData = null;

function initSignaturePad() {
  const canvas = document.getElementById('quote-signature-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (activeQuotationSignatureData) {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = activeQuotationSignatureData;
  } else {
    drawDefaultSignature(ctx, canvas);
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.onmousedown = function(e) {
    isDrawingSignature = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(p.x, p.y);
  };

  canvas.onmousemove = function(e) {
    if (!isDrawingSignature) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  canvas.onmouseup = function() {
    if (isDrawingSignature) {
      isDrawingSignature = false;
      activeQuotationSignatureData = canvas.toDataURL();
    }
  };

  canvas.onmouseleave = function() {
    if (isDrawingSignature) {
      isDrawingSignature = false;
      activeQuotationSignatureData = canvas.toDataURL();
    }
  };

  canvas.ontouchstart = function(e) {
    e.preventDefault();
    isDrawingSignature = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(p.x, p.y);
  };

  canvas.ontouchmove = function(e) {
    e.preventDefault();
    if (!isDrawingSignature) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  canvas.ontouchend = function(e) {
    e.preventDefault();
    if (isDrawingSignature) {
      isDrawingSignature = false;
      activeQuotationSignatureData = canvas.toDataURL();
    }
  };
}

function drawDefaultSignature(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(70, 75);
  ctx.bezierCurveTo(110, 35, 140, 30, 165, 68);
  ctx.bezierCurveTo(185, 88, 175, 45, 220, 40);
  ctx.bezierCurveTo(255, 38, 280, 80, 310, 60);
  ctx.moveTo(110, 88);
  ctx.lineTo(290, 84);
  ctx.stroke();
}

function clearSignaturePad() {
  const canvas = document.getElementById('quote-signature-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  activeQuotationSignatureData = null;
  triggerToast('Signature canvas cleared');
}

function saveSignaturePad() {
  const canvas = document.getElementById('quote-signature-pad');
  if (!canvas) return;
  activeQuotationSignatureData = canvas.toDataURL();
  triggerToast('Digital Signature saved successfully');
}

function handleStampUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    activeQuotationStampData = e.target.result;
    const badge = document.getElementById('stamp-preview-tag');
    if (badge) {
      badge.classList.remove('hidden');
      badge.textContent = `Stamp: ${file.name.substring(0, 14)}`;
    }
    triggerToast(`Stamp "${file.name}" uploaded successfully!`);
  };
  reader.readAsDataURL(file);
}

function toggleQuotationSignature(enabled) {
  const box = document.getElementById('quote-signature-preview-box');
  if (!box) return;
  if (enabled) {
    box.classList.remove('opacity-40', 'pointer-events-none');
    triggerToast('Digital Signature & Stamp: Active');
  } else {
    box.classList.add('opacity-40', 'pointer-events-none');
    triggerToast('Digital Signature & Stamp: Disabled');
  }
}

function submitCreateQuotation() {
  const prefixSelect = document.getElementById('create-quote-prefix');
  const prefix = prefixSelect ? prefixSelect.value : '';
  let rawNumber = document.getElementById('create-quote-number').value.trim() || window.gstStore.getNextQuotationNumber();
  let quoteNumber = rawNumber;
  if (prefix && !rawNumber.startsWith(prefix)) {
    quoteNumber = prefix + rawNumber;
  }

  const quoteDate = document.getElementById('create-quote-date').value;
  const validityDate = document.getElementById('create-quote-validity').value;

  const custSelect = document.getElementById('create-quote-customer');
  const custId = custSelect.value;
  const cust = window.gstStore.customers.find(c => c.id === custId) || window.gstStore.customers[0];

  const totals = recalculateCreateQuotation();

  const formattedItems = activeCreateQuotationItems.map((it, idx) => {
    const qty = parseFloat(it.quantity) || 1;
    const rate = parseFloat(it.rate) || 0;
    const discPercent = parseFloat(it.discountPercent) || 0;
    const gst = it.gstRate !== undefined ? parseFloat(it.gstRate) : 18;
    const taxType = it.taxType || 'Exclusive';

    let gross = qty * rate;
    let disc = gross * (discPercent / 100);
    let taxable = 0;
    let gstAmt = 0;

    if (taxType === 'Inclusive') {
      let eff = gross - disc;
      taxable = eff / (1 + (gst / 100));
      gstAmt = eff - taxable;
    } else {
      taxable = gross - disc;
      gstAmt = taxable * (gst / 100);
    }

    return {
      id: `q-item-${idx + 1}`,
      name: it.name || 'Goods / Service Item',
      description: it.description || '',
      hsn: it.hsn || '998315',
      quantity: qty,
      unit: it.unit || 'Unit',
      rate: rate,
      taxType: taxType,
      discountPercent: discPercent,
      taxableAmount: taxable,
      gstRate: gst,
      total: taxable + gstAmt
    };
  });

  const termsText = document.getElementById('create-quote-terms') ? document.getElementById('create-quote-terms').value : '';
  const notesText = document.getElementById('create-quote-notes') ? document.getElementById('create-quote-notes').value : '';

  const newQuote = {
    id: quoteNumber,
    quotationNumber: quoteNumber,
    date: quoteDate,
    validUntil: validityDate,
    customerId: cust.id,
    customerName: cust.name,
    customerGstin: cust.gstin,
    customerAddress: cust.address,
    stateCode: cust.stateCode,
    placeOfSupply: `${cust.stateCode} - ${cust.state}`,
    status: 'PENDING',
    items: formattedItems,
    taxableSubtotal: totals.taxableSubtotal,
    cgstTotal: totals.cgstTotal,
    sgstTotal: totals.sgstTotal,
    igstTotal: totals.igstTotal,
    grandTotal: totals.grandTotal,
    terms: termsText,
    notes: notesText,
    hasSignature: document.getElementById('toggle-quote-signature') ? document.getElementById('toggle-quote-signature').checked : true,
    signatureData: activeQuotationSignatureData,
    stampData: activeQuotationStampData
  };

  window.gstStore.addQuotation(newQuote);
  activeCreateQuotationItems = [];

  triggerToast(`Quotation ${quoteNumber} created successfully!`);
  renderQuotationsView();
  navigateTo('quotations');
}

function renderLedgersView() {
  const container = document.getElementById('ledgers-cards-container');
  if (!container) return;

  const customers = window.gstStore.customers;
  const invoices = window.gstStore.invoices;

  container.innerHTML = customers.map(cust => {
    const custInvoices = invoices.filter(i => i.customerId === cust.id);
    let totalBilled = 0;
    let totalPaid = 0;
    custInvoices.forEach(i => {
      totalBilled += i.grandTotal;
      totalPaid += (i.paidAmount || (i.status === 'PAID' ? i.grandTotal : 0));
    });
    const balanceDue = Math.max(0, totalBilled - totalPaid);

    return `
      <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-outline-variant/30 flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between">
            <div>
              <h3 class="font-label-lg font-bold text-on-surface">${cust.name}</h3>
              <p class="font-mono text-[11px] text-outline">${cust.gstin} • ${cust.state}</p>
            </div>
            <span class="text-label-sm px-2 py-0.5 rounded-full ${balanceDue > 0 ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-obsidian-100 text-obsidian-800 font-semibold'}">
              ${balanceDue > 0 ? 'Outstanding Due' : 'Fully Settled'}
            </span>
          </div>

          <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-outline-variant/20 font-tabular text-center">
            <div class="bg-surface-container-low p-2 rounded-lg">
              <span class="text-label-sm text-outline block text-[10px] uppercase">Invoices</span>
              <span class="font-bold text-on-surface text-[14px]">${custInvoices.length}</span>
            </div>
            <div class="bg-surface-container-low p-2 rounded-lg">
              <span class="text-label-sm text-outline block text-[10px] uppercase">Total Billed</span>
              <span class="font-bold text-on-surface text-[13px]">${formatINR(totalBilled, true, 0)}</span>
            </div>
            <div class="bg-surface-container-low p-2 rounded-lg">
              <span class="text-label-sm text-outline block text-[10px] uppercase">Balance Due</span>
              <span class="font-bold ${balanceDue > 0 ? 'text-error' : 'text-obsidian-700'} text-[13px]">${formatINR(balanceDue, true, 0)}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 mt-4 pt-2">
          <button class="flex-1 py-1.5 px-2 bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm rounded-lg" onclick="window.gstStore.searchQuery = '${cust.name.split(' ')[0]}'; navigateTo('invoices');">
            View Ledger Invoices
          </button>
          <button class="py-1.5 px-3 bg-secondary-container hover:bg-secondary-fixed text-primary font-label-sm font-bold rounded-lg" onclick="triggerToast('Statement PDF generated for ${cust.name}')">
            Statement
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================
// PAYMENT RECEIPTS CONTROLLER
// ==========================================
let currentReceiptPaymentMode = 'Cash';
let activeSettleAllocations = {}; // { invoiceId: amount }

function renderPaymentReceiptsView() {
  const metrics = window.gstStore.getPaymentReceiptMetrics();
  
  // Update KPI counts & totals
  const elCountAll = document.getElementById('kpi-count-all');
  const elSumAll = document.getElementById('kpi-sum-all');
  const elCountCash = document.getElementById('kpi-count-cash');
  const elSumCash = document.getElementById('kpi-sum-cash');
  const elCountCheque = document.getElementById('kpi-count-cheque');
  const elSumCheque = document.getElementById('kpi-sum-cheque');
  const elCountNet = document.getElementById('kpi-count-netbanking');
  const elSumNet = document.getElementById('kpi-sum-netbanking');
  const elCountUpi = document.getElementById('kpi-count-upi');
  const elSumUpi = document.getElementById('kpi-sum-upi');

  if (elCountAll) elCountAll.textContent = `All (${metrics.allCount})`;
  if (elSumAll) elSumAll.textContent = formatINR(metrics.allTotal);
  if (elCountCash) elCountCash.textContent = `Cash (${metrics.cashCount})`;
  if (elSumCash) elSumCash.textContent = formatINR(metrics.cashTotal);
  if (elCountCheque) elCountCheque.textContent = `Cheque (${metrics.chequeCount})`;
  if (elSumCheque) elSumCheque.textContent = formatINR(metrics.chequeTotal);
  if (elCountNet) elCountNet.textContent = `Net Banking (${metrics.netBankingCount})`;
  if (elSumNet) elSumNet.textContent = formatINR(metrics.netBankingTotal);
  if (elCountUpi) elCountUpi.textContent = `UPI (${metrics.upiCount})`;
  if (elSumUpi) elSumUpi.textContent = formatINR(metrics.upiTotal);

  // Total Unused Advance pill
  const elUnusedVal = document.getElementById('receipt-total-unused-val');
  if (elUnusedVal) elUnusedVal.textContent = formatINR(metrics.totalUnused);

  // Highlight active mode tab
  const tabs = {
    'ALL': document.getElementById('receipt-kpi-all'),
    'Cash': document.getElementById('receipt-kpi-cash'),
    'Cheque': document.getElementById('receipt-kpi-cheque'),
    'Net Banking': document.getElementById('receipt-kpi-netbanking'),
    'UPI': document.getElementById('receipt-kpi-upi')
  };
  Object.keys(tabs).forEach(k => {
    const btn = tabs[k];
    if (!btn) return;
    if (window.gstStore.receiptFilter === k) {
      btn.classList.add('bg-surface-container-lowest', 'border-[#533db5]');
      btn.classList.remove('border-transparent');
    } else {
      btn.classList.remove('bg-surface-container-lowest', 'border-[#533db5]');
      btn.classList.add('border-transparent');
    }
  });

  // Render Table
  const receipts = window.gstStore.getFilteredPaymentReceipts();
  const tbody = document.getElementById('receipts-table-body');
  const emptyState = document.getElementById('receipts-empty-state');
  const pageInfo = document.getElementById('receipts-pagination-info');

  if (!tbody) return;

  if (receipts.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (pageInfo) pageInfo.textContent = '0-0 of 0';
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  if (pageInfo) pageInfo.textContent = `1-${receipts.length} of ${receipts.length}`;

  tbody.innerHTML = receipts.map(r => {
    let modeIcon = 'payments';
    let modeBadge = 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
    const m = (r.paymentMode || '').toLowerCase();
    if (m === 'cash') {
      modeIcon = 'payments';
      modeBadge = 'bg-obsidian-100 text-obsidian-800 dark:bg-obsidian-950/60 dark:text-obsidian-300 border border-obsidian-200 dark:border-obsidian-800';
    } else if (m === 'cheque') {
      modeIcon = 'account_balance';
      modeBadge = 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
    } else if (m === 'net banking' || m === 'neft' || m === 'rtgs') {
      modeIcon = 'language';
      modeBadge = 'bg-purple-100 text-[#533db5] dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800';
    } else if (m === 'upi') {
      modeIcon = 'qr_code_scanner';
      modeBadge = 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
    }

    let statusBadge = 'bg-obsidian-100 text-obsidian-800 dark:bg-obsidian-950/60 dark:text-obsidian-300';
    if (r.status === 'Partially Settled' || r.status === 'PARTIAL') {
      statusBadge = 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
    } else if (r.status === 'Advance' || r.status === 'ADVANCE') {
      statusBadge = 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300';
    }

    return `
      <tr class="hover:bg-surface-container/30 transition-colors">
        <td class="py-3 px-4 font-bold text-on-surface">
          <button onclick="viewPaymentReceiptModal('${r.id}')" class="text-slate-950 dark:text-white hover:underline flex items-center gap-1 font-mono font-bold">
            <span class="material-symbols-outlined text-[15px]">receipt</span>
            <span>${r.receiptNumber}</span>
          </button>
        </td>
        <td class="py-3 px-4 font-medium text-on-surface-variant">${r.date}</td>
        <td class="py-3 px-4">
          <div class="font-bold text-on-surface">${r.customerName}</div>
          ${r.referenceNumber ? `<div class="text-[10px] font-mono text-outline">Ref: ${r.referenceNumber}</div>` : ''}
        </td>
        <td class="py-3 px-4 font-bold font-mono text-slate-950 dark:text-white font-tabular text-right align-middle">${formatINR(r.amount)}</td>
        <td class="py-3 px-4">
          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${modeBadge}">
            <span class="material-symbols-outlined text-[13px]">${modeIcon}</span>
            <span>${r.paymentMode}</span>
          </span>
        </td>
        <td class="py-3 px-4">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadge}">
            ${r.status}
          </span>
        </td>
        <td class="py-3 px-4 text-right">
          <div class="flex items-center justify-end gap-1">
            <button onclick="viewPaymentReceiptModal('${r.id}')" class="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors" title="View Voucher">
              <span class="material-symbols-outlined text-[16px]">visibility</span>
            </button>
            <button onclick="viewPaymentReceiptModal('${r.id}'); setTimeout(() => window.print(), 300);" class="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors" title="Print Receipt">
              <span class="material-symbols-outlined text-[16px]">print</span>
            </button>
            <button onclick="deletePaymentReceiptItem('${r.id}')" class="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors" title="Delete Receipt">
              <span class="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterReceiptsByMode(mode) {
  window.gstStore.receiptFilter = mode;
  renderPaymentReceiptsView();
}

function handleReceiptSearch(val) {
  window.gstStore.receiptSearch = val;
  renderPaymentReceiptsView();
}

function cycleReceiptSort() {
  const modes = ['DATE_DESC', 'DATE_ASC', 'AMOUNT_DESC', 'AMOUNT_ASC'];
  const labels = {
    'DATE_DESC': 'Sort by: Newest',
    'DATE_ASC': 'Sort by: Oldest',
    'AMOUNT_DESC': 'Sort by: High Amount',
    'AMOUNT_ASC': 'Sort by: Low Amount'
  };
  const nextIdx = (modes.indexOf(window.gstStore.receiptSortBy) + 1) % modes.length;
  window.gstStore.receiptSortBy = modes[nextIdx];
  const labelEl = document.getElementById('receipt-sort-label');
  if (labelEl) labelEl.textContent = labels[window.gstStore.receiptSortBy];
  renderPaymentReceiptsView();
  triggerToast(`Sorted: ${labels[window.gstStore.receiptSortBy].replace('Sort by: ', '')}`);
}

function toggleReceiptFilters() {
  triggerToast('Payment date & party filters active');
}

// CREATE PAYMENT RECEIPT FORM CONTROLLER
function initCreatePaymentReceiptForm(existingId = null) {
  activeSettleAllocations = {};
  currentReceiptPaymentMode = 'Cash';

  // Receipt Number
  const nextNum = window.gstStore.getNextPaymentReceiptNumber();
  const numInput = document.getElementById('create-receipt-number');
  if (numInput) numInput.value = nextNum;

  // Receipt Date
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('create-receipt-date');
  if (dateInput) dateInput.value = today;

  // Amount & Notes
  const amtInput = document.getElementById('create-receipt-amount');
  if (amtInput) amtInput.value = '';

  const notesInput = document.getElementById('create-receipt-notes');
  if (notesInput) notesInput.value = '';

  const advCheck = document.getElementById('create-receipt-advance-check');
  if (advCheck) advCheck.checked = false;

  const tdsCheck = document.getElementById('toggle-receipt-tds');
  if (tdsCheck) {
    tdsCheck.checked = false;
    toggleReceiptTds(false);
  }

  // Populate Buyers dropdown
  const buyerSelect = document.getElementById('create-receipt-buyer');
  if (buyerSelect) {
    const custs = window.gstStore.customers;
    buyerSelect.innerHTML = `<option value="">Select Buyer</option>` +
      custs.map(c => `<option value="${c.id}">${c.name} (${c.gstin || c.state})</option>`).join('');
  }

  // Set Payment Mode to Cash
  setReceiptPaymentMode('Cash');

  // Reset Settle table
  const tbody = document.getElementById('settle-invoices-body');
  if (tbody) {
    tbody.innerHTML = `<tr id="settle-empty-row"><td colspan="6" class="text-center py-8 text-xs text-outline font-medium">No data available</td></tr>`;
  }
  const countEl = document.getElementById('settle-invoice-count');
  if (countEl) countEl.textContent = 'Select a buyer to view pending invoices';

  const autoBtn = document.getElementById('settle-auto-btn-container');
  if (autoBtn) autoBtn.classList.add('hidden');

  updateSettleSummary();
}

function handleReceiptBuyerChange(buyerId) {
  activeSettleAllocations = {};
  const tbody = document.getElementById('settle-invoices-body');
  const countEl = document.getElementById('settle-invoice-count');
  const autoBtn = document.getElementById('settle-auto-btn-container');
  if (!tbody) return;

  if (!buyerId) {
    tbody.innerHTML = `<tr id="settle-empty-row"><td colspan="6" class="text-center py-8 text-xs text-outline font-medium">No data available</td></tr>`;
    if (countEl) countEl.textContent = 'Select a buyer to view pending invoices';
    if (autoBtn) autoBtn.classList.add('hidden');
    updateSettleSummary();
    return;
  }

  const cust = window.gstStore.customers.find(c => c.id === buyerId);
  const pendingInvoices = window.gstStore.getUnpaidInvoicesForCustomer(buyerId);

  if (pendingInvoices.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-xs text-on-surface-variant font-medium bg-surface-container-low/50">No unpaid invoices found for ${cust ? cust.name : 'this buyer'}. Payment will be held as Customer Advance.</td></tr>`;
    if (countEl) countEl.textContent = `0 pending invoices for ${cust ? cust.name : 'buyer'}`;
    if (autoBtn) autoBtn.classList.add('hidden');
    const advCheck = document.getElementById('create-receipt-advance-check');
    if (advCheck) advCheck.checked = true;
    updateSettleSummary();
    return;
  }

  if (countEl) countEl.textContent = `${pendingInvoices.length} unpaid invoice(s) available for settlement`;
  if (autoBtn) autoBtn.classList.remove('hidden');

  tbody.innerHTML = pendingInvoices.map(inv => {
    const due = inv.dueAmount || inv.grandTotal;
    return `
      <tr class="hover:bg-surface-container/30 transition-colors" id="settle-row-${inv.id}">
        <td class="py-2.5 px-3 text-center">
          <input type="checkbox" class="settle-inv-check w-3.5 h-3.5 rounded text-primary border-outline-variant cursor-pointer" data-inv-id="${inv.id}" onchange="handleSettleInvoiceCheck('${inv.id}', this.checked)" />
        </td>
        <td class="py-2.5 px-3 font-medium text-on-surface-variant">${inv.issueDate}</td>
        <td class="py-2.5 px-3 font-bold text-on-surface">${inv.invoiceNumber}</td>
        <td class="py-2.5 px-3 font-semibold text-on-surface">${formatINR(inv.grandTotal)}</td>
        <td class="py-2.5 px-3 font-bold text-error">${formatINR(due)}</td>
        <td class="py-2.5 px-3">
          <div class="relative w-32">
            <span class="absolute left-2 top-2 text-[11px] font-bold text-outline">₹</span>
            <input type="number" id="alloc-input-${inv.id}" min="0" max="${due}" step="0.01" value="0" oninput="handleSettleAllocInput('${inv.id}', this.value)" class="w-full h-8 pl-5 pr-2 bg-surface-container-low border border-outline-variant/30 rounded text-xs font-bold text-right text-on-surface outline-none focus:border-primary" />
          </div>
        </td>
      </tr>
    `;
  }).join('');

  updateSettleSummary();
}

function handleReceiptPrefixChange(prefix) {
  const numInput = document.getElementById('create-receipt-number');
  if (!numInput) return;
  let current = numInput.value.trim().replace(/^(REC-2026-|PR-)/, '');
  numInput.value = (prefix || '') + current;
}

function handleReceiptAmountChange(val) {
  recalculateReceiptTds();
  updateSettleSummary();
}

function setReceiptPaymentMode(mode) {
  currentReceiptPaymentMode = mode;
  const modes = ['Cash', 'Cheque', 'Net Banking', 'UPI'];
  const ids = {
    'Cash': 'paymode-btn-cash',
    'Cheque': 'paymode-btn-cheque',
    'Net Banking': 'paymode-btn-netbanking',
    'UPI': 'paymode-btn-upi'
  };

  modes.forEach(m => {
    const btn = document.getElementById(ids[m]);
    if (!btn) return;
    if (m === mode) {
      btn.className = 'px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all bg-[#533db5] text-white shadow-sm';
    } else {
      btn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all bg-surface-container-low hover:bg-surface-container text-on-surface border border-outline-variant/30';
    }
  });

  // Dynamically select default account
  const accSelect = document.getElementById('create-receipt-account');
  if (accSelect) {
    if (mode === 'Cash') {
      accSelect.value = 'Cash Account';
    } else if (mode === 'Cheque') {
      accSelect.value = 'State Bank of India - 30894561023';
    } else if (mode === 'Net Banking') {
      accSelect.value = 'HDFC Corporate Current A/c - 502000124509';
    } else if (mode === 'UPI') {
      accSelect.value = 'ICICI Corporate Current A/c - 001105008912';
    }
  }
}

function promptAddCustomPaymentMode() {
  const customMode = prompt('Enter Custom Payment Gateway / Mode Name (e.g. Razorpay, Stripe, Demand Draft):', 'Razorpay Corporate');
  if (customMode && customMode.trim()) {
    triggerToast(`Added "${customMode.trim()}" to payment modes`);
    setReceiptPaymentMode('Net Banking');
  }
}

function toggleAdvanceAmount(checked) {
  if (checked) {
    triggerToast('Payment marked as Advance Deposit');
  }
  updateSettleSummary();
}

function toggleReceiptTds(checked) {
  const container = document.getElementById('receipt-tds-container');
  if (!container) return;
  if (checked) {
    container.classList.remove('hidden');
    recalculateReceiptTds();
  } else {
    container.classList.add('hidden');
  }
}

function recalculateReceiptTds() {
  const tdsCheck = document.getElementById('toggle-receipt-tds');
  if (!tdsCheck || !tdsCheck.checked) return;

  const amtInput = document.getElementById('create-receipt-amount');
  const rateSelect = document.getElementById('create-receipt-tds-rate');
  const tdsValInput = document.getElementById('create-receipt-tds-val');

  const amt = parseFloat(amtInput ? amtInput.value : 0) || 0;
  const rate = parseFloat(rateSelect ? rateSelect.value : 10) || 10;
  const tdsAmount = amt * (rate / 100);

  if (tdsValInput) {
    tdsValInput.value = formatINR(tdsAmount);
  }
}

function toggleSelectAllSettleInvoices(isChecked) {
  const checks = document.querySelectorAll('.settle-inv-check');
  checks.forEach(c => {
    c.checked = isChecked;
    const invId = c.getAttribute('data-inv-id');
    handleSettleInvoiceCheck(invId, isChecked);
  });
}

function handleSettleInvoiceCheck(invId, isChecked) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;

  const due = inv.dueAmount || inv.grandTotal;
  const allocInput = document.getElementById(`alloc-input-${invId}`);

  if (isChecked) {
    const totalCollected = parseFloat(document.getElementById('create-receipt-amount').value) || 0;
    let allocatedOther = 0;
    Object.keys(activeSettleAllocations).forEach(id => {
      if (id !== invId) allocatedOther += (parseFloat(activeSettleAllocations[id]) || 0);
    });
    const remainingToAlloc = Math.max(0, totalCollected - allocatedOther);
    const allocAmount = Math.min(due, remainingToAlloc > 0 ? remainingToAlloc : due);
    activeSettleAllocations[invId] = allocAmount;
    if (allocInput) allocInput.value = allocAmount.toFixed(2);
  } else {
    delete activeSettleAllocations[invId];
    if (allocInput) allocInput.value = '0';
  }

  updateSettleSummary();
}

function handleSettleAllocInput(invId, val) {
  const allocVal = parseFloat(val) || 0;
  const check = document.querySelector(`.settle-inv-check[data-inv-id="${invId}"]`);
  if (allocVal > 0) {
    activeSettleAllocations[invId] = allocVal;
    if (check) check.checked = true;
  } else {
    delete activeSettleAllocations[invId];
    if (check) check.checked = false;
  }
  updateSettleSummary();
}

function autoAllocateCollectedAmount() {
  const totalCollected = parseFloat(document.getElementById('create-receipt-amount').value) || 0;
  if (totalCollected <= 0) {
    triggerToast('Please enter Amount Collected first');
    document.getElementById('create-receipt-amount').focus();
    return;
  }

  const buyerSelect = document.getElementById('create-receipt-buyer');
  const buyerId = buyerSelect ? buyerSelect.value : null;
  const pendingInvoices = window.gstStore.getUnpaidInvoicesForCustomer(buyerId);

  let unallocated = totalCollected;
  activeSettleAllocations = {};

  pendingInvoices.forEach(inv => {
    const due = inv.dueAmount || inv.grandTotal;
    const check = document.querySelector(`.settle-inv-check[data-inv-id="${inv.id}"]`);
    const allocInput = document.getElementById(`alloc-input-${inv.id}`);

    if (unallocated > 0) {
      const take = Math.min(due, unallocated);
      activeSettleAllocations[inv.id] = take;
      unallocated -= take;
      if (check) check.checked = true;
      if (allocInput) allocInput.value = take.toFixed(2);
    } else {
      if (check) check.checked = false;
      if (allocInput) allocInput.value = '0';
    }
  });

  updateSettleSummary();
  triggerToast(`Allocated ₹${(totalCollected - unallocated).toFixed(2)} to ${Object.keys(activeSettleAllocations).length} invoice(s)`);
}

function updateSettleSummary() {
  const totalCollected = parseFloat(document.getElementById('create-receipt-amount') ? document.getElementById('create-receipt-amount').value : 0) || 0;
  let totalAllocated = 0;
  Object.keys(activeSettleAllocations).forEach(id => {
    totalAllocated += (parseFloat(activeSettleAllocations[id]) || 0);
  });
  const unallocated = Math.max(0, totalCollected - totalAllocated);

  const elCollected = document.getElementById('settle-summary-collected');
  const elAlloc = document.getElementById('settle-summary-allocated');
  const elUnalloc = document.getElementById('settle-summary-unallocated');

  if (elCollected) elCollected.textContent = formatINR(totalCollected);
  if (elAlloc) elAlloc.textContent = formatINR(totalAllocated);
  if (elUnalloc) elUnalloc.textContent = formatINR(unallocated);
}

function submitCreatePaymentReceipt() {
  const buyerSelect = document.getElementById('create-receipt-buyer');
  const buyerId = buyerSelect ? buyerSelect.value : null;
  if (!buyerId) {
    triggerToast('Please select a Buyer');
    buyerSelect.focus();
    return;
  }

  const cust = window.gstStore.customers.find(c => c.id === buyerId);
  if (!cust) {
    triggerToast('Invalid buyer selected');
    return;
  }

  const amountInput = document.getElementById('create-receipt-amount');
  const amount = parseFloat(amountInput ? amountInput.value : 0) || 0;
  if (amount <= 0) {
    triggerToast('Please enter a valid Amount Collected');
    amountInput.focus();
    return;
  }

  const prefixSelect = document.getElementById('create-receipt-prefix');
  const prefix = prefixSelect ? prefixSelect.value : '';
  let rawNumber = document.getElementById('create-receipt-number').value.trim() || window.gstStore.getNextPaymentReceiptNumber();
  let receiptNumber = rawNumber;
  if (prefix && !rawNumber.startsWith(prefix)) {
    receiptNumber = prefix + rawNumber;
  }

  const receiptDate = document.getElementById('create-receipt-date').value || new Date().toISOString().split('T')[0];
  const advCheck = document.getElementById('create-receipt-advance-check');
  const isAdvance = advCheck ? advCheck.checked : false;

  const tdsCheck = document.getElementById('toggle-receipt-tds');
  const hasTds = tdsCheck ? tdsCheck.checked : false;
  const tdsRate = hasTds ? parseFloat(document.getElementById('create-receipt-tds-rate').value || 10) : 0;
  const tdsAmount = hasTds ? (amount * (tdsRate / 100)) : 0;

  const accountSelect = document.getElementById('create-receipt-account');
  const accountName = accountSelect ? accountSelect.value : 'Cash Account';

  const notesText = document.getElementById('create-receipt-notes') ? document.getElementById('create-receipt-notes').value.trim() : '';

  // Collect settled invoice allocations
  const settledInvoices = [];
  let totalAllocated = 0;
  Object.keys(activeSettleAllocations).forEach(invId => {
    const alloc = parseFloat(activeSettleAllocations[invId]) || 0;
    if (alloc > 0) {
      settledInvoices.push({ invoiceId: invId, allocatedAmount: alloc });
      totalAllocated += alloc;
    }
  });

  let status = 'Settled';
  if (isAdvance || settledInvoices.length === 0) {
    status = 'Advance';
  } else if (totalAllocated < amount) {
    status = 'Partially Settled';
  }

  const newReceipt = {
    id: receiptNumber,
    receiptNumber: receiptNumber,
    date: receiptDate,
    customerId: cust.id,
    customerName: cust.name,
    customerGstin: cust.gstin,
    amount: amount,
    paymentMode: currentReceiptPaymentMode,
    accountName: accountName,
    referenceNumber: notesText.match(/(UTR|CHQ|REF|NEFT)[\s\-:]*([A-Za-z0-9]+)/i)?.[0] || `VCH-2026-${Math.floor(100 + Math.random() * 900)}`,
    status: status,
    settledInvoices: settledInvoices,
    isAdvance: isAdvance,
    hasTds: hasTds,
    tdsRate: tdsRate,
    tdsAmount: tdsAmount,
    notes: notesText || `Payment received from ${cust.name}`
  };

  window.gstStore.addPaymentReceipt(newReceipt);
  activeSettleAllocations = {};

  triggerToast(`Payment Receipt ${receiptNumber} recorded successfully!`);
  renderPaymentReceiptsView();
  navigateTo('payment-receipts');
}

function viewPaymentReceiptModal(receiptId) {
  const receipt = window.gstStore.getPaymentReceiptById(receiptId);
  if (!receipt) return;

  const modal = document.getElementById('payment-receipt-detail-modal');
  const body = document.getElementById('payment-receipt-modal-body');
  if (!modal || !body) return;

  const seller = window.gstStore.seller;
  const settledHtml = (receipt.settledInvoices && receipt.settledInvoices.length > 0)
    ? `
      <div class="mt-3">
        <span class="text-[10px] font-bold uppercase tracking-wider text-outline block mb-1">Invoices Settled</span>
        <div class="border border-outline-variant/30 rounded-lg overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-surface-container-low font-bold">
              <tr><th class="p-2">Invoice No</th><th class="p-2 text-right">Allocated Payment</th></tr>
            </thead>
            <tbody>
              ${receipt.settledInvoices.map(s => `<tr><td class="p-2 font-mono font-bold text-slate-950 dark:text-white">${s.invoiceId}</td><td class="p-2 text-right font-bold font-mono text-slate-950 dark:text-white font-tabular">${formatINR(s.allocatedAmount)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `
    : `<div class="mt-2 p-2.5 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 rounded text-xs font-semibold">Held as Unallocated Customer Advance Balance</div>`;

  body.innerHTML = `
    <!-- Business Header -->
    <div class="flex items-start justify-between border-b border-outline-variant/20 pb-3">
      <div>
        <h4 class="font-bold text-sm text-on-surface">${seller.tradeName || seller.legalName}</h4>
        <p class="text-[11px] text-outline font-mono">GSTIN: ${seller.gstin} • State: ${seller.stateCode}</p>
        <p class="text-[11px] text-on-surface-variant">${seller.address}</p>
      </div>
      <div class="text-right">
        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-[#533db5] dark:bg-purple-950 dark:text-purple-300">RECEIPT VOUCHER</span>
        <h5 class="font-mono font-bold text-sm text-on-surface mt-1">${receipt.receiptNumber}</h5>
        <p class="text-[11px] text-outline">Date: ${receipt.date}</p>
      </div>
    </div>

    <!-- Payer Info & Amount -->
    <div class="grid grid-cols-2 gap-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
      <div>
        <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Received From</span>
        <h5 class="font-bold text-xs text-on-surface mt-0.5">${receipt.customerName}</h5>
        ${receipt.customerGstin ? `<p class="font-mono text-[10px] text-outline">GSTIN: ${receipt.customerGstin}</p>` : ''}
      </div>
      <div class="text-right">
        <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Total Amount Received</span>
        <h4 class="font-bold text-base font-mono text-slate-950 dark:text-white mt-0.5">${formatINR(receipt.amount)}</h4>
        <p class="text-[10px] text-outline font-semibold">${receipt.paymentMode} (${receipt.accountName || 'Cash'})</p>
      </div>
    </div>

    <!-- Amount In Words -->
    <div class="p-2.5 bg-surface-container-low rounded-lg text-xs">
      <span class="text-outline font-medium">Amount (in words): </span>
      <span class="font-bold text-on-surface">${numberToWordsINR(receipt.amount)}</span>
    </div>

    ${settledHtml}

    ${receipt.notes ? `<div class="text-xs text-on-surface-variant italic">Note: ${receipt.notes}</div>` : ''}

    <div class="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
      <div class="text-[10px] text-outline">Certified true copy of electronic transaction voucher.</div>
      <div class="text-center">
        <p class="text-xs font-bold text-on-surface">For, ${seller.tradeName || seller.legalName}</p>
        <p class="text-[10px] text-outline mt-3">Authorised Signatory</p>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closePaymentReceiptModal() {
  const modal = document.getElementById('payment-receipt-detail-modal');
  if (modal) modal.classList.add('hidden');
}

function deletePaymentReceiptItem(id) {
  if (confirm(`Are you sure you want to delete Payment Receipt ${id}?`)) {
    window.gstStore.deletePaymentReceipt(id);
    renderPaymentReceiptsView();
    triggerToast(`Payment Receipt ${id} deleted`);
  }
}

// Print Handler
// Print Handler - Common Invoice PDF
function printInvoice(id = null) {

    const invoiceId = id ||
        window.gstStore.activeInvoiceId;

    const inv = window.gstStore.getInvoiceById(
        invoiceId
    );

    if (!inv) return;

    downloadWhatsAppInvoicePdf(inv);
}

// WhatsApp Share Modal
let currentWhatsAppInvoice = null;
function openWhatsAppModal(invId) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;
  currentWhatsAppInvoice = inv;

  const modal = document.getElementById('whatsapp-modal');
  const preview = document.getElementById('whatsapp-message-preview');
  const phoneInput = document.getElementById('whatsapp-phone-input');
  const filenameEl = document.getElementById('whatsapp-attachment-filename');
  const checkbox = document.getElementById('whatsapp-include-link-checkbox');

  if (filenameEl) filenameEl.textContent = `${inv.invoiceNumber}.pdf`;

  const customer = window.gstStore.customers.find(c => c.id === inv.customerId);
  if (phoneInput) phoneInput.value = customer ? customer.phone.replace(/[^0-9]/g, '') : '919820011223';
  const emailInput = document.getElementById('share-email-input');
  if (emailInput) emailInput.value = customer && customer.email ? customer.email : 'accounts@relianceretail.com';
  
  // Default to NO link so pure bill document is sent without URL
  if (checkbox) checkbox.checked = false;
  const msg = generateWhatsAppMessage(inv, false);
  if (preview) preview.textContent = msg;

  if (modal) modal.classList.remove('hidden');
}

function handleWhatsAppCheckboxChange() {
  if (!currentWhatsAppInvoice) return;
  const checkbox = document.getElementById('whatsapp-include-link-checkbox');
  const preview = document.getElementById('whatsapp-message-preview');
  const includeLink = checkbox ? checkbox.checked : false;
  const msg = generateWhatsAppMessage(currentWhatsAppInvoice, includeLink);
  if (preview) preview.textContent = msg;
}

function closeWhatsAppModal() {
  const modal = document.getElementById('whatsapp-modal');
  if (modal) modal.classList.add('hidden');
}

async function downloadWhatsAppInvoicePdf(targetInv = null) {

    const inv = targetInv ||
        currentWhatsAppInvoice ||
        window.gstStore.getInvoiceById(
            window.gstStore.activeInvoiceId
        );

    if (!inv) return;

    if (!window.html2pdf) {
        triggerToast('PDF library not loaded');
        return;
    }

    const seller = window.gstStore.seller || {};

    const esc = value => String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const money = value => Number(value || 0)
        .toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    const intraState =
        String(inv.stateCode) ===
        String(seller.stateCode);

    const invoiceDate = (inv.issueDate || '')
        .split('-').reverse().join('-');

    const buyerState = (inv.placeOfSupply || '')
        .replace(/^\d+\s*-\s*/, '');

    const logo = seller.logo ||
        seller.logoUrl ||
        seller.logoData ||
        'assets/sasmith-logo.jpg';

    const items = inv.items || [];

    const itemRows = items.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td class="product-name">
                ${esc(item.name)}
            </td>
            <td>${esc(item.hsn)}</td>
            <td>${esc(item.quantity)}</td>
            <td>${esc(item.unit)}</td>
            <td>${money(item.rate)}</td>
            <td class="taxable">
                ${money(item.taxableAmount)}
            </td>
            <td>
                ${Number(intraState
                    ? item.cgstRate || 0
                    : item.igstRate || 0).toFixed(2)}%
            </td>
            <td>
                ${money(intraState
                    ? item.cgstAmount
                    : item.igstAmount)}
            </td>
            <td>
                ${intraState
                    ? Number(item.sgstRate || 0)
                        .toFixed(2) + '%'
                    : '-'}
            </td>
            <td>
                ${intraState
                    ? money(item.sgstAmount)
                    : '-'}
            </td>
            <td>
                <b>₹ ${money(item.total)}</b>
            </td>
        </tr>
    `).join('');

    const emptyHeight = Math.max(
        0, 300 - items.length * 24
    );

    const style = document.createElement('style');

    style.textContent = `

        .sss-invoice,
        .sss-invoice * {
            box-sizing: border-box;
        }

        .sss-invoice {
            width: 744px !important;
            min-width: 744px !important;
            max-width: 744px !important;
            background: #fff !important;
            color: #000 !important;
            font-family: Arial, sans-serif !important;
            font-size: 11px;
            line-height: 1.35;
            margin: 0;
            padding: 0;
            overflow: visible !important;
            text-align: left;
        }

        .sss-invoice p {
            margin: 4px 0;
            color: #000 !important;
            overflow-wrap: anywhere;
        }

        .sss-invoice h1,
        .sss-invoice h2,
        .sss-invoice h3 {
            margin: 0;
            font-family: Arial, sans-serif !important;
            font-weight: bold !important;
            color: #000 !important;
        }

        .sss-heading {
            position: relative;
            text-align: center;
            padding: 18px 0 8px;
        }

        .sss-heading h1 {
            font-size: 17px;
            margin-top: 10px;
        }

        .sss-original {
            text-align: right;
            font-size: 9px;
            font-style: italic;
        }

        .sss-document {
            border: 1.5px solid #000;
        }

        .sss-top {
            display: grid;
            grid-template-columns: 50% 50%;
            min-height: 158px;
            border-bottom: 1px solid #000;
        }

        .sss-seller {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            padding: 8px;
            border-right: 1px solid #000;
        }

        .sss-logo {
            width: 75px !important;
            height: 75px !important;
            object-fit: contain;
            flex-shrink: 0;
        }

        .sss-seller-info {
            flex: 1;
            min-width: 0;
        }

        .sss-seller h2 {
            font-size: 16px;
            margin-bottom: 6px;
        }

        .sss-meta {
            display: grid;
            grid-template-columns: repeat(3, minmax(0,1fr));
            align-content: start;
        }

        .sss-meta > div {
            text-align: center;
            padding: 5px 3px;
            overflow-wrap: anywhere;
        }

        .sss-meta > div:nth-child(-n+3) {
            border-bottom: 1px solid #000;
        }

        .sss-meta strong {
            display: block;
            font-size: 11px;
            white-space: normal;
        }

        .sss-state {
            display: inline-block;
            border: 1px solid #000;
            border-radius: 3px;
            padding: 0 4px;
            margin-left: 4px;
        }

        .sss-parties {
            display: grid;
            grid-template-columns: 50% 50%;
            min-height: 150px;
            border-bottom: 1px solid #000;
        }

        .sss-parties > div:first-child {
            border-right: 1px solid #000;
        }

        .sss-party-title {
            font-weight: bold;
            padding: 4px;
            border-bottom: 1px solid #000;
        }

        .sss-party-body {
            padding: 8px;
        }

        .sss-items {
            width: 100% !important;
            min-width: 0 !important;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: 9px;
        }

        .sss-items th,
        .sss-items td {
            border-right: 1px solid #c5c5c5;
            padding: 4px 2px;
            text-align: center;
            white-space: normal;
            overflow-wrap: anywhere;
            font-family: Arial, sans-serif !important;
            color: #000 !important;
        }

        .sss-items th {
            background: #d3e7f8 !important;
            font-weight: bold;
        }

        .sss-items thead {
            border-bottom: 1px solid #000;
        }

        .sss-items .product-name {
            text-align: left;
            font-weight: bold;
        }

        .sss-items .taxable {
            background: #d3e7f8 !important;
        }

        .sss-items .summary-label {
            text-align: right;
        }

        .sss-words {
            display: grid;
            grid-template-columns: 82% 18%;
            border-top: 1px solid #000;
            border-bottom: 1px solid #000;
            font-size: 10px;
        }

        .sss-words > div {
            padding: 7px;
        }

        .sss-words > div:last-child {
            border-left: 1px solid #000;
            text-align: right;
        }

        .sss-footer {
            display: grid;
            grid-template-columns: 54% 46%;
            min-height: 140px;
        }

        .sss-bank {
            padding: 10px 14px;
            border-right: 1px solid #000;
        }

        .sss-bank h3 {
            font-size: 11px;
            color: #1266b2 !important;
            margin-bottom: 6px;
        }

        .sss-bank > div {
            display: flex;
            justify-content: space-between;
            gap: 5px;
            margin: 6px 0;
        }

        .sss-signature {
            text-align: center;
            padding: 8px;
        }

        .sss-signature h3 {
            font-size: 13px;
        }

        .sss-signature img {
            width: 100px;
            height: 70px;
            object-fit: contain;
        }

        .sss-terms {
            border-top: 1px solid #000;
            font-size: 9px;
            padding: 6px;
        }

        .sss-thankyou {
            text-align: center;
            font-style: italic;
            font-size: 9px;
            padding: 8px;
        }
    `;

    document.head.appendChild(style);

    const summaryRow = (label, value) => `
        <tr>
            <td></td>
            <td class="summary-label">${label}</td>
            <td></td><td></td><td></td><td></td>
            <td class="taxable"></td>
            <td></td><td></td><td></td><td></td>
            <td><b>₹ ${money(value)}</b></td>
        </tr>
    `;

    const page = document.createElement('div');

    page.className = 'sss-invoice';

    page.innerHTML = `

        <div class="sss-heading">

            <div style="font-style:italic;font-size:9px">
                Thank-you for doing business with us
            </div>

            <div class="sss-original">
                Original For Recipient
            </div>

            <h1>TAX INVOICE</h1>

        </div>

        <div class="sss-document">

            <div class="sss-top">

                <div class="sss-seller">

                    <img class="sss-logo"
                         src="${esc(logo)}"
                         alt="Company Logo">

                    <div class="sss-seller-info">

                        <h2>${esc(seller.companyName)}</h2>

                        <p>${esc(seller.address)}</p>

                        <p>${esc(seller.email)}</p>

                        <p>
                            GSTIN :
                            <b>${esc(seller.gstin)}</b>

                            <span class="sss-state">
                                State Code :
                                ${esc(seller.stateCode)}
                            </span>
                        </p>

                        <p>PAN : <b>${esc(seller.pan)}</b></p>

                        <p>
                            Mobile Number :
                            ${esc(seller.phone)}
                        </p>

                    </div>
                </div>

                <div class="sss-meta">

                    <div>
                        Invoice Number
                        <strong>${esc(inv.invoiceNumber)}</strong>
                    </div>

                    <div>
                        Invoice Date
                        <strong>${esc(invoiceDate)}</strong>
                    </div>

                    <div>
                        Reverse Charge
                        <strong>${esc(inv.reverseCharge || 'NO')}</strong>
                    </div>

                    <div>
                        Vehicle Number
                        <strong>${esc(inv.vehicleNumber || '-')}</strong>
                    </div>

                    <div>
                        Transportation Mode
                        <strong>${esc(inv.transportMode || '-')}</strong>
                    </div>

                    <div>
                        Sales Person
                        <strong>${esc(inv.salesPerson || '-')}</strong>
                    </div>

                </div>

            </div>

            <div class="sss-parties">

                <div>
                    <div class="sss-party-title">
                        Details of Receiver | Billed to
                    </div>

                    <div class="sss-party-body">

                        <p>Name: <b>${esc(inv.customerName)}</b></p>

                        <p>Address: ${esc(inv.customerAddress)}</p>

                        <p>Mobile: ${esc(inv.customerPhone)}</p>

                        <p>
                            GSTIN: ${esc(inv.customerGstin || 'URP')}

                            <span class="sss-state">
                                State Code : ${esc(inv.stateCode)}
                            </span>
                        </p>

                        <p>State: ${esc(buyerState)}</p>

                    </div>
                </div>

                <div>
                    <div class="sss-party-title">
                        Details of Consignee | Shipped to
                    </div>

                    <div class="sss-party-body">

                        <p>
                            Name:
                            <b>${esc(inv.consigneeName ||
                                inv.customerName)}</b>
                        </p>

                        <p>
                            Address:
                            ${esc(inv.shippingAddress ||
                                inv.consigneeAddress ||
                                inv.customerAddress)}
                        </p>

                        <p>
                            State:
                            ${esc(inv.consigneeState || buyerState)}
                        </p>

                    </div>
                </div>

            </div>

            <table class="sss-items">

                <colgroup>
                    <col style="width:5%">
                    <col style="width:34%">
                    <col style="width:8%">
                    <col style="width:4%">
                    <col style="width:4%">
                    <col style="width:5%">
                    <col style="width:7%">
                    <col style="width:4.5%">
                    <col style="width:7%">
                    <col style="width:4.5%">
                    <col style="width:7%">
                    <col style="width:10%">
                </colgroup>

                <thead>

                    <tr>
                        <th rowspan="2">Sr.<br>No.</th>
                        <th rowspan="2">Name of Product</th>
                        <th rowspan="2">HSN/SAC</th>
                        <th rowspan="2">QTY</th>
                        <th rowspan="2">Unit</th>
                        <th rowspan="2">Rate</th>
                        <th rowspan="2">Taxable Value</th>

                        <th colspan="2">
                            ${intraState ? 'CGST' : 'IGST'}
                        </th>

                        <th colspan="2">
                            ${intraState ? 'SGST' : '-'}
                        </th>

                        <th rowspan="2">Total</th>
                    </tr>

                    <tr>
                        <th>Rate</th>
                        <th>Amount</th>
                        <th>Rate</th>
                        <th>Amount</th>
                    </tr>

                </thead>

                <tbody>

                    ${itemRows}

                    <tr style="height:${emptyHeight}px;
                               border-top:1px solid #000">

                        ${Array.from(
                            {length: 12},
                            (_, i) => `
                                <td class="${i === 6
                                    ? 'taxable' : ''}"></td>
                            `
                        ).join('')}

                    </tr>

                    ${summaryRow(
                        'Taxable Amount',
                        inv.taxableSubtotal
                    )}

                    ${summaryRow(
                        'TOTAL',
                        inv.grandTotal
                    )}

                    ${summaryRow(
                        'Balance Due',
                        inv.dueAmount ?? inv.grandTotal
                    )}

                </tbody>

            </table>

            <div class="sss-words">

                <div>
                    <b>Total Amount in words :-</b>

                    ${esc(inv.amountInWords ||
                        (typeof numberToWordsINR === 'function'
                            ? numberToWordsINR(inv.grandTotal)
                            : ''))}
                </div>

                <div>
                    <b>Total ₹ ${money(inv.grandTotal)}</b>
                </div>

            </div>

            <div class="sss-footer">

                <div class="sss-bank">

                    <h3>Bank and Payment Details</h3>

                    <div>
                        <span>Account Name</span>
                        <b>${esc(seller.accountName ||
                            seller.companyName)}</b>
                    </div>

                    <div>
                        <span>Account No.</span>
                        <b>${esc(seller.accountNumber)}</b>
                    </div>

                    <div>
                        <span>IFSC Code</span>
                        <b>${esc(seller.ifsc)}</b>
                    </div>

                    <div>
                        <span>Bank Name</span>
                        <b>${esc(seller.bankName)}</b>
                    </div>

                    <div>
                        <span>Branch Name</span>
                        <b>${esc(seller.branch)}</b>
                    </div>

                </div>

                <div class="sss-signature">

                    <p>
                        Certified that the particulars
                        given above are true and correct
                    </p>

                    <h3>For, ${esc(seller.companyName)}</h3>

                    ${seller.signatureData ? `
                        <img src="${esc(seller.signatureData)}">
                    ` : `
                        <div style="height:70px"></div>
                    `}

                    <p>Authorised Signatory</p>

                </div>

            </div>

            <div class="sss-terms">

                <b>Terms And Conditions</b>

                <p>
                    ${esc(inv.terms || '')
                        .replace(/\\n|\n/g, ' ')}
                </p>

            </div>

        </div>

        <div class="sss-thankyou">
            Thank you for your business
        </div>
    `;

    const container = document.createElement('div');

    container.style.cssText = `
        position: fixed;
        left: 0;
        top: 0;
        width: 744px;
        background: #ffffff;
        overflow: visible;
        pointer-events: none;
        z-index: -10000;
    `;

    container.appendChild(page);
    document.body.appendChild(container);

    try {

        await document.fonts.ready;

        await Promise.all(
            Array.from(page.querySelectorAll('img'))
                .map(img => img.decode().catch(() => {}))
        );

        const options = {

            margin: [3, 6, 3, 6],

            filename:
                inv.invoiceNumber.replace(/[\\/]/g, '-') + '.pdf',

            image: {
                type: 'jpeg',
                quality: 1
            },

            html2canvas: {

                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff',

                windowWidth: Math.max(
                    window.innerWidth, 800
                ),

                windowHeight: Math.max(
                    window.innerHeight, 1200
                ),

                scrollX: 0,
                scrollY: 0,

                onclone: function (doc) {

                    doc.documentElement.style.setProperty(
                        'overflow', 'visible', 'important'
                    );

                    doc.body.style.setProperty(
                        'overflow', 'visible', 'important'
                    );

                    const capture = doc.querySelector(
                        '.html2pdf__container'
                    );

                    if (capture) {

                        capture.style.left = '0px';
                        capture.style.right = 'auto';
                        capture.style.top = '0px';
                        capture.style.margin = '0px';
                        capture.style.overflow = 'visible';

                    }
                }
            },

            jsPDF: {
                unit: 'mm',
                format: 'a4',
                orientation: 'portrait',
                compress: true
            },

            pagebreak: {
                mode: ['css'],
                avoid: ['tr', '.sss-footer']
            }
        };

        let worker = window.html2pdf()
            .set(options)
            .from(page)
            .toContainer();

        const captureContainer =
            await worker.get('container');

        Object.assign(captureContainer.style, {
            left: '0px',
            right: 'auto',
            top: '0px',
            margin: '0px',
            overflow: 'visible'
        });

        await worker.toCanvas().toPdf().save();

        triggerToast(
            'Invoice PDF downloaded successfully'
        );

    } catch (error) {

        console.error('Invoice PDF Error:', error);

        triggerToast(
            'PDF Error: ' + error.message
        );

    } finally {

        container.remove();
        style.remove();

    }
}

// Copy full invoice bill image to clipboard for instant Ctrl+V into WhatsApp Web
async function copyInvoiceImageToClipboard(inv = null) {
  const targetInv = inv || currentWhatsAppInvoice || window.gstStore.getInvoiceById(window.gstStore.activeInvoiceId);
  if (!targetInv) return;
  renderInvoiceDetail(targetInv.id);
  const element = document.getElementById('invoice-detail-card');
  if (!element) return;

  triggerToast('Preparing invoice bill image...');
  try {
    if (window.html2canvas) {
      const canvas = await window.html2canvas(element, { scale: 2, useCORS: true });
      canvas.toBlob(async (blob) => {
        if (blob && navigator.clipboard && navigator.clipboard.write) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            triggerToast('Invoice image copied to clipboard! Press Ctrl+V in WhatsApp to attach.');
          } catch (e) {
            console.log('Clipboard write image not permitted:', e);
            triggerToast('Bill PDF downloaded! Drag it into WhatsApp to attach.');
          }
        }
      }, 'image/png');
    }
  } catch (err) {
    console.log('Error generating invoice image:', err);
  }
}
window.copyInvoiceImageToClipboard = copyInvoiceImageToClipboard;

function triggerCustomerPdfDownload(invId = null) {
  const targetId = invId || window.gstStore.activeInvoiceId || (new URLSearchParams(window.location.search)).get('invoice') || (new URLSearchParams(window.location.search)).get('inv');
  const inv = window.gstStore.getInvoiceById(targetId);
  if (!inv) return;
  currentWhatsAppInvoice = inv;
  downloadWhatsAppInvoicePdf(inv);
}
window.triggerCustomerPdfDownload = triggerCustomerPdfDownload;

// Option 1: WhatsApp Web (Directly in Browser Tab)
function sendWhatsAppWebDirect() {
  if (!currentWhatsAppInvoice) return;
  const phoneInput = document.getElementById('whatsapp-phone-input');
  let phone = phoneInput ? phoneInput.value.trim().replace(/[^0-9]/g, '') : '';
  if (phone.length === 10) {
    phone = '91' + phone;
  }

  const checkbox = document.getElementById('whatsapp-include-link-checkbox');
  const includeLink = checkbox ? checkbox.checked : false;
  const inv = currentWhatsAppInvoice;
  const messageText = generateWhatsAppMessage(inv, includeLink);

  const text = encodeURIComponent(messageText);
  // Open WhatsApp Web directly in a browser tab without triggering local print/download popup
  window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${text}`, '_blank');
  closeWhatsAppModal();
  triggerToast('WhatsApp Web opened in browser.');
}

// Option 2: Send via Gmail (Opens Gmail Web Composer in Browser)
function sendGmailDirect() {
  if (!currentWhatsAppInvoice) return;
  const inv = currentWhatsAppInvoice;
  const emailInput = document.getElementById('share-email-input');
  const customer = window.gstStore.customers.find(c => c.id === inv.customerId);
  const toEmail = emailInput && emailInput.value.trim() ? emailInput.value.trim() : (customer && customer.email ? customer.email : 'accounts@relianceretail.com');
  const seller = window.gstStore.seller;
  const subject = `Tax Invoice ${inv.invoiceNumber} - ${seller.companyName}`;
  const body = window.generateInvoiceEmailBody ? window.generateInvoiceEmailBody(inv) : generateWhatsAppMessage(inv, false);

  // Directly download bill to computer so user can attach it with 1 click in Gmail
  downloadWhatsAppInvoicePdf(inv);

  // Open Gmail web compose URL in browser tab
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(toEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(gmailUrl, '_blank');
  closeWhatsAppModal();
  triggerToast('Invoice PDF downloaded! Gmail composer opened in browser.');
}
window.sendGmailDirect = sendGmailDirect;

// Option 3: WhatsApp App (Desktop / Mobile Protocol)
function sendWhatsAppAppDirect() {
  if (!currentWhatsAppInvoice) return;
  const phoneInput = document.getElementById('whatsapp-phone-input');
  let phone = phoneInput ? phoneInput.value.trim().replace(/[^0-9]/g, '') : '';
  if (phone.length === 10) {
    phone = '91' + phone;
  }

  const checkbox = document.getElementById('whatsapp-include-link-checkbox');
  const includeLink = checkbox ? checkbox.checked : false;
  const inv = currentWhatsAppInvoice;
  const messageText = generateWhatsAppMessage(inv, includeLink);

  const text = encodeURIComponent(messageText);
  window.location.href = `whatsapp://send?phone=${phone}&text=${text}`;
  closeWhatsAppModal();
  triggerToast('Opening WhatsApp application...');
}

// Option 3: Windows / OS Device Share (with attached PDF)
async function shareViaDeviceNative() {
  if (!currentWhatsAppInvoice) return;
  const inv = currentWhatsAppInvoice;
  const checkbox = document.getElementById('whatsapp-include-link-checkbox');
  const includeLink = checkbox ? checkbox.checked : false;
  const messageText = generateWhatsAppMessage(inv, includeLink);

  triggerToast(`Preparing ${inv.invoiceNumber}.pdf for Device Share...`);
  renderInvoiceDetail(inv.id);
  const element = document.getElementById('invoice-detail-card');

  if (navigator.share && window.html2pdf && element) {
    try {
      const opt = {
        margin: [6, 6, 6, 6],
        filename: `${inv.invoiceNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      const pdfBlob = await window.html2pdf().set(opt).from(element).outputPdf('blob');
      const pdfFile = new File([pdfBlob], `${inv.invoiceNumber}.pdf`, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: `Tax Invoice ${inv.invoiceNumber}`,
          text: messageText
        });
        closeWhatsAppModal();
        triggerToast('Shared bill with attached PDF!');
        return;
      }
    } catch (e) {
      console.log('Device share cancelled or not completed', e);
    }
  }

  // Fallback if native share fails or not supported
  downloadWhatsAppInvoicePdf(inv);
}

function sendWhatsAppNow() {
  sendWhatsAppWebDirect();
}

function copyWhatsAppText() {
  if (currentWhatsAppInvoice) {
    const checkbox = document.getElementById('whatsapp-include-link-checkbox');
    const includeLink = checkbox ? checkbox.checked : false;
    navigator.clipboard.writeText(generateWhatsAppMessage(currentWhatsAppInvoice, includeLink));
    triggerToast('WhatsApp message text copied!');
  }
}

// Deep linking to open specific invoice from WhatsApp URL and trigger direct download
(function checkUrlInvoiceDeepLink() {
  try {
    const params = new URLSearchParams(window.location.search);
    const invId = params.get('invoice') || params.get('inv');
    const isDownload = params.get('download') === 'true' || params.has('download');
    if (invId) {
      const handler = () => {
        navigateTo('invoice-detail', invId);
        const banner = document.getElementById('customer-download-banner');
        if (banner) banner.classList.remove('hidden');
        if (isDownload) {
          setTimeout(() => {
            triggerCustomerPdfDownload(invId);
          }, 600);
        }
      };
      if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', handler);
      } else {
        setTimeout(handler, 350);
      }
    }
  } catch (e) {}
})();

// e-Way Bill Modal
function openEWayModal(invId = null) {
  openGenerateEwbModal('Tax Invoice', invId);
}

function closeEWayModal() {
  const modal = document.getElementById('eway-modal');
  if (modal) modal.classList.add('hidden');
}

function generateEWayBillSubmit() {
  submitGenerateEwbForm();
}

// "Ask GST AI" Drawer
function openAIDrawer() {
  const drawer = document.getElementById('ai-drawer');
  if (drawer) {
    drawer.classList.remove('translate-x-full');
    renderAIMessages();
  }
}

function closeAIDrawer() {
  const drawer = document.getElementById('ai-drawer');
  if (drawer) {
    drawer.classList.add('translate-x-full');
  }
}

function renderAIMessages() {
  const container = document.getElementById('ai-messages-container');
  if (!container) return;
  container.innerHTML = window.gstAI.history.map(m => {
    const isAI = m.sender === 'ai';
    return `
      <div class="flex gap-2 ${isAI ? 'items-start' : 'items-end justify-end'}">
        ${isAI ? `
          <div class="w-7 h-7 rounded-full bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0 text-xs">
            <span class="material-symbols-outlined text-[16px]" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
          </div>
        ` : ''}
        <div class="max-w-[85%] rounded-2xl p-3 text-body-sm leading-relaxed ${isAI ? 'bg-surface-container-low text-on-surface shadow-sm rounded-tl-sm' : 'bg-tertiary-container text-on-tertiary rounded-tr-sm'}">
          ${m.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')}
        </div>
      </div>
    `;
  }).join('');
  container.scrollTop = container.scrollHeight;
}

function sendAIMessage(presetText = null) {
  const input = document.getElementById('ai-input');
  const question = presetText || (input ? input.value.trim() : '');
  if (!question) return;

  if (input) input.value = '';
  renderAIMessages();

  setTimeout(() => {
    window.gstAI.ask(question);
    renderAIMessages();
  }, 100);
}

// Company Switcher
function toggleCompanyMenu() {
  const menu = document.getElementById('company-switch-dropdown');
  if (menu) menu.classList.toggle('hidden');
}

function switchCompany(name, gstin, fy) {
  window.gstStore.seller.tradeName = name;
  window.gstStore.seller.gstin = gstin;
  window.gstStore.seller.fy = fy;
  
  const el = document.getElementById('active-company-name');
  if (el) el.textContent = name;
  const fyEl = document.getElementById('active-company-fy');
  if (fyEl) fyEl.textContent = fy;
  const gstinEl = document.getElementById('active-company-gstin');
  if (gstinEl) gstinEl.textContent = gstin;

  toggleCompanyMenu();
  triggerToast(`Switched company workspace to ${name} (${fy})`);
}

// Notifications Popover
function toggleNotifications() {
  const p = document.getElementById('notifications-popover');
  if (p) p.classList.toggle('hidden');
}

// Mobile drawer
function toggleMobileMenu() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.toggle('-translate-x-full');
  if (backdrop) backdrop.classList.toggle('hidden');
}

function closeMobileMenu() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar) sidebar.classList.add('-translate-x-full');
  if (backdrop) backdrop.classList.add('hidden');
}

function renderPlaceholderView(name) {
  const title = document.getElementById('placeholder-title');
  const desc = document.getElementById('placeholder-desc');
  if (title) title.textContent = name.toUpperCase().replace(/-/g, ' ');
  if (desc) desc.textContent = `The ${name} module is active and synchronized with GST Portal & E-Waybill API.`;
}

// ==========================================
// 8. AUTHENTICATION & LOGIN CONTROLLER
// ==========================================
let currentLoginMode = 'LOGIN_PASSWORD';

function toggleUserDropdown() {
  const menu = document.getElementById('user-menu-dropdown');
  if (menu) menu.classList.toggle('hidden');
}

function renderLoginView(mode = 'LOGIN_PASSWORD') {
  switchLoginMode(mode || 'LOGIN_PASSWORD');
  const pwdInput = document.getElementById('set-pwd-new');
  if (pwdInput) {
    checkPasswordStrength(pwdInput.value);
  }
}

function switchLoginMode(mode) {
  currentLoginMode = mode;

  const flows = [
    "set_password",
    "login_password",
    "login_otp",
    "signup"
  ];

  flows.forEach(flow => {
    const element = document.getElementById(
      `login-flow-${flow}`
    );

    if (element) {
      element.classList.add("hidden");
    }
  });

  const activeFlow = document.getElementById(
    `login-flow-${mode.toLowerCase()}`
  );

  if (activeFlow) {
    activeFlow.classList.remove("hidden");
  }

  document.querySelectorAll(".login-tab-pill")
    .forEach(pill => {
      const active = pill.dataset.mode === mode;

      pill.className = active
        ? "login-tab-pill px-3.5 py-1.5 rounded-lg transition-all bg-primary-container text-white font-bold shadow-xs"
        : "login-tab-pill px-3.5 py-1.5 rounded-lg transition-all text-on-surface-variant font-medium";
    });

  if (mode === "SET_PASSWORD") {
    const pwdInput = document.getElementById("set-pwd-new");

    if (pwdInput) {
      checkPasswordStrength(pwdInput.value);
    }
  }

  if (mode === "LOGIN_OTP") {
    initLiveOTPEngine();
  }
}

// Real-Time Password Validator (Matches User's Reference Screenshot!)
function checkPasswordStrength(pwd) {
  const val = pwd || '';
  const hasLen = val.length >= 8;
  const hasUpper = /[A-Z]/.test(val);
  const hasLower = /[a-z]/.test(val);
  const hasDigit = /[0-9]/.test(val);
  const hasSpecial = /[^A-Za-z0-9]/.test(val);

  updateReqItem('req-len', hasLen);
  updateReqItem('req-upper', hasUpper);
  updateReqItem('req-lower', hasLower);
  updateReqItem('req-digit', hasDigit);
  updateReqItem('req-special', hasSpecial);
}

function updateReqItem(elementId, isValid) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const icon = el.querySelector('.material-symbols-outlined');
  if (isValid) {
    el.className = 'flex items-center gap-2 text-obsidian-700 font-semibold text-[12px] transition-colors';
    if (icon) {
      icon.textContent = 'check_circle';
      icon.className = 'material-symbols-outlined text-[17px] text-obsidian-600';
    }
  } else {
    el.className = 'flex items-center gap-2 text-slate-400 text-[12px] transition-colors';
    if (icon) {
      icon.textContent = 'check_circle';
      icon.className = 'material-symbols-outlined text-[17px] text-slate-300';
    }
  }
}

function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  if (!input || !icon) return;
  if (input.type === 'password') {
    input.type = 'text';
    icon.textContent = 'visibility';
  } else {
    input.type = 'password';
    icon.textContent = 'visibility_off';
  }
}

async function handleSaveNewPassword() {
  const password = document.getElementById("set-pwd-new").value;
  const confirm = document.getElementById("set-pwd-confirm").value;

  if (!gstAuthSession) {
    triggerToast("Verify your identity using OTP first.");
    switchLoginMode("LOGIN_OTP");
    return;
  }

  if (password.length < 8) {
    triggerToast("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirm) {
    triggerToast("Passwords do not match.");
    return;
  }

  try {
    const client = requireOTPClient();

    const { error } = await client.auth.updateUser({
      password: password
    });

    if (error) throw error;

    document.getElementById("set-pwd-new").value = "";
    document.getElementById("set-pwd-confirm").value = "";

    triggerToast("Password updated successfully!");

    await handleSignOut();

    switchLoginMode("LOGIN_PASSWORD");

  } catch (error) {
    triggerToast(error.message);
  }
}  
async function linkMobileNumber() {
  try {
    const { data, error: userError } =
      await authClient.auth.getUser();

    if (userError || !data.user) {
      throw new Error("Please sign in using email first.");
    }

    const mobile = prompt("Enter your 10-digit mobile number");

    if (!mobile) return;

    const { target: phone, isEmail } =
      normalizeOTPContact(mobile);

    if (isEmail) {
      throw new Error("Please enter a mobile number.");
    }

    // Request mobile OTP
    const { error: sendError } =
      await authClient.auth.updateUser({
        phone
      });

    if (sendError) throw sendError;

    // Get received OTP
    const otp = prompt("Enter the OTP received on your mobile");

    if (!otp) return;

    // Verify mobile number
    const { error: verifyError } =
      await authClient.auth.verifyOtp({
        phone: phone,
        token: otp.trim(),
        type: "phone_change"
      });

    if (verifyError) throw verifyError;

    alert("Mobile number linked successfully!");

  } catch (error) {
    alert(error.message);
  }
}

window.linkMobileNumber = linkMobileNumber; 
// ==============================================
// AUTHENTICATION & USER SESSION ENGINE
// ==============================================
const DEFAULT_AUTH_USER = {
  name: 'Prakash SK',
  email: 'prakashsk119@gmail.com',
  role: 'GST Admin',
  businessName: 'SASMITH TRADERS',
  gstin: '33BZRPS8264H1ZN'
};

function getActiveAuthUser() {
  try {
    const raw = localStorage.getItem('gst_active_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email) return parsed;
    }
  } catch (e) {}
  return DEFAULT_AUTH_USER;
}

function setActiveAuthUser(user) {
  try {
    localStorage.setItem('gst_active_user', JSON.stringify(user));
  } catch (e) {}
  applyAuthUserProfile(user);
}

function applyAuthUserProfile(user = getActiveAuthUser()) {
  if (!user || !user.email) user = DEFAULT_AUTH_USER;

  const displayName = user.name || (user.email.includes('@') ? user.email.split('@')[0] : user.email);
  const initials = displayName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map(p => p[0].toUpperCase())
    .slice(0, 2)
    .join('') || 'PK';

  // 1. Header Dropdown User Details
  const headerName = document.getElementById('header-user-name');
  if (headerName) headerName.textContent = displayName;

  const headerEmail = document.getElementById('header-user-email');
  if (headerEmail) headerEmail.textContent = user.email;

  const headerRole = document.getElementById('header-user-role');
  if (headerRole) headerRole.textContent = user.role || 'GST Admin';

  const headerInitials = document.getElementById('header-user-initials');
  if (headerInitials) headerInitials.textContent = initials;

  const headerCompany = document.getElementById('header-company-name');
  if (headerCompany && user.businessName) headerCompany.textContent = user.businessName;

  const headerGstin = document.getElementById('active-company-gstin');
  if (headerGstin && user.gstin) headerGstin.textContent = user.gstin;

  // 2. Sidebar Footer User Details
  const sidebarName = document.getElementById('sidebar-user-name');
  if (sidebarName) sidebarName.textContent = displayName;

  const sidebarEmail = document.getElementById('sidebar-user-email');
  if (sidebarEmail) sidebarEmail.textContent = user.email;

  const sidebarAvatar = document.getElementById('sidebar-user-avatar');
  if (sidebarAvatar) sidebarAvatar.textContent = initials;

  // 3. Pre-fill login inputs with active user credentials
  const loginEmail = document.getElementById('login-email');
  if (loginEmail && (!loginEmail.value || loginEmail.value === 'admin@apexlogistics.in')) {
    loginEmail.value = user.email;
  }
}

async function handlePasswordLogin() {
  const contact = document.getElementById("login-email")
    .value.trim();

  const password = document.getElementById("login-pwd")
    .value;

  if (!contact || !password) {
    triggerToast("Enter your email or mobile and password.");
    return;
  }

  try {
    const client = requireOTPClient();

    const { target, isEmail } = normalizeOTPContact(contact);

    const { data, error } =
      await client.auth.signInWithPassword({
        ...(isEmail
          ? { email: target }
          : { phone: target }),
        password
      });

    if (error) throw error;

    if (!data.session || !data.user) {
      throw new Error("Login failed.");
    }

    gstAuthSession = data.session;

    const user = data.user;

    setActiveAuthUser({
      id: user.id,
      name: user.user_metadata?.name || user.email || user.phone,
      email: user.email || user.phone,
      mobile: user.phone || "",
      role: "User"
    });

    triggerToast("Login successful!");

    navigateTo("dashboard");

  } catch (error) {
    triggerToast(error.message);
  }
}
// ====================================================================
// LIVE OTP & SMS GATEWAY ENGINE
// ====================================================================

let currentLiveOTP = null;
let otpResendInterval = null;
let otpExpiryInterval = null;
let isOtpEngineInitialized = false;

function normalizeIndianPhone(raw) {
  let digits = (raw || '').replace(/[^0-9]/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}



function resetOTPVerifyButton() {
  const verifyBtn = document.getElementById('btn-verify-otp');
  if (verifyBtn) {
    verifyBtn.innerHTML = '<span class="material-symbols-outlined text-[20px]">verified_user</span><span>Verify & Sign In</span>';
    verifyBtn.disabled = false;
  }
}

function resetOTPSendButton(label = 'Send OTP') {
  const sendBtn = document.getElementById('otp-send-btn');
  const btnLabel = document.getElementById('otp-send-btn-label');
  if (otpResendInterval) {
    clearInterval(otpResendInterval);
    otpResendInterval = null;
  }
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.classList.remove('opacity-75', 'cursor-not-allowed');
  }
  if (btnLabel) btnLabel.textContent = label;
}

function resetLiveOTPSessionUI() {
  currentLiveOTP = null;
  
  if (otpResendInterval) {
    clearInterval(otpResendInterval);
    otpResendInterval = null;
  }
  if (otpExpiryInterval) {
    clearInterval(otpExpiryInterval);
    otpExpiryInterval = null;
  }
  clearOTPBoxes();
  hideOTPError();
  resetOTPSendButton('Send OTP');
  resetOTPVerifyButton();
  const banner = document.getElementById('otp-live-banner');
  if (banner) banner.classList.add('hidden');
  const hintDisplay = document.getElementById('otp-input-hint');
  if (hintDisplay) hintDisplay.textContent = 'Code sent to mobile / email';
}



function initLiveOTPEngine() {
  const input = document.getElementById("otp-mobile");

  if (!input) return;

  input.disabled = false;
  input.readOnly = false;

  if (!isOtpEngineInitialized) {
    setupOTPInputEvents();
    isOtpEngineInitialized = true;
  }

  handleContactInputChange(input.value);
}

function setupOTPInputEvents() {
  const boxes = [1, 2, 3, 4, 5, 6].map(i => document.getElementById(`otp-box-${i}`)).filter(Boolean);
  
  boxes.forEach((box, index) => {
    // Numeric input only & auto-advance
    box.addEventListener('input', () => {
      const val = box.value.replace(/[^0-9]/g, '');
      box.value = val ? val.slice(-1) : '';
      hideOTPError();

      if (box.value && index < boxes.length - 1) {
        boxes[index + 1].focus();
        boxes[index + 1].select();
      }

      // Check if all 6 boxes are filled
      const allFilled = boxes.every(b => b.value.length === 1);
      if (allFilled) {
        const verifyBtn = document.getElementById('btn-verify-otp');
        if (verifyBtn) verifyBtn.focus();
      }
    });

    // Keydown event - handle backspace & arrows
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        if (!box.value && index > 0) {
          boxes[index - 1].focus();
          boxes[index - 1].value = '';
          e.preventDefault();
        }
      } else if (e.key === 'ArrowLeft' && index > 0) {
        boxes[index - 1].focus();
        e.preventDefault();
      } else if (e.key === 'ArrowRight' && index < boxes.length - 1) {
        boxes[index + 1].focus();
        e.preventDefault();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleOTPLogin();
      }
    });

    // Paste event - distributes digits across all boxes
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text') || '';
      const digits = pasteData.replace(/[^0-9]/g, '').slice(0, 6);
      if (!digits) return;

      for (let i = 0; i < digits.length; i++) {
        if (boxes[i]) boxes[i].value = digits[i];
      }
      hideOTPError();

      const nextFocus = Math.min(digits.length, boxes.length - 1);
      boxes[nextFocus].focus();

      if (digits.length === 6) {
        const verifyBtn = document.getElementById('btn-verify-otp');
        if (verifyBtn) verifyBtn.focus();
      }
    });

    box.addEventListener('focus', () => {
      box.select();
    });
  });
}

function onMobileInputReady() {
  const sendBtn = document.getElementById('otp-send-btn');
  if (sendBtn && !sendBtn.disabled) {
    sendBtn.classList.add('ring-2', 'ring-amber-400');
    setTimeout(() => sendBtn.classList.remove('ring-2', 'ring-amber-400'), 1500);
  }
}

function handleContactInputChange(val) {
  const prefix = document.getElementById('otp-input-prefix');
  if (!prefix) return;
  const isEmail = (val || '').includes('@');
  if (isEmail) {
    prefix.innerHTML = '<span class="material-symbols-outlined text-[16px] text-slate-500">mail</span>';
    prefix.className = 'bg-slate-100 px-3 py-2.5 border-r border-slate-300 font-bold text-[13px] text-slate-700 flex items-center select-none';
  } else {
    prefix.textContent = '+91';
    prefix.className = 'bg-slate-100 px-3 py-2.5 border-r border-slate-300 font-bold text-[13px] text-slate-700 flex items-center select-none';
  }
}

async function sendLiveOTP() {
  if (otpBusy) return;
  const input = document.getElementById('otp-mobile');
  const btn = document.getElementById('otp-send-btn');
  if (btn.disabled) return;
  try {
    normalizeOTPContact(input.value);
    otpBusy = true;
    resetLiveOTPSessionUI();
    btn.disabled = true;
    input.disabled = true;
    document.getElementById('otp-send-btn-label').textContent = 'Sending...';
    currentLiveOTP = await requestGSTOTP(input.value);
    document.getElementById('otp-live-banner').classList.remove('hidden');
    document.getElementById('otp-banner-title').textContent = 'OTP Requested';
    document.getElementById('otp-sent-phone-display').textContent = currentLiveOTP.target;
    document.getElementById('otp-delivery-note').textContent = 'Check your inbox, spam folder or SMS for the code.';
    document.getElementById('otp-input-hint').textContent = 'Enter the received code';
    startResendCooldown(60);
    document.getElementById('otp-box-1')?.focus();
    triggerToast('OTP requested successfully.');
  } catch (error) {
    resetOTPSendButton('Retry OTP');
    showOTPError(error.message);
  } finally {
    otpBusy = false;
    input.disabled = false;
  }
}

function startResendCooldown(seconds) {
  const sendBtn = document.getElementById('otp-send-btn');
  const btnLabel = document.getElementById('otp-send-btn-label');
  if (!sendBtn || !btnLabel) return;

  sendBtn.disabled = true;
  sendBtn.classList.add('opacity-75', 'cursor-not-allowed');

  let remaining = seconds;
  btnLabel.textContent = `Resend (${remaining}s)`;

  otpResendInterval = setInterval(() => {
    remaining--;
    if (remaining > 0) {
      btnLabel.textContent = `Resend (${remaining}s)`;
    } else {
      clearInterval(otpResendInterval);
      sendBtn.disabled = false;
      sendBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      btnLabel.textContent = 'Resend OTP';
    }
  }, 1000);
}

function clearOTPBoxes() {
  for (let i = 1; i <= 6; i++) {
    const b = document.getElementById(`otp-box-${i}`);
    if (b) {
      b.value = '';
      b.classList.remove('border-rose-500', 'bg-rose-50/50', 'ring-2', 'ring-rose-200');
    }
  }
}

function showOTPError(msg) {
  const errBox = document.getElementById('otp-status-msg');
  const errText = document.getElementById('otp-status-text');
  if (errBox && errText) {
    errText.textContent = msg;
    errBox.classList.remove('hidden');
    errBox.classList.add('animate-head-shake');
    setTimeout(() => errBox.classList.remove('animate-head-shake'), 800);
  }
  for (let i = 1; i <= 6; i++) {
    const b = document.getElementById(`otp-box-${i}`);
    if (b) {
      b.classList.add('border-rose-500', 'bg-rose-50/50');
    }
  }
}

function hideOTPError() {
  const errBox = document.getElementById('otp-status-msg');
  if (errBox) errBox.classList.add('hidden');
  for (let i = 1; i <= 6; i++) {
    const b = document.getElementById(`otp-box-${i}`);
    if (b) {
      b.classList.remove('border-rose-500', 'bg-rose-50/50');
    }
  }
}

async function handleOTPLogin() {
  if (otpBusy) return;
  if (!currentLiveOTP) return showOTPError('Request an OTP first.');
  const input = document.getElementById('otp-mobile');
  const code = Array.from({ length: 6 }, (_, i) =>
    document.getElementById('otp-box-' + (i + 1)).value
  ).join('');
  if (!/^\d{6}$/.test(code)) return showOTPError('Enter all six OTP digits.');
  try {
    const contact = normalizeOTPContact(input.value);
    if (contact.target !== currentLiveOTP.target) {
      throw new Error('Contact changed. Request a new OTP.');
    }
    otpBusy = true;
    input.disabled = true;
    document.getElementById('btn-verify-otp').disabled = true;
    const data = await verifyGSTOTP(input.value, code);
    gstAuthSession = data.session;
    const identifier = data.user.email || data.user.phone;
    setActiveAuthUser({
      id: data.user.id,
      name: identifier, email: identifier,
      mobile: data.user.phone || '', role: 'User'
    });
    resetLiveOTPSessionUI();
    triggerToast('OTP verified successfully.');
    navigateTo('dashboard');
  } catch (error) {
    showOTPError(error.message);
  } finally {
    otpBusy = false;
    input.disabled = false;
    resetOTPVerifyButton();
  }
}

async function handleSignupSubmit() {
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const mobile = document.getElementById("signup-mobile").value.trim();
  const businessName = document.getElementById("signup-biz-name").value.trim();
  const gstin = document.getElementById("signup-biz-gstin").value.trim();
  const password = document.getElementById("signup-pwd").value;
  const confirm = document.getElementById("signup-pwd-confirm").value;

  if (!name || !email || !businessName || !password) {
    triggerToast("Please fill all required fields.");
    return;
  }

  if (password.length < 8) {
    triggerToast("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirm) {
    triggerToast("Passwords do not match.");
    return;
  }

  try {
    const client = requireOTPClient();

    const { data, error } = await client.auth.signUp({
      email: email.toLowerCase(),
      password,
      options: {
        data: {
          name,
          businessName,
          gstin,
          requested_mobile: mobile
        }
      }
    });

    if (error) throw error;

    if (data.session) {
      await client.auth.signOut();
    }

    switchLoginMode("LOGIN_OTP");

    document.getElementById("otp-mobile").value = email;

    handleContactInputChange(email);

    if (!data.session) {
      currentLiveOTP = {
        target: email.toLowerCase(),
        isEmail: true
      };
    }

    triggerToast(
      data.session
        ? "Account created. Request an OTP to sign in."
        : "Check your email for the verification OTP."
    );

  } catch (error) {
    triggerToast(error.message);
  }
}   

async function handleSignOut() {
  try {
    if (authClient) {
      const { error } = await authClient.auth.signOut();
      if (error) throw error;
    }
    gstAuthSession = null;
    localStorage.removeItem('gst_active_user');
    resetLiveOTPSessionUI();
    navigateTo('login', 'LOGIN_OTP');
    triggerToast('Signed out of GST Billing.');
  } catch (error) {
    triggerToast(error.message);
  }
}

function quickDemoLogin() {
  navigateTo('login', 'LOGIN_OTP');
}

// ==========================================
// REFUND VOUCHERS CONTROLLER
// ==========================================
function renderRefundVouchersView() {
  const refunds = window.gstStore.getFilteredRefundVouchers();
  const tbody = document.getElementById('refunds-table-body');
  const emptyState = document.getElementById('refunds-empty-state');
  const pageInfo = document.getElementById('refunds-pagination-info');

  if (!tbody) return;

  if (refunds.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (pageInfo) pageInfo.textContent = '0-0 of 0';
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  if (pageInfo) pageInfo.textContent = `1-${refunds.length} of ${refunds.length}`;

  tbody.innerHTML = refunds.map(r => `
    <tr class="hover:bg-surface-container/30 transition-colors">
      <td class="py-3 px-4 font-bold text-on-surface">
        <button onclick="viewRefundVoucherModal('${r.id}')" class="text-slate-950 dark:text-white hover:underline flex items-center gap-1 font-mono font-bold">
          <span class="material-symbols-outlined text-[15px]">assignment_return</span>
          <span>${r.voucherNumber}</span>
        </button>
      </td>
      <td class="py-3 px-4 font-medium text-on-surface-variant">${r.date}</td>
      <td class="py-3 px-4 font-bold font-mono text-error font-tabular text-right align-middle">${formatINR(r.amount)}</td>
      <td class="py-3 px-4 font-bold text-on-surface">${r.customerName}</td>
      <td class="py-3 px-4">
        <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-container-high text-on-surface border border-outline-variant/30">
          <span class="material-symbols-outlined text-[13px]">account_balance_wallet</span>
          <span>${r.paidFrom}</span>
        </span>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="flex items-center justify-end gap-1">
          <button onclick="viewRefundVoucherModal('${r.id}')" class="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors" title="View Voucher">
            <span class="material-symbols-outlined text-[16px]">visibility</span>
          </button>
          <button onclick="deleteRefundVoucherItem('${r.id}')" class="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors" title="Delete Voucher">
            <span class="material-symbols-outlined text-[16px]">delete</span>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function handleRefundSearch(val) {
  window.gstStore.refundSearch = val;
  renderRefundVouchersView();
}

function openCreateRefundVoucherDrawer() {
  const drawer = document.getElementById('refund-voucher-drawer');
  if (!drawer) return;

  // Defaults
  const nextNum = window.gstStore.getNextRefundVoucherNumber();
  const numInput = document.getElementById('create-refund-number');
  if (numInput) numInput.value = nextNum;

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('create-refund-date');
  if (dateInput) dateInput.value = today;

  // Populate parties dropdown
  const partySelect = document.getElementById('create-refund-party');
  if (partySelect) {
    const custs = window.gstStore.customers;
    partySelect.innerHTML = `<option value="">Select Party</option>` +
      custs.map(c => {
        const bal = window.gstStore.getCustomerUnusedAdvance(c.id);
        return `<option value="${c.id}">${c.name} ${bal > 0 ? `(Unused Advance: ${formatINR(bal)})` : ''}</option>`;
      }).join('');
  }

  // Initial notice state
  handleRefundPartyChange('');

  drawer.classList.remove('hidden');
}

function closeCreateRefundVoucherDrawer() {
  const drawer = document.getElementById('refund-voucher-drawer');
  if (drawer) drawer.classList.add('hidden');
}

function handleRefundPrefixChange(prefix) {
  const numInput = document.getElementById('create-refund-number');
  if (!numInput) return;
  let current = numInput.value.trim().replace(/^RV-2026-/, '');
  numInput.value = (prefix || '') + current;
}

function handleRefundPartyChange(customerId) {
  const noticeHeader = document.getElementById('refund-notice-header');
  const noticeTitle = document.getElementById('refund-notice-title');
  const noticeMsg = document.getElementById('refund-notice-msg');
  const balanceEl = document.getElementById('refund-unused-balance');
  const availableFields = document.getElementById('refund-available-fields');
  const saveBtn = document.getElementById('create-refund-save-btn');
  const amtInput = document.getElementById('create-refund-amount');

  if (!customerId) {
    if (noticeHeader) noticeHeader.className = 'flex items-center gap-2 text-error font-bold text-xs';
    if (noticeTitle) noticeTitle.textContent = 'Refund Not Available';
    if (noticeMsg) noticeMsg.innerHTML = 'A refund voucher cannot be created as the <strong class="text-on-surface">"Unused amount balance is ₹0"</strong>. To process a refund, the unused amount must be greater than ₹0.';
    if (balanceEl) balanceEl.textContent = '₹ 0';
    if (availableFields) availableFields.classList.add('hidden');
    if (saveBtn) saveBtn.disabled = true;
    return;
  }

  const unused = window.gstStore.getCustomerUnusedAdvance(customerId);
  const cust = window.gstStore.customers.find(c => c.id === customerId);

  if (unused <= 0) {
    if (noticeHeader) noticeHeader.className = 'flex items-center gap-2 text-error font-bold text-xs';
    if (noticeTitle) noticeTitle.textContent = 'Refund Not Available';
    if (noticeMsg) noticeMsg.innerHTML = `No unallocated advance payments found for <strong class="text-on-surface">${cust ? cust.name : 'this party'}</strong>. Unused amount balance is ₹0.`;
    if (balanceEl) balanceEl.textContent = '₹ 0.00';
    if (availableFields) availableFields.classList.add('hidden');
    if (saveBtn) saveBtn.disabled = true;
  } else {
    if (noticeHeader) noticeHeader.className = 'flex items-center gap-2 text-obsidian-600 dark:text-obsidian-400 font-bold text-xs';
    if (noticeTitle) noticeTitle.textContent = 'Refund Available';
    if (noticeMsg) noticeMsg.innerHTML = `Customer has <strong class="text-obsidian-600 font-bold">${formatINR(unused)}</strong> unallocated advance credit eligible for immediate refund.`;
    if (balanceEl) balanceEl.textContent = formatINR(unused);
    if (availableFields) availableFields.classList.remove('hidden');
    if (amtInput) {
      amtInput.value = unused;
      amtInput.max = unused;
    }
    if (saveBtn) saveBtn.disabled = false;
  }
}

function submitCreateRefundVoucher() {
  const partySelect = document.getElementById('create-refund-party');
  const customerId = partySelect ? partySelect.value : null;
  if (!customerId) {
    triggerToast('Please select a party');
    return;
  }

  const cust = window.gstStore.customers.find(c => c.id === customerId);
  const unused = window.gstStore.getCustomerUnusedAdvance(customerId);
  const amtInput = document.getElementById('create-refund-amount');
  const refundAmt = parseFloat(amtInput ? amtInput.value : 0) || 0;

  if (refundAmt <= 0) {
    triggerToast('Please enter a valid Refund Amount');
    return;
  }
  if (refundAmt > unused) {
    triggerToast(`Refund cannot exceed unused balance (${formatINR(unused)})`);
    return;
  }

  const prefixSelect = document.getElementById('create-refund-prefix');
  const prefix = prefixSelect ? prefixSelect.value : '';
  let rawNumber = document.getElementById('create-refund-number').value.trim() || window.gstStore.getNextRefundVoucherNumber();
  let voucherNumber = rawNumber;
  if (prefix && !rawNumber.startsWith(prefix)) {
    voucherNumber = prefix + rawNumber;
  }

  const date = document.getElementById('create-refund-date').value || new Date().toISOString().split('T')[0];
  const paidFrom = document.getElementById('create-refund-paidfrom') ? document.getElementById('create-refund-paidfrom').value : 'Cash Account';
  const mode = document.getElementById('create-refund-mode') ? document.getElementById('create-refund-mode').value : 'Cash';
  const notes = document.getElementById('create-refund-notes') ? document.getElementById('create-refund-notes').value.trim() : '';

  const newVoucher = {
    id: voucherNumber,
    voucherNumber: voucherNumber,
    date: date,
    customerId: cust.id,
    customerName: cust.name,
    amount: refundAmt,
    paidFrom: paidFrom,
    paymentMode: mode,
    referenceNumber: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
    notes: notes || `Refund voucher issued for ${cust.name}`,
    status: 'Completed'
  };

  window.gstStore.addRefundVoucher(newVoucher);
  closeCreateRefundVoucherDrawer();
  triggerToast(`Refund Voucher ${voucherNumber} issued successfully!`);
  renderRefundVouchersView();
}

function viewRefundVoucherModal(id) {
  const voucher = window.gstStore.getRefundVoucherById(id);
  if (!voucher) return;

  const modal = document.getElementById('refund-voucher-detail-modal');
  const body = document.getElementById('refund-voucher-modal-body');
  if (!modal || !body) return;

  const seller = window.gstStore.seller;
  body.innerHTML = `
    <div class="flex items-start justify-between border-b border-outline-variant/20 pb-3">
      <div>
        <h4 class="font-bold text-sm text-on-surface">${seller.tradeName || seller.legalName}</h4>
        <p class="text-[11px] text-outline font-mono">GSTIN: ${seller.gstin} • State: ${seller.stateCode}</p>
      </div>
      <div class="text-right">
        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">REFUND VOUCHER</span>
        <h5 class="font-mono font-bold text-sm text-on-surface mt-1">${voucher.voucherNumber}</h5>
        <p class="text-[11px] text-outline">Date: ${voucher.date}</p>
      </div>
    </div>

    <div class="p-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
      <div class="flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Refunded To</span>
          <h5 class="font-bold text-xs text-on-surface mt-0.5">${voucher.customerName}</h5>
        </div>
        <div class="text-right">
          <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Refund Amount</span>
          <h4 class="font-bold text-base text-error mt-0.5">${formatINR(voucher.amount)}</h4>
        </div>
      </div>
      <div class="mt-2 text-[11px] text-on-surface-variant">Paid via: <strong>${voucher.paymentMode}</strong> (${voucher.paidFrom})</div>
    </div>

    <div class="p-2 bg-surface-container-low rounded text-xs">
      <span class="text-outline">In Words: </span>
      <span class="font-bold text-on-surface">${numberToWordsINR(voucher.amount)}</span>
    </div>

    ${voucher.notes ? `<div class="text-xs italic text-on-surface-variant">Remark: ${voucher.notes}</div>` : ''}

    <div class="pt-3 border-t border-outline-variant/20 flex items-center justify-between text-[11px]">
      <span class="text-outline">Section 31(3)(e) CGST Act • Refund Voucher</span>
      <span class="font-bold text-on-surface">For, ${seller.tradeName || seller.legalName}</span>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeRefundVoucherModal() {
  const modal = document.getElementById('refund-voucher-detail-modal');
  if (modal) modal.classList.add('hidden');
}

function deleteRefundVoucherItem(id) {
  if (confirm(`Are you sure you want to delete Refund Voucher ${id}?`)) {
    window.gstStore.deleteRefundVoucher(id);
    renderRefundVouchersView();
    triggerToast(`Refund Voucher ${id} deleted`);
  }
}

// ==========================================
// TDS VOUCHERS CONTROLLER
// ==========================================
let activeTdsAllocations = {}; // { invoiceId: amount }

function renderTdsVouchersView() {
  const metrics = window.gstStore.getTdsMetrics();
  const countEl = document.getElementById('tds-kpi-count');
  const totalEl = document.getElementById('tds-kpi-total');
  if (countEl) countEl.textContent = `Total TDS Amount (${metrics.totalCount})`;
  if (totalEl) totalEl.textContent = formatINR(metrics.totalAmount);

  const vouchers = window.gstStore.getFilteredTdsVouchers();
  const tbody = document.getElementById('tds-table-body');
  const emptyState = document.getElementById('tds-empty-state');
  const pageInfo = document.getElementById('tds-pagination-info');

  if (!tbody) return;

  if (vouchers.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (pageInfo) pageInfo.textContent = '0-0 of 0';
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  if (pageInfo) pageInfo.textContent = `1-${vouchers.length} of ${vouchers.length}`;

  tbody.innerHTML = vouchers.map(v => `
    <tr class="hover:bg-surface-container/30 transition-colors">
      <td class="py-3.5 px-4 font-bold text-on-surface align-middle">
        <button onclick="viewTdsVoucherModal('${v.id}')" class="text-slate-950 dark:text-white hover:underline inline-flex items-center gap-1.5 font-mono font-bold">
          <span class="material-symbols-outlined text-[16px] text-slate-800 dark:text-slate-200">account_balance_wallet</span>
          <span>${v.voucherNumber}</span>
        </button>
      </td>
      <td class="py-3.5 px-4 font-medium text-on-surface-variant align-middle">${v.date}</td>
      <td class="py-3.5 px-4 font-bold text-on-surface align-middle">
        <div class="truncate">${v.customerName}</div>
        ${v.tdsSection ? `<div class="text-[10px] font-mono text-outline font-normal">${v.tdsSection}</div>` : ''}
      </td>
      <td class="py-3.5 px-4 font-bold font-mono text-slate-950 dark:text-white font-tabular text-right align-middle">${formatINR(v.amount)}</td>
      <td class="py-3.5 px-4 text-right align-middle">
        <div class="flex items-center justify-end gap-1">
          <button onclick="viewTdsVoucherModal('${v.id}')" class="w-8 h-8 rounded flex items-center justify-center text-outline hover:text-primary hover:bg-surface-container transition-colors" title="View Certificate">
            <span class="material-symbols-outlined text-[16px]">visibility</span>
          </button>
          <button onclick="deleteTdsVoucherItem('${v.id}')" class="w-8 h-8 rounded flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors" title="Delete Voucher">
            <span class="material-symbols-outlined text-[16px]">delete</span>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function handleTdsSearch(val) {
  window.gstStore.tdsSearch = val;
  renderTdsVouchersView();
}

function initCreateTdsVoucherForm(existingId = null) {
  activeTdsAllocations = {};

  const nextNum = window.gstStore.getNextTdsVoucherNumber();
  const numInput = document.getElementById('create-tds-number');
  if (numInput) numInput.value = nextNum;

  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('create-tds-date');
  if (dateInput) dateInput.value = today;

  const amtInput = document.getElementById('create-tds-amount');
  if (amtInput) amtInput.value = '';

  const notesInput = document.getElementById('create-tds-notes');
  if (notesInput) notesInput.value = '';

  const buyerSelect = document.getElementById('create-tds-buyer');
  if (buyerSelect) {
    const custs = window.gstStore.customers;
    buyerSelect.innerHTML = `<option value="">Select Buyer</option>` +
      custs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }

  const tbody = document.getElementById('tds-settle-invoices-body');
  if (tbody) {
    tbody.innerHTML = `<tr id="tds-settle-empty-row"><td colspan="6" class="text-center py-8 text-xs text-outline font-medium">No data available</td></tr>`;
  }

  const countEl = document.getElementById('tds-settle-invoice-count');
  if (countEl) countEl.textContent = 'Select a buyer to view invoices for TDS allocation';

  const autoBtn = document.getElementById('tds-auto-btn-container');
  if (autoBtn) autoBtn.classList.add('hidden');

  updateTdsSettleSummary();
}

function handleTdsPrefixChange(prefix) {
  const numInput = document.getElementById('create-tds-number');
  if (!numInput) return;
  let current = numInput.value.trim().replace(/^TDS-2026-/, '');
  numInput.value = (prefix || '') + current;
}

function handleTdsAmountChange(val) {
  updateTdsSettleSummary();
}

function handleTdsBuyerChange(buyerId) {
  activeTdsAllocations = {};
  const tbody = document.getElementById('tds-settle-invoices-body');
  const countEl = document.getElementById('tds-settle-invoice-count');
  const autoBtn = document.getElementById('tds-auto-btn-container');
  if (!tbody) return;

  if (!buyerId) {
    tbody.innerHTML = `<tr id="tds-settle-empty-row"><td colspan="6" class="text-center py-8 text-xs text-outline font-medium">No data available</td></tr>`;
    if (countEl) countEl.textContent = 'Select a buyer to view invoices for TDS allocation';
    if (autoBtn) autoBtn.classList.add('hidden');
    updateTdsSettleSummary();
    return;
  }

  const custInvoices = window.gstStore.invoices.filter(i => i.customerId === buyerId);

  if (custInvoices.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 text-xs text-on-surface-variant font-medium bg-surface-container-low/50">No invoices found for this buyer.</td></tr>`;
    if (countEl) countEl.textContent = '0 invoices found';
    if (autoBtn) autoBtn.classList.add('hidden');
    updateTdsSettleSummary();
    return;
  }

  if (countEl) countEl.textContent = `${custInvoices.length} invoice(s) available for TDS credit allocation`;
  if (autoBtn) autoBtn.classList.remove('hidden');

  tbody.innerHTML = custInvoices.map(inv => {
    const due = inv.dueAmount || inv.grandTotal;
    return `
      <tr class="hover:bg-surface-container/30 transition-colors">
        <td class="py-2.5 px-3 text-center">
          <input type="checkbox" class="tds-inv-check w-3.5 h-3.5 rounded text-primary border-outline-variant cursor-pointer" data-inv-id="${inv.id}" onchange="handleTdsInvoiceCheck('${inv.id}', this.checked)" />
        </td>
        <td class="py-2.5 px-3 font-medium text-on-surface-variant">${inv.issueDate}</td>
        <td class="py-2.5 px-3 font-bold text-on-surface">${inv.invoiceNumber}</td>
        <td class="py-2.5 px-3 font-semibold text-on-surface">${formatINR(inv.grandTotal)}</td>
        <td class="py-2.5 px-3 font-bold text-error">${formatINR(due)}</td>
        <td class="py-2.5 px-3">
          <div class="relative w-32">
            <span class="absolute left-2 top-2 text-[11px] font-bold text-outline">₹</span>
            <input type="number" id="tds-alloc-input-${inv.id}" min="0" max="${due}" step="0.01" value="0" oninput="handleTdsAllocInput('${inv.id}', this.value)" class="w-full h-8 pl-5 pr-2 bg-surface-container-low border border-outline-variant/30 rounded text-xs font-bold text-right text-on-surface outline-none focus:border-primary" />
          </div>
        </td>
      </tr>
    `;
  }).join('');

  updateTdsSettleSummary();
}

function toggleSelectAllTdsInvoices(isChecked) {
  const checks = document.querySelectorAll('.tds-inv-check');
  checks.forEach(c => {
    c.checked = isChecked;
    const invId = c.getAttribute('data-inv-id');
    handleTdsInvoiceCheck(invId, isChecked);
  });
}

function handleTdsInvoiceCheck(invId, isChecked) {
  const inv = window.gstStore.getInvoiceById(invId);
  if (!inv) return;

  const due = inv.dueAmount || inv.grandTotal;
  const allocInput = document.getElementById(`tds-alloc-input-${invId}`);

  if (isChecked) {
    const totalCollected = parseFloat(document.getElementById('create-tds-amount').value) || 0;
    let allocatedOther = 0;
    Object.keys(activeTdsAllocations).forEach(id => {
      if (id !== invId) allocatedOther += (parseFloat(activeTdsAllocations[id]) || 0);
    });
    const remainingToAlloc = Math.max(0, totalCollected - allocatedOther);
    const allocAmount = Math.min(due, remainingToAlloc > 0 ? remainingToAlloc : Math.round(inv.grandTotal * 0.10));
    activeTdsAllocations[invId] = allocAmount;
    if (allocInput) allocInput.value = allocAmount.toFixed(2);
  } else {
    delete activeTdsAllocations[invId];
    if (allocInput) allocInput.value = '0';
  }

  updateTdsSettleSummary();
}

function handleTdsAllocInput(invId, val) {
  const allocVal = parseFloat(val) || 0;
  const check = document.querySelector(`.tds-inv-check[data-inv-id="${invId}"]`);
  if (allocVal > 0) {
    activeTdsAllocations[invId] = allocVal;
    if (check) check.checked = true;
  } else {
    delete activeTdsAllocations[invId];
    if (check) check.checked = false;
  }
  updateTdsSettleSummary();
}

function autoAllocateTdsAmount() {
  const totalTds = parseFloat(document.getElementById('create-tds-amount').value) || 0;
  if (totalTds <= 0) {
    triggerToast('Please enter TDS Amount Collected first');
    document.getElementById('create-tds-amount').focus();
    return;
  }

  const buyerSelect = document.getElementById('create-tds-buyer');
  const buyerId = buyerSelect ? buyerSelect.value : null;
  const custInvoices = window.gstStore.invoices.filter(i => i.customerId === buyerId);

  let unallocated = totalTds;
  activeTdsAllocations = {};

  custInvoices.forEach(inv => {
    const due = inv.dueAmount || inv.grandTotal;
    const check = document.querySelector(`.tds-inv-check[data-inv-id="${inv.id}"]`);
    const allocInput = document.getElementById(`tds-alloc-input-${inv.id}`);

    if (unallocated > 0) {
      const take = Math.min(due, unallocated);
      activeTdsAllocations[inv.id] = take;
      unallocated -= take;
      if (check) check.checked = true;
      if (allocInput) allocInput.value = take.toFixed(2);
    } else {
      if (check) check.checked = false;
      if (allocInput) allocInput.value = '0';
    }
  });

  updateTdsSettleSummary();
  triggerToast(`Allocated TDS ₹${(totalTds - unallocated).toFixed(2)} to ${Object.keys(activeTdsAllocations).length} invoice(s)`);
}

function updateTdsSettleSummary() {
  const totalTds = parseFloat(document.getElementById('create-tds-amount') ? document.getElementById('create-tds-amount').value : 0) || 0;
  let totalAllocated = 0;
  Object.keys(activeTdsAllocations).forEach(id => {
    totalAllocated += (parseFloat(activeTdsAllocations[id]) || 0);
  });
  const unallocated = Math.max(0, totalTds - totalAllocated);

  const elCollected = document.getElementById('tds-summary-collected');
  const elAlloc = document.getElementById('tds-summary-allocated');
  const elUnalloc = document.getElementById('tds-summary-unallocated');

  if (elCollected) elCollected.textContent = formatINR(totalTds);
  if (elAlloc) elAlloc.textContent = formatINR(totalAllocated);
  if (elUnalloc) elUnalloc.textContent = formatINR(unallocated);
}

function submitCreateTdsVoucher() {
  const buyerSelect = document.getElementById('create-tds-buyer');
  const buyerId = buyerSelect ? buyerSelect.value : null;
  if (!buyerId) {
    triggerToast('Please select a Buyer');
    buyerSelect.focus();
    return;
  }

  const cust = window.gstStore.customers.find(c => c.id === buyerId);
  const amtInput = document.getElementById('create-tds-amount');
  const amount = parseFloat(amtInput ? amtInput.value : 0) || 0;
  if (amount <= 0) {
    triggerToast('Please enter TDS Amount Collected');
    amtInput.focus();
    return;
  }

  const prefixSelect = document.getElementById('create-tds-prefix');
  const prefix = prefixSelect ? prefixSelect.value : '';
  let rawNumber = document.getElementById('create-tds-number').value.trim() || window.gstStore.getNextTdsVoucherNumber();
  let voucherNumber = rawNumber;
  if (prefix && !rawNumber.startsWith(prefix)) {
    voucherNumber = prefix + rawNumber;
  }

  const date = document.getElementById('create-tds-date').value || new Date().toISOString().split('T')[0];
  const notes = document.getElementById('create-tds-notes') ? document.getElementById('create-tds-notes').value.trim() : '';

  const settledInvoices = [];
  Object.keys(activeTdsAllocations).forEach(invId => {
    const alloc = parseFloat(activeTdsAllocations[invId]) || 0;
    if (alloc > 0) {
      settledInvoices.push({ invoiceId: invId, allocatedTds: alloc });
    }
  });

  const newVoucher = {
    id: voucherNumber,
    voucherNumber: voucherNumber,
    date: date,
    customerId: cust.id,
    customerName: cust.name,
    amount: amount,
    tdsSection: '194J - Tech Services (10%)',
    tdsRate: 10,
    settledInvoices: settledInvoices,
    notes: notes || `TDS deducted by ${cust.name}`,
    status: 'Recorded'
  };

  window.gstStore.addTdsVoucher(newVoucher);
  activeTdsAllocations = {};
  triggerToast(`TDS Voucher ${voucherNumber} recorded successfully!`);
  renderTdsVouchersView();
  navigateTo('tds-vouchers');
}

function viewTdsVoucherModal(id) {
  const voucher = window.gstStore.getTdsVoucherById(id);
  if (!voucher) return;

  const modal = document.getElementById('tds-voucher-detail-modal');
  const body = document.getElementById('tds-voucher-modal-body');
  if (!modal || !body) return;

  const seller = window.gstStore.seller;
  body.innerHTML = `
    <div class="flex items-start justify-between border-b border-outline-variant/20 pb-3">
      <div>
        <h4 class="font-bold text-sm text-on-surface">${seller.tradeName || seller.legalName}</h4>
        <p class="text-[11px] text-outline font-mono">PAN: ${seller.pan || 'AAAAA0000A'} • GSTIN: ${seller.gstin}</p>
      </div>
      <div class="text-right">
        <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-[#533db5]">FORM 16A / 26AS</span>
        <h5 class="font-mono font-bold text-sm text-on-surface mt-1">${voucher.voucherNumber}</h5>
        <p class="text-[11px] text-outline">Date: ${voucher.date}</p>
      </div>
    </div>

    <div class="p-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
      <div class="flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Deductor / Buyer</span>
          <h5 class="font-bold text-xs text-on-surface mt-0.5">${voucher.customerName}</h5>
          <span class="text-[10px] font-mono text-outline">${voucher.tdsSection || 'Section 194J'}</span>
        </div>
        <div class="text-right">
          <span class="text-[10px] font-bold uppercase tracking-wider text-outline block">Total TDS Deducted</span>
          <h4 class="font-bold text-base text-primary mt-0.5">${formatINR(voucher.amount)}</h4>
        </div>
      </div>
    </div>

    <div class="p-2 bg-surface-container-low rounded text-xs">
      <span class="text-outline">TDS Credit (in words): </span>
      <span class="font-bold text-on-surface">${numberToWordsINR(voucher.amount)}</span>
    </div>

    ${voucher.settledInvoices && voucher.settledInvoices.length > 0 ? `
      <div class="border border-outline-variant/20 rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs">
          <thead class="bg-surface-container-low font-bold">
            <tr><th class="p-2">Invoice No</th><th class="p-2 text-right">TDS Adjusted</th></tr>
          </thead>
          <tbody>
            ${voucher.settledInvoices.map(s => `<tr><td class="p-2 font-mono">${s.invoiceId}</td><td class="p-2 text-right font-bold text-primary">${formatINR(s.allocatedTds)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}

    ${voucher.notes ? `<div class="text-xs italic text-on-surface-variant">Notes: ${voucher.notes}</div>` : ''}

    <div class="pt-3 border-t border-outline-variant/20 flex items-center justify-between text-[11px]">
      <span class="text-outline">Income Tax Act 1961 • Tax Deduction Reconciliation</span>
      <span class="font-bold text-on-surface">For, ${seller.tradeName || seller.legalName}</span>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeTdsVoucherModal() {
  const modal = document.getElementById('tds-voucher-detail-modal');
  if (modal) modal.classList.add('hidden');
}

function deleteTdsVoucherItem(id) {
  if (confirm(`Are you sure you want to delete TDS Voucher ${id}?`)) {
    window.gstStore.deleteTdsVoucher(id);
    renderTdsVouchersView();
    triggerToast(`TDS Voucher ${id} deleted`);
  }
}

// ==========================================
// PROFORMA INVOICES CONTROLLER & VIEW LOGIC
// ==========================================
let proformaItems = [];
let currentProformaModalId = null;
let currentProformaTransportMode = 'Road';
let currentProformaSupplyType = 'B2B';
let proformaSignaturePadInited = false;
let proformaDrawing = false;
let proformaSignaturePoints = [];

function renderProformaView() {
  const metrics = window.gstStore.getProformaMetrics();
  const countEl = document.getElementById('proforma-count-total');
  const amountEl = document.getElementById('proforma-amount-total');
  if (countEl) countEl.textContent = metrics.totalCount;
  if (amountEl) amountEl.textContent = formatINR(metrics.totalSalesAmount);

  const list = window.gstStore.getFilteredProformaInvoices();
  const tbody = document.getElementById('proforma-table-body');
  const emptyState = document.getElementById('proforma-empty-state');
  const paginationInfo = document.getElementById('proforma-pagination-info');

  if (paginationInfo) {
    paginationInfo.textContent = list.length > 0 ? `1-${list.length} of ${list.length}` : '1-0 of 0';
  }

  if (!list || list.length === 0) {
    if (tbody) tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }
  if (emptyState) emptyState.classList.add('hidden');

  if (tbody) {
    tbody.innerHTML = list.map(p => {
      let dueInStr = '15 days';
      if (p.dueDate) {
        const diffMs = new Date(p.dueDate) - new Date();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays < 0) dueInStr = `<span class="text-error font-bold">Overdue by ${Math.abs(diffDays)}d</span>`;
        else if (diffDays === 0) dueInStr = `<span class="text-amber-600 font-bold">Due today</span>`;
        else dueInStr = `<span class="text-on-surface-variant">${diffDays} days</span>`;
      }
      const isConverted = p.status === 'CONVERTED';

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="py-3 px-4 font-bold font-mono text-slate-950 dark:text-white cursor-pointer hover:underline" onclick="viewProformaDetail('${p.id}')">
            ${escapeHtml(p.proformaNumber || p.id)}
            ${p.proformaType === 'EXPORT' ? '<span class="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 border border-blue-200">EXPORT</span>' : ''}
          </td>
          <td class="py-3 px-3 text-on-surface-variant font-mono">
            ${p.date ? new Date(p.date).toLocaleDateString('en-GB') : '-'}
          </td>
          <td class="py-3 px-3">
            <div class="font-bold text-on-surface">${escapeHtml(p.customerName || '-')}</div>
            <div class="text-[10px] text-outline-variant font-mono">${p.customerGstin || ''}</div>
          </td>
          <td class="py-3 px-3">
            ${dueInStr}
          </td>
          <td class="py-3 px-3 text-right font-mono font-bold text-on-surface">
            ${formatINR(p.grandTotal)}
          </td>
          <td class="py-3 px-4 text-right">
            <div class="flex items-center justify-end gap-1.5">
              ${isConverted ? `
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                  Tax Invoice Created
                </span>
              ` : `
                <button type="button" onclick="convertProformaToInvoice('${p.id}')" title="Convert to Tax Invoice (INV-2026-XXX)" class="px-2.5 py-1 rounded-md bg-amber-400/20 hover:bg-amber-400 text-amber-900 font-bold text-[11px] flex items-center gap-1 transition-colors active:scale-95">
                  <span class="material-symbols-outlined text-[14px]">transform</span>
                  <span>Convert</span>
                </button>
              `}
              <button type="button" onclick="viewProformaDetail('${p.id}')" title="View / Print Document" class="w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors">
                <span class="material-symbols-outlined text-[16px]">visibility</span>
              </button>
              <button type="button" onclick="duplicateProforma('${p.id}')" title="Duplicate Proforma" class="w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors">
                <span class="material-symbols-outlined text-[16px]">content_copy</span>
              </button>
              <button type="button" onclick="deleteProformaItem('${p.id}')" title="Delete Proforma" class="w-7 h-7 rounded flex items-center justify-center hover:bg-error/10 text-on-surface-variant hover:text-error transition-colors">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }
}

function handleProformaSearch(query) {
  window.gstStore.proformaSearch = query;
  renderProformaView();
}

function cycleProformaSort() {
  const sorts = ['DATE_DESC', 'DATE_ASC', 'AMOUNT_DESC', 'AMOUNT_ASC'];
  const current = window.gstStore.proformaSortBy || 'DATE_DESC';
  const nextIdx = (sorts.indexOf(current) + 1) % sorts.length;
  window.gstStore.proformaSortBy = sorts[nextIdx];
  const label = document.getElementById('proforma-sort-label');
  if (label) {
    if (sorts[nextIdx] === 'DATE_DESC') label.textContent = 'Date (Newest)';
    else if (sorts[nextIdx] === 'DATE_ASC') label.textContent = 'Date (Oldest)';
    else if (sorts[nextIdx] === 'AMOUNT_DESC') label.textContent = 'Amount (High)';
    else if (sorts[nextIdx] === 'AMOUNT_ASC') label.textContent = 'Amount (Low)';
  }
  renderProformaView();
  triggerToast(`Sorted by ${label ? label.textContent : window.gstStore.proformaSortBy}`);
}

function initCreateProformaForm(param = null) {
  const nextNumStr = window.gstStore.getNextProformaNumber();
  const parts = nextNumStr.match(/^(PI-\d{4}-)(\d+)$/);
  const prefixEl = document.getElementById('create-proforma-prefix');
  const numberEl = document.getElementById('create-proforma-number');
  if (prefixEl && parts) prefixEl.value = parts[1];
  if (numberEl && parts) numberEl.value = parts[2];
  else if (numberEl) numberEl.value = '1';

  const dateEl = document.getElementById('create-proforma-date');
  if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];

  const buyerSelect = document.getElementById('create-proforma-buyer-select');
  if (buyerSelect) {
    buyerSelect.innerHTML = window.gstStore.customers.map(c => `
      <option value="${c.id}">${escapeHtml(c.name)} (${c.stateCode} - ${escapeHtml(c.gstin)})</option>
    `).join('');
    if (window.gstStore.customers[0]) {
      buyerSelect.value = window.gstStore.customers[0].id;
      handleProformaBuyerChange(window.gstStore.customers[0].id);
    }
  }

  const dueDateEl = document.getElementById('proforma-due-date');
  if (dueDateEl) {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    dueDateEl.value = d.toISOString().split('T')[0];
  }

  const dateSupplyEl = document.getElementById('proforma-date-supply');
  if (dateSupplyEl) dateSupplyEl.value = new Date().toISOString().split('T')[0];

  proformaItems = [
    {
      id: 'pi-1',
      catalogId: 'prod-1',
      name: 'Enterprise Cloud Server Hosting',
      hsn: '998315',
      quantity: 1,
      unit: 'Unit',
      price: 45000,
      taxType: 'Exclusive',
      discount: 0,
      gstRate: 18
    }
  ];

  renderCreateProformaItems();
  recalculateCreateProforma();
  setTimeout(() => initProformaSignaturePad(), 100);
}

function handleProformaBuyerChange(customerId) {
  const cust = window.gstStore.customers.find(c => c.id === customerId);
  const container = document.getElementById('create-proforma-buyer-details');
  if (!cust || !container) return;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <span class="font-bold text-on-surface text-sm">${escapeHtml(cust.name)}</span>
        <p class="text-on-surface-variant font-mono mt-0.5">GSTIN: <span class="font-bold text-on-surface">${cust.gstin}</span> • State: ${cust.stateCode}</p>
        <p class="text-on-surface-variant text-[11px] mt-0.5">${escapeHtml(cust.address)}</p>
      </div>
      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ecebfc] dark:bg-purple-950/60 text-[#533db5] dark:text-purple-300 border border-purple-200 self-start sm:self-center">
        ${cust.category || 'Regular Taxpayer'}
      </span>
    </div>
  `;

  const placeSupply = document.getElementById('proforma-place-supply');
  if (placeSupply) {
    if (cust.stateCode === '27') placeSupply.value = '27 - Maharashtra';
    else if (cust.stateCode === '29') placeSupply.value = '29 - Karnataka';
    else if (cust.stateCode === '07') placeSupply.value = '07 - Delhi';
    else if (cust.stateCode === '24') placeSupply.value = '24 - Gujarat';
  }
  recalculateCreateProforma();
}

function renderCreateProformaItems() {
  const tbody = document.getElementById('create-proforma-items-body');
  if (!tbody) return;

  tbody.innerHTML = proformaItems.map((item, idx) => {
    return `
      <tr class="align-middle">
        <td class="py-2.5 px-2 text-center text-on-surface-variant font-bold">${idx + 1}</td>
        <td class="py-2.5 px-2">
          <div class="flex items-center gap-1.5">
            <select onchange="updateProformaItemCatalog(${idx}, this.value)" class="w-full px-2 py-1.5 bg-surface-container-low text-xs font-semibold text-on-surface rounded border border-outline-variant/30 outline-none">
              <option value="">-- Custom Item or Choose Catalog --</option>
              ${window.gstStore.catalog.map(cat => `
                <option value="${cat.id}" ${item.catalogId === cat.id ? 'selected' : ''}>${escapeHtml(cat.name)} (₹${cat.defaultRate})</option>
              `).join('')}
            </select>
          </div>
          <input type="text" value="${escapeHtml(item.name || '')}" oninput="updateProformaItem(${idx}, 'name', this.value)" placeholder="Enter item name / description" class="w-full mt-1 px-2 py-1 bg-surface-container-low text-xs text-on-surface rounded border border-outline-variant/20 outline-none" />
        </td>
        <td class="py-2.5 px-2">
          <input type="text" value="${escapeHtml(item.hsn || '')}" oninput="updateProformaItem(${idx}, 'hsn', this.value)" placeholder="HSN" class="w-full px-2 py-1.5 bg-surface-container-low text-xs font-mono text-on-surface rounded border border-outline-variant/30 outline-none" />
        </td>
        <td class="py-2.5 px-2">
          <div class="flex items-center gap-1">
            <input type="number" min="1" value="${item.quantity}" oninput="updateProformaItem(${idx}, 'quantity', this.value)" class="w-14 px-2 py-1.5 bg-surface-container-low text-xs font-bold text-on-surface rounded border border-outline-variant/30 outline-none" />
            <select onchange="updateProformaItem(${idx}, 'unit', this.value)" class="flex-1 px-1.5 py-1.5 bg-surface-container-low text-[11px] text-on-surface rounded border border-outline-variant/30 outline-none">
              <option value="Unit" ${item.unit === 'Unit' ? 'selected' : ''}>Unit</option>
              <option value="Packs" ${item.unit === 'Packs' ? 'selected' : ''}>Packs</option>
              <option value="Session" ${item.unit === 'Session' ? 'selected' : ''}>Session</option>
              <option value="Nos" ${item.unit === 'Nos' ? 'selected' : ''}>Nos</option>
              <option value="Kg" ${item.unit === 'Kg' ? 'selected' : ''}>Kg</option>
              <option value="Year" ${item.unit === 'Year' ? 'selected' : ''}>Year</option>
            </select>
          </div>
        </td>
        <td class="py-2.5 px-2">
          <input type="number" min="0" step="any" value="${item.price}" oninput="updateProformaItem(${idx}, 'price', this.value)" class="w-full px-2 py-1.5 bg-surface-container-low text-xs font-mono font-bold text-on-surface rounded border border-outline-variant/30 outline-none" />
        </td>
        <td class="py-2.5 px-2">
          <select onchange="updateProformaItem(${idx}, 'taxType', this.value)" class="w-full px-1.5 py-1.5 bg-surface-container-low text-[11px] text-on-surface rounded border border-outline-variant/30 outline-none">
            <option value="Exclusive" ${item.taxType === 'Exclusive' ? 'selected' : ''}>Exclusive</option>
            <option value="Inclusive" ${item.taxType === 'Inclusive' ? 'selected' : ''}>Inclusive</option>
          </select>
        </td>
        <td class="py-2.5 px-2">
          <input type="number" min="0" max="100" value="${item.discount || 0}" oninput="updateProformaItem(${idx}, 'discount', this.value)" placeholder="0" class="w-full px-2 py-1.5 bg-surface-container-low text-xs font-mono text-on-surface rounded border border-outline-variant/30 outline-none" />
        </td>
        <td class="py-2.5 px-2 text-right font-mono text-xs font-semibold text-on-surface">
          ${formatINR(item.calculatedTaxable || 0, false)}
        </td>
        <td class="py-2.5 px-2">
          <select onchange="updateProformaItem(${idx}, 'gstRate', this.value)" class="w-full px-1 py-1.5 bg-surface-container-low text-[11px] font-mono text-on-surface rounded border border-outline-variant/30 outline-none">
            <option value="0" ${item.gstRate === 0 ? 'selected' : ''}>0%</option>
            <option value="5" ${item.gstRate === 5 ? 'selected' : ''}>5%</option>
            <option value="12" ${item.gstRate === 12 ? 'selected' : ''}>12%</option>
            <option value="18" ${item.gstRate === 18 ? 'selected' : ''}>18%</option>
            <option value="28" ${item.gstRate === 28 ? 'selected' : ''}>28%</option>
          </select>
        </td>
        <td class="py-2.5 px-2 text-right font-mono text-xs font-bold text-primary">
          ${formatINR(item.calculatedTotal || 0, false)}
        </td>
        <td class="py-2.5 px-2 text-center">
          <button type="button" onclick="removeCreateProformaItem(${idx})" title="Remove Item" class="text-on-surface-variant hover:text-error transition-colors p-1">
            <span class="material-symbols-outlined text-[16px]">delete</span>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function updateProformaItemCatalog(idx, catId) {
  if (proformaItems[idx] && catId) {
    const prod = window.gstStore.catalog.find(p => p.id === catId);
    if (prod) {
      proformaItems[idx].catalogId = prod.id;
      proformaItems[idx].name = prod.name;
      proformaItems[idx].hsn = prod.hsn;
      proformaItems[idx].price = prod.defaultRate;
      proformaItems[idx].gstRate = prod.defaultGstRate;
      proformaItems[idx].unit = prod.unit || 'Unit';
    }
  } else if (proformaItems[idx]) {
    proformaItems[idx].catalogId = '';
  }
  recalculateCreateProforma();
  renderCreateProformaItems();
}

function updateProformaItem(idx, field, value) {
  if (!proformaItems[idx]) return;
  if (field === 'quantity' || field === 'price' || field === 'discount' || field === 'gstRate') {
    proformaItems[idx][field] = parseFloat(value) || 0;
  } else {
    proformaItems[idx][field] = value;
  }
  recalculateCreateProforma();
  if (field === 'taxType' || field === 'gstRate' || field === 'unit') {
    renderCreateProformaItems();
  }
}

function addCreateProformaItemRow() {
  proformaItems.push({
    id: 'pi-' + Date.now(),
    catalogId: '',
    name: '',
    hsn: '',
    quantity: 1,
    unit: 'Unit',
    price: 0,
    taxType: 'Exclusive',
    discount: 0,
    gstRate: 18
  });
  recalculateCreateProforma();
  renderCreateProformaItems();
}

function removeCreateProformaItem(idx) {
  if (proformaItems.length > 1) {
    proformaItems.splice(idx, 1);
  } else {
    proformaItems = [{
      id: 'pi-' + Date.now(),
      catalogId: '',
      name: '',
      hsn: '',
      quantity: 1,
      unit: 'Unit',
      price: 0,
      taxType: 'Exclusive',
      discount: 0,
      gstRate: 18
    }];
  }
  recalculateCreateProforma();
  renderCreateProformaItems();
}

function recalculateCreateProforma() {
  let subtotal = 0;
  let totalTax = 0;

proformaItems.forEach((item, idx) => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.price) || 0;
    const discount = parseFloat(item.discount) || 0;
    const gstRate = parseFloat(item.gstRate) || 0;

    let baseGross = qty * price;
    if (discount > 0) baseGross -= baseGross * (discount / 100);

    let taxable = baseGross;
    let tax = 0;

    if (item.taxType === 'Inclusive' && gstRate > 0) {
      taxable = baseGross / (1 + (gstRate / 100));
      tax = baseGross - taxable;
    } else {
      tax = taxable * (gstRate / 100);
    }

    item.calculatedTaxable = Math.round(taxable * 100) / 100;
    item.calculatedTax = Math.round(tax * 100) / 100;
    item.calculatedTotal = Math.round((item.calculatedTaxable + item.calculatedTax) * 100) / 100;
const row = document.getElementById(
    'create-proforma-items-body'
)?.rows[idx];

if (row && row.cells.length >= 10) {
    row.cells[7].textContent =
        formatINR(item.calculatedTaxable, false);

    row.cells[9].textContent =
        formatINR(item.calculatedTotal, false);
}
    subtotal += item.calculatedTaxable;
    totalTax += item.calculatedTax;
  });

  const finalAmount = Math.round((subtotal + totalTax) * 100) / 100;

  const taxEl = document.getElementById('create-proforma-taxable');
  const gstEl = document.getElementById('create-proforma-gst');
  const totalEl = document.getElementById('create-proforma-total');
  const finalEl = document.getElementById('create-proforma-final');

  if (taxEl) taxEl.textContent = formatINR(subtotal);
  if (gstEl) gstEl.textContent = formatINR(totalTax);
  if (totalEl) totalEl.textContent = formatINR(finalAmount);
  if (finalEl) finalEl.textContent = formatINR(finalAmount);
}

function setProformaTransportMode(mode, btn) {
  currentProformaTransportMode = mode;
  document.querySelectorAll('.proforma-trans-pill').forEach(el => {
    el.classList.remove('bg-[#533db5]', 'text-white', 'font-bold');
    el.classList.add('bg-surface-container-low', 'text-on-surface', 'font-semibold', 'border', 'border-outline-variant/30');
  });
  if (btn) {
    btn.classList.add('bg-[#533db5]', 'text-white', 'font-bold');
    btn.classList.remove('bg-surface-container-low', 'text-on-surface', 'font-semibold', 'border', 'border-outline-variant/30');
  }
}

function setProformaSupplyType(type, btn) {
  currentProformaSupplyType = type;
  document.querySelectorAll('.proforma-supply-pill').forEach(el => {
    el.classList.remove('bg-[#533db5]', 'text-white', 'font-bold');
    el.classList.add('bg-surface-container-low', 'text-on-surface', 'font-semibold', 'border', 'border-outline-variant/30');
  });
  if (btn) {
    btn.classList.add('bg-[#533db5]', 'text-white', 'font-bold');
    btn.classList.remove('bg-surface-container-low', 'text-on-surface', 'font-semibold', 'border', 'border-outline-variant/30');
  }
}

function addProformaCustomField(name = '', val = '') {
  const container = document.getElementById('proforma-custom-fields-container');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'flex flex-col sm:flex-row items-center gap-2 bg-surface-container-low p-2 rounded-lg border border-outline-variant/20 custom-field-row';
  row.innerHTML = `
    <input type="text" value="${escapeHtml(name)}" placeholder="Field Name" class="w-full sm:w-48 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-bold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <input type="text" value="${escapeHtml(val)}" placeholder="Field Value" class="w-full sm:flex-1 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-semibold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <button type="button" onclick="this.closest('.custom-field-row').remove()" class="text-error hover:text-red-700 p-1">
      <span class="material-symbols-outlined text-[16px]">close</span>
    </button>
  `;
  container.appendChild(row);
  triggerToast('Custom field added');
}

function clearProformaTerms() {
  const el = document.getElementById('create-proforma-terms');
  if (el) el.value = '';
  triggerToast('Terms cleared');
}

function selectPresetProformaTerms() {
  const el = document.getElementById('create-proforma-terms');
  if (el) {
    el.value = '1. This is an electronically generated proforma invoice.\n2. All disputes are subject to seller city jurisdiction.\n3. Proforma estimate valid for 15 days from issue date.\n4. Goods will be dispatched upon receipt of payment confirmation.';
  }
  triggerToast('Standard Proforma Terms applied');
}

function initProformaSignaturePad() {
  const canvas = document.getElementById('proforma-signature-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(40, 75);
  ctx.bezierCurveTo(70, 25, 90, 85, 120, 45);
  ctx.bezierCurveTo(140, 15, 160, 65, 190, 50);
  ctx.bezierCurveTo(220, 35, 230, 80, 260, 45);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(35, 85);
  ctx.lineTo(290, 80);
  ctx.stroke();

  if (!proformaSignaturePadInited) {
    proformaSignaturePadInited = true;
    const startDraw = (e) => {
      proformaDrawing = true;
      ctx.beginPath();
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      ctx.moveTo((clientX - rect.left) * (canvas.width / rect.width), (clientY - rect.top) * (canvas.height / rect.height));
    };
    const moveDraw = (e) => {
      if (!proformaDrawing) return;
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      ctx.lineTo((clientX - rect.left) * (canvas.width / rect.width), (clientY - rect.top) * (canvas.height / rect.height));
      ctx.stroke();
    };
    const endDraw = () => { proformaDrawing = false; };

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', endDraw);
    canvas.addEventListener('touchstart', startDraw, { passive: true });
    canvas.addEventListener('touchmove', moveDraw, { passive: true });
    canvas.addEventListener('touchend', endDraw);
  }
}

function clearProformaSignaturePad() {
  const canvas = document.getElementById('proforma-signature-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  triggerToast('Signature canvas cleared');
}

function saveProformaSignaturePad() {
  triggerToast('Digital signature verified & captured');
}

function handleProformaStampUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const badge = document.getElementById('proforma-stamp-preview-tag');
  if (badge) badge.classList.remove('hidden');
  triggerToast(`Stamp "${file.name}" attached successfully`);
}

function toggleProformaSignature(checked) {
  const panel = document.getElementById('panel-proforma-signature');
  if (!panel) return;
  if (checked) {
    panel.classList.remove('hidden');
    setTimeout(() => initProformaSignaturePad(), 50);
  } else {
    panel.classList.add('hidden');
  }
}

function submitCreateProforma() {
  const prefix = document.getElementById('create-proforma-prefix')?.value || 'PI-2026-';
  const num = document.getElementById('create-proforma-number')?.value || '1';
  const proformaNumber = prefix === 'No Prefix' ? num : `${prefix}${num}`;
  const date = document.getElementById('create-proforma-date')?.value || new Date().toISOString().split('T')[0];
  const dueDate = document.getElementById('proforma-due-date')?.value || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0];
  const customerId = document.getElementById('create-proforma-buyer-select')?.value;
  const customer = window.gstStore.customers.find(c => c.id === customerId);

  if (!customer) {
    triggerToast('Please select a Buyer');
    return;
  }

  const validItems = proformaItems.filter(it => (it.name && it.name.trim()) || it.price > 0);
  if (validItems.length === 0) {
    triggerToast('Please add at least one valid line item');
    return;
  }

  const isIntraState = customer.stateCode === window.gstStore.seller.stateCode;
  let taxableSubtotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const formattedItems = validItems.map((it, idx) => {
    const qty = it.quantity || 1;
    const rate = it.price || 0;
    const gstRate = it.gstRate || 18;
 const taxable = it.calculatedTaxable ?? (qty * rate);
const tax = it.calculatedTax ?? (taxable * (gstRate / 100));
    taxableSubtotal += taxable;
    if (isIntraState) {
      cgstTotal += tax / 2;
      sgstTotal += tax / 2;
    } else {
      igstTotal += tax;
    }

    return {
      id: `pi-item-${idx + 1}`,
      name: it.name,
      description: it.name,
      hsn: it.hsn || '998315',
      quantity: qty,
      unit: it.unit || 'Unit',
      rate: rate,
      taxType: it.taxType || 'Exclusive',
      discountPercent: it.discount || 0,
      taxableAmount: taxable,
      gstRate: gstRate,
      cgstRate: isIntraState ? gstRate / 2 : 0,
      sgstRate: isIntraState ? gstRate / 2 : 0,
      igstRate: isIntraState ? 0 : gstRate,
      cgstAmount: isIntraState ? tax / 2 : 0,
      sgstAmount: isIntraState ? tax / 2 : 0,
      igstAmount: isIntraState ? 0 : tax,
      total: taxable + tax
    };
  });

  const grandTotal = Math.round((taxableSubtotal + cgstTotal + sgstTotal + igstTotal) * 100) / 100;
  const proformaDocType = document.querySelector('input[name="proforma-doc-type"]:checked')?.value || 'DOMESTIC';

  const newProforma = {
    id: proformaNumber,
    proformaNumber: proformaNumber,
    proformaType: proformaDocType,
    date: date,
    dueDate: dueDate,
    customerId: customer.id,
    customerName: customer.name,
    customerGstin: customer.gstin,
    customerAddress: customer.address,
    stateCode: customer.stateCode,
    placeOfSupply: document.getElementById('proforma-place-supply')?.value || `${customer.stateCode} - State`,
    status: 'OPEN',
    items: formattedItems,
    taxableSubtotal: taxableSubtotal,
    cgstTotal: cgstTotal,
    sgstTotal: sgstTotal,
    igstTotal: igstTotal,
    otherCharges: 0,
    invoiceDiscount: 0,
    roundOff: 0,
    grandTotal: grandTotal,
    amountInWords: numberToWordsINR(grandTotal),
    transportation: {
      mode: currentProformaTransportMode,
      lrNumber: document.getElementById('proforma-lr-number')?.value || '',
      lrDate: document.getElementById('proforma-lr-date')?.value || '',
      vehicleNo: document.getElementById('proforma-vehicle-no')?.value || '',
      approxDistance: document.getElementById('proforma-distance')?.value || 0,
      placeOfSupply: document.getElementById('proforma-place-supply')?.value || '',
      dateOfSupply: document.getElementById('proforma-date-supply')?.value || '',
      supplyType: currentProformaSupplyType
    },
    otherDetails: {
      poNumber: document.getElementById('proforma-po-number')?.value || '',
      poDate: document.getElementById('proforma-po-date')?.value || '',
      challanNumber: document.getElementById('proforma-challan-number')?.value || '',
      ewaybillNumber: document.getElementById('proforma-ewaybill-number')?.value || '',
      salesPerson: document.getElementById('proforma-sales-person')?.value || '',
      dueDate: dueDate,
      reverseCharge: document.getElementById('proforma-reverse-charge')?.checked || false
    },
    terms: document.getElementById('create-proforma-terms')?.value || '1. This is an electronically generated proforma invoice.',
    signatureStamp: {
      enabled: document.getElementById('toggle-proforma-signature')?.checked || true
    }
  };

  window.gstStore.addProformaInvoice(newProforma);
  triggerToast(`Proforma Invoice ${proformaNumber} saved successfully!`);
  navigateTo('proforma');
}

function viewProformaDetail(id) {
  const p = window.gstStore.getProformaById(id);
  if (!p) return;
  currentProformaModalId = p.id;

  const modal = document.getElementById('proforma-detail-modal');
  const body = document.getElementById('proforma-modal-body');
  const convertBtn = document.getElementById('modal-convert-proforma-btn');

  if (convertBtn) {
    if (p.status === 'CONVERTED') {
      convertBtn.classList.add('hidden');
    } else {
      convertBtn.classList.remove('hidden');
    }
  }

  const seller = window.gstStore.seller;

  if (body) {
    body.innerHTML = `
      <div class="border border-outline-variant/30 rounded-xl p-5 bg-surface-container-lowest flex flex-col gap-4">
        
        <!-- Header Banner -->
        <div class="flex items-start justify-between border-b border-outline-variant/30 pb-4">
          <div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
              PROFORMA INVOICE
            </span>
            <h2 class="text-xl font-bold font-mono text-on-surface mt-1">${escapeHtml(p.proformaNumber || p.id)}</h2>
            <p class="text-on-surface-variant text-xs mt-0.5 font-mono">Date: <strong>${p.date ? new Date(p.date).toLocaleDateString('en-GB') : '-'}</strong> • Due: <strong>${p.dueDate || '-'}</strong></p>
          </div>
          <div class="text-right">
            <span class="font-bold text-sm text-on-surface">${escapeHtml(seller.legalName)}</span>
            <p class="text-[11px] text-on-surface-variant font-mono">GSTIN: ${seller.gstin}</p>
            <p class="text-[11px] text-on-surface-variant max-w-xs">${escapeHtml(seller.registeredAddress)}</p>
          </div>
        </div>

        <!-- Buyer & Dispatch Info -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3 bg-surface-container-low rounded-lg text-xs">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-0.5">Billed To (Buyer):</span>
            <span class="font-bold text-on-surface text-sm">${escapeHtml(p.customerName)}</span>
            <p class="font-mono text-on-surface-variant mt-0.5">GSTIN: <strong>${p.customerGstin}</strong> • State: ${p.stateCode}</p>
            <p class="text-on-surface-variant text-[11px] mt-0.5">${escapeHtml(p.customerAddress)}</p>
          </div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-0.5">Transportation & Order Details:</span>
            <p class="text-on-surface-variant">Mode: <strong>${p.transportation?.mode || 'Road'}</strong> • Vehicle: <strong>${p.transportation?.vehicleNo || 'MH-04-AB-1234'}</strong></p>
            <p class="text-on-surface-variant">LR No: <strong>${p.transportation?.lrNumber || '-'}</strong> • Distance: <strong>${p.transportation?.approxDistance || '0'} km</strong></p>
            <p class="text-on-surface-variant">PO No: <strong>${p.otherDetails?.poNumber || '-'}</strong> • E-Waybill: <strong>${p.otherDetails?.ewaybillNumber || '-'}</strong></p>
          </div>
        </div>

        <!-- Items Table -->
        <div class="overflow-x-auto border border-outline-variant/20 rounded-lg">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-surface-container-low text-on-surface-variant font-bold uppercase text-[10px] border-b border-outline-variant/30">
                <th class="py-2 px-3">#</th>
                <th class="py-2 px-3">Item Description</th>
                <th class="py-2 px-3">HSN</th>
                <th class="py-2 px-3 text-right">Qty</th>
                <th class="py-2 px-3 text-right">Rate</th>
                <th class="py-2 px-3 text-right">Taxable</th>
                <th class="py-2 px-3 text-right">GST</th>
                <th class="py-2 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/20">
              ${(p.items || []).map((it, idx) => `
                <tr>
                  <td class="py-2 px-3 text-on-surface-variant font-bold">${idx + 1}</td>
                  <td class="py-2 px-3 font-semibold text-on-surface">${escapeHtml(it.name)}</td>
                  <td class="py-2 px-3 font-mono text-outline-variant">${it.hsn || '-'}</td>
                  <td class="py-2 px-3 text-right font-mono">${it.quantity} ${it.unit || 'Unit'}</td>
                  <td class="py-2 px-3 text-right font-mono">${formatINR(it.rate, false)}</td>
                  <td class="py-2 px-3 text-right font-mono font-semibold">${formatINR(it.taxableAmount, false)}</td>
                  <td class="py-2 px-3 text-right font-mono">${it.gstRate}%</td>
                  <td class="py-2 px-3 text-right font-mono font-bold text-on-surface">${formatINR(it.total, false)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Totals Math -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 pt-2">
          <div class="text-xs text-on-surface-variant max-w-sm">
            <span class="font-bold text-on-surface block mb-1">Amount in Words:</span>
            <p class="font-mono italic text-[11px] leading-relaxed">${p.amountInWords || numberToWordsINR(p.grandTotal)}</p>
          </div>
          <div class="w-full sm:w-64 bg-surface-container-low rounded-lg p-3 text-xs flex flex-col gap-1.5 font-mono">
            <div class="flex justify-between text-on-surface-variant">
              <span>Taxable Subtotal:</span>
              <span class="font-bold text-on-surface">${formatINR(p.taxableSubtotal)}</span>
            </div>
            ${p.cgstTotal > 0 ? `
              <div class="flex justify-between text-on-surface-variant">
                <span>CGST:</span>
                <span>${formatINR(p.cgstTotal)}</span>
              </div>
              <div class="flex justify-between text-on-surface-variant">
                <span>SGST:</span>
                <span>${formatINR(p.sgstTotal)}</span>
              </div>
            ` : `
              <div class="flex justify-between text-on-surface-variant">
                <span>IGST:</span>
                <span>${formatINR(p.igstTotal)}</span>
              </div>
            `}
            <div class="border-t border-outline-variant/30 pt-1.5 flex justify-between font-bold text-sm text-primary">
              <span>Grand Total:</span>
              <span>${formatINR(p.grandTotal)}</span>
            </div>
          </div>
        </div>

        <!-- Terms & Signature -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-outline-variant/20 text-xs">
          <div>
            <span class="font-bold text-on-surface block mb-1">Terms & Conditions:</span>
            <p class="text-on-surface-variant whitespace-pre-line text-[11px] leading-relaxed">${escapeHtml(p.terms || '1. Proforma valid for 15 days.')}</p>
          </div>
          <div class="text-right flex flex-col items-end justify-end">
            <p class="text-[11px] text-on-surface-variant">Certified that the particulars given above are true and correct,</p>
            <span class="font-bold text-on-surface mt-0.5">For, ${escapeHtml(seller.legalName)}</span>
            <div class="h-10 mt-2 flex items-center justify-end">
              <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Authorised Signatory
              </span>
            </div>
          </div>
        </div>

      </div>
    `;
  }

  if (modal) modal.classList.remove('hidden');
}

function closeProformaDetailModal() {
  const modal = document.getElementById('proforma-detail-modal');
  if (modal) modal.classList.add('hidden');
}

function convertActiveModalProforma() {
  if (currentProformaModalId) {
    convertProformaToInvoice(currentProformaModalId);
    closeProformaDetailModal();
  }
}

function convertProformaToInvoice(proformaId) {
  const inv = window.gstStore.convertProformaToInvoice(proformaId);
  if (inv) {
    renderProformaView();
    triggerToast(`Proforma converted! Generated Tax Invoice ${inv.invoiceNumber}`);
    navigateTo('invoice-detail', inv.id);
  }
}

function duplicateProforma(id) {
  const original = window.gstStore.getProformaById(id);
  if (!original) return;
  const newNum = window.gstStore.getNextProformaNumber();
  const cloned = JSON.parse(JSON.stringify(original));
  cloned.id = newNum;
  cloned.proformaNumber = newNum;
  cloned.status = 'OPEN';
  cloned.date = new Date().toISOString().split('T')[0];
  window.gstStore.addProformaInvoice(cloned);
  renderProformaView();
  triggerToast(`Duplicated to ${newNum}`);
}

function deleteProformaItem(id) {
  if (confirm(`Are you sure you want to delete Proforma Invoice ${id}?`)) {
    window.gstStore.deleteProformaInvoice(id);
    renderProformaView();
    triggerToast(`Proforma ${id} deleted`);
  }
}


// ==============================================
// VIEW 12: DELIVERY CHALLANS CONTROLLER
// ==============================================

let currentChallanItems = [];
let currentChallanTransportMode = 'Road';
let currentChallanSupplyType = 'Job work';
let currentChallanDirection = 'Delivery Challan';
let activeModalChallanId = null;
let challanSignatureCanvas = null;
let challanSignatureCtx = null;
let challanIsDrawing = false;

const formatCurrency = (val) => typeof formatINR === 'function' ? formatINR(val) : `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function renderDeliveryChallansView() {
  const metrics = window.gstStore ? window.gstStore.getDeliveryChallanMetrics() : null;
  
  // Update KPI counters and amounts
  const setElText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  const allCount = metrics?.all?.count ?? metrics?.allCount ?? 0;
  const allAmount = metrics?.all?.amount ?? metrics?.allAmount ?? 0;
  const delivCount = metrics?.delivered?.count ?? metrics?.deliveredCount ?? 0;
  const delivAmount = metrics?.delivered?.amount ?? metrics?.deliveredAmount ?? 0;
  const undelivCount = metrics?.undelivered?.count ?? metrics?.undeliveredCount ?? 0;
  const undelivAmount = metrics?.undelivered?.amount ?? metrics?.undeliveredAmount ?? 0;
  const retCount = metrics?.returned?.count ?? metrics?.returnedCount ?? 0;
  const retAmount = metrics?.returned?.amount ?? metrics?.returnedAmount ?? 0;

  setElText('challan-count-all', allCount);
  setElText('challan-amount-all', formatCurrency(allAmount));

  setElText('challan-count-delivered', delivCount);
  setElText('challan-amount-delivered', formatCurrency(delivAmount));

  setElText('challan-count-undelivered', undelivCount);
  setElText('challan-amount-undelivered', formatCurrency(undelivAmount));

  setElText('challan-count-returned', retCount);
  setElText('challan-amount-returned', formatCurrency(retAmount));

  // Highlight active tab
  const activeTab = window.gstStore.deliveryChallanFilter || 'ALL';
  document.querySelectorAll('.delivery-challan-tab').forEach(tab => {
    const tabName = tab.getAttribute('data-tab');
    const bar = tab.querySelector('.challan-tab-bar');
    if (tabName === activeTab) {
      tab.classList.add('border-primary');
      tab.classList.remove('border-transparent');
      if (bar) bar.classList.remove('hidden');
    } else {
      tab.classList.remove('border-primary');
      tab.classList.add('border-transparent');
      if (bar) bar.classList.add('hidden');
    }
  });

  // Sort label
  const sortLabel = document.getElementById('challan-sort-label');
  if (sortLabel) {
    const sortVal = window.gstStore.deliveryChallanSortBy;
    if (sortVal === 'date-desc') sortLabel.textContent = 'Date: Newest';
    else if (sortVal === 'date-asc') sortLabel.textContent = 'Date: Oldest';
    else if (sortVal === 'amount-desc') sortLabel.textContent = 'Amount: High-Low';
    else if (sortVal === 'amount-asc') sortLabel.textContent = 'Amount: Low-High';
    else if (sortVal === 'num-desc') sortLabel.textContent = 'Challan No.';
  }

  // Get filtered challans
  const challans = window.gstStore.getFilteredDeliveryChallans();
  const tbody = document.getElementById('challan-table-body');
  const emptyState = document.getElementById('challan-empty-state');
  const pagInfo = document.getElementById('challan-pagination-info');

  if (!tbody) return;

  if (challans.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.classList.remove('hidden');
    if (pagInfo) pagInfo.textContent = '1-0 of 0';
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  if (pagInfo) pagInfo.textContent = `1-${challans.length} of ${challans.length}`;

  tbody.innerHTML = challans.map(c => {
    let statusClass = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300';
    if (c.status === 'DELIVERED') {
      statusClass = 'bg-obsidian-50 text-obsidian-700 dark:bg-obsidian-950/60 dark:text-obsidian-300 border-obsidian-200 dark:border-obsidian-800';
    } else if (c.status === 'UNDELIVERED') {
      statusClass = 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    } else if (c.status === 'RETURNED') {
      statusClass = 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    } else if (c.status === 'INVOICED') {
      statusClass = 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800';
    }

    const isInward = (c.direction || '').toLowerCase().includes('inward');
    const dirBadge = isInward
      ? '<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200"><span class="material-symbols-outlined text-[12px]">south_west</span>Inward</span>'
      : '<span class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200"><span class="material-symbols-outlined text-[12px]">north_east</span>Outward</span>';

    return `
      <tr class="hover:bg-surface-container/30 transition-colors border-b border-outline-variant/15 text-xs text-on-surface">
        <td class="py-3 px-3 font-mono font-bold text-on-surface">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="hover:underline text-slate-950 dark:text-white cursor-pointer font-bold" onclick="viewDeliveryChallanDetail('${c.id}')">${escapeHtml(c.id)}</span>
            ${dirBadge}
          </div>
          <div class="text-[10px] text-outline mt-0.5 font-sans">${escapeHtml(c.challanType || 'Job work')}</div>
        </td>
        <td class="py-3 px-3 text-on-surface whitespace-nowrap">${escapeHtml(c.date)}</td>
        <td class="py-3 px-3 font-semibold text-on-surface">
          <div>${escapeHtml(c.buyer?.name || 'N/A')}</div>
          <div class="text-[10px] text-outline font-mono">${escapeHtml(c.buyer?.gstin || '')}</div>
        </td>
        <td class="py-3 px-3 font-mono font-bold text-on-surface text-right font-tabular">${formatCurrency(c.finalAmount || 0)}</td>
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusClass}">
            ${escapeHtml(c.status)}
          </span>
        </td>
        <td class="py-3 px-3 text-right whitespace-nowrap">
          <div class="flex items-center justify-end gap-1">
            <button type="button" onclick="viewDeliveryChallanDetail('${c.id}')" title="View Official Challan" class="p-1.5 hover:bg-surface-container rounded-lg text-outline hover:text-on-surface transition-colors">
              <span class="material-symbols-outlined text-[16px]">visibility</span>
            </button>
            <button type="button" onclick="convertChallanToInvoice('${c.id}')" title="Convert to Tax Invoice" class="p-1.5 hover:bg-primary/10 rounded-lg text-primary hover:text-primary transition-colors">
              <span class="material-symbols-outlined text-[16px]">receipt_long</span>
            </button>
            <button type="button" onclick="duplicateDeliveryChallan('${c.id}')" title="Duplicate Challan" class="p-1.5 hover:bg-surface-container rounded-lg text-outline hover:text-on-surface transition-colors">
              <span class="material-symbols-outlined text-[16px]">content_copy</span>
            </button>
            <button type="button" onclick="deleteDeliveryChallanItem('${c.id}')" title="Delete Challan" class="p-1.5 hover:bg-rose-500/10 rounded-lg text-rose-500 hover:text-rose-600 transition-colors">
              <span class="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterDeliveryChallans(tab) {
  window.gstStore.deliveryChallanFilter = tab;
  renderDeliveryChallansView();
}

function handleDeliveryChallanSearch(val) {
  window.gstStore.deliveryChallanSearch = val;
  renderDeliveryChallansView();
}

function cycleDeliveryChallanSort() {
  const options = ['date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'num-desc'];
  const curIdx = options.indexOf(window.gstStore.deliveryChallanSortBy);
  const nextIdx = (curIdx + 1) % options.length;
  window.gstStore.deliveryChallanSortBy = options[nextIdx];
  renderDeliveryChallansView();
  triggerToast(`Sorted by ${window.gstStore.deliveryChallanSortBy}`);
}

// ==============================================
// CREATE DELIVERY CHALLAN CONTROLLER
// ==============================================

function initCreateDeliveryChallanForm(preset = null) {
  // Set defaults
  currentChallanTransportMode = preset?.transportMode || 'Road';
  currentChallanSupplyType = preset?.challanType || 'Job work';
  currentChallanDirection = preset?.direction || 'Delivery Challan';

  const outRadio = document.getElementById('challan-direction-outward');
  const inRadio = document.getElementById('challan-direction-inward');
  if (outRadio && inRadio) {
    if (currentChallanDirection === 'Inward Delivery Challan') {
      inRadio.checked = true;
    } else {
      outRadio.checked = true;
    }
  }

  const prefixInput = document.getElementById('create-challan-prefix');
  if (prefixInput) prefixInput.value = preset?.prefix || 'DC-2026-';

  const numInput = document.getElementById('create-challan-number');
  if (numInput) {
    const nextNum = window.gstStore.getNextDeliveryChallanNumber();
    numInput.value = preset?.number || nextNum.replace('DC-2026-', '');
  }

  const dateInput = document.getElementById('create-challan-date');
  if (dateInput) {
    dateInput.value = preset?.date || new Date().toISOString().split('T')[0];
  }

  const typeSelect = document.getElementById('create-challan-type');
  if (typeSelect) {
    typeSelect.value = currentChallanSupplyType;
  }

  // Populate Buyer Dropdown
  const buyerSelect = document.getElementById('create-challan-buyer-select');
  if (buyerSelect) {
    const customers = window.gstStore.customers || [];
    buyerSelect.innerHTML = '<option value="">Select Buyer / Consignee</option>' +
      customers.map(c => `<option value="${c.id}" ${preset && preset.buyer?.id === c.id ? 'selected' : ''}>${escapeHtml(c.name)} (${c.gstin || 'Unregistered'})</option>`).join('');
  }
  handleDeliveryChallanBuyerChange();

  // Populate Items
  if (preset && preset.items && preset.items.length > 0) {
    currentChallanItems = JSON.parse(JSON.stringify(preset.items));
  } else {
    currentChallanItems = [
      { name: '', hsn: '84713010', qty: 1, unit: 'PCS', price: 0, taxType: 'Exclusive', discount: 0, taxableValue: 0, gstRate: 18, totalAmt: 0 },
      { name: '', hsn: '', qty: 1, unit: 'PCS', price: 0, taxType: 'Exclusive', discount: 0, taxableValue: 0, gstRate: 18, totalAmt: 0 },
      { name: '', hsn: '', qty: 1, unit: 'PCS', price: 0, taxType: 'Exclusive', discount: 0, taxableValue: 0, gstRate: 18, totalAmt: 0 }
    ];
  }
  renderCreateChallanItems();

  // Reset transportation fields
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  };
  setVal('challan-lr-number', preset?.lrNumber || '');
  setVal('challan-lr-date', preset?.lrDate || '');
  setVal('challan-vehicle-no', preset?.vehicleNo || '');
  setVal('challan-distance', preset?.distance || '');
  setVal('challan-place-supply', preset?.placeOfSupply || '27-Maharashtra');
  setVal('challan-date-supply', preset?.dateOfSupply || new Date().toISOString().split('T')[0]);

  // Reset other details
  setVal('challan-po-number', preset?.poNumber || '');
  setVal('challan-po-date', preset?.poDate || '');
  setVal('challan-ref-number', preset?.refNumber || '');
  setVal('challan-ewaybill-number', preset?.ewaybillNumber || '');
  setVal('challan-sales-person', preset?.salesPerson || '');

  // Reset custom fields container
  const cFields = document.getElementById('challan-custom-fields-container');
  if (cFields) cFields.innerHTML = '';
  if (preset && preset.customFields) {
    preset.customFields.forEach(f => addChallanCustomField(f.name, f.value));
  }

  // Terms and conditions
  const termsText = document.getElementById('create-challan-terms');
  if (termsText) {
    termsText.value = preset?.terms || '1. This is an electronically generated delivery challan under Rule 55 of CGST Rules, 2017.\n2. Goods dispatched under this challan do not constitute an outright sale.\n3. All disputes are subject to Mumbai jurisdiction.';
  }

  // Reset signature
  clearChallanSignaturePad();

  // Recalculate
  recalculateCreateChallan();
}

function handleDeliveryChallanBuyerChange() {
  const buyerSelect = document.getElementById('create-challan-buyer-select');
  const preview = document.getElementById('create-challan-buyer-details');
  if (!buyerSelect || !preview) return;

  const buyerId = buyerSelect.value;
  if (!buyerId) {
    preview.innerHTML = `
      <div class="text-xs text-outline italic py-2 flex items-center gap-1.5">
        <span class="material-symbols-outlined text-[16px]">person_off</span>
        <span>No buyer selected. Choose a buyer to load billing/shipping address and GSTIN.</span>
      </div>
    `;
    return;
  }

  const buyer = (window.gstStore.customers || []).find(c => c.id === buyerId);
  if (!buyer) return;

  // Auto-fill place of supply if empty
  const posInput = document.getElementById('challan-place-supply');
  if (posInput && !posInput.value) {
    posInput.value = buyer.state || '27-Maharashtra';
  }

  preview.innerHTML = `
    <div class="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs">
      <div>
        <div class="font-bold text-on-surface text-sm flex items-center gap-1.5">
          <span>${escapeHtml(buyer.name)}</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">Customer</span>
        </div>
        <div class="text-outline mt-1 font-mono text-[11px]">GSTIN: <span class="text-on-surface font-bold">${escapeHtml(buyer.gstin || 'URP - Unregistered')}</span></div>
        <div class="text-outline text-[11px] mt-0.5">Address: <span class="text-on-surface">${escapeHtml(buyer.billingAddress?.street || buyer.address || 'Industrial Estate, Phase II')}</span></div>
        <div class="text-outline text-[11px]">State / Place of Supply: <span class="text-on-surface font-semibold">${escapeHtml(buyer.billingAddress?.state || buyer.state || '27-Maharashtra')}</span></div>
      </div>
      <div class="text-right sm:text-right">
        <div class="text-[10px] text-outline">Contact: <span class="font-semibold text-on-surface">${escapeHtml(buyer.phone || '+91 98765 43210')}</span></div>
        <div class="text-[10px] text-outline">Email: <span class="font-semibold text-on-surface">${escapeHtml(buyer.email || 'billing@company.com')}</span></div>
        <button type="button" onclick="document.getElementById('create-challan-buyer-select').focus()" class="mt-2 text-[11px] text-primary hover:underline font-bold inline-flex items-center gap-0.5">
          <span class="material-symbols-outlined text-[14px]">edit</span>Change
        </button>
      </div>
    </div>
  `;
}

function renderCreateChallanItems() {
  const tbody = document.getElementById('create-challan-items-body');
  if (!tbody) return;

  const defaultProducts = window.gstStore.products || [
    { name: 'Precision CNC Machined Shaft', hsn: '84831099', price: 4500, gstRate: 18 },
    { name: 'Industrial Heat Exchanger Coil', hsn: '84195010', price: 32000, gstRate: 18 },
    { name: 'Heavy Duty Flange Assembly', hsn: '73079100', price: 1850, gstRate: 18 },
    { name: 'Hydraulic Seal Kit (Polyurethane)', hsn: '40169320', price: 650, gstRate: 18 }
  ];

  tbody.innerHTML = currentChallanItems.map((item, idx) => {
    return `
      <tr class="border-b border-outline-variant/15 hover:bg-surface-container/30 transition-colors text-xs text-on-surface">
        <td class="p-2 text-center text-outline font-mono">
          <div class="flex items-center justify-center gap-1">
            <span class="material-symbols-outlined text-[14px] text-outline/60 cursor-grab">drag_indicator</span>
            <span>${idx + 1}</span>
          </div>
        </td>
        <td class="p-2 min-w-[200px]">
          <div class="relative">
            <input type="text" value="${escapeHtml(item.name)}" placeholder="Select or type item name..." oninput="updateChallanItem(${idx}, 'name', this.value)" list="challan-item-list-${idx}" class="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-semibold text-on-surface outline-none focus:border-primary" />
            <datalist id="challan-item-list-${idx}">
              ${defaultProducts.map(p => `<option value="${escapeHtml(p.name)}">₹${p.price} | HSN: ${p.hsn}</option>`).join('')}
            </datalist>
          </div>
        </td>
        <td class="p-2 w-24">
          <input type="text" value="${escapeHtml(item.hsn || '')}" placeholder="HSN" oninput="updateChallanItem(${idx}, 'hsn', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono text-on-surface outline-none focus:border-primary text-center" />
        </td>
        <td class="p-2 w-28">
          <div class="flex items-center gap-1">
            <input type="number" min="0.01" step="any" value="${item.qty}" oninput="updateChallanItem(${idx}, 'qty', parseFloat(this.value) || 0)" class="w-14 px-1.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono font-bold text-on-surface outline-none focus:border-primary text-center" />
            <select onchange="updateChallanItem(${idx}, 'unit', this.value)" class="w-14 px-1 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-[11px] font-bold text-on-surface outline-none">
              <option value="PCS" ${item.unit === 'PCS' ? 'selected' : ''}>PCS</option>
              <option value="NOS" ${item.unit === 'NOS' ? 'selected' : ''}>NOS</option>
              <option value="KGS" ${item.unit === 'KGS' ? 'selected' : ''}>KGS</option>
              <option value="SET" ${item.unit === 'SET' ? 'selected' : ''}>SET</option>
              <option value="MTR" ${item.unit === 'MTR' ? 'selected' : ''}>MTR</option>
              <option value="BOX" ${item.unit === 'BOX' ? 'selected' : ''}>BOX</option>
            </select>
          </div>
        </td>
        <td class="p-2 w-24">
          <input type="number" min="0" step="any" value="${item.price}" oninput="updateChallanItem(${idx}, 'price', parseFloat(this.value) || 0)" class="w-full px-2 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono font-bold text-on-surface outline-none focus:border-primary text-right" />
        </td>
        <td class="p-2 w-24">
          <select onchange="updateChallanItem(${idx}, 'taxType', this.value)" class="w-full px-2 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-[11px] font-bold text-on-surface outline-none">
            <option value="Exclusive" ${item.taxType === 'Exclusive' ? 'selected' : ''}>Exclusive</option>
            <option value="Inclusive" ${item.taxType === 'Inclusive' ? 'selected' : ''}>Inclusive</option>
          </select>
        </td>
        <td class="p-2 w-16">
          <input type="number" min="0" max="100" step="any" value="${item.discount || 0}" oninput="updateChallanItem(${idx}, 'discount', parseFloat(this.value) || 0)" class="w-full px-1.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-mono text-on-surface outline-none focus:border-primary text-center" />
        </td>
        <td class="p-2 w-28 text-right font-mono font-bold text-on-surface font-tabular">
          ₹${(item.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </td>
        <td class="p-2 w-20">
          <select onchange="updateChallanItem(${idx}, 'gstRate', parseFloat(this.value) || 0)" class="w-full px-1.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs font-bold text-on-surface outline-none text-center">
            <option value="0" ${item.gstRate === 0 ? 'selected' : ''}>0%</option>
            <option value="5" ${item.gstRate === 5 ? 'selected' : ''}>5%</option>
            <option value="12" ${item.gstRate === 12 ? 'selected' : ''}>12%</option>
            <option value="18" ${item.gstRate === 18 ? 'selected' : ''}>18%</option>
            <option value="28" ${item.gstRate === 28 ? 'selected' : ''}>28%</option>
          </select>
        </td>
        <td class="p-2 w-28 text-right font-mono font-black text-on-surface font-tabular">
          ₹${(item.totalAmt || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </td>
        <td class="p-2 text-center w-10">
          <button type="button" onclick="removeCreateChallanItem(${idx})" title="Remove item" class="p-1 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors">
            <span class="material-symbols-outlined text-[16px]">delete</span>
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function updateChallanItem(index, field, value) {
  if (!currentChallanItems[index]) return;
  currentChallanItems[index][field] = value;

  // Auto-fill HSN and Price if name matched from default products
  if (field === 'name') {
    const defaultProducts = window.gstStore.products || [];
    const matched = defaultProducts.find(p => p.name.toLowerCase() === (value || '').toLowerCase());
    if (matched) {
      if (matched.hsn) currentChallanItems[index].hsn = matched.hsn;
      if (matched.price) currentChallanItems[index].price = matched.price;
      if (matched.gstRate !== undefined) currentChallanItems[index].gstRate = matched.gstRate;
      renderCreateChallanItems();
    }
  }

  recalculateCreateChallan();
}

function addCreateChallanItemRow() {
  currentChallanItems.push({
    name: '',
    hsn: '',
    qty: 1,
    unit: 'PCS',
    price: 0,
    taxType: 'Exclusive',
    discount: 0,
    taxableValue: 0,
    gstRate: 18,
    totalAmt: 0
  });
  renderCreateChallanItems();
  recalculateCreateChallan();
}

function removeCreateChallanItem(index) {
  if (currentChallanItems.length <= 1) {
    currentChallanItems = [{
      name: '',
      hsn: '',
      qty: 1,
      unit: 'PCS',
      price: 0,
      taxType: 'Exclusive',
      discount: 0,
      taxableValue: 0,
      gstRate: 18,
      totalAmt: 0
    }];
  } else {
    currentChallanItems.splice(index, 1);
  }
  renderCreateChallanItems();
  recalculateCreateChallan();
}

function recalculateCreateChallan() {
  let subtotalTaxable = 0;
  let totalGst = 0;

  currentChallanItems.forEach((item, idx) => {
    const qty = Number(item.qty) || 0;
    const price = Number(item.price) || 0;
    const discount = Number(item.discount) || 0;
    const gstRate = Number(item.gstRate) || 0;
    const rawVal = qty * price;
    const afterDisc = rawVal - (rawVal * (discount / 100));

    let taxable = 0;
    let gst = 0;
    let total = 0;

    if (item.taxType === 'Inclusive') {
      taxable = afterDisc / (1 + (gstRate / 100));
      gst = afterDisc - taxable;
      total = afterDisc;
    } else {
      taxable = afterDisc;
      gst = taxable * (gstRate / 100);
      total = taxable + gst;
    }

    item.taxableValue = Math.round(taxable * 100) / 100;
    item.gstAmount = Math.round(gst * 100) / 100;
    item.totalAmt = Math.round(total * 100) / 100;
const row = document.getElementById(
    'create-challan-items-body'
)?.rows[idx];

if (row && row.cells.length >= 10) {
    row.cells[7].textContent = formatINR(item.taxableValue);
    row.cells[9].textContent = formatINR(item.totalAmt);
}
    subtotalTaxable += item.taxableValue;
    totalGst += item.gstAmount;
  });

  const totalAmount = subtotalTaxable + totalGst;
  const finalAmount = totalAmount;

  const setElText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setElText('create-challan-taxable', formatCurrency(subtotalTaxable));
  setElText('create-challan-gst', formatCurrency(totalGst));
  setElText('create-challan-total', formatCurrency(totalAmount));
  setElText('create-challan-final', formatCurrency(finalAmount));
}

function setChallanTransportMode(mode, btn) {
  currentChallanTransportMode = mode;
  document.querySelectorAll('.challan-trans-mode-pill').forEach(b => {
    b.classList.remove('bg-primary', 'text-on-primary', 'font-black');
    b.classList.add('bg-surface-container', 'text-on-surface');
  });
  if (btn) {
    btn.classList.add('bg-primary', 'text-on-primary', 'font-black');
    btn.classList.remove('bg-surface-container', 'text-on-surface');
  }
}

function setChallanSupplyType(type, btn) {
  currentChallanSupplyType = type;
  const typeSelect = document.getElementById('create-challan-type');
  if (typeSelect) typeSelect.value = type;

  document.querySelectorAll('.challan-supply-type-pill').forEach(b => {
    b.classList.remove('bg-primary', 'text-on-primary', 'font-black');
    b.classList.add('bg-surface-container', 'text-on-surface');
  });
  if (btn) {
    btn.classList.add('bg-primary', 'text-on-primary', 'font-black');
    btn.classList.remove('bg-surface-container', 'text-on-surface');
  }
}

function addChallanCustomField(name = '', val = '') {
  const container = document.getElementById('challan-custom-fields-container');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'flex flex-col sm:flex-row items-center gap-2 bg-surface-container-low p-2 rounded-lg border border-outline-variant/20 custom-field-row';
  row.innerHTML = `
    <input type="text" value="${escapeHtml(name)}" placeholder="Field Name (e.g. Batch No)" class="w-full sm:w-48 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-bold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <input type="text" value="${escapeHtml(val)}" placeholder="Field Value" class="w-full sm:flex-1 px-2.5 py-1.5 bg-surface-container-lowest text-xs font-semibold text-on-surface rounded border border-outline-variant/30 outline-none" />
    <button type="button" onclick="this.closest('.custom-field-row').remove()" class="p-1 text-rose-500 hover:bg-rose-500/10 rounded">
      <span class="material-symbols-outlined text-[16px]">close</span>
    </button>
  `;
  container.appendChild(row);
}

function selectPresetChallanTerms() {
  const terms = document.getElementById('create-challan-terms');
  if (!terms) return;
  terms.value = "1. Goods dispatched under this Delivery Challan are for job-work / exhibition / approval purposes under CGST Rule 55.\n2. Risk in goods shall pass to the consignee upon delivery to the carrier.\n3. Challan is valid for transit when accompanied by official Form GST EWB-01.";
  triggerToast('Standard Delivery Challan terms loaded');
}

function clearChallanTerms() {
  const terms = document.getElementById('create-challan-terms');
  if (terms) terms.value = '';
  triggerToast('Challan terms cleared');
}

function toggleChallanSignature() {
  const toggle = document.getElementById('toggle-challan-signature');
  const pad = document.getElementById('challan-signature-pad');
  if (!pad) return;
  if (toggle && !toggle.checked) {
    pad.classList.add('opacity-40', 'pointer-events-none');
  } else {
    pad.classList.remove('opacity-40', 'pointer-events-none');
    initChallanSignaturePad();
  }
}

function initChallanSignaturePad() {
  const canvas = document.getElementById('challan-signature-pad');
  if (!canvas) return;
  challanSignatureCanvas = canvas;
  challanSignatureCtx = canvas.getContext('2d');
  challanSignatureCtx.strokeStyle = '#533db5';
  challanSignatureCtx.lineWidth = 2;
  challanSignatureCtx.lineCap = 'round';

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDraw = (e) => {
    challanIsDrawing = true;
    const pos = getPos(e);
    challanSignatureCtx.beginPath();
    challanSignatureCtx.moveTo(pos.x, pos.y);
    e.preventDefault();
  };

  const draw = (e) => {
    if (!challanIsDrawing) return;
    const pos = getPos(e);
    challanSignatureCtx.lineTo(pos.x, pos.y);
    challanSignatureCtx.stroke();
    e.preventDefault();
  };

  const endDraw = () => {
    challanIsDrawing = false;
  };

  canvas.onmousedown = startDraw;
  canvas.onmousemove = draw;
  canvas.onmouseup = endDraw;
  canvas.onmouseleave = endDraw;

  canvas.ontouchstart = startDraw;
  canvas.ontouchmove = draw;
  canvas.ontouchend = endDraw;
}

function clearChallanSignaturePad() {
  if (challanSignatureCanvas && challanSignatureCtx) {
    challanSignatureCtx.clearRect(0, 0, challanSignatureCanvas.width, challanSignatureCanvas.height);
  }
}

function saveChallanSignaturePad() {
  triggerToast('Digital Signature captured and secured!');
}

function submitCreateDeliveryChallan() {
  const buyerSelect = document.getElementById('create-challan-buyer-select');
  if (!buyerSelect || !buyerSelect.value) {
    triggerToast('Please select a Buyer / Consignee');
    buyerSelect?.focus();
    return;
  }

  const validItems = currentChallanItems.filter(i => (i.name || '').trim().length > 0 && Number(i.price) >= 0);
  if (validItems.length === 0) {
    triggerToast('Please add at least one item with a valid name');
    return;
  }

  const buyer = (window.gstStore.customers || []).find(c => c.id === buyerSelect.value);
  const prefix = document.getElementById('create-challan-prefix')?.value || 'DC-2026-';
  const num = document.getElementById('create-challan-number')?.value || '001';
  const fullId = `${prefix}${num.padStart(3, '0')}`;
  const dateVal = document.getElementById('create-challan-date')?.value || new Date().toISOString().split('T')[0];

  const inRadio = document.getElementById('challan-direction-inward');
  const direction = (inRadio && inRadio.checked) ? 'Inward Delivery Challan' : 'Delivery Challan';

  const typeSelect = document.getElementById('create-challan-type');
  const challanType = typeSelect ? typeSelect.value : currentChallanSupplyType;

  // Calculate totals
  recalculateCreateChallan();
  const subtotal = validItems.reduce((sum, i) => sum + (i.taxableValue || 0), 0);
  const gstTotal = validItems.reduce((sum, i) => sum + (i.gstAmount || 0), 0);
  const finalAmt = subtotal + gstTotal;

  // Custom fields
  const customFields = [];
  document.querySelectorAll('#challan-custom-fields-container .custom-field-row').forEach(row => {
    const inputs = row.querySelectorAll('input');
    if (inputs.length >= 2 && inputs[0].value.trim()) {
      customFields.push({ name: inputs[0].value.trim(), value: inputs[1].value.trim() });
    }
  });

  const challanDoc = {
    id: fullId,
    prefix: prefix,
    number: num,
    date: dateVal,
    direction: direction,
    challanType: challanType,
    status: 'UNDELIVERED',
    buyer: {
      id: buyer?.id,
      name: buyer?.name || 'Customer',
      gstin: buyer?.gstin || 'URP',
      address: buyer?.billingAddress?.street || buyer?.address || 'Industrial Area',
      state: buyer?.billingAddress?.state || buyer?.state || '27-Maharashtra',
      phone: buyer?.phone || '',
      email: buyer?.email || ''
    },
    items: validItems,
    taxableAmount: subtotal,
    gstAmount: gstTotal,
    totalAmount: finalAmt,
    finalAmount: finalAmt,
    transportMode: currentChallanTransportMode,
    lrNumber: document.getElementById('challan-lr-number')?.value || '',
    lrDate: document.getElementById('challan-lr-date')?.value || '',
    vehicleNo: document.getElementById('challan-vehicle-no')?.value || '',
    distance: document.getElementById('challan-distance')?.value || '',
    placeOfSupply: document.getElementById('challan-place-supply')?.value || '27-Maharashtra',
    dateOfSupply: document.getElementById('challan-date-supply')?.value || dateVal,
    poNumber: document.getElementById('challan-po-number')?.value || '',
    poDate: document.getElementById('challan-po-date')?.value || '',
    refNumber: document.getElementById('challan-ref-number')?.value || '',
    ewaybillNumber: document.getElementById('challan-ewaybill-number')?.value || '',
    salesPerson: document.getElementById('challan-sales-person')?.value || '',
    customFields: customFields,
    terms: document.getElementById('create-challan-terms')?.value || ''
  };

  window.gstStore.addDeliveryChallan(challanDoc);
  triggerToast(`Delivery Challan ${fullId} saved successfully!`);
  navigateTo('delivery-challans');
}

// ==============================================
// DELIVERY CHALLAN DETAIL MODAL & CONVERSION
// ==============================================

function viewDeliveryChallanDetail(id) {
  const challan = window.gstStore.getDeliveryChallanById(id);
  if (!challan) {
    triggerToast(`Challan ${id} not found`);
    return;
  }

  activeModalChallanId = id;
  const modal = document.getElementById('delivery-challan-detail-modal');
  const body = document.getElementById('delivery-challan-modal-body');
  if (!modal || !body) return;

  body.innerHTML = `
    <!-- Top Certificate Banner -->
    <div class="p-4 rounded-xl bg-gradient-to-r from-[#533db5]/10 to-amber-500/10 border border-[#533db5]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="text-[11px] font-black tracking-widest text-[#533db5] uppercase">Rule 55 - CGST Rules, 2017</div>
        <h2 class="text-lg font-black text-on-surface flex items-center gap-2 mt-0.5">
          <span>${escapeHtml(challan.direction || 'DELIVERY CHALLAN')}</span>
          <span class="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-primary/20 text-on-surface border border-primary/30">${escapeHtml(challan.id)}</span>
        </h2>
        <div class="text-[11px] text-outline mt-0.5">Purpose / Supply Type: <strong class="text-on-surface">${escapeHtml(challan.challanType || 'Job work')}</strong></div>
      </div>
      <div class="text-left sm:text-right">
        <div class="text-[11px] text-outline">Date of Issue</div>
        <div class="text-sm font-bold text-on-surface font-mono">${escapeHtml(challan.date)}</div>
        <div class="mt-1">
          <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${
            challan.status === 'DELIVERED' ? 'bg-obsidian-100 text-obsidian-800 border border-obsidian-300' :
            challan.status === 'UNDELIVERED' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
            challan.status === 'RETURNED' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
            'bg-purple-100 text-purple-800 border border-purple-300'
          }">${escapeHtml(challan.status)}</span>
        </div>
      </div>
    </div>

    <!-- Parties Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/30">
        <div class="text-[10px] uppercase font-bold text-outline tracking-wider">Consignor / Dispatched By</div>
        <div class="font-bold text-sm text-on-surface mt-1">SASMITH TRADERS</div>
        <div class="text-outline text-xs mt-0.5">Plot No 42, MIDC Industrial Area, Andheri East, Mumbai 400093</div>
        <div class="text-xs font-mono text-outline mt-1">GSTIN: <span class="font-bold text-on-surface">27AAAAA0000A1Z5</span></div>
      </div>
      <div class="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/30">
        <div class="text-[10px] uppercase font-bold text-outline tracking-wider">Consignee / Dispatched To</div>
        <div class="font-bold text-sm text-on-surface mt-1">${escapeHtml(challan.buyer?.name || 'N/A')}</div>
        <div class="text-outline text-xs mt-0.5">${escapeHtml(challan.buyer?.address || 'Customer Premises')}</div>
        <div class="text-xs font-mono text-outline mt-1">GSTIN: <span class="font-bold text-on-surface">${escapeHtml(challan.buyer?.gstin || 'URP')}</span></div>
        <div class="text-xs text-outline mt-0.5">Place of Supply: <span class="font-bold text-on-surface">${escapeHtml(challan.placeOfSupply || '27-Maharashtra')}</span></div>
      </div>
    </div>

    <!-- Transport & Transit Details -->
    <div class="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
      <div>
        <span class="text-[10px] text-outline block">Transport Mode</span>
        <span class="font-bold text-on-surface font-mono">${escapeHtml(challan.transportMode || 'Road')}</span>
      </div>
      <div>
        <span class="text-[10px] text-outline block">Vehicle No.</span>
        <span class="font-bold text-on-surface font-mono">${escapeHtml(challan.vehicleNo || 'MH-04-AZ-9921')}</span>
      </div>
      <div>
        <span class="text-[10px] text-outline block">LR / RR No. & Date</span>
        <span class="font-bold text-on-surface font-mono">${escapeHtml(challan.lrNumber || 'LR-88291')} (${escapeHtml(challan.lrDate || challan.date)})</span>
      </div>
      <div>
        <span class="text-[10px] text-outline block">e-Waybill No.</span>
        <span class="font-bold text-primary font-mono">${escapeHtml(challan.ewaybillNumber || 'EWB-241088764211')}</span>
      </div>
    </div>

    <!-- Items Table -->
    <div class="rounded-xl border border-outline-variant/20 overflow-hidden">
      <table class="w-full text-left text-xs">
        <thead class="bg-surface-container-low text-outline font-semibold border-b border-outline-variant/20 text-[11px]">
          <tr>
            <th class="p-2.5 text-center">#</th>
            <th class="p-2.5">Goods Description</th>
            <th class="p-2.5 text-center">HSN</th>
            <th class="p-2.5 text-center">Qty</th>
            <th class="p-2.5 text-right">Rate</th>
            <th class="p-2.5 text-right">Taxable</th>
            <th class="p-2.5 text-center">GST</th>
            <th class="p-2.5 text-right">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-outline-variant/15">
          ${challan.items.map((it, idx) => `
            <tr class="hover:bg-surface-container/20">
              <td class="p-2.5 text-center font-mono text-outline">${idx + 1}</td>
              <td class="p-2.5 font-bold text-on-surface">${escapeHtml(it.name)}</td>
              <td class="p-2.5 text-center font-mono text-outline">${escapeHtml(it.hsn || '-')}</td>
              <td class="p-2.5 text-center font-mono">${it.qty} ${escapeHtml(it.unit || 'PCS')}</td>
              <td class="p-2.5 text-right font-mono">${formatCurrency(it.price || 0)}</td>
              <td class="p-2.5 text-right font-mono font-semibold">${formatCurrency(it.taxableValue || (it.qty * it.price))}</td>
              <td class="p-2.5 text-center font-mono text-outline">${it.gstRate || 18}%</td>
              <td class="p-2.5 text-right font-mono font-bold">${formatCurrency(it.totalAmt || (it.taxableValue * 1.18))}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Summary & Valuation -->
    <div class="flex flex-col sm:flex-row justify-between gap-4 p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/20">
      <div class="max-w-md text-[11px] text-outline flex flex-col justify-between">
        <div>
          <strong class="text-on-surface block mb-1">Declarations:</strong>
          <p class="whitespace-pre-line">${escapeHtml(challan.terms || '1. Goods dispatched for job work under CGST Rule 55.\n2. Disputed matters subject to Mumbai Jurisdiction.')}</p>
        </div>
        <div class="mt-3 pt-2 border-t border-outline-variant/20 flex items-center gap-2">
          <span class="material-symbols-outlined text-[16px] text-obsidian-600">verified</span>
          <span class="text-on-surface font-semibold">Digitally verified and stamped for SASMITH TRADERS</span>
        </div>
      </div>
      <div class="w-full sm:w-64 space-y-1.5 text-xs">
        <div class="flex justify-between text-outline">
          <span>Taxable Valuation:</span>
          <span class="font-mono font-bold text-on-surface">${formatCurrency(challan.taxableAmount || 0)}</span>
        </div>
        <div class="flex justify-between text-outline">
          <span>Total GST (CGST+SGST/IGST):</span>
          <span class="font-mono font-bold text-on-surface">${formatCurrency(challan.gstAmount || 0)}</span>
        </div>
        <div class="flex justify-between pt-2 border-t border-outline-variant/30 text-sm font-black text-on-surface">
          <span>Total Document Value:</span>
          <span class="font-mono text-primary">${formatCurrency(challan.finalAmount || 0)}</span>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeDeliveryChallanDetailModal() {
  const modal = document.getElementById('delivery-challan-detail-modal');
  if (modal) modal.classList.add('hidden');
  activeModalChallanId = null;
}

function convertActiveModalChallan() {
  if (!activeModalChallanId) return;
  convertChallanToInvoice(activeModalChallanId);
}

function convertChallanToInvoice(challanId) {
  const newInvoice = window.gstStore.convertChallanToInvoice(challanId);
  closeDeliveryChallanDetailModal();
  renderDeliveryChallansView();
  triggerToast(`Delivery Challan converted to Tax Invoice ${newInvoice.id}!`);
  navigateTo('invoices');
}

function duplicateDeliveryChallan(id) {
  const original = window.gstStore.getDeliveryChallanById(id);
  if (!original) return;
  const cloned = JSON.parse(JSON.stringify(original));
  cloned.id = window.gstStore.getNextDeliveryChallanNumber();
  cloned.number = cloned.id.replace('DC-2026-', '');
  cloned.status = 'UNDELIVERED';
  navigateTo('create-delivery-challan', cloned);
  triggerToast(`Duplicating challan as ${cloned.id}`);
}

function deleteDeliveryChallanItem(id) {
  if (confirm(`Are you sure you want to delete Delivery Challan ${id}?`)) {
    window.gstStore.deleteDeliveryChallan(id);
    renderDeliveryChallansView();
    triggerToast(`Delivery Challan ${id} deleted`);
  }
}

// ==============================================
// VIEW 13: E-WAYBILLS PORTAL CONTROLLER
// ==============================================

function renderEwaybillsView() {
  const loginCard = document.getElementById('ewb-login-container');
  const dashCard = document.getElementById('ewb-dashboard-container');
  const headerActions = document.getElementById('ewb-header-actions');
  const isLoggedIn = window.gstStore.ewaybillLoggedIn;

  if (!isLoggedIn) {
    if (loginCard) loginCard.classList.remove('hidden');
    if (dashCard) dashCard.classList.add('hidden');
    if (headerActions) headerActions.classList.add('hidden');
    return;
  }

  // User is authenticated into official NIC portal
  if (loginCard) loginCard.classList.add('hidden');
  if (dashCard) dashCard.classList.remove('hidden');
  if (headerActions) headerActions.classList.remove('hidden');

  const ewbs = window.gstStore.getEwaybills();

  // Metrics
  const activeCount = ewbs.filter(e => e.status === 'ACTIVE').length;
  const expiringCount = ewbs.filter(e => e.status === 'ACTIVE' && (e.remainingHours || 24) <= 8).length;
  const totalVal = ewbs.reduce((sum, e) => sum + (e.totalAmount || e.totalValue || 0), 0);

  const setElText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setElText('ewb-active-count', activeCount);
  setElText('ewb-expiring-count', expiringCount);
  setElText('ewb-total-value', formatCurrency(totalVal));

  const tbody = document.getElementById('ewb-table-body');
  if (!tbody) return;

  tbody.innerHTML = ewbs.map(e => {
    return `
      <tr class="hover:bg-surface-container/30 transition-colors border-b border-outline-variant/15 text-xs text-on-surface">
        <td class="py-3 px-3 font-mono font-bold text-on-surface">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="hover:underline text-slate-950 dark:text-white cursor-pointer font-bold" onclick="viewEwaybillDetail('${e.id}')">${escapeHtml(e.id)}</span>
            <button type="button" onclick="navigator.clipboard?.writeText('${e.id}'); triggerToast('Copied EWB Number');" class="text-outline hover:text-on-surface p-0.5" title="Copy Number">
              <span class="material-symbols-outlined text-[13px]">content_copy</span>
            </button>
          </div>
          <div class="text-[10px] text-outline font-sans mt-0.5">Supply: ${escapeHtml(e.supplyType || 'Outward - Supply')}</div>
        </td>
        <td class="py-3 px-3">
          <div class="font-bold text-on-surface">${escapeHtml(e.docType || 'Tax Invoice')}</div>
          <div class="text-[11px] font-mono text-outline">${escapeHtml(e.docNo || 'INV-2026-089')}</div>
        </td>
        <td class="py-3 px-3 whitespace-nowrap">
          <div class="font-semibold text-on-surface">${escapeHtml(e.generatedDate || e.date || '13/11/2026')}</div>
          <div class="text-[10px] text-slate-700 dark:text-slate-300 font-medium">Valid till: ${escapeHtml(e.validUntil || '14/11/2026 23:59')}</div>
        </td>
        <td class="py-3 px-3">
          <div class="font-bold text-on-surface">${escapeHtml(e.toParty?.name || e.toTradeName || 'Mahindra Logistics')}</div>
          <div class="text-[10px] text-outline font-mono">${escapeHtml(e.toParty?.gstin || e.toGstin || '27AABCM2299K1Z4')}</div>
        </td>
        <td class="py-3 px-3 font-mono">
          <div class="font-bold text-on-surface flex items-center gap-1">
            <span class="material-symbols-outlined text-[14px] text-outline">local_shipping</span>
            <span>${escapeHtml(e.vehicleNo || 'MH-04-AZ-9921')}</span>
          </div>
          <div class="text-[10px] text-outline font-sans">${escapeHtml(e.transportMode || e.mode || 'Road')} (${escapeHtml(e.distance ? e.distance + ' km' : '140 km')})</div>
        </td>
        <td class="py-3 px-3 text-right font-mono font-bold text-on-surface font-tabular">
          ${formatCurrency(e.totalAmount || e.totalValue || 0)}
        </td>
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
            e.status === 'ACTIVE' ? 'bg-obsidian-50 text-obsidian-700 dark:bg-obsidian-950/60 dark:text-obsidian-300 border border-obsidian-200 dark:border-obsidian-800' :
            'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200'
          }">
            ${escapeHtml(e.status)}
          </span>
        </td>
        <td class="py-3 px-3 text-right whitespace-nowrap">
          <div class="flex items-center justify-end gap-1">
            <button type="button" onclick="viewEwaybillDetail('${e.id}')" title="View Official EWB-01" class="p-1.5 hover:bg-surface-container rounded-lg text-outline hover:text-on-surface transition-colors">
              <span class="material-symbols-outlined text-[16px]">visibility</span>
            </button>
            <button type="button" onclick="triggerToast('Printing e-Waybill Certificate...'); window.print();" title="Print EWB-01" class="p-1.5 hover:bg-surface-container rounded-lg text-outline hover:text-on-surface transition-colors">
              <span class="material-symbols-outlined text-[16px]">print</span>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function handleEwaybillLogin(event) {
  if (event) event.preventDefault();
  const user = document.getElementById('ewb-login-username')?.value.trim();
  const pwd = document.getElementById('ewb-login-password')?.value;

  if (!user || !pwd) {
    triggerToast('Please enter both Username and Password');
    return;
  }

  const success = window.gstStore.loginEwaybill(user, pwd);
  if (success) {
    triggerToast('Authenticated with National Informatics Centre (NIC) Portal');
    renderEwaybillsView();
  }
}

function handleEwaybillLogout() {
  window.gstStore.logoutEwaybill();
  triggerToast('Logged out of e-Waybill System');
  renderEwaybillsView();
}

function viewEwaybillDetail(id) {
  const ewb = window.gstStore.getEwaybillById(id);
  if (!ewb) {
    triggerToast(`E-Waybill ${id} not found`);
    return;
  }

  const modal = document.getElementById('ewaybill-detail-modal');
  const body = document.getElementById('ewaybill-modal-body');
  if (!modal || !body) return;

  body.innerHTML = `
    <!-- Official NIC Header -->
    <div class="text-center pb-3 border-b border-outline-variant/30">
      <div class="text-[11px] font-black uppercase text-outline tracking-wider">Government of India &bull; Ministry of Finance &bull; CBIC</div>
      <h2 class="text-base sm:text-lg font-black text-on-surface uppercase mt-0.5">e-Way Bill Certificate (FORM GST EWB-01)</h2>
      <div class="text-xs text-outline mt-0.5 font-mono">Rule 138 of Central Goods and Services Tax Rules, 2017</div>
    </div>

    <!-- EWB Meta Banner with Barcode Mock -->
    <div class="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <div class="text-[10px] uppercase font-bold text-outline">e-Way Bill No.</div>
        <div class="text-lg font-black font-mono text-primary tracking-wider">${escapeHtml(ewb.id)}</div>
        <div class="text-xs text-outline mt-0.5">Generated On: <strong class="text-on-surface font-mono">${escapeHtml(ewb.generatedDate)}</strong> by <strong>27AAAAA0000A1Z5</strong></div>
      </div>
      <div class="text-center sm:text-right">
        <!-- Visual Barcode Mock -->
        <div class="inline-block p-1.5 bg-white rounded border border-slate-300">
          <div class="h-8 w-44 flex items-stretch gap-0.5 justify-center">
            ${[2,1,3,1,2,3,1,1,2,4,1,2,1,3,2,1,2,1,4,1,2,3,1,2,1,3,1,2].map(w => `<div class="bg-black" style="width:${w}px"></div>`).join('')}
          </div>
          <div class="text-[9px] font-mono text-slate-800 font-bold mt-0.5">${escapeHtml(ewb.id)}</div>
        </div>
        <div class="text-[10px] text-slate-700 dark:text-slate-300 font-bold mt-1">Valid Until: ${escapeHtml(ewb.validUntil)}</div>
      </div>
    </div>

    <!-- PART - A Details Table -->
    <div>
      <div class="bg-surface-container-high px-3 py-1.5 rounded-t-lg font-bold text-xs text-on-surface uppercase tracking-wider flex items-center justify-between">
        <span>PART - A (Consignment Information)</span>
        <span class="text-[10px] text-outline font-normal">Section 68(1) CGST Act</span>
      </div>
      <div class="border border-outline-variant/20 rounded-b-lg overflow-hidden">
        <table class="w-full text-left text-xs">
          <tbody class="divide-y divide-outline-variant/15">
            <tr>
              <td class="p-2.5 w-1/3 bg-surface-container-low font-semibold text-outline">1. GSTIN of Supplier</td>
              <td class="p-2.5 font-mono font-bold text-on-surface">33BZRPS8264H1ZN (SASMITH TRADERS)</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">2. Place of Dispatch</td>
              <td class="p-2.5 text-on-surface">MIDC Andheri East, Mumbai, Maharashtra - 400093</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">3. GSTIN of Recipient</td>
              <td class="p-2.5 font-mono font-bold text-on-surface">${escapeHtml(ewb.toParty?.gstin || '27AABCM2299K1Z4')} (${escapeHtml(ewb.toParty?.name || 'Customer')})</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">4. Place of Delivery</td>
              <td class="p-2.5 text-on-surface">${escapeHtml(ewb.toParty?.address || 'Industrial Hub, Pune, Maharashtra - 411019')}</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">5. Document No. & Date</td>
              <td class="p-2.5 font-mono font-bold text-on-surface">${escapeHtml(ewb.docType || 'Tax Invoice')}: ${escapeHtml(ewb.docNo || 'INV-2026-089')} (${escapeHtml(ewb.generatedDate)})</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">6. Value of Goods (Total)</td>
              <td class="p-2.5 font-mono font-black text-slate-950 dark:text-white text-sm font-tabular">${formatCurrency(ewb.totalAmount || 0)}</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">7. HSN Code</td>
              <td class="p-2.5 font-mono text-on-surface">${escapeHtml(ewb.hsnCode || '84831099, 84195010')}</td>
            </tr>
            <tr>
              <td class="p-2.5 bg-surface-container-low font-semibold text-outline">8. Reason for Transportation</td>
              <td class="p-2.5 text-on-surface font-semibold">${escapeHtml(ewb.supplyType || 'Outward - Supply')}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- PART - B Vehicle & Transporter Details -->
    <div>
      <div class="bg-surface-container-high px-3 py-1.5 rounded-t-lg font-bold text-xs text-on-surface uppercase tracking-wider flex items-center justify-between">
        <span>PART - B (Vehicle & Conveyance Information)</span>
        <span class="text-[10px] text-outline font-normal">Active Transit</span>
      </div>
      <div class="border border-outline-variant/20 rounded-b-lg overflow-hidden">
        <table class="w-full text-left text-xs">
          <thead class="bg-surface-container-low text-outline text-[11px]">
            <tr>
              <th class="p-2 text-center">Mode</th>
              <th class="p-2">Vehicle / Doc No.</th>
              <th class="p-2">From (Origin)</th>
              <th class="p-2">Entered Date</th>
              <th class="p-2">Transporter Doc Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="p-2.5 text-center font-bold text-on-surface">${escapeHtml(ewb.transportMode || 'Road')}</td>
              <td class="p-2.5 font-mono font-bold text-slate-950 dark:text-white">${escapeHtml(ewb.vehicleNo || 'MH-04-AZ-9921')}</td>
              <td class="p-2.5 text-on-surface">Mumbai (400093)</td>
              <td class="p-2.5 font-mono text-outline">${escapeHtml(ewb.generatedDate)}</td>
              <td class="p-2.5 font-mono text-outline">${escapeHtml(ewb.generatedDate)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeEwaybillDetailModal() {
  const modal = document.getElementById('ewaybill-detail-modal');
  if (modal) modal.classList.add('hidden');
}

function openGenerateEwbModal(presetType = null, presetNo = null) {
  // If not logged in, auto-authenticate with NIC gateway for seamless flow
  if (!window.gstStore.ewaybillLoggedIn) {
    window.gstStore.loginEwaybill('ApexAdmin_NIC', 'EwayNIC@2026');
    if (currentView === 'ewaybills') renderEwaybillsView();
  }

  const modal = document.getElementById('eway-modal');
  const select = document.getElementById('ewb-modal-doc-select');
  if (!modal) return;

  if (select) {
    // Build options from live invoices and challans
    const invoices = window.gstStore.invoices || [];
    const challans = window.gstStore.deliveryChallans || [];

    let optionsHtml = '<option value="">-- Choose Invoice or Delivery Challan --</option>';
    
    optionsHtml += '<optgroup label="Tax Invoices">';
    invoices.forEach(inv => {
      const isSelected = presetType === 'Tax Invoice' && presetNo === inv.id;
      optionsHtml += `<option value="INV:${inv.id}" ${isSelected ? 'selected' : ''}>${escapeHtml(inv.id)} &bull; ${escapeHtml(inv.customer?.name || inv.customerName || 'Customer')} (₹${Number(inv.total || inv.grandTotal || 0).toLocaleString('en-IN')})</option>`;
    });
    optionsHtml += '</optgroup>';

    optionsHtml += '<optgroup label="Delivery Challans">';
    challans.forEach(c => {
      const isSelected = (presetType === 'Delivery Challan' || presetType === 'Challan') && presetNo === c.id;
      optionsHtml += `<option value="DC:${c.id}" ${isSelected ? 'selected' : ''}>${escapeHtml(c.id)} &bull; ${escapeHtml(c.buyer?.name || 'Consignee')} (₹${Number(c.finalAmount || c.totalAmount || 0).toLocaleString('en-IN')})</option>`;
    });
    optionsHtml += '</optgroup>';

    optionsHtml += '<option value="CUSTOM">Custom / Manual Consignment</option>';
    select.innerHTML = optionsHtml;

    if (presetNo) {
      const prefix = presetType === 'Delivery Challan' ? 'DC:' : 'INV:';
      select.value = `${prefix}${presetNo}`;
    } else if (invoices.length > 0) {
      select.value = `INV:${invoices[0].id}`;
    }

    handleEwbModalDocSelect(select.value);
  }

  modal.classList.remove('hidden');
}

function handleEwbModalDocSelect(val) {
  const setVal = (idEl, v) => {
    const el = document.getElementById(idEl);
    if (el) el.value = v;
  };

  if (!val || val === 'CUSTOM') {
    setVal('ewb-modal-doc-type', 'Tax Invoice');
    setVal('ewb-modal-doc-no', 'INV-2026-089');
    setVal('ewb-modal-value', '90860');
    setVal('ewb-modal-party-name', 'Mahindra Logistics Ltd');
    setVal('ewb-modal-party-gstin', '27AABCM6543D1ZT');
    setVal('ewb-modal-to-place', 'Pune, Maharashtra - 411019');
    return;
  }

  const [type, id] = val.split(':');

  if (type === 'INV') {
    const inv = (window.gstStore.invoices || []).find(i => i.id === id);
    if (inv) {
      setVal('ewb-modal-doc-type', 'Tax Invoice');
      setVal('ewb-modal-doc-no', inv.id);
      setVal('ewb-modal-value', inv.total || inv.grandTotal || 0);
      setVal('ewb-modal-party-name', inv.customer?.name || inv.customerName || 'Customer');
      setVal('ewb-modal-party-gstin', inv.customer?.gstin || '27AABCR1234F1ZX');
      setVal('ewb-modal-to-place', inv.customer?.shippingAddress?.street || inv.customer?.billingAddress?.state || 'Pune, Maharashtra');
      setVal('ewb-modal-supply-type', 'Outward - Supply');
    }
  } else if (type === 'DC') {
    const dc = (window.gstStore.deliveryChallans || []).find(c => c.id === id);
    if (dc) {
      setVal('ewb-modal-doc-type', 'Delivery Challan');
      setVal('ewb-modal-doc-no', dc.id);
      setVal('ewb-modal-value', dc.finalAmount || dc.totalAmount || 0);
      setVal('ewb-modal-party-name', dc.buyer?.name || 'Consignee');
      setVal('ewb-modal-party-gstin', dc.buyer?.gstin || '27AABCM6543D1ZT');
      setVal('ewb-modal-to-place', dc.buyer?.address || dc.placeOfSupply || 'Pune, Maharashtra');
      setVal('ewb-modal-supply-type', dc.challanType || 'Job Work');
    }
  }
}

function calculateEwbDistance() {
  const distInput = document.getElementById('ewb-modal-distance');
  if (distInput) {
    distInput.value = '142';
    triggerToast('Pin-to-pin distance calculated via NIC API: 142 km (Baner to Bhiwandi)');
  }
}

function submitGenerateEwbForm() {
  const docType = document.getElementById('ewb-modal-doc-type')?.value || 'Tax Invoice';
  const docNo = document.getElementById('ewb-modal-doc-no')?.value || 'INV-2026-089';
  const totalVal = parseFloat(document.getElementById('ewb-modal-value')?.value) || 90860;
  const partyName = document.getElementById('ewb-modal-party-name')?.value || 'Reliance Retail Limited';
  const partyGstin = document.getElementById('ewb-modal-party-gstin')?.value || '27AABCR1234F1ZX';
  const toPlace = document.getElementById('ewb-modal-to-place')?.value || 'Pune, Maharashtra - 411019';
  const supplyType = document.getElementById('ewb-modal-supply-type')?.value || 'Outward - Supply';
  const transMode = document.getElementById('ewb-modal-trans-mode')?.value || 'Road';
  const vehicleNo = document.getElementById('ewb-modal-vehicle')?.value || 'MH-04-AZ-9921';
  const distance = parseInt(document.getElementById('ewb-modal-distance')?.value, 10) || 140;

  const newEwb = window.gstStore.generateEwaybill({
    docType: docType,
    docNo: docNo,
    toTradeName: partyName,
    toGstin: partyGstin,
    toPlace: toPlace,
    amount: totalVal,
    totalValue: totalVal,
    vehicleNo: vehicleNo,
    mode: transMode,
    distance: distance,
    supplyType: supplyType
  });

  closeEWayModal();

  if (currentView === 'ewaybills') {
    renderEwaybillsView();
  }

  triggerToast(`Official NIC e-Way Bill generated: ${newEwb.id}! Valid for 24 hours.`);
  
  // Immediately show the official Form GST EWB-01 certificate modal
  setTimeout(() => {
    viewEwaybillDetail(newEwb.id);
  }, 200);
}


// ==============================================
// APP COLOR MATCH THEME SYSTEM (NO BLUE)
// ==============================================

const APP_THEMES = {
  obsidian: { name: 'obsidian', dot: 'bg-obsidian-600 ring-obsidian-300' },
  teal: { name: 'Teal', dot: 'bg-teal-600 ring-teal-300' },
  amber: { name: 'Amber', dot: 'bg-amber-600 ring-amber-300' },
  crimson: { name: 'Crimson', dot: 'bg-rose-700 ring-rose-300' },
 obsidian: {
    name: 'Obsidian Gold',
    dot: 'bg-[#C9A45C] ring-[#EBD5AC]'
}
};

function toggleThemePaletteDropdown() {
  const dd = document.getElementById('theme-palette-dropdown');
  if (dd) dd.classList.toggle('hidden');
}

function closeThemePaletteDropdown() {
  const dd = document.getElementById('theme-palette-dropdown');
  if (dd) dd.classList.add('hidden');
}

function setAppTheme(theme = 'obsidian') {
  if (!APP_THEMES[theme]) theme = 'obsidian';
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('gst_app_theme', theme);
  } catch (err) {}

  // Update header button label & dot
  const dot = document.getElementById('active-theme-dot');
  const label = document.getElementById('active-theme-name');
  if (dot) {
    dot.className = `w-3 h-3 rounded-full ${APP_THEMES[theme].dot} ring-2 shadow-xs transition-all`;
  }
  if (label) {
    label.textContent = APP_THEMES[theme].name;
  }

  // Update signature canvas strokes if open
  if (typeof challanSignatureCtx !== 'undefined' && challanSignatureCtx) {
    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#059669';
    challanSignatureCtx.strokeStyle = accentColor;
  }
  if (typeof quoteSignatureCtx !== 'undefined' && quoteSignatureCtx) {
    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#059669';
    quoteSignatureCtx.strokeStyle = accentColor;
  }

  closeThemePaletteDropdown();
  triggerToast(`Color Match applied: ${APP_THEMES[theme].name}`);
}

function initAppTheme() {
  let saved = 'obsidian';
  try {
    saved = localStorage.getItem('gst_app_theme') || 'obsidian';
  } catch (err) {}
  setAppTheme(saved);
}

// Global click outside for theme palette
document.addEventListener('click', (e) => {
  const paletteBtn = document.getElementById('theme-palette-btn');
  const paletteDd = document.getElementById('theme-palette-dropdown');
  if (paletteDd && !paletteDd.contains(e.target) && paletteBtn && !paletteBtn.contains(e.target)) {
    paletteDd.classList.add('hidden');
  }
});

// Event Listeners
window.addEventListener('DOMContentLoaded', async () => {
  const searchInput = document.getElementById('invoices-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      window.gstStore.searchQuery = e.target.value;
      renderInvoicesList();
    });
  }

  const sortSelect = document.getElementById('invoices-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      window.gstStore.sortBy = e.target.value;
      renderInvoicesList();
    });
  }

  const challanSearch = document.getElementById('challan-search-input');
  if (challanSearch) {
    challanSearch.addEventListener('input', (e) => {
      handleDeliveryChallanSearch(e.target.value);
    });
  }

  const challanBuyerSelect = document.getElementById('create-challan-buyer-select');
  if (challanBuyerSelect) {
    challanBuyerSelect.addEventListener('change', handleDeliveryChallanBuyerChange);
  }

  const challanDirectionOut = document.getElementById('challan-direction-outward');
  const challanDirectionIn = document.getElementById('challan-direction-inward');
  if (challanDirectionOut) {
    challanDirectionOut.addEventListener('change', () => { currentChallanDirection = 'Delivery Challan'; });
  }
  if (challanDirectionIn) {
    challanDirectionIn.addEventListener('change', () => { currentChallanDirection = 'Inward Delivery Challan'; });
  }

  const challanTypeSelect = document.getElementById('create-challan-type');
  if (challanTypeSelect) {
    challanTypeSelect.addEventListener('change', (e) => {
      currentChallanSupplyType = e.target.value;
    });
  }

  initAppTheme();
  initAppFont();
  applyAuthUserProfile();
  if (typeof initSupabaseBackend === 'function') {
    initSupabaseBackend();
  }
  // Restore authentication before displaying any page

try {
    gstAuthSession = null;

    if (authClient) {

        const { data, error } =
            await authClient.auth.getSession();

        if (error) throw error;

        if (data.session) {

            const { data: verified, error: userError } =
                await authClient.auth.getUser();

            if (userError) throw userError;

            if (verified.user) {

                gstAuthSession = data.session;

                const identifier =
                    verified.user.email || verified.user.phone;

                setActiveAuthUser({
                    id: verified.user.id,
                    name: identifier,
                    email: identifier,
                    mobile: verified.user.phone || '',
                    role: 'User'
                });
            }
        }
    }

} catch (error) {

    gstAuthSession = null;
    console.error('Session restore failed:', error);

} finally {

    try {

        if (gstAuthSession) {

            const allowedPages = [
                'dashboard',
                'invoices',
                'quotations',
                'payment-receipts',
                'refund-vouchers',
                'tds-vouchers',
                'proforma',
                'delivery-challans',
                'ewaybills',
                'ledgers',
                'purchases',
                'banking',
                'inventory',
                'reports',
                'settings'
            ];

            let lastPage = 'dashboard';

            try {
                lastPage = sessionStorage.getItem(
                    'gst_last_page'
                ) || 'dashboard';
            } catch (error) {}

            navigateTo(
                allowedPages.includes(lastPage)
                    ? lastPage
                    : 'dashboard'
            );

        } else {

            navigateTo('login', 'LOGIN_OTP');

        }

    } finally {

        document.documentElement.classList.remove(
            'gst-auth-loading'
        );

    }
  }


// Monitor authentication changes
if (authClient) {

    authClient.auth.onAuthStateChange((event, session) => {

        if (event === 'SIGNED_OUT') {

            gstAuthSession = null;

            localStorage.removeItem('gst_active_user');
            sessionStorage.removeItem('gst_last_page');

            navigateTo('login', 'LOGIN_OTP');

        } else if (event === 'TOKEN_REFRESHED' && gstAuthSession) {

            gstAuthSession = session;

        }

    });

}
});
// ==============================================
// APP TYPOGRAPHY ENGINE: INTER PERMANENT STANDARD
// ==============================================

function initAppFont() {
  document.documentElement.setAttribute('data-font', 'inter');
  localStorage.setItem('gst_app_font', 'inter');
}

function setAppFont(fontKey, showToast = false) {
  document.documentElement.setAttribute('data-font', 'inter');
  localStorage.setItem('gst_app_font', 'inter');
}

function toggleFontDropdown() {}
function closeFontDropdown() {}

window.setAppFont = setAppFont;
window.toggleFontDropdown = toggleFontDropdown;
window.closeFontDropdown = closeFontDropdown;
window.initAppFont = initAppFont;
// ==============================================
// VIEW 14: BANKING & CASH ACCOUNTS CONTROLLER
// ==============================================
let activeBankingRange = '30';
let isBankingChartHidden = false;

// ==============================================
// BANKING TREND DYNAMIC CHART ENGINE
// ==============================================

function renderBankingChart(metrics) {

    const svg = document.getElementById('banking-trend-svg');

    const datesContainer = document.getElementById(
        'banking-chart-dates'
    );

    if (!svg) return;

    const bankBalance = Number(metrics?.bankBalance) || 0;
    const cashBalance = Number(metrics?.cashInHand) || 0;

    const width = Math.max(300, svg.clientWidth || 800);
    const height = 280;

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const left = 82;
    const right = width - 24;
    const top = 34;
    const bottom = 224;

    const plotWidth = right - left;
    const plotHeight = bottom - top;

    const peak = Math.max(
        Math.abs(bankBalance),
        Math.abs(cashBalance),
        1000
    );

    const step = Math.pow(
        10,
        Math.floor(Math.log10(peak / 4))
    );

    const tickStep = Math.ceil(peak / 4 / step) * step;
    const max = Math.ceil(peak / tickStep) * tickStep;

    const min = Math.min(bankBalance, cashBalance) < 0
        ? -max
        : 0;

    const getY = value =>
        top + (max - value) / (max - min) * plotHeight;

    const zeroY = getY(0);

    const currency = value =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        }).format(value);

    const bankX = left + plotWidth * 0.28;
    const cashX = left + plotWidth * 0.72;

    const barWidth = Math.min(110, plotWidth * 0.22);

    let grid = '';

    for (let i = 0; i <= 4; i++) {

        const value = max - (max - min) * i / 4;
        const y = getY(value);

        grid += `
            <line
                x1="${left}"
                y1="${y}"
                x2="${right}"
                y2="${y}"
                stroke="currentColor"
                stroke-opacity="0.10"
                stroke-dasharray="4 5"
            />

            <text
                x="${left - 12}"
                y="${y + 4}"
                text-anchor="end"
                font-size="11"
                fill="currentColor"
                opacity="0.65"
            >
                ${currency(value)}
            </text>
        `;
    }

    const drawBar = (value, x, color, label) => {

        const valueY = getY(value);
        const barY = Math.min(zeroY, valueY);
        const barHeight = Math.max(2, Math.abs(zeroY - valueY));

        return `
            <rect
                x="${x - barWidth / 2}"
                y="${barY}"
                width="${barWidth}"
                height="${barHeight}"
                rx="6"
                fill="${color}"
                class="banking-balance-bar"
            >
                <title>${label}: ${currency(value)}</title>
            </rect>

            <text
                x="${x}"
                y="${value >= 0 ? valueY - 10 : valueY + 15}"
                text-anchor="middle"
                font-size="12"
                font-weight="700"
                fill="currentColor"
            >
                ${currency(value)}
            </text>

            <text
                x="${x}"
                y="256"
                text-anchor="middle"
                font-size="12"
                font-weight="500"
                fill="currentColor"
            >
                ${label}
            </text>
        `;
    };

    svg.innerHTML = `
        ${grid}

        ${drawBar(
            bankBalance,
            bankX,
            '#C9A45C',
            'Bank balance'
        )}

        ${drawBar(
            cashBalance,
            cashX,
            '#059669',
            'Cash in hand'
        )}
    `;

    if (datesContainer) {
        datesContainer.textContent = '';
        datesContainer.style.display = 'none';
    }

    if (!renderBankingChart.resizeObserver) {

        renderBankingChart.resizeObserver =
            new ResizeObserver(() => {

                if (svg.clientWidth > 0) {
                    renderBankingChart(
                        window.gstStore.getBankingMetrics()
                    );
                }

            });

        renderBankingChart.resizeObserver.observe(svg);
    }
}

function renderBankingView() {
  const metrics = window.gstStore.getBankingMetrics();
  
  // Render Dynamic Chart
  renderBankingChart(metrics);

  // 1. Telemetry Strip Elements
  const cashEl = document.getElementById('banking-cash-in-hand');
  const bankEl = document.getElementById('banking-bank-balance');
  const uncatEl = document.getElementById('banking-uncategorized-count');
  
  if (cashEl) cashEl.textContent = formatINR(metrics.cashInHand);
  if (bankEl) bankEl.textContent = formatINR(metrics.bankBalance);
  if (uncatEl) uncatEl.textContent = metrics.uncategorized || 0;

  // 2. Tab Counts
  const countAll = document.getElementById('bank-count-all');
  const countBank = document.getElementById('bank-count-bank');
  const countCash = document.getElementById('bank-count-cash');
  
  if (countAll) countAll.textContent = metrics.totalCount;
  if (countBank) countBank.textContent = metrics.bankCount;
  if (countCash) countCash.textContent = metrics.cashCount;

  // 3. Tab Styles
  const currentFilter = window.gstStore.bankingFilter || 'ALL';
  const tabs = [
    { id: 'bank-tab-all', key: 'ALL' },
    { id: 'bank-tab-bank', key: 'BANK' },
    { id: 'bank-tab-cash', key: 'CASH' }
  ];

  tabs.forEach(t => {
    const el = document.getElementById(t.id);
    if (!el) return;
    if (t.key === currentFilter) {
      el.className = 'px-3 py-1 rounded-full text-xs font-bold bg-[#ecebfc] dark:bg-purple-950 text-[#533db5] dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition-colors shadow-xs';
    } else {
      el.className = 'px-3 py-1 rounded-full text-xs font-semibold text-on-surface-variant hover:bg-surface-container transition-colors';
    }
  });

  // 4. Accounts Table
  const tbody = document.getElementById('banking-table-body');
  if (!tbody) return;

  const accounts = window.gstStore.getBankAccounts();
  if (accounts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-12 text-outline text-xs">No active bank or cash accounts found</td></tr>`;
    return;
  }

  tbody.innerHTML = accounts.map(a => {
    const isCash = a.type === 'CASH';
    const icon = isCash ? 'payments' : 'account_balance';
    const iconBg = isCash ? 'bg-obsidian-50 text-obsidian-600 dark:bg-obsidian-950/50 border-obsidian-100' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 border-indigo-100';

    return `
      <tr class="hover:bg-surface-container/30 transition-colors group">
        <td class="py-3.5 px-5 align-middle">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl ${iconBg} border flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[19px]">${icon}</span>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-bold text-xs text-on-surface cursor-pointer hover:underline" onclick="openAccountModal('${a.id}')">${escapeHtml(a.name)}</span>
                ${a.isDefault ? '<span class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">Default</span>' : ''}
              </div>
              <div class="text-[11px] text-outline font-sans truncate">${escapeHtml(a.subtitle || (isCash ? 'Cash account' : 'Bank account'))}</div>
              ${!isCash ? `

    <div class="bank-detail-info">

        <div>
            <strong>Holder:</strong>
            ${escapeHtml(a.accountHolder || '')}
        </div>

        <div>
            <strong>Account No:</strong>
            ${a.accountNumber
                ? 'XXXX XXXX ' +
                  escapeHtml(String(a.accountNumber).slice(-4))
                : 'Not added'}
        </div>

        <div>
            <strong>IFSC:</strong>
            ${escapeHtml(a.ifsc || 'Not added')}
        </div>

        <div>
            <strong>Branch:</strong>
            ${escapeHtml(a.branchName || 'Not added')}
        </div>

    </div>

` : ''}
            </div>
          </div>
        </td>
        <td class="py-3.5 px-4 text-center align-middle font-medium text-outline">
          ${a.uncategorizedCount > 0 ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">${a.uncategorizedCount}</span>` : '—'}
        </td>
        <td class="py-3.5 px-4 text-right align-middle font-mono font-medium text-outline font-tabular">
          ${isCash ? '—' : formatINR(a.amountInBank || a.amountInGimbooks || 0)}
        </td>
        <td class="py-3.5 px-5 text-right align-middle">
          <div class="flex items-center justify-end gap-3">
            <span class="font-bold font-mono text-slate-950 dark:text-white font-tabular text-sm">
              ${formatINR(a.amountInGimbooks || a.openingBalance || 0)}
            </span>
            <div class="flex items-center gap-0.5">
              <button type="button" onclick="openAccountModal('${a.id}')" title="Edit Account" class="p-1 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors">
                <span class="material-symbols-outlined text-[16px]">edit</span>
              </button>
              ${!a.isDefault ? `
                <button type="button" onclick="deleteBankAccountItem('${a.id}')" title="Delete Account" class="p-1 text-outline hover:text-error hover:bg-error-container/20 rounded transition-colors">
                  <span class="material-symbols-outlined text-[16px]">delete</span>
                </button>
              ` : ''}
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function setBankingTimeRange(range) {
  activeBankingRange = range;
  ['30', '90', '365'].forEach(r => {
    const btn = document.getElementById(`banking-range-${r}`);
    if (!btn) return;
    if (r === range) {
      btn.className = 'banking-range-btn px-3 py-1 rounded-md bg-surface-container-lowest text-on-surface font-bold shadow-xs';
    } else {
      btn.className = 'banking-range-btn px-3 py-1 rounded-md text-on-surface-variant hover:text-on-surface';
    }
  });
  const metrics = window.gstStore ? window.gstStore.getBankingMetrics() : null;
  if (metrics) renderBankingChart(metrics);
  triggerToast(`Banking trend updated for ${range === '365' ? '1 year' : range + ' days'}`);
}

function toggleBankingChart() {
  const chart = document.getElementById('banking-chart-container');
  const label = document.getElementById('banking-toggle-chart-label');
  if (!chart || !label) return;

  isBankingChartHidden = !isBankingChartHidden;
  if (isBankingChartHidden) {
    chart.classList.add('hidden');
    label.textContent = 'Show chart v';
  } else {
    chart.classList.remove('hidden');
    label.textContent = 'Hide chart ^';
  }
}

function filterBankingAccounts(type) {
  window.gstStore.bankingFilter = type;
  renderBankingView();
}

function handleBankingSearch(query) {
  window.gstStore.bankingSearch = query;
  renderBankingView();
}

function openAccountModal(accountId = null) {
  const modal = document.getElementById('account-modal');
  const title = document.getElementById('account-modal-title');
  const idInput = document.getElementById('acc-modal-id');
  const typeSelect = document.getElementById('acc-modal-type');
  const holderInput = document.getElementById('acc-modal-holder');
  const numberInput = document.getElementById('acc-modal-number');
  const ifscInput = document.getElementById('acc-modal-ifsc');
  const nameInput = document.getElementById('acc-modal-name');
  const branchInput = document.getElementById('acc-modal-branch');
  const balanceInput = document.getElementById('acc-modal-balance');
  const dateInput = document.getElementById('acc-modal-date');
  const ibanInput = document.getElementById('acc-modal-iban');
  const swiftInput = document.getElementById('acc-modal-swift');

  if (!modal) return;

  if (accountId) {
    const acc = window.gstStore.getBankAccountById(accountId);
    if (acc) {
      if (title) title.textContent = 'Edit Account';
      if (idInput) idInput.value = acc.id;
      if (typeSelect) typeSelect.value = acc.type || 'BANK';
      if (holderInput) holderInput.value = acc.accountHolder || '';
      if (numberInput) numberInput.value = acc.accountNumber || '';
      if (ifscInput) ifscInput.value = acc.ifsc || '';
      if (nameInput) nameInput.value = acc.name || '';
      if (branchInput) branchInput.value = acc.branchName || '';
      if (balanceInput) balanceInput.value = acc.openingBalance || 0;
      if (dateInput) dateInput.value = acc.openingBalanceDate || new Date().toISOString().split('T')[0];
      if (ibanInput) ibanInput.value = acc.iban || '';
      if (swiftInput) swiftInput.value = acc.swift || '';
      handleAccountTypeChange(acc.type || 'BANK');
      modal.classList.remove('hidden');
      return;
    }
  }

  // Create Mode Reset
  if (title) title.textContent = 'Account';
  if (idInput) idInput.value = '';
  if (typeSelect) typeSelect.value = 'BANK';
  if (holderInput) holderInput.value = window.gstStore.seller.tradeName || 'SASMITH TRADERS';
  if (numberInput) numberInput.value = '';
  if (ifscInput) ifscInput.value = '';
  if (nameInput) nameInput.value = '';
  if (branchInput) branchInput.value = '';
  if (balanceInput) balanceInput.value = '0';
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  if (ibanInput) ibanInput.value = '';
  if (swiftInput) swiftInput.value = '';
  handleAccountTypeChange('BANK');

  modal.classList.remove('hidden');
}

function closeAccountModal() {
  const modal = document.getElementById('account-modal');
  if (modal) modal.classList.add('hidden');
}

function handleAccountTypeChange(type) {
  const bankFields = document.getElementById('acc-bank-fields');
  const branchContainer = document.getElementById('acc-branch-container');
  if (!bankFields) return;

  if (type === 'CASH') {
    bankFields.classList.add('hidden');
    if (branchContainer) branchContainer.classList.add('hidden');
  } else {
    bankFields.classList.remove('hidden');
    if (branchContainer) branchContainer.classList.remove('hidden');
  }
}

function toggleAccountOtherOptions() {
  const fields = document.getElementById('acc-modal-other-fields');
  const chevron = document.getElementById('acc-other-chevron');
  if (!fields) return;

  fields.classList.toggle('hidden');
  if (chevron) {
    chevron.textContent = fields.classList.contains('hidden') ? 'expand_more' : 'expand_less';
  }
}

function saveAccountForm(event) {
  if (event) event.preventDefault();

  const id = document.getElementById('acc-modal-id')?.value;
  const type = document.getElementById('acc-modal-type')?.value || 'BANK';
  const name = document.getElementById('acc-modal-name')?.value.trim();
  const holder = document.getElementById('acc-modal-holder')?.value.trim();
  const number = document.getElementById('acc-modal-number')?.value.trim();
  const ifsc = document.getElementById('acc-modal-ifsc')?.value.trim().toUpperCase();
  const branch = document.getElementById('acc-modal-branch')?.value.trim();
  const balance = parseFloat(document.getElementById('acc-modal-balance')?.value) || 0;
  const balanceDate = document.getElementById('acc-modal-date')?.value;
  const iban = document.getElementById('acc-modal-iban')?.value.trim();
  const swift = document.getElementById('acc-modal-swift')?.value.trim().toUpperCase();

  if (!name) {
    triggerToast('Please enter an account name');
    return;
  }

  const accountData = {
    type,
    name,
    accountHolder: holder,
    accountNumber: number,
    ifsc,
    branchName: branch,
    openingBalance: balance,
    openingBalanceDate: balanceDate,
    iban,
    swift
  };

  if (id) {
    window.gstStore.updateBankAccount(id, accountData);
    triggerToast(`Account ${name} updated successfully!`);
  } else {
    window.gstStore.addBankAccount(accountData);
    triggerToast(`Account ${name} added successfully!`);
  }

  closeAccountModal();
  renderBankingView();
}

function deleteBankAccountItem(id) {
  const acc = window.gstStore.getBankAccountById(id);
  if (!acc) return;
  if (acc.isDefault) {
    triggerToast('Default account cannot be deleted');
    return;
  }
  if (confirm(`Are you sure you want to delete ${acc.name}?`)) {
    window.gstStore.deleteBankAccount(id);
    triggerToast(`Account ${acc.name} deleted`);
    renderBankingView();
  }
}

// Global Exports
window.renderBankingView = renderBankingView;
window.setBankingTimeRange = setBankingTimeRange;
window.toggleBankingChart = toggleBankingChart;
window.filterBankingAccounts = filterBankingAccounts;
window.handleBankingSearch = handleBankingSearch;
window.openAccountModal = openAccountModal;
window.closeAccountModal = closeAccountModal;
window.handleAccountTypeChange = handleAccountTypeChange;
window.toggleAccountOtherOptions = toggleAccountOtherOptions;
window.saveAccountForm = saveAccountForm;
window.deleteBankAccountItem = deleteBankAccountItem;

// Live OTP Engine Exports
window.initLiveOTPEngine = initLiveOTPEngine;
window.sendLiveOTP = sendLiveOTP;


window.clearOTPBoxes = clearOTPBoxes;
window.handleOTPLogin = handleOTPLogin;
window.onMobileInputReady = onMobileInputReady;








window.handleContactInputChange = handleContactInputChange;





// ==========================================
// COMPANY SETTINGS & SUPPLIER PROFILE
// ==========================================

function setCompanyText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value || '';
}

function renderCompanySettings() {
    const seller = window.gstStore.seller;

    setCompanyText('settings-company-name',
        seller.companyName);

    setCompanyText('settings-company-address',
        seller.address);

    setCompanyText('settings-company-gstin',
        `GSTIN: ${seller.gstin || 'Not registered'}`);

    setCompanyText('settings-company-phone',
        `Mobile: ${seller.phone || 'Not added'}`);

    setCompanyText('settings-company-email',
        `Email: ${seller.email || 'Not added'}`);
}

function openCompanyEditor() {
    const seller = window.gstStore.seller;

    const fields = {
        name: seller.companyName,
        gstin: seller.gstin,
        state: seller.state,
        statecode: seller.stateCode,
        phone: seller.phone,
        email: seller.email,
        city: seller.city,
        pin: seller.pincode,
        address: seller.address
    };

    Object.entries(fields).forEach(([key, value]) => {
        document.getElementById(
            `company-edit-${key}`
        ).value = value || '';
    });

    document.getElementById('company-editor').showModal();
}

function saveCompanyDetails(event) {
    event.preventDefault();

    const getValue = key => document.getElementById(
        `company-edit-${key}`
    ).value.trim();

    const name = getValue('name');
    const gstin = getValue('gstin').toUpperCase();
    const stateCode = getValue('statecode');

    if (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) {
        triggerToast('Enter a valid 15-character GSTIN');
        return;
    }

    if (gstin && gstin.substring(0, 2) !== stateCode) {
        triggerToast('GSTIN and state code do not match');
        return;
    }

    window.gstStore.seller = {
        ...window.gstStore.seller,

        companyName: name,
        tradeName: name,
        gstin: gstin,
        state: getValue('state'),
        stateCode: stateCode,
        phone: getValue('phone'),
        email: getValue('email'),
        city: getValue('city'),
        pincode: getValue('pin'),
        address: getValue('address')
    };

    // Save using existing storage and sync logic
    window.gstStore.saveToStorage();

    renderCompanySettings();
    renderCompanySupplierDetails();

    if (currentView === 'create') {
    const customerId = document.getElementById(
        'create-inv-customer'
    )?.value;

    const customer = window.gstStore.customers.find(
        c => c.id === customerId
    );

    if (customer) {
        updateSelectedCustomerDisplay(customer);
    }

    recalculateCreateInvoice();
}
    if (currentView === 'create-quotation') {
        recalculateCreateQuotation();
    }

    document.getElementById('company-editor').close();

    triggerToast('Company details updated');
}

function renderCompanySupplierDetails() {

    const seller = window.gstStore.seller || {};

    const address = seller.address || '';

    const parts = address.split(',')
        .map(part => part.trim())
        .filter(Boolean);

    const pincode = seller.pincode ||
        address.match(/\b\d{6}\b\s*$/)?.[0].trim() ||
        '';

    if (
        pincode &&
        parts[parts.length - 1] === pincode
    ) {
        parts.pop();
    }

    if (
        seller.state &&
        parts[parts.length - 1] === seller.state
    ) {
        parts.pop();
    }

    const city = seller.city ||
        (parts.length >= 2
            ? parts[parts.length - 1]
            : '');

    if (
        city &&
        parts[parts.length - 1] === city
    ) {
        parts.pop();
    }

    const streetAddress = city
        ? parts.join(', ')
        : address;

    const fields = {

        'create-supplier-name':
            seller.companyName,

        'create-supplier-email':
            seller.email,

        'create-supplier-address':
            streetAddress,

        'create-supplier-city':
            city,

        'create-supplier-state':
            seller.state,

        'create-supplier-pincode':
            pincode,

        'create-supplier-gstin':
            seller.gstin,

        'create-supplier-pan':
            seller.pan ||
            seller.gstin?.substring(2, 12),

        'create-supplier-phone':
            seller.phone,

        'create-quote-supplier-name':
            seller.companyName,

        'create-quote-supplier-address':
            seller.address,

        'create-quote-supplier-gstin':
            `GSTIN: ${seller.gstin || '-'} | State: ${seller.state || '-'}`,

        'active-company-name':
            seller.tradeName || seller.companyName,

        'active-company-gstin':
            seller.gstin

    };

    Object.entries(fields).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || '-';
        }

    });

    if (typeof renderCompanyLogo === 'function') {
        renderCompanyLogo();
    }

    const logo = document.getElementById(
        'create-supplier-logo'
    );

    if (logo) {

        logo.src =
            seller.logo ||
            seller.logoUrl ||
            seller.logoData ||
            'assets/sasmith-logo.jpg';

    }
}

function openSellerBankAccount() {

    const seller = window.gstStore.seller;

    const accounts = window.gstStore.bankAccounts || [];

    // Prevent duplicate bank accounts
    const existing = accounts.find(account =>
        account.type === 'BANK' &&
        seller.accountNumber &&
        String(account.accountNumber) ===
        String(seller.accountNumber)
    );

    if (existing) {

        openAccountModal(existing.id);
        return;

    }

    openAccountModal();

    document.getElementById('acc-modal-type').value =
        'BANK';

    document.getElementById('acc-modal-holder').value =
        seller.companyName || seller.tradeName || '';

    document.getElementById('acc-modal-name').value =
        seller.bankName || '';

    document.getElementById('acc-modal-number').value =
        seller.accountNumber || '';

    document.getElementById('acc-modal-ifsc').value =
        seller.ifsc || '';

    document.getElementById('acc-modal-branch').value =
        seller.branch || '';

    handleAccountTypeChange('BANK');
}
function renderCommonInvoicePreview(inv) {

    const template = window.GSTInvoicePDF;

    if (!template || !inv) {
        return;
    }

    const oldCard = document.getElementById(
        'invoice-detail-card'
    );

    if (!oldCard) return;

    let preview = document.getElementById(
        'common-invoice-preview'
    );

    if (!preview) {

        preview = document.createElement('div');

        preview.id = 'common-invoice-preview';

        oldCard.parentNode.insertBefore(
            preview,
            oldCard
        );

    }

    // Keep old invoice elements for compatibility.
    oldCard.style.display = 'none';

    preview.innerHTML = '';

    preview.style.cssText = `
        width: 100%;
        overflow-x: auto;
        background: #e9e7e2;
        padding: 24px 0;
    `;

    if (!document.getElementById('common-invoice-css')) {

        const style = template.addStyle();

        style.id = 'common-invoice-css';

    }

    const seller = window.gstStore.seller;

    const items = inv.items || [];

    const pages = [];

    for (let i = 0; i < items.length; i += 10) {

        pages.push(items.slice(i, i + 10));

    }

    if (!pages.length) pages.push([]);

    let offset = 0;

    pages.forEach((pageItems, index) => {

        const invoicePage = template.createPage(
            inv,
            seller,
            pageItems,
            offset,
            index === pages.length - 1,
            index + 1,
            pages.length
        );

        invoicePage.style.margin = '0 auto 24px';

        preview.appendChild(invoicePage);

        template.fit(invoicePage);

        offset += pageItems.length;

    });
}
async function downloadInvoiceImage(format = 'png') {

    const inv = window.gstStore.getInvoiceById(
        window.gstStore.activeInvoiceId
    );

    if (!inv) return;

    const template = window.GSTInvoicePDF;

    if (!template || !window.html2pdf) {
        triggerToast('Invoice library not loaded');
        return;
    }

    const seller = window.gstStore.seller;

    const items = inv.items || [];

    const groups = [];

    for (let i = 0; i < items.length; i += 10) {
        groups.push(items.slice(i, i + 10));
    }

    if (!groups.length) groups.push([]);

    const style = template.addStyle();

    const container = document.createElement('div');

    container.style.cssText = `
        position:fixed;
        left:0;
        top:0;
        width:744px;
        z-index:-10000;
        background:white;
        overflow:visible;
    `;

    document.body.appendChild(container);

    let offset = 0;

    try {

        for (let i = 0; i < groups.length; i++) {

            const page = template.createPage(
                inv,
                seller,
                groups[i],
                offset,
                i === groups.length - 1,
                i + 1,
                groups.length
            );

            container.replaceChildren(page);

            await document.fonts.ready;

            await Promise.all(
                Array.from(page.querySelectorAll('img'))
                    .map(img => img.decode().catch(() => {}))
            );

            template.fit(page);

            let worker = window.html2pdf()
                .set({
                    margin: [0, 6.5, 0, 6.5],
                    html2canvas: {
                        scale: 3,
                        useCORS: true,
                        backgroundColor: '#ffffff',
                        windowWidth: Math.max(
                            window.innerWidth, 800
                        ),
                        scrollX: 0,
                        scrollY: 0
                    },
                    jsPDF: {
                        unit: 'mm',
                        format: 'a4',
                        orientation: 'portrait'
                    },
                    pagebreak: {
                        mode: []
                    }
                })
                .from(page)
                .toContainer();

            const capture =
                await worker.get('container');

            Object.assign(capture.style, {
                left: '0px',
                right: 'auto',
                top: '0px',
                margin: '0px'
            });

            const canvas = await worker
                .toCanvas()
                .get('canvas');

            const link = document.createElement('a');

            const filename = inv.invoiceNumber
                .replace(/[\\/]/g, '-');

            const extension = format === 'jpg'
                ? 'jpg' : 'png';

            link.download = filename +
                (groups.length > 1
                    ? '-page-' + (i + 1)
                    : '') +
                '.' + extension;

            link.href = canvas.toDataURL(
                format === 'jpg'
                    ? 'image/jpeg'
                    : 'image/png',
                1
            );

            link.click();

            offset += groups[i].length;
        }

        triggerToast('Invoice image downloaded');

    } catch (error) {

        console.error(error);

        triggerToast('Image download failed');

    } finally {

        container.remove();
        style.remove();

    }
}
// ===========================================
// ADDITIONAL INVOICE DETAILS
// ===========================================

let invoiceSignatureData = '';

function renderAdditionalInvoiceDetails() {

    const root = document.getElementById(
        'invoice-additional-details'
    );

    if (!root) return;

    invoiceSignatureData = '';

    const fieldClass = `
        w-full px-3 py-2 rounded-lg
        bg-surface-container-low
        border border-outline-variant/30
        text-sm outline-none
    `;

    const buttonClass = `
        px-3 py-2 rounded-lg
        border border-outline-variant/30
        text-xs font-semibold
        bg-surface-container-lowest
    `;

    const field = (id, label, type = 'text') => `
        <div>
            <label class="block text-xs font-semibold mb-2">
                ${label}
            </label>

            <input
                id="${id}"
                type="${type}"
                placeholder="${label}"
                class="${fieldClass}"
            >
        </div>
    `;

    const section = (title, icon, content) => `
        <details open
            class="bg-surface-container-lowest
                   rounded-xl border
                   border-outline-variant/30
                   overflow-hidden">

            <summary class="px-4 py-3
                            bg-surface-container-low
                            font-bold text-sm
                            cursor-pointer">

                <span class="material-symbols-outlined
                             align-middle mr-2">
                    ${icon}
                </span>

                ${title}
            </summary>

            <div class="p-4 space-y-4">
                ${content}
            </div>

        </details>
    `;

    root.className = 'space-y-4';

    root.innerHTML = `

        <div class="grid grid-cols-1">

            ${section(
                'TRANSPORTATION DETAILS',
                'local_shipping',
                `
                <div>
                    <label class="block text-xs font-semibold mb-2">
                        Transportation Mode
                    </label>

                    <div class="flex flex-wrap gap-2">

                        ${[
                            'Road',
                            'Rail',
                            'Air',
                            'Ship/Road Cum Ship',
                            'Not Applicable'
                        ].map(mode => `
                            <label class="cursor-pointer">

                                <input
                                    type="radio"
                                    name="invoice-transport-mode"
                                    value="${mode}"
                                    class="peer sr-only"
                                    ${mode === 'Road'
                                        ? 'checked' : ''}
                                >

                                <span class="inline-block
                                    px-3 py-2 rounded-full
                                    border border-outline-variant/30
                                    text-xs
                                    peer-checked:bg-[#C6A45C]
                                    peer-checked:text-black">

                                    ${mode}

                                </span>

                            </label>
                        `).join('')}

                    </div>
                </div>

                <div class="grid grid-cols-1
                            sm:grid-cols-2 gap-4">

                    ${field('inv-lr-number', 'LR Number')}

                    ${field('inv-lr-date', 'LR Date', 'date')}

                    ${field(
                        'create-inv-vehicle-number',
                        'Vehicle Number'
                    )}

                    ${field('inv-distance',
                        'Approximate Distance (km)', 'number')}

                </div>

                <div class="border-t pt-4">

                    <h3 class="font-semibold text-sm mb-3">
                        Transporter Details
                    </h3>

                    <div class="grid grid-cols-1
                                sm:grid-cols-2 gap-4">

                        ${field(
                            'inv-transporter-name',
                            'Transporter Name'
                        )}

                        ${field(
                            'inv-transporter-id',
                            'Transporter ID / GSTIN'
                        )}

                    </div>
                </div>

                <div class="border-t pt-4">

                    <div class="grid grid-cols-1
                                sm:grid-cols-2 gap-4">

                        <div>

                            <label class="block text-xs font-semibold mb-2">
                                Place of Supply
                            </label>

                            <select id="inv-place-of-supply"
                                    class="${fieldClass}"
                                    onchange="refreshInvoiceSupply()">

                                <option value="">
                                    Use Customer's State
                                </option>

                            </select>

                        </div>

                        ${field(
                            'inv-supply-date',
                            'Date of Supply',
                            'date'
                        )}

                    </div>

                    <label class="block text-xs font-semibold mt-4 mb-2">
                        Supply Type
                    </label>

                    <div class="flex flex-wrap gap-2">

                        ${[
                            'B2B', 'SEZWP', 'SEZWOP',
                            'EXPWP', 'EXPWOP', 'DEXP'
                        ].map(type => `
                            <label class="cursor-pointer">

                                <input
                                    type="radio"
                                    name="invoice-supply-type"
                                    value="${type}"
                                    class="peer sr-only"
                                >

                                <span class="inline-block
                                    px-3 py-2 rounded-full
                                    border border-outline-variant/30
                                    text-xs
                                    peer-checked:bg-[#C6A45C]
                                    peer-checked:text-black">

                                    ${type}

                                </span>
                            </label>
                        `).join('')}

                    </div>

                </div>
                `
            )}

            ${section(
                'OTHER DETAILS',
                'dashboard',
                `
                <div class="grid grid-cols-1
                            sm:grid-cols-2 gap-4">

                    ${field('inv-po-number', 'PO Number')}

                    ${field('inv-po-date', 'PO Date', 'date')}

                    ${field(
                        'inv-challan-number',
                        'Challan Number'
                    )}

                    ${field(
                        'inv-ewaybill-number',
                        'E-Waybill Number'
                    )}

                    ${field(
                        'create-inv-sales-person',
                        'Sales Person'
                    )}

                    ${field(
                        'inv-extra-due-date',
                        'Due Date',
                        'date'
                    )}

                </div>

                <label class="flex items-center gap-2">

                    <input type="checkbox"
                           id="inv-reverse-charge">

                    Reverse Charge Applicable?

                </label>

                <div id="invoice-custom-fields"
                     class="space-y-2">
                </div>

                <button type="button"
                        onclick="addInvoiceCustomField()"
                        class="${buttonClass}">

                    + Add Custom Field

                </button>
                `
            )}

        </div>

        ${section(
            'BANK / PAYMENT DETAILS (OPTIONAL)',
            'account_balance',
            `
            <div class="flex flex-wrap gap-2">

                <select id="invoice-bank-select"
                        onchange="selectInvoiceBank()"
                        class="${fieldClass}">

                    <option value="seller">Company Default Bank</option>
                    <option value="">No Bank Details</option>

                </select>

                <button type="button"
                        onclick="clearInvoiceBank()"
                        class="${buttonClass}">
                    Remove
                </button>

                <button type="button"
                        onclick="newInvoiceBank()"
                        class="${buttonClass}">
                    + Add New Bank Details
                </button>

            </div>

            <div class="grid grid-cols-1
                        sm:grid-cols-2 lg:grid-cols-3 gap-4">

                ${field('inv-bank-name', 'Bank Name')}

                ${field('inv-bank-holder', 'Account Holder')}

                ${field('inv-bank-number', 'Account Number')}

                ${field('inv-bank-ifsc', 'IFSC Code')}

                ${field('inv-bank-branch', 'Branch Name')}

            </div>
            `
        )}

        ${section(
            'TERMS AND CONDITIONS',
            'assignment',
            `
            <div class="flex flex-wrap gap-2">

                <button type="button"
                    onclick="document.getElementById(
                        'inv-extra-terms').value = ''"
                    class="${buttonClass}">

                    Remove

                </button>

                <button type="button"
                    onclick="document.getElementById(
                        'inv-extra-terms').value =
                        getGSTPreferences().invoiceTerms || ''"
                    class="${buttonClass}">

                    Select Default Terms

                </button>

                <button type="button"
                    onclick="document.getElementById(
                        'inv-extra-terms').focus()"
                    class="${buttonClass}">

                    + Add / Edit Terms

                </button>

            </div>

            <textarea
                id="inv-extra-terms"
                rows="3"
                class="${fieldClass}"
                placeholder="Enter terms and conditions">
            </textarea>
            `
        )}

        ${section(
            'NOTES',
            'edit_note',
            `
            <button type="button"
                onclick="document.getElementById(
                    'inv-notes').focus()"
                class="${buttonClass}">

                + Add New Note

            </button>

            <textarea
                id="inv-notes"
                rows="3"
                placeholder="Enter invoice notes"
                class="${fieldClass}">
            </textarea>
            `
        )}

        ${section(
            'SIGNATURE AND STAMP',
            'draw',
            `
            <label class="flex items-center gap-2">

                <input type="checkbox"
                       id="inv-signature-enabled"
                       onchange="document.getElementById(
                         'invoice-signature-area').hidden =
                         !this.checked">

                Enable Signature

            </label>

            <div id="invoice-signature-area"
                 class="text-center space-y-3" hidden>

                <p class="text-xs">
                    Certified that the particulars given
                    above are true and correct.
                </p>

                <div class="font-bold">
                    For, <span id="inv-sign-company"></span>
                </div>

                <div class="mx-auto max-w-sm p-6
                            border border-dashed rounded-xl">

                    <img id="inv-signature-preview"
                         class="mx-auto max-h-24
                                object-contain"
                         hidden>

                    <input
                        type="file"
                        id="inv-signature-file"
                        accept="image/png,image/jpeg,image/webp"
                        onchange="loadInvoiceSignature(this)"
                        class="text-xs w-full mt-3">

                    <button type="button"
                            onclick="clearInvoiceSignature()"
                            class="${buttonClass} mt-3">

                        Clear Signature

                    </button>

                </div>

                <p class="text-sm">
                    Authorised Signatory
                </p>

            </div>
            `
        )}
    `;

    populateInvoiceExtraOptions();

    const terms = document.getElementById(
        'create-inv-terms'
    );

    const dueDate = document.getElementById(
        'create-inv-due-date'
    );

    document.getElementById(
        'inv-extra-terms'
    ).value = terms?.value || '';

    document.getElementById(
        'inv-extra-due-date'
    ).value = dueDate?.value || '';

    document.getElementById(
        'inv-sign-company'
    ).textContent =
        window.gstStore.seller.companyName || '';

    if (terms) {
        terms.parentElement.style.display = 'none';
    }

    if (dueDate) {
        const card = dueDate.closest(
            '.bg-surface-container-low'
        );

        if (card) card.style.display = 'none';
    }

    selectInvoiceBank();
}
function populateInvoiceExtraOptions() {

    const states = document.getElementById(
        'inv-place-of-supply'
    );

    [
        ['01', 'Jammu and Kashmir'],
        ['02', 'Himachal Pradesh'],
        ['03', 'Punjab'],
        ['04', 'Chandigarh'],
        ['05', 'Uttarakhand'],
        ['06', 'Haryana'],
        ['07', 'Delhi'],
        ['08', 'Rajasthan'],
        ['09', 'Uttar Pradesh'],
        ['10', 'Bihar'],
        ['11', 'Sikkim'],
        ['12', 'Arunachal Pradesh'],
        ['13', 'Nagaland'],
        ['14', 'Manipur'],
        ['15', 'Mizoram'],
        ['16', 'Tripura'],
        ['17', 'Meghalaya'],
        ['18', 'Assam'],
        ['19', 'West Bengal'],
        ['20', 'Jharkhand'],
        ['21', 'Odisha'],
        ['22', 'Chhattisgarh'],
        ['23', 'Madhya Pradesh'],
        ['24', 'Gujarat'],
        ['26', 'Dadra and Nagar Haveli and Daman and Diu'],
        ['27', 'Maharashtra'],
        ['29', 'Karnataka'],
        ['30', 'Goa'],
        ['31', 'Lakshadweep'],
        ['32', 'Kerala'],
        ['33', 'Tamil Nadu'],
        ['34', 'Puducherry'],
        ['35', 'Andaman and Nicobar Islands'],
        ['36', 'Telangana'],
        ['37', 'Andhra Pradesh'],
        ['38', 'Ladakh']
    ].forEach(([code, name]) => {

        states.add(
            new Option(
                code + ' - ' + name,
                code + ' - ' + name
            )
        );

    });

    const select = document.getElementById(
        'invoice-bank-select'
    );

    (window.gstStore.bankAccounts || [])
        .filter(bank => bank.type === 'BANK')
        .forEach(bank => {

            select.add(
                new Option(bank.name, bank.id)
            );

        });
}


function selectInvoiceBank() {

    const store = window.gstStore;

    const id = document.getElementById(
        'invoice-bank-select'
    ).value;

    if (!id) {
        clearInvoiceBank();
        return;
    }

    const bank = id === 'seller'
        ? store.seller
        : store.bankAccounts.find(b => b.id === id);

    if (!bank) return;

    const fields = {
        'inv-bank-name': bank.bankName || bank.name,
        'inv-bank-holder':
            bank.accountHolder || bank.companyName,
        'inv-bank-number': bank.accountNumber,
        'inv-bank-ifsc': bank.ifsc,
        'inv-bank-branch':
            bank.branch || bank.branchName
    };

    Object.entries(fields).forEach(([id, value]) => {

        document.getElementById(id).value = value || '';

    });
}


function clearInvoiceBank() {

    document.getElementById(
        'invoice-bank-select'
    ).value = '';

    [
        'inv-bank-name',
        'inv-bank-holder',
        'inv-bank-number',
        'inv-bank-ifsc',
        'inv-bank-branch'
    ].forEach(id => {

        document.getElementById(id).value = '';

    });
}


function newInvoiceBank() {

    clearInvoiceBank();

    document.getElementById(
        'inv-bank-name'
    ).focus();
}


function addInvoiceCustomField() {

    const row = document.createElement('div');

    row.className = 'flex gap-2 invoice-custom-row';

    row.innerHTML = `

        <input
            class="custom-label w-full p-2
                   border rounded-lg
                   bg-surface-container-low"
            placeholder="Field Name">

        <input
            class="custom-value w-full p-2
                   border rounded-lg
                   bg-surface-container-low"
            placeholder="Field Value">

        <button type="button"
                onclick="this.parentElement.remove()"
                class="text-red-600 px-2">

            ×

        </button>

    `;

    document.getElementById(
        'invoice-custom-fields'
    ).appendChild(row);
}


function loadInvoiceSignature(input) {

    const file = input.files[0];

    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp']
        .includes(file.type)) {
        triggerToast('Select a valid image');
        input.value = '';
        return;
    }

    if (file.size > 400 * 1024) {
        triggerToast('Use a signature image below 400 KB');
        input.value = '';
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        invoiceSignatureData = event.target.result;

        const preview = document.getElementById(
            'inv-signature-preview'
        );

        preview.src = invoiceSignatureData;
        preview.hidden = false;

    };

    reader.readAsDataURL(file);
}


function clearInvoiceSignature() {

    invoiceSignatureData = '';

    const preview = document.getElementById(
        'inv-signature-preview'
    );

    preview.removeAttribute('src');
    preview.hidden = true;

    document.getElementById(
        'inv-signature-file'
    ).value = '';
}


function getInvoiceSupply(cust) {

    const value = document.getElementById(
        'inv-place-of-supply'
    )?.value;

    if (!value) {
        return {
            code: cust.stateCode,
            name: cust.state
        };
    }

    const match = value.match(/^(\d+)\s*-\s*(.+)$/);

    return match
        ? { code: match[1], name: match[2] }
        : { code: cust.stateCode, name: cust.state };
}


function refreshInvoiceSupply() {

    const customerId = document.getElementById(
        'create-inv-customer'
    ).value;

    const cust = window.gstStore.customers.find(
        c => c.id === customerId
    );

    if (cust) updateSelectedCustomerDisplay(cust);
}
function getAdditionalInvoiceData() {

    const value = id =>
        document.getElementById(id)?.value.trim() || '';

    return {

        vehicleNumber: value('create-inv-vehicle-number'),

        transportMode: document.querySelector(
            'input[name="invoice-transport-mode"]:checked'
        )?.value || '',

        lrNumber: value('inv-lr-number'),
        lrDate: value('inv-lr-date'),
        distance: Number(value('inv-distance') || 0),

        transporterName: value('inv-transporter-name'),
        transporterId: value('inv-transporter-id'),

        supplyDate: value('inv-supply-date'),

        supplyType: document.querySelector(
            'input[name="invoice-supply-type"]:checked'
        )?.value || '',

        poNumber: value('inv-po-number'),
        poDate: value('inv-po-date'),

        challanNumber: value('inv-challan-number'),
        ewaybillNumber: value('inv-ewaybill-number'),

        salesPerson: value('create-inv-sales-person'),

        dueDate: value('inv-extra-due-date'),

        reverseCharge: document.getElementById(
            'inv-reverse-charge'
        )?.checked ? 'Yes' : 'No',

        bankDetails: value('inv-bank-name') ? {

            bankName: value('inv-bank-name'),
            accountName: value('inv-bank-holder'),
            accountNumber: value('inv-bank-number'),
            ifsc: value('inv-bank-ifsc'),
            branch: value('inv-bank-branch')

        } : null,

        terms: value('inv-extra-terms'),

        notes: value('inv-notes'),

        signatureEnabled: document.getElementById(
            'inv-signature-enabled'
        )?.checked || false,

        signatureData: document.getElementById(
            'inv-signature-enabled'
        )?.checked ? invoiceSignatureData : '',

        customFields: Array.from(
            document.querySelectorAll('.invoice-custom-row')
        ).map(row => ({

            name: row.querySelector(
                '.custom-label'
            ).value.trim(),

            value: row.querySelector(
                '.custom-value'
            ).value.trim()

        })).filter(field => field.name)

    };
}
// ==========================================
// SAVED INVOICE WORKSPACE
// ==========================================

function renderSavedInvoiceWorkspace(inv) {

    if (!inv) return;

    const view = document.getElementById(
        'view-invoice-detail'
    );

    const invoiceCard = document.getElementById(
        'invoice-detail-card'
    );

    if (!view || !invoiceCard) return;

    let workspace = document.getElementById(
        'saved-invoice-workspace'
    );

    if (!workspace) {

        workspace = document.createElement('div');

        workspace.id = 'saved-invoice-workspace';

        workspace.className =
            'saved-invoice-workspace';

        workspace.innerHTML = `

            <div class="saved-invoice-preview">

                <div class="saved-copy-tabs no-print">

                    <button type="button"
                            class="saved-copy-tab active"
                            data-copy="Original For Recipient">

                        Original

                    </button>

                    <button type="button"
                            class="saved-copy-tab"
                            data-copy="Duplicate For Transporter">

                        Duplicate

                    </button>

                    <button type="button"
                            class="saved-copy-tab"
                            data-copy="Triplicate For Supplier">

                        Triplicate

                    </button>

                </div>

                <div id="saved-invoice-paper"
                     class="saved-invoice-paper">

                </div>

            </div>

            <div id="saved-invoice-actions"
                 class="saved-invoice-actions no-print">

            </div>
        `;

        const quickActions = document.getElementById(
            'quick-actions-bar'
        );

        if (quickActions &&
            quickActions.parentElement === view) {

            quickActions.after(workspace);

        } else {

            view.appendChild(workspace);

        }
    }

    const quickActions = document.getElementById(
        'quick-actions-bar'
    );

    if (quickActions) {
        quickActions.style.display = 'none';
    }

    const paper = document.getElementById(
        'saved-invoice-paper'
    );

    // Move the existing invoice without deleting its IDs.

    paper.appendChild(invoiceCard);

    let selectedInvoice = {
        ...inv,
        docCategory: 'Original For Recipient'
    };

    const commonTemplateAvailable =

        typeof renderCommonInvoicePreview === 'function' &&
        !!window.GSTInvoicePDF;

    function updatePreview() {

        if (commonTemplateAvailable) {

            renderCommonInvoicePreview(
                selectedInvoice
            );

            const preview = document.getElementById(
                'common-invoice-preview'
            );

            if (preview) {

                paper.appendChild(preview);

                preview.style.padding = '0';

            }

        } else {

            invoiceCard.style.display = 'flex';

        }
    }

    workspace.querySelectorAll(
        '.saved-copy-tab'
    ).forEach(button => {

        button.disabled =
            !commonTemplateAvailable &&
            button.dataset.copy !==
                'Original For Recipient';

        button.classList.toggle(
            'active',
            button.dataset.copy ===
                selectedInvoice.docCategory
        );

        button.onclick = function () {

            selectedInvoice = {
                ...inv,
                docCategory: this.dataset.copy
            };

            workspace.querySelectorAll(
                '.saved-copy-tab'
            ).forEach(tab => {

                tab.classList.remove('active');

            });

            this.classList.add('active');

            updatePreview();

        };
    });

    updatePreview();

    const actions = document.getElementById(
        'saved-invoice-actions'
    );

    actions.innerHTML = `

        <div class="grid grid-cols-2 gap-2">

            <button id="saved-action-print"
                    class="saved-action-btn flex-col">

                <span class="material-symbols-outlined">
                    print
                </span>

                Print

            </button>

            <button id="saved-action-download"
                    class="saved-action-btn flex-col">

                <span class="material-symbols-outlined">
                    download
                </span>

                Download PDF

            </button>

        </div>

        <button id="saved-action-payment"
                class="saved-action-btn
                       saved-action-primary">

            <span class="material-symbols-outlined">
                currency_rupee
            </span>

            Record Payment

        </button>

        <button id="saved-action-eway"
                class="saved-action-btn
                       saved-action-dark">

            <span class="material-symbols-outlined">
                local_shipping
            </span>

            E-Waybill

        </button>

        <button id="saved-action-challan"
                class="saved-action-btn">

            <span class="material-symbols-outlined">
                inventory_2
            </span>

            Delivery Challan

        </button>

        <button id="saved-action-credit"
                class="saved-action-btn">

            <span class="material-symbols-outlined">
                receipt_long
            </span>

            Convert to Credit Note

        </button>

        <button id="saved-action-duplicate"
                class="saved-action-btn">

            <span class="material-symbols-outlined">
                content_copy
            </span>

            Duplicate Invoice

        </button>

        <button id="saved-action-reminder"
                class="saved-action-btn">

            <span class="material-symbols-outlined">
                notifications
            </span>

            Payment Reminder

        </button>

        <button id="saved-action-whatsapp"
                class="saved-action-btn">

            <span class="material-symbols-outlined">
                chat
            </span>

            Share via WhatsApp

        </button>

    `;

    document.getElementById(
        'saved-action-print'
    ).onclick = () => window.print();

    document.getElementById(
        'saved-action-download'
    ).onclick = async () => {

        try {

            if (commonTemplateAvailable) {

                await window.GSTInvoicePDF.download(
                    selectedInvoice
                );

            } else {

                await downloadWhatsAppInvoicePdf(inv);

            }

        } catch (error) {

            console.error(error);
            triggerToast('Invoice download failed');

        }
    };

    const payment = document.getElementById(
        'saved-action-payment'
    );

    payment.disabled =
        Number(inv.dueAmount ?? inv.grandTotal) <= 0;

    payment.onclick = () =>
        openPaymentModal(inv.id);

    document.getElementById(
        'saved-action-eway'
    ).onclick = () =>
        openEWayModal(inv.id);

    document.getElementById(
        'saved-action-credit'
    ).onclick = () =>
        openCreditNoteModal(inv.id);

    document.getElementById(
        'saved-action-duplicate'
    ).onclick = () =>
        duplicateInvoice(inv.id);

    document.getElementById(
        'saved-action-reminder'
    ).onclick = () =>
        openWhatsAppModal(inv.id);

    document.getElementById(
        'saved-action-whatsapp'
    ).onclick = () =>
        openWhatsAppModal(inv.id);

    document.getElementById(
        'saved-action-challan'
    ).onclick = () => {

        navigateTo('create-delivery-challan', {

            buyer: {
                id: inv.customerId
            },

            transportMode:
                inv.transportMode || 'Road',

            items: (inv.items || []).map(item => ({

                name: item.name,
                hsn: item.hsn,
                qty: item.quantity,
                unit: item.unit,
                price: item.rate,
                taxType: item.taxType || 'Exclusive',
                discount: item.discountPercent || 0,
                taxableValue: item.taxableAmount,
                gstRate: item.gstRate || 0,
                totalAmt: item.total

            }))

        });

    };
}
function addExportCustomField() {

    const container = document.getElementById(
        'export-custom-fields'
    );

    const row = document.createElement('div');

    row.className =
        'grid grid-cols-1 md:grid-cols-2 gap-3';

    row.innerHTML = `
        <input type="text"
            placeholder="Field Name"
            class="export-field-name w-full p-3
                   rounded-lg border
                   border-outline-variant/40
                   bg-surface-container-low">

        <input type="text"
            placeholder="Field Value"
            class="export-field-value w-full p-3
                   rounded-lg border
                   border-outline-variant/40
                   bg-surface-container-low">
    `;

    container.appendChild(row);
}
function openExportInvoice() {

    navigateTo('create');

    const radio = document.querySelector(
        'input[name="create-doc-type"][value="export-invoice"]'
    );

    if (radio) {
        radio.checked = true;
        handleDocTypeChange('export-invoice');
    }
}