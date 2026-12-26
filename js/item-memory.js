(function () {
    "use strict";

    if (window.gstItemMemoryInstalled) return;
    window.gstItemMemoryInstalled = true;

    const STORAGE_KEY = "gst_saved_item_names";

    const selector = [
        '#create-line-items-container input[placeholder="Select Item / Service Name"]',
        '#create-quote-items-container input[placeholder="Select Item / Service Name"]'
    ].join(",");

    let activeInput = null;
    let dropdown = null;

    // Load locally saved items
    function getSavedItems() {
        try {
            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch {
            return [];
        }
    }

    // Save item name without duplicates
    function saveItem(name) {

        name = name.trim();

        if (!name) return;

        const items = getSavedItems();

        const exists = items.some(
            item => item.name.toLowerCase() === name.toLowerCase()
        );

        if (!exists) {
            items.unshift({
                name: name,
                favorite: false
            });

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(items)
            );
        }
    }

    // Mark item as favorite
    function toggleFavorite(name) {

        saveItem(name);

        const items = getSavedItems();

        const item = items.find(
            i => i.name.toLowerCase() === name.toLowerCase()
        );

        if (item) {
            item.favorite = !item.favorite;
        }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );

        showItems("");
    }

    // Remove locally saved item
    function deleteItem(name) {

        const items = getSavedItems().filter(
            item => item.name.toLowerCase() !== name.toLowerCase()
        );

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );

        showItems("");
    }

    // Combine existing catalog and saved names
    function getAllItems() {

        const items = new Map();

        const catalog = window.gstStore?.catalog || [];

        catalog.forEach(item => {
            if (item.name) {
                items.set(item.name.toLowerCase(), {
                    name: item.name,
                    favorite: false,
                    catalog: true
                });
            }
        });

        getSavedItems().forEach(item => {
            const key = item.name.toLowerCase();

            items.set(key, {
                ...items.get(key),
                ...item
            });
        });

        return Array.from(items.values()).sort(
            (a, b) => Number(b.favorite) - Number(a.favorite)
        );
    }

    // Select an existing item
    function selectItem(name) {

        if (!activeInput) return;

        saveItem(name);

        activeInput.value = name;

        activeInput.dispatchEvent(
            new Event("change", {
                bubbles: true
            })
        );

        closeDropdown();
    }

    // Close suggestion dropdown
    function closeDropdown() {

        if (dropdown) {
            dropdown.remove();
            dropdown = null;
        }
    }

    // Display dropdown
    function showItems(search = "") {

        if (!activeInput) return;

        closeDropdown();

        const rect =
            activeInput.getBoundingClientRect();

        dropdown = document.createElement("div");

        Object.assign(dropdown.style, {
            position: "fixed",
            top: `${rect.bottom + 4}px`,
            left: `${Math.max(8, Math.min(
                rect.left,
                window.innerWidth - Math.max(rect.width, 300) - 8
            ))}px`,
            width: `${Math.min(
                Math.max(rect.width, 300),
                window.innerWidth - 16
            )}px`,
            maxHeight: "320px",
            overflowY: "auto",
            background: "#ffffff",
            border: "1px solid #dedbd2",
            borderRadius: "8px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            zIndex: "99999"
        });

        dropdown.addEventListener("mousedown", event => {
            event.preventDefault();
        });

        const items = getAllItems().filter(
            item => item.name.toLowerCase().includes(
                search.toLowerCase()
            )
        );

        items.forEach(item => {

            const row = document.createElement("div");

            Object.assign(row.style, {
                display: "flex",
                alignItems: "center",
                padding: "12px",
                gap: "8px",
                borderBottom: "1px solid #f2f2f2",
                background: "#ffffff"
            });

            const name = document.createElement("button");

            name.type = "button";
            name.textContent = item.name;

            Object.assign(name.style, {
                flex: "1",
                textAlign: "left",
                fontSize: "13px",
                fontWeight: "600",
                color: "#222222",
                cursor: "pointer"
            });

            name.onclick = () => selectItem(item.name);

            const star = document.createElement("button");

            star.type = "button";
            star.textContent = item.favorite ? "★" : "☆";

            Object.assign(star.style, {
                color: item.favorite ? "#D4AF37" : "#999999",
                fontSize: "20px",
                cursor: "pointer"
            });

            star.onclick = event => {
                event.stopPropagation();
                toggleFavorite(item.name);
            };

            row.appendChild(name);
            row.appendChild(star);

            if (!item.catalog) {

                const remove = document.createElement("button");

                remove.type = "button";
                remove.textContent = "×";
                remove.style.color = "#D64545";
                remove.style.fontSize = "20px";

                remove.onclick = () => {
                    deleteItem(item.name);
                };

                row.appendChild(remove);
            }

            row.onmouseenter = () => {
                row.style.background = "#F7F3E8";
            };

            row.onmouseleave = () => {
                row.style.background = "#ffffff";
            };

            dropdown.appendChild(row);
        });

        // Add new item button
        const addButton = document.createElement("button");

        addButton.type = "button";
        addButton.textContent = "+ Add New Item";

        Object.assign(addButton.style, {
            width: "100%",
            padding: "14px",
            background: "#F5F1E7",
            color: "#92702F",
            fontWeight: "600",
            cursor: "pointer"
        });

        addButton.onclick = () => {

            const name = activeInput.value.trim();

            if (name) {
                selectItem(name);
            } else {
                closeDropdown();
                activeInput.focus();
            }
        };

        dropdown.appendChild(addButton);

        document.body.appendChild(dropdown);
    }

    // Open suggestions when selecting item field
    document.addEventListener("focusin", event => {

        if (!event.target.matches(selector)) return;

        activeInput = event.target;

        activeInput.setAttribute("autocomplete", "off");

        showItems("");
    });

    // Search while typing
    document.addEventListener("input", event => {

        if (!event.target.matches(selector)) return;

        activeInput = event.target;

        showItems(activeInput.value);
    });

    // Remember name when leaving the field
    document.addEventListener("change", event => {

        if (!event.target.matches(selector)) return;

        saveItem(event.target.value);
    });

    // Save item when pressing Enter
    document.addEventListener("keydown", event => {

        if (!event.target.matches(selector)) return;

        if (event.key === "Enter") {

            event.preventDefault();

            activeInput = event.target;

            selectItem(activeInput.value.trim());
        }

        if (event.key === "Escape") {
            closeDropdown();
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", event => {

        if (event.target.matches(selector)) {

            activeInput = event.target;

            if (!dropdown) showItems("");

            return;
        }

        if (dropdown && !dropdown.contains(event.target)) {

            closeDropdown();
        }
    });

    window.addEventListener("resize", closeDropdown);
    window.addEventListener("scroll", closeDropdown, true);

    console.log("GST Item Memory loaded successfully");

})();