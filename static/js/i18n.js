// Shared language handling for every page.
// Usage: const i18n = createI18n(translations, onChange);

const LANGUAGE_KEY = "athena-language";

function createI18n(translations, onChange) {
    let language = localStorage.getItem(LANGUAGE_KEY) || "en";

    function t(key) {
        return translations[language][key] || key;
    }

    function apply() {
        const isHebrew = language === "he";

        document.documentElement.lang = language;
        document.documentElement.dir = isHebrew ? "rtl" : "ltr";

        document.querySelectorAll("[data-i18n]").forEach(element => {
            element.textContent = t(element.dataset.i18n);
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
            element.placeholder = t(element.dataset.i18nPlaceholder);
        });

        const toggleButton = document.getElementById("language-toggle");

        if (toggleButton) {
            toggleButton.textContent = isHebrew ? "English" : "עברית";
        }

        if (onChange) {
            onChange();
        }
    }

    function toggle() {
        language = language === "en" ? "he" : "en";
        localStorage.setItem(LANGUAGE_KEY, language);
        apply();
    }

    const toggleButton = document.getElementById("language-toggle");

    if (toggleButton) {
        toggleButton.addEventListener("click", toggle);
    }

    return { t, apply, toggle };
}
