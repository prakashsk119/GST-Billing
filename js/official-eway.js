(function () {

    "use strict";

    const PORTAL_URL =
        "https://ewaybillgst.gov.in/";

    const TOOLS_URL =
        "https://docs.ewaybillgst.gov.in/html/formatdownloadnew.html";

    const API_DOCS =
        "https://docs.ewaybillgst.gov.in/apidocs/";

    // Open genuine government portal

    window.openOfficialEwayPortal = function () {

        window.open(
            PORTAL_URL,
            "_blank",
            "noopener,noreferrer"
        );

    };

    // Open official bulk preparation tools

    window.openEwayJsonTools = function () {

        window.open(
            TOOLS_URL,
            "_blank",
            "noopener,noreferrer"
        );

    };

    // Open official API documentation

    window.openEwayApiDocs = function () {

        window.open(
            API_DOCS,
            "_blank",
            "noopener,noreferrer"
        );

    };

    // Replace existing simulated login

    window.handleEwaybillLogin = function (event) {

        if (event) event.preventDefault();

        openOfficialEwayPortal();

    };

    // Render official gateway

    window.renderEwaybillsView = function () {

        const container = document.getElementById(
            "ewb-login-container"
        );

        const dashboard = document.getElementById(
            "ewb-dashboard-container"
        );

        const actions = document.getElementById(
            "ewb-header-actions"
        );

        if (dashboard) {
            dashboard.classList.add("hidden");
        }

        if (actions) {
            actions.classList.add("hidden");
        }

        if (!container) return;

        container.className = `
            w-full min-h-[450px]
            flex items-center justify-center
            rounded-2xl p-6
            bg-surface-container-low
        `;

        container.innerHTML = `

            <div class="w-full max-w-lg
                        bg-surface-container-lowest
                        border border-outline-variant/30
                        rounded-2xl shadow-lg p-8">

                <div class="text-center mb-6">

                    <span class="material-symbols-outlined
                                 text-[48px]"
                          style="color:#C6A45C">
                        account_balance
                    </span>

                    <h2 class="font-bold text-xl mt-3">
                        Official e-Way Bill Gateway
                    </h2>

                    <h3 id="official-ewb-company"
                        class="font-semibold mt-3">
                    </h3>

                    <p id="official-ewb-gstin"
                       class="text-xs mt-2">
                    </p>

                    <p class="text-xs mt-4
                              text-on-surface-variant">
                        Manual Government Portal Mode
                    </p>

                </div>

                <div class="space-y-3">

                    <button type="button"
                        onclick="openOfficialEwayPortal()"
                        class="w-full p-3 rounded-xl
                               font-bold text-black"
                        style="background:#C6A45C">

                        Open Official e-Way Bill Portal

                    </button>

                    <button type="button"
                        onclick="openEwayJsonTools()"
                        class="w-full p-3 rounded-xl
                               border border-outline-variant/40
                               font-semibold">

                        Official JSON Preparation Tools

                    </button>

                    <button type="button"
                        onclick="openEwayApiDocs()"
                        class="w-full p-3 rounded-xl
                               border border-outline-variant/40
                               font-semibold">

                        Government API Documentation

                    </button>

                </div>

            </div>

        `;

        const seller = window.gstStore?.seller || {};

        document.getElementById(
            "official-ewb-company"
        ).textContent = seller.companyName || "";

        document.getElementById(
            "official-ewb-gstin"
        ).textContent = "GSTIN: " + (seller.gstin || "");

    };

    // Prevent simulated e-Way Bill generation

    window.submitGenerateEwbForm = function () {

        if (typeof closeEWayModal === "function") {
            closeEWayModal();
        }

        openOfficialEwayPortal();

    };

    // Remove automatic simulated NIC authentication

    window.openGenerateEwbModal = function () {

        openOfficialEwayPortal();

    };

    window.openEWayModal = function () {

        openOfficialEwayPortal();

    };

    // Prevent fake distance calculation

    window.calculateEwbDistance = function () {

        alert(
            "Please verify the distance using the official e-Way Bill system."
        );

    };

    console.log(
        "Official e-Way Bill Gateway loaded"
    );

})();