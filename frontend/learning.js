
/* =====================================
   CODEVERSE LEARNING HUB
   SEARCH AND CATEGORY FILTER
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("courseSearch");
    const categoryFilters = document.getElementById("categoryFilters");
    const videoCards = document.querySelectorAll(".video-card");
    const noCourses = document.getElementById("noCourses");

    if (!searchInput || !categoryFilters || videoCards.length === 0) {
        return;
    }

    let selectedCategory = "All";

    function filterVideos() {

        const searchText = searchInput.value.toLowerCase().trim();
        let visibleCount = 0;

        videoCards.forEach(function (card) {

            const tag = card.querySelector(".video-tag");
            const title = card.querySelector("h3");
            const description = card.querySelector(".video-info p");

            const category = tag
                ? tag.textContent.trim().toLowerCase()
                : "";

            const titleText = title
                ? title.textContent.toLowerCase()
                : "";

            const descriptionText = description
                ? description.textContent.toLowerCase()
                : "";

            const matchesSearch =
                titleText.includes(searchText) ||
                category.includes(searchText) ||
                descriptionText.includes(searchText);

            let matchesCategory = selectedCategory === "All";

            if (selectedCategory === "C") {

                matchesCategory =
                    category === "c programming" ||
                    category === "c++" ||
                    category === "c";

            } else if (selectedCategory !== "All") {

                matchesCategory =
                    category === selectedCategory.toLowerCase();

            }

            if (matchesSearch && matchesCategory) {

                card.style.display = "";
                visibleCount++;

            } else {

                card.style.display = "none";

            }

        });

        if (noCourses) {
            noCourses.hidden = visibleCount !== 0;
        }

    }

    // Search
    searchInput.addEventListener("input", filterVideos);

    // Category buttons
    categoryFilters.addEventListener("click", function (event) {

        const button = event.target.closest(".filter-btn");

        if (!button) return;

        selectedCategory = button.dataset.category || "All";

        categoryFilters.querySelectorAll(".filter-btn").forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        filterVideos();

    });

    filterVideos();

});
