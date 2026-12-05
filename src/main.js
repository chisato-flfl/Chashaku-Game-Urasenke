let masters = [];
let meiData = [];
let teaData = [];
let currentMode = 'quiz'; // 'etiquette', 'quiz', 'mei', or 'tea'
let currentQuestionIndex = 0;
let score = 0;
let currentMeiMonth = 7;
let currentMeiData = [];

const appContent = document.getElementById('game-content');

async function init() {
  try {
    const response = await fetch('/data.json');
    if (!response.ok) throw new Error('Failed to load data');
    const data = await response.json();
    masters = data.masters;
    meiData = data.meiData;
    teaData = data.teaData;
    console.log('Data loaded:', masters.length, 'masters,', meiData.length, 'mei,', teaData.length, 'tea names');
    
    setupNav();
    showStartScreen();
  } catch (error) {
    console.error('Initialization error:', error);
    appContent.innerHTML = `<p style="color: red;">データの読み込みに失敗しました。ページを再読み込みしてください。</p>`;
  }
}

function setupNav() {
  document.getElementById('btn-etiquette').addEventListener('click', () => switchMode('etiquette'));
  document.getElementById('btn-quiz').addEventListener('click', () => switchMode('quiz'));
  document.getElementById('btn-mei').addEventListener('click', () => switchMode('mei'));
  document.getElementById('btn-tea').addEventListener('click', () => switchMode('tea'));
  document.getElementById('btn-schedule').addEventListener('click', () => switchMode('schedule'));
}

function switchMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`btn-${mode}`);
  if (activeBtn) activeBtn.classList.add('active');
  
  if (mode === 'quiz') {
    startQuiz();
  } else if (mode === 'mei') {
    showMeiMenu();
  } else if (mode === 'tea') {
    startTeaQuiz();
  } else if (mode === 'schedule') {
    showSchedule();
  } else {
    startEtiquette();
  }
}

function showStartScreen() {
  appContent.innerHTML = `
    <div id="start-screen">
        <h2><ruby>裏千家<rt>うらせんけ</rt></ruby> <ruby>熊谷<rt>くまがい</rt></ruby><ruby>社中<rt>しゃちゅう</rt></ruby>へ<br>ようこそ</h2>
        <p>お<ruby>稽古<rt>けいこ</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>に、<ruby>正<rt>ただ</rt></ruby>しい<ruby>所作<rt>しょさ</rt></ruby>（<ruby>動画<rt>どうが</rt></ruby>）、<ruby>歴史<rt>れきし</rt></ruby>（<ruby>家元<rt>いえもと</rt></ruby>）、そして<ruby>季節<rt>きせつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby>をチェックしましょう。</p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <button id="start-etiquette" class="primary-btn"><ruby>作法<rt>さほう</rt></ruby>を<ruby>学<rt>まな</rt></ruby>ぶ</button>
          <button id="start-quiz" class="primary-btn"><ruby>家元<rt>いえもと</rt></ruby>を<ruby>学<rt>まな</rt></ruby>ぶ</button>
          <button id="start-mei" class="primary-btn"><ruby>銘<rt>めい</rt></ruby>を<ruby>学<rt>まな</rt></ruby>ぶ</button>
          <button id="start-tea" class="primary-btn">お<ruby>茶名<rt>ちゃめい</rt></ruby>を<ruby>学<rt>まな</rt></ruby>ぶ</button>
        </div>
    </div>
  `;
  document.getElementById('start-etiquette').addEventListener('click', () => switchMode('etiquette'));
  document.getElementById('start-quiz').addEventListener('click', () => switchMode('quiz'));
  document.getElementById('start-mei').addEventListener('click', () => switchMode('mei'));
  document.getElementById('start-tea').addEventListener('click', () => switchMode('tea'));
}

// --- Quiz Mode (Masters) ---
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  showQuestion();
}

