import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, onSnapshot, setDoc, increment }
    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Firebase-ээс өгсөн өөрийн тохиргоогоо энд хуулна
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    appId: "YOUR_APP_ID"
};

const db = getFirestore(initializeApp(firebaseConfig));

document.querySelectorAll(".like-card").forEach(function (card) {
    const name = card.dataset.name;                  // taste эсвэл service
    const button = card.querySelector(".like-btn");
    const countText = card.querySelector(".like-count");
    const ref = doc(db, "likes", name);
    const key = "mapogu-like-" + name;

    let liked = false;
    try { liked = localStorage.getItem(key) === "yes"; } catch (e) {}

    function updateButton() {
        button.disabled = liked;
        button.classList.toggle("active", liked);
    }
    updateButton();

    // Тоо өөрчлөгдөх бүрд дэлгэц дээр шинэчилнэ
    onSnapshot(ref, function (snap) {
        const count = snap.exists() ? snap.data().count : 0;
        countText.textContent = count + " хүнд таалагдсан";
    }, function () {
        countText.textContent = "Тоог ачаалж чадсангүй";
    });

    button.addEventListener("click", async function () {
        liked = true;
        updateButton();                              // давхар дарахаас сэргийлнэ
        try {
            await setDoc(ref, { count: increment(1) }, { merge: true });
        } catch (e) {
            liked = false;
            updateButton();
            countText.textContent = "Алдаа гарлаа, дахин оролдоно уу";
            return;
        }
        try { localStorage.setItem(key, "yes"); } catch (e) {}
    });
});