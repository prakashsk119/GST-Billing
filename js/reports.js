// ==========================================
// GST BILLING REPORTS CONTROLLER
// ==========================================

const GST_REPORTS = [

    // SALES & PURCHASES

    ['product-sales', 'Product Wise Sales Report',
        'shopping_cart', 'Sales & Purchases'],

    ['product-purchase', 'Product Wise Purchase Report',
        'inventory_2', 'Sales & Purchases'],

    ['party-sales', 'Party Wise Sales Report',
        'groups', 'Sales & Purchases'],

    ['party-purchase', 'Party Wise Purchase Report',
        'local_shipping', 'Sales & Purchases'],

    ['invoice-details', 'Invoice Details Report',
        'receipt_long', 'Sales & Purchases'],

    ['party-invoices', 'Partywise Invoice Details',
        'person_search', 'Sales & Purchases'],

    ['purchase-details', 'Purchase Details Report',
        'shopping_bag', 'Sales & Purchases'],

    // GST & TAX

    ['gst-sales', 'GST Sales Report',
        'calculate', 'GST & Tax'],

    ['gst-purchase', 'GST Purchase Report',
        'calculate', 'GST & Tax'],

    ['rcm', 'RCM Liability Report',
        'account_balance', 'GST & Tax'],

    ['gstr1', 'GSTR-1',
        'assignment', 'GST & Tax'],

    ['gstr2', 'GSTR-2',
        'assignment', 'GST & Tax'],

    ['gstr-filing', 'GSTR Filing Report',
        'verified', 'GST & Tax'],

    ['hsn-sales', 'HSN Sales Report',
        'qr_code', 'GST & Tax'],

    ['tds-payable', 'TDS Summary Payable',
        'payments', 'GST & Tax'],

    ['tds-receivable', 'TDS Summary Receivable',
        'price_check', 'GST & Tax'],

    // INVENTORY & DOCUMENTS

    ['stock', 'Current Stock Report',
        'inventory', 'Inventory & Documents'],

    ['challan', 'Delivery Challan Report',
        'local_shipping', 'Inventory & Documents'],

    ['challan-details', 'Delivery Challan Details Report',
        'list_alt', 'Inventory & Documents'],

    ['bulk-export', 'Bulk Export',
        'file_download', 'Inventory & Documents'],

    ['audit', 'Audit Trail',
        'history', 'Inventory & Documents'],

    ['documents', 'Document Wise Reports',
        'description', 'Inventory & Documents'],

    // ACCOUNTING

    ['aging', 'Aging Report',
        'schedule', 'Accounting & Finance'],

    ['trial-balance', 'Trial Balance',
        'balance', 'Accounting & Finance'],

    ['balance-sheet', 'Balance Sheet',
        'account_balance', 'Accounting & Finance'],

    ['profit-loss', 'Profit and Loss Report',
        'monitoring', 'Accounting & Finance']

];
const GST_REPORT_ICONS = {
    'product-sales': ['🛒', '#E5E9D7'],
    'product-purchase': ['📦', '#D9E7F2'],
    'party-sales': ['👨‍💼', '#E8DCCF'],
    'party-purchase': ['🤝', '#DCE5F2'],
    'gst-sales': ['📈', '#F3E6C8'],
    'gst-purchase': ['📊', '#DAE9F2'],
    'rcm': ['🧾', '#E0DCEF'],
    'gstr1': ['📋', '#D4EBDD'],
    'gstr2': ['🗂️', '#D9E5F7'],
    'gstr-filing': ['✅', '#F1DFCB'],
    'hsn-sales': ['📑', '#DBE4F6'],
    'challan': ['🚚', '#E1DEF1'],
    'bulk-export': ['📤', '#E9DCF4'],
    'invoice-details': ['📄', '#D0EEEE'],
    'party-invoices': ['👥', '#E8DCCF'],
    'purchase-details': ['📦', '#F5DDCC'],
    'tds-payable': ['💳', '#D9EAF8'],
    'tds-receivable': ['💰', '#D6EFDF'],
    'stock': ['📦', '#FCEDBC'],
    'challan-details': ['📝', '#E3E9EE'],
    'audit': ['🕒', '#D5E5F3'],
    'aging': ['⏳', '#D1EEEE'],
    'trial-balance': ['⚖️', '#F9EDB8'],
    'balance-sheet': ['🏦', '#E6E8F7'],
    'profit-loss': ['💹', '#F6E4BC'],
    'documents': ['📚', '#DDE6EF']
};