function showQuestion() {
  if (currentQuestionIndex >= 10) {
    showResult('quiz');
    return;
  }
  
  const master = masters[Math.floor(Math.random() * masters.length)];
  const questionType = Math.random() > 0.5 ? 'id' : 'name';
  const options = generateOptions(masters, master, 'id');

  const questionText = questionType === 'id' 
    ? `${master.id}<ruby>代<rt>だい</rt></ruby><ruby>目<rt>め</rt></ruby>は？` 
    : `「<ruby>${master.name}<rt>${master.reading}</rt></ruby>」は<ruby>何<rt>なん</rt></ruby><ruby>代<rt>だい</rt></ruby><ruby>目<rt>め</rt></ruby>？`;

  appContent.innerHTML = `
    <div class="quiz-container">
        <div class="quiz-progress"><ruby>家元<rt>いえもと</rt></ruby>クイズ: <ruby>第<rt>だい</rt></ruby> ${currentQuestionIndex + 1} <ruby>問<rt>もん</rt></ruby> / 10</div>
        <div class="quiz-question">${questionText}</div>
        <div class="options-grid">
            ${options.map(opt => {
              const label = questionType === 'id' 
                ? `<ruby>${opt.name}<rt>${opt.reading}</rt></ruby>` 
                : `${opt.id}<ruby>代<rt>だい</rt></ruby>`;
              return `<button class="option-btn" data-id="${opt.id}">${label}</button>`;
            }).join('')}
        </div>
        <div id="quiz-feedback" class="feedback"></div>
    </div>
  `;

  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => checkAnswer(e.currentTarget, master, 'quiz'));
  });
}

// --- Mei Quiz Mode ---
function getMonthStr(month) {
  if (month === 12) return '<ruby>十二月<rt>じゅうにがつ</rt></ruby>';
  if (month === 11) return '<ruby>十一月<rt>じゅういちがつ</rt></ruby>';
  if (month === 10) return '<ruby>十月<rt>じゅうがつ</rt></ruby>';
  if (month === 9) return '<ruby>九月<rt>くがつ</rt></ruby>';
  if (month === 8) return '<ruby>八月<rt>はちがつ</rt></ruby>';
  return '<ruby>七月<rt>しちがつ</rt></ruby>';
}

function showMeiMenu() {
  appContent.innerHTML = `
    <div class="menu-container animate-in">
        <h2><ruby>茶杓<rt>ちゃしゃく</rt></ruby>の<ruby>銘<rt>めい</rt></ruby>クイズ</h2>
        <p>クイズに<ruby>挑戦<rt>ちょうせん</rt></ruby>する<ruby>月<rt>つき</rt></ruby>を<ruby>選<rt>えら</rt></ruby>んでください。</p>
        <div style="display: flex; flex-direction: column; gap: 1rem; align-items: center; margin-top: 2rem;">
          <button id="start-mei-12" class="primary-btn"><ruby>十二月<rt>じゅうにがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
          <button id="start-mei-11" class="primary-btn"><ruby>十一月<rt>じゅういちがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
          <button id="start-mei-10" class="primary-btn"><ruby>十月<rt>じゅうがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
          <button id="start-mei-9" class="primary-btn"><ruby>九月<rt>くがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
          <button id="start-mei-8" class="primary-btn"><ruby>八月<rt>はちがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
          <button id="start-mei-7" class="primary-btn"><ruby>七月<rt>しちがつ</rt></ruby>の<ruby>銘<rt>めい</rt></ruby></button>
        </div>
    </div>
  `;
  document.getElementById('start-mei-12').addEventListener('click', () => startMeiQuiz(12));
  document.getElementById('start-mei-11').addEventListener('click', () => startMeiQuiz(11));
  document.getElementById('start-mei-10').addEventListener('click', () => startMeiQuiz(10));
  document.getElementById('start-mei-9').addEventListener('click', () => startMeiQuiz(9));
  document.getElementById('start-mei-8').addEventListener('click', () => startMeiQuiz(8));
  document.getElementById('start-mei-7').addEventListener('click', () => startMeiQuiz(7));
}

function startMeiQuiz(month) {
  currentMeiMonth = month;
  currentMeiData = meiData.filter(m => m.month === month);
  currentQuestionIndex = 0;
  score = 0;
  showMeiQuestion();
}

