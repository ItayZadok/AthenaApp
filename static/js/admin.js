const i18n = createI18n({
    en: {
        submissionsTitle: "Team Submissions",
        copyCode: "Copy Code",
        copied: "Copied!",
        noSubmissions: "No submissions yet."
    },
    he: {
        submissionsTitle: "הגשות הקבוצות",
        copyCode: "העתק קוד",
        copied: "הועתק!",
        noSubmissions: "אין הגשות עדיין."
    }
});

i18n.apply();

async function copyCode(button) {
    const code = button.closest(".submission").querySelector("pre").textContent;
    const label = button.querySelector("span");

    try {
        await navigator.clipboard.writeText(code);
    } catch (error) {
        // Fallback for browsers/contexts without the clipboard API.
        const textarea = document.createElement("textarea");
        textarea.value = code;

        document.body.appendChild(textarea);
        textarea.select();

        document.execCommand("copy");
        textarea.remove();
    }

    label.textContent = i18n.t("copied");

    setTimeout(() => {
        label.textContent = i18n.t("copyCode");
    }, 1500);
}

document.querySelectorAll(".copy-button").forEach(button => {
    button.addEventListener("click", () => copyCode(button));
});
