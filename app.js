const questions = [
 {q:"Which institution is known as the central bank of India?",o:["SBI","RBI","NABARD","SEBI"],a:1},
 {q:"The headquarters of NABARD is located in which city?",o:["New Delhi","Chennai","Mumbai","Hyderabad"],a:2},
 {q:"Which vitamin is produced in the human body with sunlight exposure?",o:["Vitamin A","Vitamin B12","Vitamin C","Vitamin D"],a:3},
 {q:"The term 'Repo Rate' is associated with which institution in India?",o:["RBI","SEBI","IRDAI","NITI Aayog"],a:0},
 {q:"Which is the largest planet in our Solar System?",o:["Earth","Saturn","Jupiter","Neptune"],a:2}
];
let current=0, answers={}, seconds=300, timerInterval;
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));document.getElementById(id).classList.remove('hidden');if(timerInterval)clearInterval(timerInterval);}
function startQuiz(){current=0;answers={};seconds=300;showPage('quiz');renderQuestion();timerInterval=setInterval(()=>{seconds--;document.getElementById('timer').textContent=fmt(seconds);if(seconds<=0)finishQuiz();},1000);}
function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function renderQuestion(){let item=questions[current];document.getElementById('progress').textContent=`Question ${current+1} of ${questions.length}`;document.getElementById('progressFill').style.width=((current+1)/questions.length*100)+'%';document.getElementById('questionText').textContent=item.q;let box=document.getElementById('options');box.innerHTML='';item.o.forEach((v,i)=>{let b=document.createElement('button');b.className='option'+(answers[current]===i?' selected':'');b.textContent=String.fromCharCode(65+i)+'. '+v;b.onclick=()=>{answers[current]=i;renderQuestion();};box.appendChild(b);});}
function nextQuestion(){if(current<questions.length-1){current++;renderQuestion();}else finishQuiz();}
function prevQuestion(){if(current>0){current--;renderQuestion();}}
function finishQuiz(){if(timerInterval)clearInterval(timerInterval);let score=questions.reduce((sum,q,i)=>sum+(answers[i]===q.a?1:0),0);showPage('result');document.getElementById('scoreTitle').textContent=`${score} / ${questions.length}`;document.getElementById('scoreText').textContent=`Correct answers: ${score} · Accuracy: ${Math.round(score/questions.length*100)}%`;}
function addQuestion(){let q=document.getElementById('newQuestion').value.trim(),o=[0,1,2,3].map(i=>document.getElementById('opt'+i).value.trim()),a=Number(document.getElementById('correct').value);if(!q||o.some(x=>!x)){document.getElementById('adminMessage').textContent='Please fill in the question and all four options.';return;}questions.push({q,o,a});document.getElementById('adminMessage').textContent='Question added to this browser session! Quiz now has '+questions.length+' questions.';document.getElementById('newQuestion').value='';[0,1,2,3].forEach(i=>document.getElementById('opt'+i).value='');}

async function registerStudent() {
  const name = document.getElementById("authName").value.trim();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  const message = document.getElementById("authMessage");

  if (!name || !email || !password) {
    message.textContent = "Please fill all fields.";
    return;
  }

  if (password.length < 6) {
    message.textContent = "Password must be at least 6 characters.";
    return;
  }

  const { data, error } = await window.supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name }
    }
  });

  if (error) {
    message.textContent = error.message;
    return;
  }

  message.textContent = "Registration successful! Check your email to confirm your account.";
}

async function loginStudent() {
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  const message = document.getElementById("authMessage");

  const { data, error } = await window.supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message.textContent = error.message;
    return;
  }

  message.textContent = "Login successful! Welcome to BankNova.";
  showPage("home");
}
async function createQuiz() {
  const title = document.getElementById("quizTitle").value.trim();
  const description = document.getElementById("quizDescription").value.trim();
  const subject = document.getElementById("quizSubject").value.trim();
  const duration = Number(document.getElementById("quizDuration").value);
  const message = document.getElementById("adminMessage");

  if (!title || !duration || duration < 1) {
    message.textContent = "Enter a quiz title and valid duration.";
    return;
  }

  const { data: { user }, error: authError } =
    await window.supabaseClient.auth.getUser();

  if (authError || !user) {
    message.textContent = "Please login with your admin account first.";
    return;
  }

  const { data: profile, error: profileError } =
    await window.supabaseClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (profileError || profile.role !== "admin") {
    message.textContent = "Admin access only.";
    return;
  }

  const { error } = await window.supabaseClient
    .from("quizzes")
    .insert([{
      title: title,
      description: subject ? subject + " - " + description : description,
      duration_minutes: duration,
      is_published: false,
      is_paid: false,
      price: 0
    }]);

  if (error) {
    message.textContent = error.message;
    return;
  }

  message.textContent = "Quiz created successfully! Now add questions.";
  document.getElementById("quizTitle").value = "";
  document.getElementById("quizDescription").value = "";
  document.getElementById("quizSubject").value = "";
}