function showMeiQuestion() {
  if (currentQuestionIndex >= 10) {
    showResult('mei');
    return;
  }
  
  const mei = currentMeiData[Math.floor(Math.random() * currentMeiData.length)];
  const options = generateOptions(currentMeiData, mei, 'mei');
  const monthStr = getMonthStr(currentMeiMonth);

  appContent.innerHTML = `
    <div class="quiz-container">
        <div class="quiz-progress">${monthStr}の<ruby>銘<rt>めい</rt></ruby>クイズ: <ruby>第<rt>だい</rt></ruby> ${currentQuestionIndex + 1} <ruby>問<rt>もん</rt></ruby> / 10</div>
        <div class="quiz-question" style="font-size: 2rem;">このヒントに<ruby>合<rt>あ</rt></ruby>う<ruby>銘<rt>めい</rt></ruby>は？<br><br><span style="color: var(--accent-gold);">「${mei.hint}」</span></div>
        <div class="options-grid">
            ${options.map(opt => `<button class="option-btn" data-mei="${opt.mei}"><ruby>${opt.mei}<rt>${opt.reading}</rt></ruby></button>`).join('')}
        </div>
        <div id="quiz-feedback" class="feedback"></div>
    </div>
  `;

  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => checkAnswer(e.currentTarget, mei, 'mei'));
  });
}

// --- Tea Quiz Mode ---
function startTeaQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  showTeaQuestion();
}

function showTeaQuestion() {
  if (currentQuestionIndex >= 10) {
    showResult('tea');
    return;
  }
  
  const tea = teaData[Math.floor(Math.random() * teaData.length)];
  const options = generateOptions(teaData, tea, 'name');

  appContent.innerHTML = `
    <div class="quiz-container">
        <div class="quiz-progress">お<ruby>茶名<rt>ちゃめい</rt></ruby>クイズ: <ruby>第<rt>だい</rt></ruby> ${currentQuestionIndex + 1} <ruby>問<rt>もん</rt></ruby> / 10</div>
        <div class="quiz-question" style="font-size: 2rem;">「<ruby>${tea.name}<rt>${tea.reading}</rt></ruby>」は<ruby>濃茶<rt>こいちゃ</rt></ruby>でしょうか、<ruby>薄茶<rt>うすちゃ</rt></ruby>でしょうか？<br><br><span style="color: var(--accent-gold); font-size: 1.2rem;">（${tea.preference}）</span></div>
        <div class="options-grid" style="grid-template-columns: 1fr 1fr;">
            <button class="option-btn" data-type="濃茶"><ruby>濃茶<rt>こいちゃ</rt></ruby></button>
            <button class="option-btn" data-type="薄茶"><ruby>薄茶<rt>うすちゃ</rt></ruby></button>
        </div>
        <div id="quiz-feedback" class="feedback"></div>
    </div>
  `;

  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => checkAnswer(e.currentTarget, tea, 'tea'));
  });
}

function generateOptions(data, correctItem, key) {
  let options = [correctItem];
  while (options.length < 4) {
    const randomItem = data[Math.floor(Math.random() * data.length)];
    if (!options.find(m => m[key] === randomItem[key])) {
      options.push(randomItem);
    }
  }
  return options.sort(() => Math.random() - 0.5);
}

