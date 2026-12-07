"use strict";

const INTRODUCTIONS_API = "https://intro-form.tommyhost.ing/";
const cardList = document.getElementById("class-introductions");
const searchInput = document.getElementById("introduction-search");
const statusMessage = document.getElementById("introduction-status");
let classmateRecords = [];

function makeTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
}

function firstText(...values) {
    return values.find((value) => typeof value === "string" && value.trim()) || "";
}

function makeIntroductionCard(record) {
    const introduction = record.introductionData;
    const fullName = [introduction.firstName, introduction.nickname ? `"${introduction.nickname}"` : "", introduction.lastName].filter(Boolean).join(" ");
    const adjective = firstText(introduction.adjectives);
    const animal = firstText(introduction.animal);
    const quote = firstText(introduction.quote);
    const quoteAuthor = firstText(introduction.quoteAuthor, introduction.author);
    const sharedFact = firstText(introduction.share, introduction.somethingToShare, introduction.funny, introduction.funnyItem);
    const firstCourse = Array.isArray(introduction.courses) ? introduction.courses[0] : null;
    const courseName = firstCourse && firstCourse.courseTitle ? firstCourse.courseTitle : "Course not listed";
    const listItem = document.createElement("li");
    const article = document.createElement("article");
    const initials = fullName.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    const monogram = makeTextElement("span", "introduction-monogram", initials || "?");
    monogram.setAttribute("aria-hidden", "true");
    article.className = "introduction-card";
    article.append(makeTextElement("p", "introduction-card-label", "Classmate field card"));
    if (typeof introduction.img === "string" && introduction.img.startsWith("data:image/")) {
        const portrait = document.createElement("img");
        portrait.className = "introduction-portrait";
        portrait.src = introduction.img;
        portrait.alt = introduction.pictureAlt || `Portrait of ${fullName || "classmate"}`;
        portrait.loading = "lazy";
        article.append(portrait);
    } else {
        article.append(monogram);
    }
    article.append(makeTextElement("h3", "introduction-card-name", fullName || "Classmate"));

    if (adjective) {
        article.append(makeTextElement("p", "introduction-adjective", adjective));
    }

    if (animal) {
        const mascotLine = document.createElement("p");
        mascotLine.className = "introduction-mascot";
        mascotLine.append(makeTextElement("strong", "", "Mascot: "));
        mascotLine.append(document.createTextNode(animal));
        article.append(mascotLine);
    }

    if (quote) {
        article.append(makeTextElement("blockquote", "introduction-quote", `“${quote}”`));
        if (quoteAuthor) {
            article.append(makeTextElement("p", "introduction-quote-author", `— ${quoteAuthor}`));
        }
    }

    if (sharedFact) {
        article.append(makeTextElement("p", "introduction-share", sharedFact));
    }

    const courseLine = document.createElement("p");
    courseLine.append(makeTextElement("strong", "", "First course: "));
    courseLine.append(document.createTextNode(courseName));
    article.append(courseLine);
    listItem.append(article);
    listItem.dataset.searchText = `${fullName} ${adjective} ${animal} ${quote} ${sharedFact} ${courseName}`.toLocaleLowerCase();
    return listItem;
}

function renderIntroductions() {
    if (!cardList) return;
    const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
    const matchingRecords = classmateRecords.filter((record) => record.searchText.includes(query));
    const fragment = document.createDocumentFragment();
    matchingRecords.forEach((record) => fragment.append(makeIntroductionCard(record)));
    if (matchingRecords.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.append(makeTextElement("p", "", query
            ? "No introductions match that search."
            : "No class introductions have been submitted yet."));
        fragment.append(emptyItem);
    }
    cardList.replaceChildren(fragment);

    if (statusMessage) {
        statusMessage.textContent = query
            ? `${matchingRecords.length} of ${classmateRecords.length} introductions match your search.`
            : `${classmateRecords.length} class introductions loaded.`;
    }
}

async function loadIntroductions() {
    if (!cardList || !statusMessage) return;

    try {
        const response = await fetch(INTRODUCTIONS_API);
        if (!response.ok) {
            statusMessage.textContent = "Class introductions are temporarily unavailable. Please try again later.";
            return;
        }

        const submissions = await response.json();
        if (!submissions || typeof submissions !== "object" || Array.isArray(submissions)) {
            statusMessage.textContent = "The class introductions could not be read right now.";
            return;
        }

        classmateRecords = Object.values(submissions)
            .filter((record) => record && record.introductionData && typeof record.introductionData === "object")
            .map((record) => {
                const introduction = record.introductionData;
                const fullName = [introduction.firstName, introduction.lastName].filter(Boolean).join(" ");
                const adjective = firstText(introduction.adjectives);
                const animal = firstText(introduction.animal);
                const firstCourse = Array.isArray(introduction.courses) ? introduction.courses[0] : null;
                const courseName = firstCourse && firstCourse.courseTitle ? firstCourse.courseTitle : "Course not listed";
                const quote = firstText(introduction.quote);
                const sharedFact = firstText(introduction.share, introduction.somethingToShare, introduction.funny, introduction.funnyItem);
                return {
                    introductionData: introduction,
                    searchText: `${fullName} ${adjective} ${animal} ${quote} ${sharedFact} ${courseName}`.toLocaleLowerCase()
                };
            })
            .sort((first, second) => {
                const firstName = `${first.introductionData.lastName || ""} ${first.introductionData.firstName || ""}`;
                const secondName = `${second.introductionData.lastName || ""} ${second.introductionData.firstName || ""}`;
                return firstName.localeCompare(secondName);
            });

        renderIntroductions();
    } catch (error) {
        statusMessage.textContent = error
            ? "Couldn’t connect to the class introductions service. Please try again later."
            : "The class introductions could not be loaded.";
    }
}

if (searchInput) searchInput.addEventListener("input", renderIntroductions);
loadIntroductions();
