// Сагс: бүх хуудсан дээр header-т "BOOK A TABLE"-ийн хажууд гарна.
// Сагсны агуулга localStorage-д хадгалагдах тул хуудас солигдоход алга болохгүй.
(function () {
    "use strict";

    // ===== Цэс (үнэ нь menu/soup/sidedish/drink хуудастай ижил) =====
    var MENU = [
        { category: "Үндсэн хоол", items: [
            { id: "dweaji-bulgogi", name: "Тэжи бульгоги", price: 25000 },
            { id: "bulgogi", name: "Бульгоги", price: 28000 },
            { id: "jeyuk-bokkeum", name: "Чеюк бокым", price: 30000 },
            { id: "dakgalbi", name: "Дакгалби", price: 32000 }
        ] },
        { category: "Шөл", items: [
            { id: "budae-jjigae", name: "Буде Чигэ", price: 35000 },
            { id: "udon", name: "Үдэн Шөл", price: 25000 }
        ] },
        { category: "Нэмэлт хоол", items: [
            { id: "crispy-chicken", name: "Шаржигнуур Тахиа", price: 50000 },
            { id: "mixed-chicken", name: "Холимог Тахиа", price: 55000 },
            { id: "sauce-chicken", name: "Соустай Тахиа", price: 50000 }
        ] },
        { category: "Шар айраг", items: [
            { id: "cass", name: "Cass", price: 10000 },
            { id: "asahi", name: "Asahi", price: 15000 },
            { id: "asahi-bottle", name: "Asahi Bottle", price: 12000 },
            { id: "hoegaarden", name: "Hoegaarden", price: 13000 }
        ] },
        { category: "Ундаа", items: [
            { id: "soda", name: "Cola / Sprite / Fanta", price: 8000 },
            { id: "minute-maid", name: "Minute Maid", price: 6500 },
            { id: "fuze-tea", name: "Fuze Tea", price: 5500 }
        ] },
        { category: "Ус", items: [
            { id: "millenia", name: "Millenia", price: 8000 },
            { id: "bonaqua", name: "Bonaqua", price: 3500 },
            { id: "khujirt", name: "Khujirt", price: 4500 }
        ] }
    ];

    var KEY = "mapogu-cart";
    var MAX_QTY = 20;
    var itemById = {};
    MENU.forEach(function (g) {
        g.items.forEach(function (i) { itemById[i.id] = i; });
    });

    // ===== Төлөв =====
    var cart = load();
    var listeners = [];

    function load() {
        var result = {};
        try {
            var raw = JSON.parse(localStorage.getItem(KEY) || "{}");
            Object.keys(raw).forEach(function (id) {
                var q = Math.floor(Number(raw[id]));
                // зөвхөн цэсэнд байгаа бараа, зөв тоог хүлээж авна
                if (itemById[id] && q > 0) { result[id] = Math.min(MAX_QTY, q); }
            });
        } catch (e) {}
        return result;
    }

    function save() {
        try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
    }

    function money(n) { return n.toLocaleString("en-US") + "₮"; }

    function lines() {
        return Object.keys(cart).map(function (id) {
            var it = itemById[id];
            return { id: id, name: it.name, price: it.price,
                     qty: cart[id], sum: it.price * cart[id] };
        });
    }

    function total() {
        return lines().reduce(function (t, l) { return t + l.sum; }, 0);
    }

    function count() {
        return lines().reduce(function (t, l) { return t + l.qty; }, 0);
    }

    function change(id, delta) {
        if (!itemById[id]) { return; }
        var next = Math.min(MAX_QTY, Math.max(0, (cart[id] || 0) + delta));
        if (next === 0) { delete cart[id]; } else { cart[id] = next; }
        save();
        update();
    }

    function clear() {
        cart = {};
        save();
        update();
    }

    function update() {
        render();
        listeners.forEach(function (fn) { fn(); });
    }

    // ===== Element туслах =====
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) { e.className = cls; }
        if (text !== undefined) { e.textContent = text; }
        return e;
    }

    function button(cls, text, label, handler) {
        var b = el("button", cls, text);
        b.type = "button";
        if (label) { b.setAttribute("aria-label", label); }
        b.addEventListener("click", handler);
        return b;
    }

    // ===== Бүтэц (header товч + drawer) =====
    var toggle, badge, overlay, drawer, linesBox, emptyMsg, totalText,
        clearBtn, orderLink, menuBox, lastFocus;

    function build() {
        var header = document.querySelector("header");
        if (!header) { return; }

        toggle = el("button", "cart-btn");
        toggle.type = "button";
        toggle.setAttribute("aria-haspopup", "dialog");
        toggle.setAttribute("aria-expanded", "false");
        toggle.appendChild(el("span", "cart-icon", "🛒"));
        toggle.appendChild(el("span", "cart-btn-text", "САГС"));
        badge = el("span", "cart-badge", "0");
        toggle.appendChild(badge);
        toggle.addEventListener("click", open);

        var book = header.querySelector(".book-btn");
        if (book) { book.insertAdjacentElement("afterend", toggle); }
        else { header.appendChild(toggle); }

        overlay = el("div", "cart-overlay");
        overlay.hidden = true;
        overlay.addEventListener("click", close);

        drawer = el("aside", "cart-drawer");
        drawer.setAttribute("role", "dialog");
        drawer.setAttribute("aria-modal", "true");
        drawer.setAttribute("aria-label", "Сагс");
        drawer.hidden = true;

        var head = el("div", "cart-head");
        head.appendChild(el("h3", "", "Таны сагс"));
        head.appendChild(button("cart-close", "✕", "Сагс хаах", close));
        drawer.appendChild(head);

        var body = el("div", "cart-body");

        linesBox = el("ul", "cart-lines");
        emptyMsg = el("p", "cart-empty-msg", "Сагс хоосон байна. Доороос хоол, уух зүйл нэмнэ үү.");
        body.append(linesBox, emptyMsg);

        var details = el("details", "cart-menu");
        details.open = true;
        details.appendChild(el("summary", "", "Хоол, уух зүйл нэмэх"));
        menuBox = el("div", "cart-menu-list");
        MENU.forEach(function (group) {
            menuBox.appendChild(el("h4", "", group.category));
            group.items.forEach(function (item) {
                var row = el("div", "cart-menu-row");
                row.appendChild(el("span", "", item.name));
                row.appendChild(el("span", "cart-menu-price", money(item.price)));
                row.appendChild(button("cart-add", "+", item.name + " сагсанд нэмэх",
                    function () { change(item.id, 1); }));
                menuBox.appendChild(row);
            });
        });
        details.appendChild(menuBox);
        body.appendChild(details);
        drawer.appendChild(body);

        var foot = el("div", "cart-foot");
        var totalRow = el("div", "cart-total-row");
        totalRow.appendChild(el("span", "", "Нийт дүн:"));
        totalText = el("strong", "", "0₮");
        totalText.id = "cartDrawerTotal";
        totalRow.appendChild(totalText);
        foot.appendChild(totalRow);

        var actions = el("div", "cart-actions");
        clearBtn = button("cart-clear-btn", "Сагс хоослох", "", clear);
        orderLink = el("a", "cart-order", "захиалах");
        orderLink.href = "booking.html";
        actions.append(clearBtn, orderLink);
        foot.appendChild(actions);
        drawer.appendChild(foot);

        document.body.append(overlay, drawer);

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && !drawer.hidden) { close(); }
        });
    }

    function open() {
        lastFocus = document.activeElement;
        overlay.hidden = false;
        drawer.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("cart-open");
        drawer.querySelector(".cart-close").focus();
    }

    function close() {
        overlay.hidden = true;
        drawer.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("cart-open");
        if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
    }

    // ===== Дахин зурах (бүгд textContent-оор) =====
    function render() {
        if (!drawer) { return; }
        var ls = lines();
        var n = count();

        badge.textContent = n;
        badge.hidden = n === 0;
        toggle.setAttribute("aria-label", "Сагс: " + n + " зүйл, " + money(total()));

        linesBox.textContent = "";
        ls.forEach(function (l) {
            var li = el("li");
            li.appendChild(el("span", "cart-line-name", l.name));
            var qty = el("span", "cart-line-qty");
            qty.append(
                button("cart-qty-btn", "−", l.name + " хасах", function () { change(l.id, -1); }),
                el("span", "", String(l.qty)),
                button("cart-qty-btn", "+", l.name + " нэмэх", function () { change(l.id, 1); })
            );
            li.appendChild(qty);
            li.appendChild(el("span", "cart-line-sum", money(l.sum)));
            linesBox.appendChild(li);
        });

        emptyMsg.hidden = ls.length > 0;
        clearBtn.hidden = ls.length === 0;
        totalText.textContent = money(total());
    }

    // Өөр tab дээр сагс өөрчлөгдвөл энд ч шинэчилнэ
    window.addEventListener("storage", function (e) {
        if (e.key === KEY || e.key === null) { cart = load(); update(); }
    });

    // ===== Бусад скриптэд зориулсан API =====
    window.MapoguCart = {
        lines: lines,
        total: total,
        count: count,
        money: money,
        clear: clear,
        open: function () { if (drawer) { open(); } },
        onChange: function (fn) { listeners.push(fn); }
    };

    build();
    render();
})();