// --- データ定義 ---
// 通常のお題リスト（自己紹介）
const normalQuestions = [
  "最近ハマっていることは？",
  "休日の主な過ごし方は？",
  "一番好きな食べ物は？",
  "最近買ってよかったものは？",
  "子どもの頃の夢は何だった？",
  "もし100万円あったら何に使う？",
  "好きな映画やアニメ、ドラマは？",
  "一番リラックスできる時間は？",
  "今まで行った旅行先で一番良かった場所は？",
  "自分の性格をひと言で表すと？",
  "最近笑ったエピソードを教えて！",
  "実は苦手なこと・ものは？",
  "もし一つだけ魔法が使えるなら？",
  "カラオケの十八番（よく歌う曲）は？",
  "ペットを飼うなら何がいい？"
];

// スペシャルお題（共通点探し）リスト
const specialQuestions = [
  "【共通点ミッション】\n全員の「共通の趣味」を1つ見つけて！",
  "【共通点ミッション】\n全員に共通する「好きな食べ物」を発見せよ！",
  "【共通点ミッション】\n全員の「共通の苦手なもの」を探し出せ！",
  "【共通点ミッション】\n全員が「行ったことがある都道府県」を1つ見つけて！",
  "【多数決ミッション】\n全員が「インドア派」か「アウトドア派」か多数決をとって！"
];

// クイズお題（他己紹介・予想）リスト
const quizQuestions = [
  "第一印象クイズ！\nこの人、実は「〇〇」が好きそう！\nみんなで予想して、本人が正解発表！",
  "予想クイズ！\nこの人の「休日の過ごし方」はなんでしょう？",
  "予想クイズ！\nこの人が「最近買った一番高いもの」はなんでしょう？",
  "予想クイズ！\nこの人が「学生時代にやっていた部活」は何？"
];

// --- 状態管理 ---
let players = [];
let currentTurn = 1;
const MAX_TURNS_PER_PLAYER = 2; // 1人あたりの回答回数
let totalTurns = 0;
let usedNormalQuestions = [];
let usedSpecialQuestions = [];
let usedQuizQuestions = [];

// --- DOM要素 ---
// Screens
const screenStart = document.getElementById('screen-start');
const screenGame = document.getElementById('screen-game');
const screenResult = document.getElementById('screen-result');

// Elements
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnRestart = document.getElementById('btn-restart');
const turnCountEl = document.getElementById('turn-count');
const maxTurnsEl = document.getElementById('max-turns');

// Game Area
const rouletteArea = document.getElementById('roulette-area');
const roulettePlayer = document.getElementById('roulette-player');
const questionArea = document.getElementById('question-area');
const targetPlayerName = document.getElementById('target-player-name');
const questionText = document.getElementById('question-text');
const questionBadge = document.getElementById('question-badge');
const hintText = document.getElementById('hint-text');

// 新規アクションエリア
const actionArea = document.getElementById('action-area');
const btnReveal = document.getElementById('btn-reveal');
const btnLink = document.getElementById('btn-link');

// --- イベントリスナー ---
btnStart.addEventListener('click', startGame);
btnNext.addEventListener('click', nextTurn);
btnRestart.addEventListener('click', resetGame);
btnLink.addEventListener('click', fireConfetti);
btnReveal.addEventListener('click', () => {
  hintText.innerHTML = "<strong>✨ 正解発表！ ✨</strong><br>予想は当たりましたか？";
  btnReveal.style.display = "none";
});

// --- ゲームロジック ---
function startGame() {
  // プレイヤー名の取得
  const inputs = document.querySelectorAll('.player-name');
  players = [];
  inputs.forEach(input => {
    const val = input.value.trim();
    if (val) players.push(val);
  });

  if (players.length < 2) {
    alert("最低2人以上のプレイヤー名を入力してください！");
    return;
  }

  // 初期化
  currentTurn = 1;
  totalTurns = players.length * MAX_TURNS_PER_PLAYER;
  maxTurnsEl.textContent = totalTurns;
  usedNormalQuestions = [];
  usedSpecialQuestions = [];

  // 画面遷移
  switchScreen(screenStart, screenGame);
  
  // 最初のターン開始
  startRoulette();
}

