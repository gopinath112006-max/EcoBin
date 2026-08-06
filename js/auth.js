(function () {
  var USERS_KEY = "swm_users";
  var SESSION_KEY = "swm_session";
  var PROFILE_KEY = "swm_profile";

  var DEMO_USER = {
    id: "demo-1",
    name: "Aarav Sharma",
    email: "demo@ecobin.city",
    password: "demo123",
    role: "Citizen",
    points: 1250
  };

  function seedUsers() {
    var users = getUsers();
    if (!users.some(function (u) { return u.email === DEMO_USER.email; })) {
      users.push(DEMO_USER);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
    catch (e) { return null; }
  }

  function getProfile() {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null; }
    catch (e) { return null; }
  }

  function saveSession(user) {
    var session = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      points: user.points,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(PROFILE_KEY, JSON.stringify(session));
    return session;
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function addUser(user) {
    var users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  window.EcoAuth = {
    seedUsers: seedUsers,
    getUsers: getUsers,
    getSession: getSession,
    getProfile: getProfile,
    saveSession: saveSession,
    clearSession: clearSession,
    addUser: addUser
  };
})();
