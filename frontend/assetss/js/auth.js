document.addEventListener("DOMContentLoaded", () => {
    const formLogin = document.getElementById("form-login");
    if (!formLogin) return;

    formLogin.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const tombol = formLogin.querySelector("button[type=submit]");
        tombol.disabled = true;

        try {
            const { ok, body } = await apiFetch("/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            if (!ok) {
                alert(body.message || "Login gagal!");
                return;
            }

            // Simpan token JWT + role dari server
            localStorage.setItem("token", body.token);
            localStorage.setItem("roleAkses", body.data.role);
            localStorage.setItem("username", body.data.username);

            if (body.data.role === "admin") {
                window.location.href = "frontend/admin/dashboard.html";
            } else {
                window.location.href = "index.html"; // halaman user belum dibuat -> beranda
            }
        } catch (err) {
            console.error(err);
            alert("Tidak bisa terhubung ke server. Pastikan backend sudah dijalankan (npm start).");
        } finally {
            tombol.disabled = false;
        }
    });
});
