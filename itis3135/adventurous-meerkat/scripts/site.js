"use strict";

// These include targets are the shared header and footer components used on every page.
const componentLoads = Array.from(document.querySelectorAll("[data-component]"), async (placeholder) => {
    const componentName = placeholder.dataset.component;
    const response = await fetch(`components/${componentName}.html`);
    if (response.ok) {
        placeholder.outerHTML = await response.text();
    }
});

// Wait for the shared footer before setting its page-specific validator links.
Promise.all(componentLoads).then(() => {
    const htmlValidator = document.querySelector("#html-validator");
    const cssValidator = document.querySelector("#css-validator");
    if (htmlValidator && cssValidator) {
        htmlValidator.href = `https://validator.w3.org/nu/?doc=${encodeURIComponent(location.href)}`;
        cssValidator.href = `https://jigsaw.w3.org/css-validator/validator?uri=${encodeURIComponent(new URL("styles/moonlight.css", location.href).href)}`;
    }
});

// The home gallery updates one image and caption at a time for a lightweight slideshow.
const gallery = document.querySelector("#field-gallery");
if (gallery) {
    const slides = [
        { image: "../images/A_meerkat1.jpeg", alt: "The Adventurous Meerkat mascot with binoculars", caption: "Meet the lookout who started it all." },
        { image: "../hobby/images/where.png", alt: "A mountain trail at sunset", caption: "A familiar trail, seen in the last light." },
        { image: "../hobby/images/when.png", alt: "A mountain path under a bright evening sky", caption: "The best part begins when the day slows down." }
    ];
    let slideIndex = 0;
    const image = gallery.querySelector("img");
    const caption = gallery.querySelector("figcaption");
    gallery.querySelectorAll("button[data-step]").forEach((button) => {
        button.addEventListener("click", () => {
            slideIndex = (slideIndex + Number(button.dataset.step) + slides.length) % slides.length;
            image.src = slides[slideIndex].image;
            image.alt = slides[slideIndex].alt;
            caption.textContent = slides[slideIndex].caption;
        });
    });
}

// The field-station estimator calculates an example group total from chosen options.
const kitForm = document.querySelector("#station-estimator");
if (kitForm) {
    const estimate = kitForm.querySelector("output");
    const updateEstimate = () => {
        const stationPrice = Number(kitForm.elements.station.value);
        const guests = Number(kitForm.elements.guests.value);
        estimate.textContent = `$${(stationPrice * guests).toFixed(2)} example total for ${guests} ${guests === 1 ? "guest" : "guests"}.`;
    };
    kitForm.addEventListener("input", updateEstimate);
    updateEstimate();
}

// The trail selector changes the local meetup notes without reloading the page.
const trailSelect = document.querySelector("#trail-select");
if (trailSelect) {
    const trailNote = document.querySelector("#trail-note");
    const trailNotes = {
        "greenway": "Meet at the paved plaza entrance. This easy route follows the creek path and has nearby parking.",
        "ridge": "Meet beside the north trail kiosk. The ridge loop has uneven ground, a short climb, and wide sunset views.",
        "garden": "Meet at the garden's west gate. This quiet, accessible loop is close to restrooms and the visitor center."
    };
    trailSelect.addEventListener("change", () => {
        trailNote.textContent = trailNotes[trailSelect.value];
    });
}
