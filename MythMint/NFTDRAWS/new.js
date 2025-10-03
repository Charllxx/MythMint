document.addEventListener("DOMContentLoaded", function () {
    const themeToggle = document.getElementById("theme-toggle");
    const themeIcon = document.getElementById("theme-icon");
    const body = document.body;
    const menuBtn = document.querySelector(".menu-btn");

    // Mobile Menu Setup
    const mobileNav = document.createElement("nav");
    mobileNav.classList.add("mobile-nav");
    mobileNav.innerHTML = `
        <button class="close-btn">&times;</button>
        <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#mint">Mint</a></li>
            <li><a href="#marketplace">Marketplace</a></li>
            <li><a href="#community">Community</a></li>
            <li><a href="#profile">Profile</a></li>
        </ul>
    `;
    document.body.appendChild(mobileNav);
    const closeBtn = mobileNav.querySelector(".close-btn");

    // Load and Apply Saved Theme
    let currentTheme = localStorage.getItem("theme") || "dark";
    updateTheme(currentTheme);

    themeToggle.addEventListener("click", function () {
        currentTheme = currentTheme === "dark" ? "light" : "dark";
        updateTheme(currentTheme);
    });

    function updateTheme(mode) {
        if (mode === "light") {
            body.classList.add("light-mode");
            themeIcon.src = "contrast.png"; // Light mode icon
        } else {
            body.classList.remove("light-mode");
            themeIcon.src = "crescent-moon.png"; // Dark mode icon
        }
        localStorage.setItem("theme", mode);
    }

    // Mobile Menu Functions
    menuBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        mobileNav.style.right = "0";
    });

    closeBtn.addEventListener("click", function () {
        mobileNav.style.right = "-250px";
    });

    // Close menu when clicking outside
    document.addEventListener("click", function (event) {
        if (!mobileNav.contains(event.target) && event.target !== menuBtn) {
            mobileNav.style.right = "-250px";
        }
    });
});