function nextTurn() {
  currentTurn++;
  if (currentTurn > totalTurns) {
    // ゲーム終了
    switchScreen(screenGame, screenResult);
  } else {
    turnCountEl.textContent = currentTurn;
    startRoulette();
  }
}

function startRoulette() {
  // 表示の切り替え
  questionArea.classList.add('hidden');
  rouletteArea.classList.remove('hidden');
  
  // ルーレットアニメーション開始
  roulettePlayer.classList.add('spin-anim');
  
  let spinCount = 0;
  const spinInterval = setInterval(() => {
    roulettePlayer.textContent = players[spinCount % players.length] + " ？";
    spinCount++;
  }, 100);

  // 2秒後にルーレット停止
  setTimeout(() => {
    clearInterval(spinInterval);
    roulettePlayer.classList.remove('spin-anim');
    
    // 選ばれるプレイヤー（順番に均等になるようにするが、ここではシンプルにランダム、または順番）
    // 順番にする場合
    const targetPlayer = players[(currentTurn - 1) % players.length];
    roulettePlayer.textContent = targetPlayer + " !";

    // 1秒後にお題表示
    setTimeout(() => {
      showQuestion(targetPlayer);
    }, 1000);

  }, 2000);
}

function showQuestion(playerName) {
  rouletteArea.classList.add('hidden');
  questionArea.classList.remove('hidden');
  
  // アクションエリアの初期化
  actionArea.classList.add('hidden');
  btnReveal.style.display = "inline-block";

  // お題のランダム抽選ロジック
  // 1ターン目は通常、それ以外は通常(50%)、共通点(25%)、クイズ(25%)の割合にする
  let questionType = 'normal';
  if (currentTurn !== 1) {
    const r = Math.random();
    if (r < 0.25) questionType = 'special';
    else if (r < 0.5) questionType = 'quiz';
  }

  if (questionType === 'special') {
    // 共通点お題
    targetPlayerName.textContent = "全員参加！";
    const q = getRandomQuestion(specialQuestions, usedSpecialQuestions);
    questionText.textContent = q;
    questionText.className = "question-text special-text";
    questionBadge.textContent = "🤝 共通点探し";
    questionBadge.className = "badge special";
    hintText.textContent = "みんなで話し合って共通点を見つけよう！見つけたら Link! を押してね！";
  } else if (questionType === 'quiz') {
    // クイズお題
    targetPlayerName.textContent = playerName + " さん について";
    const q = getRandomQuestion(quizQuestions, usedQuizQuestions);
    questionText.textContent = q;
    questionText.className = "question-text special-text";
    questionBadge.textContent = "🤔 予想クイズ";
    questionBadge.className = "badge quiz";
    hintText.textContent = "みんなで答えを予想して発言しよう！本人は顔に出さないように…";
    actionArea.classList.remove('hidden');
  } else {
    // 通常お題
    targetPlayerName.textContent = playerName + " さん";
    const q = getRandomQuestion(normalQuestions, usedNormalQuestions);
    questionText.textContent = q;
    questionText.className = "question-text";
    questionBadge.textContent = "🎯 自己紹介";
    questionBadge.className = "badge";
    hintText.textContent = "話を聞いて「自分も！」と思ったら Link! ボタンを押してね！";
  }
}

// パーティクル演出（canvas-confetti）
function fireConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF8E53', '#00CEC9', '#FDCB6E', '#FF6B6B']
    });
  }
}

// ランダムなお題を取得（重複防止）
function getRandomQuestion(questionList, usedList) {
  // 全て使い切ったらリセット
  if (usedList.length >= questionList.length) {
    usedList.length = 0; 
  }
  
  let available = questionList.filter(q => !usedList.includes(q));
  let randomIndex = Math.floor(Math.random() * available.length);
  let selected = available[randomIndex];
  
  usedList.push(selected);
  return selected;
}

function switchScreen(from, to) {
  from.classList.remove('active');
  from.classList.add('hidden');
  to.classList.remove('hidden');
  to.classList.add('active');
}

function resetGame() {
  switchScreen(screenResult, screenStart);
}
