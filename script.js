// =========================================
// BIBLIOTEKA SAZU - BOOK FILTER + SORT
// =========================================


// =========================================
// ELEMENTS
// =========================================

const mainCategoryButtons = document.querySelectorAll(
    ".category-main"
);

const subcategoryButtons = document.querySelectorAll(
    ".subcategory"
);

const books = Array.from(
    document.querySelectorAll(".book-card")
);

const bookGrid = document.querySelector(
    "#bookGrid"
);

const bookCount = document.querySelector(
    ".book-count"
);

const sortButton = document.querySelector(
    "#sortButton"
);

const sortArrow = document.querySelector(
    ".sort-arrow"
);

const sortLabel = document.querySelector(
    ".sort-label"
);

const bookSearch = document.querySelector(
    "#bookSearch"
);

const clearSearch = document.querySelector(
    "#clearSearch"
);


// =========================================
// CURRENT FILTER
// =========================================

let currentCategory = "all";
let currentSubcategory = null;
let currentSearch = "";

// Advanced search criteria
let currentAdvancedSearch = {};

function normalizeSearchText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[-´¨`^~]/g, "")
        .toLocaleLowerCase("sl")
        .trim();
}

// =========================================
// CURRENT SORT
// =========================================

let newestFirst = true;


// =========================================
// SMALL-SCREEN CHECK
// =========================================

function isSmallScreen() {

    return window.matchMedia(
        "(max-width: 750px)"
    ).matches;

}


// =========================================
// HELPER:
// GET MULTIPLE VALUES FROM DATA ATTRIBUTE
// =========================================

function getValues(value) {

    if (!value) {
        return [];
    }

    return value
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);

}

function getPublicationYears(book) {
    const value = (book.dataset.year || "").trim();
    const match = value.match(/^(\d{1,4})(?:\s*[-–—]\s*(\d{1,4}))?$/);

    if (!match) {
        return { start: 0, end: 0 };
    }

    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;

    if (!start || end < start) {
        return { start: 0, end: 0 };
    }

    return { start, end };
}


// =========================================
// CLOSE ALL SUBMENUS
// =========================================

function closeAllSubmenus() {

    document
        .querySelectorAll(".subcategory-wrapper")
        .forEach(submenu => {

            submenu.classList.remove("open");

            submenu.setAttribute(
                "aria-hidden",
                "true"
            );

        });


    mainCategoryButtons.forEach(button => {

        if (button.hasAttribute("aria-controls")) {

            button.setAttribute(
                "aria-expanded",
                "false"
            );

        }

    });


    // Close all nested submenu parent buttons

    document.querySelectorAll(
        ".subcategory-parent[aria-controls]"
    ).forEach(button => {

        button.setAttribute(
            "aria-expanded",
            "false"
        );

    });


}


// =========================================
// CLOSE ONE BOOK OVERLAY
// =========================================

function closeBookOverlay(book) {

    if (!book) {
        return;
    }


    book.classList.remove("overlay-open");


    const overlay =
        book.querySelector(".book-overlay");

    const bookLink =
        book.querySelector(".book-link");


    if (overlay) {

        overlay.setAttribute(
            "aria-hidden",
            "true"
        );

    }


    if (bookLink) {

        bookLink.setAttribute(
            "aria-expanded",
            "false"
        );

    }

}


// =========================================
// CLOSE ALL BOOK OVERLAYS
// =========================================

function closeAllBookOverlays() {

    books.forEach(book => {

        closeBookOverlay(book);

    });

}


// =========================================
// OPEN ONE BOOK OVERLAY
// =========================================

function openBookOverlay(book) {

    if (!book) {
        return;
    }


    const overlay =
        book.querySelector(".book-overlay");

    const bookLink =
        book.querySelector(".book-link");


    if (!overlay) {
        return;
    }


    // Close any other open overlay.
    books.forEach(otherBook => {

        if (otherBook !== book) {

            closeBookOverlay(otherBook);

        }

    });


    book.classList.add("overlay-open");


    overlay.setAttribute(
        "aria-hidden",
        "false"
    );


    if (bookLink) {

        bookLink.setAttribute(
            "aria-expanded",
            "true"
        );

    }

}


// =========================================
// TOGGLE BOOK OVERLAY
// =========================================

function toggleBookOverlay(book) {

    if (!book) {
        return;
    }


    const isOpen =
        book.classList.contains("overlay-open");


    if (isOpen) {

        closeBookOverlay(book);

    } else {

        openBookOverlay(book);

    }

}

// =========================================
// UPDATE BOOK VISIBILITY
// =========================================

function updateBooks() {

    let visibleBooks = 0;


    // -----------------------------------------
    // PREPARE SEARCH WORDS
    // -----------------------------------------

    const searchWords =
        normalizeSearchText(currentSearch)
            .split(/\s+/)
            .filter(Boolean);

    // -----------------------------------------
    // CHECK EVERY BOOK
    // -----------------------------------------

    books.forEach(book => {

        const categories =
            getValues(book.dataset.category);

        const subcategories =
            getValues(book.dataset.subcategory);


        // -------------------------------------
        // CATEGORY
        // -------------------------------------

        const categoryMatches =
            currentCategory === "all" ||
            categories.includes(currentCategory);


        // -------------------------------------
        // SUBCATEGORY
        // -------------------------------------

        const subcategoryMatches =
            currentSubcategory === null ||
            subcategories.includes(currentSubcategory);



        // -------------------------------------
        // SEARCH
        // -------------------------------------

        // Combine visible text and all searchable
        // metadata stored in the data-* attributes.

        const bookSearchableText = normalizeSearchText([
            book.textContent,
            book.dataset.title,
            book.dataset.author,
            book.dataset.otherAuthors,
            book.dataset.collection,
            book.dataset.isbn,
            book.dataset.cobissId,
            book.dataset.keywords,
            book.dataset.year
        ].filter(Boolean).join(" "));

        const publicationYears = getPublicationYears(book);

        // Every search word must match either the
        // searchable metadata or the publication year.

        const searchMatches =
            searchWords.length === 0 ||
            searchWords.every(word => {

                const textMatches =
                    bookSearchableText.includes(word);

                const yearMatches =
                    /^\d{1,4}$/.test(word) &&
                    publicationYears.start > 0 &&
                    Number(word) >= publicationYears.start &&
                    Number(word) <= publicationYears.end;

                return textMatches || yearMatches;

            });



        // -------------------------------------
        // ADVANCED SEARCH
        // -------------------------------------

        const advancedMatches =
            !window.AdvancedSearch ||
            window.AdvancedSearch.matches(book);


        // -------------------------------------
        // FINAL RESULT
        // -------------------------------------

        const shouldShow =
            categoryMatches &&
            subcategoryMatches &&
            searchMatches &&
            advancedMatches;

        if (shouldShow) {

            book.classList.remove("hidden");

            visibleBooks++;

        } else {

            book.classList.add("hidden");

            // Close overlay if the book
            // disappears because of filtering.
            closeBookOverlay(book);

        }

    });


    // -----------------------------------------
    // UPDATE BOOK COUNT
    // -----------------------------------------

    if (bookCount) {

        bookCount.textContent =
            `${visibleBooks} ${getBookLabel(visibleBooks)}`;

    }


}

window.updateBooks = updateBooks;


// =========================================
// SORT BOOKS
// =========================================

function sortBooks() {

    if (!bookGrid) {
        return;
    }


    const bookArray =
        [...books];


    bookArray.sort((a, b) => {

        const yearA = getPublicationYears(a).start;
        const yearB = getPublicationYears(b).start;

        const orderA =
            Number(a.dataset.order) || 999;

        const orderB =
            Number(b.dataset.order) || 999;


        // -------------------------------------
        // FIRST: YEAR
        // -------------------------------------

        if (yearA !== yearB) {

            return newestFirst
                ? yearB - yearA
                : yearA - yearB;

        }


        // -------------------------------------
        // SECOND: CUSTOM ORDER
        // -------------------------------------

        if (orderA !== orderB) {

            return newestFirst
                ? orderB - orderA
                : orderA - orderB;

        }


        // -------------------------------------
        // FINAL FALLBACK:
        // ORIGINAL DOM ORDER
        // -------------------------------------

        return books.indexOf(a) -
            books.indexOf(b);

    });


    bookArray.forEach(book => {

        bookGrid.appendChild(book);

    });

}


// =========================================
// UPDATE SORT BUTTON
// =========================================

function updateSortButton() {

    if (
        !sortButton ||
        !sortArrow ||
        !sortLabel
    ) {
        return;
    }


    if (newestFirst) {

        sortArrow.textContent = "↓";

        sortLabel.textContent =
            "Najnovejše";

        sortButton.setAttribute(
            "aria-label",
            "Razvrsti publikacije od najstarejših do najnovejših"
        );

        sortButton.setAttribute(
            "title",
            "Razvrsti od najstarejših do najnovejših"
        );

    } else {

        sortArrow.textContent = "↑";

        sortLabel.textContent =
            "Najstarejše";

        sortButton.setAttribute(
            "aria-label",
            "Razvrsti publikacije od najnovejših do najstarejših"
        );

        sortButton.setAttribute(
            "title",
            "Razvrsti od najnovejših do najstarejših"
        );

    }

}


// =========================================
// SORT BUTTON
// =========================================

if (sortButton) {

    sortButton.addEventListener(
        "click",
        () => {

            newestFirst =
                !newestFirst;


            updateSortButton();

            sortBooks();

        }
    );

}


// =========================================
// SET ACTIVE MAIN CATEGORY
// =========================================

function setActiveMainCategory(activeButton) {

    mainCategoryButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button === activeButton
        );

    });

}


// =========================================
// CLEAR ACTIVE SUBCATEGORY
// =========================================

function clearActiveSubcategory() {

    subcategoryButtons.forEach(button => {

        button.classList.remove("active");

    });

}


// =========================================
// MAIN CATEGORY BUTTONS
// =========================================

mainCategoryButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            const category =
                button.dataset.category;

            const submenuId =
                button.getAttribute(
                    "aria-controls"
                );


            // ---------------------------------
            // CATEGORY WITH SUBMENU
            // ---------------------------------

            if (submenuId) {

                const submenu =
                    document.getElementById(
                        submenuId
                    );


                if (!submenu) {
                    return;
                }


                const wasOpen =
                    submenu.classList.contains(
                        "open"
                    );


                closeAllSubmenus();

                setActiveMainCategory(
                    button
                );

                clearActiveSubcategory();


                currentCategory =
                    category;

                currentSubcategory =
                    null;


                // Re-open if it was previously closed.
                if (!wasOpen) {

                    submenu.classList.add(
                        "open"
                    );

                    submenu.setAttribute(
                        "aria-hidden",
                        "false"
                    );

                    button.setAttribute(
                        "aria-expanded",
                        "true"
                    );

                }


                updateBooks();

                return;

            }


            // ---------------------------------
            // NORMAL CATEGORY
            // ---------------------------------

            closeAllSubmenus();

            setActiveMainCategory(
                button
            );

            clearActiveSubcategory();


            currentCategory =
                category;

            currentSubcategory =
                null;


            updateBooks();

        }
    );

});


// =========================================
// GENERIC NESTED SUBCATEGORY SYSTEM
// =========================================

function closeNestedSubmenus(exceptSubmenu = null) {

    document.querySelectorAll(
        ".nested-subcategory-wrapper"
    ).forEach(submenu => {

        if (submenu === exceptSubmenu) return;

        submenu.classList.remove("open");

        submenu.setAttribute(
            "aria-hidden",
            "true"
        );

        const parentButton = document.querySelector(
            `[aria-controls="${submenu.id}"]`
        );

        if (parentButton) {
            parentButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }

    });

}


// =========================================
// POSITION NESTED WINDOWS AFTER PARENT ROW
// =========================================


// =========================================
// POSITION NESTED WINDOWS AFTER PARENT ROW
// =========================================


function positionNestedSubcategoryWindows() {

    document.querySelectorAll(".subcategory-item").forEach(item => {

        const parentButton = item.querySelector(
            ":scope > .subcategory-parent[aria-controls]"
        );

        if (!parentButton) return;

        const submenu = document.getElementById(
            parentButton.getAttribute("aria-controls")
        );

        const container = item.parentElement;

        if (!submenu || !container) return;

        // Temporarily hide the panel so it cannot
        // influence the measurement of the buttons.
        const previousDisplay = submenu.style.display;
        submenu.style.display = "none";

        // Measure the natural positions of all flex items.
        const layoutItems = Array.from(container.children)
            .filter(element => element !== submenu)
            .map(element => ({
                flexItem: element,
                visualElement: element.classList.contains("subcategory-item")
                    ? element.querySelector(":scope > .subcategory-parent")
                    : element
            }))
            .filter(entry =>
                entry.visualElement &&
                entry.visualElement.getBoundingClientRect().width > 0
            );

        const parentTop = parentButton.getBoundingClientRect().top;

        // Find the last item on IV. Razred's natural row.
        const sameRowItems = layoutItems.filter(entry =>
            Math.abs(
                entry.visualElement.getBoundingClientRect().top - parentTop
            ) < 2
        );

        if (sameRowItems.length) {

            const lastItemOnRow = sameRowItems[sameRowItems.length - 1];

            // Position the panel after the complete flex item.
            lastItemOnRow.flexItem.after(submenu);

        }

        // Restore the panel's original display state.
        submenu.style.display = previousDisplay;

    });

}


// =========================================
// NESTED SUBCATEGORY PARENT BUTTONS
// =========================================

document.querySelectorAll(
    ".subcategory-parent[aria-controls]"
).forEach(button => {

    button.addEventListener("click", event => {

        event.preventDefault();
        event.stopPropagation();

        const submenuId = button.getAttribute(
            "aria-controls"
        );

        const submenu = document.getElementById(
            submenuId
        );

        if (!submenu) return;

        const mainSubmenu = button.closest(
            ".subcategory-wrapper:not(.nested-subcategory-wrapper)"
        );

        if (!mainSubmenu) return;

        const mainButton = document.querySelector(
            `[aria-controls="${mainSubmenu.id}"]`
        );

        if (!mainButton) return;

        const wasOpen = submenu.classList.contains("open");

        closeNestedSubmenus();

        if (!wasOpen) {

            submenu.classList.add("open");

            submenu.setAttribute(
                "aria-hidden",
                "false"
            );

            button.setAttribute(
                "aria-expanded",
                "true"
            );

        }

        setActiveMainCategory(mainButton);

        clearActiveSubcategory();

        button.classList.add("active");

        currentCategory = mainButton.dataset.category;

        currentSubcategory = button.dataset.subcategory;

        mainSubmenu.classList.add("open");

        mainSubmenu.setAttribute(
            "aria-hidden",
            "false"
        );

        mainButton.setAttribute(
            "aria-expanded",
            "true"
        );

        requestAnimationFrame(() => {
            positionNestedSubcategoryWindows();
        });

        updateBooks();

    });

});


// =========================================
// NORMAL AND NESTED SUBCATEGORY BUTTONS
// =========================================

subcategoryButtons.forEach(button => {

    // Parent buttons are handled separately.
    if (button.matches(".subcategory-parent[aria-controls]")) {
        return;
    }

    button.addEventListener("click", event => {

        event.preventDefault();
        event.stopPropagation();

        const mainSubmenu = button.closest(
            ".subcategory-wrapper:not(.nested-subcategory-wrapper)"
        );

        if (!mainSubmenu) return;

        const mainButton = document.querySelector(
            `[aria-controls="${mainSubmenu.id}"]`
        );

        if (!mainButton) return;

        // Determine whether this is inside a nested submenu.
        const nestedSubmenu = button.closest(
            ".nested-subcategory-wrapper"
        );

        // Activate main category.
        setActiveMainCategory(mainButton);

        // Update active subcategory.
        clearActiveSubcategory();

        button.classList.add("active");

        // Update filters.
        currentCategory = mainButton.dataset.category;

        currentSubcategory = button.dataset.subcategory;

        // Keep main submenu open.
        mainSubmenu.classList.add("open");

        mainSubmenu.setAttribute(
            "aria-hidden",
            "false"
        );

        mainButton.setAttribute(
            "aria-expanded",
            "true"
        );

        // IMPORTANT:
        // Keep the nested submenu open when
        // Folia or Fagopyrum is selected.

        if (nestedSubmenu) {

            closeNestedSubmenus(nestedSubmenu);

        } else {

            closeNestedSubmenus();

        }

        updateBooks();

    });

});


// =========================================
// BOOK SEARCH
// =========================================

if (bookSearch) {

    bookSearch.addEventListener(
        "input",
        () => {

            currentSearch =
                bookSearch.value.trim();


            if (clearSearch) {

                clearSearch.style.display =
                    currentSearch !== ""
                        ? "block"
                        : "none";

            }


            updateBooks();

        }
    );

}


// =========================================
// CLEAR SEARCH
// =========================================

if (clearSearch) {

    clearSearch.addEventListener(
        "click",
        () => {

            if (bookSearch) {

                bookSearch.value = "";

                bookSearch.focus();

            }


            currentSearch = "";

            clearSearch.style.display =
                "none";


            updateBooks();

        }
    );

}


// =========================================
// BOOK OVERLAY INITIALIZATION
// =========================================

function initializeBookOverlay(book) {

    const overlay =
        book.querySelector(".book-overlay");

    const bookLink =
        book.querySelector(".book-link");


    // No overlay = normal book link.
    if (!overlay || !bookLink) {
        return;
    }


    // -----------------------------------------
    // ACCESSIBILITY
    // -----------------------------------------

    overlay.setAttribute(
        "role",
        "dialog"
    );

    overlay.setAttribute(
        "aria-hidden",
        "true"
    );

    bookLink.setAttribute(
        "aria-expanded",
        "false"
    );


    // -----------------------------------------
    // CREATE OVERLAY METADATA
    // -----------------------------------------

    createOverlayMetadata(
        book,
        overlay
    );


    // -----------------------------------------
    // BOOK CLICK
    // -----------------------------------------

    bookLink.addEventListener(
        "click",
        event => {

            // Desktop:
            // Keep normal link behaviour.
            // CSS controls the hover overlay.

            if (!isSmallScreen()) {
                return;
            }


            // Mobile:
            // Open/close the overlay instead
            // of following the link.

            event.preventDefault();
            event.stopPropagation();


            toggleBookOverlay(book);

        }
    );


}


// =========================================
// CREATE OVERLAY METADATA
// =========================================

function createOverlayMetadata(
    book,
    overlay
) {

    // Prevent duplicate metadata if
    // initialization is ever called again.
    if (
        overlay.querySelector(
            ".book-overlay-header"
        )
    ) {
        return;
    }


    const bookContent =
        book.querySelector(
            ".book-content"
        );


    if (!bookContent) {
        return;
    }


    const title =
        bookContent.querySelector("h3");

    const author =
        bookContent.querySelector(
            ".book-author"
        );


    // Preferred:
    // <p class="book-year">2022</p>
    //
    // Fallback:
    // Find the first paragraph that is
    // neither series nor author.
    let year =
        bookContent.querySelector(
            ".book-year"
        );


    if (!year) {

        const paragraphs =
            bookContent.querySelectorAll("p");


        year =
            Array.from(paragraphs).find(
                paragraph =>
                    !paragraph.classList.contains(
                        "book-series"
                    ) &&
                    !paragraph.classList.contains(
                        "book-author"
                    )
            );

    }


    if (!title) {
        return;
    }


    // -----------------------------------------
    // HEADER
    // -----------------------------------------

    const overlayHeader =
        document.createElement("div");

    overlayHeader.className =
        "book-overlay-header";


    // -----------------------------------------
    // TITLE
    // -----------------------------------------

    const overlayTitle =
        document.createElement("h3");

    overlayTitle.textContent =
        title.textContent.trim();


    overlayHeader.appendChild(
        overlayTitle
    );


    // -----------------------------------------
    // AUTHOR
    // -----------------------------------------

    if (author) {

        const overlayAuthor =
            document.createElement("p");

        overlayAuthor.className =
            "book-overlay-author";

        overlayAuthor.textContent =
            author.textContent.trim();


        overlayHeader.appendChild(
            overlayAuthor
        );

    }


    // -----------------------------------------
    // YEAR
    // -----------------------------------------

    if (year) {

        const overlayYear =
            document.createElement("p");

        overlayYear.className =
            "book-overlay-year";

        overlayYear.textContent =
            year.textContent.trim();


        overlayHeader.appendChild(
            overlayYear
        );

    }


    // -----------------------------------------
    // INSERT HEADER
    // -----------------------------------------

    overlay.prepend(
        overlayHeader
    );

}


// =========================================
// INITIALIZE ALL BOOK OVERLAYS
// =========================================

books.forEach(book => {

    initializeBookOverlay(book);

});


// =========================================
// MOBILE OVERLAY CLICK HANDLING
// =========================================

document.addEventListener(
    "click",
    event => {

        if (!isSmallScreen()) {
            return;
        }


        const clickedBook =
            event.target.closest(
                ".book-card"
            );


        // -------------------------------------
        // CLICK OUTSIDE ANY BOOK
        // -------------------------------------

        if (!clickedBook) {

            closeAllBookOverlays();

            return;

        }


        // -------------------------------------
        // CLICK INSIDE OVERLAY
        // -------------------------------------

        const clickedOverlay =
            event.target.closest(
                ".book-overlay"
            );


        if (clickedOverlay) {

            closeBookOverlay(
                clickedBook
            );

        }

    }
);


// =========================================
// ESCAPE KEY
// =========================================

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key !== "Escape" ||
            !isSmallScreen()
        ) {
            return;
        }


        closeAllBookOverlays();

    }
);


// =========================================
// CLOSE OVERLAYS WHEN LEAVING MOBILE
// =========================================

window.addEventListener(
    "resize",
    () => {

        if (!isSmallScreen()) {

            closeAllBookOverlays();

        }

    }
);

// =========================================
// SLOVENIAN BOOK COUNT
// =========================================

function getBookLabel(count) {

    if (count === 1) {
        return "knjiga";
    }

    if (count === 2) {
        return "knjigi";
    }

    if (count === 3 || count === 4) {
        return "knjige";
    }

    return "knjig";
}

// =========================================
// RECALCULATE NESTED WINDOW POSITIONS
// ON SCREEN RESIZE
// =========================================

window.addEventListener("resize", () => {

    requestAnimationFrame(() => {
        positionNestedSubcategoryWindows();
    });

});

// =========================================
// INITIALIZE
// =========================================

updateSortButton();

sortBooks();

updateBooks();

// =========================================
// INTRO TEXT - LETOPIS LINK
// =========================================

const letopisIntroLink = document.getElementById(
    "letopisIntroLink"
);

if (letopisIntroLink) {

    letopisIntroLink.addEventListener(
        "click",
        event => {

            event.preventDefault();

            // Find Splošno button
            const splosnoButton = document.querySelector(
                '.category-main[data-category="splosno"]'
            );

            // Find Letopis SAZU submenu button
            const letopisButton = document.querySelector(
                '.subcategory[data-subcategory="letopis"]'
            );

            if (!splosnoButton || !letopisButton) {
                return;
            }

            // Open Splošno and activate Letopis SAZU
            letopisButton.click();

            // Scroll to the category menu
            document.querySelector(".filters").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }
    );

}


// =========================================
// SAZU MOBILE NAVIGATION
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    const menuToggle = document.getElementById("sazuMenuToggle");
    const navigation = document.getElementById("sazuTopnavMenu");

    if (!menuToggle || !navigation) {
        return;
    }

    // -----------------------------------------
    // OPEN / CLOSE MAIN MENU
    // -----------------------------------------

    function closeMenu() {

        navigation.classList.remove("mobile-open");
        menuToggle.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Odpri meni");

        navigation.querySelectorAll(".sazu-dropdown").forEach(dropdown => {
            dropdown.classList.remove("mobile-submenu-open");
        });

    }

    menuToggle.addEventListener("click", function (event) {

        event.stopPropagation();

        const isOpen = navigation.classList.contains("mobile-open");

        if (isOpen) {
            closeMenu();
        } else {

            navigation.classList.add("mobile-open");
            menuToggle.classList.add("active");

            menuToggle.setAttribute("aria-expanded", "true");
            menuToggle.setAttribute("aria-label", "Zapri meni");

        }

    });


    // -----------------------------------------
    // NESTED DROPDOWN MENUS
    // -----------------------------------------

    navigation.querySelectorAll(".sazu-dropdown").forEach(dropdown => {

        const link = dropdown.querySelector(":scope > a");

        const submenu = dropdown.querySelector(":scope > .sazu-dropdown-content");

        if (!link || !submenu) {
            return;
        }

        link.addEventListener("click", function (event) {

            if (window.innerWidth > 1100) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const isOpen = dropdown.classList.contains("mobile-submenu-open");

            // Close only sibling dropdowns
            const parent = dropdown.parentElement;

            parent.querySelectorAll(":scope > .sazu-dropdown").forEach(sibling => {

                if (sibling !== dropdown) {

                    sibling.classList.remove("mobile-submenu-open");

                    sibling.querySelectorAll(".sazu-dropdown").forEach(nested => {
                        nested.classList.remove("mobile-submenu-open");
                    });

                }

            });

            // Toggle selected dropdown
            dropdown.classList.toggle("mobile-submenu-open", !isOpen);

        });

    });


    // -----------------------------------------
    // CLOSE MENU WHEN CLICKING OUTSIDE
    // -----------------------------------------

    document.addEventListener("click", function (event) {

        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }

    });


    // -----------------------------------------
    // CLOSE MENU WITH ESCAPE
    // -----------------------------------------

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeMenu();
        }

    });

});



// =========================================
// ADAPTIVE BOOK COVER IMAGE SCALER
// =========================================

(() => {

    // Disable adaptive scaling in Firefox and on mobile devices
    const isFirefox = navigator.userAgent.toLowerCase().includes("firefox");

    const isMobile = window.matchMedia("(max-width: 750px)").matches ||
        navigator.userAgentData?.mobile ||
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isFirefox || isMobile) {
        console.log("Adaptive image scaler disabled for this browser/device.");
        return;
    }

    const coverImages = document.querySelectorAll(
        ".book-icon img"
    );

    const coverRecords = new Map();


    // -----------------------------------------
    // INITIALIZE EACH COVER
    // -----------------------------------------

    function initializeCover(img) {

        if (coverRecords.has(img)) return;

        const originalSrc =
            img.currentSrc || img.src;

        if (!originalSrc) return;

        const source = new Image();

        source.crossOrigin = "anonymous";

        const record = {
            source: source,
            lastSize: null,
            observer: null
        };

        coverRecords.set(img, record);


        source.onload = () => {

            resizeCover(img, record);

        };


        source.onerror = () => {

            console.warn(
                "Could not load original cover:",
                originalSrc
            );

        };


        source.src = originalSrc;


        // Observe changes in displayed dimensions
        record.observer = new ResizeObserver(() => {

            resizeCover(img, record);

        });

        record.observer.observe(img);

    }


    // -----------------------------------------
    // RESIZE COVER
    // -----------------------------------------

    function resizeCover(img, record) {

        const source = record.source;

        if (!source.complete || !source.naturalWidth) {
            return;
        }

        const rect = img.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const dpr = window.devicePixelRatio || 1;

        const width = Math.round(rect.width * dpr);
        const height = Math.round(rect.height * dpr);

        const size = `${width}x${height}`;

        if (record.lastSize === size) return;


        // Match object-fit: cover
        const scale = Math.max(
            rect.width / source.naturalWidth,
            rect.height / source.naturalHeight
        );

        const sourceWidth = rect.width / scale;
        const sourceHeight = rect.height / scale;

        const sourceX =
            (source.naturalWidth - sourceWidth) / 2;

        const sourceY =
            (source.naturalHeight - sourceHeight) / 2;


        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";


        ctx.drawImage(
            source,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            width,
            height
        );


        try {

            const resizedImage = canvas.toDataURL(
                "image/webp",
                0.95
            );

            img.src = resizedImage;

            record.lastSize = size;

        } catch (error) {

            console.warn(
                "Could not resize book cover:",
                img,
                error
            );

        }

    }


    // -----------------------------------------
    // INITIALIZE EXISTING COVERS
    // -----------------------------------------

    coverImages.forEach(initializeCover);


    // -----------------------------------------
    // HANDLE NEW OR LAZY-LOADED IMAGES
    // -----------------------------------------

    const imageObserver = new MutationObserver(() => {

        document.querySelectorAll(
            ".book-icon img"
        ).forEach(img => {

            if (!coverRecords.has(img)) {
                initializeCover(img);
            }

        });

    });

    imageObserver.observe(
        document.querySelector("#bookGrid"),
        {
            childList: true,
            subtree: true
        }
    );


    // -----------------------------------------
    // HANDLE BROWSER ZOOM AND RESIZING
    // -----------------------------------------

    window.addEventListener("resize", () => {

        coverRecords.forEach((record, img) => {

            resizeCover(img, record);

        });

    });


    console.log(
        `Adaptive image scaler initialized for ${coverRecords.size} covers.`
    );


    // -----------------------------------------
    // HANDLE MOBILE PINCH ZOOM
    // -----------------------------------------

    if (window.visualViewport) {

        window.visualViewport.addEventListener("resize", () => {

            coverRecords.forEach((record, img) => {

                resizeCover(img, record);

            });

        });

    }


})();

