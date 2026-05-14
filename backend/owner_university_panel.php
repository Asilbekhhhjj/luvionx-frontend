<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
require_once __DIR__ . '/db.php';
session_start();
if (($_SESSION['role'] ?? null) !== 'owner') {
    http_response_code(403);
    exit('Faqat Owner uchun');
}
?>
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://cdn.tailwindcss.com"></script>
  <title>LUVIONX Universitetlar bazasi</title>
</head>
<body class="min-h-screen bg-slate-950 p-6 text-white">
  <main class="mx-auto max-w-5xl space-y-6">
    <section class="rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
      <p class="text-sm font-bold uppercase tracking-[0.3em] text-blue-200">Owner only</p>
      <h1 class="mt-2 text-3xl font-black">Universitetlar bazasi</h1>
      <div class="mt-6 grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <input id="name" class="rounded-3xl bg-white px-5 py-4 text-slate-950" placeholder="TATU yoki Webestr">
        <input id="location" class="rounded-3xl bg-white px-5 py-4 text-slate-950" placeholder="Toshkent yoki Jizzax">
        <button onclick="addUniversity()" class="rounded-3xl bg-blue-600 px-6 py-4 font-bold">Add</button>
      </div>
    </section>

    <section class="rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
      <h2 class="text-2xl font-black">Current Universities</h2>
      <div id="list" class="mt-5 space-y-3"></div>
    </section>
  </main>

  <script>
    async function loadUniversities() {
      const response = await fetch('universities_api.php');
      const payload = await response.json();
      const list = document.getElementById('list');
      list.innerHTML = '';
      payload.data.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'grid gap-3 rounded-3xl bg-white p-4 text-slate-950 md:grid-cols-[1fr_180px_auto] md:items-center';
        row.innerHTML = `
          <strong>${item.name}</strong>
          <span class="text-slate-500">${item.location}</span>
          <button class="rounded-2xl bg-rose-50 px-4 py-2 font-bold text-rose-700" onclick="deleteUniversity(${item.id})">O'chirish</button>
        `;
        list.appendChild(row);
      });
    }

    async function addUniversity() {
      const body = new URLSearchParams({
        name: document.getElementById('name').value,
        location: document.getElementById('location').value,
      });
      await fetch('universities_api.php', { method: 'POST', body });
      document.getElementById('name').value = '';
      document.getElementById('location').value = '';
      await loadUniversities();
    }

    async function deleteUniversity(id) {
      await fetch('universities_api.php', { method: 'DELETE', body: new URLSearchParams({ id }) });
      await loadUniversities();
    }

    loadUniversities();
  </script>
</body>
</html>