let activeGSTReport = null;

let currentGSTReportData = {
    headers: [],
    rows: []
};
function initGSTReports() {

    const section = document.getElementById('view-reports');

    const workspace = document.querySelector(
        '#main-workspace main'
    );

    if (!section || !workspace) return;

    if (section.parentElement !== workspace) {
        workspace.appendChild(section);
    }

    closeGSTReport();

    document.getElementById('report-search').value = '';

    renderReportCards();
}


function renderReportCards(search = '') {

    const container = document.getElementById('reports-grid');

    if (!container) return;

    const imageBase = 'assets/report-icons/';

    const reportImages = {
        'product-sales': ['shop', '#788B70'],
        'product-purchase': ['package', '#68859C'],
        'party-sales': ['business_contact', '#8B7561'],
        'party-purchase': ['collaboration', '#69849B'],
        'gst-sales': ['sales_performance', '#A98B5D'],
        'gst-purchase': ['statistics', '#637F91'],
        'rcm': ['debt', '#627E91'],
        'gstr1': ['survey', '#46866B'],
        'gstr2': ['todo_list', '#405C88'],
        'gstr-filing': ['approval', '#AE8055'],
        'hsn-sales': ['fine_print', '#526FA4'],
        'challan': ['shipped', '#686887'],
        'bulk-export': ['download', '#80629A'],
        'invoice-details': ['document', '#269F9B'],
        'party-invoices': ['business_contact', '#8B7561'],
        'purchase-details': ['package', '#BC886F'],
        'tds-payable': ['money_transfer', '#658FAE'],
        'tds-receivable': ['paid', '#4A968C'],
        'stock': ['inspection', '#BCA05A'],
        'challan-details': ['in_transit', '#789481'],
        'audit': ['rules', '#687F95'],
        'aging': ['overtime', '#269F9B'],
        'trial-balance': ['statistics', '#AB9560'],
        'balance-sheet': ['survey', '#697D96'],
        'profit-loss': ['currency_exchange', '#AE8954'],
        'documents': ['opened_folder', '#607D8B']
    };

    const query = search.toLowerCase().trim();

    const categories = [...new Set(
        GST_REPORTS.map(report => report[3])
    )];

    container.innerHTML = categories.map(category => {

        const reports = GST_REPORTS.filter(report =>

            report[3] === category &&
            (
                report[1].toLowerCase().includes(query) ||
                category.toLowerCase().includes(query)
            )
        );

        if (!reports.length) return '';

        return `

            <div class="report-category">

                <h2>${category}</h2>

                <div class="report-card-grid">

                    ${reports.map(report => {

                        const icon = reportImages[report[0]] ||
                                     ['document', '#C6A45E'];

                        return `

                            <button type="button"
                                    class="gst-report-card"
                                    onclick="openGSTReport('${report[0]}')"
                                    style="
                                        display:flex;
                                        flex-direction:column;
                                        align-items:center;
                                        justify-content:center;
                                        text-align:center;
                                        min-height:210px;
                                        padding:20px;
                                    ">

                                <div style="
                                    width:120px;
                                    height:120px;
                                    border-radius:50%;
                                    background:${icon[1]};
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    margin-bottom:16px;
                                ">

                                    <img
                                        src="${imageBase}${icon[0]}.svg"
                                        alt=""
                                        style="
                                            display:block;
                                            width:78px;
                                            height:78px;
                                            object-fit:contain;
                                        "
                                    >

                                </div>

                                <h3>${report[1]}</h3>

                            </button>

                        `;

                    }).join('')}

                </div>

            </div>

        `;

    }).join('');

    if (!container.innerHTML.trim()) {

        container.textContent = 'No matching reports found.';
    }
}


