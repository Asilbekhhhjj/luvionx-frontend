
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://cdn.tailwindcss.com"></script>
  <title>LUVIONX Fanlar ro'yxati</title>
</head>
<body class="min-h-screen bg-slate-950 p-6 text-white">
  <main class="mx-auto max-w-6xl rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
    <h1 class="text-3xl font-black">Fanlar ro'yxati</h1>
    <p class="mt-2 text-slate-300">Ma'lumotlar MySQL bazadan real-time AJAX orqali olinadi.</p>
    <div id="subjects" class="mt-6 space-y-3"></div>
  </main>

  <script>
    async function loadSubjects() {
      const response = await fetch('subjects_api.php');
      const payload = await response.json();
      const container = document.getElementById('subjects');
      container.innerHTML = '';

      payload.data.forEach((subject) => {
        const row = document.createElement('button');
        row.className = 'grid w-full gap-3 rounded-3xl bg-white p-5 text-left text-slate-950 transition hover:-translate-y-1 hover:shadow-2xl md:grid-cols-[1fr_1fr_120px_140px] md:items-center';
        row.innerHTML = `
          <strong>${subject.subject_name}</strong>
          <span class="text-slate-500">${subject.teacher_name}</span>
          <span class="font-bold text-blue-600">${subject.topic_count} mavzu</span>
          <span class="font-bold text-violet-600">${subject.student_count} talaba</span>
        `;
        row.onclick = () => alert(`${subject.subject_name}\nO'qituvchi: ${subject.teacher_name}\nMavzu: ${subject.topic_count}\nTalaba: ${subject.student_count}`);
        container.appendChild(row);
      });
    }

    loadSubjects();
    setInterval(loadSubjects, 5000);
  </script>
</body>
</html>
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");