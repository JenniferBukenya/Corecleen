(async function loadNavbar(){
  try {
    const res = await fetch('navbar.html');
    if(!res.ok) throw new Error('Navbar fetch failed');
    const html = await res.text();
    const container = document.getElementById('navbar-container');
    if(container) container.innerHTML = html;

    // optional: wire up header controls after injection
    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.addEventListener('click', () => alert('Signing out... (prototype)'));

    const contactBtn = document.getElementById('contactSupportBtn');
    const modal = document.getElementById('modal');
    if(contactBtn && modal){
      contactBtn.addEventListener('click', ()=> modal.classList.remove('hidden'));
    }
  } catch (err) {
    console.error('Could not load navbar:', err);
  }
})();