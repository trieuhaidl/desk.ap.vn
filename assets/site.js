/* desk.ap.vn – thống kê ẩn danh (không cookie), đếm lượt bấm tải, thông báo + trạng thái phần mềm, form đăng ký.
   Máy chủ api.desk.ap.vn không trả lời thì trang vẫn chạy bình thường. */
(function () {
  var API = "https://api.desk.ap.vn";
  function beacon(path, obj) {
    try {
      var s = JSON.stringify(obj);
      if (navigator.sendBeacon) navigator.sendBeacon(API + path, new Blob([s], {type: "text/plain"}));
      else fetch(API + path, {method: "POST", body: s, keepalive: true, mode: "cors"});
    } catch (e) {}
  }
  beacon("/v1/hit", {p: location.pathname, r: document.referrer, w: window.innerWidth});

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[data-dl]");
    if (a) beacon("/v1/dl", {f: a.getAttribute("data-dl"), p: location.pathname});
  });

  fetch(API + "/v1/site", {mode: "cors"}).then(function (r) { return r.json(); }).then(function (s) {
    var n = s.notice || {};
    if (n.text) {
      var bar = document.createElement("div");
      bar.className = "notice " + (n.level === "warn" ? "warn-n" : "info-n");
      var w = document.createElement("div");
      w.className = "wrap";
      w.textContent = n.text + " ";
      if (n.link) { var l = document.createElement("a"); l.href = n.link; l.textContent = "Xem thêm"; w.appendChild(l); }
      bar.appendChild(w);
      var h = document.querySelector("header");
      h.parentNode.insertBefore(bar, h.nextSibling);
    }
    var apps = s.apps || {};
    Object.keys(apps).forEach(function (k) {
      var li = document.querySelector('[data-app="' + k + '"]');
      if (!li) return;
      var st = apps[k].status, act = li.querySelector(".act");
      if (st === "hidden") { li.hidden = true; return; }
      if (!act) return;
      if (st === "soon") { var sp = document.createElement("span"); sp.className = "act wait"; sp.textContent = "Sắp có"; act.replaceWith(sp); }
      if (st === "ready" && apps[k].url) {
        var a = document.createElement("a"); a.className = "act"; a.href = apps[k].url; a.textContent = "Tải về";
        a.setAttribute("data-dl", k); act.replaceWith(a);
      }
    });
  }).catch(function () {});

  document.querySelectorAll("form.lead").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var msg = f.querySelector(".lead-msg"), btn = f.querySelector("button");
      var d = {p: location.pathname};
      new FormData(f).forEach(function (v, k) { d[k] = v; });
      btn.disabled = true; msg.textContent = "Đang gửi…";
      fetch(API + "/v1/lead", {method: "POST", mode: "cors", headers: {"Content-Type": "application/json"}, body: JSON.stringify(d)})
        .then(function (r) { return r.json(); })
        .then(function (r) {
          msg.textContent = r.message || (r.status === "ok" ? "Đã gửi." : "Chưa gửi được.");
          if (r.status === "ok") f.reset();
        })
        .catch(function () { msg.textContent = "Chưa gửi được. Vui lòng gọi 0935 602 844 hoặc nhắn Zalo."; })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
