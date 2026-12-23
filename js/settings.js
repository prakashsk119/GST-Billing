// ==========================================
// GST BILLING - SETTINGS CONTROLLER
// ==========================================

const GST_SETTINGS_MENU = [
    {
        id: 'business',
        icon: 'business',
        title: 'Business Profile',
        description: 'Company details, GSTIN and business address'
    },
    {
        id: 'invoice',
        icon: 'receipt_long',
        title: 'Invoice Settings',
        description: 'Payment terms and invoice preferences'
    },
    {
        id: 'banking',
        icon: 'account_balance',
        title: 'Bank & Payment',
        description: 'Manage bank accounts and payments'
    },
    {
        id: 'tax',
        icon: 'calculate',
        title: 'GST & Tax Settings',
        description: 'GST registration and tax information'
    },
    {
        id: 'users',
        icon: 'group',
        title: 'Users & Permissions',
        description: 'Employee access and user roles'
    },
    {
        id: 'financial',
        icon: 'calendar_month',
        title: 'Financial Year',
        description: 'Manage your accounting period'
    },
    {
        id: 'appearance',
        icon: 'palette',
        title: 'Appearance',
        description: 'Customize your application theme'
    },
    {
        id: 'notifications',
        icon: 'notifications',
        title: 'Notifications',
        description: 'View business notifications and alerts'
    },
    {
        id: 'security',
        icon: 'shield',
        title: 'Account & Security',
        description: 'Manage your login and account access'
    },
    {
        id: 'backup',
        icon: 'database',
        title: 'Data & Backup',
        description: 'Database and backup management'
    },
    {
        id: 'integrations',
        icon: 'extension',
        title: 'Integrations',
        description: 'External services and e-Waybill'
    },
    {
        id: 'activity',
        icon: 'history',
        title: 'Activity Logs',
        description: 'Track user and application activity'
    }
];


// ==========================================
// SETTINGS DASHBOARD
// ==========================================

function initGSTSettings() {

    const grid = document.getElementById('settings-grid');

    if (!grid) return;

    grid.innerHTML = GST_SETTINGS_MENU.map(item => `
        <button type="button"
                class="settings-card"
                onclick="openGSTSetting('${item.id}')">

            <div class="settings-card-top">

                <div class="settings-card-icon">
                    <span class="material-symbols-outlined">
                        ${item.icon}
                    </span>
                </div>

                <span class="material-symbols-outlined
                             settings-card-arrow">
                    chevron_right
                </span>

            </div>

            <h3>${item.title}</h3>
            <p>${item.description}</p>

        </button>
    `).join('');

    closeSettingsPanel();
}


