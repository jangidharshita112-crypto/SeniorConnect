// APNA FIREBASE CONFIG YAHAN RAKHEIN
const firebaseConfig = {
  apiKey: "AIzaSyAzPx0zFPFSp01UmffYf_D5-2QfPTgDHLs",
  authDomain: "seniorconnect-a3864.firebaseapp.com",
  projectId: "seniorconnect-a3864",
  storageBucket: "seniorconnect-a3864.firebasestorage.app",
  messagingSenderId: "38458543942",
  appId: "1:38458543942:web:9567dd581bb806e151df47",
  measurementId: "G-NLMD2CYTHF"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

let currentUser = { name: "", role: "", email: "", phone: "Not Added" };

function login() {
    currentUser.name = document.getElementById('username').value;
    currentUser.role = document.getElementById('role').value;
    currentUser.email = document.getElementById('user-email').value;
    if (!currentUser.name || !currentUser.email || !currentUser.role) return alert("Please fill all details!");

    document.getElementById('login-page').style.display = 'none';
    document.getElementById('dashboard').style.display = 'flex';
    document.getElementById('display-name').innerText = currentUser.name;
    if (currentUser.role === 'senior') document.getElementById('senior-post-area').style.display = 'block';
    loadPostsFromDB();
}

function showSection(id, el) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    document.querySelectorAll('.nav-links i').forEach(i => i.classList.remove('active'));
    el.classList.add('active');
    
    // Section Title change
    const titles = {'home-section': 'Home Feed', 'search-section': 'Search Seniors', 'contact-list-section': 'Directory', 'profile-section': 'My Profile'};
    document.getElementById('section-title').innerText = titles[id];

    if(id === 'contact-list-section') loadContactDirectory();
    if(id === 'profile-section') updateProfileUI();
}

async function addPost() {
    const text = document.getElementById('post-text').value;
    if(!text) return;
    await db.collection("posts").add({
        name: currentUser.name,
        role: currentUser.role,
        phone: currentUser.phone,
        content: text,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById('post-text').value = "";
    alert("Post added successfully! ✨");
}

function loadPostsFromDB() {
    db.collection("posts").orderBy("timestamp", "desc").onSnapshot(snap => {
        const feed = document.getElementById('feed-container');
        feed.innerHTML = "";
        snap.forEach(doc => {
            const p = doc.data();
            const card = document.createElement('div');
            card.className = "post-card";
            card.innerHTML = `<div style="margin-bottom:8px"><strong>👤 ${p.name}</strong> <small style="color:#888; margin-left:10px">${p.role}</small></div><p>${p.content}</p>`;
            feed.appendChild(card);
        });
    });
}

function loadContactDirectory() {
    db.collection("posts").onSnapshot(snap => {
        const grid = document.getElementById('contact-grid');
        grid.innerHTML = "";
        let seen = new Set();
        snap.forEach(doc => {
            const d = doc.data();
            if (d.phone && d.phone !== "Not Added" && !seen.has(d.name)) {
                seen.add(d.name);
                const card = document.createElement('div');
                card.className = "contact-item-card";
                card.innerHTML = `<i class="fas fa-user-circle" style="font-size:40px; color:#764ba2; margin-bottom:10px"></i><h4>${d.name}</h4><p style="font-size:12px; color:#888">${d.role}</p><a href="https://wa.me/${d.phone}" target="_blank" class="wa-btn"><i class="fab fa-whatsapp"></i> WhatsApp</a>`;
                grid.appendChild(card);
            }
        });
    });
}

function editContact() {
    const p = prompt("WhatsApp Number (with 91):");
    if(p) { currentUser.phone = p; updateProfileUI(); }
}

function updateProfileUI() {
    document.getElementById('profile-display-name').innerText = currentUser.name;
    document.getElementById('saved-email').innerText = currentUser.email;
    document.getElementById('saved-phone').innerText = currentUser.phone;
}

function logout() { location.reload(); }