function checkAnswer(btn, correctItem, type) {
  let selectedValue;
  let correctValue;
  
  if (type === 'quiz') {
    selectedValue = parseInt(btn.getAttribute('data-id'));
    correctValue = correctItem.id;
  } else if (type === 'mei') {
    selectedValue = btn.getAttribute('data-mei');
    correctValue = correctItem.mei;
  } else {
    selectedValue = btn.getAttribute('data-type');
    correctValue = correctItem.type;
  }
  
  const feedback = document.getElementById('quiz-feedback');
  
  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

  const isCorrect = selectedValue === correctValue;
  if (isCorrect) {
    score++;
    btn.classList.add('correct');
  } else {
    btn.classList.add('wrong');
  }

  if (type === 'quiz') {
    feedback.innerHTML = `
      <div class="result-animate animate-in">
        <p class="status-text ${isCorrect ? 'correct-text' : 'wrong-text'}">${isCorrect ? '<ruby>正解<rt>せいかい</rt></ruby>です' : '<ruby>惜<rt>お</rt></ruby>しいです'}</p>
        ${!isCorrect ? `<p><ruby>正解<rt>せいかい</rt></ruby>は <strong>${correctItem.id}<ruby>代<rt>だい</rt></ruby> ${correctItem.name}</strong> でした。</p>` : ''}
        <div class="master-card">
          <div class="master-badge">${correctItem.id}<ruby>代<rt>だい</rt></ruby></div>
          <h3><ruby>${correctItem.name}<rt>${correctItem.reading}</rt></ruby></h3>
          <p class="honorific">${correctItem.honorific}</p>
          <hr>
          <p class="master-desc">${correctItem.description || '<ruby>千家<rt>せんけ</rt></ruby><ruby>茶道<rt>さどう</rt></ruby>の<ruby>発展<rt>はってん</rt></ruby>に<ruby>大<rt>おお</rt></ruby>きく<ruby>寄与<rt>きよ</rt></ruby>されました。'}</p>
        </div>
        <button id="next-question" class="primary-btn"><ruby>次<rt>つぎ</rt></ruby>へ<ruby>進<rt>すす</rt></ruby>む</button>
      </div>
    `;
  } else if (type === 'mei') {
    feedback.innerHTML = `
      <div class="result-animate animate-in">
        <p class="status-text ${isCorrect ? 'correct-text' : 'wrong-text'}">${isCorrect ? '<ruby>正解<rt>せいかい</rt></ruby>です' : '<ruby>惜<rt>お</rt></ruby>しいです'}</p>
        <p><ruby>正解<rt>せいかい</rt></ruby>は <strong>${correctItem.mei}（${correctItem.reading}）</strong> です。</p>
        <div class="master-card">
          <p class="master-desc"><strong>${correctItem.mei}</strong>: ${correctItem.hint}</p>
        </div>
        <button id="next-question" class="primary-btn"><ruby>次<rt>つぎ</rt></ruby>へ<ruby>進<rt>すす</rt></ruby>む</button>
      </div>
    `;
  } else {
    feedback.innerHTML = `
      <div class="result-animate animate-in">
        <p class="status-text ${isCorrect ? 'correct-text' : 'wrong-text'}">${isCorrect ? '<ruby>正解<rt>せいかい</rt></ruby>です' : '<ruby>惜<rt>お</rt></ruby>しいです'}</p>
        <p><ruby>正解<rt>せいかい</rt></ruby>は <strong>${correctItem.type}</strong> です。</p>
        <div class="master-card">
          <p class="master-desc"><strong>${correctItem.name}（${correctItem.reading}）</strong>は<ruby>主<rt>おも</rt></ruby>に${correctItem.type}として<ruby>用<rt>もち</rt></ruby>いられます。<br>【お<ruby>好<rt>ごの</rt></ruby>み・<ruby>取扱<rt>とりあつかい</rt></ruby>】${correctItem.preference}</p>
        </div>
        <button id="next-question" class="primary-btn"><ruby>次<rt>つぎ</rt></ruby>へ<ruby>進<rt>すす</rt></ruby>む</button>
      </div>
    `;
  }
  
  document.getElementById('next-question').addEventListener('click', () => {
    currentQuestionIndex++;
    if (type === 'quiz') showQuestion();
    else if (type === 'mei') showMeiQuestion();
    else showTeaQuestion();
  });
}

