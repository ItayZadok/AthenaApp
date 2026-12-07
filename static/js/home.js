const i18n = createI18n({
    en: {
        projectTitle: "Project Athena",
        teamPlaceholder: "Enter team name",
        openEditor: "Open Editor"
    },
    he: {
        projectTitle: "פרויקט אתנה",
        teamPlaceholder: "הכנס שם קבוצה",
        openEditor: "פתח עורך"
    }
});

i18n.apply();

document.getElementById("teamForm").addEventListener("submit", event => {
    event.preventDefault();

    const team = document.getElementById("team").value.trim();

    if (team) {
        window.location.href = "/team/" + encodeURIComponent(team);
    }
});
