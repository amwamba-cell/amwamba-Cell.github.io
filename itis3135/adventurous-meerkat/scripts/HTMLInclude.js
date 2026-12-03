"use strict";

// Load the shared header and footer from components so every page uses the same markup.
(async function loadComponents() {
    const placeholders = document.querySelectorAll("[data-include]");
    await Promise.all(Array.from(placeholders, async (placeholder) => {
        const componentPath = placeholder.getAttribute("data-include");
        try {
            const response = await fetch(new URL(componentPath, document.baseURI));
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            placeholder.outerHTML = await response.text();
        } catch (error) {
            console.error(`Unable to load component ${componentPath}:`, error);
        }
    }));
    document.dispatchEvent(new Event("componentsloaded"));
})();
