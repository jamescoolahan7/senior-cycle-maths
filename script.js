
// ========================================
// SENIOR CYCLE MATHS
// Website Functionality
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // Curriculum Search

    const searchInput = document.getElementById("topic-search");
    const topicCards = document.querySelectorAll(".topic-card");

    if (searchInput) {

        const noResults = document.createElement("p");

        noResults.textContent =
            "No matching topics found. Try another search.";

        noResults.style.color = "#64748b";
        noResults.style.marginTop = "20px";
        noResults.setAttribute("role", "status");
        noResults.hidden = true;

        document.querySelector(".topic-grid").after(noResults);

        searchInput.addEventListener("input", function () {

            const searchTerm = searchInput.value
                .toLowerCase()
                .trim();

            let matches = 0;

            topicCards.forEach(function (card) {

                const cardText = card.textContent.toLowerCase();
                const isMatch = cardText.includes(searchTerm);

                card.hidden = !isMatch;

                if (isMatch) {
                    matches++;
                }

            });

            noResults.hidden = matches !== 0;

        });

    }


    // Active Navigation Links

    const navigationLinks =
        document.querySelectorAll(".navigation a");

    navigationLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navigationLinks.forEach(function (navLink) {
                navLink.classList.remove("active");
            });

            link.classList.add("active");

        });

    });


    // Automatically Update Copyright Year

    const footerParagraphs =
        document.querySelectorAll(".site-footer p");

    footerParagraphs.forEach(function (paragraph) {

        if (paragraph.textContent.includes("©")) {

            paragraph.textContent =
                "© " + new Date().getFullYear()
                + " Senior Cycle Maths";

        }

    });

});