function showResult(type) {
  let rank = "<ruby>初心者<rt>しょしんしゃ</rt></ruby>";
  if (score === 10) rank = "<ruby>皆伝<rt>かいでん</rt></ruby>";
  else if (score >= 8) rank = "<ruby>上級者<rt>じょうきゅうしゃ</rt></ruby>";
  else if (score >= 5) rank = "<ruby>中級者<rt>ちゅうきゅうしゃ</rt></ruby>";

  let title = 'クイズ <ruby>修了<rt>しゅうりょう</rt></ruby>';
  let restartFn;
  
  if (type === 'quiz') {
    title = '<ruby>家元<rt>いえもと</rt></ruby>クイズ <ruby>修了<rt>しゅうりょう</rt></ruby>';
    restartFn = startQuiz;
  } else if (type === 'mei') {
    const monthStr = getMonthStr(currentMeiMonth);
    title = `${monthStr}の<ruby>銘<rt>めい</rt></ruby>クイズ <ruby>修了<rt>しゅうりょう</rt></ruby>`;
    restartFn = () => startMeiQuiz(currentMeiMonth);
  } else {
    title = 'お<ruby>茶名<rt>ちゃめい</rt></ruby>クイズ <ruby>修了<rt>しゅうりょう</rt></ruby>';
    restartFn = startTeaQuiz;
  }

  appContent.innerHTML = `
    <div class="result-screen animate-in">
        <h2>${title}</h2>
        <div class="score-display">
            <span class="score-num">${score}</span> / 10 <ruby>正解<rt>せいかい</rt></ruby>
        </div>
        <p class="rank-text">あなたの<ruby>称号<rt>しょうごう</rt></ruby>: <span class="rank-badge">${rank}</span></p>
        <div class="result-actions">
            <button id="restart-quiz" class="primary-btn">もう<ruby>一度<rt>いちど</rt></ruby><ruby>挑戦<rt>ちょうせん</rt></ruby></button>
            <button id="back-to-home" class="nav-btn" style="margin-top: 1rem; color: white;">ホームへ<ruby>戻<rt>もど</rt></ruby>る</button>
        </div>
    </div>
  `;

  document.getElementById('restart-quiz').addEventListener('click', restartFn);
  document.getElementById('back-to-home').addEventListener('click', showStartScreen);
}

// --- Etiquette Mode ---
function startEtiquette() {
  appContent.innerHTML = `
    <div class="etiquette-container animate-in">
        <h2><ruby>作法<rt>さほう</rt></ruby>の<ruby>確認<rt>かくにん</rt></ruby>（<ruby>裏千家<rt>うらせんけ</rt></ruby>）</h2>
        <p>お<ruby>稽古<rt>けいこ</rt></ruby>の<ruby>前<rt>まえ</rt></ruby>に、<ruby>帛紗<rt>ふくさ</rt></ruby>（ふくさ）のさばき<ruby>方<rt>かた</rt></ruby>と<ruby>茶杓<rt>ちゃしゃく</rt></ruby>の<ruby>清<rt>きよ</rt></ruby>め<ruby>方<rt>かた</rt></ruby>を<ruby>確認<rt>かくにん</rt></ruby>しましょう。</p>
        
        <div class="video-category">
            <h2 class="category-title"><ruby>準備<rt>じゅんび</rt></ruby>（<ruby>道具<rt>どうぐ</rt></ruby>の<ruby>扱<rt>あつか</rt></ruby>い）</h2>
            <div class="video-section">
                <h3 class="video-title">1. <ruby>帛紗<rt>ふくさ</rt></ruby>のさばき<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">2:03</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/kVHSKHfkU_w" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            <div class="video-section">
                <h3 class="video-title">2. <ruby>茶杓<rt>ちゃしゃく</rt></ruby>の<ruby>清<rt>きよ</rt></ruby>め<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">3:05</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/Eye4IJpFMZw" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            <div class="video-section">
                <h3 class="video-title">3. <ruby>茶碗<rt>ちゃわん</rt></ruby>の<ruby>拭<rt>ふ</rt></ruby>き<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">4:03</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/XWFoc9TNzeM" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            <div class="video-section">
                <h3 class="video-title">4. <ruby>柄杓<rt>ひしゃく</rt></ruby>の<ruby>扱<rt>あつか</rt></ruby>い<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">6:18</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/a3X35nru5fM" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        </div>

        <div class="video-category" style="margin-top: 4rem;">
            <h2 class="category-title"><ruby>客<rt>きゃく</rt></ruby>の<ruby>作法<rt>さほう</rt></ruby>（<ruby>席入<rt>せきい</rt></ruby>り・<ruby>頂<rt>いただ</rt></ruby>き<ruby>方<rt>かた</rt></ruby>）</h2>
            <div class="video-section">
                <h3 class="video-title">5. <ruby>席入<rt>せきい</rt></ruby>り・<ruby>拝見<rt>はいけん</rt></ruby> <span class="duration-badge">2:29</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/k3lNvXyKytE" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            <div class="video-section">
                <h3 class="video-title">6. <ruby>薄茶<rt>うすちゃ</rt></ruby>の<ruby>頂<rt>いただ</rt></ruby>き<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">6:24</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/gcHH4yoVBeU" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
            <div class="video-section">
                <h3 class="video-title">7. お<ruby>菓子<rt>かし</rt></ruby>の<ruby>頂<rt>いただ</rt></ruby>き<ruby>方<rt>かた</rt></ruby> <span class="duration-badge">3:45</span></h3>
                <div class="video-container">
                    <iframe width="100%" height="315" src="https://www.youtube.com/embed/N7b2WXl3rIs" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        </div>

        <button id="back-home-from-etiquette" class="primary-btn" style="margin-top: 4rem;">ホームへ<ruby>戻<rt>もど</rt></ruby>る</button>
    </div>
  `;
  
  document.getElementById('back-home-from-etiquette').addEventListener('click', showStartScreen);
}