function closeSettingsPanel() {

    document.getElementById('settings-content')
        .classList.add('hidden');

    document.getElementById('settings-grid')
        .classList.remove('hidden');

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ==========================================
// OPEN INDIVIDUAL SETTINGS
// ==========================================

function openGSTSetting(id) {

    const item = GST_SETTINGS_MENU.find(x => x.id === id);

    if (!item) return;

    document.getElementById('settings-grid')
        .classList.add('hidden');

    document.getElementById('settings-content')
        .classList.remove('hidden');

    document.getElementById('settings-panel-title')
        .textContent = item.title;

    const body = document.getElementById('settings-panel-body');

    body.innerHTML = '';

    switch (id) {

        case 'business':
            renderBusinessSettings(body);
            break;

        case 'invoice':
            renderInvoiceSettings(body);
            break;

        case 'banking':
            renderBankSettings(body);
            break;

        case 'tax':
            renderTaxSettings(body);
            break;

        case 'users':
            renderUserSettings(body);
            break;

        case 'financial':
            renderFinancialYearSettings(body);
            break;

        case 'appearance':
            renderAppearanceSettings(body);
            break;

        case 'notifications':
            renderNotificationSettings(body);
            break;

        case 'security':
            renderSecuritySettings(body);
            break;

        case 'backup':
            renderBackupSettings(body);
            break;

        case 'integrations':
            renderIntegrationSettings(body);
            break;

        case 'activity':
            renderActivitySettings(body);
            break;
    }

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


// ==========================================
// 1. BUSINESS PROFILE
// ==========================================

function renderBusinessSettings(body) {

    body.innerHTML = `

        <!-- COMPANY LOGO -->

        <div class="company-logo-section">

            <div class="company-logo-preview">

                <img id="settings-company-logo"
                     data-company-logo
                     class="hidden"
                     alt="Company Logo">

                <div data-company-logo-placeholder
                     class="company-logo-placeholder">

                    <span class="material-symbols-outlined">
                        business
                    </span>

                </div>

            </div>

            <div class="company-logo-details">

                <h3>Company Logo</h3>

                <p>PNG, JPG or WEBP. Maximum 500 KB.</p>

                <input type="file"
                       id="company-logo-input"
                       accept="image/png,image/jpeg,image/webp"
                       class="hidden"
                       onchange="uploadCompanyLogo(event)">

                <div class="company-logo-actions">

                    <button type="button"
                            class="settings-primary-btn"
                            onclick="document.getElementById(
                                'company-logo-input'
                            ).click()">

                        <span class="material-symbols-outlined">
                            upload
                        </span>

                        <span id="company-logo-button-text">
                            Upload Logo
                        </span>

                    </button>

                    <button type="button"
                            id="remove-company-logo-btn"
                            class="company-logo-remove hidden"
                            onclick="removeCompanyLogo()">

                        <span class="material-symbols-outlined">
                            delete
                        </span>

                        Remove Logo

                    </button>

                </div>

            </div>

        </div>

        <!-- COMPANY INFORMATION -->

        <div class="settings-form-grid">

            <div class="settings-field">
                <label>Company Name</label>
                <p id="settings-company-name"></p>
            </div>

            <div class="settings-field">
                <label>GST Registration</label>
                <p id="settings-company-gstin"></p>
            </div>

            <div class="settings-field">
                <label>Mobile Number</label>
                <p id="settings-company-phone"></p>
            </div>

            <div class="settings-field">
                <label>Email Address</label>
                <p id="settings-company-email"></p>
            </div>

            <div class="settings-field settings-full-width">
                <label>Registered Business Address</label>
                <p id="settings-company-address"></p>
            </div>

        </div>

        <div class="settings-actions">

            <button type="button"
                    class="settings-primary-btn"
                    onclick="openCompanyEditor()">

                Edit Company Details

            </button>

        </div>
    `;

    renderCompanySettings();
    renderCompanyLogo();
}


// ==========================================
// SETTINGS STORAGE
// ==========================================

function getGSTSettingsKey() {

    const userId = typeof gstAuthSession !== 'undefined'
        ? gstAuthSession?.user?.id
        : null;

    const gstin = window.gstStore?.seller?.gstin || 'default';

    return `gst_preferences_${userId || 'local'}_${gstin}`;
}


function getGSTPreferences() {

    try {
        return JSON.parse(
            localStorage.getItem(getGSTSettingsKey()) || '{}'
        ) || {};
    } catch (error) {
        return {};
    }
}


function saveGSTPreferences(values) {

    try {

        const preferences = {
            ...getGSTPreferences(),
            ...values
        };

        localStorage.setItem(
            getGSTSettingsKey(),
            JSON.stringify(preferences)
        );

        triggerToast('Settings saved successfully');

        return true;

    } catch (error) {

        triggerToast('Unable to save settings');

        return false;
    }
}


// ==========================================
// 2. INVOICE SETTINGS
// ==========================================

function renderInvoiceSettings(body) {

    body.innerHTML = `
        <form onsubmit="saveGSTInvoiceSettings(event)">

            <div class="settings-form-grid">

                <div class="settings-field">
                    <label>Default Payment Due Days</label>

                    <input id="setting-invoice-days"
                           type="number"
                           min="0"
                           max="365"
                           required>
                </div>

                <div class="settings-field settings-full-width">

                    <label>Default Terms & Conditions</label>

                    <textarea id="setting-invoice-terms"
                              rows="5"></textarea>

                </div>

            </div>

            <div class="settings-actions">

                <button type="submit"
                        class="settings-primary-btn">
                    Save Invoice Settings
                </button>

            </div>

        </form>
    `;

    const saved = getGSTPreferences();

    document.getElementById('setting-invoice-days').value =
        saved.dueDays ?? 15;

    document.getElementById('setting-invoice-terms').value =
        saved.invoiceTerms ??
        'Payment due within 15 days of invoice date.';
}


function saveGSTInvoiceSettings(event) {

    event.preventDefault();

    const days = Number(
        document.getElementById('setting-invoice-days').value
    );

    if (!Number.isInteger(days) || days < 0 || days > 365) {
        triggerToast('Enter valid payment due days');
        return;
    }

    saveGSTPreferences({
        dueDays: days,
        invoiceTerms: document.getElementById(
            'setting-invoice-terms'
        ).value.trim()
    });
}


// ==========================================
// 3. BANK SETTINGS
// ==========================================

function renderBankSettings(body) {

    body.innerHTML = `
        <div class="settings-notice">
            Manage bank accounts, account holder details,
            account numbers, IFSC codes and opening balances
            using the existing Banking module.
        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="navigateTo('banking')">

                Manage Bank Accounts

            </button>

        </div>
    `;
}


// ==========================================
// 4. GST & TAX SETTINGS
// ==========================================

function renderTaxSettings(body) {

    body.innerHTML = `
        <div class="settings-form-grid">

            <div class="settings-field">
                <label>GSTIN</label>
                <p id="setting-tax-gstin"></p>
            </div>

            <div class="settings-field">
                <label>Registered State</label>
                <p id="setting-tax-state"></p>
            </div>

            <div class="settings-field">
                <label>State Code</label>
                <p id="setting-tax-state-code"></p>
            </div>

        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="openGSTSetting('business')">

                Edit GST Registration

            </button>

        </div>
    `;

    const seller = window.gstStore.seller;

    document.getElementById('setting-tax-gstin')
        .textContent = seller.gstin || 'Not registered';

    document.getElementById('setting-tax-state')
        .textContent = seller.state || 'Not configured';

    document.getElementById('setting-tax-state-code')
        .textContent = seller.stateCode || 'Not configured';
}


// ==========================================
// 5. USERS & PERMISSIONS
// ==========================================

function renderUserSettings(body) {

    body.innerHTML = `
        <div class="settings-notice">

            <strong>Planned user roles</strong>

            <p>Super Admin — Full access</p>
            <p>Admin — Business management</p>
            <p>Accountant — Billing and reports</p>
            <p>Sales Executive — Customers and invoices</p>
            <p>Viewer — Read-only access</p>

        </div>

        <div class="settings-notice" style="margin-top:16px">

            User invitations and role management require
            backend authorization and company-level
            data isolation before they can be enabled.

        </div>
    `;
}


// ==========================================
// 6. FINANCIAL YEAR
// ==========================================

function renderFinancialYearSettings(body) {

    body.innerHTML = `
        <div class="settings-form-grid">

            <div class="settings-field">

                <label>Current Financial Year</label>

                <p id="settings-current-fy"></p>

            </div>

        </div>

        <div class="settings-notice" style="margin-top:24px">

            Financial year closing, opening balances and
            separate invoice sequences require additional
            accounting logic.

        </div>
    `;

    document.getElementById('settings-current-fy')
        .textContent =
            window.gstStore.seller.fy ||
            'Not configured';
}


// ==========================================
// 7. APPEARANCE
// ==========================================

function renderAppearanceSettings(body) {

    body.innerHTML = `
        <div class="settings-form-grid">

            <div class="settings-field">

                <label>Application Theme</label>

                <select id="settings-theme"></select>

            </div>

        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="saveAppearanceSettings()">

                Apply Theme

            </button>

        </div>
    `;

    const select = document.getElementById('settings-theme');

    Object.entries(APP_THEMES).forEach(([key, theme]) => {

        const option = document.createElement('option');

        option.value = key;
        option.textContent = theme.name;

        select.appendChild(option);
    });

    select.value =
        document.documentElement.getAttribute('data-theme') ||
        'obsidian';
}


function saveAppearanceSettings() {

    const theme = document.getElementById(
        'settings-theme'
    ).value;

    setAppTheme(theme);
}


// ==========================================
// 8. NOTIFICATIONS
// ==========================================

function renderNotificationSettings(body) {

    body.innerHTML = `
        <div class="settings-notice">

            View existing application notifications.

            Automatic email and SMS reminders require
            a backend notification service.

        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="toggleNotifications()">

                View Notifications

            </button>

        </div>
    `;
}


// ==========================================
// 9. ACCOUNT & SECURITY
// ==========================================

function renderSecuritySettings(body) {

    body.innerHTML = `
        <div class="settings-form-grid">

            <div class="settings-field">

                <label>Signed-in User</label>
                <p id="settings-account-user"></p>

            </div>

        </div>

        <div class="settings-actions">

            <button class="settings-secondary-btn"
                    onclick="linkMobileNumber()">

                Link Mobile Number

            </button>

            <button class="settings-primary-btn"
                    onclick="handleSignOut()">

                Sign Out

            </button>

        </div>
    `;

    const user = typeof gstAuthSession !== 'undefined'
        ? gstAuthSession?.user
        : null;

    document.getElementById('settings-account-user')
        .textContent =
            user?.email ||
            user?.phone ||
            'Not available';
}


// ==========================================
// 10. DATA & BACKUP
// ==========================================

function renderBackupSettings(body) {

    body.innerHTML = `
        <div class="settings-form-grid">

            <div class="settings-field">

                <label>Database Provider</label>

                <p id="settings-db-provider"></p>

            </div>

        </div>

        <div class="settings-notice" style="margin-top:24px">

            Database backups and restoration must be
            performed securely through the server or
            MongoDB administration tools.

        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="exportGSTPreferences()">

                Export My Settings

            </button>

        </div>
    `;

    document.getElementById('settings-db-provider')
        .textContent =
            localStorage.getItem('gst_backend_provider') ||
            'Local storage';
}


function exportGSTPreferences() {

    const data = {
        invoicePreferences: getGSTPreferences(),
        theme: localStorage.getItem('gst_app_theme')
    };

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = 'gst-settings.json';

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}


// ==========================================
// 11. INTEGRATIONS
// ==========================================

function renderIntegrationSettings(body) {

    body.innerHTML = `
        <div class="settings-notice">

            Access the existing e-Waybill module.

            Live GST portal, e-Invoice and other API
            connections need separately configured
            server-side integrations.

        </div>

        <div class="settings-actions">

            <button class="settings-primary-btn"
                    onclick="navigateTo('ewaybills')">

                Open e-Waybill Module

            </button>

        </div>
    `;
}


// ==========================================
// 12. ACTIVITY LOGS
// ==========================================

function renderActivitySettings(body) {

    body.innerHTML = `
        <div class="settings-notice">

            Server-side audit logging is not configured yet.

            This module will record invoice creation,
            invoice changes, company updates, login events
            and employee activity once enabled securely.

        </div>
    `;
}
// ==========================================
// COMPANY LOGO MANAGEMENT
// ==========================================

function renderCompanyLogo() {

    const logo = window.gstStore?.seller?.logoDataUrl || '';

    const hasLogo =
        /^data:image\/(png|jpeg|webp);base64,/.test(logo);

    document.querySelectorAll('[data-company-logo]')
        .forEach(img => {

            if (hasLogo) {
                img.src = logo;
            } else {
                img.removeAttribute('src');
            }

            img.classList.toggle('hidden', !hasLogo);
        });

    document.querySelectorAll('[data-company-logo-placeholder]')
        .forEach(element => {

            element.classList.toggle('hidden', hasLogo);
        });

    const buttonText = document.getElementById(
        'company-logo-button-text'
    );

    if (buttonText) {
        buttonText.textContent =
            hasLogo ? 'Change Logo' : 'Upload Logo';
    }

    const removeButton = document.getElementById(
        'remove-company-logo-btn'
    );

    if (removeButton) {
        removeButton.classList.toggle('hidden', !hasLogo);
    }
}


// ==========================================
// UPLOAD OR CHANGE LOGO
// ==========================================

function uploadCompanyLogo(event) {

    const file = event.target.files[0];

    event.target.value = '';

    if (!file) return;

    const allowedTypes = [
        'image/png',
        'image/jpeg',
        'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {

        triggerToast('Please select a PNG, JPG or WEBP image');
        return;

    }

    if (file.size > 500 * 1024) {

        triggerToast('Logo size must be below 500 KB');
        return;

    }

    const reader = new FileReader();

    reader.onload = async function () {

        try {

            const logo = String(reader.result);

            const image = new Image();

            image.src = logo;

            await image.decode();

            saveCompanyLogo(logo);

        } catch (error) {

            triggerToast('Unable to read this image');

        }
    };

    reader.onerror = function () {
        triggerToast('Unable to upload logo');
    };

    reader.readAsDataURL(file);
}


// ==========================================
// SAVE COMPANY LOGO
// ==========================================

function saveCompanyLogo(logo) {

    const store = window.gstStore;

    const previousSeller = store.seller;

    store.seller = {
        ...previousSeller,
        logoDataUrl: logo
    };

    try {

        store.saveToStorage();

        const saved = JSON.parse(
            localStorage.getItem('gst_billing_data_v3') || '{}'
        );

        if (saved.seller?.logoDataUrl !== logo) {
            throw new Error('Logo was not saved');
        }

        renderCompanyLogo();

        triggerToast(
            logo
                ? 'Company logo updated successfully'
                : 'Company logo removed successfully'
        );

    } catch (error) {

        store.seller = previousSeller;

        renderCompanyLogo();

        triggerToast('Unable to save company logo');
    }
}


// ==========================================
// REMOVE LOGO
// ==========================================

function removeCompanyLogo() {

    if (!confirm('Do you want to remove the company logo?')) {
        return;
    }

    saveCompanyLogo('');
}