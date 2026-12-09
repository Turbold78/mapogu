const form = document.getElementById("bookingForm");
const done = document.getElementById("bookingDone");
const summary = document.getElementById("bookingSummary");
const errorBox = document.getElementById("bookingError");
const dateInput = document.getElementById("bDate");

// Өнгөрсөн өдрийг сонгохгүй болгоно (орон нутгийн огноо)
const now = new Date();
const today = now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0");
dateInput.min = today;

form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.textContent = "";

    if (dateInput.value < today) {
        errorBox.textContent = "Өнгөрсөн өдрийг сонгох боломжгүй.";
        return;
    }

    const booking = {
        name: document.getElementById("bName").value.trim(),
        phone: document.getElementById("bPhone").value,
        date: dateInput.value,
        time: document.getElementById("bTime").value,
        guests: document.getElementById("bGuests").value,
        note: document.getElementById("bNote").value.trim()
    };

    try {
        const list = JSON.parse(localStorage.getItem("mapogu-bookings") || "[]");
        list.push(booking);
        localStorage.setItem("mapogu-bookings", JSON.stringify(list));
    } catch (err) {
        errorBox.textContent = "Захиалгыг хадгалж чадсангүй.";
        return;
    }

    // textContent ашиглана: хэрэглэгчийн бичсэн текст код болохгүй
    summary.textContent = booking.name + ", " + booking.date + " " +
        booking.time + " цагт, " + booking.guests + " хүний ширээ.";
    form.hidden = true;
    done.hidden = false;
});