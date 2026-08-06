(function () {
  var A = window.EcoAuth;
  A.seedUsers();

  var session = A.getSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  var profile = A.getProfile() || session;
  var role = profile.role || "Citizen";
  var userName = profile.name || "User";

  var TITLES = {
    overview: ["Dashboard Overview", "Welcome back! Here's what's happening today."],
    bins: ["Smart bin monitoring", "Live fill levels across all zones. Bins above 90% trigger automatic alerts."],
    routes: ["Collection route optimization", "Routes rebuilt each morning from live bin data — no more empty stops."],
    segregate: ["Waste segregation & AI", "Learn to sort waste correctly or let the AI classifier do it for you."],
    complaints: ["Citizen complaint management", "Report overflowing bins or illegal dumping — nearest crew dispatched automatically."],
    rewards: ["Recycling reward program", "Segregate right, recycle often, and earn points that pay off."],
    analytics: ["Analytics & reporting", "Actionable insights for municipal decision makers."]
  };

  var ROLE_LABEL = { Citizen: "Citizen", Crew: "Collection crew", Authority: "Municipal authority" };

  /* ---------- user chrome ---------- */
  document.getElementById("userName").textContent = userName;
  document.getElementById("userRole").textContent = ROLE_LABEL[role] || role;
  document.getElementById("sideUser").textContent = userName;
  document.getElementById("sideRole").textContent = ROLE_LABEL[role] || role;
  document.getElementById("userAvatar").textContent = userName.charAt(0).toUpperCase();
  document.getElementById("userPts").textContent = session.points != null ? session.points : profile.points || 0;

  /* ---------- navigation ---------- */
  var navItems = Array.prototype.slice.call(document.querySelectorAll("#sideNav .nav-item"));
  var mobileNav = document.getElementById("mobileNav");
  var MOBILE = [
    ["overview", "&#128202;", "Home"],
    ["bins", "&#128296;", "Bins"],
    ["routes", "&#128662;", "Routes"],
    ["complaints", "&#128172;", "Complaints"],
    ["rewards", "&#127941;", "Rewards"],
    ["analytics", "&#128200;", "Analytics"]
  ];
  MOBILE.forEach(function (m) {
    var b = document.createElement("button");
    b.innerHTML = '<span class="n-ico">' + m[1] + "</span>" + m[2];
    b.setAttribute("data-page", m[0]);
    b.addEventListener("click", function () { showPage(m[0]); });
    mobileNav.appendChild(b);
  });

  var mobileButtons = Array.prototype.slice.call(mobileNav.querySelectorAll("button"));

  function showPage(page) {
    document.querySelectorAll(".page").forEach(function (p) { p.classList.remove("active"); });
    document.getElementById("page-" + page).classList.add("active");
    navItems.forEach(function (n) { n.classList.toggle("active", n.getAttribute("data-page") === page); });
    mobileButtons.forEach(function (n) { n.classList.toggle("active", n.getAttribute("data-page") === page); });
    document.getElementById("pageTitle").textContent = TITLES[page][0];
    document.getElementById("pageSub").textContent = TITLES[page][1];
    window.scrollTo(0, 0);
    if (page === "bins") renderBins();
    if (page === "routes") renderRoutes();
  }

  navItems.forEach(function (n) {
    n.addEventListener("click", function () { showPage(n.getAttribute("data-page")); });
  });

  document.getElementById("logoutBtn").addEventListener("click", function () {
    A.clearSession();
    window.location.href = "index.html";
  });

  /* ---------- data ---------- */
  var ZONES = ["Zone 1", "Zone 2", "Zone 3", "Zone 4"];
  var LOCS = {
    "Zone 1": ["Main Market Rd", "Bus Stand", "Clock Tower Sq", "Nagarpalika Office", "Temple St", "College Rd"],
    "Zone 2": ["Old Town Gate", "Fort Rd", "Haveli Lane", "Canal Bridge", "Park St", "Station Rd"],
    "Zone 3": ["Riverside Walk", "Boating Point", "Ghat Steps", "Ferry Terminal", "Meadow Park", "Lakeside"],
    "Zone 4": ["Tech Park Gate 1", "Tech Park Gate 3", "Startup Hub", "Cafeteria Sq", "Incubator Rd", "Food Court"]
  };

  var bins = [];
  (function buildBins() {
    ZONES.forEach(function (z) {
      var locs = LOCS[z];
      for (var i = 0; i < 6; i++) {
        var num = String(i + 1).padStart(2, "0");
        var id = z.replace("Zone ", "") + "-" + num;
        var offline = (i === 3 && z === "Zone 2");
        bins.push({
          id: id,
          zone: z,
          loc: locs[i],
          fill: offline ? null : Math.round(Math.random() * 100),
          temp: offline ? null : Math.round(28 + Math.random() * 18),
          last: offline ? "2 days ago" : Math.round(2 + Math.random() * 40) + " min ago",
          offline: offline
        });
      }
    });
  })();

  var complaints = [
    { id: "CMP-1042", type: "Overflowing bin", loc: "Near Clock Tower Sq", time: "1 hr ago", status: "Assigned", crew: "Truck 07" },
    { id: "CMP-1041", type: "Illegal dumping", loc: "Canal Bridge", time: "3 hrs ago", status: "In progress", crew: "Truck 04" },
    { id: "CMP-1040", type: "Missed collection", loc: "Haveli Lane", time: "5 hrs ago", status: "Open", crew: "Pending" },
    { id: "CMP-1039", type: "Litter / spillage", loc: "Boating Point", time: "8 hrs ago", status: "Resolved", crew: "Truck 02" },
    { id: "CMP-1038", type: "Damaged bin", loc: "Meadow Park", time: "Yesterday", status: "Resolved", crew: "Truck 05" }
  ];

  /* ---------- helpers ---------- */
  function fillClass(f) {
    if (f == null) return "gray";
    if (f >= 90) return "high";
    if (f >= 70) return "mid";
    return "low";
  }

  function fillPill(f) {
    if (f == null) return '<span class="pill gray">Offline</span>';
    if (f >= 90) return '<span class="pill red">' + f + '% · Critical</span>';
    if (f >= 70) return '<span class="pill amber">' + f + '% · High</span>';
    return '<span class="pill green">' + f + '% · OK</span>';
  }

  function fillColor(f) {
    if (f == null) return "#b9c4bf";
    if (f >= 90) return "#e0534b";
    if (f >= 70) return "#f5a623";
    return "#3ec086";
  }

  function pct(f) {
    if (f == null) return 0;
    return Math.min(100, Math.max(4, f));
  }

  /* ---------- overview ---------- */
  var week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var collections = [112, 138, 121, 152, 144, 98, 76];
  var overflows = [8, 6, 9, 4, 5, 12, 14];

  function renderOverview() {
    var bars = document.getElementById("overviewBars");
    var maxC = Math.max.apply(null, collections);
    var html = "";
    for (var i = 0; i < 7; i++) {
      var h = Math.round((collections[i] / maxC) * 100);
      html += '<div class="c-col"><div class="c-bar" style="height:' + h + '%"></div><span>' + week[i] + "</span></div>";
    }
    bars.innerHTML = html;

    var risk = bins.filter(function (b) { return b.fill != null && b.fill >= 70; })
      .sort(function (a, b) { return b.fill - a.fill; }).slice(0, 6);
    document.getElementById("riskTag").textContent = risk.filter(function (b) { return b.fill >= 90; }).length + " critical";
    document.getElementById("riskTable").innerHTML = risk.map(function (b) {
      var action = b.fill >= 90
        ? '<span class="pill red">Alert sent</span>'
        : '<button class="btn btn-ghost" style="padding:5px 10px;font-size:12px" onclick="EcoDashboard.dispatch(\'' + b.id + '\')">Dispatch</button>';
      return "<tr><td><div class=\"cell-badge\"><span class=\"mini\">&#128296;</span>" + b.id + "</div></td><td>" + b.loc + "</td><td>" + fillPill(b.fill) + "</td><td>" + (b.fill >= 90 ? "Critical" : "Approaching") + "</td><td>" + action + "</td></tr>";
    }).join("");

    renderMiniRoute();
  }

  function renderMiniRoute() {
    var critical = bins.filter(function (b) { return b.fill != null && b.fill >= 80; })
      .sort(function (a, b) { return b.fill - a.fill; }).slice(0, 4);
    var stops = critical.length ? critical : bins.slice(0, 4);
    document.getElementById("miniRoute").innerHTML = stops.map(function (b, i) {
      return '<div class="route-item"><div class="r-order">' + (i + 1) + '</div><div><div class="r-name">' + b.id + " &middot; " + b.loc + "</div><div class=\"r-meta\">" + b.fill + "% full &middot; " + b.zone + "</div></div><div class=\"r-dist\">" + (0.4 + i * 0.3).toFixed(1) + " km</div></div>";
    }).join("");
  }

  window.EcoDashboard = window.EcoDashboard || {};
  window.EcoDashboard.dispatch = function (id) {
    var b = bins.find(function (x) { return x.id === id; });
    if (!b) return;
    b.fill = Math.max(20, b.fill - 40);
    renderOverview();
    renderBins();
  };

  /* ---------- bins ---------- */
  function renderBins() {
    var zone = document.getElementById("zoneFilter").value;
    var list = zone === "all" ? bins : bins.filter(function (b) { return b.zone === zone; });

    var healthy = 0, warn = 0, crit = 0, off = 0;
    list.forEach(function (b) {
      if (b.offline) off++;
      else if (b.fill >= 90) crit++;
      else if (b.fill >= 70) warn++;
      else healthy++;
    });
    document.getElementById("binHealthy").textContent = healthy;
    document.getElementById("binWarn").textContent = warn;
    document.getElementById("binCrit").textContent = crit;
    document.getElementById("binOffline").textContent = off;

    var map = document.getElementById("binMap");
    map.innerHTML = list.map(function (b) {
      var f = b.fill;
      var fc = fillClass(f);
      var tile = "<div class=\"bin-tile\">"
        + "<div class=\"bin-top\"><span class=\"bin-id\">" + b.id + "</span><span class=\"bin-fill\" style=\"color:" + fillColor(f) + "\">" + (f == null ? "—" : f + "%") + "</span></div>"
        + "<div class=\"bin-loc\">" + b.loc + "<br>" + b.zone + "</div>"
        + '<div class="fill-track"><div class="fill ' + fc + '" style="width:' + pct(f) + '%"></div></div>'
        + '<div class="bin-foot"><span>' + (b.offline ? "Offline · sensor" : b.temp + "&deg;C") + "</span><span>" + b.last + "</span></div>"
        + "</div>";
      return tile;
    }).join("");
  }
  document.getElementById("zoneFilter").addEventListener("change", renderBins);

  /* ---------- routes ---------- */
  function makeRoute() {
    var stops = bins.filter(function (b) { return b.fill != null && b.fill >= 65; })
      .sort(function (a, b) { return b.fill - a.fill; }).slice(0, 8);
    var list = document.getElementById("routeList");
    list.innerHTML = stops.map(function (b, i) {
      return '<div class="route-item"><div class="r-order">' + (i + 1) + '</div><div><div class="r-name">' + b.id + " &middot; " + b.loc + "</div><div class=\"r-meta\">" + b.fill + "% full &middot; est. " + (3 + Math.round(b.fill / 20)) + " min</div></div><div class=\"r-dist\">" + (0.4 + i * 0.35).toFixed(1) + " km</div></div>";
    }).join("");
    document.getElementById("routeStats").textContent = stops.length + " stops &middot; 12.4 km &middot; est. 1h 05m";
  }
  function renderRoutes() { makeRoute(); }
  document.getElementById("genRouteBtn").addEventListener("click", function () {
    bins.forEach(function (b) {
      if (b.fill != null) b.fill = Math.max(5, Math.min(98, b.fill + Math.round(Math.random() * 6 - 2)));
    });
    makeRoute();
  });

  /* ---------- segregation ---------- */
  var SAMPLES = {
    banana: { ico: "&#127793;", title: "Wet / Biodegradable", desc: "Confidence 97% · Put it in the green bin — it will be composted." },
    bottle: { ico: "&#127795;", title: "Dry / Recyclable", desc: "Confidence 95% · Rinse, flatten, and drop it in the blue recycling bin." },
    battery: { ico: "&#9888;", title: "Hazardous", desc: "Confidence 99% · Never throw with normal waste. Use the e-waste drop box." }
  };
  function classify(sample) {
    var r = SAMPLES[sample] || SAMPLES.banana;
    var box = document.getElementById("aiResult");
    box.classList.add("show");
    document.getElementById("aiIco").innerHTML = r.ico;
    document.getElementById("aiTitle").textContent = r.title;
    document.getElementById("aiDesc").textContent = r.desc;
  }
  document.getElementById("aiUpload").addEventListener("click", function () {
    classify(Object.keys(SAMPLES)[Math.floor(Math.random() * 3)]);
  });
  document.querySelectorAll("[data-sample]").forEach(function (btn) {
    btn.addEventListener("click", function () { classify(btn.getAttribute("data-sample")); });
  });

  var segData = [
    ["Zone 1 · North Market", 72, "#f5a623"],
    ["Zone 2 · Old Town", 64, "#e0534b"],
    ["Zone 3 · Riverside", 81, "#3ec086"],
    ["Zone 4 · Tech Park", 91, "#1b9d68"]
  ];
  document.getElementById("segBars").innerHTML = segData.map(function (s) {
    return '<div class="hbar"><span class="hb-label">' + s[0] + '</span><div class="track"><div class="fill" style="width:' + s[1] + '%;background:' + s[2] + '"></div></div><span class="hb-val">' + s[1] + "%</span></div>";
  }).join("");

  /* ---------- complaints ---------- */
  var STATUS_PILL = {
    Open: '<span class="pill red">Open</span>',
    Assigned: '<span class="pill blue">Assigned</span>',
    "In progress": '<span class="pill amber">In progress</span>',
    Resolved: '<span class="pill green">Resolved</span>'
  };

  function renderComplaints() {
    document.getElementById("complaintBadge").textContent = complaints.filter(function (c) { return c.status !== "Resolved"; }).length;
    document.getElementById("compCount").textContent = complaints.length + " total";
    document.getElementById("complaintTable").innerHTML = complaints.map(function (c) {
      return "<tr><td>" + c.id + "</td><td>" + c.type + "</td><td>" + c.loc + "</td><td>" + c.time + "</td><td>" + (STATUS_PILL[c.status] || c.status) + "</td><td>" + c.crew + "</td></tr>";
    }).join("");
  }

  document.getElementById("complaintForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var type = document.getElementById("cType").value;
    var loc = document.getElementById("cLocation").value.trim();
    var desc = document.getElementById("cDesc").value.trim();
    if (!loc) { alert("Please enter a location."); return; }
    complaints.unshift({
      id: "CMP-" + (1043 + complaints.length),
      type: type,
      loc: loc + (desc ? " — " + desc : ""),
      time: "Just now",
      status: "Open",
      crew: "Pending"
    });
    renderComplaints();
    this.reset();
    alert("Complaint submitted! The nearest crew has been notified.");
  });

  /* ---------- analytics ---------- */
  var compData = [
    ["Biodegradable", 52, "#1b9d68"],
    ["Recyclable plastic", 14, "#3ec086"],
    ["Paper & cardboard", 17, "#f5a623"],
    ["Glass & metal", 6, "#3b82d6"],
    ["Hazardous / e-waste", 4, "#e0534b"],
    ["Reject / landfill", 7, "#6b7280"]
  ];
  document.getElementById("compBars").innerHTML = compData.map(function (c) {
    return '<div class="hbar"><span class="hb-label">' + c[0] + '</span><div class="track"><div class="fill" style="width:' + c[1] * 2 + '%;background:' + c[2] + '"></div></div><span class="hb-val">' + c[1] + "%</span></div>";
  }).join("");

  var costTrend = [2420, 2380, 2290, 2210, 2100, 2050, 1980, 1920, 1870, 1840, 1800, 1760];
  (function renderCostChart() {
    var w = 520, h = 200, pad = 10;
    var min = Math.min.apply(null, costTrend), max = Math.max.apply(null, costTrend);
    var span = max - min || 1;
    var pts = costTrend.map(function (v, i) {
      var x = pad + (i / (costTrend.length - 1)) * (w - pad * 2);
      var y = h - pad - ((v - min) / span) * (h - pad * 2 - 20);
      return x + "," + y;
    });
    var area = "0," + (h - pad) + " " + pts.join(" ") + " " + (w - pad) + "," + (h - pad);
    var last = pts[pts.length - 1].split(",");
    document.getElementById("costChart").innerHTML =
      '<svg viewBox="0 0 ' + w + " " + h + '">'
      + '<polygon points="' + area + '" fill="rgba(27,157,104,0.15)"/>'
      + '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#1b9d68" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="5" fill="#f5a623" stroke="#fff" stroke-width="2"/>'
      + '</svg>'
      + '<div class="col-bars" style="height:auto;margin-top:8px">' + costTrend.map(function (v, i) {
        return '<div class="c-col"><span style="margin-top:0">₹' + v.toLocaleString("en-IN") + "</span><span style=\"color:var(--muted);font-size:11px\">M" + (i + 1) + "</span></div>";
      }).join("") + '</div>';
  })();

  document.getElementById("exportBtn").addEventListener("click", function () {
    var rows = [
      ["Bin", "Zone", "Location", "Fill %", "Temperature C", "Last update"],
    ];
    bins.forEach(function (b) {
      rows.push([b.id, b.zone, b.loc, b.fill == null ? "offline" : b.fill, b.temp == null ? "-" : b.temp, b.last]);
    });
    var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ecobin_bin_report.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ---------- init ---------- */
  renderOverview();
  renderComplaints();
  renderBins();
})();