// Previous animation logic removed

function showSchedule() {
  const lessonDays = [8, 16, 22, 23, 29, 30];
  const daysInMonth = 31;
  const startDay = 5; // May 1st 2026 is Friday (0: Sun, 1: Mon, ..., 5: Fri)
  
  let calendarHtml = '';
  // Empty slots for days before the 1st
  for (let i = 0; i < startDay; i++) {
    calendarHtml += '<div class="calendar-day empty"></div>';
  }
  
  // Day slots
  for (let day = 1; day <= daysInMonth; day++) {
    const isLesson = lessonDays.includes(day);
    calendarHtml += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // January 2027
  const lessonDaysJanuary2027 = [15, 16, 22, 23, 29, 30];
  const daysInMonthJanuary2027 = 31;
  const startDayJanuary2027 = 5; // January 1st 2027 is Friday (5)
  
  let calendarHtmlJanuary2027 = '';
  for (let i = 0; i < startDayJanuary2027; i++) {
    calendarHtmlJanuary2027 += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthJanuary2027; day++) {
    const isLesson = lessonDaysJanuary2027.includes(day);
    calendarHtmlJanuary2027 += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // December
  const lessonDaysDecember = [4, 5, 11, 12, 18, 19, 26];
  const daysInMonthDecember = 31;
  const startDayDecember = 2; // December 1st 2026 is Tuesday (2)
  
  let calendarHtmlDecember = '';
  for (let i = 0; i < startDayDecember; i++) {
    calendarHtmlDecember += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthDecember; day++) {
    const isLesson = lessonDaysDecember.includes(day);
    calendarHtmlDecember += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // November
  const lessonDaysNovember = [13, 20, 21, 27, 28];
  const daysInMonthNovember = 30;
  const startDayNovember = 0; // November 1st 2026 is Sunday (0)
  
  let calendarHtmlNovember = '';
  for (let i = 0; i < startDayNovember; i++) {
    calendarHtmlNovember += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthNovember; day++) {
    const isLesson = lessonDaysNovember.includes(day);
    calendarHtmlNovember += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // October
  const lessonDaysOctober = [2, 9, 10, 17, 23, 24, 30, 31];
  const daysInMonthOctober = 31;
  const startDayOctober = 4; // October 1st 2026 is Thursday (4)
  
  let calendarHtmlOctober = '';
  for (let i = 0; i < startDayOctober; i++) {
    calendarHtmlOctober += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthOctober; day++) {
    const isLesson = lessonDaysOctober.includes(day);
    calendarHtmlOctober += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // September
  const lessonDaysSeptember = [11, 12, 18, 19, 25, 26];
  const daysInMonthSeptember = 30;
  const startDaySeptember = 2; // September 1st 2026 is Tuesday (2)
  
  let calendarHtmlSeptember = '';
  for (let i = 0; i < startDaySeptember; i++) {
    calendarHtmlSeptember += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthSeptember; day++) {
    const isLesson = lessonDaysSeptember.includes(day);
    calendarHtmlSeptember += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // August
  const lessonDaysAugust = [7, 8, 21, 22, 28, 29];
  const daysInMonthAugust = 31;
  const startDayAugust = 6; // August 1st 2026 is Saturday (6)
  
  let calendarHtmlAugust = '';
  for (let i = 0; i < startDayAugust; i++) {
    calendarHtmlAugust += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthAugust; day++) {
    const isLesson = lessonDaysAugust.includes(day);
    calendarHtmlAugust += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // July
  const lessonDaysJuly = [3, 4, 10, 11, 24, 25];
  const daysInMonthJuly = 31;
  const startDayJuly = 3; // July 1st 2026 is Wednesday (3)
  
  let calendarHtmlJuly = '';
  for (let i = 0; i < startDayJuly; i++) {
    calendarHtmlJuly += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthJuly; day++) {
    const isLesson = lessonDaysJuly.includes(day);
    calendarHtmlJuly += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  // June
  const lessonDaysJune = [5, 6, 13, 19, 26, 27];
  const daysInMonthJune = 30;
  const startDayJune = 1; // June 1st 2026 is Monday (1)
  
  let calendarHtmlJune = '';
  for (let i = 0; i < startDayJune; i++) {
    calendarHtmlJune += '<div class="calendar-day empty"></div>';
  }
  
  for (let day = 1; day <= daysInMonthJune; day++) {
    const isLesson = lessonDaysJune.includes(day);
    calendarHtmlJune += `
      <div class="calendar-day ${isLesson ? 'lesson-day' : ''}">
        <span class="day-num">${day}</span>
        ${isLesson ? '<span class="lesson-label">お<ruby>稽古<rt>けいこ</rt></ruby></span>' : ''}
      </div>
    `;
  }

  appContent.innerHTML = `
    <div class="schedule-container animate-in">
        <h2>お<ruby>稽古<rt>けいこ</rt></ruby>カレンダー</h2>
        <p><ruby>熊谷<rt>くまがい</rt></ruby><ruby>社中<rt>しゃちゅう</rt></ruby>のお<ruby>稽古<rt>けいこ</rt></ruby><ruby>日<rt>び</rt></ruby>は<ruby>以下<rt>いか</rt></ruby>の<ruby>通<rt>とお</rt></ruby>りです。</p>
        
        <h3 style="margin-top: 1rem; margin-bottom: 0.5rem;">2027<ruby>年<rt>ねん</rt></ruby> <ruby>一月<rt>いちがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlJanuary2027}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>十二月<rt>じゅうにがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlDecember}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>十一月<rt>じゅういちがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlNovember}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>十月<rt>じゅうがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlOctober}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>九月<rt>くがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlSeptember}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>八月<rt>はちがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlAugust}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>七月<rt>しちがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlJuly}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>六月<rt>ろくがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtmlJune}
            </div>
        </div>

        <h3 style="margin-top: 2rem; margin-bottom: 0.5rem;"><ruby>五月<rt>ごがつ</rt></ruby></h3>
        <div class="calendar-card">
            <div class="calendar-header">
                <div><ruby>日<rt>にち</rt></ruby></div><div><ruby>月<rt>げつ</rt></ruby></div><div><ruby>火<rt>か</rt></ruby></div><div><ruby>水<rt>すい</rt></ruby></div><div><ruby>木<rt>もく</rt></ruby></div><div><ruby>金<rt>きん</rt></ruby></div><div><ruby>土<rt>ど</rt></ruby></div>
            </div>
            <div class="calendar-grid">
                ${calendarHtml}
            </div>
        </div>

        <div class="info-section">
            <div class="info-item">
                <span class="info-label"><ruby>場所<rt>ばしょ</rt></ruby></span>
                <span class="info-value"><ruby>熊谷<rt>くまがい</rt></ruby><ruby>社中<rt>しゃちゅう</rt></ruby> <ruby>茶室<rt>ちゃしつ</rt></ruby></span>
            </div>
            <div class="info-item">
                <span class="info-label"><ruby>備考<rt>びこう</rt></ruby></span>
                <span class="info-value">お<ruby>時間<rt>じかん</rt></ruby>は<ruby>通常<rt>つうじょう</rt></ruby> 13:30〜17:00 です。<br><ruby>変更<rt>へんこう</rt></ruby>がある<ruby>場合<rt>ばあい</rt></ruby>は<ruby>別途<rt>べっと</rt></ruby>ご<ruby>連絡<rt>れんらく</rt></ruby>いたします。</span>
            </div>
        </div>

        <button id="back-home-from-schedule" class="primary-btn" style="margin-top: 2rem;">ホームへ<ruby>戻<rt>もど</rt></ruby>る</button>
    </div>
  `;
  document.getElementById('back-home-from-schedule').addEventListener('click', showStartScreen);
}

init();
