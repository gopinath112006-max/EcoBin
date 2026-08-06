(function () {
  var A = window.EcoAuth;
  A.seedUsers();

  var isLoginMode = true;
  var selectedRole = "Citizen";

  var alertBox = document.getElementById("alertBox");
  var loginForm = document.getElementById("loginForm");
  var registerForm = document.getElementById("registerForm");
  var toggleAuth = document.getElementById("toggleAuth");
  var authAltText = document.getElementById("authAltText");
  var authTitle = document.getElementById("authTitle");
  var authSub = document.getElementById("authSub");
  var loginBtn = document.getElementById("loginBtn");
  var regBtn = document.getElementById("regBtn");
  var demoBtn = document.getElementById("demoBtn");

  if (A.getSession()) {
    window.location.href = "dashboard.html";
    return;
  }

  function showAlert(msg, type) {
    alertBox.textContent = msg;
    alertBox.className = "alert show " + (type || "error");
    setTimeout(function () { alertBox.className = "alert"; }, 5000);
  }

  function setMode(mode) {
    isLoginMode = mode === "login";
    loginForm.style.display = isLoginMode ? "block" : "none";
    registerForm.style.display = isLoginMode ? "none" : "block";
    authTitle.textContent = isLoginMode ? "Welcome back" : "Create your account";
    authSub.textContent = isLoginMode
      ? "Sign in to your EcoBin account."
      : "Join citizens, crews, and authorities making the city cleaner.";
    authAltText.textContent = isLoginMode ? "New to EcoBin?" : "Already have an account?";
    toggleAuth.textContent = isLoginMode ? "Create an account" : "Sign in instead";
    loginBtn.textContent = "Sign in";
    regBtn.textContent = "Create account";
  }

  toggleAuth.addEventListener("click", function (e) {
    e.preventDefault();
    setMode(isLoginMode ? "register" : "login");
  });

  document.getElementById("rolePicker").addEventListener("click", function (e) {
    var btn = e.target.closest(".role-opt");
    if (!btn) return;
    document.querySelectorAll(".role-opt").forEach(function (o) { o.classList.remove("active"); });
    btn.classList.add("active");
    selectedRole = btn.getAttribute("data-role");
  });

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("email").value.trim().toLowerCase();
    var password = document.getElementById("password").value;

    if (!email || !password) {
      showAlert("Please enter your email and password.");
      return;
    }

    var user = A.getUsers().find(function (u) {
      return u.email === email && u.password === password;
    });

    if (!user) {
      showAlert("Invalid email or password. Try demo@ecobin.city / demo123, or create an account.");
      return;
    }

    A.saveSession(user);
    window.location.href = "dashboard.html";
  });

  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("rName").value.trim();
    var email = document.getElementById("rEmail").value.trim().toLowerCase();
    var password = document.getElementById("rPassword").value;

    if (!name) { showAlert("Please enter your full name."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { showAlert("Please enter a valid email address."); return; }
    if (password.length < 6) { showAlert("Password must be at least 6 characters."); return; }

    var users = A.getUsers();
    if (users.some(function (u) { return u.email === email; })) {
      showAlert("An account with this email already exists. Please sign in.");
      return;
    }

    var user = {
      id: "u-" + Date.now(),
      name: name,
      email: email,
      password: password,
      role: selectedRole,
      points: 0
    };
    A.addUser(user);
    A.saveSession(user);
    window.location.href = "dashboard.html";
  });

  demoBtn.addEventListener("click", function () {
    var user = A.getUsers().find(function (u) { return u.email === "demo@ecobin.city"; });
    if (!user) { A.seedUsers(); user = A.getUsers().find(function (u) { return u.email === "demo@ecobin.city"; }); }
    A.saveSession(user);
    window.location.href = "dashboard.html";
  });

  setMode("login");
})();
