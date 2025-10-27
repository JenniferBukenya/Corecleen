// sidebar.js
document.addEventListener("DOMContentLoaded", () => {
  // Load sidebar and navbar dynamically
  loadComponent("sidebar.html", "sidebar-container");
  loadComponent("navbar.html", "navbar-container");

  function loadComponent(file, containerId) {
    fetch(file)
      .then(res => res.text())
      .then(data => {
        document.getElementById(containerId).innerHTML = data;

        // Only activate sidebar interactivity once loaded
        if (file === "sidebar.html") initSidebar();
      })
      .catch(err => console.error("Error loading component:", err));
  }

  function initSidebar() {
    const toggleBtn = document.querySelector("#menu-toggle");
    const sidebar = document.querySelector(".sidebar");

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
      });
    }
  }
});