function openGSTReport(id) {

    const report = GST_REPORTS.find(item => item[0] === id);

    if (!report) return;

    activeGSTReport = id;

    document.getElementById('reports-grid')
        .classList.add('hidden');

    document.getElementById('report-details')
        .classList.remove('hidden');

    document.getElementById('report-title')
        .textContent = report[1];

    document.getElementById('report-from').value = '';
    document.getElementById('report-to').value = '';

    generateGSTReport();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}


function closeGSTReport() {

    activeGSTReport = null;

    document.getElementById('reports-grid')
        ?.classList.remove('hidden');

    document.getElementById('report-details')
        ?.classList.add('hidden');

    window.scrollTo({ top: 0, behavior: 'instant' });
}
// ==========================================
// REPORT HELPER FUNCTIONS
// ==========================================

function reportNumber(value) {

    if (value === undefined || value === null || value === '') {
        return '';
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? Math.round(number * 100) / 100
        : '';
}


function reportSum(records, field) {

    const values = records.map(record =>
        reportNumber(record[field])
    );

    if (values.some(value => value === '')) {
        return '';
    }

    return reportNumber(
        values.reduce((sum, value) => sum + value, 0)
    );
}


function reportDateFilter(records, dateField, from, to) {

    return (records || []).filter(record => {

        const date = String(
            record[dateField] || ''
        ).substring(0, 10);

        if ((from || to) && !date) return false;

        return (!from || date >= from) &&
               (!to || date <= to);
    });
}


function reportGroup(records, keyFunction) {

    const groups = new Map();

    records.forEach(record => {

        const key = keyFunction(record);

        if (!groups.has(key)) {
            groups.set(key, []);
        }

        groups.get(key).push(record);
    });

    return [...groups.entries()];
}


function reportResult(headers, rows, note = '') {

    return { headers, rows, note };
}


// ==========================================
// REPORT DATA ENGINE
// ==========================================

function buildGSTReport(id, from, to) {

    const store = window.gstStore;

    const invoices = reportDateFilter(
        store.invoices,
        'issueDate',
        from,
        to
    ).filter(invoice =>

        !['DRAFT', 'CANCELLED', 'CANCELED', 'VOID']
            .includes(String(invoice.status).toUpperCase())
    );

    const purchases = reportDateFilter(
        store.purchases,
        'date',
        from,
        to
    );

    const challans = reportDateFilter(
        store.deliveryChallans,
        'date',
        from,
        to
    );

    const itemRows = invoices.flatMap(invoice =>
        (invoice.items || []).map(item => ({
            ...item,
            invoiceNumber: invoice.invoiceNumber,
            customerName: invoice.customerName,
            issueDate: invoice.issueDate
        }))
    );


    switch (id) {

        // PRODUCT WISE SALES

        case 'product-sales':

            return reportResult(

                ['Product', 'HSN/SAC', 'Unit',
                 'Quantity', 'Taxable Value (₹)', 'Total (₹)'],

                reportGroup(
                    itemRows,
                    item => JSON.stringify([
                        item.name, item.hsn, item.unit
                    ])
                ).map(([key, items]) => [

                    items[0].name,
                    items[0].hsn,
                    items[0].unit,
                    reportSum(items, 'quantity'),
                    reportSum(items, 'taxableAmount'),
                    reportSum(items, 'total')

                ])
            );


        // PARTY WISE SALES

        case 'party-sales':

            return reportResult(

                ['Customer', 'GSTIN', 'Invoices',
                 'Taxable Value (₹)', 'Total Sales (₹)'],

                reportGroup(
                    invoices,
                    invoice => invoice.customerId ||
                               invoice.customerGstin ||
                               invoice.customerName
                ).map(([key, records]) => [

                    records[0].customerName,
                    records[0].customerGstin,
                    records.length,
                    reportSum(records, 'taxableSubtotal'),
                    reportSum(records, 'grandTotal')

                ])
            );


        // PARTY WISE PURCHASES

        case 'party-purchase':

            return reportResult(

                ['Supplier', 'GSTIN', 'Bills',
                 'Purchase Amount (₹)', 'Recorded ITC (₹)'],

                reportGroup(
                    purchases,
                    purchase => purchase.gstin || purchase.vendor
                ).map(([key, records]) => [

                    records[0].vendor,
                    records[0].gstin,
                    records.length,
                    reportSum(records, 'amount'),
                    reportSum(records, 'itc')

                ])
            );


        // INVOICE DETAILS

        case 'invoice-details':
        case 'party-invoices':

            const sortedInvoices = [...invoices].sort((a, b) =>

                id === 'party-invoices'
                    ? String(a.customerName).localeCompare(
                        String(b.customerName)
                      )
                    : String(a.issueDate).localeCompare(
                        String(b.issueDate)
                      )
            );

            return reportResult(

                ['Invoice No', 'Date', 'Customer',
                 'GSTIN', 'Total (₹)', 'Paid (₹)',
                 'Due (₹)', 'Status'],

                sortedInvoices.map(invoice => [

                    invoice.invoiceNumber,
                    invoice.issueDate,
                    invoice.customerName,
                    invoice.customerGstin,
                    reportNumber(invoice.grandTotal),
                    reportNumber(invoice.paidAmount),
                    reportNumber(invoice.dueAmount),
                    invoice.status

                ])
            );


        // GST SALES & GSTR-1 WORKSHEET

        case 'gst-sales':
        case 'gstr1':

            return reportResult(

                ['Invoice No', 'Date', 'Customer', 'GSTIN',
                 'Place of Supply', 'Taxable Value (₹)',
                 'CGST (₹)', 'SGST (₹)', 'IGST (₹)',
                 'Invoice Total (₹)'],

                invoices.map(invoice => [

                    invoice.invoiceNumber,
                    invoice.issueDate,
                    invoice.customerName,
                    invoice.customerGstin,
                    invoice.placeOfSupply,
                    reportNumber(invoice.taxableSubtotal),
                    reportNumber(invoice.cgstTotal),
                    reportNumber(invoice.sgstTotal),
                    reportNumber(invoice.igstTotal),
                    reportNumber(invoice.grandTotal)

                ]),

                'Internal GST worksheet based on saved invoices. ' +
                'Verify before filing. Not a portal-ready return.'
            );


        // PURCHASE REPORTS

        case 'gst-purchase':
        case 'purchase-details':
        case 'gstr2':

            return reportResult(

                ['Bill No', 'Date', 'Supplier', 'GSTIN',
                 'Purchase Amount (₹)', 'Recorded ITC (₹)',
                 'Status'],

                purchases.map(purchase => [

                    purchase.billNo,
                    purchase.date,
                    purchase.vendor,
                    purchase.gstin,
                    reportNumber(purchase.amount),
                    reportNumber(purchase.itc),
                    purchase.status

                ]),

                'Based on local purchase records. ' +
                'Not reconciled against the GST portal.'
            );


        // HSN SALES

        case 'hsn-sales':

            return reportResult(

                ['HSN/SAC', 'Unit', 'GST Rate (%)',
                 'Quantity', 'Taxable Value (₹)', 'Total (₹)'],

                reportGroup(
                    itemRows,
                    item => JSON.stringify([
                        item.hsn, item.unit, item.gstRate
                    ])
                ).map(([key, items]) => [

                    items[0].hsn,
                    items[0].unit,
                    items[0].gstRate,
                    reportSum(items, 'quantity'),
                    reportSum(items, 'taxableAmount'),
                    reportSum(items, 'total')

                ])
            );


        // DELIVERY CHALLAN REPORT

        case 'challan':

            return reportResult(

                ['Challan No', 'Date', 'Customer',
                 'Direction', 'Type', 'Total (₹)', 'Status'],

                challans.map(challan => [

                    challan.challanNumber,
                    challan.date,
                    challan.customerName,
                    challan.direction,
                    challan.challanType,
                    reportNumber(challan.grandTotal),
                    challan.status

                ])
            );


        // DELIVERY CHALLAN DETAILS

        case 'challan-details':

            return reportResult(

                ['Challan No', 'Date', 'Customer',
                 'Product', 'HSN', 'Quantity',
                 'Unit', 'Total (₹)'],

                challans.flatMap(challan =>

                    (challan.items || []).map(item => [

                        challan.challanNumber,
                        challan.date,
                        challan.customerName,
                        item.name,
                        item.hsn,
                        item.quantity,
                        item.unit,
                        reportNumber(item.total)

                    ])
                )
            );


        // TDS RECEIVABLE

        case 'tds-receivable':

            const tds = reportDateFilter(
                store.tdsVouchers,
                'date',
                from,
                to
            );

            return reportResult(

                ['Voucher No', 'Date', 'Customer',
                 'TDS Section', 'TDS Rate (%)',
                 'TDS Recorded (₹)', 'Status'],

                tds.map(voucher => [

                    voucher.voucherNumber,
                    voucher.date,
                    voucher.customerName,
                    voucher.tdsSection,
                    voucher.tdsRate,
                    reportNumber(voucher.amount),
                    voucher.status

                ]),

                'Recorded customer TDS vouchers, ' +
                'not verified against tax statements.'
            );


        // AGING REPORT

        case 'aging':

            const today = new Date();

            today.setHours(0, 0, 0, 0);

            return reportResult(

                ['Invoice No', 'Customer', 'Due Date',
                 'Pending Amount (₹)', 'Overdue Days',
                 'Aging Bucket'],

                invoices.filter(invoice =>

                    invoice.dueAmount !== undefined &&
                    Number(invoice.dueAmount) > 0

                ).map(invoice => {

                    const dueDate = new Date(
                        `${invoice.dueDate}T00:00:00`
                    );

                    if (Number.isNaN(dueDate.getTime())) {

                        return [
                            invoice.invoiceNumber,
                            invoice.customerName,
                            invoice.dueDate,
                            reportNumber(invoice.dueAmount),
                            '',
                            'Unknown due date'
                        ];
                    }

                    const days = Math.max(
                        0,
                        Math.floor(
                            (today - dueDate) / 86400000
                        )
                    );

                    const bucket =
                        days === 0 ? 'Not overdue' :
                        days <= 30 ? '1–30 days' :
                        days <= 60 ? '31–60 days' :
                        days <= 90 ? '61–90 days' :
                        '90+ days';

                    return [

                        invoice.invoiceNumber,
                        invoice.customerName,
                        invoice.dueDate,
                        reportNumber(invoice.dueAmount),
                        days,
                        bucket

                    ];
                }),

                'Current outstanding amounts. Date filters ' +
                'apply to invoice issue dates, not historical balances.'
            );


        // DOCUMENT WISE REPORT AND BULK EXPORT

        case 'documents':
        case 'bulk-export':

            const sources = [

                ['Invoice', 'invoices',
                 'invoiceNumber', 'issueDate', 'grandTotal'],

                ['Quotation', 'quotations',
                 'quotationNumber', 'date', 'grandTotal'],

                ['Purchase', 'purchases',
                 'billNo', 'date', 'amount'],

                ['Payment Receipt', 'paymentReceipts',
                 'receiptNumber', 'date', 'amount'],

                ['Refund Voucher', 'refundVouchers',
                 'voucherNumber', 'date', 'amount'],

                ['TDS Voucher', 'tdsVouchers',
                 'voucherNumber', 'date', 'amount'],

                ['Proforma Invoice', 'proformaInvoices',
                 'proformaNumber', 'date', 'grandTotal'],

                ['Delivery Challan', 'deliveryChallans',
                 'challanNumber', 'date', 'grandTotal'],

                ['e-Waybill', 'ewaybills',
                 'ewbNumber', 'date', 'totalValue']

            ];

            return reportResult(

                ['Document Type', 'Document No',
                 'Date', 'Party', 'Amount (₹)', 'Status'],

                sources.flatMap(([
                    type, key, numberField, dateField, amountField
                ]) =>

                    reportDateFilter(
                        store[key],
                        dateField,
                        from,
                        to
                    ).map(record => [

                        type,
                        record[numberField],
                        record[dateField],
                        record.customerName ||
                        record.vendor ||
                        record.toTradeName || '',
                        reportNumber(record[amountField]),
                        record.status

                    ])
                ),

                'Combined document register. Amounts from ' +
                'different document types must not be summed as sales.'
            );


        // REPORTS REQUIRING ADDITIONAL DATA

        default:

            const pendingReports = {

                'product-purchase':
                    'Purchase item quantities and product details are required.',

                'rcm':
                    'Purchase-side reverse charge and liability records are required.',

                'gstr-filing':
                    'GST portal filing status and acknowledgements are required.',

                'tds-payable':
                    'Supplier TDS deduction and payment records are required.',

                'stock':
                    'Opening stock, inward and outward stock movements are required.',

                'audit':
                    'Server-side audit logging is required.',

                'trial-balance':
                    'A complete double-entry general ledger is required.',

                'balance-sheet':
                    'Asset, liability, equity and ledger balances are required.',

                'profit-loss':
                    'Income, expenses, inventory costs and accounting journals are required.'

            };

            return reportResult(
                [],
                [],
                pendingReports[id] || 'Report not configured.'
            );
    }
}
function generateGSTReport() {

    if (!activeGSTReport) return;

    const from = document.getElementById('report-from').value;
    const to = document.getElementById('report-to').value;

    const head = document.getElementById('gst-report-head');
    const body = document.getElementById('gst-report-body');
    const message = document.getElementById('report-message');

    head.innerHTML = '';
    body.innerHTML = '';

    currentGSTReportData = {
        headers: [],
        rows: []
    };

    if (from && to && from > to) {

        message.textContent =
            'From Date must be before or equal to To Date.';

        return;
    }

    try {

        const result = buildGSTReport(
            activeGSTReport,
            from,
            to
        );

        currentGSTReportData = result;

        message.textContent = result.note || '';

        // Header

        if (result.headers.length) {

            const tr = document.createElement('tr');

            result.headers.forEach(header => {

                const th = document.createElement('th');

                th.textContent = header;

                tr.appendChild(th);
            });

            head.appendChild(tr);
        }

        // Report Rows

        result.rows.forEach(record => {

            const tr = document.createElement('tr');

            record.forEach(value => {

                const td = document.createElement('td');

                td.textContent = value ?? '';

                tr.appendChild(td);
            });

            body.appendChild(tr);
        });

        if (result.headers.length && !result.rows.length) {

            message.textContent =
                'No records found for the selected dates. ' +
                (result.note || '');

        } else if (result.rows.length) {

            message.textContent =
                `${result.rows.length} records found. ` +
                (result.note || '');
        }

    } catch (error) {

        console.error('Report generation failed:', error);

        message.textContent =
            'Unable to generate the report.';
    }
}


// ==========================================
// DOWNLOAD REPORT AS CSV
// ==========================================

function downloadGSTReport() {

    const { headers, rows } = currentGSTReportData;

    if (!headers.length || !rows.length) {

        triggerToast('No report data available to download');
        return;
    }

    const escapeCSV = value => {

        let text = String(value ?? '');

        // Prevent spreadsheet formula injection
        if (
            typeof value !== 'number' &&
            /^[\s]*[=+\-@]/.test(text)
        ) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';
    };

    const csv = [headers, ...rows]

        .map(row => row.map(escapeCSV).join(','))

        .join('\r\n');

    const blob = new Blob(

        ['\uFEFF', csv],

        { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download = `${activeGSTReport}-report.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    triggerToast('Report export started');
}