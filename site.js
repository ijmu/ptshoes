(function () {
  var root = document.body;
  var languageButton = document.querySelector("[data-language-toggle]");
  var stored = localStorage.getItem("pt-language");
  var language = stored === "zh-CN" ? "zh-CN" : "en";

  // First-party stats only: counters stay in this browser (localStorage),
  // nothing is sent anywhere. Inspect via window.__ptStats.
  function track(name) {
    try {
      var stats = JSON.parse(localStorage.getItem("pt-stats") || "{}");
      stats[name] = (stats[name] || 0) + 1;
      localStorage.setItem("pt-stats", JSON.stringify(stats));
      window.__ptStats = stats;
    } catch (e) { /* storage unavailable: stats are best-effort */ }
    // Server-visible counter (first-party /api/track); failure is silent.
    try {
      var payload = JSON.stringify({ ev: name });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
      else fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true }).catch(function () {});
    } catch (e) { /* beacon is best-effort */ }
  }
  track("pageview");

  function applyLanguage(next) {
    language = next;
    try { localStorage.setItem("pt-language", language); } catch (e) { /* ignore */ }
    root.dataset.siteLang = language;
    document.documentElement.lang = language;
    if (languageButton) {
      languageButton.textContent = language === "en" ? "中文" : "EN";
      languageButton.setAttribute("aria-label", language === "en" ? "切换到中文" : "Switch to English");
    }
    document.querySelectorAll("[data-inquiry-hint]").forEach(function (hint) {
      var sku = hint.parentElement.querySelector("[data-inquiry]")?.getAttribute("data-inquiry") || "PT-CATALOG";
      hint.textContent = language === "zh-CN" ? "联系时请提供编号 " + sku + "。" : "Reference " + sku + " when you message us.";
    });
  }

  applyLanguage(language);
  if (languageButton) {
    languageButton.addEventListener("click", function () {
      applyLanguage(language === "en" ? "zh-CN" : "en");
      track("lang:" + language);
    });
  }

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = document.execCommand("copy");
    field.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function announce(messageEn, messageZh) {
    var message = language === "zh-CN" ? messageZh : messageEn;
    var status = document.querySelector("[data-copy-status]");
    if (status) status.textContent = message;
    // Toast: copy feedback must be visible where the tap happened (hero /
    // product cards), not only in the contact section far below.
    var toast = document.querySelector("[data-copy-toast]");
    if (toast) {
      toast.textContent = message;
      toast.classList.add("show");
    }
    window.clearTimeout(announce.timer);
    announce.timer = window.setTimeout(function () {
      if (status) status.textContent = "";
      if (toast) toast.classList.remove("show");
    }, 2800);
  }

  document.querySelectorAll("[data-copy-whatsapp]").forEach(function (button) {
    button.addEventListener("click", function () {
      track("whatsapp_copy"); track("copy_id");
      copyText("btc188").then(function (ok) {
        announce(ok ? "Copied btc188. Search this ID in WhatsApp." : "Copy failed — search for btc188 manually.", ok ? "已复制 btc188，请在 WhatsApp 中搜索此 ID。" : "复制失败，请手动搜索 btc188。" );
      });
    });
  });

  document.querySelectorAll("[data-inquiry]").forEach(function (link) {
    var sku = link.getAttribute("data-inquiry") || "PT-CATALOG";
    // Hints belong under product/contact CTAs only. Appending one inside the
    // fixed mobile bar or the hero grid squeezes the buttons (flex-basis:100%).
    var host = link.closest(".product-actions, .contact-actions");
    if (host) {
      var hint = document.createElement("small");
      hint.className = "inquiry-hint";
      hint.setAttribute("data-inquiry-hint", "");
      hint.textContent = language === "zh-CN" ? "联系时请提供编号 " + sku + "。" : "Reference " + sku + " when you message us.";
      host.appendChild(hint);
    }
    link.addEventListener("click", function () {
      track("inquiry:" + sku); track("cta_click"); track("cta:" + sku);
      var message = language === "zh-CN"
        ? "你好，我想咨询 " + sku + "。请提供当前实拍、可选颜色与尺码、价格、运费和预计配送时间。"
        : "Hi, I would like to ask about " + sku + ". Please share current photos, available colors and sizes, price, shipping cost, and estimated delivery time.";
      copyText(message).then(function (ok) {
        if (ok) announce("Inquiry copied — paste it into Telegram.", "咨询内容已复制，请粘贴到 Telegram。");
      });
    });
  });

  document.querySelectorAll("[data-copy-template]").forEach(function (button) {
    button.addEventListener("click", function () {
      track("template_copy"); track("copy_id");
      var template = language === "zh-CN"
        ? "你好 Andy，我想咨询编号 PT-___。我的常穿尺码是 ___，收货地区是 ___。请提供当前实拍、可选颜色与尺码、价格、运费和预计配送时间。"
        : "Hi Andy, I'm interested in reference PT-___. My usual size is ___ and my delivery destination is ___. Please share current photos, available options, price, shipping cost, and estimated delivery time.";
      copyText(template).then(function (ok) {
        announce(ok ? "Template copied — fill in the blanks and paste it into Telegram or WhatsApp." : "Copy failed — please type the reference code, size, and destination manually.", ok ? "模板已复制——填好空缺后粘贴到 Telegram 或 WhatsApp。" : "复制失败——请手动输入参考编号、尺码和收货地区。");
      });
    });
  });

  // FAQ single source: clone #faq-core into both slots (before-enquire + tail FAQ).
  var faqTpl = document.getElementById("faq-core");
  if (faqTpl) {
    document.querySelectorAll("[data-faq-core-slot]").forEach(function (slot) {
      slot.appendChild(faqTpl.content.cloneNode(true));
    });
  }

  // Numbered-card clicks (anywhere on the card, not only its CTA).
  document.querySelectorAll(".product-card").forEach(function (card) {
    card.addEventListener("click", function () {
      var link = card.querySelector("[data-inquiry]");
      track("card_click");
      if (link) track("card:" + link.getAttribute("data-inquiry"));
    });
  });

  var filters = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll("[data-category]");
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");
      track("filter:" + filter);
      filters.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      cards.forEach(function (card) {
        card.hidden = filter !== "all" && card.getAttribute("data-category") !== filter;
      });
    });
  });
})();
