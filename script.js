var base_url = "https://gamehub-backend-h1mk.onrender.com";
var all_games = [];
var PLACEHOLDER = "https://placehold.co/600x350/a855f7/ffffff?text=Vyntrix";

// show user text as text, never as HTML
function esc(value) {
    var div = document.createElement("div");
    div.textContent = value === null || value === undefined ? "" : value;
    return div.innerHTML.replace(/"/g, "&quot;");
}

function authheaders() {
    return { "Content-Type": "application/json", "Authorization": "Bearer " + localStorage.getItem("token") };
}

function getuser() {
    return localStorage.getItem("token") ? localStorage.getItem("username") : null;
}

function updatelinks() {
    var user = getuser();
    if (!user) return;
    var links = document.querySelectorAll("nav a");
    for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute("href");
        if (href && href !== "login.html" && href !== "register.html") {
            if (href.indexOf("?") === -1) {
                links[i].setAttribute("href", href + "?user=" + encodeURIComponent(user));
            }
        }
    }
}

function getgames() {
    updatelinks();
    var grid = document.getElementById("game-grid");
    if (!grid) return;
    grid.innerHTML = "<p>Loading...</p>";
    
    fetch(base_url + "/games")
        .then(function(res) { return res.json(); })
        .then(function(json) {
            if (json.success && json.data.length > 0) {
                all_games = json.data;
                showgames(all_games);
            } else {
                grid.innerHTML = "<p>No game found</p>";
            }
        })
        .catch(function() {
            alert("something went wrong");
        });
}

function showgames(games) {
    var grid = document.getElementById("game-grid");
    grid.innerHTML = "";
    if (games.length === 0) {
        grid.innerHTML = "<p>No game found</p>";
        return;
    }
    for (var i = 0; i < games.length; i++) {
        var g = games[i];
        var card = document.createElement("div");
        card.className = "game-card";
        
        var img = g.game_url;
        if (img === "placeholder") {
            img = PLACEHOLDER;
        }
        
        var user = getuser();
        var save_btn = '';
        if (user) {
            save_btn = '<button onclick="savegame(' + g.id + ', this)" class="btn-save">Save</button>';
        }

        card.innerHTML = 
            '<img src="' + esc(img) + '">' +
            '<div class="card-body">' +
                '<h3>' + esc(g.title) + '</h3>' +
                '<p>' + esc(g.genre) + '</p>' +
                '<span>⭐ ' + esc(g.rating) + '</span>' +
                save_btn +
            '</div>';
        grid.appendChild(card);
    }
}

function savegame(id, btn) {
    var user = getuser();
    fetch(base_url + "/games/save", {
        method: "POST",
        headers: authheaders(),
        body: JSON.stringify({ game_id: id })
    })
    .then(function(res) { return res.json(); })
    .then(function(json) {
        if (json.success) {
            btn.innerText = "Saved";
            btn.disabled = true;
            btn.style.opacity = "0.5";
        } else {
            alert(json.error);
        }
    });
}

function getcollection() {
    updatelinks();
    var grid = document.getElementById("game-grid");
    if (!grid) return;
    grid.innerHTML = "<p>Loading...</p>";
    
    var user = getuser();
    fetch(base_url + "/games/saved/" + encodeURIComponent(user), { headers: authheaders() })
        .then(function(res) { return res.json(); })
        .then(function(json) {
            if (json.success && json.data.length > 0) {
                showcollection(json.data);
            } else {
                grid.innerHTML = "<p>No saved games found</p>";
            }
        });
}

function showcollection(games) {
    var grid = document.getElementById("game-grid");
    grid.innerHTML = "";
    for (var i = 0; i < games.length; i++) {
        var g = games[i];
        var card = document.createElement("div");
        card.className = "game-card";
        var img = g.game_url === "placeholder" ? PLACEHOLDER : g.game_url;
        
        card.innerHTML = 
            '<img src="' + esc(img) + '">' +
            '<div class="card-body">' +
                '<h3>' + esc(g.title) + '</h3>' +
                '<p>' + esc(g.genre) + '</p>' +
                '<button onclick="unsavegame(' + g.id + ')" class="btn-del">Remove</button>' +
            '</div>';
        grid.appendChild(card);
    }
}

function unsavegame(id) {
    var user = getuser();
    fetch(base_url + "/games/save/" + id + "/" + user, { method: "DELETE", headers: authheaders() })
    .then(function() { getcollection(); });
}

function searchgames() {
    var q = document.getElementById("search-input").value.toLowerCase();
    var filtered = [];
    for (var i = 0; i < all_games.length; i++) {
        var g = all_games[i];
        if (g.title.toLowerCase().indexOf(q) === 0) {
            filtered.push(g);
        }
    }
    showgames(filtered);
}

