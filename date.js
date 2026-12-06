const dateTime = document.getElementById("dateTime");
const weekdays = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

// 5 → "05" болгоно
function twoDigits(number) {
    return String(number).padStart(2, "0");
}

function showDateTime() {
    const now = new Date();                  // одоогийн огноо, цаг

    const year = now.getFullYear();
    const month = now.getMonth() + 1;        // сар 0-ээс эхэлдэг тул +1
    const day = now.getDate();
    const weekday = weekdays[now.getDay()];  // 0 = Ням гараг

    const time = twoDigits(now.getHours()) + ":" +
                 twoDigits(now.getMinutes()) + ":" +
                 twoDigits(now.getSeconds());

    dateTime.textContent =
        year + " оны " + month + " сарын " + day + ", " +
        weekday + " гараг · " + time;
}

showDateTime();                              // шууд нэг удаа харуулна
setInterval(showDateTime, 1000);             // 1 секунд тутам шинэчилнэ