function filtergenre() {
    var genre = document.getElementById("genre-filter").value;
    var filtered = [];
    for (var i = 0; i < all_games.length; i++) {
        var g = all_games[i];
        if (genre === "all" || g.genre === genre) {
            filtered.push(g);
        }
    }
    showgames(filtered);
}

function getrandom() {
    updatelinks();
    var box = document.getElementById("random-box");
    if (!box) return;
    box.innerHTML = "<p>Loading...</p>";
    
    fetch(base_url + "/games/random")
        .then(function(res) { return res.json(); })
        .then(function(json) {
            if (json.success) {
                var g = json.data;
                var img = g.game_url === "placeholder" ? PLACEHOLDER : g.game_url;
                box.innerHTML = 
                    '<img src="' + esc(img) + '">' +
                    '<h2>' + esc(g.title) + '</h2>' +
                    '<p><strong>' + esc(g.genre) + '</strong> • ⭐ ' + esc(g.rating) + '</p>' +
                    '<p>' + esc(g.description) + '</p>';
            }
        });
}

function loginuser() {
    var e = document.getElementById("email").value;
    var p = document.getElementById("password").value;
    
    fetch(base_url + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e, password: p })
    })
    .then(function(res) { return res.json(); })
    .then(function(json) {
        if (json.success) {
            localStorage.setItem("token", json.data.token);
            localStorage.setItem("username", json.data.username);
            window.location.href = "home.html?user=" + encodeURIComponent(json.data.username);
        } else {
            alert(json.error);
        }
    });
}

function registeruser() {
    var u = document.getElementById("username").value;
    var e = document.getElementById("email").value;
    var p = document.getElementById("password").value;
    
    fetch(base_url + "/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, email: e, password: p })
    })
    .then(function(res) { return res.json(); })
    .then(function(json) {
        if (json.success) {
            alert("Registered successfully!");
            window.location.href = "login.html";
        } else {
            alert(json.error);
        }
    });
}

function getprofilegames() {
    updatelinks();
    var list = document.getElementById("my-games-list");
    if (!list) return;
    list.innerHTML = "<p>Loading...</p>";
    
    var user = getuser();
    fetch(base_url + "/games")
        .then(function(res) { return res.json(); })
        .then(function(json) {
            if (json.success && json.data.length > 0) {
                list.innerHTML = "";
                var found = false;
                for (var i = 0; i < json.data.length; i++) {
                    var g = json.data[i];
                    if (g.developer_name === user) {
                        found = true;
                        var item = document.createElement("div");
                        item.className = "game-row";
                        item.innerHTML = 
                            '<div>' +
                                '<strong>' + esc(g.title) + '</strong><br>' +
                                '<span>' + esc(g.genre) + '</span>' +
                            '</div>' +
                            '<div>' +
                                '<button onclick="location.href=\'add.html?user=' + user + '&id=' + g.id + '\'">Update</button>' +
                                '<button onclick="deletegame(' + g.id + ')" class="btn-del">Delete</button>' +
                            '</div>';
                        list.appendChild(item);
                    }
                }
                if (!found) list.innerHTML = "<p>You haven't added any games yet.</p>";
            } else {
                list.innerHTML = "<p>No game found</p>";
            }
        });
}

function checkedit() {
    updatelinks();
    var url_params = new URLSearchParams(window.location.search);
    var id = url_params.get("id");
    if (!id) return;
    
    document.getElementById("page-title").innerText = "Update Game";
    fetch(base_url + "/games/" + id)
        .then(function(res) { return res.json(); })
        .then(function(json) {
            if (json.success) {
                var g = json.data;
                document.getElementById("game-id").value = g.id;
                document.getElementById("title").value = g.title;
                document.getElementById("genre").value = g.genre;
                document.getElementById("desc").value = g.description;
                document.getElementById("rating").value = g.rating;
            }
        });
}

function submitgame() {
    var id = document.getElementById("game-id").value;
    var t = document.getElementById("title").value;
    var g = document.getElementById("genre").value;
    var d = document.getElementById("desc").value;
    var r = document.getElementById("rating").value;
    var user = getuser();
    
    var method = id ? "PUT" : "POST";
    var url = id ? base_url + "/games/" + id : base_url + "/games";
    
    fetch(url, {
        method: method,
        headers: authheaders(),
        body: JSON.stringify({
            title: t, genre: g, description: d, rating: r,
            game_url: "placeholder", images: "placeholder",
            developer_name: user
        })
    })
    .then(function(res) { return res.json(); })
    .then(function(json) {
        if (json.success) {
            window.location.href = "profile.html?user=" + user;
        } else {
            alert(json.error);
        }
    });
}

function deletegame(id) {
    if (!confirm("Are you sure?")) return;
    fetch(base_url + "/games/" + id, { method: "DELETE", headers: authheaders() })
        .then(function() { getprofilegames(); });
}
// opening the login page logs out
if (window.location.pathname.indexOf("login.html") !== -1) {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
}
