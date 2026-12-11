// ==========================================================================
// 0. TOPIC HUB STATE & DATA
// ==========================================================================
let topics = [];
let activeTopicId = null;
let activeTopicTab = "sentences"; // 'sentences' | 'words'
let activeLearnedFilter = "unlearned"; // 'unlearned' | 'learned'
let topicDeleteTargetId = null;

// ==========================================================================
// 1. DICTIONARY STATE & DATA
// ==========================================================================
let words = [];

// Set to true to force static client-only mode (localStorage) for local testing
const forceStaticMode = false;
const isStaticMode =
  forceStaticMode ||
  window.location.hostname.includes("github.io") ||
  (window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1" &&
    window.location.hostname !== "::1" &&
    window.location.hostname !== "[::1]" &&
    !window.location.hostname.startsWith("192.168."));

// Video Vault State
let videos = [];
let activeVideoId = null;

// IPA Symbols State
let activeIpaFilter = "all";

// ==========================================================================
// 2. GRAMMAR EXPLORER STATIC DATA
// ==========================================================================
const grammarData = {
  tenses: [
    {
      id: 1,
      name: "Present Simple",
      group: "Present",
      formula: "S + V(s/es)",
      neg: "S + do/does + not + Vo",
      q: "Do/Does + S + Vo?",
      signal: "always, usually, often, every day, sometimes",
      complexity: 3,
      tip: "(I/We/You/They + Vo) - (He/She/It + V-s/es)",
    },
    {
      id: 2,
      name: "Present Continuous",
      group: "Present",
      formula: "S + am/is/are + V-ing",
      neg: "S + am/is/are + not + V-ing",
      q: "Am/Is/Are + S + V-ing?",
      signal: "now, at the moment, Look!, Listen!, currently",
      complexity: 4,
      tip: "(I + am) - (He/She/It + is) - (We/You/They + are)",
    },
    {
      id: 3,
      name: "Present Perfect",
      group: "Present",
      formula: "S + have/has + V3/pp",
      neg: "S + have/has + not + V3/pp",
      q: "Have/Has + S + V3/pp?",
      signal: "already, yet, never, ever, since, for, recently",
      complexity: 4,
      tip: "(I/We/You/They + have) - (He/She/It + has)",
    },
    {
      id: 4,
      name: "Present Perfect Continuous",
      group: "Present",
      formula: "S + have/has + been + V-ing",
      neg: "S + have/has + not + been + V-ing",
      q: "Have/Has + S + been + V-ing?",
      signal: "all day, all week, since, for...",
      complexity: 5,
      tip: "(I/We/You/They + have) - (He/She/It + has)",
    },
    {
      id: 5,
      name: "Past Simple",
      group: "Past",
      formula: "S + V2/ed",
      neg: "S + did + not + Vo",
      q: "Did + S + Vo?",
      signal: "yesterday, last week, ago, in 2020, in the past",
      complexity: 2,
      tip: "V2/ed with all subjects. (To be: I/He/She/It + was; We/You/They + were)",
    },
    {
      id: 6,
      name: "Past Continuous",
      group: "Past",
      formula: "S + was/were + V-ing",
      neg: "S + was/were + not + V-ing",
      q: "Was/Were + S + V-ing?",
      signal: "at + specific time + yesterday, while, when",
      complexity: 4,
      tip: "(I/He/She/It + was) - (We/You/They + were)",
    },
    {
      id: 7,
      name: "Past Perfect",
      group: "Past",
      formula: "S + had + V3/pp",
      neg: "S + had + not + V3/pp",
      q: "Had + S + V3/pp?",
      signal: "after, before, by the time, as soon as",
      complexity: 4,
      tip: "Use 'had' for all subjects.",
    },
    {
      id: 8,
      name: "Past Perfect Continuous",
      group: "Past",
      formula: "S + had + been + V-ing",
      neg: "S + had + not + been + V-ing",
      q: "Had + S + been + V-ing?",
      signal: "until then, by the time, for hours before",
      complexity: 5,
      tip: "Use 'had been' for all subjects.",
    },
    {
      id: 9,
      name: "Future Simple",
      group: "Future",
      formula: "S + will + Vo",
      neg: "S + will + not + Vo",
      q: "Will + S + Vo?",
      signal: "tomorrow, next week, in the future, soon",
      complexity: 3,
      tip: "Use 'will' for all subjects.",
    },
    {
      id: 10,
      name: "Future Continuous",
      group: "Future",
      formula: "S + will + be + V-ing",
      neg: "S + will + not + be + V-ing",
      q: "Will + S + be + V-ing?",
      signal: "at this time next week, at 10 PM tomorrow",
      complexity: 5,
      tip: "Use 'will be' for all subjects.",
    },
    {
      id: 11,
      name: "Future Perfect",
      group: "Future",
      formula: "S + will + have + V3/pp",
      neg: "S + will + not + have + V3/pp",
      q: "Will + S + have + V3/pp?",
      signal: "by the end of, by then, by next week",
      complexity: 6,
      tip: "Use 'will have' for all subjects.",
    },
    {
      id: 12,
      name: "Future Perfect Continuous",
      group: "Future",
      formula: "S + will + have + been + V-ing",
      neg: "S + will + not + have + been + V-ing",
      q: "Will + S + have + been + V-ing?",
      signal: "for + duration + by the end of",
      complexity: 7,
      tip: "Use 'will have been' for all subjects.",
    },
  ],
  symbols: [
    { k: "S", t: "Subject", d: "Subject (Person or thing performing the action)" },
    { k: "V / Vo", t: "Verb / Base Verb", d: "Main verb / Base form without conjugation" },
    {
      k: "V3/pp",
      t: "Past Participle",
      d: "Past participle (V3 / -ed form used in perfect & passive tenses)",
    },
    { k: "O", t: "Object", d: "Object (Entity receiving or affected by the action)" },
    {
      k: "Aux.V",
      t: "Auxiliary Verb",
      d: "Auxiliary verb (do, does, did, have, has, had, will, am, is, are...)",
    },
  ],
  passiveRules: [
    { tense: "Present Simple", active: "V(s/es)", passive: "am / is / are + V3/pp" },
    {
      tense: "Present Continuous",
      active: "am / is / are + V-ing",
      passive: "am / is / are + being + V3/pp",
    },
    {
      tense: "Present Perfect",
      active: "have / has + V3/pp",
      passive: "have / has + been + V3/pp",
    },
    { tense: "Past Simple", active: "V2 / ed", passive: "was / were + V3/pp" },
    {
      tense: "Past Continuous",
      active: "was / were + V-ing",
      passive: "was / were + being + V3/pp",
    },
    {
      tense: "Past Perfect",
      active: "had + V3/pp",
      passive: "had + been + V3/pp",
    },
    { tense: "Future Simple", active: "will + Vo", passive: "will + be + V3/pp" },
    {
      tense: "Modal Verbs",
      active: "can / must / may + Vo",
      passive: "can / must / may + be + V3/pp",
    },
  ],
  reportedChanges: {
    tense: [
      "Present Simple → Past Simple (V/s/es → V2/ed)",
      "Present Continuous → Past Continuous (am/is/are V-ing → was/were V-ing)",
      "Present Perfect → Past Perfect (have/has V3 → had V3)",
      "Past Simple → Past Perfect (V2/ed → had V3)",
      "Future Simple (will) → Conditional (would)",
      "Can / May → Could / Might",
    ],
    adv: [
      "today → that day",
      "tomorrow → the next day / the following day",
      "yesterday → the day before / the previous day",
      "ago → before",
      "here → there",
      "now → then",
      "this / these → that / those",
    ],
  },
  ipaSymbols: [
    {
      symbol: "iː",
      category: "vowels",
      example: "see, machine, beat, team, green",
      note: "Long vowel, spread lips",
    },
    {
      symbol: "ɪ",
      category: "vowels",
      example: "sit, ship, big, city, swim",
      note: "Short vowel, relaxed lips",
    },
    {
      symbol: "e",
      category: "vowels",
      example: "bed, head, ten, best, left",
      note: "Short front vowel",
    },
    {
      symbol: "æ",
      category: "vowels",
      example: "cat, bad, man, hat, hand",
      note: "Open front vowel, wide mouth",
    },
    {
      symbol: "ɑː",
      category: "vowels",
      example: "car, father, class, plant, half",
      note: "Long open back vowel",
    },
    {
      symbol: "ɒ",
      category: "vowels",
      example: "hot, not, dog, shop, wrong",
      note: "Short open back rounded vowel",
    },
    {
      symbol: "ɔː",
      category: "vowels",
      example: "saw, law, all, call, walk",
      note: "Long rounded back vowel",
    },
    {
      symbol: "ʊ",
      category: "vowels",
      example: "book, put, good, look, would",
      note: "Short rounded near-back vowel",
    },
    {
      symbol: "uː",
      category: "vowels",
      example: "blue, food, moon, pool, school",
      note: "Long rounded back vowel",
    },
    {
      symbol: "ʌ",
      category: "vowels",
      example: "cup, love, run, bus, summer",
      note: "Short open-mid back vowel",
    },
    {
      symbol: "ɜː",
      category: "vowels",
      example: "bird, learn, turn, work, word",
      note: "Long mid-central vowel",
    },
    {
      symbol: "ə",
      category: "vowels",
      example: "about, teacher, common, modern, nation",
      note: "Schwa, neutral unstressed vowel",
    },
    {
      symbol: "eɪ",
      category: "diphthongs",
      example: "day, make, name, game, wait",
      note: "Glide from /e/ to /ɪ/",
    },
    {
      symbol: "aɪ",
      category: "diphthongs",
      example: "my, time, like, mind, find",
      note: "Glide from /a/ to /ɪ/",
    },
    {
      symbol: "ɔɪ",
      category: "diphthongs",
      example: "boy, coin, join, noise, enjoy",
      note: "Glide from /ɔː/ to /ɪ/",
    },
    {
      symbol: "aʊ",
      category: "diphthongs",
      example: "now, house, out, loud, found",
      note: "Glide from /a/ to /ʊ/",
    },
    {
      symbol: "əʊ",
      category: "diphthongs",
      example: "go, home, know, phone, show",
      note: "Glide from /ə/ to /ʊ/",
    },
    {
      symbol: "ɪə",
      category: "diphthongs",
      example: "here, idea, dear, near, year",
      note: "Glide from /ɪ/ to /ə/",
    },
    {
      symbol: "eə",
      category: "diphthongs",
      example: "air, care, fair, there, where",
      note: "Glide from /e/ to /ə/",
    },
    {
      symbol: "ʊə",
      category: "diphthongs",
      example: "tour, sure, pure, fewer, jury",
      note: "Glide from /ʊ/ to /ə/",
    },
    // --- Plosives ---
    {
      symbol: "p",
      category: "consonants",
      voiced: false,
      example: "pen, happy, stop, apple, cup",
      note: "Voiceless bilabial plosive",
    },
    {
      symbol: "b",
      category: "consonants",
      voiced: true,
      example: "book, baby, big, rubber, job",
      note: "Voiced bilabial plosive",
    },
    {
      symbol: "t",
      category: "consonants",
      voiced: false,
      example: "ten, water, better, button, city",
      note: "Voiceless alveolar plosive",
    },
    {
      symbol: "d",
      category: "consonants",
      voiced: true,
      example: "day, ladder, red, add, needed",
      note: "Voiced alveolar plosive",
    },
    {
      symbol: "k",
      category: "consonants",
      voiced: false,
      example: "cat, school, take, back, book",
      note: "Voiceless velar plosive",
    },
    {
      symbol: "g",
      category: "consonants",
      voiced: true,
      example: "go, game, big, egg, beg",
      note: "Voiced velar plosive",
    },
    // --- Fricatives ---
    {
      symbol: "f",
      category: "consonants",
      voiced: false,
      example: "fish, fine, coffee, leaf, of",
      note: "Voiceless labiodental fricative",
    },
    {
      symbol: "v",
      category: "consonants",
      voiced: true,
      example: "van, love, very, give, five",
      note: "Voiced labiodental fricative",
    },
    {
      symbol: "θ",
      category: "consonants",
      voiced: false,
      example: "think, bath, both, thought, thing",
      note: "Voiceless dental fricative",
    },
    {
      symbol: "ð",
      category: "consonants",
      voiced: true,
      example: "this, mother, the, brother, weather",
      note: "Voiced dental fricative",
    },
    {
      symbol: "s",
      category: "consonants",
      voiced: false,
      example: "see, pass, class, bus, miss",
      note: "Voiceless alveolar fricative",
    },
    {
      symbol: "z",
      category: "consonants",
      voiced: true,
      example: "zoo, is, his, please, was",
      note: "Voiced alveolar fricative",
    },
    {
      symbol: "ʃ",
      category: "consonants",
      voiced: false,
      example: "she, sure, shop, nation, special",
      note: "Voiceless postalveolar fricative",
    },
    {
      symbol: "ʒ",
      category: "consonants",
      voiced: true,
      example: "vision, beige, measure, usual, pleasure",
      note: "Voiced postalveolar fricative",
    },
    {
      symbol: "h",
      category: "consonants",
      voiced: false,
      example: "he, hello, hat, who, ahead",
      note: "Voiceless glottal fricative",
    },
    // --- Affricates ---
    {
      symbol: "tʃ",
      category: "consonants",
      voiced: false,
      example: "church, choose, chin, match, each",
      note: "Voiceless postalveolar affricate",
    },
    {
      symbol: "dʒ",
      category: "consonants",
      voiced: true,
      example: "judge, job, giant, age, bridge",
      note: "Voiced postalveolar affricate",
    },
    // --- Nasals ---
    {
      symbol: "m",
      category: "consonants",
      voiced: true,
      example: "man, summer, swim, come, room",
      note: "Bilabial nasal",
    },
    {
      symbol: "n",
      category: "consonants",
      voiced: true,
      example: "no, dinner, sun, ten, on",
      note: "Alveolar nasal",
    },
    {
      symbol: "ŋ",
      category: "consonants",
      voiced: true,
      example: "sing, long, bring, ring, bank",
      note: "Velar nasal",
    },
    // --- Approximants ---
    {
      symbol: "l",
      category: "consonants",
      voiced: true,
      example: "let, fall, tell, will, all",
      note: "Alveolar lateral approximant",
    },
    {
      symbol: "r",
      category: "consonants",
      voiced: true,
      example: "red, carry, very, arrange, brother",
      note: "Postalveolar approximant",
    },
    {
      symbol: "j",
      category: "consonants",
      voiced: true,
      example: "yes, yellow, use, music, few",
      note: "Palatal approximant",
    },
    {
      symbol: "w",
      category: "consonants",
      voiced: true,
      example: "we, water, way, one, queen",
      note: "Labio-velar approximant",
    },
  ],
};

// ==========================================================================
// 3. DOM ELEMENTS
// ==========================================================================
// Topic Hub DOM Elements
const navTopicsBtn = document.getElementById("nav-topics-btn");
const topicsView = document.getElementById("topics-view-container");
const panelTopicStats = document.getElementById("panel-topic-stats");
const statTotalTopics = document.getElementById("stat-total-topics");
const statTopicsSentencesCount = document.getElementById("stat-topics-sentences-count");
const statTopicsWordsCount = document.getElementById("stat-topics-words-count");
const statTopicsLearnedCount = document.getElementById("stat-topics-learned-count");
const sidebarTopicMiniList = document.getElementById("sidebar-topic-mini-list");
const sidebarAddTopicBtn = document.getElementById("sidebar-add-topic-btn");

// Topics List Subview
const topicsListSubview = document.getElementById("topics-list-subview");
const topicsSearchInput = document.getElementById("topics-search-input");
const topicsClearSearch = document.getElementById("topics-clear-search");
const addTopicBtn = document.getElementById("add-topic-btn");
const emptyAddTopicBtn = document.getElementById("empty-add-topic-btn");
const topicsGrid = document.getElementById("topics-grid");
const topicsEmptyState = document.getElementById("topics-empty-state");
const topicsSectionHeading = document.getElementById("topics-section-heading");
const topicsResultsCount = document.getElementById("topics-results-count");

// Topic Detail Subview
const topicDetailSubview = document.getElementById("topic-detail-subview");
const topicBackBtn = document.getElementById("topic-back-btn");
const detailTopicIconBox = document.getElementById("detail-topic-icon-box");
const detailTopicTitle = document.getElementById("detail-topic-title");
const topicActionAddItemBtn = document.getElementById("topic-action-add-item-btn");
const topicActionAddLabel = document.getElementById("topic-action-add-label");
const topicEditMetaBtn = document.getElementById("topic-edit-meta-btn");
const topicDeleteCurrentBtn = document.getElementById("topic-delete-current-btn");
const topicInnerSearchInput = document.getElementById("topic-inner-search-input");
const topicInnerClearSearch = document.getElementById("topic-inner-clear-search");

// Tabs in Topic Detail
const tabBtnSentences = document.getElementById("tab-btn-sentences");
const tabBtnWords = document.getElementById("tab-btn-words");
const tabSentencesCount = document.getElementById("tab-sentences-count");
const tabWordsCount = document.getElementById("tab-words-count");
const topicTabSentences = document.getElementById("topic-tab-sentences");
const topicTabWords = document.getElementById("topic-tab-words");
const topicSentencesGrid = document.getElementById("topic-sentences-grid");
const topicWordsGrid = document.getElementById("topic-words-grid");
const topicSentencesEmpty = document.getElementById("topic-sentences-empty");
const topicWordsEmpty = document.getElementById("topic-words-empty");
const topicStatusFilterPills = document.getElementById("topic-status-filter-pills");
const emptyAddSentenceTabBtn = document.getElementById("empty-add-sentence-tab-btn");
const emptyAddWordTabBtn = document.getElementById("empty-add-word-tab-btn");

// Topic Modal
const topicModal = document.getElementById("topic-modal");
const topicModalTitle = document.getElementById("topic-modal-title");
const topicForm = document.getElementById("topic-form");
const topicIdInput = document.getElementById("topic-id");
const inputTopicName = document.getElementById("input-topic-name");
const inputTopicDesc = document.getElementById("input-topic-desc");
const inputTopicIcon = document.getElementById("input-topic-icon");
const inputTopicColor = document.getElementById("input-topic-color");
const topicModalCloseBtn = document.getElementById("topic-modal-close-btn");
const topicModalCancelBtn = document.getElementById("topic-modal-cancel-btn");

// Topic Delete Dialog
const topicDeleteDialog = document.getElementById("topic-delete-dialog");
const deleteTopicName = document.getElementById("delete-topic-name");
const topicDeleteConfirmBtn = document.getElementById("topic-delete-confirm-btn");
const topicDeleteCancelBtn = document.getElementById("topic-delete-cancel-btn");

// Modals Topic Selectors & Word Note
const inputSentTopic = document.getElementById("input-sent-topic");
const inputWordTopic = document.getElementById("input-word-topic");
const inputWordNote = document.getElementById("input-word-note");
const inputWordLearned = document.getElementById("input-word-learned");

// Main Switchers
const navGrammarBtn = document.getElementById("nav-grammar-btn");
const grammarView = document.getElementById("grammar-view-container");
const panelGrammarNav = document.getElementById("panel-grammar-nav");

// Video Vault DOM elements
const navVideosBtn = document.getElementById("nav-videos-btn");
const videosView = document.getElementById("videos-view-container");
const videoSearchInput = document.getElementById("video-search-input");
const videoClearSearchBtn = document.getElementById("video-clear-search");
const videoGrid = document.getElementById("video-grid");
const videoEmptyState = document.getElementById("video-empty-state");
const videoResultsCount = document.getElementById("video-results-count");

const navIpaBtn = document.getElementById("nav-ipa-btn");
const ipaView = document.getElementById("ipa-view-container");
const navGameBtn = document.getElementById("nav-game-btn");
const gameView = document.getElementById("game-view-container");
const ipaSearchInput = document.getElementById("ipa-search-input");
const ipaClearSearchBtn = document.getElementById("ipa-clear-search");
const ipaGrid = document.getElementById("ipa-grid");
const ipaResultsCount = document.getElementById("ipa-results-count");
const ipaStatTotal = document.getElementById("ipa-stat-total");
const ipaStatVowels = document.getElementById("ipa-stat-vowels");
const ipaStatConsonants = document.getElementById("ipa-stat-consonants");
const ipaStatDiphthongs = document.getElementById("ipa-stat-diphthongs");

const activeVideoPlayer = document.getElementById("active-video-player");
const mainYoutubePlayer = document.getElementById("main-youtube-player");
const playerVideoTitle = document.getElementById("player-video-title");
const playerVideoDesc = document.getElementById("player-video-desc");

// Word Modals (Used by Topic Hub & Detail)
const wordModal = document.getElementById("word-modal");
const modalTitle = document.getElementById("modal-title");
const wordForm = document.getElementById("word-form");
const wordIdInput = document.getElementById("word-id");
const wordInput = document.getElementById("input-word");
const pronInput = document.getElementById("input-pronunciation");
const typeSelect = document.getElementById("input-type");
const typeSelect2 = document.getElementById("input-type-2");
const defInput = document.getElementById("input-definition");

function parseWordTypes(typeStr) {
  if (!typeStr) return ["noun"];
  const parts = String(typeStr)
    .split(/[,/]+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .map((t) => (t === "adj" ? "adjective" : t === "adv" ? "adverb" : t));
  const unique = [...new Set(parts)];
  return unique.length > 0 ? unique : ["noun"];
}
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");

// Toast Notification
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toast-message");
const toastIcon = document.getElementById("toast-icon");

// Grammar Navigation
const grammarNavItems = document.querySelectorAll("#panel-grammar-nav .stat-item");

// Grammar Subsections
const gmSections = {
  dashboard: document.getElementById("gm-view-dashboard"),
  tenses: document.getElementById("gm-view-tenses"),
  structures: document.getElementById("gm-view-structures"),
  reference: document.getElementById("gm-view-reference"),
};

// Grammar Elements
const tenseGrid = document.getElementById("tense-grid");
const tenseFilterContainer = document.getElementById("tense-filters");
const passiveSelect = document.getElementById("passive-select");
const passiveResultBox = document.getElementById("passive-result-box");
const reportedTenseList = document.getElementById("reported-tense-list");
const reportedAdvList = document.getElementById("reported-adv-list");
const symbolGrid = document.getElementById("symbol-grid");

// Chart Store
let complexityChartInstance = null;
// ==========================================================================
// 4. APP INITIALIZATION & NAVIGATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", async () => {
  // 1. Setup General Events
  setupEventListeners();
  setupTopicEventListeners();

  // 2. Setup Grammar Explorer & Video Vault
  setupGrammarExplorer();
  fetchVideosData();

  // 3. Initialize Supabase Auth Gate (gates access until signed in; pulls user's cloud topics)
  if (typeof window.setupSupabaseAuthAndSync === "function") {
    const signedIn = await window.setupSupabaseAuthAndSync();
    if (signedIn) {
      switchAppViewExtended("topics");
    }
  } else {
    await fetchTopics();
    switchAppViewExtended("topics");
  }
  lucide.createIcons();
});

// Main App Event Listeners
function setupEventListeners() {
  // App switcher buttons — routed through extended switcher
  if (navGrammarBtn)
    navGrammarBtn.addEventListener("click", () => switchAppViewExtended("grammar"));

  // Word Modal Events (Used by Topic Hub & Detail)
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeWordModal);
  if (modalCancelBtn) {
    modalCancelBtn.addEventListener("click", () => runAfterSakuga(modalCancelBtn, closeWordModal));
  }

  // Click anywhere on modal bookmark toggle card (outside the <sakuga-toggle> itself) to flip
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".sk-toggle-card");
    if (!card || e.target.closest("sakuga-toggle")) return;
    const tog = document.getElementById(card.dataset.toggleTarget || "");
    if (tog && typeof tog.flip === "function") tog.flip();
  });
  if (wordModal) {
    wordModal.addEventListener("click", (e) => {
      if (e.target === wordModal) closeWordModal();
    });
  }
  if (wordForm) {
    wordForm.addEventListener("submit", handleWordFormSubmit);
    [wordInput, pronInput].forEach((inp) => {
      if (inp) {
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            wordForm.requestSubmit();
          }
        });
      }
    });
  }

  // Grammar subviews navigation clicks
  grammarNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      grammarNavItems.forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      const viewId = item.getAttribute("data-grammar-view");
      switchGrammarView(viewId);
      closeSidebarMobile();
    });
  });

  // Mobile drawer events
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", openSidebarMobile);
  }
  if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener("click", closeSidebarMobile);
  }
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", closeSidebarMobile);
  }

  // Video Vault navigation switcher
  if (navVideosBtn) {
    navVideosBtn.addEventListener("click", () => switchAppViewExtended("videos"));
  }

  // Video Search debounce
  if (videoSearchInput) {
    videoSearchInput.addEventListener("input", () => {
      clearTimeout(videoSearchInput._debounce);
      videoSearchInput._debounce = setTimeout(filterAndRenderVideos, 150);
    });
  }

  if (videoClearSearchBtn) {
    videoClearSearchBtn.addEventListener("click", () => {
      videoSearchInput.value = "";
      videoClearSearchBtn.style.display = "none";
      filterAndRenderVideos();
    });
  }

  // IPA navigation switcher
  if (navIpaBtn) {
    navIpaBtn.addEventListener("click", () => switchAppViewExtended("ipa"));
  }

  // Sentence Game navigation switcher
  if (navGameBtn) {
    navGameBtn.addEventListener("click", () => switchAppViewExtended("game"));
  }

  // Video card click delegation (replaces inline onclick to avoid XSS with special chars)
  if (videoGrid) {
    videoGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".video-card");
      if (!card) return;
      const videoId = card.getAttribute("data-video-id");
      const video = videos.find((v) => v.id === videoId);
      if (video) {
        activeVideoId = video.id;
        playVideo(video.youtubeId, video.title, video.description);
        videoGrid.querySelectorAll(".video-card").forEach((c) => {
          c.classList.toggle("is-playing", c.getAttribute("data-video-id") === activeVideoId);
        });
      }
    });
  }

  // Close video player button
  const closeVideoPlayerBtn = document.getElementById("close-video-player-btn");
  if (closeVideoPlayerBtn) {
    closeVideoPlayerBtn.addEventListener("click", () => {
      runAfterSakuga(closeVideoPlayerBtn, () => {
        activeVideoId = null;
        if (mainYoutubePlayer) mainYoutubePlayer.src = "";
        if (activeVideoPlayer) activeVideoPlayer.style.display = "none";
        const splitLayout = document.getElementById("video-split-layout");
        if (splitLayout) splitLayout.classList.remove("has-player");
        if (videoGrid) {
          videoGrid.querySelectorAll(".video-card.is-playing").forEach((c) => c.classList.remove("is-playing"));
        }
      });
    });
  }

  // IPA Mode Toggle (Interactive Grid vs Reference Chart)
  const ipaModeToggle = document.getElementById("ipa-mode-toggle");
  const ipaInteractivePane = document.getElementById("ipa-interactive-pane");
  const ipaChartPane = document.getElementById("ipa-chart-pane");
  const ipaToolbar = document.getElementById("ipa-toolbar");
  if (ipaModeToggle) {
    ipaModeToggle.addEventListener("change", (e) => {
      const mode = e.detail?.value;
      if (!mode) return;
      if (mode === "chart") {
        if (ipaInteractivePane) ipaInteractivePane.style.display = "none";
        if (ipaToolbar) ipaToolbar.style.display = "none";
        if (ipaChartPane) ipaChartPane.style.display = "block";
      } else {
        if (ipaChartPane) ipaChartPane.style.display = "none";
        if (ipaToolbar) ipaToolbar.style.display = "flex";
        if (ipaInteractivePane) ipaInteractivePane.style.display = "block";
        filterAndRenderIpa();
      }
    });
  }

  // IPA Category Filter Pills
  const ipaFilterPills = document.getElementById("ipa-filter-pills");
  if (ipaFilterPills) {
    ipaFilterPills.addEventListener("click", (e) => {
      const pill = e.target.closest(".filter-pill");
      if (!pill) return;
      activeIpaFilter = pill.getAttribute("data-ipa-cat") || "all";
      ipaFilterPills.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === pill));
      filterAndRenderIpa();
    });
  }

  // IPA Search Input
  if (ipaSearchInput) {
    ipaSearchInput.addEventListener("input", () => {
      clearTimeout(ipaSearchInput._debounce);
      ipaSearchInput._debounce = setTimeout(filterAndRenderIpa, 120);
    });
  }
  if (ipaClearSearchBtn) {
    ipaClearSearchBtn.addEventListener("click", () => {
      ipaSearchInput.value = "";
      ipaClearSearchBtn.style.display = "none";
      filterAndRenderIpa();
    });
  }

  // IPA Card Click-to-Pronounce TTS
  if (ipaGrid) {
    ipaGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".ipa-card");
      if (!card) return;
      const word = card.getAttribute("data-tts-word");
      if (word) {
        speakEnglish(word);
        card.classList.add("ipa-speaking");
        setTimeout(() => card.classList.remove("ipa-speaking"), 450);
      }
    });
  }
  // Voice Accent Toggle (US / UK) in sidebar footer
  const voiceAccentToggle = document.getElementById("voice-accent-toggle");
  if (voiceAccentToggle) {
    const syncAccentTabs = () => {
      if ("selected" in voiceAccentToggle) {
        voiceAccentToggle.selected = ttsAccent === "uk" ? 1 : 0;
      } else {
        voiceAccentToggle.setAttribute("selected", ttsAccent === "uk" ? "1" : "0");
      }
    };
    syncAccentTabs();
    voiceAccentToggle.addEventListener("change", (e) => {
      const val = e.detail?.value;
      if (!val) return;
      ttsAccent = val === "uk" ? "uk" : "us";
      localStorage.setItem("omnilex_tts_accent", ttsAccent);
    });
  }
}

// ==========================================================================
// 3-TIER NATURAL HUMAN-VOICE TTS ENGINE
// Tier 1: Free Dictionary API (real human studio recordings for single words)
// Tier 2: Local /api/tts Microsoft Neural Voice (AriaNeural / SoniaNeural)
// Tier 3: Smart Browser SpeechSynthesis (auto-selects Natural/Online voices)
// ==========================================================================
let ttsAccent = localStorage.getItem("omnilex_tts_accent") === "uk" ? "uk" : "us";
let currentAudioPlayer = null;
let currentSpeakingBtn = null;
let ttsRequestCounter = 0;
const dictAudioCache = new Map(); // word|accent -> mp3Url | null
const neuralBlobCache = new Map(); // text|accent -> blobUrl

function stopAllSpeech() {
  if (currentAudioPlayer) {
    try {
      currentAudioPlayer.pause();
      currentAudioPlayer.currentTime = 0;
    } catch (_) {}
    currentAudioPlayer = null;
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }
  if (currentSpeakingBtn) {
    currentSpeakingBtn.classList.remove("is-speaking");
    currentSpeakingBtn = null;
  }
}

function playAudioUrl(url, requestId, btnEl) {
  return new Promise((resolve, reject) => {
    if (requestId !== ttsRequestCounter) return resolve(true);
    const audio = new Audio(url);
    currentAudioPlayer = audio;
    if (btnEl) {
      currentSpeakingBtn = btnEl;
      btnEl.classList.add("is-speaking");
    }
    audio.onended = () => {
      if (currentAudioPlayer === audio) currentAudioPlayer = null;
      if (btnEl) btnEl.classList.remove("is-speaking");
      resolve(true);
    };
    audio.onerror = (err) => {
      if (currentAudioPlayer === audio) currentAudioPlayer = null;
      if (btnEl) btnEl.classList.remove("is-speaking");
      reject(err);
    };
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (currentAudioPlayer === audio) currentAudioPlayer = null;
        if (btnEl) btnEl.classList.remove("is-speaking");
        reject(err);
      });
    }
  });
}

async function fetchDictionaryHumanAudio(word, accent) {
  const cleanWord = word.trim().toLowerCase();
  const key = `${cleanWord}|${accent}`;
  if (dictAudioCache.has(key)) return dictAudioCache.get(key);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) {
      dictAudioCache.set(key, null);
      return null;
    }
    const data = await res.json();
    const audios = [];
    if (Array.isArray(data)) {
      for (const entry of data) {
        if (Array.isArray(entry.phonetics)) {
          for (const p of entry.phonetics) {
            if (p.audio && p.audio.trim()) audios.push(p.audio.trim());
          }
        }
      }
    }
    if (audios.length === 0) {
      dictAudioCache.set(key, null);
      return null;
    }
    const preferredSuffix = accent === "uk" ? "-uk." : "-us.";
    const matched = audios.find((u) => u.toLowerCase().includes(preferredSuffix)) || audios[0];
    dictAudioCache.set(key, matched);
    return matched;
  } catch (_) {
    clearTimeout(timer);
    return null;
  }
}

async function fetchNeuralServerAudio(text, accent) {
  const key = `${text}|${accent}`;
  if (neuralBlobCache.has(key)) return neuralBlobCache.get(key);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `/api/tts?text=${encodeURIComponent(text)}&accent=${encodeURIComponent(accent)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size < 100) return null;
    const blobUrl = URL.createObjectURL(blob);
    neuralBlobCache.set(key, blobUrl);
    return blobUrl;
  } catch (_) {
    clearTimeout(timer);
    return null;
  }
}

function selectBestBrowserVoice(accent) {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;
  const targetLang = accent === "uk" ? "en-gb" : "en-us";
  const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));

  const scoreVoice = (v) => {
    const name = (v.name || "").toLowerCase();
    const lang = (v.lang || "").toLowerCase();
    let score = 0;
    if (lang.startsWith(targetLang)) score += 30;
    else if (lang.startsWith("en")) score += 10;
    if (name.includes("natural") || name.includes("neural")) score += 100;
    if (name.includes("aria") || name.includes("jenny") || name.includes("sonia") || name.includes("andrew")) score += 40;
    if (name.includes("online")) score += 25;
    if (name.includes("google")) score += 35;
    if (name.includes("samantha") || name.includes("daniel") || name.includes("karen")) score += 25;
    return score;
  };

  enVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return enVoices[0] || null;
}

function speakWithBrowserFallback(text, accent, btnEl) {
  if (!("speechSynthesis" in window)) return;
  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = accent === "uk" ? "en-GB" : "en-US";
    utterance.rate = 0.94;
    const bestVoice = selectBestBrowserVoice(accent);
    if (bestVoice) utterance.voice = bestVoice;

    if (btnEl) {
      currentSpeakingBtn = btnEl;
      btnEl.classList.add("is-speaking");
      utterance.onend = () => btnEl.classList.remove("is-speaking");
      utterance.onerror = () => btnEl.classList.remove("is-speaking");
    }
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error("Speech synthesis error:", err);
  }
}

// Preload browser voices list early (Chrome loads them asynchronously)
if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

async function speakEnglish(text, btnEl = null) {
  if (!text) return;
  const cleanText = String(text).trim();
  if (!cleanText) return;

  stopAllSpeech();
  const requestId = ++ttsRequestCounter;
  const accent = ttsAccent;
  const isSingleWord = /^[a-zA-Z][a-zA-Z'-]{0,30}$/.test(cleanText);

  // Tier 1: Single word -> Real human studio recording from Free Dictionary API
  if (isSingleWord) {
    const dictUrl = await fetchDictionaryHumanAudio(cleanText, accent);
    if (requestId !== ttsRequestCounter) return;
    if (dictUrl) {
      try {
        await playAudioUrl(dictUrl, requestId, btnEl);
        return;
      } catch (_) {
        // Fall through to Tier 2
      }
    }
  }

  // Tier 2: Full sentence (or word without dict MP3) -> Local Microsoft Neural TTS (/api/tts)
  if (!isStaticMode) {
    const neuralUrl = await fetchNeuralServerAudio(cleanText, accent);
    if (requestId !== ttsRequestCounter) return;
    if (neuralUrl) {
      try {
        await playAudioUrl(neuralUrl, requestId, btnEl);
        return;
      } catch (_) {
        // Fall through to Tier 3
      }
    }
  }

  // Tier 3: Smart Browser Natural/Neural Voice Fallback
  if (requestId !== ttsRequestCounter) return;
  speakWithBrowserFallback(cleanText, accent, btnEl);
}

async function fetchTopics() {
  try {
    if (isStaticMode) {
      const stored = localStorage.getItem("omnilex_topics");
      topics = stored ? JSON.parse(stored) : [];
    } else {
      const res = await fetch("/api/topics");
      if (res.ok) {
        topics = await res.json();
      }
    }
  } catch (err) {
    console.error("Error fetching topics:", err);
  }

  syncGlobalWordsAndSentences();
  populateTopicSelectors();
  updateTopicStats();
  renderTopics();
  if (activeTopicId) {
    renderTopicDetail();
  }
}

function syncGlobalWordsAndSentences() {
  let allSentences = [];
  let allWords = [];
  topics.forEach((t) => {
    if (Array.isArray(t.sentences)) {
      t.sentences.forEach((s) => {
        allSentences.push({
          ...s,
          topicId: t.id,
          topicName: t.name,
        });
      });
    }
    if (Array.isArray(t.words)) {
      t.words.forEach((w) => {
        allWords.push({
          ...w,
          topicId: t.id,
          topicName: t.name,
        });
      });
    }
  });

  sentences = allSentences;
  words = allWords;
  if (window.SentenceGame && typeof window.SentenceGame.refreshTopics === "function") {
    window.SentenceGame.refreshTopics();
  }
}

function populateTopicSelectors() {
  const optionsHtml = topics
    .map((t) => `<option value="${t.id}">${escapeHTMLElements(t.name)}</option>`)
    .join("");
  if (inputSentTopic) {
    inputSentTopic.innerHTML = optionsHtml;
    if (activeTopicId) inputSentTopic.value = activeTopicId;
  }
  if (inputWordTopic) {
    inputWordTopic.innerHTML = optionsHtml;
    if (activeTopicId) inputWordTopic.value = activeTopicId;
  }
}

function updateTopicStats() {
  let totalSentences = 0;
  let totalWords = 0;
  let totalLearned = 0;
  topics.forEach((t) => {
    const sList = t.sentences || [];
    const wList = t.words || [];
    totalSentences += sList.length;
    totalWords += wList.length;
    totalLearned += sList.filter((s) => Boolean(s.learned)).length;
    totalLearned += wList.filter((w) => Boolean(w.learned)).length;
  });

  if (statTotalTopics) statTotalTopics.textContent = topics.length;
  if (statTopicsSentencesCount) statTopicsSentencesCount.textContent = totalSentences;
  if (statTopicsWordsCount) statTopicsWordsCount.textContent = totalWords;
  if (statTopicsLearnedCount) statTopicsLearnedCount.textContent = totalLearned;
  if (typeof window.updateCloudAccountStatsUI === "function") {
    window.updateCloudAccountStatsUI();
  }

  if (sidebarTopicMiniList) {
    if (topics.length === 0) {
      sidebarTopicMiniList.innerHTML =
        '<span class="text-muted" style="font-size: 0.8rem; padding: 4px 8px;">No topics yet</span>';
    } else {
      sidebarTopicMiniList.innerHTML = topics
        .map((t) => {
          const isActive = activeTopicId === t.id;
          const count = (t.sentences || []).length + (t.words || []).length;
          return `
          <div class="topic-mini-item ${isActive ? "active" : ""}" data-topic-id="${t.id}">
            <div class="d-flex align-items-center gap-2 text-truncate">
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${t.color || "#6366f1"}; flex-shrink:0;"></span>
              <span class="text-truncate">${escapeHTMLElements(t.name)}</span>
            </div>
            <span class="topic-mini-badge">${count}</span>
          </div>
        `;
        })
        .join("");
    }
  }
}

function renderTopics() {
  const query = topicsSearchInput ? topicsSearchInput.value.trim().toLowerCase() : "";
  if (topicsClearSearch) {
    topicsClearSearch.style.display = query.length > 0 ? "flex" : "none";
  }

  let filtered = topics;
  if (query.length > 0) {
    filtered = filtered.filter((t) => {
      const matchName = t.name.toLowerCase().includes(query);
      const matchDesc = (t.description || "").toLowerCase().includes(query);
      const matchSent = (t.sentences || []).some(
        (s) =>
          s.sentence.toLowerCase().includes(query) || s.translation.toLowerCase().includes(query),
      );
      const matchWord = (t.words || []).some(
        (w) => w.word.toLowerCase().includes(query) || w.definition.toLowerCase().includes(query),
      );
      return matchName || matchDesc || matchSent || matchWord;
    });
  }

  if (topicsResultsCount) {
    topicsResultsCount.textContent = `Showing ${filtered.length} topic${filtered.length === 1 ? "" : "s"}`;
  }
  if (topicsSectionHeading) {
    topicsSectionHeading.textContent = query ? "Topic Search Results" : "All Study Topics";
  }

  if (filtered.length === 0) {
    if (topicsGrid) topicsGrid.style.display = "none";
    if (topicsEmptyState) topicsEmptyState.style.display = "flex";
  } else {
    if (topicsEmptyState) topicsEmptyState.style.display = "none";
    if (topicsGrid) {
      topicsGrid.style.display = "grid";
      topicsGrid.innerHTML = filtered
        .map((t) => {
          const sentCount = (t.sentences || []).length;
          const wordCount = (t.words || []).length;
          const learnedCount =
            (t.sentences || []).filter((s) => Boolean(s.learned)).length +
            (t.words || []).filter((w) => Boolean(w.learned)).length;
          const color = t.color || "#6366f1";
          const icon = t.icon || "folder";

          return `
          <article class="topic-card" data-topic-id="${t.id}" style="--topic-color: ${color}">
            <div class="topic-card-accent-bar" style="background: ${color}"></div>
            <div class="topic-card-glow" style="background: radial-gradient(circle at 100% 0%, ${color} 0%, transparent 70%)"></div>
            
            <div class="topic-card-top">
              <div class="topic-icon-chip" style="background: ${color};">
                <i data-lucide="${icon}"></i>
              </div>
              <div class="topic-card-actions">
                <button class="action-btn edit-topic-btn" data-id="${t.id}" title="Edit topic">
                  <i data-lucide="edit-2"></i>
                </button>
                <button class="action-btn delete-topic-btn text-danger" data-id="${t.id}" title="Delete topic">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </div>
            
            <h3 class="topic-card-title">${escapeHTMLElements(t.name)}</h3>
            <p class="topic-card-desc">${escapeHTMLElements(t.description || "General conversation and vocabulary topic.")}</p>
            
            <div class="topic-card-footer">
              <div class="topic-stats-pills">
                <span class="topic-pill sent-pill"><i data-lucide="message-square-text" style="width: 12px; height: 12px"></i> <span>${sentCount} sentence${sentCount === 1 ? "" : "s"}</span></span>
                <span class="topic-pill words-pill"><i data-lucide="book-open" style="width: 12px; height: 12px"></i> <span>${wordCount} word${wordCount === 1 ? "" : "s"}</span></span>
                ${learnedCount > 0 ? `<span class="topic-pill learned-pill" title="${learnedCount} items mastered"><i data-lucide="bookmark-check" style="width: 12px; height: 12px"></i> <span>${learnedCount} mastered</span></span>` : ""}
              </div>
              <span class="topic-arrow-link">
                <span>Explore</span>
                <i data-lucide="arrow-right" style="width: 13px; height: 13px"></i>
              </span>
            </div>
          </article>
        `;
        })
        .join("");
    }
  }

  lucide.createIcons();
}

function openTopicDetail(topicId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) return;

  activeTopicId = topicId;

  if (topicsListSubview) topicsListSubview.style.display = "none";
  if (topicDetailSubview) topicDetailSubview.style.display = "block";

  if (detailTopicTitle) detailTopicTitle.textContent = topic.name;
  if (detailTopicIconBox) {
    detailTopicIconBox.style.background = topic.color || "#4f46e5";
    detailTopicIconBox.innerHTML = `<i data-lucide="${topic.icon || "folder"}" id="detail-topic-icon"></i>`;
  }

  if (topicInnerSearchInput) {
    topicInnerSearchInput.value = "";
    if (topicInnerClearSearch) topicInnerClearSearch.style.display = "none";
  }

  activeLearnedFilter = "unlearned";
  if (topicStatusFilterPills) {
    topicStatusFilterPills.querySelectorAll(".status-filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-filter") === "unlearned");
    });
  }

  updateTopicStats();
  populateTopicSelectors();
  switchTopicTab(activeTopicTab || "sentences");
  lucide.createIcons();
}

function closeTopicDetail() {
  activeTopicId = null;
  if (topicDetailSubview) topicDetailSubview.style.display = "none";
  if (topicsListSubview) topicsListSubview.style.display = "block";
  updateTopicStats();
  renderTopics();
}

function isTopicDetailActive() {
  if (!activeTopicId) return false;
  if (topicDetailSubview && topicDetailSubview.style.display === "none") {
    return false;
  }
  if (topicsView && topicsView.style.display === "none") {
    return false;
  }
  return true;
}

function switchTopicTab(tab) {
  activeTopicTab = tab;

  if (tabBtnSentences && tabBtnWords) {
    if (tab === "sentences") {
      tabBtnSentences.classList.add("active");
      tabBtnWords.classList.remove("active");
      if (topicTabSentences) topicTabSentences.style.display = "flex";
      if (topicTabWords) topicTabWords.style.display = "none";
      if (topicActionAddLabel) topicActionAddLabel.textContent = "Add New Sentence";
    } else {
      tabBtnWords.classList.add("active");
      tabBtnSentences.classList.remove("active");
      if (topicTabWords) topicTabWords.style.display = "flex";
      if (topicTabSentences) topicTabSentences.style.display = "none";
      if (topicActionAddLabel) topicActionAddLabel.textContent = "Add New Word";
    }
  }

  renderTopicDetail();
}

function renderTopicDetail() {
  if (!activeTopicId) return;
  const topic = topics.find((t) => t.id === activeTopicId);
  if (!topic) return;

  const sCount = (topic.sentences || []).length;
  const wCount = (topic.words || []).length;
  if (tabSentencesCount) tabSentencesCount.textContent = sCount;
  if (tabWordsCount) tabWordsCount.textContent = wCount;

  // Update status filter pills counts based on active tab
  const currentItems = (activeTopicTab === "words" ? topic.words : topic.sentences) || [];
  const countAll = currentItems.length;
  const countLearned = currentItems.filter((item) => Boolean(item.learned)).length;
  const countUnlearned = countAll - countLearned;

  const pillCountUnlearned = document.getElementById("pill-count-unlearned");
  const pillCountLearned = document.getElementById("pill-count-learned");

  if (pillCountUnlearned) pillCountUnlearned.textContent = countUnlearned;
  if (pillCountLearned) pillCountLearned.textContent = countLearned;

  filterAndRenderTopicSentences();
  filterAndRenderTopicWords();
  lucide.createIcons();
}

// --- Note Parsing & Multi-line Rendering Helpers ---
function parseNoteItems(rawText) {
  if (!rawText) return [];
  const normalized = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  const rawLines = normalized.split("\n");
  const items = [];
  const splitPattern = /(?<=[^\s])\s+(?=(?:["“'‘][^"”'’\n\r]{1,45}["”'’]\s*:|[•]\s+))/;

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Split if multiple notes exist on one line, e.g.:
    // "having a": ... "just a": ...
    // or • item1 • item2
    const parts = trimmed.split(splitPattern);
    for (const p of parts) {
      const pTrimmed = p.trim().replace(/^;\s*/, "");
      if (pTrimmed) items.push(pTrimmed);
    }
  }

  return items;
}

function normalizeLinkingNoteForTextarea(rawText) {
  if (!rawText) return "";
  const items = parseNoteItems(rawText);
  return items.join("\n");
}

function formatLinkingNoteHTML(val) {
  if (!val || !val.trim()) return "";
  const items = parseNoteItems(val);
  if (items.length === 0) return "";

  const renderedLines = items
    .map((item) => {
      let escaped = escapeHTMLElements(item);

      // Highlight target phrase in quotes e.g. "having a":
      escaped = escaped.replace(
        /^((?:&quot;|&#039;|["'“”])[^"&“”']+?(?:&quot;|&#039;|["'“”])\s*:?)/,
        '<strong class="linking-target">$1</strong>'
      );

      // Highlight unquoted words before arrow e.g. Could_I ->
      escaped = escaped.replace(
        /^([a-zA-Z0-9_]{2,30})\s*(?=(?:-&gt;|->))/,
        '<strong class="linking-target">$1</strong> '
      );

      // Convert arrow -> to →
      escaped = escaped.replace(/-&gt;|->/g, '<span class="linking-arrow">→</span>');

      // Style IPA phonetics between slashes e.g. /v/, /ˈhæv.ɪŋ.ŋə/
      escaped = escaped.replace(
        /(?<!\w)\/([^\/\s<>]{1,35})\/(?!\w)/g,
        '<span class="note-ipa-inline">/$1/</span>'
      );

      return `
        <div class="sentence-note-line">
          ${items.length > 1 ? '<span class="sentence-note-bullet">•</span>' : ""}
          <div class="sentence-note-text">${escaped}</div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="sentence-note-box linking">
      <div class="sentence-note-header">
        <i data-lucide="audio-waveform" style="width: 14px; height: 14px;"></i>
        <strong>Connected Speech</strong>
      </div>
      <div class="sentence-note-lines">
        ${renderedLines}
      </div>
    </div>
  `;
}

function formatSentenceWithPauses(text) {
  if (!text) return "";
  let escaped = escapeHTMLElements(text);
  // Highlight pause separator | or || directly in the sentence
  escaped = escaped.replace(
    /(\|{1,2})/g,
    '<span class="pause-symbol" title="Pause">$1</span>'
  );
  return escaped;
}

function cleanSentenceForTTS(text) {
  if (!text) return "";
  // Strip | pause markers so speech synthesis pauses naturally without saying "pipe"
  return escapeHTMLElements(text.replace(/\|+/g, ", ").replace(/\s+/g, " ").trim());
}

function filterAndRenderTopicSentences() {
  if (!activeTopicId) return;
  const topic = topics.find((t) => t.id === activeTopicId);
  if (!topic) return;

  const query = topicInnerSearchInput ? topicInnerSearchInput.value.trim().toLowerCase() : "";
  if (topicInnerClearSearch) {
    topicInnerClearSearch.style.display = query.length > 0 ? "flex" : "none";
  }

  let filtered = topic.sentences || [];
  if (query.length > 0) {
    filtered = filtered.filter(
      (s) =>
        s.sentence.toLowerCase().includes(query) ||
        s.translation.toLowerCase().includes(query) ||
        (s.pronunciation && s.pronunciation.toLowerCase().includes(query)) ||
        (s.linkingNote && s.linkingNote.toLowerCase().includes(query)),
    );
  }

  if (activeLearnedFilter === "learned") {
    filtered = filtered.filter((s) => Boolean(s.learned));
  } else {
    filtered = filtered.filter((s) => !s.learned);
  }

  if (filtered.length === 0) {
    if (topicSentencesGrid) topicSentencesGrid.style.display = "none";
    if (topicSentencesEmpty) {
      topicSentencesEmpty.style.display = "flex";
      const emptyTitle = topicSentencesEmpty.querySelector("h3");
      const emptyDesc = topicSentencesEmpty.querySelector("p");
      if (activeLearnedFilter === "learned") {
        if (emptyTitle) emptyTitle.textContent = "No mastered sentences yet";
        if (emptyDesc) emptyDesc.textContent = "Click the bookmark icon on a card to save sentences you've mastered here.";
      } else {
        if (emptyTitle) emptyTitle.textContent = "Great job! You've mastered all sentences";
        if (emptyDesc) emptyDesc.textContent = "No unlearned sentences left in this topic. Switch to the 'Mastered' tab to review them!";
      }
    }
  } else {
    if (topicSentencesEmpty) topicSentencesEmpty.style.display = "none";
    if (topicSentencesGrid) {
      topicSentencesGrid.style.display = "grid";
      topicSentencesGrid.innerHTML = filtered
        .map((s) => {
          const linkingVal = s.linkingNote || s.linking || "";

          return `
          <article class="sentence-detail-card ${s.learned ? "is-learned" : ""}" data-sentence-id="${s.id}">
            <div class="card-flip-inner">
              <!-- FRONT FACE: Only English sentence and speaker -->
              <div class="card-face card-face-front">
                <div class="card-front-top-row">
                  <div class="card-top-left-badges">
                    <span class="card-type-chip sentence-chip">
                      <i data-lucide="message-square"></i>
                      <span>Sentence</span>
                    </span>
                    ${
                      s.learned
                        ? `
                      <span class="card-learned-badge" title="Mastered">
                        <i data-lucide="bookmark-check"></i>
                        <span>Mastered</span>
                      </span>
                    `
                        : ""
                    }
                  </div>
                </div>

                <div class="card-front-center">
                  <div class="front-quote-box">
                    <span class="quote-mark open">“</span>
                    <h3 class="front-text-en">${formatSentenceWithPauses(s.sentence)}</h3>
                    <span class="quote-mark close">”</span>
                  </div>

                  <button class="btn-tts-speaker front-speaker-btn" data-tts="${cleanSentenceForTTS(s.sentence)}" title="Listen to pronunciation">
                    <i data-lucide="volume-2"></i>
                  </button>
                </div>

                <div class="sentence-card-actions">
                  <div class="flip-hint-prompt">
                    <i data-lucide="repeat" style="width: 13px; height: 13px;"></i>
                    <span>Click card to flip</span>
                  </div>
                  <div class="card-actions-right">
                    <button class="action-btn bookmark-btn bookmark-topic-sent-btn ${s.learned ? "bookmarked active" : ""}" data-id="${s.id}" title="${s.learned ? "Mastered (click to unmark)" : "Mark as mastered"}">
                      <i data-lucide="${s.learned ? "bookmark-check" : "bookmark"}"></i>
                    </button>
                    <button class="action-btn toggle-detail-btn" data-id="${s.id}" title="Flip card">
                      <i data-lucide="eye"></i>
                    </button>
                    <button class="action-btn edit-topic-sent-btn" data-id="${s.id}" title="Edit sentence">
                      <i data-lucide="edit-2"></i>
                    </button>
                    <button class="action-btn delete-topic-sent-btn text-danger" data-id="${s.id}" title="Delete sentence">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- BACK FACE: Full information -->
              <div class="card-face card-face-back">
                <div class="sentence-card-header back-header">
                  <div class="sentence-main-text-row">
                    <button class="btn-tts-speaker" data-tts="${cleanSentenceForTTS(s.sentence)}" title="Listen to pronunciation">
                      <i data-lucide="volume-2"></i>
                    </button>
                    <h4 class="sentence-text-en back-text-en">${formatSentenceWithPauses(s.sentence)}</h4>
                  </div>
                  ${
                    s.learned
                      ? `
                    <span class="card-learned-badge" title="Mastered">
                      <i data-lucide="bookmark-check"></i>
                      <span>Mastered</span>
                    </span>
                  `
                      : ""
                  }
                </div>

                <div class="sentence-meaning-box">
                  ${escapeHTMLElements(s.translation)}
                </div>

                ${linkingVal ? formatLinkingNoteHTML(linkingVal) : ""}

                <div class="sentence-card-actions">
                  <div class="flip-hint-prompt">
                    <i data-lucide="rotate-ccw" style="width: 13px; height: 13px;"></i>
                    <span>Click card to flip back</span>
                  </div>
                  <div class="card-actions-right">
                    <button class="action-btn bookmark-btn bookmark-topic-sent-btn ${s.learned ? "bookmarked active" : ""}" data-id="${s.id}" title="${s.learned ? "Mastered (click to unmark)" : "Mark as mastered"}">
                      <i data-lucide="${s.learned ? "bookmark-check" : "bookmark"}"></i>
                    </button>
                    <button class="action-btn toggle-detail-btn active" data-id="${s.id}" title="Flip to front">
                      <i data-lucide="eye-off"></i>
                    </button>
                    <button class="action-btn edit-topic-sent-btn" data-id="${s.id}" title="Edit sentence">
                      <i data-lucide="edit-2"></i>
                    </button>
                    <button class="action-btn delete-topic-sent-btn text-danger" data-id="${s.id}" title="Delete sentence">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
        })
        .join("");
    }
  }

  lucide.createIcons();
}

function filterAndRenderTopicWords() {
  if (!activeTopicId) return;
  const topic = topics.find((t) => t.id === activeTopicId);
  if (!topic) return;

  const query = topicInnerSearchInput ? topicInnerSearchInput.value.trim().toLowerCase() : "";
  let filtered = topic.words || [];

  if (query.length > 0) {
    filtered = filtered.filter(
      (w) =>
        w.word.toLowerCase().includes(query) ||
        w.definition.toLowerCase().includes(query) ||
        (w.pronunciation && w.pronunciation.toLowerCase().includes(query)) ||
        (w.note && w.note.toLowerCase().includes(query)),
    );
  }

  if (activeLearnedFilter === "learned") {
    filtered = filtered.filter((w) => Boolean(w.learned));
  } else {
    filtered = filtered.filter((w) => !w.learned);
  }

  if (filtered.length === 0) {
    if (topicWordsGrid) topicWordsGrid.style.display = "none";
    if (topicWordsEmpty) {
      topicWordsEmpty.style.display = "flex";
      const emptyTitle = topicWordsEmpty.querySelector("h3");
      const emptyDesc = topicWordsEmpty.querySelector("p");
      if (activeLearnedFilter === "learned") {
        if (emptyTitle) emptyTitle.textContent = "No mastered words yet";
        if (emptyDesc) emptyDesc.textContent = "Click the bookmark icon on a card to save words you've mastered here.";
      } else {
        if (emptyTitle) emptyTitle.textContent = "Great job! You've mastered all vocabulary";
        if (emptyDesc) emptyDesc.textContent = "No unlearned words left in this topic. Switch to the 'Mastered' tab to review them!";
      }
    }
  } else {
    if (topicWordsEmpty) topicWordsEmpty.style.display = "none";
    if (topicWordsGrid) {
      topicWordsGrid.style.display = "grid";
      topicWordsGrid.innerHTML = filtered
        .map((w) => {
          const types = parseWordTypes(w.type);
          const primaryType = types[0];
          const posBadgesHtml = types
            .map((t) => {
              const label = t.charAt(0).toUpperCase() + t.slice(1);
              return `<span class="pos-badge ${t}" data-type="${t}">${label}</span>`;
            })
            .join("");

          return `
          <article class="word-detail-card ${primaryType} ${w.learned ? "is-learned" : ""}" data-word-id="${w.id}">
            <div class="card-flip-inner">
              <!-- FRONT FACE: Only English word and speaker -->
              <div class="card-face card-face-front">
                <div class="card-front-top-row">
                  <div class="card-top-left-badges">
                    <div class="word-pos-badges">${posBadgesHtml}</div>
                    ${
                      w.learned
                        ? `
                      <span class="card-learned-badge" title="Mastered">
                        <i data-lucide="bookmark-check"></i>
                        <span>Mastered</span>
                      </span>
                    `
                        : ""
                    }
                  </div>
                </div>

                <div class="card-front-center">
                  <div class="front-word-box">
                    <h3 class="front-text-en word-mode">${escapeHTMLElements(w.word)}</h3>
                  </div>

                  <button class="btn-tts-speaker front-speaker-btn" data-tts="${escapeHTMLElements(w.word)}" title="Listen to pronunciation">
                    <i data-lucide="volume-2"></i>
                  </button>
                </div>

                <div class="sentence-card-actions">
                  <div class="flip-hint-prompt">
                    <i data-lucide="repeat" style="width: 13px; height: 13px;"></i>
                    <span>Click card to flip</span>
                  </div>
                  <div class="card-actions-right">
                    <button class="action-btn bookmark-btn bookmark-topic-word-btn ${w.learned ? "bookmarked active" : ""}" data-id="${w.id}" title="${w.learned ? "Mastered (click to unmark)" : "Mark as mastered"}">
                      <i data-lucide="${w.learned ? "bookmark-check" : "bookmark"}"></i>
                    </button>
                    <button class="action-btn toggle-detail-btn" data-id="${w.id}" title="Flip card">
                      <i data-lucide="eye"></i>
                    </button>
                    <button class="action-btn edit-topic-word-btn" data-id="${w.id}" title="Edit word">
                      <i data-lucide="edit-2"></i>
                    </button>
                    <button class="action-btn delete-topic-word-btn text-danger" data-id="${w.id}" title="Delete word">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- BACK FACE: Full information -->
              <div class="card-face card-face-back">
                <div class="word-card-top-row back-header">
                  <div class="word-title-group">
                    <button class="btn-tts-speaker" data-tts="${escapeHTMLElements(w.word)}" title="Listen to pronunciation">
                      <i data-lucide="volume-2"></i>
                    </button>
                    <h4 class="word-text-en back-text-en">${escapeHTMLElements(w.word)}</h4>
                    ${w.pronunciation ? `<span class="word-ipa-badge">${escapeHTMLElements(w.pronunciation)}</span>` : ""}
                    ${
                      w.learned
                        ? `
                      <span class="card-learned-badge" title="Mastered">
                        <i data-lucide="bookmark-check"></i>
                        <span>Mastered</span>
                      </span>
                    `
                        : ""
                    }
                  </div>
                  <div class="word-pos-badges">${posBadgesHtml}</div>
                </div>

                <div class="word-def-box">
                  ${escapeHTMLElements(w.definition)}
                </div>

                ${
                  w.note
                    ? `
                <div class="word-note-box">
                  <i data-lucide="sticky-note" style="width: 13px; height: 13px; flex-shrink: 0; margin-top: 2px;"></i>
                  <span><strong>Note:</strong> ${escapeHTMLElements(w.note)}</span>
                </div>`
                    : ""
                }

                <div class="sentence-card-actions">
                  <div class="flip-hint-prompt">
                    <i data-lucide="rotate-ccw" style="width: 13px; height: 13px;"></i>
                    <span>Click card to flip back</span>
                  </div>
                  <div class="card-actions-right">
                    <button class="action-btn bookmark-btn bookmark-topic-word-btn ${w.learned ? "bookmarked active" : ""}" data-id="${w.id}" title="${w.learned ? "Mastered (click to unmark)" : "Mark as mastered"}">
                      <i data-lucide="${w.learned ? "bookmark-check" : "bookmark"}"></i>
                    </button>
                    <button class="action-btn toggle-detail-btn active" data-id="${w.id}" title="Flip to front">
                      <i data-lucide="eye-off"></i>
                    </button>
                    <button class="action-btn edit-topic-word-btn" data-id="${w.id}" title="Edit word">
                      <i data-lucide="edit-2"></i>
                    </button>
                    <button class="action-btn delete-topic-word-btn text-danger" data-id="${w.id}" title="Delete word">
                      <i data-lucide="trash-2"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
        })
        .join("");
    }
  }

  lucide.createIcons();
}

function openTopicModal(topicObj = null) {
  if (topicObj) {
    if (topicModalTitle) topicModalTitle.textContent = "Edit Topic";
    if (topicIdInput) topicIdInput.value = topicObj.id;
    if (inputTopicName) inputTopicName.value = topicObj.name;
    if (inputTopicDesc) inputTopicDesc.value = topicObj.description || "";
    if (inputTopicIcon) inputTopicIcon.value = topicObj.icon || "folder";
    if (inputTopicColor) inputTopicColor.value = topicObj.color || "#3b82f6";
  } else {
    if (topicModalTitle) topicModalTitle.textContent = "Add New Topic";
    if (topicForm) topicForm.reset();
    if (inputTopicName) inputTopicName.value = "";
    if (topicIdInput) topicIdInput.value = "";
    if (inputTopicIcon) inputTopicIcon.value = "message-circle";
    if (inputTopicColor) inputTopicColor.value = "#3b82f6";
  }
  if (topicModal) topicModal.style.display = "flex";
  if (inputTopicName) inputTopicName.focus();
}

function closeTopicModal() {
  if (topicModal) topicModal.style.display = "none";
}

function getSakugaButtonDelay(btn) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  if (!btn || btn.tagName !== "SAKUGA-BUTTON") return 0;
  return btn.getAttribute("variant") === "secondary" ? 260 : 420;
}

function runAfterSakuga(btn, fn) {
  const delay = getSakugaButtonDelay(btn);
  if (!delay) {
    fn();
    return;
  }
  if (btn.dataset.sakugaPending === "true") return;
  btn.dataset.sakugaPending = "true";
  setTimeout(() => {
    delete btn.dataset.sakugaPending;
    fn();
  }, delay);
}

async function waitRemainingSakuga(btn, startedAt) {
  const minDelay = getSakugaButtonDelay(btn);
  if (!minDelay) return;
  const remaining = minDelay - (performance.now() - startedAt);
  if (remaining > 0) {
    await new Promise((r) => setTimeout(r, remaining));
  }
}

window.runAfterSakuga = runAfterSakuga;
window.waitRemainingSakuga = waitRemainingSakuga;

// Button loading spinner helper (prevents duplicate submissions while saving)
function setButtonLoading(btn, isLoading, loadingText = "Saving...") {
  if (!btn) return;
  if (isLoading) {
    if (!btn.dataset.originalHtml) {
      btn.dataset.originalHtml = btn.innerHTML;
    }
    btn.dataset.loading = "true";
    btn.disabled = true;
    btn.classList.add("is-loading");
    btn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span><span>${loadingText}</span>`;
  } else {
    btn.dataset.loading = "false";
    btn.disabled = false;
    btn.classList.remove("is-loading");
    if (btn.dataset.originalHtml) {
      btn.innerHTML = btn.dataset.originalHtml;
      delete btn.dataset.originalHtml;
    }
  }
}

async function handleTopicFormSubmit(e) {
  e.preventDefault();
  const submitBtn = document.getElementById("topic-modal-submit-btn");
  if (submitBtn && submitBtn.dataset.loading === "true") return;

  const id = topicIdInput ? topicIdInput.value : "";
  const payload = {
    name: inputTopicName.value.trim(),
    description: inputTopicDesc ? inputTopicDesc.value.trim() : "",
    icon: inputTopicIcon ? inputTopicIcon.value : "folder",
    color: inputTopicColor ? inputTopicColor.value : "#3b82f6",
  };

  if (!payload.name) {
    showToastNotification("Please enter a topic name", "error");
    return;
  }

  const isEdit = id !== "";
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();
  const startedAt = performance.now();

  setButtonLoading(submitBtn, true, "Saving...");
  try {
    if (useCloudOnly || isStaticMode) {
      if (isEdit) {
        const idx = topics.findIndex((t) => t.id === id);
        if (idx !== -1) {
          topics[idx] = { ...topics[idx], ...payload, updatedAt: new Date().toISOString() };
        }
      } else {
        const newTopic = {
          id: "topic_" + Date.now(),
          ...payload,
          sentences: [],
          words: [],
          createdAt: new Date().toISOString(),
        };
        topics.unshift(newTopic);
      }
      if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
      const savedTopic = isEdit ? topics.find((t) => t.id === id) : topics[0];
      if (savedTopic && window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(savedTopic);
      await waitRemainingSakuga(submitBtn, startedAt);
      closeTopicModal();
      showToastNotification(
        isEdit ? "Topic updated successfully!" : "New topic created successfully!",
        "success",
      );
      populateTopicSelectors();
      updateTopicStats();
      renderTopics();
      if (activeTopicId && isEdit) openTopicDetail(activeTopicId);
    } else {
      const url = isEdit ? `/api/topics/${id}` : "/api/topics";
      const method = isEdit ? "PUT" : "POST";
      try {
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Could not save topic");
        const savedData = await res.json().catch(() => null);
        await waitRemainingSakuga(submitBtn, startedAt);
        closeTopicModal();
        showToastNotification(
          isEdit ? "Topic updated successfully!" : "New topic created successfully!",
          "success",
        );
        await fetchTopics();
        const cloudTarget =
          (savedData && savedData.id && topics.find((t) => t.id === savedData.id)) ||
          (isEdit ? topics.find((t) => t.id === id) : topics[0]);
        if (cloudTarget && window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(cloudTarget);
      } catch (err) {
        console.error("Topic save error:", err);
        showToastNotification("Unable to save topic.", "error");
      }
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

function openTopicDeleteDialog(topicId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) return;
  topicDeleteTargetId = topicId;
  if (deleteTopicName) deleteTopicName.textContent = topic.name;
  if (topicDeleteDialog) topicDeleteDialog.style.display = "flex";
}

function closeTopicDeleteDialog() {
  topicDeleteTargetId = null;
  if (topicDeleteDialog) topicDeleteDialog.style.display = "none";
}

async function confirmDeleteTopic() {
  if (!topicDeleteTargetId) return;
  const confirmBtn = document.getElementById("topic-delete-confirm-btn");
  if (confirmBtn && confirmBtn.dataset.loading === "true") return;

  const id = topicDeleteTargetId;
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();
  const startedAt = performance.now();
  setButtonLoading(confirmBtn, true, "Deleting...");
  try {
    if (useCloudOnly || isStaticMode) {
      topics = topics.filter((t) => t.id !== id);
      if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
      if (window.deleteTopicFromCloud) await window.deleteTopicFromCloud(id);
      await waitRemainingSakuga(confirmBtn, startedAt);
      closeTopicDeleteDialog();
      if (activeTopicId === id) closeTopicDetail();
      showToastNotification("Topic deleted successfully!", "success");
      populateTopicSelectors();
      updateTopicStats();
      renderTopics();
    } else {
      try {
        const res = await fetch(`/api/topics/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Could not delete topic");
        if (window.deleteTopicFromCloud) await window.deleteTopicFromCloud(id);
        await waitRemainingSakuga(confirmBtn, startedAt);
        closeTopicDeleteDialog();
        if (activeTopicId === id) closeTopicDetail();
        showToastNotification("Topic deleted successfully!", "success");
        await fetchTopics();
      } catch (err) {
        console.error("Topic delete error:", err);
        showToastNotification("Unable to delete topic.", "error");
      }
    }
  } finally {
    setButtonLoading(confirmBtn, false);
  }
}

async function deleteSentenceFromTopic(topicId, sentenceId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic || !Array.isArray(topic.sentences)) return;

  topic.sentences = topic.sentences.filter((s) => s.id !== sentenceId);
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (useCloudOnly || isStaticMode) {
    if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
    if (window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(topic);
    syncGlobalWordsAndSentences();
    updateTopicStats();
    renderTopicDetail();
    showToastNotification("Sentence deleted successfully!", "success");
  } else {
    try {
      const res = await fetch(`/api/topics/${topicId}/sentences/${sentenceId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete sentence");
      if (window.pushSingleTopicToCloud) window.pushSingleTopicToCloud(topic);
      syncGlobalWordsAndSentences();
      updateTopicStats();
      renderTopicDetail();
      showToastNotification("Sentence deleted successfully!", "success");
    } catch (err) {
      console.error("Delete sentence error:", err);
      showToastNotification("Unable to delete sentence.", "error");
    }
  }
}

async function deleteWordFromTopic(topicId, wordId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic || !Array.isArray(topic.words)) return;

  topic.words = topic.words.filter((w) => w.id !== wordId);
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (useCloudOnly || isStaticMode) {
    if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
    if (window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(topic);
    syncGlobalWordsAndSentences();
    updateTopicStats();
    renderTopicDetail();
    showToastNotification("Word deleted successfully!", "success");
  } else {
    try {
      const res = await fetch(`/api/topics/${topicId}/words/${wordId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete word");
      if (window.pushSingleTopicToCloud) window.pushSingleTopicToCloud(topic);
      syncGlobalWordsAndSentences();
      updateTopicStats();
      renderTopicDetail();
      showToastNotification("Word deleted successfully!", "success");
    } catch (err) {
      console.error("Delete word error:", err);
      showToastNotification("Unable to delete word.", "error");
    }
  }
}

async function toggleSentenceLearned(topicId, sentenceId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic || !Array.isArray(topic.sentences)) return;

  const sent = topic.sentences.find((s) => String(s.id) === String(sentenceId));
  if (!sent) return;

  sent.learned = !sent.learned;
  sent.updatedAt = new Date().toISOString();
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (useCloudOnly || isStaticMode) {
    if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
    if (window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(topic);
    syncGlobalWordsAndSentences();
    updateTopicStats();
    renderTopicDetail();
    showToastNotification(
      sent.learned ? "Sentence marked as mastered!" : "Removed sentence from mastered.",
      "success"
    );
  } else {
    try {
      const res = await fetch(`/api/topics/${topicId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentences: topic.sentences }),
      });
      if (!res.ok) throw new Error("Could not update sentence");
      if (window.pushSingleTopicToCloud) window.pushSingleTopicToCloud(topic);
      syncGlobalWordsAndSentences();
      updateTopicStats();
      renderTopicDetail();
      showToastNotification(
        sent.learned ? "Sentence marked as mastered!" : "Removed sentence from mastered.",
        "success"
      );
    } catch (err) {
      console.error("Toggle sentence learned error:", err);
      showToastNotification("Unable to update bookmark status.", "error");
    }
  }
}

async function toggleWordLearned(topicId, wordId) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic || !Array.isArray(topic.words)) return;

  const word = topic.words.find((w) => String(w.id) === String(wordId));
  if (!word) return;

  word.learned = !word.learned;
  word.updatedAt = new Date().toISOString();
  const useCloudOnly = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (useCloudOnly || isStaticMode) {
    if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
    if (window.pushSingleTopicToCloud) await window.pushSingleTopicToCloud(topic);
    syncGlobalWordsAndSentences();
    updateTopicStats();
    renderTopicDetail();
    showToastNotification(
      word.learned ? "Word marked as mastered!" : "Removed word from mastered.",
      "success"
    );
  } else {
    try {
      const res = await fetch(`/api/topics/${topicId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words: topic.words }),
      });
      if (!res.ok) throw new Error("Could not update word");
      if (window.pushSingleTopicToCloud) window.pushSingleTopicToCloud(topic);
      syncGlobalWordsAndSentences();
      updateTopicStats();
      renderTopicDetail();
      showToastNotification(
        word.learned ? "Word marked as mastered!" : "Removed word from mastered.",
        "success"
      );
    } catch (err) {
      console.error("Toggle word learned error:", err);
      showToastNotification("Unable to update bookmark status.", "error");
    }
  }
}

function setupTopicEventListeners() {
  if (navTopicsBtn) {
    navTopicsBtn.addEventListener("click", () => {
      closeTopicDetail();
      switchAppViewExtended("topics");
    });
  }
  if (addTopicBtn) {
    addTopicBtn.addEventListener("click", () => runAfterSakuga(addTopicBtn, () => openTopicModal()));
  }
  if (emptyAddTopicBtn) {
    emptyAddTopicBtn.addEventListener("click", () => runAfterSakuga(emptyAddTopicBtn, () => openTopicModal()));
  }
  if (sidebarAddTopicBtn) {
    sidebarAddTopicBtn.addEventListener("click", () => openTopicModal());
  }
  if (topicBackBtn) {
    topicBackBtn.addEventListener("click", closeTopicDetail);
  }
  if (tabBtnSentences) {
    tabBtnSentences.addEventListener("click", () => switchTopicTab("sentences"));
  }
  if (tabBtnWords) {
    tabBtnWords.addEventListener("click", () => switchTopicTab("words"));
  }
  if (topicActionAddItemBtn) {
    topicActionAddItemBtn.addEventListener("click", () => {
      runAfterSakuga(topicActionAddItemBtn, () => {
        if (activeTopicTab === "sentences") openSentenceModal(null, activeTopicId);
        else openWordModal(null, activeTopicId);
      });
    });
  }
  if (emptyAddSentenceTabBtn) {
    emptyAddSentenceTabBtn.addEventListener("click", () => {
      runAfterSakuga(emptyAddSentenceTabBtn, () => openSentenceModal(null, activeTopicId));
    });
  }
  if (emptyAddWordTabBtn) {
    emptyAddWordTabBtn.addEventListener("click", () => {
      runAfterSakuga(emptyAddWordTabBtn, () => openWordModal(null, activeTopicId));
    });
  }
  if (topicEditMetaBtn) {
    topicEditMetaBtn.addEventListener("click", () => {
      const t = topics.find((item) => item.id === activeTopicId);
      if (t) openTopicModal(t);
    });
  }
  if (topicDeleteCurrentBtn) {
    topicDeleteCurrentBtn.addEventListener("click", () => {
      if (activeTopicId) openTopicDeleteDialog(activeTopicId);
    });
  }

  // Topic search
  if (topicsSearchInput) {
    topicsSearchInput.addEventListener("input", () => {
      clearTimeout(topicsSearchInput._timer);
      topicsSearchInput._timer = setTimeout(renderTopics, 150);
    });
  }
  if (topicsClearSearch) {
    topicsClearSearch.addEventListener("click", () => {
      topicsSearchInput.value = "";
      topicsClearSearch.style.display = "none";
      renderTopics();
    });
  }

  // Inner topic search
  if (topicInnerSearchInput) {
    topicInnerSearchInput.addEventListener("input", () => {
      clearTimeout(topicInnerSearchInput._timer);
      topicInnerSearchInput._timer = setTimeout(() => {
        filterAndRenderTopicSentences();
        filterAndRenderTopicWords();
      }, 150);
    });
  }
  if (topicInnerClearSearch) {
    topicInnerClearSearch.addEventListener("click", () => {
      topicInnerSearchInput.value = "";
      topicInnerClearSearch.style.display = "none";
      filterAndRenderTopicSentences();
      filterAndRenderTopicWords();
    });
  }

  // Delegated clicks on topicsGrid
  if (topicsGrid) {
    topicsGrid.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".edit-topic-btn");
      const deleteBtn = e.target.closest(".delete-topic-btn");
      const actionsContainer = e.target.closest(".topic-card-actions");
      const card = e.target.closest(".topic-card");

      if (editBtn) {
        e.stopPropagation();
        const id = editBtn.getAttribute("data-id");
        const t = topics.find((item) => item.id === id);
        if (t) openTopicModal(t);
      } else if (deleteBtn) {
        e.stopPropagation();
        const id = deleteBtn.getAttribute("data-id");
        if (id) openTopicDeleteDialog(id);
      } else if (actionsContainer) {
        e.stopPropagation();
        return;
      } else if (card) {
        const id = card.getAttribute("data-topic-id");
        if (id) openTopicDetail(id);
      }
    });
  }

  // Delegated clicks on sidebarTopicMiniList
  if (sidebarTopicMiniList) {
    sidebarTopicMiniList.addEventListener("click", (e) => {
      const item = e.target.closest(".topic-mini-item");
      if (item) {
        const id = item.getAttribute("data-topic-id");
        if (id) {
          switchAppViewExtended("topics");
          openTopicDetail(id);
          closeSidebarMobile();
        }
      }
    });
  }

  // Delegated clicks on topicSentencesGrid (edit, delete, toggle detail, TTS, bookmark)
  if (topicSentencesGrid) {
    topicSentencesGrid.addEventListener("click", (e) => {
      const ttsBtn = e.target.closest(".btn-tts-speaker");
      const bookmarkBtn = e.target.closest(".bookmark-topic-sent-btn");
      const toggleDetailBtn = e.target.closest(".toggle-detail-btn");
      const editBtn = e.target.closest(".edit-topic-sent-btn");
      const deleteBtn = e.target.closest(".delete-topic-sent-btn");

      if (ttsBtn) {
        e.stopPropagation();
        const text = ttsBtn.getAttribute("data-tts");
        speakEnglish(text, ttsBtn);
      } else if (bookmarkBtn) {
        e.stopPropagation();
        const sid = bookmarkBtn.getAttribute("data-id");
        if (activeTopicId && sid) {
          toggleSentenceLearned(activeTopicId, sid);
        }
      } else if (toggleDetailBtn) {
        e.stopPropagation();
        const card = toggleDetailBtn.closest(".sentence-detail-card");
        if (card) {
          card.classList.toggle("is-flipped");
        }
      } else if (editBtn) {
        e.stopPropagation();
        const sid = editBtn.getAttribute("data-id");
        const topic = topics.find((t) => t.id === activeTopicId);
        if (topic) {
          const sent = (topic.sentences || []).find((s) => String(s.id) === String(sid));
          if (sent) openSentenceModal(sent, activeTopicId);
        }
      } else if (deleteBtn) {
        e.stopPropagation();
        const sid = deleteBtn.getAttribute("data-id");
        if (confirm("Are you sure you want to delete this sentence from this topic?")) {
          deleteSentenceFromTopic(activeTopicId, sid);
        }
      } else {
        // Allow clicking anywhere on the card surface (not buttons/links) to flip
        const card = e.target.closest(".sentence-detail-card");
        if (card && !e.target.closest("button") && !window.getSelection().toString()) {
          card.classList.toggle("is-flipped");
        }
      }
    });
  }

  // Delegated clicks on topicWordsGrid (edit, delete, toggle detail, TTS, bookmark)
  if (topicWordsGrid) {
    topicWordsGrid.addEventListener("click", (e) => {
      const ttsBtn = e.target.closest(".btn-tts-speaker");
      const bookmarkBtn = e.target.closest(".bookmark-topic-word-btn");
      const toggleDetailBtn = e.target.closest(".toggle-detail-btn");
      const editBtn = e.target.closest(".edit-topic-word-btn");
      const deleteBtn = e.target.closest(".delete-topic-word-btn");

      if (ttsBtn) {
        e.stopPropagation();
        const text = ttsBtn.getAttribute("data-tts");
        speakEnglish(text, ttsBtn);
      } else if (bookmarkBtn) {
        e.stopPropagation();
        const wid = bookmarkBtn.getAttribute("data-id");
        if (activeTopicId && wid) {
          toggleWordLearned(activeTopicId, wid);
        }
      } else if (toggleDetailBtn) {
        e.stopPropagation();
        const card = toggleDetailBtn.closest(".word-detail-card");
        if (card) {
          card.classList.toggle("is-flipped");
        }
      } else if (editBtn) {
        e.stopPropagation();
        const wid = editBtn.getAttribute("data-id");
        const topic = topics.find((t) => t.id === activeTopicId);
        if (topic) {
          const word = (topic.words || []).find((w) => String(w.id) === String(wid));
          if (word) openWordModal(word, activeTopicId);
        }
      } else if (deleteBtn) {
        e.stopPropagation();
        const wid = deleteBtn.getAttribute("data-id");
        if (confirm("Are you sure you want to delete this word from this topic?")) {
          deleteWordFromTopic(activeTopicId, wid);
        }
      } else {
        // Allow clicking anywhere on the card surface (not buttons/links) to flip
        const card = e.target.closest(".word-detail-card");
        if (card && !e.target.closest("button") && !window.getSelection().toString()) {
          card.classList.toggle("is-flipped");
        }
      }
    });
  }

  // Topic Status Filter Pills listener
  if (topicStatusFilterPills) {
    topicStatusFilterPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".status-filter-pill");
      if (!btn) return;
      const filter = btn.getAttribute("data-filter");
      if (!filter) return;

      activeLearnedFilter = filter;
      topicStatusFilterPills.querySelectorAll(".status-filter-pill").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });

      if (activeTopicTab === "sentences") {
        filterAndRenderTopicSentences();
      } else {
        filterAndRenderTopicWords();
      }
    });
  }

  // Topic Modal events
  if (topicModalCloseBtn) topicModalCloseBtn.addEventListener("click", closeTopicModal);
  if (topicModalCancelBtn) {
    topicModalCancelBtn.addEventListener("click", () => runAfterSakuga(topicModalCancelBtn, closeTopicModal));
  }
  if (topicModal) {
    topicModal.addEventListener("click", (e) => {
      if (e.target === topicModal) closeTopicModal();
    });
  }
  if (topicForm) {
    topicForm.addEventListener("submit", handleTopicFormSubmit);
    if (inputTopicName) {
      inputTopicName.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          topicForm.requestSubmit();
        }
      });
    }
  }

  // Topic Delete events
  if (topicDeleteCancelBtn) {
    topicDeleteCancelBtn.addEventListener("click", () => runAfterSakuga(topicDeleteCancelBtn, closeTopicDeleteDialog));
  }
  if (topicDeleteConfirmBtn) topicDeleteConfirmBtn.addEventListener("click", confirmDeleteTopic);
}

// ==========================================================================
// 5. WORD MODAL & CRUD
// ==========================================================================

// Modals Trigger
function openWordModal(wordObj = null, topicId = null) {
  populateTopicSelectors();
  const inTopicDetail = isTopicDetailActive();
  const chosenTopicId = inTopicDetail
    ? activeTopicId
    : (wordObj && wordObj.topicId) ||
      topicId ||
      (inputWordTopic ? inputWordTopic.value : "") ||
      (topics[0] ? topics[0].id : "");

  if (wordObj) {
    modalTitle.textContent = "Edit Word Details";
    wordIdInput.value = wordObj.id;
    wordInput.value = wordObj.word;
    pronInput.value = wordObj.pronunciation || "";
    const types = parseWordTypes(wordObj.type);
    typeSelect.value = types[0] || "noun";
    if (typeSelect2) typeSelect2.value = types[1] || "";
    defInput.value = wordObj.definition;
    if (inputWordNote) inputWordNote.value = wordObj.note || "";
    if (inputWordLearned) inputWordLearned.checked = Boolean(wordObj.learned);
  } else {
    modalTitle.textContent = "Add New Word";
    wordForm.reset();
    if (wordInput) wordInput.value = "";
    if (pronInput) pronInput.value = "";
    wordIdInput.value = "";
    typeSelect.value = "noun";
    if (typeSelect2) typeSelect2.value = "";
    if (inputWordNote) inputWordNote.value = "";
    if (inputWordLearned) inputWordLearned.checked = false;
  }

  if (inputWordTopic) {
    if (chosenTopicId) {
      inputWordTopic.value = chosenTopicId;
    }
    inputWordTopic.disabled = inTopicDetail;
  }
  const wordLockHint = document.getElementById("word-topic-lock-hint");
  if (wordLockHint) {
    wordLockHint.style.display = inTopicDetail ? "inline-flex" : "none";
  }

  wordModal.style.display = "flex";
  lucide.createIcons();
  wordInput.focus();
}

function closeWordModal() {
  wordModal.style.display = "none";
  if (inputWordTopic) inputWordTopic.disabled = false;
  const wordLockHint = document.getElementById("word-topic-lock-hint");
  if (wordLockHint) wordLockHint.style.display = "none";
}

// CRUD Submit Form
async function handleWordFormSubmit(e) {
  e.preventDefault();

  const id = wordIdInput.value;
  const inTopicDetail = isTopicDetailActive();
  const targetTopicId =
    inTopicDetail && activeTopicId
      ? activeTopicId
      : inputWordTopic
        ? inputWordTopic.value
        : activeTopicId;
  const noteVal = inputWordNote ? inputWordNote.value.trim() : "";
  const t1 = typeSelect ? typeSelect.value : "noun";
  const t2 = typeSelect2 ? typeSelect2.value : "";
  const combinedType = t2 && t2 !== t1 ? `${t1}, ${t2}` : t1;
  const payload = {
    word: wordInput.value.trim(),
    pronunciation: pronInput.value.trim(),
    type: combinedType,
    definition: defInput.value.trim(),
    note: noteVal,
    learned: inputWordLearned ? inputWordLearned.checked : false,
    topicId: targetTopicId,
  };

  const isEditMode = id !== "";
  const useCloudWord = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (!payload.word || !payload.definition) {
    showToastNotification("Word and definition are required", "error");
    return;
  }

  const submitBtn = document.getElementById("modal-submit-btn");
  if (submitBtn && submitBtn.dataset.loading === "true") return;
  const startedAt = performance.now();
  setButtonLoading(submitBtn, true, "Saving...");

  try {
    // If editing outside topic detail and topic was changed, remove from old topic
    if (isEditMode) {
      const oldWord = words.find((w) => w.id === id);
      if (oldWord && oldWord.topicId && oldWord.topicId !== targetTopicId) {
        const oldTopic = topics.find((t) => t.id === oldWord.topicId);
        if (oldTopic && Array.isArray(oldTopic.words)) {
          oldTopic.words = oldTopic.words.filter((w) => w.id !== id);
          if (!isStaticMode && !useCloudWord) {
            fetch(`/api/topics/${oldTopic.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ words: oldTopic.words }),
            }).catch(console.error);
          }
        }
      }
    }

    // 1. Update/Add in target topic if selected
    if (targetTopicId) {
      const topic = topics.find((t) => t.id === targetTopicId);
      if (topic) {
        if (!Array.isArray(topic.words)) topic.words = [];
        if (isEditMode) {
          const wIdx = topic.words.findIndex((w) => w.id === id);
          if (wIdx !== -1) {
            topic.words[wIdx] = {
              ...topic.words[wIdx],
              ...payload,
              updatedAt: new Date().toISOString(),
            };
          } else {
            topic.words.unshift({ id, ...payload, createdAt: new Date().toISOString() });
          }
        } else {
          const newWordId = "w_" + Date.now();
          topic.words.unshift({ id: newWordId, ...payload, createdAt: new Date().toISOString() });
          payload.id = newWordId;
        }

        if (!isStaticMode && !useCloudWord) {
          try {
            await fetch(`/api/topics/${targetTopicId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ words: topic.words }),
            });
          } catch (e) {
            console.error(e);
          }
        }
      }
    }

    // 2. Global words array sync
    if (isEditMode) {
      const idx = words.findIndex((w) => w.id === id);
      if (idx !== -1) {
        words[idx] = { ...words[idx], ...payload, updatedAt: new Date().toISOString() };
      }
    } else {
      words.unshift({
        id: payload.id || Date.now().toString(),
        ...payload,
        createdAt: new Date().toISOString(),
      });
    }

    if (!useCloudWord) {
      localStorage.setItem("omnilex_topics", JSON.stringify(topics));
      localStorage.setItem("omnilex_words", JSON.stringify(words));
    }
    if (window.pushAllTopicsToCloud) await window.pushAllTopicsToCloud(topics);

    await waitRemainingSakuga(submitBtn, startedAt);
    closeWordModal();
    showToastNotification(
      isEditMode
        ? `Updated "${payload.word}" successfully!`
        : `Added "${payload.word}" successfully!`,
      "success",
    );

    updateTopicStats();
    if (activeTopicId) renderTopicDetail();
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

// General Toast UI
function showToastNotification(message, type = "success") {
  if (!toast) return;
  if (typeof toast.show === "function") {
    const colorMap = {
      error: "#ef4444",
      info: "#4f46e5",
      success: "#10b981",
    };
    toast.style.setProperty("--sk-pri", colorMap[type] || "#10b981");
    toast.show(message);
    return;
  }
  if (toastMessage) toastMessage.textContent = message;
  if (toastIcon) toastIcon.setAttribute("data-lucide", type === "error" ? "alert-circle" : "check-circle");
  if (window.lucide) lucide.createIcons();
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Helper to escape HTML characters
function escapeHTMLElements(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================================================
// 6. GRAMMAR EXPLORER LOGIC & RENDER ACTIONS
// ==========================================================================

function setupGrammarExplorer() {
  // Render subcomponents
  renderGrammarTenses();
  renderGrammarSymbols();
  renderGrammarPassiveOptions();
  renderGrammarReportedSpeech();

  // Setup subtense filter buttons
  if (tenseFilterContainer) {
    tenseFilterContainer.addEventListener("change", (e) => {
      const group = e.detail?.value || "all";
      renderGrammarTenses(group);
    });
  }

  // Load default passive view
  updateGrammarPassiveRule(0);
}

// Switch Grammar subview tabs
function switchGrammarView(viewId) {
  // Update sidebar active link selection
  grammarNavItems.forEach((item) => {
    item.classList.remove("active");
    if (item.getAttribute("data-grammar-view") === viewId) {
      item.classList.add("active");
    }
  });

  // Switch sections visibility
  Object.keys(gmSections).forEach((key) => {
    gmSections[key].style.display = "none";
  });
  gmSections[viewId].style.display = "flex";

  if (viewId === "dashboard") {
    setTimeout(() => {
      initGrammarChart();
    }, 100);
  }

  lucide.createIcons();
}

// Expose switchGrammarView to window so inline onclick triggers it
window.switchGrammarView = switchGrammarView;

// Switch structure topic on left menu in Structures view
window.switchStructureTopic = function (topicId) {
  const topics = document.querySelectorAll(".topic-content");
  const items = document.querySelectorAll(".struct-nav-item");

  topics.forEach((t) => (t.style.display = "none"));
  document.getElementById(`struct-${topicId}`).style.display = "block";

  items.forEach((item) => {
    item.classList.remove("active");
    if (item.getAttribute("data-topic") === topicId) {
      item.classList.add("active");
    }
  });
};

// Render Grammar Tenses List Cards
function renderGrammarTenses(group = "all") {
  tenseGrid.innerHTML = "";

  const list =
    group === "all" ? grammarData.tenses : grammarData.tenses.filter((t) => t.group === group);

  tenseGrid.innerHTML = list
    .map((t) => {
      return `
      <article class="tense-card-item ${t.group.toLowerCase()}">
        <div class="tense-card-top">
          <h4>${escapeHTMLElements(t.name)}</h4>
          <span class="group-badge ${t.group.toLowerCase()}">${t.group}</span>
        </div>
        <div class="tense-card-body">
          <div onclick="selectTenseForm(this)" class="tense-form active">
            <div class="form-label">(+) Affirmative</div>
            <code>${escapeHTMLElements(t.formula)}</code>
          </div>
          <div onclick="selectTenseForm(this)" class="tense-form">
            <div class="form-label">(-) Negative</div>
            <code>${escapeHTMLElements(t.neg)}</code>
          </div>
          <div onclick="selectTenseForm(this)" class="tense-form">
            <div class="form-label">(?) Interrogative</div>
            <code>${escapeHTMLElements(t.q)}</code>
          </div>

          <div class="tense-tip-box">
            <div class="tense-tip-title">
              <i data-lucide="lightbulb" style="width: 13px; height: 13px;"></i>
              <span>Conjugation Tip</span>
            </div>
            <p>${escapeHTMLElements(t.tip)}</p>
          </div>

          <div class="tense-signals">
            <div class="signals-label">Signal Words</div>
            <div class="signals-text">${escapeHTMLElements(t.signal)}</div>
          </div>
        </div>
      </article>
    `;
    })
    .join("");
  lucide.createIcons();
}

// Click to select/highlight a specific tense formula (Affirmative/Negative/Question)
window.selectTenseForm = function (element) {
  const cardBody = element.parentElement;
  const forms = cardBody.querySelectorAll(".tense-form");
  forms.forEach((f) => f.classList.remove("active"));
  element.classList.add("active");
};

// Render Symbols Dictionary
function renderGrammarSymbols() {
  symbolGrid.innerHTML = grammarData.symbols
    .map((s) => {
      return `
      <div class="symbol-card">
        <div class="symbol-badge">${escapeHTMLElements(s.k.split("/")[0])}</div>
        <div class="symbol-text">
          <h4>${escapeHTMLElements(s.t)} (${escapeHTMLElements(s.k)})</h4>
          <p>${escapeHTMLElements(s.d)}</p>
        </div>
      </div>
    `;
    })
    .join("");
}

// Render Passive Voice selectors
function renderGrammarPassiveOptions() {
  passiveSelect.innerHTML = grammarData.passiveRules
    .map((rule, idx) => {
      return `<option value="${idx}">${escapeHTMLElements(rule.tense)}</option>`;
    })
    .join("");

  passiveSelect.addEventListener("change", (e) => {
    updateGrammarPassiveRule(e.target.value);
  });
}

// Update Active/Passive comparison panel
function updateGrammarPassiveRule(index) {
  const rule = grammarData.passiveRules[index];
  passiveResultBox.innerHTML = `
    <div class="conversion-cards">
      <div class="conversion-card active-card">
        <span class="conv-tag">Active Formula</span>
        <code class="conv-code">${escapeHTMLElements(rule.active)}</code>
      </div>
      <div class="conv-arrow">&rarr;</div>
      <div class="conversion-card passive-card">
        <span class="conv-tag">Passive Formula</span>
        <code class="conv-code">${escapeHTMLElements(rule.passive)}</code>
      </div>
    </div>
  `;
}

// Render Reported speech rules lists
function renderGrammarReportedSpeech() {
  reportedTenseList.innerHTML = grammarData.reportedChanges.tense
    .map((item) => {
      return `<li>${escapeHTMLElements(item)}</li>`;
    })
    .join("");

  reportedAdvList.innerHTML = grammarData.reportedChanges.adv
    .map((item) => {
      return `<li>${escapeHTMLElements(item)}</li>`;
    })
    .join("");
}

// Render Chart.js
function initGrammarChart() {
  const canvas = document.getElementById("grammarChart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  // If chart already exists, destroy it first to update correctly
  if (complexityChartInstance) {
    complexityChartInstance.destroy();
  }

  const complexityValues = grammarData.tenses.map((t) => t.complexity);
  const labels = grammarData.tenses.map((t) =>
    t.name.replace(" Continuous", " Cont.").replace(" Perfect", " Perf."),
  );

  // Sakuga cel two-tone colors with crisp #1d1a4a ink outlines
  const backgroundColors = labels.map((label) => {
    if (label.includes("Present")) return "#6ee7b7"; // mint cel
    if (label.includes("Past")) return "#fde047"; // sunburst cel
    return "#b8b3ff"; // lavender cel
  });

  const borderColors = labels.map(() => "#1d1a4a");

  complexityChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Formula Complexity (Elements)",
          data: complexityValues,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 2.5,
          borderRadius: 8,
          barPercentage: 0.65,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "#1d1a4a",
          borderColor: "#ff5fa8",
          borderWidth: 2,
          titleFont: { family: "Nunito", size: 13, weight: "800" },
          bodyFont: { family: "Plus Jakarta Sans", size: 12, weight: "600" },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: function (context) {
              return ` Formula has ${context.raw} structural elements`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              family: "Nunito",
              size: 10.5,
              weight: "800",
            },
            color: "#1d1a4a",
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: "#e5e2fa",
          },
          ticks: {
            stepSize: 1,
            font: {
              family: "Nunito",
              size: 11,
              weight: "700",
            },
            color: "#7a74a8",
          },
          title: {
            display: true,
            text: "Word / Auxiliary Count",
            font: {
              family: "Plus Jakarta Sans",
              size: 11,
              weight: "700",
            },
            color: "#626875",
          },
        },
      },
    },
  });
}

// ==========================================================================
// 7. SENTENCE STATE & DOM ELEMENTS
// ==========================================================================
let sentences = [];

// Sentence Modal (Used by Topic Hub & Detail)
const sentenceModal = document.getElementById("sentence-modal");
const sentModalTitle = document.getElementById("sent-modal-title");
const sentenceForm = document.getElementById("sentence-form");
const sentIdInput = document.getElementById("sent-id");
const sentenceInput = document.getElementById("input-sentence");
const translationInput = document.getElementById("input-translation");
const sentLinkingInput = document.getElementById("input-sent-linking");
const sentLearnedInput = document.getElementById("input-sent-learned");
const sentModalCloseBtn = document.getElementById("sent-modal-close-btn");
const sentModalCancelBtn = document.getElementById("sent-modal-cancel-btn");

// ==========================================================================
// 8. APP VIEW NAVIGATION
// ==========================================================================

// Extended app switcher — supports 'topics', 'videos', 'grammar', and 'ipa'
function switchAppViewExtended(view) {
  // Close mobile sidebar drawer if open
  closeSidebarMobile();

  // If leaving topics view, clear topic detail subview
  if (view !== "topics") {
    closeTopicDetail();
  }

  // Reset scroll positions of main content to prevent layout shifts
  const mainContent = document.querySelector(".main-content");
  if (mainContent) {
    mainContent.scrollTop = 0;
  }

  // Always reset topics view & button
  if (topicsView) topicsView.style.display = "none";
  if (panelTopicStats) panelTopicStats.style.display = "none";
  if (navTopicsBtn) navTopicsBtn.classList.remove("active");

  // Reset grammar view & button
  if (grammarView) grammarView.style.display = "none";
  if (panelGrammarNav) panelGrammarNav.style.display = "none";
  if (navGrammarBtn) navGrammarBtn.classList.remove("active");

  // Reset videos view & button
  if (videosView) videosView.style.display = "none";
  if (navVideosBtn) navVideosBtn.classList.remove("active");

  // Reset IPA view & button
  if (ipaView) ipaView.style.display = "none";
  if (navIpaBtn) navIpaBtn.classList.remove("active");

  // Reset Game view & button
  if (gameView) gameView.style.display = "none";
  if (navGameBtn) navGameBtn.classList.remove("active");
  if (view !== "game" && window.SentenceGame && typeof window.SentenceGame.onLeaveView === "function") {
    window.SentenceGame.onLeaveView();
  }

  // Stop video playback when leaving section
  if (mainYoutubePlayer) {
    mainYoutubePlayer.src = "";
  }
  if (activeVideoPlayer) {
    activeVideoPlayer.style.display = "none";
  }
  const videoSplitLayout = document.getElementById("video-split-layout");
  if (videoSplitLayout) {
    videoSplitLayout.classList.remove("has-player");
  }
  activeVideoId = null;

  if (view === "topics") {
    if (topicsView) topicsView.style.display = "flex";
    if (panelTopicStats) panelTopicStats.style.display = "flex";
    if (navTopicsBtn) navTopicsBtn.classList.add("active");
    renderTopics();
    updateTopicStats();
    lucide.createIcons();
  } else if (view === "videos") {
    if (videosView) videosView.style.display = "flex";
    if (navVideosBtn) navVideosBtn.classList.add("active");
    filterAndRenderVideos();
    lucide.createIcons();
  } else if (view === "grammar") {
    if (grammarView) grammarView.style.display = "flex";
    if (panelGrammarNav) panelGrammarNav.style.display = "flex";
    if (navGrammarBtn) navGrammarBtn.classList.add("active");
    setTimeout(() => {
      initGrammarChart();
    }, 100);
    lucide.createIcons();
  } else if (view === "ipa") {
    if (ipaView) ipaView.style.display = "flex";
    if (navIpaBtn) navIpaBtn.classList.add("active");
    filterAndRenderIpa();
    lucide.createIcons();
  } else if (view === "game") {
    if (gameView) gameView.style.display = "flex";
    if (navGameBtn) navGameBtn.classList.add("active");
    if (window.SentenceGame && typeof window.SentenceGame.onEnterView === "function") {
      window.SentenceGame.onEnterView();
    }
    lucide.createIcons();
  }
}

// ==========================================================================
// 9. SENTENCE MODAL & CRUD LOGIC
// ==========================================================================
if (sentModalCloseBtn) sentModalCloseBtn.addEventListener("click", closeSentenceModal);
if (sentModalCancelBtn) {
  sentModalCancelBtn.addEventListener("click", () => runAfterSakuga(sentModalCancelBtn, closeSentenceModal));
}
if (sentenceModal) {
  sentenceModal.addEventListener("click", (e) => {
    if (e.target === sentenceModal) closeSentenceModal();
  });
}
if (sentenceForm) sentenceForm.addEventListener("submit", handleSentenceFormSubmit);

function openSentenceModal(sentObj = null, topicId = null) {
  populateTopicSelectors();
  const inTopicDetail = isTopicDetailActive();
  const chosenTopicId = inTopicDetail
    ? activeTopicId
    : (sentObj && sentObj.topicId) ||
      topicId ||
      (inputSentTopic ? inputSentTopic.value : "") ||
      (topics[0] ? topics[0].id : "");

  if (sentObj) {
    sentModalTitle.textContent = "Edit Sentence";
    sentIdInput.value = sentObj.id;
    sentenceInput.value = sentObj.sentence;
    translationInput.value = sentObj.translation;
    if (sentLearnedInput) sentLearnedInput.checked = Boolean(sentObj.learned);
    const linkingVal = sentObj.linkingNote || sentObj.linking || "";
    if (sentLinkingInput) sentLinkingInput.value = normalizeLinkingNoteForTextarea(linkingVal);
  } else {
    sentModalTitle.textContent = "Add New Sentence";
    sentenceForm.reset();
    sentIdInput.value = "";
    if (sentLearnedInput) sentLearnedInput.checked = false;
    if (sentLinkingInput) sentLinkingInput.value = "";
  }

  if (inputSentTopic) {
    if (chosenTopicId) {
      inputSentTopic.value = chosenTopicId;
    }
    inputSentTopic.disabled = inTopicDetail;
  }
  const sentLockHint = document.getElementById("sent-topic-lock-hint");
  if (sentLockHint) {
    sentLockHint.style.display = inTopicDetail ? "inline-flex" : "none";
  }

  sentenceModal.style.display = "flex";
  lucide.createIcons();
  sentenceInput.focus();
}

function closeSentenceModal() {
  sentenceModal.style.display = "none";
  if (inputSentTopic) inputSentTopic.disabled = false;
  const sentLockHint = document.getElementById("sent-topic-lock-hint");
  if (sentLockHint) sentLockHint.style.display = "none";
}

async function handleSentenceFormSubmit(e) {
  e.preventDefault();

  const id = sentIdInput.value;
  const inTopicDetail = isTopicDetailActive();
  const targetTopicId =
    inTopicDetail && activeTopicId
      ? activeTopicId
      : inputSentTopic
        ? inputSentTopic.value
        : activeTopicId;
  const linkingVal = sentLinkingInput ? sentLinkingInput.value.trim() : "";
  const payload = {
    sentence: sentenceInput.value.trim(),
    translation: translationInput.value.trim(),
    pronunciation: "",
    learned: sentLearnedInput ? sentLearnedInput.checked : false,
    usageNote: "",
    linkingNote: linkingVal,
    note: "",
    topicId: targetTopicId,
  };

  const isEdit = id !== "";
  const useCloudSent = typeof window.isCloudLoggedIn === "function" && window.isCloudLoggedIn();

  if (!payload.sentence || !payload.translation) {
    showToastNotification("Sentence and translation are required", "error");
    return;
  }

  const submitBtn = document.getElementById("sent-modal-submit-btn");
  if (submitBtn && submitBtn.dataset.loading === "true") return;
  const startedAt = performance.now();
  setButtonLoading(submitBtn, true, "Saving...");

  try {
    // If editing outside topic detail and topic was changed, remove from old topic
    if (isEdit) {
      const oldSent = sentences.find((s) => s.id === id);
      if (oldSent && oldSent.topicId && oldSent.topicId !== targetTopicId) {
        const oldTopic = topics.find((t) => t.id === oldSent.topicId);
        if (oldTopic && Array.isArray(oldTopic.sentences)) {
          oldTopic.sentences = oldTopic.sentences.filter((s) => s.id !== id);
          if (!isStaticMode && !useCloudSent) {
            fetch(`/api/topics/${oldTopic.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sentences: oldTopic.sentences }),
            }).catch(console.error);
          }
        }
      }
    }

    // 1. Update/Add in target topic if selected
    if (targetTopicId) {
      const topic = topics.find((t) => t.id === targetTopicId);
      if (topic) {
        if (!Array.isArray(topic.sentences)) topic.sentences = [];
        if (isEdit) {
          const sIdx = topic.sentences.findIndex((s) => s.id === id);
          if (sIdx !== -1) {
            topic.sentences[sIdx] = {
              ...topic.sentences[sIdx],
              ...payload,
              updatedAt: new Date().toISOString(),
            };
          } else {
            topic.sentences.unshift({ id, ...payload, createdAt: new Date().toISOString() });
          }
        } else {
          const newSentId = "s_" + Date.now();
          topic.sentences.unshift({ id: newSentId, ...payload, createdAt: new Date().toISOString() });
          payload.id = newSentId;
        }

        if (!isStaticMode && !useCloudSent) {
          try {
            await fetch(`/api/topics/${targetTopicId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sentences: topic.sentences }),
            });
          } catch (e) {
            console.error(e);
          }
        }
      }
    }

    // 2. Global sentences array sync
    if (isEdit) {
      const idx = sentences.findIndex((s) => s.id === id);
      if (idx !== -1) {
        sentences[idx] = { ...sentences[idx], ...payload, updatedAt: new Date().toISOString() };
      }
    } else {
      sentences.unshift({
        id: payload.id || Date.now().toString(),
        ...payload,
        createdAt: new Date().toISOString(),
      });
    }

    if (!useCloudSent) {
      localStorage.setItem("omnilex_topics", JSON.stringify(topics));
      localStorage.setItem("omnilex_sentences", JSON.stringify(sentences));
    }
    if (window.pushAllTopicsToCloud) await window.pushAllTopicsToCloud(topics);

    await waitRemainingSakuga(submitBtn, startedAt);
    closeSentenceModal();
    showToastNotification(
      isEdit ? "Sentence updated successfully!" : "Sentence added successfully!",
      "success",
    );

    updateTopicStats();
    if (activeTopicId) renderTopicDetail();
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

// Mobile Sidebar Drawer Helpers
function openSidebarMobile() {
  const sidebar = document.querySelector(".sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (sidebar) sidebar.classList.add("open");
  if (backdrop) backdrop.classList.add("show");
}

function closeSidebarMobile() {
  const sidebar = document.querySelector(".sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (sidebar) sidebar.classList.remove("open");
  if (backdrop) backdrop.classList.remove("show");
}

// ==========================================================================
// 13. VIDEO VAULT — STATE, FETCH & RENDER LOGIC
// ==========================================================================

async function fetchVideosData() {
  try {
    const response = await fetch("./videos.json");
    if (!response.ok) throw new Error("Could not load videos.json file.");
    videos = await response.json();
  } catch (error) {
    console.warn("Failed to load videos.json, falling back to static list:", error);
    // Hardcoded fallback list matching the user's custom links
    videos = [
      {
        id: "1",
        title: "Talking About Your First Job in English | Easy English Podcast",
        youtubeId: "qo0JeuzwVVY",
        category: "Speaking",
        description:
          "Learn how to talk about your first job experiences, workplace duties, and career beginnings in simple conversational English.",
      },
      {
        id: "2",
        title: "Talking About Coffee Culture in English | Easy English Podcast",
        youtubeId: "JcxEcNjTLyA",
        category: "Speaking",
        description:
          "Practice listening and speaking with this fun conversational episode about coffee culture, cafes, and how to order drinks in English.",
      },
      {
        id: "3",
        title: "English at the Post Office | Easy English Podcast",
        youtubeId: "JoAtOOxhvX8",
        category: "Vocabulary",
        description:
          "Learn essential vocabulary, common phrasing, and practical dialogues used at the post office to buy stamps or send mail.",
      },
      {
        id: "4",
        title: "Talking About Nature in English | Easy English Podcast",
        youtubeId: "so8e09Bc9fE",
        category: "Speaking",
        description:
          "Improve your vocabulary and listening comprehension as we talk about nature, national parks, and outdoor activities in English.",
      },
      {
        id: "5",
        title: "English at the Airport | Easy English Podcast",
        youtubeId: "zsMBw2uukHc",
        category: "Vocabulary",
        description:
          "Master vocabulary and sentences for traveling, check-in, security checks, boarding gates, and navigating through an airport.",
      },
      {
        id: "6",
        title: "Talking About Food Culture in English | Easy English Podcast",
        youtubeId: "qliYDiNAtgE",
        category: "Speaking",
        description:
          "Learn useful English expressions and idioms for talking about food, traditional dishes, eating habits, and dining customs.",
      },
      {
        id: "8",
        title: "Talking About City Life & Country Life in English | Easy English Podcast",
        youtubeId: "xDhJVuiMv7k",
        category: "Speaking",
        description:
          "Explore the pros and cons of living in a busy city versus a peaceful countryside, with comparison vocabulary and natural phrasings.",
      },
      {
        id: "9",
        title: "Learn English Conversation at the Hotel | Easy English Podcast",
        youtubeId: "4JrQzHp5K2c",
        category: "Speaking",
        description:
          "Learn helpful vocabulary, checking-in phrases, and polite conversation structures for staying at a hotel.",
      },
      {
        id: "10",
        title: "Asking for Directions in English | Easy English Podcast",
        youtubeId: "ciQcgxjToEQ",
        category: "Speaking",
        description:
          "Learn how to politely ask for and understand directional guidance, landmarks, and route descriptions in English.",
      },
      {
        id: "11",
        title: "Talking About Self Care Routine in English | Easy English Podcast",
        youtubeId: "t69v-52_oCk",
        category: "Speaking",
        description:
          "Discuss healthy habits, daily routines, self-care, grooming, and mental wellness with practical vocabulary and phrases.",
      },
      {
        id: "12",
        title: "English at the Pharmacy | Buying Medicine Easily | Easy English Podcast",
        youtubeId: "SF0aSPNRfpc",
        category: "Vocabulary",
        description:
          "Master medical vocabulary, describing physical pain, symptoms, over-the-counter medicine types, and conversations at a drugstore.",
      },
    ];
  } finally {
    filterAndRenderVideos();
  }
}

function filterAndRenderVideos() {
  const query = videoSearchInput.value.trim().toLowerCase();
  videoClearSearchBtn.style.display = query.length > 0 ? "flex" : "none";

  let filtered = videos;

  // Search query filter
  if (query.length > 0) {
    filtered = filtered.filter(
      (v) => v.title.toLowerCase().includes(query) || v.description.toLowerCase().includes(query),
    );
  }

  if (videoResultsCount) {
    videoResultsCount.textContent = query
      ? `Found ${filtered.length} video${filtered.length !== 1 ? "s" : ""}`
      : `Showing ${filtered.length} video${filtered.length !== 1 ? "s" : ""}`;
  }

  if (filtered.length === 0) {
    videoGrid.style.display = "none";
    videoEmptyState.style.display = "flex";
  } else {
    videoEmptyState.style.display = "none";
    videoGrid.style.display = "grid";

    videoGrid.innerHTML = filtered
      .map((v) => {
        const escapedTitle = escapeHTMLElements(v.title);
        const escapedDesc = escapeHTMLElements(v.description);
        const thumbnailUri = `https://img.youtube.com/vi/${v.youtubeId}/mqdefault.jpg`;

        return `
        <article class="video-card ${activeVideoId === v.id ? "is-playing" : ""}" data-video-id="${v.id}">
          <div class="video-thumbnail-container">
            <img class="video-thumbnail" src="${thumbnailUri}" alt="${escapedTitle}" loading="lazy" onerror="this.onerror=null;this.style.display='none';this.parentElement.classList.add('thumb-fallback');" />
            <div class="play-overlay-btn">
              <div class="play-icon-circle">
                <i data-lucide="play"></i>
              </div>
            </div>
            <span class="video-playing-pill"><i data-lucide="volume-2"></i> Playing</span>
          </div>
          <div class="video-card-info">
            <h4 class="video-card-title">${escapedTitle}</h4>
            <p class="video-card-desc">${escapedDesc}</p>
          </div>
        </article>
      `;
      })
      .join("");

    lucide.createIcons();
  }
}

function playVideo(youtubeId, title, description) {
  if (!activeVideoPlayer || !mainYoutubePlayer || !playerVideoTitle || !playerVideoDesc) return;

  // Set IFrame URL with autoplay
  mainYoutubePlayer.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1`;

  // Set metadata details
  playerVideoTitle.textContent = title;
  playerVideoDesc.textContent = description;

  // Display the player & enable split layout
  activeVideoPlayer.style.display = "block";
  const splitLayout = document.getElementById("video-split-layout");
  if (splitLayout) splitLayout.classList.add("has-player");
  lucide.createIcons();

  // Smooth scroll up to the player on mobile devices only
  if (window.innerWidth <= 768) {
    activeVideoPlayer.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    // On desktop, ensure the main content container scroll is locked at the top
    const mainContent = document.querySelector(".main-content");
    if (mainContent) mainContent.scrollTop = 0;
  }
}

// ==========================================================================
// 14. IPA SYMBOLS — DATA, STATS & RENDER LOGIC
// ==========================================================================

function updateIpaStats() {
  if (!ipaStatTotal) return;
  const counts = { all: grammarData.ipaSymbols.length, vowels: 0, consonants: 0, diphthongs: 0 };
  grammarData.ipaSymbols.forEach((s) => {
    if (counts[s.category] !== undefined) counts[s.category]++;
  });
  ipaStatTotal.textContent = counts.all;
  if (ipaStatVowels) ipaStatVowels.textContent = counts.vowels;
  if (ipaStatConsonants) ipaStatConsonants.textContent = counts.consonants;
  if (ipaStatDiphthongs) ipaStatDiphthongs.textContent = counts.diphthongs;
}

function filterAndRenderIpa() {
  const query = ipaSearchInput ? ipaSearchInput.value.trim().toLowerCase() : "";
  if (ipaClearSearchBtn) ipaClearSearchBtn.style.display = query.length > 0 ? "flex" : "none";

  let filtered = grammarData.ipaSymbols;

  // Category filter
  if (activeIpaFilter !== "all") {
    filtered = filtered.filter((s) => s.category === activeIpaFilter);
  }

  // Search query filter
  if (query.length > 0) {
    filtered = filtered.filter(
      (s) =>
        s.symbol.toLowerCase().includes(query) ||
        (s.example && s.example.toLowerCase().includes(query)) ||
        (s.note && s.note.toLowerCase().includes(query)),
    );
  }

  // Update stats on first load
  updateIpaStats();

  if (ipaResultsCount) {
    ipaResultsCount.textContent = `Showing ${filtered.length} symbol${filtered.length !== 1 ? "s" : ""}`;
  }

  if (!ipaGrid) return;

  ipaGrid.innerHTML = filtered
    .map((s) => {
      const catClass =
        s.category === "vowels"
          ? "vowel-card"
          : s.category === "consonants"
            ? "consonant-card"
            : "diphthong-card";
      const badgeClass =
        s.category === "vowels"
          ? "ipa-badge-vowel"
          : s.category === "consonants"
            ? "ipa-badge-consonant"
            : "ipa-badge-diphthong";
      const firstExample = s.example ? s.example.split(",")[0].trim() : "";
      const voicingClass =
        s.category === "consonants" && s.voiced === false ? "voiceless-card" : "";

      return `
      <article class="ipa-card ${catClass} ${voicingClass}" data-tts-word="${escapeHTMLElements(firstExample)}" title="Click to pronounce '${escapeHTMLElements(firstExample)}'">
        <div class="ipa-top-row">
          <div class="ipa-symbol-area">
            <div class="ipa-symbol">/${escapeHTMLElements(s.symbol)}/</div>
            ${firstExample ? `<span class="ipa-example-inline">${escapeHTMLElements(firstExample)}</span>` : ""}
          </div>
          <div class="ipa-top-right">
            <span class="ipa-cat-badge ${badgeClass}">${s.category === "consonants" && s.voiced === false ? "voiceless" : s.category}</span>
            <span class="ipa-speak-icon" aria-hidden="true"><i data-lucide="volume-2"></i></span>
          </div>
        </div>
        <div class="ipa-details">
          ${s.example ? `<p class="ipa-example">${escapeHTMLElements(s.example)}</p>` : ""}
          ${s.note ? `<p class="ipa-note">${escapeHTMLElements(s.note)}</p>` : ""}
        </div>
      </article>
    `;
    })
    .join("");

  lucide.createIcons();
}


// ============================================================================
// OMNILEX — MONSTER WAVE SURVIVAL GAME MODULE (HTML5 Canvas 2D 60fps)
// Vietnamese prompt -> Type English sentence from Topic Bank to shoot monsters
// 3-Heart Health Bar + Live Typing Charge + Shield/Freeze Power-ups + Auto-Advance
// ============================================================================
(function () {
  "use strict";

  const MAX_HEARTS = 3;
  const FREEZE_DURATION_MS = 6000;
  const AUTO_ADVANCE_MS = 1050;
  const HIGHSCORE_KEY = "omnilex_sentence_game_highscore";
  const SFX_MUTE_KEY = "omnilex_sentence_game_muted";

  const DEMO_TOPICS = [
    {
      id: "demo_daily",
      name: "Daily Conversation",
      icon: "message-circle",
      color: "#3b82f6",
      sentences: [
        { id: "d1", sentence: "How have you been lately?", translation: "Dạo này bạn thế nào rồi?", learned: false },
        { id: "d2", sentence: "Could you give me a hand with this?", translation: "Bạn có thể giúp tôi một tay việc này được không?", learned: false },
        { id: "d3", sentence: "I'm running a little bit late.", translation: "Tôi đang bị trễ một chút.", learned: false },
        { id: "d4", sentence: "Let's catch up over coffee sometime.", translation: "Hôm nào đi uống cà phê trò chuyện nhé.", learned: false },
        { id: "d5", sentence: "That sounds like a great idea.", translation: "Nghe có vẻ là một ý tưởng tuyệt vời đấy.", learned: false },
        { id: "d6", sentence: "I didn't mean to bother you.", translation: "Tôi không cố ý làm phiền bạn đâu.", learned: false },
      ],
    },
    {
      id: "demo_travel",
      name: "At the Airport",
      icon: "plane",
      color: "#06b6d4",
      sentences: [
        { id: "t1", sentence: "Where is the boarding gate?", translation: "Cổng lên máy bay ở đâu vậy?", learned: false },
        { id: "t2", sentence: "I would like a window seat please.", translation: "Làm ơn cho tôi một chỗ ngồi cạnh cửa sổ.", learned: false },
        { id: "t3", sentence: "My flight has been delayed.", translation: "Chuyến bay của tôi đã bị hoãn.", learned: false },
        { id: "t4", sentence: "Here is my passport and boarding pass.", translation: "Đây là hộ chiếu và thẻ lên máy bay của tôi.", learned: false },
        { id: "t5", sentence: "How much luggage am I allowed to carry?", translation: "Tôi được phép mang theo bao nhiêu hành lý?", learned: false },
        { id: "t6", sentence: "I have nothing to declare.", translation: "Tôi không có gì để khai báo.", learned: false },
      ],
    },
    {
      id: "demo_work",
      name: "Office & Work",
      icon: "briefcase",
      color: "#8b5cf6",
      sentences: [
        { id: "w1", sentence: "Let me double check the details.", translation: "Để tôi kiểm tra lại các chi tiết cho chắc chắn.", learned: false },
        { id: "w2", sentence: "We need to meet the deadline.", translation: "Chúng ta cần phải hoàn thành đúng hạn.", learned: false },
        { id: "w3", sentence: "Can we reschedule our meeting to tomorrow?", translation: "Chúng ta có thể dời cuộc họp sang ngày mai được không?", learned: false },
        { id: "w4", sentence: "I will send you the report shortly.", translation: "Tôi sẽ gửi báo cáo cho bạn ngay bây giờ.", learned: false },
        { id: "w5", sentence: "Thank you for your quick response.", translation: "Cảm ơn bạn đã phản hồi nhanh chóng.", learned: false },
        { id: "w6", sentence: "Please let me know if you have any questions.", translation: "Vui lòng cho tôi biết nếu bạn có bất kỳ câu hỏi nào.", learned: false },
      ],
    },
  ];

  const MONSTER_TIERS = [
    { key: "slime", id: "slime", name: "Mochi Slime", desc: "Bánh mochi nảy đàn hồi tinh nghịch", body: "#c4b5fd", shade: "#7368f7", glow: "#ff5fa8", accent: "#ff5fa8", eye: "#1d1a4a", size: 28, speedMult: 1.0, scale: 0.94 },
    { key: "goblin", id: "goblin", name: "Kage Imp", desc: "Tiểu yêu ninja cầm phi tiêu kunai", body: "#6ee7b7", shade: "#10b981", glow: "#34d399", accent: "#facc15", eye: "#ff5fa8", size: 31, speedMult: 1.04, scale: 1.0 },
    { key: "kitsune", id: "kitsune", name: "Kitsune Spirit", desc: "Hồ ly tinh 3 đuôi với dấu ấn đền thờ", body: "#fdba74", shade: "#f97316", glow: "#fb923c", accent: "#ff5fa8", eye: "#1d1a4a", size: 31, speedMult: 1.05, scale: 1.02 },
    { key: "kasa", id: "kasa", name: "Kasa Obake", desc: "Ma dù một mắt nhảy bằng guốc gỗ Geta", body: "#fda4af", shade: "#e11d48", glow: "#ff5fa8", accent: "#fef08a", eye: "#1d1a4a", size: 32, speedMult: 1.02, scale: 1.02 },
    { key: "kappa", id: "kappa", name: "Kappa Rascal", desc: "Thủy quái mai vàng đội đĩa nước phép", body: "#5eead4", shade: "#0d9488", glow: "#38bdf8", accent: "#fde047", eye: "#1d1a4a", size: 31, speedMult: 1.03, scale: 1.0 },
    { key: "lantern", id: "lantern", name: "Chochin Ghost", desc: "Ma đèn lồng giấy răng cưa lơ lửng", body: "#fef08a", shade: "#f59e0b", glow: "#facc15", accent: "#ff5fa8", eye: "#1d1a4a", size: 32, speedMult: 1.02, scale: 1.04 },
    { key: "daruma", id: "daruma", name: "Daruma Tumbler", desc: "Lật đật đỏ Daruma lắc lư không ngã", body: "#fb7185", shade: "#dc2626", glow: "#f43f5e", accent: "#facc15", eye: "#1d1a4a", size: 32, speedMult: 1.0, scale: 1.02 },
    { key: "tanuki", id: "tanuki", name: "Tanuki Trickster", desc: "Chồn phép đội lá xanh với mặt nạ tím", body: "#d6a374", shade: "#925b34", glow: "#f59e0b", accent: "#4ade80", eye: "#1d1a4a", size: 31, speedMult: 1.04, scale: 1.01 },
    { key: "kodama", id: "kodama", name: "Kodama Phantom", desc: "Tinh linh rừng lắc đầu cùng lửa ma", body: "#f0fdf4", shade: "#cbd5e1", glow: "#38bdf8", accent: "#38bdf8", eye: "#1d1a4a", size: 30, speedMult: 1.06, scale: 1.0 },
    { key: "gargoyle", id: "gargoyle", name: "Gale Tengu", desc: "Thiên cẩu cánh gió lướt tốc độ cao", body: "#93c5fd", shade: "#6366f1", glow: "#ff5fa8", accent: "#ff5fa8", eye: "#fef08a", size: 34, speedMult: 1.08, scale: 1.08 },
    { key: "boss", id: "boss", isBoss: true, name: "Crimson Oni (BOSS)", desc: "Đại quỷ sừng vàng thống lĩnh cổng địa ngục", body: "#ff85bd", shade: "#e11d48", glow: "#ff5fa8", accent: "#fef08a", eye: "#fef08a", size: 42, speedMult: 0.96, scale: 1.24 },
    { key: "boss_raijin", id: "boss_raijin", isBoss: true, name: "Raijin Shogun (BOSS)", desc: "Lôi thần với vòng 5 trống sấm Taiko", body: "#fde047", shade: "#eab308", glow: "#facc15", accent: "#7368f7", eye: "#1d1a4a", size: 43, speedMult: 0.98, scale: 1.24 },
    { key: "boss_ryu", id: "boss_ryu", isBoss: true, name: "Azure Dragon (BOSS)", desc: "Thanh Long phương Đông ngậm ngọc trời", body: "#38bdf8", shade: "#0284c7", glow: "#38bdf8", accent: "#ff5fa8", eye: "#fef08a", size: 44, speedMult: 0.97, scale: 1.26 },
  ];
  const REGULAR_MONSTER_TIERS = MONSTER_TIERS.filter((t) => !t.isBoss);
  const BOSS_MONSTER_TIERS = MONSTER_TIERS.filter((t) => t.isBoss);

  const HERO_SKILLS = [
    { level: 1, name: "Spirit Blade", shortLabel: "Lv.1 Spirit Blade", color: "#7368f7", accent: "#fef08a", badgeClass: "skill-lv-1" },
    { level: 2, name: "Twin Crescent", shortLabel: "Lv.2 Twin Crescent", color: "#ff5fa8", accent: "#fef08a", badgeClass: "skill-lv-2" },
    { level: 3, name: "Thunder Spear", shortLabel: "Lv.3 Thunder Spear", color: "#38bdf8", accent: "#facc15", badgeClass: "skill-lv-3" },
    { level: 4, name: "Sakura Meteor", shortLabel: "Lv.4 Sakura Meteor", color: "#fb923c", accent: "#ff5fa8", badgeClass: "skill-lv-4" },
    { level: 5, name: "Celestial Nova", shortLabel: "Lv.5 Celestial Nova", color: "#facc15", accent: "#ff5fa8", badgeClass: "skill-lv-5" },
    { level: 6, name: "Jade Dragon Roar", shortLabel: "Lv.6 Jade Dragon Roar", color: "#34d399", accent: "#facc15", badgeClass: "skill-lv-6" },
  ];

  // --------------------------------------------------------------------------
  // WEB AUDIO API SOUND EFFECTS ENGINE
  // --------------------------------------------------------------------------
  const GameSFX = {
    ctx: null,
    muted: localStorage.getItem(SFX_MUTE_KEY) === "true",

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem(SFX_MUTE_KEY, String(this.muted));
      return this.muted;
    },

    playChargeTick(ratio = 0.5) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520 + ratio * 380, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.002, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    },

    playLaserKill(isCrit = false) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = isCrit ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === notes.length - 1 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.18, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.004, now + idx * 0.055 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.24);
      });
    },

    playGunshot() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.18);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1100, now);
      filter.Q.setValueAtTime(0.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.45, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.17);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);
      oscGain.gain.setValueAtTime(0.25, now);
      oscGain.gain.exponentialRampToValueAtTime(0.005, now + 0.18);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    },

    playHeartBreak() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [330, 247, 175].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.2, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.07 + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.16);
      });
    },

    playShieldBlock() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.18, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.003, now + idx * 0.04 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.26);
      });
    },

    playFreeze() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [1046.5, 1318.5, 1567.98, 2093].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(0.12, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.002, now + idx * 0.045 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.34);
      });
    },

    playPowerUp() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.16, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.003, now + idx * 0.06 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.22);
      });
    },

    playTick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    },

    playVictory() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.2, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.004, now + idx * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.36);
      });
    },

    playGameOver() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [293.66, 261.63, 220.0, 174.61].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.14, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.004, now + idx * 0.14 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.34);
      });
    },
  };

  // --------------------------------------------------------------------------
  // 60FPS HTML5 CANVAS MONSTER WAVE SURVIVAL RENDERER
  // --------------------------------------------------------------------------
  // SAKUGA CEL-SHADED 60FPS CANVAS WAVE BATTLEFIELD ENGINE
  // Two-tone flat cel shading, bold #1d1a4a ink outlines, zero blur/gradients,
  // squash-and-stretch, and shrink-out impact VFX.
  // --------------------------------------------------------------------------
  const SK_PAL = {
    ink: "#1d1a4a",
    line: "#5a4fd8",
    paper: "#f4f2ff",
    skyBand: "#ebe7ff",
    iceSky: "#e0f2fe",
    iceBand: "#bae6fd",
    cloud: "#ffffff",
    cloudShade: "#d5d1ff",
    hillFar: "#e2deff",
    hillNear: "#d0caff",
    ground: "#faf9ff",
    groundShade: "#e8e4ff",
    sakura: "#ff5fa8",
    sakuraLight: "#ffc2de",
    periwinkle: "#7368f7",
    ice: "#38bdf8",
    gold: "#facc15",
    danger: "#ff4d6d",
    mint: "#10b981",
  };

  const WaveCanvas = {
    canvas: null,
    ctx: null,
    rafId: null,
    running: false,
    width: 960,
    height: 210,
    time: 0,
    petals: [],
    snowflakes: [],
    particles: [],
    projectiles: [],
    shockwaves: [],
    floatTexts: [],
    skillEffects: [],

    // Dynamic battle state
    monsterTier: MONSTER_TIERS[0],
    monsterProgress: 0, // 0 (right edge) -> 1 (fortress gate)
    monsterAlive: true,
    monsterRecoil: 0,
    monsterHitFlash: 0,
    defenderRecoil: 0,
    defenderHitFlash: 0,
    impactFlash: 0,
    chargeRatio: 0,
    weaponLevel: 1,
    weaponColor: "#7368f7",
    weaponGlow: "#ff5fa8",
    weaponSkill: HERO_SKILLS[0],
    hasShield: false,
    isFrozen: false,
    isDanger: false,
    shakePower: 0,
    sizeK: 1.3,
    dustTimer: 0,

    isCalm() {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    },

    init(canvasEl) {
      if (!canvasEl) return;
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext ? canvasEl.getContext("2d") : null;
      if (!this.ctx) return;

      this.petals = Array.from({ length: 14 }, (_, idx) => ({
        x: (idx * 0.083) % 1,
        y: (idx * 0.13) % 0.68,
        size: 3.5 + (idx % 3) * 1.4,
        speedX: 0.012 + (idx % 4) * 0.004,
        speedY: 0.018 + (idx % 3) * 0.006,
        phase: idx * 0.9,
      }));
      this.snowflakes = Array.from({ length: 24 }, (_, idx) => ({
        x: Math.random(),
        y: Math.random(),
        r: 2.2 + (idx % 3) * 1.1,
        speed: 0.0022 + Math.random() * 0.003,
        drift: (Math.random() - 0.5) * 0.0014,
      }));
      this.resize();
    },

    getGroundY() {
      const mobileFlow = typeof window !== "undefined" && window.innerWidth <= 640;
      return this.height * (mobileFlow ? 0.86 : 0.70);
    },

    resize() {
      if (!this.canvas || !this.ctx) return;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 960, height: 210 };
      const w = Math.max(320, Math.round(rect.width || 960));
      const h = Math.max(160, Math.round(rect.height || 210));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (this.width !== w || this.height !== h || this.canvas.width !== Math.round(w * dpr)) {
        this.width = w;
        this.height = h;
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      // Scale actors smoothly so watchtower & monsters fit both desktop and mobile viewports
      const mobileFlow = typeof window !== "undefined" && window.innerWidth <= 640;
      this.sizeK = mobileFlow
        ? Math.max(0.95, Math.min(1.12, this.height / 320))
        : Math.max(1.05, Math.min(1.68, this.height / 268));
    },

    startLoop() {
      if (this.running || !this.ctx) return;
      this.running = true;
      let lastTs = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },

    stopLoop() {
      this.running = false;
      this.skillEffects = [];
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    },

    resetForWave(tier, streak, hasShield) {
      this.monsterTier = tier || MONSTER_TIERS[0];
      this.monsterProgress = 0;
      this.monsterAlive = true;
      this.monsterRecoil = 0;
      this.monsterHitFlash = 0;
      this.defenderRecoil = 0;
      this.defenderHitFlash = 0;
      this.impactFlash = 0;
      this.chargeRatio = 0;
      this.hasShield = hasShield;
      this.isFrozen = false;
      this.isDanger = false;
      this.updateWeaponByStreak(streak);
    },

    updateWeaponByStreak(streak) {
      const level = Math.min(HERO_SKILLS.length, Math.floor(Math.max(0, streak) / 5) + 1);
      const skill = HERO_SKILLS[level - 1] || HERO_SKILLS[0];
      this.weaponLevel = skill.level;
      this.weaponColor = skill.color;
      this.weaponGlow = skill.accent;
      this.weaponSkill = skill;
      return skill.shortLabel;
    },

    triggerSkillUpgrade(skill = this.weaponSkill) {
      if (!this.ctx || !skill) return;
      const def = this.getDefenderPos();
      const calm = this.isCalm();
      this.skillEffects.push({
        type: "upgrade-ring",
        x: def.x + 2,
        y: def.y - 14,
        color: skill.color,
        accent: skill.accent,
        maxR: 58 * this.sizeK,
        life: 0.56,
        maxLife: 0.56,
      });
      if (!calm) {
        this.spawnParticles(def.x + 4, def.y - 16, skill.color, 10, 175, "shard");
        this.spawnParticles(def.x + 4, def.y - 16, skill.accent, 6, 145, "puff");
      }
      this.spawnFloatText(def.x + 18, def.y - 54, `SKILL UP! Lv.${skill.level}`, skill.color);
    },

    triggerMonsterKillImpact(tx, ty, points, isCrit, skillLevel, primaryColor, accentColor) {
      const calm = this.isCalm();
      this.monsterAlive = false;
      this.impactFlash = calm ? 0 : skillLevel >= 5 ? 0.14 : skillLevel >= 3 ? 0.11 : 0.08;
      this.shakePower = calm ? 0 : Math.min(14, (isCrit ? 8 : 5) + (skillLevel - 1) * 1.6);

      const basePuffs = 14 + skillLevel * 3;
      const baseShards = 6 + skillLevel * 3;
      this.spawnParticles(tx, ty, this.monsterTier.body || SK_PAL.sakura, basePuffs, 220 + skillLevel * 18, "puff");
      this.spawnParticles(tx, ty, accentColor || "#ffffff", baseShards, 185 + skillLevel * 20, "shard");
      this.spawnShockwave(tx, ty, primaryColor, (isCrit ? 84 : 64) + (skillLevel - 1) * 10);

      if (skillLevel === 1) {
        this.skillEffects.push({
          type: "slash-combo",
          x: tx,
          y: ty,
          color: primaryColor,
          accent: accentColor,
          size: 54 * this.sizeK,
          life: 0.5,
          maxLife: 0.5,
        });
        this.spawnParticles(tx, ty, "#ffffff", 8, 240, "shard");
      } else if (skillLevel === 2) {
        this.skillEffects.push({
          type: "x-slash",
          x: tx,
          y: ty,
          color: primaryColor,
          accent: accentColor,
          size: 48 * this.sizeK,
          life: 0.34,
          maxLife: 0.34,
        });
      } else if (skillLevel === 3) {
        this.spawnShockwave(tx, ty, accentColor, 94);
        this.spawnParticles(tx, ty, primaryColor, 10, 250, "shard");
      } else if (skillLevel === 4) {
        this.spawnShockwave(tx, ty, accentColor, 98);
        this.skillEffects.push({
          type: "fire-pillar",
          x: tx,
          y: ty,
          color: primaryColor,
          accent: "#fef08a",
          life: 0.6,
          maxLife: 0.6,
        });
      } else if (skillLevel >= 5) {
        this.spawnShockwave(tx, ty, accentColor, 108);
        this.spawnShockwave(tx, ty, "#7368f7", 136);
        this.spawnParticles(tx, ty, "#fef08a", 16, 290, "shard");
        this.skillEffects.push({
          type: "nova-burst",
          x: tx,
          y: ty,
          color: primaryColor,
          accent: accentColor,
          maxR: 82 * this.sizeK,
          life: 0.46,
          maxLife: 0.46,
        });
      }

      if (skillLevel < 5) {
        this.skillEffects.push({
          type: "nova-burst",
          x: tx,
          y: ty,
          color: primaryColor,
          accent: accentColor,
          maxR: (30 + skillLevel * 9) * this.sizeK,
          life: 0.3,
          maxLife: 0.3,
        });
      }

      this.spawnFloatText(
        tx,
        ty - 24,
        isCrit ? `CRIT +${points}!` : `+${points}`,
        isCrit || skillLevel >= 5 ? SK_PAL.gold : "#34d399"
      );
    },

    getDefenderPos() {
      const groundY = this.getGroundY();
      const k = this.sizeK;
      const towerX = this.width * 0.045;
      return { x: towerX + (this.width * 0.145 + 4 - towerX) * k, y: groundY - 100 * k };
    },

    getMonsterScale() {
      return (this.monsterTier.scale || 1) * this.sizeK * 1.15;
    },

    getMonsterPos() {
      const startX = this.width * 0.86;
      const endX = this.width * 0.25;
      const clamped = Math.max(0, Math.min(1, this.monsterProgress));
      const x = startX - (startX - endX) * clamped + this.monsterRecoil;
      const groundY = this.getGroundY();
      const s = this.getMonsterScale();
      const calm = this.isCalm();
      const hopPhase = calm ? 0 : Math.abs(Math.sin(this.time * 6.8));
      const bob = this.isFrozen || !this.monsterAlive ? 0 : hopPhase * 7 * this.sizeK;
      return { x, y: groundY - 23 * s - bob };
    },

    spawnParticles(x, y, color, count = 14, speed = 190, kind = "puff") {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = (0.35 + Math.random() * 0.8) * speed;
        const maxLife = 0.28 + Math.random() * 0.28;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 35,
          life: maxLife,
          maxLife,
          r: kind === "shard" ? 4 + Math.random() * 4 : 4.5 + Math.random() * 4.5,
          color,
          kind: i % 3 === 0 ? "shard" : kind,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
        });
      }
    },

    spawnShockwave(x, y, color, maxR = 64) {
      this.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.34, maxLife: 0.34 });
    },

    spawnFloatText(x, y, text, color) {
      this.floatTexts.push({ x, y, text, color, life: 1.0, maxLife: 1.0 });
    },

    // Mini chip shot when player finishes typing a matching word
    fireChipShot() {
      if (!this.monsterAlive || !this.ctx) return;
      const def = this.getDefenderPos();
      const mon = this.getMonsterPos();
      this.defenderRecoil = -4;
      this.projectiles.push({
        x: def.x + 22,
        y: def.y - 6,
        tx: mon.x,
        ty: mon.y,
        color: this.weaponColor,
        radius: 5,
        speed: 1120,
        kind: "chip",
      });
    },

    // Full kill shot on correct answer (scales across 5 Hero Skill levels!)
    fireKillShot(points, isCrit = false) {
      if (!this.ctx) return;
      const def = this.getDefenderPos();
      const mon = this.getMonsterPos();
      const lvl = this.weaponLevel || 1;
      const primary = this.weaponColor || SK_PAL.periwinkle;
      const accent = this.weaponGlow || SK_PAL.sakura;
      const startX = def.x + 24;
      const startY = def.y - 6;

      this.defenderRecoil = -8 - lvl * 2;

      // Unified muzzle flare at the weapon tip (all 6 skills)
      if (lvl <= 4) {
        this.skillEffects.push({
          type: "flare",
          x: startX + 8,
          y: startY,
          r: 12 + lvl * 3,
          color: primary,
          accent,
          life: 0.28,
          maxLife: 0.28,
        });
      }

      if (lvl === 1) {
        // Lv.1: Spirit Blade — sword swing + forward blade wave + triple-slash on impact
        this.skillEffects.push({
          type: "swing",
          x: def.x + 12,
          y: def.y - 10,
          color: primary,
          accent,
          r: 32,
          life: 0.24,
          maxLife: 0.24,
        });
        this.projectiles.push({
          x: startX,
          y: startY,
          sx: startX,
          sy: startY,
          tx: mon.x,
          ty: mon.y,
          color: isCrit ? SK_PAL.gold : primary,
          accent,
          radius: isCrit ? 11 : 8.5,
          speed: 1320,
          kind: "kill",
          skillLevel: 1,
          points,
          isCrit,
        });
      } else if (lvl === 2) {
        // Lv.2: Twin Crescent — 2 curved crescent moon blades converging on monster
        [-40, 40].forEach((arcOffset, idx) => {
          this.projectiles.push({
            x: startX,
            y: startY,
            sx: startX,
            sy: startY,
            tx: mon.x,
            ty: mon.y,
            arcOffset,
            progress: 0,
            color: idx === 0 ? primary : accent,
            accent: idx === 0 ? accent : primary,
            radius: 10.5,
            speed: 1340,
            kind: idx === 0 ? "kill" : "skill-sub",
            skillLevel: 2,
            points,
            isCrit,
          });
        });
      } else if (lvl === 3) {
        // Lv.3: Thunder Spear — instant jagged lightning spear + vertical sky thunderstrike
        this.skillEffects.push({
          type: "lightning",
          x1: startX,
          y1: startY,
          x2: mon.x,
          y2: mon.y,
          color: primary,
          accent,
          seed: Math.random() * 100,
          life: 0.36,
          maxLife: 0.36,
        });
        this.skillEffects.push({
          type: "lightning",
          x1: mon.x + 14,
          y1: -10,
          x2: mon.x,
          y2: mon.y,
          color: accent,
          accent: primary,
          seed: Math.random() * 100 + 37,
          life: 0.42,
          maxLife: 0.42,
        });
        this.triggerMonsterKillImpact(mon.x, mon.y, points, isCrit, 3, primary, accent);
      } else if (lvl === 4) {
        // Lv.4: Sakura Meteor — lock-on magic circle + 3 giant cel meteors raining from sky
        this.skillEffects.push({
          type: "target-ring",
          x: mon.x,
          y: mon.y + 8,
          color: primary,
          accent,
          r: 44 * this.sizeK,
          life: 0.48,
          maxLife: 0.48,
        });
        [
          { dx: -135, dy: -220, spd: 1380, r: 14, main: true },
          { dx: -70, dy: -255, spd: 1120, r: 12, main: false },
          { dx: -190, dy: -245, spd: 960, r: 11, main: false },
        ].forEach((m, idx) => {
          const mx = mon.x + m.dx;
          const my = Math.min(-18, mon.y + m.dy);
          this.projectiles.push({
            x: mx,
            y: my,
            sx: mx,
            sy: my,
            tx: mon.x + (idx - 1) * 10,
            ty: mon.y + (idx === 0 ? 0 : 6),
            color: idx === 1 ? accent : primary,
            accent: "#fef08a",
            radius: m.r,
            speed: m.spd,
            kind: m.main ? "kill" : "skill-sub",
            skillLevel: 4,
            points,
            isCrit,
          });
        });
      } else if (lvl === 5) {
        // Lv.5: Celestial Nova
        this.skillEffects.push({ type: "flare", x: startX + 4, y: startY, r: 30, color: primary, accent: "#fef08a", life: 0.4, maxLife: 0.4 });
        this.skillEffects.push({
          type: "nova-beam",
          x1: startX + 2,
          y1: startY,
          x2: Math.max(this.width + 30, mon.x + 180),
          y2: mon.y,
          tx: mon.x,
          ty: mon.y,
          color: primary,
          accent,
          life: 0.48,
          maxLife: 0.48,
        });
        this.triggerMonsterKillImpact(mon.x, mon.y, points, isCrit, 5, primary, accent);
      } else {
        // Lv.6 MAX: Twin Dragon Ascension — jade + gold dragons spiral to the monster, then burst
        this.skillEffects.push({ type: "flare", x: startX + 6, y: startY, r: 28, color: primary, accent, life: 0.4, maxLife: 0.4 });
        this.skillEffects.push({
          type: "dragon",
          x1: startX,
          y1: startY,
          x2: mon.x,
          y2: mon.y,
          color: primary,
          accent,
          life: 0.95,
          maxLife: 0.95,
          hitDelay: 0.36,
          pending: { tx: mon.x, ty: mon.y, points, isCrit, primary, accent },
        });
        this.skillEffects.push({
          type: "target-ring",
          x: mon.x,
          y: mon.y + 8,
          color: accent,
          accent: primary,
          r: 52 * this.sizeK,
          life: 0.5,
          maxLife: 0.5,
        });
      }
    },

    // Monster counter-attack on wrong answer or timeout
    fireMonsterAttack(blockedByShield = false, onImpact = null) {
      if (!this.ctx) {
        if (onImpact) setTimeout(onImpact, 220);
        return;
      }
      const mon = this.getMonsterPos();
      const def = this.getDefenderPos();
      this.projectiles.push({
        x: mon.x - 16,
        y: mon.y,
        tx: blockedByShield ? def.x + 34 : def.x + 6,
        ty: def.y - 4,
        color: SK_PAL.danger,
        radius: 9,
        speed: 1020,
        kind: blockedByShield ? "shield-block" : "enemy-hit",
        onImpact,
      });
    },

    update(dt) {
      const calm = this.isCalm();
      this.time += dt;
      this.resize();

      this.monsterRecoil *= Math.pow(0.05, dt);
      this.defenderRecoil *= Math.pow(0.03, dt);
      if (this.monsterHitFlash > 0) this.monsterHitFlash = Math.max(0, this.monsterHitFlash - dt * 6);
      if (this.defenderHitFlash > 0) this.defenderHitFlash = Math.max(0, this.defenderHitFlash - dt * 4);
      if (this.impactFlash > 0) this.impactFlash = Math.max(0, this.impactFlash - dt);
      if (this.shakePower > 0) this.shakePower = Math.max(0, this.shakePower - dt * 32);

      // Update projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const step = p.speed * dt;
        let arrived = false;

        if (typeof p.arcOffset === "number") {
          const totalDist = Math.max(1, Math.hypot(p.tx - p.sx, p.ty - p.sy));
          p.progress = Math.min(1, (p.progress || 0) + step / totalDist);
          const t = p.progress;
          const prevX = p.x;
          const prevY = p.y;
          const mx = (p.sx + p.tx) * 0.5;
          const my = (p.sy + p.ty) * 0.5 + p.arcOffset;
          const u = 1 - t;
          p.x = u * u * p.sx + 2 * u * t * mx + t * t * p.tx;
          p.y = u * u * p.sy + 2 * u * t * my + t * t * p.ty;
          p.angle = Math.atan2(p.y - prevY, p.x - prevX);
          arrived = t >= 0.98;
        } else {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          const dist = Math.hypot(dx, dy);
          p.angle = Math.atan2(dy, dx);
          if (dist <= step + 6) {
            arrived = true;
          } else {
            p.x += (dx / dist) * step;
            p.y += (dy / dist) * step;
          }
        }

        // Crisp shrinking speed trail sparks
        if (!calm && Math.random() < 0.78) {
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            life: p.skillLevel === 4 ? 0.2 : 0.14,
            maxLife: p.skillLevel === 4 ? 0.2 : 0.14,
            r: p.radius * (p.skillLevel === 4 ? 0.72 : 0.6),
            color: p.color,
            kind: p.skillLevel === 4 ? "shard" : "puff",
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 8,
          });
        }

        if (arrived) {
          if (p.kind === "chip") {
            this.monsterRecoil = 9;
            this.monsterHitFlash = 0.75;
            this.spawnParticles(p.tx, p.ty, p.color, 6, 120, "shard");
          } else if (p.kind === "kill") {
            this.triggerMonsterKillImpact(
              p.tx,
              p.ty,
              p.points,
              p.isCrit,
              p.skillLevel || 1,
              p.color,
              p.accent || "#ffffff"
            );
          } else if (p.kind === "skill-sub") {
            this.spawnParticles(p.tx, p.ty, p.color, 8, 195, "shard");
            this.spawnShockwave(p.tx, p.ty, p.color, p.skillLevel === 4 ? 76 : 56);
          } else if (p.kind === "shield-block") {
            this.hasShield = false;
            this.monsterRecoil = 28;
            this.shakePower = calm ? 0 : 5;
            this.spawnParticles(p.tx, p.ty, SK_PAL.ice, 14, 200, "shard");
            this.spawnShockwave(p.tx, p.ty, SK_PAL.ice, 74);
            this.spawnFloatText(p.tx + 10, p.ty - 26, "GUARD!", "#7dd3fc");
            if (p.onImpact) p.onImpact();
          } else if (p.kind === "enemy-hit") {
            this.defenderHitFlash = 1;
            this.defenderRecoil = -12;
            this.impactFlash = calm ? 0 : 0.08;
            this.shakePower = calm ? 0 : 9;
            this.spawnParticles(p.tx, p.ty, SK_PAL.danger, 16, 215, "puff");
            this.spawnParticles(p.tx, p.ty, SK_PAL.gold, 8, 160, "shard");
            this.spawnShockwave(p.tx, p.ty, SK_PAL.danger, 72);
            this.spawnFloatText(p.tx + 12, p.ty - 26, "-1 ❤️", "#ff85a1");
            if (p.onImpact) p.onImpact();
          }
          this.projectiles.splice(i, 1);
        }
      }

      // Update Hero skill effects
      for (let i = this.skillEffects.length - 1; i >= 0; i--) {
        const fx = this.skillEffects[i];
        fx.life -= dt;
        if (fx.pending && fx.maxLife - fx.life >= (fx.hitDelay || 0)) {
          const pd = fx.pending;
          fx.pending = null;
          this.triggerMonsterKillImpact(pd.tx, pd.ty, pd.points, pd.isCrit, 6, pd.primary, pd.accent);
          this.spawnShockwave(pd.tx, pd.ty, "#ffffff", 150);
          this.spawnParticles(pd.tx, pd.ty, "#facc15", 22, 340, "shard");
          this.spawnParticles(pd.tx, pd.ty, pd.primary, 14, 280, "shard");
          this.skillEffects.push({ type: "roar", x: pd.tx, y: pd.ty, color: pd.primary, accent: pd.accent, life: 0.75, maxLife: 0.75 });
          this.skillEffects.push({ type: "dragon-ring", x: pd.tx, y: pd.ty, color: pd.primary, accent: pd.accent, life: 0.6, maxLife: 0.6 });
        }
        if (fx.life <= 0) this.skillEffects.splice(i, 1);
      }

      // Update shrinking particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
        pt.rot += pt.vrot * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Update thinning shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const t = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = 8 + (sw.maxR - 8) * t;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      // Update floating combat texts
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.y -= 34 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatTexts.splice(i, 1);
      }

      // Sakura petals drift (daylight breeze)
      if (!calm) {
        this.petals.forEach((pt) => {
          pt.x = (pt.x + pt.speedX * dt) % 1.05;
          pt.y += pt.speedY * dt;
          if (pt.y > 0.72) {
            pt.y = -0.04;
            pt.x = (pt.x + 0.37) % 1;
          }
        });
      }

      // Snowflakes when frozen
      if (this.isFrozen && !calm) {
        this.snowflakes.forEach((sf) => {
          sf.y += sf.speed;
          sf.x += sf.drift;
          if (sf.y > 1) {
            sf.y = 0;
            sf.x = Math.random();
          }
        });
      }
    },

    drawKira(ctx, x, y, r, fill, stroke) {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      const inner = r * 0.28;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    },

    drawCelCloud(ctx, cx, cy, scale, isFrozen) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      const pathCloud = () => {
        ctx.beginPath();
        ctx.arc(-26, 4, 15, Math.PI * 0.5, Math.PI * 1.55);
        ctx.arc(-8, -10, 20, Math.PI * 1.05, Math.PI * 1.92);
        ctx.arc(16, -4, 16, Math.PI * 1.25, Math.PI * 0.25);
        ctx.arc(28, 6, 12, Math.PI * 1.55, Math.PI * 0.5);
        ctx.closePath();
      };

      // Flat cel shadow base offset
      pathCloud();
      ctx.fillStyle = isFrozen ? SK_PAL.iceBand : SK_PAL.cloudShade;
      ctx.fill();

      // Main white upper puff
      ctx.save();
      pathCloud();
      ctx.clip();
      ctx.fillStyle = SK_PAL.cloud;
      ctx.beginPath();
      ctx.arc(-26, 0, 15, 0, Math.PI * 2);
      ctx.arc(-8, -14, 20, 0, Math.PI * 2);
      ctx.arc(16, -8, 16, 0, Math.PI * 2);
      ctx.arc(28, 2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crisp anime cloud outline
      pathCloud();
      ctx.strokeStyle = isFrozen ? "#0284c7" : SK_PAL.line;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    },

    draw() {
      const ctx = this.ctx;
      if (!ctx) return;
      const W = this.width;
      const H = this.height;
      const groundY = this.getGroundY();
      const calm = this.isCalm();

      syncFloatingTargetCard();

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      if (this.shakePower > 0.2 && !calm) {
        const sx = (Math.random() - 0.5) * this.shakePower;
        const sy = (Math.random() - 0.5) * this.shakePower;
        ctx.translate(sx, sy);
      }

      // 1. Two-Tone Anime Cel Paper Sky (zero gradients)
      const isBoss = Boolean(this.monsterTier && this.monsterTier.isBoss && this.monsterAlive);
      ctx.fillStyle = this.isFrozen ? SK_PAL.iceSky : isBoss ? "#fff1f6" : SK_PAL.paper;
      ctx.fillRect(0, 0, W, H);

      // Lower horizon sky band (flat cel horizon step)
      ctx.fillStyle = this.isFrozen ? "#d4effd" : isBoss ? "#ffe2ee" : SK_PAL.skyBand;
      ctx.fillRect(0, groundY * 0.54, W, groundY * 0.46);

      // Subtle manga halftone dot accent band in upper corners
      ctx.fillStyle = this.isFrozen ? "rgba(2, 132, 199, 0.08)" : isBoss ? "rgba(255, 95, 168, 0.1)" : "rgba(115, 104, 247, 0.08)";
      for (let dx = 18; dx < W; dx += 24) {
        for (let dy = 18; dy < groundY * 0.45; dy += 24) {
          ctx.beginPath();
          ctx.arc(dx, dy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 1b. Flat Cel Sun / Crest in upper right sky
      const sunX = W * 0.87;
      const sunY = H * 0.18;
      ctx.fillStyle = this.isFrozen ? "#ffffff" : "#fef08a";
      ctx.strokeStyle = this.isFrozen ? SK_PAL.ice : SK_PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 2. Drifting Two-Tone Cel Clouds
      const cloudPositions = [
        { base: 0.14, y: 0.22, s: 0.92, spd: 0.008 },
        { base: 0.46, y: 0.16, s: 0.78, spd: 0.005 },
        { base: 0.76, y: 0.27, s: 1.0, spd: 0.007 },
      ];
      cloudPositions.forEach((cp) => {
        const drift = calm ? cp.base : (cp.base + this.time * cp.spd) % 1.25;
        const cx = drift * W - W * 0.12;
        const cy = H * cp.y;
        this.drawCelCloud(ctx, cx, cy, cp.s * Math.min(1.15, this.sizeK * 0.85), this.isFrozen);
      });

      // 3. Layered Cel Hills & Distant Shrine Torii Silhouette
      // Layer A: Far peaks
      ctx.fillStyle = this.isFrozen ? "#bae6fd" : SK_PAL.hillFar;
      ctx.strokeStyle = this.isFrozen ? "#38bdf8" : "#b8b3ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W * 0.12, groundY - 46);
      ctx.lineTo(W * 0.28, groundY - 22);
      ctx.lineTo(W * 0.44, groundY - 58);
      ctx.lineTo(W * 0.62, groundY - 24);
      ctx.lineTo(W * 0.78, groundY - 64);
      ctx.lineTo(W * 0.92, groundY - 30);
      ctx.lineTo(W, groundY - 44);
      ctx.lineTo(W, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Layer B: Mid-ground rounded cel hills
      ctx.fillStyle = this.isFrozen ? "#93c5fd" : SK_PAL.hillNear;
      ctx.strokeStyle = this.isFrozen ? "#0284c7" : "#968ef0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.quadraticCurveTo(W * 0.2, groundY - 34, W * 0.42, groundY - 14);
      ctx.quadraticCurveTo(W * 0.66, groundY - 40, W * 0.88, groundY - 16);
      ctx.lineTo(W, groundY - 24);
      ctx.lineTo(W, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Distant anime Torii gate silhouette in midground
      const toriiX = W * 0.63;
      const toriiBaseY = groundY - 12;
      ctx.save();
      ctx.fillStyle = isBoss ? "#fda4af" : "#c5bfff";
      ctx.strokeStyle = "#8178df";
      ctx.lineWidth = 1.8;
      // Pillars
      ctx.fillRect(toriiX - 16, toriiBaseY - 30, 5, 30);
      ctx.strokeRect(toriiX - 16, toriiBaseY - 30, 5, 30);
      ctx.fillRect(toriiX + 11, toriiBaseY - 30, 5, 30);
      ctx.strokeRect(toriiX + 11, toriiBaseY - 30, 5, 30);
      // Crossbeam + top curved lintel
      ctx.fillRect(toriiX - 20, toriiBaseY - 24, 40, 4);
      ctx.strokeRect(toriiX - 20, toriiBaseY - 24, 40, 4);
      ctx.beginPath();
      ctx.moveTo(toriiX - 24, toriiBaseY - 33);
      ctx.quadraticCurveTo(toriiX, toriiBaseY - 29, toriiX + 24, toriiBaseY - 33);
      ctx.lineTo(toriiX + 22, toriiBaseY - 27);
      ctx.quadraticCurveTo(toriiX, toriiBaseY - 25, toriiX - 22, toriiBaseY - 27);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Drifting Cel Sakura Petals
      if (!calm && !this.isFrozen) {
        this.petals.forEach((pt) => {
          const px = pt.x * W;
          const py = pt.y * H + Math.sin(this.time * 2.4 + pt.phase) * 5;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(this.time * 1.4 + pt.phase);
          ctx.fillStyle = pt.size > 4.6 ? SK_PAL.sakura : SK_PAL.sakuraLight;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      }

      // 4. Crisp Cel Ground Lane
      ctx.fillStyle = this.isFrozen ? "#e0f2fe" : SK_PAL.groundShade;
      ctx.fillRect(0, groundY, W, H - groundY);

      // Top highlight strip on ground
      ctx.fillStyle = SK_PAL.ground;
      ctx.fillRect(0, groundY, W, 12);

      // Bold ink horizon line
      ctx.strokeStyle = this.isDanger && !this.isFrozen ? SK_PAL.danger : SK_PAL.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      // Crisp manga perspective / motion lane dashes
      const monXForLane = this.monsterAlive ? this.getMonsterPos().x : -999;
      for (let gx = W * 0.22; gx < W * 0.92; gx += 46) {
        const near = Math.max(0, 1 - Math.abs(gx - monXForLane) / 110);
        ctx.fillStyle = this.isDanger
          ? near > 0.3 ? SK_PAL.danger : "#fda4af"
          : near > 0.3 ? SK_PAL.sakura : "#c9c4f5";
        ctx.beginPath();
        ctx.roundRect(gx - 10, groundY + 12, 20, 4, 2);
        ctx.fill();
      }

      // 4b. Sakuga Ink-Ring Spawn Portal (Right edge)
      this.drawSpawnPortal(ctx, W * 0.93, groundY);

      // 5. Traditional Japanese Castle / Machiya Shrine Fortress (Left)
      const towerX = W * 0.045;
      ctx.save();
      ctx.translate(towerX, groundY);
      ctx.scale(this.sizeK, this.sizeK);
      ctx.translate(-towerX, -groundY);
      const towerW = Math.max(76, W * 0.115);
      const towerH = 78;
      const towerTop = groundY - towerH;
      const eaveH = 12;
      const baseH = 18;
      const baseTop = groundY - baseH;
      const wallH = towerH - baseH;
      const isHitTower = this.defenderHitFlash > 0.1;

      // 5a. Ishigaki Sloped Stone Foundation (two-tone cel + stone block joints)
      const basePath = () => {
        ctx.beginPath();
        ctx.moveTo(towerX - 4, groundY);
        ctx.lineTo(towerX, baseTop);
        ctx.lineTo(towerX + towerW, baseTop);
        ctx.lineTo(towerX + towerW + 4, groundY);
        ctx.closePath();
      };
      basePath();
      ctx.fillStyle = isHitTower ? "#fda4af" : SK_PAL.cloudShade;
      ctx.fill();
      ctx.save();
      basePath();
      ctx.clip();
      ctx.fillStyle = isHitTower ? "#fb7185" : "#b8b3ff";
      ctx.fillRect(towerX + towerW * 0.66, baseTop, towerW * 0.4, baseH);
      // Staggered stone masonry lines
      ctx.strokeStyle = "#8b84c8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(towerX - 3, baseTop + 9);
      ctx.lineTo(towerX + towerW + 3, baseTop + 9);
      [0.24, 0.52, 0.78].forEach((frac, idx) => {
        const sx = towerX + towerW * frac;
        if (idx % 2 === 0) {
          ctx.moveTo(sx, baseTop);
          ctx.lineTo(sx, baseTop + 9);
        } else {
          ctx.moveTo(sx, baseTop + 9);
          ctx.lineTo(sx, groundY);
        }
      });
      ctx.stroke();
      ctx.restore();
      basePath();
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 5b. White Shikkui Plaster Walls + Dark Cedar Timber Framing
      ctx.fillStyle = isHitTower ? "#ffe4e6" : "#ffffff";
      ctx.fillRect(towerX, towerTop, towerW, wallH);
      ctx.fillStyle = isHitTower ? "#fda4af" : "#e5e2fa";
      ctx.fillRect(towerX + towerW * 0.66, towerTop, towerW * 0.34, wallH);
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(towerX, towerTop, towerW, wallH);

      // Dark timber corner pillars & mid-story horizontal beam
      ctx.fillStyle = "#3b2d5c";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.fillRect(towerX, towerTop, 5, wallH);
      ctx.strokeRect(towerX, towerTop, 5, wallH);
      ctx.fillRect(towerX + towerW - 5, towerTop, 5, wallH);
      ctx.strokeRect(towerX + towerW - 5, towerTop, 5, wallH);
      ctx.fillRect(towerX + 5, towerTop + 26, towerW - 10, 4);
      ctx.strokeRect(towerX + 5, towerTop + 26, towerW - 10, 4);

      // 5c. Koshi-mado Shoji Lattice Windows in Upper Story
      const winY = towerTop + 8;
      [towerX + towerW * 0.24, towerX + towerW * 0.72].forEach((wx) => {
        const ww = 13;
        const wh = 13;
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.fillRect(wx - ww * 0.5, winY, ww, wh);
        ctx.strokeRect(wx - ww * 0.5, winY, ww, wh);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(wx, winY);
        ctx.lineTo(wx, winY + wh);
        ctx.moveTo(wx - ww * 0.5, winY + wh * 0.5);
        ctx.lineTo(wx + ww * 0.5, winY + wh * 0.5);
        ctx.stroke();
      });

      // 5d. Shoji Sliding Doorway + Sakura Noren Curtain
      const gateX = towerX + towerW * 0.46;
      const doorW = 24;
      const doorH = 26;
      const doorTop = baseTop - doorH + 4;
      // Timber doorway frame
      ctx.fillStyle = "#fef9c3";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(gateX - doorW * 0.5, doorTop, doorW, doorH);
      ctx.strokeRect(gateX - doorW * 0.5, doorTop, doorW, doorH);
      // Shoji lattice grid lines
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(gateX, doorTop + 9);
      ctx.lineTo(gateX, doorTop + doorH);
      ctx.moveTo(gateX - doorW * 0.5, doorTop + 17);
      ctx.lineTo(gateX + doorW * 0.5, doorTop + 17);
      ctx.stroke();

      // 3-Panel Sakura Noren Curtain over upper doorway
      const norenH = 10;
      ctx.fillStyle = SK_PAL.sakura;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.fillRect(gateX - doorW * 0.5, doorTop, doorW, norenH);
      ctx.strokeRect(gateX - doorW * 0.5, doorTop, doorW, norenH);
      ctx.beginPath();
      ctx.moveTo(gateX - doorW / 6, doorTop + 2);
      ctx.lineTo(gateX - doorW / 6, doorTop + norenH);
      ctx.moveTo(gateX + doorW / 6, doorTop + 2);
      ctx.lineTo(gateX + doorW / 6, doorTop + norenH);
      ctx.stroke();
      // Tiny white crest diamond in middle noren panel
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(gateX, doorTop + 2.5);
      ctx.lineTo(gateX + 2.4, doorTop + 5);
      ctx.lineTo(gateX, doorTop + 7.5);
      ctx.lineTo(gateX - 2.4, doorTop + 5);
      ctx.closePath();
      ctx.fill();

      // Stone entrance step over ishigaki base
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(gateX - 15, groundY - 6, 30, 6);
      ctx.strokeRect(gateX - 15, groundY - 6, 30, 6);
      ctx.fillStyle = "#e5e2fa";
      ctx.fillRect(gateX - 13, groundY - 12, 26, 6);
      ctx.strokeRect(gateX - 13, groundY - 12, 26, 6);

      // 5e. Hanging Chochin Paper Lanterns under eaves
      const lanternSway = calm ? 0 : Math.sin(this.time * 3.2) * 1.1;
      [towerX + 9, towerX + towerW - 9].forEach((lx) => {
        const ly = towerTop + 8;
        ctx.save();
        ctx.translate(lx, ly - 5);
        ctx.rotate(lanternSway * 0.04);
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 6, 4.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing warm belly & ink caps
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(-3.6, 4.3, 7.2, 3.4);
        ctx.fillStyle = SK_PAL.ink;
        ctx.fillRect(-2.6, 0, 5.2, 2);
        ctx.fillRect(-2.6, 10.6, 5.2, 2);
        ctx.restore();
      });

      // 5f. Traditional Vertical Japanese Nobori Banner (Left side)
      const poleX = towerX + 3;
      const poleTop = towerTop - 44;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(poleX, towerTop - 8);
      ctx.lineTo(poleX, poleTop);
      ctx.lineTo(poleX - 11, poleTop);
      ctx.stroke();
      const flagWave = calm ? 0 : Math.sin(this.time * 5.2) * 2.2;
      ctx.fillStyle = SK_PAL.sakura;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(poleX - 10, poleTop + 1);
      ctx.lineTo(poleX - 1, poleTop + 1);
      ctx.quadraticCurveTo(poleX - 1 + flagWave * 0.5, poleTop + 13, poleX - 1 + flagWave, poleTop + 26);
      ctx.lineTo(poleX - 5.5 + flagWave, poleTop + 23);
      ctx.lineTo(poleX - 10 + flagWave, poleTop + 26);
      ctx.quadraticCurveTo(poleX - 10 + flagWave * 0.5, poleTop + 13, poleX - 10, poleTop + 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White diamond mon emblem on nobori
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(poleX - 5.5 + flagWave * 0.4, poleTop + 9);
      ctx.lineTo(poleX - 2.8 + flagWave * 0.4, poleTop + 13);
      ctx.lineTo(poleX - 5.5 + flagWave * 0.4, poleTop + 17);
      ctx.lineTo(poleX - 8.2 + flagWave * 0.4, poleTop + 13);
      ctx.closePath();
      ctx.fill();

      // 5g. Sweeping Curved Kawara Tiled Japanese Roof (Sori-yane)
      // Ridge beam sits at towerTop - eaveH (dy) so the Chibi Hero stands directly atop it!
      const ov = 9;
      const roofLeft = towerX - ov;
      const roofRight = towerX + towerW + ov;
      const ridgeY = towerTop - eaveH;
      const ridgeLeft = towerX + 2;
      const ridgeRight = towerX + towerW - 2;

      const roofPath = () => {
        ctx.beginPath();
        ctx.moveTo(roofLeft - 3, towerTop - 5);
        ctx.quadraticCurveTo(towerX - 2, towerTop - 3, ridgeLeft, ridgeY);
        ctx.lineTo(ridgeRight, ridgeY);
        ctx.quadraticCurveTo(towerX + towerW + 2, towerTop - 3, roofRight + 3, towerTop - 5);
        ctx.quadraticCurveTo(towerX + towerW + 2, towerTop + 4, towerX + towerW + 1, towerTop + 2);
        ctx.lineTo(towerX - 1, towerTop + 2);
        ctx.quadraticCurveTo(towerX - 2, towerTop + 4, roofLeft - 3, towerTop - 5);
        ctx.closePath();
      };
      roofPath();
      ctx.fillStyle = SK_PAL.periwinkle;
      ctx.fill();
      // Lower eave cel shadow
      ctx.save();
      roofPath();
      ctx.clip();
      ctx.fillStyle = "#5a4fd8";
      ctx.fillRect(roofLeft - 6, towerTop - 4, towerW + ov * 2 + 12, 10);
      // Curved Kawara tile rib lines
      ctx.strokeStyle = "#483ec2";
      ctx.lineWidth = 1.6;
      for (let tx = ridgeLeft + 8; tx <= ridgeRight - 6; tx += 11) {
        ctx.beginPath();
        ctx.moveTo(tx, ridgeY + 2);
        ctx.lineTo(tx, towerTop + 2);
        ctx.stroke();
      }
      ctx.restore();
      roofPath();
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // White/lavender horizontal ridge cap (Mune) + Gold Onigawara end caps
      ctx.fillStyle = "#e5e2fa";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ridgeLeft - 2, ridgeY - 1, ridgeRight - ridgeLeft + 4, 4.2, 2);
      ctx.fill();
      ctx.stroke();

      // Gold Shachihoko / Onigawara roof finial on left ridge edge
      ctx.fillStyle = SK_PAL.gold;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ridgeLeft - 1, ridgeY - 1.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // End-tile medallions (Nokimarugawara) along eave rim
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.3;
      for (let tx = towerX + 7; tx <= towerX + towerW - 7; tx += 11) {
        ctx.beginPath();
        ctx.arc(tx, towerTop + 0.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 6. Sakuga Anime Chibi Defender Hero atop Watchtower
      const dx = W * 0.145 + this.defenderRecoil;
      const dy = towerTop - eaveH;
      const bob = calm ? 0 : Math.sin(this.time * 4.6) * 1.4;
      const tilt = this.defenderRecoil * 0.014;
      const isHurt = this.defenderHitFlash > 0.15;
      const isCharged = this.chargeRatio > 0.45 || this.defenderRecoil < -2;

      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(tilt);

      // 6a. Sakuga Hero Skill Aura (6 distinct cel effects)
      this.drawHeroAura(ctx, bob, calm);

      // Crimson Hachimaki Headband Tails (behind head)
      const ribWave1 = calm ? 0 : Math.sin(this.time * 7.2) * 3;
      const ribWave2 = calm ? 0 : Math.cos(this.time * 6.4) * 2.4;
      ctx.fillStyle = "#e11d48";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -33 + bob);
      ctx.lineTo(-22, -32 + bob + ribWave1);
      ctx.lineTo(-27, -27 + bob - ribWave1 * 0.5);
      ctx.lineTo(-19, -28 + bob + ribWave1 * 0.4);
      ctx.lineTo(-7, -29 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9f1239";
      ctx.beginPath();
      ctx.moveTo(-8, -31 + bob);
      ctx.lineTo(-20, -26 + bob + ribWave2);
      ctx.lineTo(-24, -21 + bob - ribWave2 * 0.5);
      ctx.lineTo(-16, -23 + bob + ribWave2 * 0.4);
      ctx.lineTo(-6, -28 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two-Tone Periwinkle Chibi Mini-Cape
      const capeWave = calm ? 0 : Math.sin(this.time * 6.2) * 3;
      const capePath = () => {
        ctx.beginPath();
        ctx.moveTo(-4, -18 + bob);
        ctx.quadraticCurveTo(-16, -12 + bob + capeWave, -20, -2 + capeWave * 0.5);
        ctx.lineTo(-6, -2);
        ctx.closePath();
      };
      capePath();
      ctx.fillStyle = "#e11d48";
      ctx.fill();
      ctx.save();
      capePath();
      ctx.clip();
      ctx.fillStyle = "#9f1239";
      ctx.fillRect(-22, -10, 18, 12);
      ctx.restore();
      capePath();
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Stubby Chibi Boots (planted at y = -6..0)
      [-5.5, 1.5].forEach((bx) => {
        ctx.fillStyle = SK_PAL.ink;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, -6.5, 5.2, 6.5, 2.6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = SK_PAL.gold;
        ctx.fillRect(bx + 0.6, -6.2, 4, 1.8);
      });

      // Broad-Shouldered Indigo Battle Gi (two-tone) + white collar + dark belt with gold buckle
      const tunicPath = () => {
        ctx.beginPath();
        ctx.moveTo(-8, -18 + bob);
        ctx.lineTo(8.5, -18 + bob);
        ctx.lineTo(9.5, -5 + bob * 0.4);
        ctx.lineTo(-9, -5 + bob * 0.4);
        ctx.closePath();
      };
      tunicPath();
      ctx.fillStyle = "#5a4fd8";
      ctx.fill();
      ctx.save();
      tunicPath();
      ctx.clip();
      ctx.fillStyle = "#3b3a8f";
      ctx.fillRect(-10, -18 + bob, 8.5, 16);
      ctx.restore();
      tunicPath();
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // White V-collar
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-5, -18 + bob);
      ctx.lineTo(6, -18 + bob);
      ctx.lineTo(0.5, -11.5 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark belt + Gold buckle
      ctx.fillStyle = SK_PAL.ink;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-8.2, -11 + bob * 0.7, 17.4, 3.4);
      ctx.fillStyle = SK_PAL.gold;
      ctx.fillRect(-1.2, -11.4 + bob * 0.7, 4, 4.2);
      ctx.strokeRect(-1.2, -11.4 + bob * 0.7, 4, 4.2);

      // Cute Back Arm tucked near waist
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-6.5, -12.5 + bob, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Big Expressive Anime Chibi Head (cx = 1, cy = -29 + bob)
      const hx = 1;
      const hy = -29 + bob;

      // Spiky Back Hair (deep indigo-violet)
      ctx.fillStyle = "#2c2463";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(hx - 13, hy - 6);
      ctx.lineTo(hx - 18.5, hy - 9);
      ctx.lineTo(hx - 14.5, hy - 1);
      ctx.lineTo(hx - 20, hy + 3);
      ctx.lineTo(hx - 13, hy + 5);
      ctx.lineTo(hx - 12, hy + 11);
      ctx.lineTo(hx + 8, hy + 8);
      ctx.lineTo(hx + 8, hy - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hx - 2.2, hy - 1.5, 14.3, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chibi Face Oval (warm peach two-tone cel + rounded cheek)
      const facePath = () => {
        ctx.beginPath();
        ctx.ellipse(hx + 1.2, hy + 1.4, 12.6, 11.2, 0, 0, Math.PI * 2);
      };
      facePath();
      ctx.fillStyle = "#fff0e5";
      ctx.fill();
      ctx.save();
      facePath();
      ctx.clip();
      ctx.fillStyle = "#fbd4be";
      ctx.beginPath();
      ctx.ellipse(hx - 6.5, hy + 6, 10, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      facePath();
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // Expressive Chibi Eyes (3/4 right-facing toward monster)
      if (isHurt) {
        // Hurt anime > < eyes
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(hx - 0.5, hy - 0.8);
        ctx.lineTo(hx + 3.2, hy + 1.5);
        ctx.lineTo(hx - 0.5, hy + 3.6);
        ctx.moveTo(hx + 11.2, hy - 0.8);
        ctx.lineTo(hx + 7.8, hy + 1.5);
        ctx.lineTo(hx + 11.2, hy + 3.6);
        ctx.stroke();
      } else {
        const irisColor = this.chargeRatio > 0.45 ? "#f59e0b" : SK_PAL.periwinkle;
        [
          { ex: hx + 1.8, rx: 2.9, ry: 3.3 },
          { ex: hx + 9.4, rx: 2.6, ry: 3.2 },
        ].forEach((eye) => {
          // White sclera
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(eye.ex, hy + 1.5, eye.rx, eye.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          // Colorful anime iris
          ctx.fillStyle = irisColor;
          ctx.beginPath();
          ctx.ellipse(eye.ex + 0.4, hy + 1.8, eye.rx * 0.78, eye.ry * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
          // Deep ink pupil
          ctx.fillStyle = SK_PAL.ink;
          ctx.beginPath();
          ctx.arc(eye.ex + 0.5, hy + 1.8, eye.rx * 0.42, 0, Math.PI * 2);
          ctx.fill();
          // Glossy anime catchlights
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(eye.ex - 0.5, hy + 0.1, eye.rx * 0.36, 0, Math.PI * 2);
          ctx.arc(eye.ex + 1.0, hy + 3.1, eye.rx * 0.18, 0, Math.PI * 2);
          ctx.fill();
          // Thick upper eyelash + delicate lower rim
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(eye.ex, hy + 1.3, eye.rx + 0.3, eye.ry * 0.92, 0, Math.PI * 1.08, Math.PI * 1.94);
          ctx.stroke();
        });
      }

      // Bold determined brows
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(hx - 2.4, hy - (isHurt ? 4.4 : 3.6));
      ctx.lineTo(hx + 4.6, hy - (isHurt ? 2.6 : 2.2));
      ctx.moveTo(hx + 13, hy - (isHurt ? 4.4 : 3.6));
      ctx.lineTo(hx + 7.6, hy - (isHurt ? 2.6 : 2.2));
      ctx.stroke();

      // Chibi Mouth (confident smirk)
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 1.8;
      if (isHurt) {
        ctx.beginPath();
        ctx.moveTo(hx + 3.8, hy + 7.2);
        ctx.quadraticCurveTo(hx + 5.8, hy + 5.6, hx + 7.8, hy + 7.2);
        ctx.stroke();
      } else if (isCharged) {
        ctx.fillStyle = SK_PAL.sakura;
        ctx.beginPath();
        ctx.ellipse(hx + 6, hy + 6.4, 2.0, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(hx + 3.4, hy + 6.4);
        ctx.quadraticCurveTo(hx + 6, hy + 8, hx + 9, hy + 5.6);
        ctx.stroke();
      }

      // Layered Anime Front Bangs + Crown Cel Highlight
      ctx.fillStyle = "#2c2463";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(hx - 0.6, hy - 2.6, 13.6, Math.PI * 0.96, Math.PI * 2.04);
      // Spiky-cute chibi fringe tips
      ctx.lineTo(hx + 13.4, hy - 0.5);
      ctx.lineTo(hx + 9, hy - 6.2);
      ctx.lineTo(hx + 7, hy - 0.2);
      ctx.lineTo(hx + 2.4, hy - 7.4);
      ctx.lineTo(hx - 1.2, hy - 0.8);
      ctx.lineTo(hx - 6.8, hy - 7);
      ctx.lineTo(hx - 9, hy + 0.2);
      ctx.lineTo(hx - 12.4, hy + 4);
      ctx.lineTo(hx - 14.2, hy - 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flat cel hair highlight arc
      ctx.strokeStyle = SK_PAL.periwinkle;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(hx - 0.6, hy - 3.6, 9.8, Math.PI * 1.18, Math.PI * 1.72);
      ctx.stroke();

      // Crimson Hachimaki Headband + Gold Metal Plate
      ctx.fillStyle = "#e11d48";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(hx - 12.4, hy - 10.8, 24.8, 4.2, 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = SK_PAL.gold;
      ctx.beginPath();
      ctx.roundRect(hx + 1.6, hy - 11.4, 8, 5.4, 1.2);
      ctx.fill();
      ctx.stroke();

      // Spiky Cowlick tuft on top of head
      const tuftSway = calm ? 0 : Math.sin(this.time * 5.2) * 1.2;
      ctx.fillStyle = "#2c2463";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 12);
      ctx.lineTo(hx - 3 + tuftSway, hy - 21);
      ctx.lineTo(hx + 0.5, hy - 14);
      ctx.lineTo(hx + 5 + tuftSway, hy - 20);
      ctx.lineTo(hx + 5, hy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 6 distinct skill weapons + gloved hand
      this.drawHeroWeapon(ctx, -14 + bob * 0.5, calm);

      ctx.restore(); // end chibi hero transform

      // Cel-Shaded Energy Barrier Dome (when Shield active)
      if (this.hasShield) {
        ctx.save();
        const cx = towerX + towerW * 0.56;
        const cy = groundY - 40;
        ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
        ctx.beginPath();
        ctx.arc(cx, cy, 72, -Math.PI * 0.55, Math.PI * 0.52);
        ctx.fill();
        // Inner sky rim
        ctx.strokeStyle = SK_PAL.ice;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 70, -Math.PI * 0.55, Math.PI * 0.52);
        ctx.stroke();
        // Crisp ink outer dashed arc
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        ctx.arc(cx, cy, 73, -Math.PI * 0.55, Math.PI * 0.52);
        ctx.stroke();
        ctx.setLineDash([]);
        this.drawKira(ctx, cx + 68, cy - 22, 7, "#ffffff", SK_PAL.ink);
        ctx.restore();
      }
      ctx.restore(); // end scaled watchtower group

      // 7. Dashed Cel Speech-Tether + Monster
      if (this.monsterAlive) {
        const mon = this.getMonsterPos();
        if (state.phase === "answering") {
          this.drawCloudTether(ctx, W, mon);
        }
        this.drawMonster(ctx, mon.x, mon.y, this.monsterTier);
      }

      // 8. Cel Crescent / Meteor / Star Projectiles (no blur!)
      this.projectiles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        const ang = typeof p.angle === "number" ? p.angle : Math.atan2(p.ty - p.y, p.tx - p.x);
        ctx.rotate(ang);

        if (p.skillLevel === 2) {
          // Lv.2 Twin Crescent Blade (with 2 fading echo blades)
          [2.4, 1.2].forEach((k, ei) => {
            ctx.save();
            ctx.translate(-p.radius * k, 0);
            ctx.globalAlpha = ei === 0 ? 0.35 : 0.6;
            ctx.fillStyle = p.accent || p.color;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, p.radius * 1.1, -Math.PI * 0.48, Math.PI * 0.48);
            ctx.quadraticCurveTo(p.radius * 0.3, 0, 0, -p.radius * 1.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });
          ctx.globalAlpha = 1;
          ctx.fillStyle = p.color;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.35, -Math.PI * 0.48, Math.PI * 0.48);
          ctx.quadraticCurveTo(p.radius * 0.35, 0, 0, -p.radius * 1.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.radius * 0.55, 0, p.radius * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.skillLevel === 4) {
          // Lv.4 Sakura Meteor — fiery comet tail + cel star core
          ctx.fillStyle = p.accent || "#fef08a";
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(p.radius * 0.8, 0);
          ctx.lineTo(-p.radius * 3.1, -p.radius * 0.85);
          ctx.lineTo(-p.radius * 2.1, 0);
          ctx.lineTo(-p.radius * 3.1, p.radius * 0.85);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          this.drawKira(ctx, 0, 0, p.radius * 0.72, "#ffffff", SK_PAL.ink);
        } else if (p.skillLevel === 1) {
          // Lv.1 Spirit Blade Wave — forward-arcing crescent sword slash
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2;
          [-0.7, 0, 0.7].forEach((o) => {
            ctx.beginPath();
            ctx.moveTo(-p.radius * 3.6, o * p.radius * 1.2);
            ctx.lineTo(-p.radius * 1.6, o * p.radius * 1.2);
            ctx.stroke();
          });
          const sr = p.radius * 1.8;
          const sa = Math.PI * 0.42;
          ctx.fillStyle = p.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, sr, -sa, sa);
          ctx.quadraticCurveTo(sr * 0.25, 0, Math.cos(-sa) * sr, Math.sin(-sa) * sr);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, sr * 0.86, -sa * 0.7, sa * 0.7);
          ctx.stroke();
        } else {
          // Trailing speed lines
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-p.radius * 2.8, -p.radius * 0.55);
          ctx.lineTo(-p.radius * 1.1, -p.radius * 0.55);
          ctx.moveTo(-p.radius * 2.4, p.radius * 0.55);
          ctx.lineTo(-p.radius * 1.0, p.radius * 0.55);
          ctx.stroke();

          // Crescent outer shell
          ctx.fillStyle = p.color;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 1.35, p.radius * 0.95, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Crisp white inner core
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(p.radius * 0.25, 0, p.radius * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // 8b. Hero Skill Special Effects (X-Slash, Thunder Spear, Meteor Target, Celestial Nova Beam, Skill-Up Ring)
      this.skillEffects.forEach((fx) => {
        const frac = Math.max(0, fx.life / fx.maxLife);
        if (frac <= 0.02) return;
        ctx.save();
        if (fx.type === "x-slash") {
          ctx.translate(fx.x, fx.y);
          [-0.65, 0.65].forEach((rot, idx) => {
            ctx.save();
            ctx.rotate(rot);
            const len = fx.size * (1.15 - frac * 0.2);
            const thick = 9 * frac;
            ctx.fillStyle = idx === 0 ? fx.color : fx.accent;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = Math.max(1.2, 2.2 * frac);
            ctx.beginPath();
            ctx.moveTo(-len, 0);
            ctx.quadraticCurveTo(0, -thick, len, 0);
            ctx.quadraticCurveTo(0, thick, -len, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          });
        } else if (fx.type === "lightning") {
          const segs = 7;
          const dx = fx.x2 - fx.x1;
          const dy = fx.y2 - fx.y1;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;
          const pts = [];
          for (let k = 0; k <= segs; k++) {
            const t = k / segs;
            const jitter = k === 0 || k === segs ? 0 : Math.sin(fx.seed + k * 2.9) * 16 * frac;
            pts.push({ x: fx.x1 + dx * t + nx * jitter, y: fx.y1 + dy * t + ny * jitter });
          }
          const traceBolt = () => {
            ctx.beginPath();
            pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          };
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          // Branching forks off the main bolt
          [2, 4].forEach((bi, fi) => {
            const bp = pts[bi];
            if (!bp) return;
            const sgn = fi % 2 ? -1 : 1;
            ctx.beginPath();
            ctx.moveTo(bp.x, bp.y);
            ctx.lineTo(bp.x + nx * sgn * 14 * frac + dx / len * 10, bp.y + ny * sgn * 14 * frac + dy / len * 10);
            ctx.lineTo(bp.x + nx * sgn * 9 * frac + dx / len * 22, bp.y + ny * sgn * 9 * frac + dy / len * 22);
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 6 * frac;
            ctx.stroke();
            ctx.strokeStyle = fx.accent;
            ctx.lineWidth = 2.6 * frac;
            ctx.stroke();
          });
          traceBolt();
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 11 * frac;
          ctx.stroke();
          traceBolt();
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 7 * frac;
          ctx.stroke();
          traceBolt();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3 * frac;
          ctx.stroke();
        } else if (fx.type === "target-ring") {
          ctx.translate(fx.x, fx.y);
          ctx.rotate((1 - frac) * 2.2);
          const rad = fx.r * (0.75 + (1 - frac) * 0.35);
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 3.2 * frac;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.ellipse(0, 0, rad, rad * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 1.8 * frac;
          ctx.beginPath();
          ctx.ellipse(0, 0, rad + 3, (rad + 3) * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (fx.type === "nova-beam") {
          const ang = Math.atan2(fx.y2 - fx.y1, fx.x2 - fx.x1);
          const len = Math.hypot(fx.x2 - fx.x1, fx.y2 - fx.y1);
          const halfH = 26 * frac;
          ctx.translate(fx.x1, fx.y1);
          ctx.rotate(ang);
          // 4 flat cel layers: ink border -> gold -> sakura -> white core
          [
            { h: halfH + 4, col: SK_PAL.ink },
            { h: halfH, col: fx.color },
            { h: halfH * 0.62, col: fx.accent },
            { h: halfH * 0.28, col: "#ffffff" },
          ].forEach((layer) => {
            if (layer.h <= 0.6) return;
            ctx.fillStyle = layer.col;
            ctx.fillRect(0, -layer.h, len, layer.h * 2);
          });
          // Anime focus rings along the beam shaft
          [0.18, 0.46, 0.74].forEach((pos) => {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.6 * frac;
            ctx.beginPath();
            ctx.ellipse(len * pos, 0, 7 * frac, halfH * 1.25, 0, 0, Math.PI * 2);
            ctx.stroke();
          });
        } else if (fx.type === "swing") {
          const prog = 1 - frac;
          const a0 = -1.25;
          const a1 = a0 + 2.3 * Math.min(1, prog * 1.7);
          const aStart = a0 + 2.3 * Math.max(0, prog * 1.7 - 0.6);
          const thick = 9 * frac + 2;
          ctx.translate(fx.x, fx.y);
          ctx.beginPath();
          ctx.arc(0, 0, fx.r, aStart, a1);
          ctx.arc(0, 0, fx.r - thick, a1, aStart, true);
          ctx.closePath();
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2;
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, fx.r - thick * 0.45, aStart, a1);
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 2.4 * frac + 0.6;
          ctx.stroke();
        } else if (fx.type === "slash-combo") {
          const t = fx.maxLife - fx.life;
          ctx.translate(fx.x, fx.y);
          [
            { ang: -0.82, delay: 0, len: 1.0, off: 0 },
            { ang: 0.5, delay: 0.07, len: 1.0, off: 4 },
            { ang: -0.12, delay: 0.14, len: 1.25, off: -3 },
          ].forEach((sl, idx) => {
            const local = t - sl.delay;
            if (local <= 0) return;
            const g = Math.min(1, local / 0.09);
            const fd = local > 0.14 ? Math.max(0, 1 - (local - 0.14) / 0.26) : 1;
            if (fd <= 0.02) return;
            ctx.save();
            ctx.rotate(sl.ang);
            const L = fx.size * 1.5 * sl.len * g;
            const th = 6.5 * fd;
            ctx.beginPath();
            ctx.moveTo(-L, sl.off);
            ctx.lineTo(0, sl.off - th);
            ctx.lineTo(L, sl.off);
            ctx.lineTo(0, sl.off + th);
            ctx.closePath();
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 2;
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-L * 0.8, sl.off);
            ctx.lineTo(0, sl.off - th * 0.4);
            ctx.lineTo(L * 0.8, sl.off);
            ctx.lineTo(0, sl.off + th * 0.4);
            ctx.closePath();
            ctx.fillStyle = idx === 1 ? fx.accent : fx.color;
            ctx.fill();
            ctx.restore();
          });
        } else if (fx.type === "dragon") {
          const elapsed = fx.maxLife - fx.life;
          const prog = Math.min(1, elapsed / 0.4);
          const fade = frac < 0.3 ? frac / 0.3 : 1;
          const dx = fx.x2 - fx.x1;
          const dy = fx.y2 - fx.y1;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;
          const phase = elapsed * 9;
          const strandPos = (u, st) => {
            const uu = Math.max(0, Math.min(1, u));
            const amp = 30 * Math.sin(Math.PI * uu) * (0.35 + 0.65 * Math.min(1, uu * 2.2));
            const w = Math.sin(uu * Math.PI * 3.4 - phase + st * Math.PI) * amp;
            return { x: fx.x1 + dx * uu + nx * w, y: fx.y1 + dy * uu + ny * w };
          };
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          const heads = [];
          [0, 1].forEach((st) => {
            const bodyCol = st === 0 ? fx.color : fx.accent;
            const bellyCol = st === 0 ? "#bbf7d0" : "#fef9c3";
            const spikeCol = st === 0 ? fx.accent : fx.color;
            const segs = 24;
            for (let i = segs; i >= 1; i--) {
              const u = prog - i * 0.026;
              if (u < 0) continue;
              const pp = strandPos(u, st);
              const r = (3.2 + (segs - i) * 0.2) * fade;
              if (r < 0.9) continue;
              if (i % 3 === 0 && r > 3.4) {
                ctx.beginPath();
                ctx.moveTo(pp.x - r * 0.7, pp.y - r * 0.6);
                ctx.lineTo(pp.x, pp.y - r * 2.1);
                ctx.lineTo(pp.x + r * 0.7, pp.y - r * 0.6);
                ctx.closePath();
                ctx.fillStyle = spikeCol;
                ctx.strokeStyle = SK_PAL.ink;
                ctx.lineWidth = 1.6;
                ctx.fill();
                ctx.stroke();
              }
              ctx.beginPath();
              ctx.arc(pp.x, pp.y, r, 0, Math.PI * 2);
              ctx.fillStyle = bodyCol;
              ctx.strokeStyle = SK_PAL.ink;
              ctx.lineWidth = 2;
              ctx.fill();
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(pp.x + r * 0.15, pp.y + r * 0.35, r * 0.5, 0, Math.PI * 2);
              ctx.fillStyle = bellyCol;
              ctx.fill();
            }
            const hp = strandPos(prog, st);
            const bp = strandPos(prog - 0.03, st);
            heads.push({ x: hp.x, y: hp.y, ang: Math.atan2(hp.y - bp.y, hp.x - bp.x), st, bodyCol, bellyCol });
          });
          heads.forEach((h) => {
            const hr = 12 * fade;
            if (hr < 1.5) return;
            ctx.save();
            ctx.translate(h.x, h.y);
            ctx.rotate(h.ang);
            const wv = Math.sin(phase * 1.3 + h.st) * hr * 0.5;
            // Flowing whiskers
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 4.4;
            [-1, 1].forEach((sd) => {
              ctx.beginPath();
              ctx.moveTo(hr * 0.9, sd * hr * 0.25);
              ctx.quadraticCurveTo(-hr * 0.2, sd * hr * 1.5 + wv, -hr * 1.8, sd * hr * 1.0 - wv);
              ctx.stroke();
            });
            ctx.strokeStyle = SK_PAL.gold;
            ctx.lineWidth = 2;
            [-1, 1].forEach((sd) => {
              ctx.beginPath();
              ctx.moveTo(hr * 0.9, sd * hr * 0.25);
              ctx.quadraticCurveTo(-hr * 0.2, sd * hr * 1.5 + wv, -hr * 1.8, sd * hr * 1.0 - wv);
              ctx.stroke();
            });
            // Horns
            ctx.fillStyle = SK_PAL.gold;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 2;
            [-1, 1].forEach((sd) => {
              ctx.beginPath();
              ctx.moveTo(-hr * 0.1, sd * hr * 0.5);
              ctx.lineTo(-hr * 1.1, sd * hr * 1.3);
              ctx.lineTo(hr * 0.3, sd * hr * 0.8);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            });
            // Open mouth: lower jaw, dark interior, tongue
            ctx.fillStyle = h.bellyCol;
            ctx.beginPath();
            ctx.moveTo(hr * 0.1, hr * 0.15);
            ctx.lineTo(hr * 1.75, hr * 0.85);
            ctx.lineTo(hr * 0.2, hr * 0.95);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = SK_PAL.ink;
            ctx.beginPath();
            ctx.moveTo(hr * 0.25, hr * 0.05);
            ctx.lineTo(hr * 1.6, hr * 0.7);
            ctx.lineTo(hr * 0.3, hr * 0.8);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = SK_PAL.sakura;
            ctx.beginPath();
            ctx.ellipse(hr * 0.9, hr * 0.62, hr * 0.5, hr * 0.14, 0.4, 0, Math.PI * 2);
            ctx.fill();
            // Head + snout
            ctx.fillStyle = h.bodyCol;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(0, 0, hr * 1.2, hr * 0.85, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(hr * 1.0, -hr * 0.12, hr * 0.8, hr * 0.46, 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Fangs
            ctx.fillStyle = "#ffffff";
            ctx.lineWidth = 1.4;
            [0.8, 1.35].forEach((fxp) => {
              ctx.beginPath();
              ctx.moveTo(hr * (fxp - 0.14), hr * 0.2);
              ctx.lineTo(hr * fxp, hr * 0.62);
              ctx.lineTo(hr * (fxp + 0.14), hr * 0.2);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            });
            // Eye
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.ellipse(hr * 0.25, -hr * 0.38, hr * 0.3, hr * 0.24, 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = SK_PAL.ink;
            ctx.fillRect(hr * 0.27, -hr * 0.56, hr * 0.1, hr * 0.36);
            ctx.restore();
          });
        } else if (fx.type === "dragon-ring") {
          const prog = 1 - frac;
          const rr = 12 + prog * 96;
          ctx.translate(fx.x, fx.y);
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 9 * frac + 1;
          ctx.beginPath();
          ctx.arc(0, 0, rr + 2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 5.5 * frac;
          ctx.beginPath();
          ctx.arc(0, 0, rr, 0, Math.PI * 2);
          ctx.stroke();
          for (let k = 0; k < 12; k++) {
            const a = (k * Math.PI * 2) / 12 + prog * 0.9;
            ctx.save();
            ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = k % 2 ? SK_PAL.gold : fx.accent;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 1.6;
            const sz = 8 * frac + 1;
            ctx.beginPath();
            ctx.moveTo(0, -sz * 1.5);
            ctx.lineTo(sz, sz * 0.6);
            ctx.lineTo(-sz, sz * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          if (prog < 0.25) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 38 * (1 - prog * 3), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (fx.type === "fire-pillar") {
          ctx.translate(fx.x, fx.y + 18);
          for (let k = -2; k <= 2; k++) {
            const h = (58 - Math.abs(k) * 11) * (0.45 + (1 - frac) * 0.55) * frac * 1.3;
            const w = 8 * frac + 2;
            ctx.fillStyle = k % 2 === 0 ? fx.color : fx.accent;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(k * 11 - w, 0);
            ctx.quadraticCurveTo(k * 11 - w * 0.4, -h * 0.55, k * 11, -h);
            ctx.quadraticCurveTo(k * 11 + w * 0.4, -h * 0.55, k * 11 + w, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (fx.type === "flare") {
          ctx.translate(fx.x, fx.y);
          ctx.rotate((1 - frac) * 2);
          const fr = fx.r * (0.5 + (1 - frac) * 0.7) * frac * 1.4;
          ctx.fillStyle = fx.accent;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            const r = k % 2 ? fr * 0.4 : fr;
            ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            const a2 = a + Math.PI / 8;
            ctx.lineTo(Math.cos(a2) * fr * 0.22, Math.sin(a2) * fr * 0.22);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, fr * 0.26, 0, Math.PI * 2);
          ctx.fill();
        } else if (fx.type === "roar") {
          for (let k = 0; k < 3; k++) {
            const prog = Math.min(1, Math.max(0, (1 - frac) * 1.5 - k * 0.2));
            if (prog <= 0 || prog >= 1) continue;
            const rr = 16 + prog * 78;
            ctx.strokeStyle = SK_PAL.ink;
            ctx.lineWidth = 6 * (1 - prog);
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, rr + 2, Math.PI * 0.65, Math.PI * 1.35);
            ctx.stroke();
            ctx.strokeStyle = k % 2 ? fx.accent : fx.color;
            ctx.lineWidth = 3.4 * (1 - prog);
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, rr, Math.PI * 0.65, Math.PI * 1.35);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, rr, -Math.PI * 0.35, Math.PI * 0.35);
            ctx.stroke();
          }
        } else if (fx.type === "nova-burst") {
          ctx.translate(fx.x, fx.y);
          ctx.rotate((1 - frac) * 1.4);
          const rOut = fx.maxR * (0.45 + (1 - frac) * 0.75);
          const rIn = rOut * 0.36;
          const spikes = 8;
          ctx.fillStyle = fx.color;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = Math.max(1.5, 3 * frac);
          ctx.beginPath();
          for (let k = 0; k < spikes * 2; k++) {
            const r = k % 2 === 0 ? rOut : rIn;
            const a = (k * Math.PI) / spikes;
            if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          this.drawKira(ctx, 0, 0, rIn * 0.9, "#ffffff", SK_PAL.ink);
        } else if (fx.type === "upgrade-ring") {
          const rad = 14 + (fx.maxR - 14) * (1 - frac);
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 5 * frac;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2 * frac;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, rad + 3, 0, Math.PI * 2);
          ctx.stroke();
          this.drawKira(ctx, fx.x - rad * 0.7, fx.y - rad * 0.7, 7 * frac, fx.accent, SK_PAL.ink);
          this.drawKira(ctx, fx.x + rad * 0.75, fx.y - rad * 0.55, 6 * frac, "#ffffff", SK_PAL.ink);
        }
        ctx.restore();
      });

      // 9. Thinning Cel Shockwaves (leave by thinning lineWidth to 0)
      this.shockwaves.forEach((sw) => {
        const frac = Math.max(0, sw.life / sw.maxLife);
        if (frac <= 0.02) return;
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 4.5 * frac;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2 * frac;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r + 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 10. Shrinking Cel Particles (leave by shrinking size to 0!)
      this.particles.forEach((pt) => {
        const scale = Math.max(0, pt.life / pt.maxLife);
        const rad = pt.r * scale;
        if (rad < 0.6) return;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = Math.max(1, 1.8 * scale);
        if (pt.kind === "shard") {
          ctx.beginPath();
          ctx.moveTo(0, -rad * 1.4);
          ctx.lineTo(rad * 0.8, 0);
          ctx.lineTo(0, rad * 1.4);
          ctx.lineTo(-rad * 0.8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      });

      // 11. Frozen Snowflakes Overlay (crisp cel ice diamonds)
      if (this.isFrozen) {
        this.snowflakes.forEach((sf) => {
          const sx = sf.x * W;
          const sy = sf.y * H;
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = SK_PAL.ice;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sf.r);
          ctx.lineTo(sx + sf.r * 0.8, sy);
          ctx.lineTo(sx, sy + sf.r);
          ctx.lineTo(sx - sf.r * 0.8, sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      }

      // 11b. Manga Edge Speed-Lines on Danger or Boss wave (edge-only, never blocking center bubble)
      if (((this.isDanger && !this.isFrozen) || isBoss) && !calm) {
        ctx.save();
        const lineColor = this.isDanger && !this.isFrozen ? SK_PAL.danger : SK_PAL.sakura;
        ctx.fillStyle = lineColor;
        const wedgeCount = 16;
        const pulse = Math.floor(this.time * 12);
        for (let i = 0; i < wedgeCount; i++) {
          const ang = (i * Math.PI * 2) / wedgeCount + (pulse % 2) * 0.08;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const edgeX = W * 0.5 + cos * (W * 0.56);
          const edgeY = H * 0.5 + sin * (H * 0.58);
          const innerX = W * 0.5 + cos * (W * 0.44);
          const innerY = H * 0.5 + sin * (H * 0.43);
          const nx = -sin * 3.5;
          const ny = cos * 3.5;
          ctx.beginPath();
          ctx.moveTo(edgeX + nx, edgeY + ny);
          ctx.lineTo(innerX, innerY);
          ctx.lineTo(edgeX - nx, edgeY - ny);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 11c. 2-Frame Crisp Anime Impact Flash
      if (this.impactFlash > 0 && !calm) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // 12. Bold Anime Outlined Combat Texts
      this.floatTexts.forEach((ft) => {
        const lifeRatio = Math.max(0, ft.life / ft.maxLife);
        const popScale = lifeRatio > 0.85 ? 1 + (1 - lifeRatio) * 1.4 : lifeRatio < 0.25 ? lifeRatio * 4 : 1;
        if (popScale <= 0.05) return;
        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale(popScale, popScale);
        ctx.font = "900 italic 19px 'Nunito', 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      });

      ctx.restore();
    },

    drawSpawnPortal(ctx, px, groundY) {
      const k = this.sizeK;
      const py = groundY - 34 * k;
      const rx = 20 * k;
      const ry = 34 * k;
      const calm = this.isCalm();
      const ringColor = this.monsterTier.accent || SK_PAL.sakura;
      ctx.save();

      // Flat cel shrine pillars
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(px - rx - 9 * k, groundY - 72 * k, 8 * k, 72 * k);
      ctx.strokeRect(px - rx - 9 * k, groundY - 72 * k, 8 * k, 72 * k);
      ctx.fillRect(px + rx + 1 * k, groundY - 72 * k, 8 * k, 72 * k);
      ctx.strokeRect(px + rx + 1 * k, groundY - 72 * k, 8 * k, 72 * k);

      // Pillar caps
      ctx.fillStyle = SK_PAL.periwinkle;
      ctx.beginPath();
      ctx.arc(px - rx - 5 * k, groundY - 76 * k, 4.2 * k, 0, Math.PI * 2);
      ctx.arc(px + rx + 5 * k, groundY - 76 * k, 4.2 * k, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Portal core (deep ink + periwinkle interior)
      ctx.fillStyle = SK_PAL.ink;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = SK_PAL.periwinkle;
      ctx.beginPath();
      ctx.ellipse(px, py, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp rotating cel arcs
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.6;
      for (let r = 0; r < 2; r++) {
        const rot = (calm ? 0 : this.time * (1.8 + r * 0.8)) + r * 2.1;
        ctx.beginPath();
        ctx.ellipse(px, py, rx * (1 - r * 0.28), ry * (1 - r * 0.28), 0, rot, rot + Math.PI * 1.15);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawCloudTether(ctx, W, mon) {
      const cardH = el.targetCard ? el.targetCard.offsetHeight || 86 : 86;
      const startX = W * 0.5;
      const startY = 48 + cardH - 2;
      const endX = mon.x;
      const endY = mon.y - 26 * this.getMonsterScale();

      const midX = (startX + endX) * 0.5;
      const midY = Math.max(startY + 18, (startY + endY) * 0.5 + 16);

      let strokeColor = SK_PAL.line;
      let dotColor = SK_PAL.sakura;
      if (this.isFrozen) {
        strokeColor = "#0284c7";
        dotColor = SK_PAL.ice;
      } else if (this.isDanger) {
        strokeColor = SK_PAL.danger;
        dotColor = SK_PAL.danger;
      } else if (this.chargeRatio > 0) {
        strokeColor = SK_PAL.ink;
        dotColor = SK_PAL.sakura;
      }

      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = this.isCalm() ? 0 : -this.time * 28;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Crisp manga diamond lock-on reticle at monster end
      ctx.fillStyle = dotColor;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(startX, startY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(endX, endY);
      ctx.rotate(this.isCalm() ? Math.PI / 4 : Math.PI / 4 + this.time * 1.8);
      const rs = 6;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.fillStyle = dotColor;
      ctx.fillRect(-rs * 0.5, -rs * 0.5, rs, rs);
      ctx.strokeRect(-rs * 0.5, -rs * 0.5, rs, rs);
      ctx.restore();
      ctx.restore();
    },

    // ------------------------------------------------------------------------
    // HERO SKILL AURAS (6 distinct flat-cel orbit effects, drawn behind Hero)
    // ------------------------------------------------------------------------
    drawHeroAura(ctx, bob, calm) {
      // Unified aura grammar: dashed rotating ring (+ inner ring from Lv.4) + orbiting elemental motifs.
      // Lv.5+ add a sunburst; Lv.6 adds a halo. Motif = Lv1 diamond, Lv2 crescent, Lv3 bolt, Lv4 flame, Lv5 star, Lv6 scale.
      const lvl = this.weaponLevel || 1;
      const t = this.time;
      const ink = SK_PAL.ink;
      const col = this.weaponColor;
      const glow = this.weaponGlow;
      const ringR = 24 + lvl * 1.8;
      const motifCount = lvl <= 2 ? 3 : lvl <= 4 ? 4 : lvl === 5 ? 5 : 6;

      ctx.save();
      ctx.translate(0, -18 + bob * 0.5);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Sunburst (Lv.5+)
      if (lvl >= 5) {
        ctx.save();
        ctx.rotate(calm ? 0 : t * 0.7);
        const rays = 12;
        for (let i = 0; i < rays; i++) {
          const a = (i * Math.PI * 2) / rays;
          const long = i % 2 === 0;
          ctx.fillStyle = long ? col : glow;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.1) * (ringR - 2), Math.sin(a - 0.1) * (ringR - 2));
          ctx.lineTo(Math.cos(a) * (ringR + (long ? 12 : 7)), Math.sin(a) * (ringR + (long ? 12 : 7)));
          ctx.lineTo(Math.cos(a + 0.1) * (ringR - 2), Math.sin(a + 0.1) * (ringR - 2));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Main dashed ring (ink-outlined) + inner solid ring (Lv.4+)
      ctx.save();
      ctx.rotate(calm ? 0 : t * (0.9 + lvl * 0.12));
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (lvl >= 4) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, ringR - 6.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Orbiting elemental motifs
      const spin = calm ? 0.4 : t * 1.6;
      for (let i = 0; i < motifCount; i++) {
        const a = spin + (i * Math.PI * 2) / motifCount;
        const mx = Math.cos(a) * ringR;
        const my = Math.sin(a) * ringR * 0.92;
        const fill = i % 2 ? glow : col;
        ctx.save();
        ctx.translate(mx, my);
        ctx.fillStyle = fill;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        if (lvl === 1) {
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-3, -3, 6, 6);
          ctx.strokeRect(-3, -3, 6, 6);
        } else if (lvl === 2) {
          ctx.rotate(a + Math.PI / 2);
          ctx.beginPath();
          ctx.arc(0, 0, 5.2, Math.PI * 0.15, Math.PI * 1.85);
          ctx.arc(1.7, 0, 4, Math.PI * 1.8, Math.PI * 0.2, true);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (lvl === 3) {
          ctx.fillStyle = i % 2 ? "#ffffff" : SK_PAL.gold;
          ctx.beginPath();
          ctx.moveTo(1.5, -6);
          ctx.lineTo(-3.5, 0.5);
          ctx.lineTo(0, 0.5);
          ctx.lineTo(-1.5, 6);
          ctx.lineTo(3.8, -1);
          ctx.lineTo(0.2, -1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (lvl === 4) {
          ctx.rotate(a + Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -6.4);
          ctx.quadraticCurveTo(5, -1, 3.4, 3);
          ctx.quadraticCurveTo(0, 6, -3.4, 3);
          ctx.quadraticCurveTo(-5, -1, 0, -6.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (lvl === 5) {
          this.drawKira(ctx, 0, 0, 5, i % 2 ? "#ffffff" : SK_PAL.gold, ink);
        } else {
          ctx.rotate(a + Math.PI / 2);
          ctx.fillStyle = i % 2 ? SK_PAL.gold : col;
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(4.8, 3.6);
          ctx.lineTo(-4.8, 3.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Halo above head (Lv.6 crown flourish)
      if (lvl >= 6) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5.6;
        ctx.beginPath();
        ctx.ellipse(0, -35, 11, 3.6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = SK_PAL.gold;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -35, 11, 3.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },

    // ------------------------------------------------------------------------
    // 6 UNIFIED HERO WEAPONS — shared grip/pommel/gold-fittings grammar, element-specific head
    // ------------------------------------------------------------------------
    drawHeroWeapon(ctx, wandY, calm) {
      const lvl = this.weaponLevel || 1;
      const t = this.time;
      const ink = SK_PAL.ink;
      const col = this.weaponColor;
      const glow = this.weaponGlow;
      const hasCharge = this.chargeRatio > 0.01 && this.monsterAlive;
      const tips = [34, 33, 34, 32, 36, 36];
      const tipX = tips[Math.min(5, Math.max(0, lvl - 1))];
      const WOOD = "#8b5a2b";

      const bar = (x1, x2, fill, w = 4.4) => {
        ctx.lineCap = "round";
        ctx.strokeStyle = ink;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x2, 0);
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.lineWidth = w - 2.4;
        ctx.beginPath();
        ctx.moveTo(x1 + 0.5, 0);
        ctx.lineTo(x2 - 0.5, 0);
        ctx.stroke();
      };
      const goldRing = (x) => {
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(x, -3.2, 3, 6.4, 1.2);
        ctx.fill();
        ctx.stroke();
      };
      // Shared grip: crimson wrap + gold pommel
      const grip = () => {
        bar(1, 10, "#9f1239", 4.8);
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-0.5, 0, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      // Shared two-tone blade fill: light body + lower-half shade, ink outline
      const bladeFill = (pathFn, light, shade) => {
        pathFn();
        ctx.fillStyle = light;
        ctx.fill();
        ctx.save();
        pathFn();
        ctx.clip();
        ctx.fillStyle = shade;
        ctx.fillRect(-4, 0.4, 60, 16);
        ctx.restore();
        pathFn();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      };

      ctx.save();
      ctx.translate(0, wandY);
      ctx.lineJoin = "round";
      grip();

      if (lvl === 1) {
        // Lv.1 — Spirit Blade: steel broadsword
        const blade = () => {
          ctx.beginPath();
          ctx.moveTo(14, -3.4);
          ctx.lineTo(30, -3.4);
          ctx.lineTo(36, 0);
          ctx.lineTo(30, 3.4);
          ctx.lineTo(14, 3.4);
          ctx.closePath();
        };
        bladeFill(blade, "#f1f5f9", "#a5b4fc");
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(31, 0);
        ctx.stroke();
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.roundRect(10.6, -6.6, 4, 13.2, 1.6);
        ctx.fill();
        ctx.stroke();
        if (!calm) {
          const gp = (t * 1.4) % 1;
          this.drawKira(ctx, 17 + gp * 16, -1.2, 2.4 * (1 - Math.abs(gp - 0.5)), "#ffffff", ink);
        }
      } else if (lvl === 2) {
        // Lv.2 — Twin Crescent Glaive: wood pole + double sickle blades (up & down)
        bar(10, 20, WOOD);
        goldRing(11);
        [-1, 1].forEach((sd) => {
          ctx.save();
          ctx.scale(1, sd);
          const blade = () => {
            ctx.beginPath();
            ctx.moveTo(18, -1.6);
            ctx.quadraticCurveTo(24, -13, 35, -5);
            ctx.quadraticCurveTo(27, -5.5, 24, -0.5);
            ctx.lineTo(18, 0);
            ctx.closePath();
          };
          bladeFill(blade, "#f1f5f9", "#e9d5ff");
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(23, -3.4);
          ctx.quadraticCurveTo(27, -8, 32, -5.4);
          ctx.stroke();
          ctx.restore();
        });
        ctx.fillStyle = col;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(20, 0, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(33, 0);
        ctx.stroke();
      } else if (lvl === 3) {
        // Lv.3 — Thunder Spear: wood pole + diamond blade + crackling spark
        bar(10, 21, WOOD);
        goldRing(11);
        goldRing(16);
        const blade = () => {
          ctx.beginPath();
          ctx.moveTo(20, 0);
          ctx.lineTo(25, -5.6);
          ctx.lineTo(34, 0);
          ctx.lineTo(25, 5.6);
          ctx.closePath();
        };
        bladeFill(blade, "#f1f5f9", "#7dd3fc");
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(26, -2.6);
        ctx.lineTo(31, 0);
        ctx.lineTo(26, 2.6);
        ctx.closePath();
        ctx.fill();
        if (!calm) {
          const f = Math.floor(t * 14) % 3;
          const zig = [
            [-3, -1, 2, -6],
            [3, 1, 2, 6],
            [-2, -3, 6, -4],
          ][f];
          ctx.beginPath();
          ctx.moveTo(34, 0);
          ctx.lineTo(34 + 3, zig[0]);
          ctx.lineTo(34 + zig[2], zig[3]);
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3.8;
          ctx.stroke();
          ctx.strokeStyle = SK_PAL.gold;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      } else if (lvl === 4) {
        // Lv.4 — Meteor Warhammer: wood pole + iron hammer head with flame-star emblem + flame tongues
        bar(10, 19, WOOD);
        goldRing(11);
        const fl = calm ? 0 : Math.sin(t * 13) * 2;
        [
          { y0: -6, y1: -13, c: col },
          { y0: -3, y1: -9, c: "#fef08a" },
        ].forEach((f, i) => {
          ctx.fillStyle = f.c;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(30, f.y0);
          ctx.quadraticCurveTo(24, f.y1 * 0.6 + fl * (i ? -1 : 1), 17 + fl, f.y1);
          ctx.quadraticCurveTo(24, f.y0 * 0.4, 22, f.y0 * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
        const head = () => {
          ctx.beginPath();
          ctx.roundRect(19, -8.2, 14, 16.4, 3);
        };
        bladeFill(head, "#cbd5e1", "#64748b");
        ctx.fillStyle = col;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(29, -8.2, 4.2, 16.4, 1.6);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(25, 0);
        ctx.rotate(calm ? 0 : t * 2.2);
        this.drawKira(ctx, 0, 0, 4.4, "#ffffff", ink);
        ctx.restore();
      } else if (lvl === 5) {
        // Lv.5 — Celestial Greatsword: winged gold crossguard + radiant long blade + star core
        const blade = () => {
          ctx.beginPath();
          ctx.moveTo(15, -4);
          ctx.lineTo(32, -4);
          ctx.lineTo(39, 0);
          ctx.lineTo(32, 4);
          ctx.lineTo(15, 4);
          ctx.closePath();
        };
        bladeFill(blade, "#fffbeb", "#fde047");
        ctx.strokeStyle = glow;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(34, 0);
        ctx.stroke();
        const wf = calm ? 0 : Math.sin(t * 6) * 1.4;
        [-1, 1].forEach((sd) => {
          ctx.fillStyle = SK_PAL.gold;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.moveTo(12.5, sd * 1.5);
          ctx.quadraticCurveTo(10, sd * (7 + wf), 14, sd * (11 + wf));
          ctx.quadraticCurveTo(15.5, sd * 6, 16.5, sd * 4);
          ctx.quadraticCurveTo(15, sd * 2, 12.5, sd * 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.roundRect(10.6, -3.2, 4, 6.4, 1.4);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(22, 0);
        ctx.rotate(calm ? 0 : t * 1.8);
        this.drawKira(ctx, 0, 0, 3.6, "#ffffff", ink);
        ctx.restore();
      } else {
        // Lv.6 — Jade Dragon Naginata: wood pole + gold rings + dragon-head blade holding a pearl
        bar(10, 25, WOOD);
        goldRing(11);
        goldRing(17);
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        [-1, 1].forEach((sd) => {
          ctx.beginPath();
          ctx.moveTo(24, sd * 4);
          ctx.lineTo(19, sd * 10);
          ctx.lineTo(27, sd * 5.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
        const headP = () => {
          ctx.beginPath();
          ctx.ellipse(28, 0, 7.4, 5.6, 0, 0, Math.PI * 2);
        };
        bladeFill(headP, col, "#059669");
        ctx.fillStyle = "#6ee7b7";
        ctx.beginPath();
        ctx.ellipse(33, 1, 4, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(28.5, -2, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(29, -2, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = SK_PAL.gold;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(32, 3.5);
        ctx.quadraticCurveTo(36, 9 + (calm ? 0 : Math.sin(t * 6) * 1.5), 31, 11);
        ctx.stroke();
        const pb = calm ? 0 : Math.sin(t * 4.5) * 1.8;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(39, -1 + pb, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = glow;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(39, -1 + pb, 5.8, 0, Math.PI * 1.3);
        ctx.stroke();
      }

      // Gloved hand gripping the weapon
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(6.5, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Unified charge ring at the weapon tip
      if (hasCharge) {
        ctx.save();
        ctx.translate(tipX, 0);
        ctx.rotate(calm ? 0 : t * 4.5);
        const cr = 9 + this.chargeRatio * 9 + (calm ? 0 : Math.sin(t * 16) * 1.2);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, cr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, cr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (this.chargeRatio > 0.9) this.drawKira(ctx, cr, 0, 3.8, "#ffffff", ink);
        ctx.restore();
      }
      ctx.restore();
    },

    drawChibiEye(ctx, cx, cy, rx, ry, irisColor, s, opts = {}) {
      const { isHit = false, slit = false, lookX = -0.14, brow = "none", browDir = 1 } = opts;
      if (isHit) {
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = Math.max(2, 2.2 * s);
        const dir = browDir < 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(cx - dir * rx * 0.72, cy - ry * 0.62);
        ctx.lineTo(cx + dir * rx * 0.55, cy);
        ctx.lineTo(cx - dir * rx * 0.72, cy + ry * 0.62);
        ctx.stroke();
        return;
      }

      // White sclera
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Colored anime iris shifted slightly toward Hero (left)
      const ix = cx + lookX * rx;
      const iy = cy + ry * 0.08;
      ctx.fillStyle = irisColor;
      ctx.beginPath();
      ctx.ellipse(ix, iy, rx * 0.76, ry * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Deep ink pupil (round or vertical slit)
      ctx.fillStyle = SK_PAL.ink;
      if (slit) {
        ctx.beginPath();
        ctx.ellipse(ix, iy, Math.max(1.2 * s, rx * 0.24), ry * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(ix, iy, rx * 0.43, 0, Math.PI * 2);
        ctx.fill();
      }

      // Two glossy Sakuga white catchlights
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - rx * 0.34, cy - ry * 0.36, rx * 0.34, 0, Math.PI * 2);
      ctx.arc(cx + rx * 0.26, cy + ry * 0.36, rx * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Crisp upper eyelash + subtle eye outline
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = Math.max(1.4, 1.5 * s);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = Math.max(2, 2.3 * s);
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.04, rx + 0.35 * s, ry * 0.94, 0, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();

      // Expressive anime brow
      if (brow !== "none") {
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = Math.max(1.8, 2.1 * s);
        ctx.beginPath();
        if (brow === "fierce") {
          ctx.moveTo(cx - browDir * rx * 1.0, cy - ry * 1.18 - browDir * 1.6 * s);
          ctx.lineTo(cx + browDir * rx * 0.9, cy - ry * 1.18 + browDir * 1.6 * s);
        } else if (brow === "smug") {
          ctx.moveTo(cx - rx * 0.85, cy - ry * 1.32);
          ctx.quadraticCurveTo(cx, cy - ry * 1.62, cx + rx * 0.85, cy - ry * 1.24);
        } else {
          ctx.moveTo(cx - rx * 0.72, cy - ry * 1.28);
          ctx.quadraticCurveTo(cx, cy - ry * 1.56, cx + rx * 0.72, cy - ry * 1.28);
        }
        ctx.stroke();
      }
    },

    drawChibiEyesPair(ctx, hx, hy, s, irisColor, opts = {}) {
      const { isHit = false, slit = false, brow = "none", scale = 1, lookX = -0.14 } = opts;
      const rxL = 3.5 * s * scale;
      const ryL = 4.3 * s * scale;
      const rxR = 3.9 * s * scale;
      const ryR = 4.5 * s * scale;
      this.drawChibiEye(ctx, hx - 6.8 * s, hy, rxL, ryL, irisColor, s, {
        isHit,
        slit,
        lookX,
        brow,
        browDir: -1,
      });
      this.drawChibiEye(ctx, hx + 2.8 * s, hy, rxR, ryR, irisColor, s, {
        isHit,
        slit,
        lookX,
        brow,
        browDir: 1,
      });
    },

    drawChibiBlush(ctx, x1, x2, y, s, color = "#ff9ec9") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x1, y, 2.8 * s, 1.45 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x2, y, 2.8 * s, 1.45 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    },

    drawChibiMouth(ctx, cx, cy, s, style = "smile", isHit = false) {
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = Math.max(1.5, 1.8 * s);
      if (isHit) {
        ctx.fillStyle = SK_PAL.sakura;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.5 * s, 2.1 * s, 2.4 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        return;
      }
      if (style === "cat") {
        ctx.beginPath();
        ctx.arc(cx - 1.8 * s, cy - 0.5 * s, 1.8 * s, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 1.8 * s, cy - 0.5 * s, 1.8 * s, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (style === "fang") {
        ctx.fillStyle = "#ff85bd";
        ctx.beginPath();
        ctx.moveTo(cx - 4.0 * s, cy - 0.5 * s);
        ctx.quadraticCurveTo(cx, cy + 0.6 * s, cx + 4.0 * s, cy - 0.5 * s);
        ctx.quadraticCurveTo(cx, cy + 4.2 * s, cx - 4.0 * s, cy - 0.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(cx - 2.4 * s, cy - 0.2 * s);
        ctx.lineTo(cx - 1.5 * s, cy + 1.8 * s);
        ctx.lineTo(cx - 0.4 * s, cy - 0.1 * s);
        ctx.closePath();
        ctx.fill();
      } else if (style === "o") {
        ctx.fillStyle = SK_PAL.sakura;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 0.4 * s, 1.8 * s, 2.1 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (style === "smirk") {
        ctx.beginPath();
        ctx.moveTo(cx - 3.2 * s, cy + 0.5 * s);
        ctx.quadraticCurveTo(cx - 0.2 * s, cy + 2.2 * s, cx + 3.2 * s, cy - 0.8 * s);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy - 0.6 * s, 2.6 * s, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.stroke();
      }
    },

    drawChibiFeet(ctx, s, stride, footColor, trimColor = null) {
      [
        { bx: -9.5 * s + stride },
        { bx: 3.2 * s - stride },
      ].forEach(({ bx }) => {
        ctx.fillStyle = footColor;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = Math.max(1.8, 2 * s);
        ctx.beginPath();
        ctx.roundRect(bx, 16.2 * s, 5.8 * s, 6.8 * s, 3 * s);
        ctx.fill();
        if (trimColor) {
          ctx.fillStyle = trimColor;
          ctx.fillRect(bx + 0.7 * s, 16.5 * s, 4.4 * s, 1.9 * s);
        }
        ctx.stroke();
      });
    },

    drawChibiPaw(ctx, x, y, r, fillColor, s) {
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = SK_PAL.ink;
      ctx.lineWidth = Math.max(1.8, 2 * s);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    },

    drawMonster(ctx, x, y, tier, scaleOverride = null) {
      const previewMode = scaleOverride !== null;
      const s = previewMode ? scaleOverride : this.getMonsterScale();
      const isHit = previewMode ? false : this.monsterHitFlash > 0.15;
      const isFrozenState = previewMode ? false : this.isFrozen;
      const isDangerState = previewMode ? false : this.isDanger;
      const calm = previewMode ? true : this.isCalm();
      const animOff = isFrozenState || calm;

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.translate(x, y);

      // Flat cel ground shadow
      ctx.fillStyle = "#c9c4f5";
      ctx.beginPath();
      ctx.ellipse(0, 23 * s, 25 * s, 6.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp manga Danger Ring
      if (isDangerState && !isFrozenState) {
        const pulseR = 34 * s + (calm ? 0 : Math.sin(this.time * 14) * 3);
        ctx.strokeStyle = SK_PAL.danger;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (tier.key === "slime") {
        // CHIBI MOCHI SLIME — Plump squishy mochi blob with waving side mochi-paws & sakura berry topper
        const squash = animOff ? 0 : Math.sin(this.time * 6.8) * 0.08;
        const sx = 1 + squash;
        const sy = 1 / sx;
        ctx.scale(sx, sy);

        const pawWave = animOff ? 0 : Math.sin(this.time * 7.5) * 2.5 * s;
        this.drawChibiPaw(ctx, -23 * s, 7 * s + pawWave, 4.2 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 23 * s, 7 * s - pawWave, 4.2 * s, isHit ? "#ffffff" : tier.shade, s);

        const bodyPath = () => {
          ctx.beginPath();
          ctx.arc(0, 2 * s, 22 * s, Math.PI, 0);
          ctx.lineTo(23.5 * s, 18.5 * s);
          ctx.quadraticCurveTo(0, 24.5 * s, -23.5 * s, 18.5 * s);
          ctx.closePath();
        };

        bodyPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          bodyPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(8 * s, 13 * s, 24 * s, 16 * s, -0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        bodyPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.7;
        ctx.stroke();

        // Top-left specular pill + tiny sakura berry & green leaf topper
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-9.5 * s, -9.5 * s, 5.2 * s, 2.5 * s, -0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4ade80";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(5 * s, -23 * s, 4.8 * s, 2.4 * s, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = SK_PAL.sakura;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-0.5 * s, -22 * s, 4.4 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glossy chibi face
        this.drawChibiBlush(ctx, -12.5 * s, 7.5 * s, 7.8 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, 2.5 * s, s, SK_PAL.sakura, { isHit, brow: "cute" });
        this.drawChibiMouth(ctx, -2.2 * s, 9.2 * s, s, "cat", isHit);
      } else if (tier.key === "goblin") {
        // CHIBI KAGE IMP — 2-head-tall chibi ninja with elf ears, shinobi headband & kunai
        const stride = animOff ? 0 : Math.sin(this.time * 10) * 3 * s;
        this.drawChibiFeet(ctx, s, stride, SK_PAL.ink, SK_PAL.gold);

        // Fluttering headband ribbon tails behind head
        const ribWave = animOff ? 0 : Math.sin(this.time * 8) * 3 * s;
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(11 * s, -15 * s);
        ctx.quadraticCurveTo(22 * s, -17 * s + ribWave, 27 * s, -11 * s - ribWave * 0.4);
        ctx.lineTo(24 * s, -7 * s - ribWave * 0.4);
        ctx.quadraticCurveTo(18 * s, -12 * s + ribWave * 0.7, 10 * s, -11 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Compact Chibi Ninja Tunic + Scarf
        const tunicPath = () => {
          ctx.beginPath();
          ctx.moveTo(-8 * s, 3 * s);
          ctx.lineTo(8 * s, 3 * s);
          ctx.lineTo(10.5 * s, 17 * s);
          ctx.lineTo(-10.5 * s, 17 * s);
          ctx.closePath();
        };
        tunicPath();
        ctx.fillStyle = isHit ? "#ffffff" : "#2c2463";
        ctx.fill();
        if (!isHit) {
          ctx.save();
          tunicPath();
          ctx.clip();
          ctx.fillStyle = SK_PAL.ink;
          ctx.fillRect(1 * s, 2 * s, 12 * s, 16 * s);
          ctx.restore();
        }
        tunicPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        // Crimson shinobi scarf collar
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.roundRect(-10 * s, 1.5 * s, 20 * s, 4.6 * s, 2.3 * s);
        ctx.fill();
        ctx.stroke();

        // Back paw
        this.drawChibiPaw(ctx, 10.5 * s, 11 * s, 3.6 * s, isHit ? "#ffffff" : tier.shade, s);

        // Pointed Chibi Elf Ears behind oversized head
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        [
          { x1: -12 * s, tipX: -24 * s, x2: -9 * s },
          { x1: 12 * s, tipX: 23 * s, x2: 10 * s },
        ].forEach((ear) => {
          ctx.beginPath();
          ctx.moveTo(ear.x1, -11 * s);
          ctx.lineTo(ear.tipX, -18 * s);
          ctx.lineTo(ear.x2, -5 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Oversized Chibi Head (cy = -10 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -10 * s, 15.5 * s, 14 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, -5 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Spiky dark-teal ninja bangs + Gold shinobi headband
        ctx.fillStyle = "#115e59";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -13 * s, 14.2 * s, Math.PI * 1.02, Math.PI * 1.98);
        ctx.lineTo(10 * s, -14 * s);
        ctx.lineTo(5 * s, -17 * s);
        ctx.lineTo(0, -13 * s);
        ctx.lineTo(-5 * s, -17 * s);
        ctx.lineTo(-11 * s, -13.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = SK_PAL.gold;
        ctx.beginPath();
        ctx.roundRect(-14.2 * s, -18.5 * s, 28.4 * s, 5 * s, 2.2 * s);
        ctx.fill();
        ctx.stroke();

        // Expressive chibi face
        this.drawChibiBlush(ctx, -10.5 * s, 6.2 * s, -5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -9.5 * s, s, SK_PAL.sakura, { isHit, brow: "smug", scale: 0.96 });
        this.drawChibiMouth(ctx, -2 * s, -3.5 * s, s, "fang", isHit);

        // Front paw gripping chunky silver Kunai pointing left
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-12 * s, 10 * s);
        ctx.lineTo(-27 * s, 7.5 * s);
        ctx.lineTo(-14 * s, 4.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        this.drawChibiPaw(ctx, -11.5 * s, 8.5 * s, 3.8 * s, isHit ? "#ffffff" : tier.body, s);
      } else if (tier.key === "kitsune") {
        // CHIBI KITSUNE SPIRIT — 2-head-tall fox yokai with 3 big fluffy tails, miko bell & pink-lined ears
        const stride = animOff ? 0 : Math.sin(this.time * 9.5) * 2.8 * s;
        const tailSway = animOff ? 0 : Math.sin(this.time * 7.5) * 4 * s;

        // 3 Big Fluffy White-Tipped Fox Tails behind
        [
          { ang: -0.62, dy: 2 * s },
          { ang: -0.18, dy: 7 * s },
          { ang: 0.28, dy: 12 * s },
        ].forEach((tl, idx) => {
          ctx.save();
          ctx.translate(9 * s, tl.dy);
          ctx.rotate(tl.ang + tailSway * 0.016 * (idx - 1));
          ctx.fillStyle = isHit ? "#ffffff" : idx === 1 ? tier.body : tier.shade;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(17 * s, -12 * s, 26 * s, -2 * s);
          ctx.quadraticCurveTo(17 * s, 11 * s, 0, 5 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!isHit) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(22 * s, -1 * s, 4.5 * s, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        });

        this.drawChibiFeet(ctx, s, stride, "#ffffff", "#e11d48");

        // Compact Miko Shrine Torso + Red Collar + Gold Suzu Bell
        const bodyPath = () => {
          ctx.beginPath();
          ctx.moveTo(-7.5 * s, 3 * s);
          ctx.lineTo(7.5 * s, 3 * s);
          ctx.lineTo(10.5 * s, 17 * s);
          ctx.lineTo(-10.5 * s, 17 * s);
          ctx.closePath();
        };
        bodyPath();
        ctx.fillStyle = isHit ? "#ffffff" : "#ffffff";
        ctx.fill();
        if (!isHit) {
          ctx.save();
          bodyPath();
          ctx.clip();
          ctx.fillStyle = "#ffe4e6";
          ctx.fillRect(0, 10 * s, 12 * s, 8 * s);
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(-12 * s, 10.5 * s, 24 * s, 7.5 * s);
          ctx.restore();
        }
        bodyPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        // Gold Suzu shrine bell
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-2 * s, 6.5 * s, 3.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        this.drawChibiPaw(ctx, -10.5 * s, 10.5 * s, 3.4 * s, "#ffffff", s);
        this.drawChibiPaw(ctx, 10.5 * s, 10.5 * s, 3.4 * s, "#ffe4e6", s);

        // Tall Fluffy Fox Ears with Pink Inner & White Tufts
        [
          { x1: -12 * s, tipX: -16 * s, x2: -2.5 * s },
          { x1: 2.5 * s, tipX: 12 * s, x2: 14 * s },
        ].forEach((ear) => {
          ctx.fillStyle = isHit ? "#ffffff" : tier.body;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(ear.x1, -17 * s);
          ctx.lineTo(ear.tipX, -33 * s);
          ctx.lineTo(ear.x2, -19 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (!isHit) {
            ctx.fillStyle = "#ff85bd";
            ctx.beginPath();
            ctx.moveTo(ear.x1 + 2.2 * s, -18.5 * s);
            ctx.lineTo(ear.tipX, -29 * s);
            ctx.lineTo(ear.x2 - 2.2 * s, -19.5 * s);
            ctx.closePath();
            ctx.fill();
          }
        });

        // Oversized Fluffy Chibi Fox Head (cy = -10 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -10 * s, 16 * s, 14 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, -6 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(-2 * s, -1.5 * s, 13 * s, 7.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Shrine red cheek markings + glossy chibi eyes + tiny nose & :3 mouth
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-13.5 * s, -6 * s);
        ctx.lineTo(-9.5 * s, -5 * s);
        ctx.moveTo(6.5 * s, -5 * s);
        ctx.lineTo(10.5 * s, -6 * s);
        ctx.stroke();

        this.drawChibiBlush(ctx, -10.5 * s, 5.8 * s, -4.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -10.5 * s, s, SK_PAL.periwinkle, { isHit, brow: "cute", scale: 0.96 });
        ctx.fillStyle = SK_PAL.ink;
        ctx.beginPath();
        ctx.arc(-2.5 * s, -6 * s, 1.7 * s, 0, Math.PI * 2);
        ctx.fill();
        this.drawChibiMouth(ctx, -2.5 * s, -3.5 * s, s, "cat", isHit);
      } else if (tier.key === "kasa") {
        // CHIBI KASA OBAKE — Plump scalloped paper umbrella with giant anime Cyclops eye, Geta sandal & curled tongue
        const squash = animOff ? 0 : Math.sin(this.time * 7.2) * 0.08;
        ctx.scale(1 + squash, 1 / (1 + squash));

        // Short Wooden Leg + Chunky Oversized Geta Sandal
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.fillRect(-3.2 * s, 6 * s, 6.4 * s, 11 * s);
        ctx.strokeRect(-3.2 * s, 6 * s, 6.4 * s, 11 * s);

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(-14 * s, 15.5 * s, 26 * s, 5 * s, 2.5 * s);
        ctx.fill();
        ctx.stroke();
        // Crimson sandal strap + wooden geta teeth
        ctx.fillStyle = "#e11d48";
        ctx.beginPath();
        ctx.roundRect(-6 * s, 13.8 * s, 10 * s, 3 * s, 1.5 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(-9 * s, 20.5 * s, 4.2 * s, 3.2 * s);
        ctx.strokeRect(-9 * s, 20.5 * s, 4.2 * s, 3.2 * s);
        ctx.fillRect(3.2 * s, 20.5 * s, 4.2 * s, 3.2 * s);
        ctx.strokeRect(3.2 * s, 20.5 * s, 4.2 * s, 3.2 * s);

        // Plump Chibi Scalloped Umbrella Canopy
        const kasaPath = () => {
          ctx.beginPath();
          ctx.moveTo(0, -28 * s);
          ctx.quadraticCurveTo(22 * s, -15 * s, 24 * s, 6.5 * s);
          ctx.quadraticCurveTo(16 * s, 10 * s, 8 * s, 7 * s);
          ctx.quadraticCurveTo(0, 10 * s, -8 * s, 7 * s);
          ctx.quadraticCurveTo(-16 * s, 10 * s, -24 * s, 6.5 * s);
          ctx.quadraticCurveTo(-22 * s, -15 * s, 0, -28 * s);
          ctx.closePath();
        };
        kasaPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          kasaPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(3 * s, -30 * s, 24 * s, 44 * s);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(0, -28 * s);
          ctx.lineTo(-14 * s, 9 * s);
          ctx.lineTo(-5 * s, 9 * s);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        kasaPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Gold bamboo finial + mini sakura ribbon knot
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-3.2 * s, -33.5 * s, 6.4 * s, 6 * s, 2 * s);
        ctx.fill();
        ctx.stroke();

        // Twin blush + Huge Expressive Glossy Anime Cyclops Eye!
        this.drawChibiBlush(ctx, -12.5 * s, 6.5 * s, -3 * s, s);
        this.drawChibiEye(ctx, -2.8 * s, -9.5 * s, 7.2 * s, 7.6 * s, SK_PAL.sakura, s, {
          isHit,
          brow: "cute",
          browDir: -1,
        });

        // Cheeky curled pink tongue sticking out!
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-10 * s, 3.5 * s);
        ctx.quadraticCurveTo(-18 * s, 10.5 * s, -9 * s, 13.5 * s);
        ctx.quadraticCurveTo(-2 * s, 14.5 * s, -2 * s, 4.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (tier.key === "kappa") {
        // CHIBI KAPPA RASCAL — 2-head-tall teal water yokai with dish, bowl bangs, beak & turtle shell
        const stride = animOff ? 0 : Math.sin(this.time * 9.5) * 3 * s;
        this.drawChibiFeet(ctx, s, stride, "#0d9488", "#5eead4");

        // Golden Turtle Shell on back
        ctx.fillStyle = isHit ? "#ffffff" : "#fde047";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(11 * s, 8.5 * s, 10 * s, 11 * s, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Compact Chubby Torso + Cream Belly
        const torPath = () => {
          ctx.beginPath();
          ctx.roundRect(-10.5 * s, 2 * s, 20 * s, 16 * s, 8 * s);
        };
        torPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          torPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(1 * s, 1 * s, 12 * s, 18 * s);
          ctx.fillStyle = "#fef9c3";
          ctx.beginPath();
          ctx.ellipse(-3 * s, 11 * s, 7 * s, 6.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        torPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        this.drawChibiPaw(ctx, -11 * s, 10 * s, 3.4 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 10 * s, 10.5 * s, 3.4 * s, isHit ? "#ffffff" : tier.shade, s);

        // Oversized Round Chibi Kappa Head (cy = -10 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -10 * s, 15.5 * s, 13.8 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, -5 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Cute Dark-Teal Bowl-Cut Kappa Hair Bangs + Iconic Sky-Blue Water Dish (Sara)
        ctx.fillStyle = "#0f766e";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -13 * s, 14.2 * s, Math.PI * 1.05, Math.PI * 1.95);
        ctx.lineTo(10 * s, -14.5 * s);
        ctx.lineTo(4 * s, -16.5 * s);
        ctx.lineTo(0, -14 * s);
        ctx.lineTo(-5 * s, -16.5 * s);
        ctx.lineTo(-10 * s, -14.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-0.5 * s, -23 * s, 11.5 * s, 3.6 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.ellipse(-3 * s, -23.5 * s, 5.5 * s, 1.6 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        // Glossy sky-blue chibi eyes + blush + compact cute duck beak
        this.drawChibiBlush(ctx, -10.5 * s, 6.2 * s, -4.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -9.8 * s, s, "#38bdf8", { isHit, brow: "cute", scale: 0.96 });

        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-4.5 * s, -4 * s, 5.2 * s, 2.8 * s, -0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (tier.key === "lantern") {
        // CHIBI CHOCHIN GHOST — Squishy floating lantern chibi with stubby wisp-paws & mischievous fang grin
        const floatBob = (animOff ? 0 : Math.sin(this.time * 5.8) * 3.8 * s) - 4 * s;
        ctx.translate(0, floatBob);

        // Little floating stubby wisp-paws
        const pawWave = animOff ? 0 : Math.sin(this.time * 6.5) * 2.5 * s;
        this.drawChibiPaw(ctx, -23.5 * s, 3 * s + pawWave, 3.6 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 23.5 * s, 3 * s - pawWave, 3.6 * s, isHit ? "#ffffff" : tier.shade, s);

        // Top wire bail loop
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, -24.5 * s, 5.2 * s, Math.PI, 0);
        ctx.stroke();

        // Plump Oval Paper Lantern Body
        const lanPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -1 * s, 21.5 * s, 20.5 * s, 0, 0, Math.PI * 2);
        };
        lanPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          lanPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, 4 * s, 18 * s, 22 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 1.4;
          [-13 * s, -4 * s, 6 * s, 14 * s].forEach((ry) => {
            ctx.beginPath();
            ctx.moveTo(-22 * s, ry);
            ctx.lineTo(22 * s, ry);
            ctx.stroke();
          });
          ctx.restore();
        }
        lanPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Wood Top/Bottom Caps + Sakura Tassel
        ctx.fillStyle = SK_PAL.ink;
        ctx.beginPath();
        ctx.roundRect(-9.5 * s, -23.5 * s, 19 * s, 4.5 * s, 2 * s);
        ctx.roundRect(-9.5 * s, 17 * s, 19 * s, 4.5 * s, 2 * s);
        ctx.fill();

        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(0, 21.5 * s);
        ctx.lineTo(-4.5 * s, 29 * s);
        ctx.lineTo(4.5 * s, 29 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Large Glossy Chibi Eyes + Blush + Mischievous Fang Mouth with Pink Tongue
        this.drawChibiBlush(ctx, -12.5 * s, 7.5 * s, -1.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -7.2 * s, s, SK_PAL.sakura, { isHit, brow: "smug" });

        if (!isHit) {
          ctx.fillStyle = SK_PAL.ink;
          ctx.beginPath();
          ctx.ellipse(-2 * s, 6.5 * s, 11.5 * s, 5.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          [-7.5 * s, 3.5 * s].forEach((tx) => {
            ctx.beginPath();
            ctx.moveTo(tx - 2.2 * s, 2 * s);
            ctx.lineTo(tx, 5.5 * s);
            ctx.lineTo(tx + 2.2 * s, 2 * s);
            ctx.closePath();
            ctx.fill();
          });
          ctx.fillStyle = SK_PAL.sakura;
          ctx.beginPath();
          ctx.ellipse(-2 * s, 9.5 * s, 5 * s, 2.4 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          this.drawChibiMouth(ctx, -2 * s, 5.5 * s, s, "o", true);
        }
      } else if (tier.key === "daruma") {
        // CHIBI DARUMA TUMBLER — Extra-plump rocking crimson Daruma with gold obi & glossy chibi eyes
        const rock = animOff ? 0 : Math.sin(this.time * 7) * 0.11;
        ctx.rotate(rock);

        const darPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, 1 * s, 22 * s, 22 * s, 0, 0, Math.PI * 2);
        };
        darPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          darPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, 8 * s, 22 * s, 22 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          // Gold obi belt + vertical luck stripe
          ctx.fillStyle = tier.accent;
          ctx.fillRect(-24 * s, 12.5 * s, 48 * s, 4.2 * s);
          ctx.fillRect(-4.5 * s, 11 * s, 9 * s, 13 * s);
          ctx.restore();
        }
        darPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Top-left gloss pill
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(-10 * s, -13 * s, 4.5 * s, 2.2 * s, -0.45, 0, Math.PI * 2);
        ctx.fill();

        // Cream inner chibi face cutout
        ctx.fillStyle = isHit ? "#ffffff" : "#fff7ed";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-2 * s, -2 * s, 15.2 * s, 12.8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Playful thick calligraphic brows + blush + glossy chibi eyes + mini mustache
        this.drawChibiBlush(ctx, -11.5 * s, 5.5 * s, 1.5 * s, s);
        this.drawChibiEyesPair(ctx, -1.2 * s, -3.5 * s, s, SK_PAL.gold, { isHit, brow: "fierce", scale: 0.94 });

        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-10.5 * s, 4.5 * s);
        ctx.quadraticCurveTo(-6 * s, 1.5 * s, -2.5 * s, 4.8 * s);
        ctx.quadraticCurveTo(1 * s, 1.5 * s, 5.5 * s, 4.5 * s);
        ctx.stroke();
      } else if (tier.key === "tanuki") {
        // CHIBI TANUKI TRICKSTER — 2-head-tall chibi raccoon-dog with striped tail, bandit mask & head leaf
        const stride = animOff ? 0 : Math.sin(this.time * 9.8) * 3 * s;

        // Big fluffy wagging striped Tanuki tail behind
        ctx.save();
        ctx.translate(10 * s, 10 * s);
        ctx.rotate(animOff ? -0.35 : -0.35 + Math.sin(this.time * 8) * 0.16);
        const tailPath = () => {
          ctx.beginPath();
          ctx.ellipse(10 * s, -2 * s, 14 * s, 8 * s, -0.2, 0, Math.PI * 2);
        };
        tailPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          tailPath();
          ctx.clip();
          ctx.fillStyle = "#3b2d5c";
          ctx.fillRect(4 * s, -12 * s, 4.5 * s, 22 * s);
          ctx.fillRect(14 * s, -12 * s, 5.5 * s, 22 * s);
          ctx.restore();
        }
        tailPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();
        ctx.restore();

        this.drawChibiFeet(ctx, s, stride, "#5c3419", "#d6a374");

        // Compact Chubby Tanuki Torso + Round Cream Tummy
        const torPath = () => {
          ctx.beginPath();
          ctx.roundRect(-10.5 * s, 2 * s, 20.5 * s, 16 * s, 8.5 * s);
        };
        torPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          torPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(1.5 * s, 1 * s, 11 * s, 18 * s);
          ctx.fillStyle = "#fef3c7";
          ctx.beginPath();
          ctx.ellipse(-2.5 * s, 11 * s, 7.5 * s, 6.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        torPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        this.drawChibiPaw(ctx, -11 * s, 10 * s, 3.4 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 10.5 * s, 10 * s, 3.4 * s, isHit ? "#ffffff" : tier.shade, s);

        // Fuzzy Round Tanuki Ears
        ctx.fillStyle = isHit ? "#ffffff" : tier.shade;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-11 * s, -22 * s, 5.2 * s, 0, Math.PI * 2);
        ctx.arc(9.5 * s, -22 * s, 5.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Oversized Round Chibi Tanuki Head (cy = -10 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -10 * s, 16 * s, 13.8 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, -6 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Rounded Purple-Indigo Bandit Eye Mask + Cream Muzzle
        if (!isHit) {
          ctx.fillStyle = "#3b2d5c";
          ctx.beginPath();
          ctx.roundRect(-13 * s, -15 * s, 21.5 * s, 9.5 * s, 4.8 * s);
          ctx.fill();
          ctx.fillStyle = "#fef3c7";
          ctx.beginPath();
          ctx.ellipse(-2.2 * s, -4 * s, 8.5 * s, 5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bouncy Green Transformation Leaf on Top
        ctx.save();
        ctx.translate(-1 * s, -24.5 * s);
        ctx.rotate(animOff ? -0.2 : -0.2 + Math.sin(this.time * 6) * 0.14);
        ctx.fillStyle = "#4ade80";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(2 * s, -2 * s, 8 * s, 3.8 * s, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Glossy Amber Chibi Eyes + Blush + Nose & :3 Smile
        this.drawChibiBlush(ctx, -11.2 * s, 6.2 * s, -4.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -10.5 * s, s, "#f59e0b", { isHit, brow: "none", scale: 0.96 });
        ctx.fillStyle = SK_PAL.ink;
        ctx.beginPath();
        ctx.arc(-2.5 * s, -5.8 * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fill();
        this.drawChibiMouth(ctx, -2.5 * s, -3.2 * s, s, "cat", isHit);
      } else if (tier.key === "kodama") {
        // CHIBI KODAMA PHANTOM — Extra-cute tilted pearly forest spirit with leaf sprout, starry dark eyes & wisps
        const floatBob = (animOff ? 0 : Math.sin(this.time * 5.2) * 3.5 * s) - 2 * s;
        ctx.translate(0, floatBob);

        // Orbiting cyan & sakura Hitodama spirit wisps
        [-1, 1].forEach((side, idx) => {
          const wy = (animOff ? 0 : Math.sin(this.time * 4.2 + idx * 2.5) * 5.5 * s) - 7 * s;
          const wx = side * 24 * s;
          ctx.fillStyle = idx === 0 ? SK_PAL.ice : SK_PAL.sakura;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(wx, wy - 7 * s);
          ctx.quadraticCurveTo(wx + 6 * s, wy + 1 * s, wx, wy + 5 * s);
          ctx.quadraticCurveTo(wx - 6 * s, wy + 1 * s, wx, wy - 7 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        this.drawChibiFeet(ctx, s, 0, "#cbd5e1", "#ffffff");

        // Stubby Pear-Shaped Chibi Body + Nub Paws
        const kodBody = () => {
          ctx.beginPath();
          ctx.moveTo(-9.5 * s, 17 * s);
          ctx.quadraticCurveTo(-9.5 * s, 1 * s, -5 * s, 0);
          ctx.lineTo(5 * s, 0);
          ctx.quadraticCurveTo(9.5 * s, 1 * s, 9.5 * s, 17 * s);
          ctx.quadraticCurveTo(0, 19.5 * s, -9.5 * s, 17 * s);
          ctx.closePath();
        };
        kodBody();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          kodBody();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(2 * s, -1 * s, 10 * s, 22 * s);
          ctx.restore();
        }
        kodBody();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        this.drawChibiPaw(ctx, -10.5 * s, 9 * s, 3.2 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 10.5 * s, 9 * s, 3.2 * s, isHit ? "#ffffff" : tier.shade, s);

        // Tilted Oversized Round Chibi Kodama Head (cy = -11 * s)
        const tilt = animOff ? -0.1 : Math.sin(this.time * 4.5) * 0.16;
        ctx.save();
        ctx.translate(0, -11 * s);
        ctx.rotate(tilt);

        // Tiny green leaf sprout on top
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(0, -14 * s);
        ctx.lineTo(0, -19.5 * s);
        ctx.stroke();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.ellipse(4 * s, -20.5 * s, 5 * s, 2.6 * s, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const kodHead = () => {
          ctx.beginPath();
          ctx.ellipse(0, 0, 16.5 * s, 14.5 * s, 0, 0, Math.PI * 2);
        };
        kodHead();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          kodHead();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(8.5 * s, 4 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        kodHead();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Pastel-Cyan Blush + Glossy Dark Mismatched Spirit Eyes + Tiny "o" Mouth
        this.drawChibiBlush(ctx, -11 * s, 5.5 * s, 3.5 * s, s, "#a5f3fc");
        if (isHit) {
          this.drawChibiEyesPair(ctx, -1 * s, -1.5 * s, s, SK_PAL.ink, { isHit: true, scale: 0.9 });
        } else {
          // Left & right mismatched glossy spirit eyes with crisp white star catchlights
          [
            { ex: -7.5 * s, ey: -2 * s, r: 3.6 * s },
            { ex: 3 * s, ey: -0.6 * s, r: 2.9 * s },
          ].forEach((se) => {
            ctx.fillStyle = SK_PAL.ink;
            ctx.beginPath();
            ctx.arc(se.ex, se.ey, se.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(se.ex - se.r * 0.35, se.ey - se.r * 0.35, se.r * 0.36, 0, Math.PI * 2);
            ctx.arc(se.ex + se.r * 0.25, se.ey + se.r * 0.32, se.r * 0.18, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        this.drawChibiMouth(ctx, -2.5 * s, 5.5 * s, s, "o", isHit);
        ctx.restore();
      } else if (tier.key === "gargoyle") {
        // CHIBI GALE TENGU — 2-head-tall chibi sky-warrior with fluffy wings, Tokin cap & feather fan
        const stride = animOff ? 0 : Math.sin(this.time * 10) * 3 * s;
        const wingFlap = animOff ? 0 : Math.sin(this.time * 9.5) * 6.5 * s;

        // Fluffy Rounded Cel-Shaded Tengu Wings behind
        [
          { dir: -1, x1: -7 * s, tipX: -34 * s, x2: -17 * s },
          { dir: 1, x1: 7 * s, tipX: 34 * s, x2: 17 * s },
        ].forEach((wg) => {
          ctx.fillStyle = isHit ? "#ffffff" : tier.shade;
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(wg.x1, 3 * s);
          ctx.quadraticCurveTo(wg.tipX * 0.75, -18 * s + wingFlap, wg.tipX, -4 * s + wingFlap);
          ctx.quadraticCurveTo(wg.tipX * 0.72, 10 * s + wingFlap * 0.4, wg.x2, 12 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        this.drawChibiFeet(ctx, s, stride, SK_PAL.ink, "#ff5fa8");

        // Compact Yamabushi Tunic + White Pom-Pom Sash
        const torPath = () => {
          ctx.beginPath();
          ctx.moveTo(-8 * s, 2.5 * s);
          ctx.lineTo(8 * s, 2.5 * s);
          ctx.lineTo(11 * s, 17 * s);
          ctx.lineTo(-11 * s, 17 * s);
          ctx.closePath();
        };
        torPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          torPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(0, 2 * s, 12 * s, 16 * s);
          ctx.restore();
        }
        torPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        // White pom-pom sash
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.6;
        [-4.5 * s, 0, 4.5 * s].forEach((px, i) => {
          ctx.beginPath();
          ctx.arc(px, (5.5 + i * 2) * s, 2.3 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Cute Leaf/Feather Fan held on left + Back Paw
        this.drawChibiPaw(ctx, 10.5 * s, 10 * s, 3.4 * s, isHit ? "#ffffff" : tier.shade, s);
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-20 * s, 6 * s, 8.5 * s, 6 * s, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        this.drawChibiPaw(ctx, -11.5 * s, 9 * s, 3.6 * s, isHit ? "#ffffff" : tier.body, s);

        // Oversized Round Chibi Tengu Head (cy = -10 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -10 * s, 15.5 * s, 13.8 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(9 * s, -5 * s, 12 * s, 13 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Spiky Indigo Anime Hair + Iconic Tiny Red & Gold Tokin Cap
        ctx.fillStyle = "#2c2463";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -13 * s, 14.2 * s, Math.PI * 1.0, Math.PI * 2.0);
        ctx.lineTo(10 * s, -13 * s);
        ctx.lineTo(5 * s, -17 * s);
        ctx.lineTo(0, -13.5 * s);
        ctx.lineTo(-5 * s, -17 * s);
        ctx.lineTo(-10 * s, -13 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = SK_PAL.sakura;
        ctx.beginPath();
        ctx.roundRect(-5.5 * s, -32 * s, 11 * s, 7.5 * s, 2.5 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = SK_PAL.gold;
        ctx.fillRect(-5.5 * s, -27 * s, 11 * s, 2.5 * s);

        // Glossy Gold Chibi Eyes + Blush + Cute Stylized Tengu Nose + Fang Grin
        this.drawChibiBlush(ctx, -10.5 * s, 6.2 * s, -4.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -10 * s, s, SK_PAL.gold, { isHit, brow: "fierce", scale: 0.96 });
        ctx.fillStyle = "#e11d48";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(-4.5 * s, -6.5 * s, 3.6 * s, 1.8 * s, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        this.drawChibiMouth(ctx, -2.5 * s, -2.8 * s, s, "fang", isHit);
      } else if (tier.key === "boss") {
        // CHIBI CRIMSON ONI (BOSS) — 2-head-tall mighty chibi Oni with big horns, spiky hair, tiger belt & Kanabo club
        const stride = animOff ? 0 : Math.sin(this.time * 8.5) * 2.6 * s;
        const capeWave = animOff ? 0 : Math.sin(this.time * 6.5) * 3 * s;

        // Flowing Dark-Ink Mini Cape behind
        ctx.fillStyle = "#2c2463";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(4 * s, 0);
        ctx.quadraticCurveTo(22 * s, 8 * s + capeWave, 25 * s, 19 * s + capeWave * 0.4);
        ctx.lineTo(5 * s, 18 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        this.drawChibiFeet(ctx, s, stride, SK_PAL.ink, SK_PAL.gold);

        // Compact Heroic Chibi Oni Torso + Tiger-Stripe Belt (Toragawa)
        const torPath = () => {
          ctx.beginPath();
          ctx.moveTo(-9.5 * s, 2 * s);
          ctx.lineTo(9.5 * s, 2 * s);
          ctx.lineTo(12 * s, 17 * s);
          ctx.lineTo(-12 * s, 17 * s);
          ctx.closePath();
        };
        torPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          torPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(0, 1 * s, 14 * s, 17 * s);
          // Gold & dark-ink tiger-stripe loincloth belt
          ctx.fillStyle = SK_PAL.gold;
          ctx.fillRect(-13 * s, 11 * s, 26 * s, 6.5 * s);
          ctx.fillStyle = SK_PAL.ink;
          ctx.fillRect(-8 * s, 11 * s, 2.5 * s, 6.5 * s);
          ctx.fillRect(-1 * s, 11 * s, 2.5 * s, 6.5 * s);
          ctx.fillRect(6 * s, 11 * s, 2.5 * s, 6.5 * s);
          ctx.restore();
        }
        torPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Spiky Gold Shoulder Pads
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-10 * s, 4 * s, 4.2 * s, 0, Math.PI * 2);
        ctx.arc(10 * s, 4 * s, 4.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Studded Iron Kanabo Club pointing left
        ctx.fillStyle = "#475569";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-11 * s, 10 * s);
        ctx.lineTo(-32 * s, 5 * s);
        ctx.lineTo(-31 * s, 12.5 * s);
        ctx.lineTo(-11 * s, 12.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = SK_PAL.gold;
        [-27 * s, -22 * s, -17 * s].forEach((sx) => {
          ctx.beginPath();
          ctx.arc(sx, 8.5 * s, 1.5 * s, 0, Math.PI * 2);
          ctx.fill();
        });
        this.drawChibiPaw(ctx, -12 * s, 10.5 * s, 3.8 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 11 * s, 10.5 * s, 3.6 * s, isHit ? "#ffffff" : tier.shade, s);

        // Two Big Curved Gold Oni Horns
        ctx.fillStyle = SK_PAL.gold;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        [
          { bx: -10 * s, tipX: -15 * s, tipY: -36 * s, cx: -5 * s },
          { bx: 8 * s, tipX: 15 * s, tipY: -36 * s, cx: 4 * s },
        ].forEach((hn) => {
          ctx.beginPath();
          ctx.moveTo(hn.bx, -21 * s);
          ctx.quadraticCurveTo(hn.tipX * 1.1, -30 * s, hn.tipX, hn.tipY);
          ctx.lineTo(hn.cx, -21 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Oversized Chibi Oni Head (cy = -11 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -11 * s, 16.5 * s, 14.2 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(10 * s, -6 * s, 13 * s, 14 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Wild Fluffy Crimson Spiky Hair Crest
        ctx.fillStyle = "#9f1239";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -14 * s, 15.2 * s, Math.PI * 1.0, Math.PI * 2.0);
        ctx.lineTo(11 * s, -15 * s);
        ctx.lineTo(6 * s, -19 * s);
        ctx.lineTo(0, -14 * s);
        ctx.lineTo(-6 * s, -19 * s);
        ctx.lineTo(-11 * s, -15 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Fierce Glossy Gold Chibi Eyes + Blush + Bold Fang Grin + Kira
        this.drawChibiBlush(ctx, -11.5 * s, 6.5 * s, -5.5 * s, s, "#fef08a");
        this.drawChibiEyesPair(ctx, -0.5 * s, -11 * s, s, SK_PAL.gold, { isHit, brow: "fierce" });
        this.drawChibiMouth(ctx, -2.5 * s, -3.5 * s, s, "fang", isHit);
        this.drawKira(ctx, -23 * s, -22 * s, 5.5 * s, SK_PAL.gold, SK_PAL.ink);
      } else if (tier.key === "boss_raijin") {
        // CHIBI RAIJIN SHOGUN (BOSS) — 2-head-tall chibi Thunder God with rotating 5-Taiko drum halo & lightning spear
        const stride = animOff ? 0 : Math.sin(this.time * 8.8) * 2.6 * s;
        const haloSpin = animOff ? 0 : this.time * 1.1;

        // Rotating Circular Halo of 5 Taiko Thunder Drums behind back
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(3 * s, -8 * s, 25 * s, 0, Math.PI * 2);
        ctx.stroke();
        for (let d = 0; d < 5; d++) {
          const ang = haloSpin + (d * Math.PI * 2) / 5 - Math.PI * 0.5;
          const dx = 3 * s + Math.cos(ang) * 25 * s;
          const dy = -8 * s + Math.sin(ang) * 25 * s;
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.arc(dx, dy, 5.8 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = SK_PAL.sakura;
          ctx.beginPath();
          ctx.arc(dx, dy, 2.2 * s, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing Royal Periwinkle Cape
        ctx.fillStyle = "#5a4fd8";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(4 * s, 0);
        ctx.lineTo(26 * s, 18.5 * s);
        ctx.lineTo(5 * s, 18.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        this.drawChibiFeet(ctx, s, stride, SK_PAL.ink, SK_PAL.periwinkle);

        // Compact Shogun Haori Torso + Periwinkle Chest Kira Emblem
        const torPath = () => {
          ctx.beginPath();
          ctx.moveTo(-9.5 * s, 2 * s);
          ctx.lineTo(9.5 * s, 2 * s);
          ctx.lineTo(12 * s, 17 * s);
          ctx.lineTo(-12 * s, 17 * s);
          ctx.closePath();
        };
        torPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          torPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.fillRect(0, 1 * s, 14 * s, 17 * s);
          ctx.restore();
        }
        torPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        this.drawKira(ctx, -1.5 * s, 10 * s, 4.8 * s, "#7368f7", SK_PAL.ink);

        // Jagged White-Gold Lightning Bolt pointing left + Chibi Paws
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-11 * s, 8 * s);
        ctx.lineTo(-32 * s, 2.5 * s);
        ctx.lineTo(-22 * s, 8.5 * s);
        ctx.lineTo(-29 * s, 13.5 * s);
        ctx.lineTo(-11 * s, 12 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        this.drawChibiPaw(ctx, -11.5 * s, 10 * s, 3.8 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, 11 * s, 10 * s, 3.6 * s, isHit ? "#ffffff" : tier.shade, s);

        // Oversized Round Chibi Raijin Head (cy = -11 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(0, -11 * s, 16.5 * s, 14.2 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(10 * s, -6 * s, 13 * s, 14 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Spiky Electric White-Gold Hair Crest + Twin Mini Horns
        ctx.fillStyle = "#fef9c3";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-14.5 * s, -16 * s);
        ctx.lineTo(-11 * s, -34 * s);
        ctx.lineTo(-3 * s, -24 * s);
        ctx.lineTo(4 * s, -35 * s);
        ctx.lineTo(13.5 * s, -16 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glossy Violet Chibi Eyes + Blush + Fang Grin
        this.drawChibiBlush(ctx, -11.5 * s, 6.5 * s, -5.5 * s, s);
        this.drawChibiEyesPair(ctx, -0.5 * s, -11 * s, s, "#7368f7", { isHit, brow: "fierce" });
        this.drawChibiMouth(ctx, -2.5 * s, -3.5 * s, s, "fang", isHit);
      } else {
        // CHIBI AZURE DRAGON (BOSS) — Plush Eastern chibi dragon with sakura mane ruff, antlers & celestial pearl
        const floatBob = (animOff ? 0 : Math.sin(this.time * 4.8) * 3.2 * s) - 2.5 * s;
        ctx.translate(0, floatBob);

        // Sakura Dorsal Fin Spikes on curved back
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        [
          { x: 10 * s, y: -11 * s, r: 0.35 },
          { x: 20 * s, y: -1 * s, r: 0.75 },
          { x: 22 * s, y: 11 * s, r: 1.15 },
        ].forEach((sp) => {
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.r);
          ctx.beginPath();
          ctx.moveTo(-3.8 * s, 0);
          ctx.lineTo(0, -8.5 * s);
          ctx.lineTo(4.2 * s, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Plump Curled S-Curve Chibi Dragon Body + Gold Belly Scales
        ctx.fillStyle = isHit ? "#ffffff" : tier.shade;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(8 * s, 7 * s, 13.5 * s, -Math.PI * 0.5, Math.PI * 0.92);
        ctx.lineTo(-10 * s, 20 * s);
        ctx.quadraticCurveTo(2 * s, 12 * s, 3 * s, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (!isHit) {
          ctx.fillStyle = "#fef08a";
          ctx.strokeStyle = SK_PAL.ink;
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          ctx.ellipse(7 * s, 14.5 * s, 9.5 * s, 4.8 * s, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Tiny Stubby Dragon Paws
        this.drawChibiPaw(ctx, -10.5 * s, 15.5 * s, 3.6 * s, isHit ? "#ffffff" : tier.body, s);
        this.drawChibiPaw(ctx, -3 * s, 17 * s, 3.4 * s, isHit ? "#ffffff" : tier.body, s);

        // Fluffy Sakura Neck Mane Ruff
        ctx.fillStyle = SK_PAL.sakura;
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(5 * s, 0, 10 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Branching Golden Dragon Antlers
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(0, -21 * s);
        ctx.lineTo(6 * s, -36 * s);
        ctx.lineTo(9 * s, -29 * s);
        ctx.lineTo(14 * s, -34 * s);
        ctx.lineTo(6 * s, -20 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Oversized Plush Chibi Dragon Head with Cute Rounded Snout (cy = -11 * s)
        const headPath = () => {
          ctx.beginPath();
          ctx.ellipse(-1 * s, -11 * s, 17.5 * s, 14 * s, 0, 0, Math.PI * 2);
        };
        headPath();
        ctx.fillStyle = isHit ? "#ffffff" : tier.body;
        ctx.fill();
        if (!isHit) {
          ctx.save();
          headPath();
          ctx.clip();
          ctx.fillStyle = tier.shade;
          ctx.beginPath();
          ctx.ellipse(10 * s, -6 * s, 13 * s, 14 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        headPath();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        // Cute Rounded Snout Puff + Undulating Gold Whisker
        ctx.fillStyle = isHit ? "#ffffff" : "#e0f2fe";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-15 * s, -7 * s, 6.5 * s, 4.8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-18 * s, -4 * s);
        ctx.quadraticCurveTo(-26 * s, 4 * s, -17 * s, 9 * s);
        ctx.stroke();

        // Glossy Gold Slit Chibi Dragon Eyes + Blush + Cute Tiny Fang
        this.drawChibiBlush(ctx, -12.5 * s, 4.5 * s, -4.5 * s, s);
        this.drawChibiEyesPair(ctx, -2.5 * s, -11.5 * s, s, SK_PAL.gold, { isHit, slit: true, brow: "fierce" });
        this.drawChibiMouth(ctx, -11 * s, -3 * s, s, "fang", isHit);

        // Orbiting Celestial Pearl Orb in front
        const orbY = (animOff ? 0 : Math.cos(this.time * 5.2) * 3 * s) - 16 * s;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(-28 * s, orbY, 5.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = SK_PAL.sakura;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(-28 * s, orbY, 7.6 * s, 0, Math.PI * 1.4);
        ctx.stroke();
      }

      // Geometric Faceted Cel Ice Prism if Frozen!
      if (isFrozenState) {
        const prism = () => {
          ctx.beginPath();
          ctx.moveTo(-26 * s, 22 * s);
          ctx.lineTo(-30 * s, -16 * s);
          ctx.lineTo(-10 * s, -34 * s);
          ctx.lineTo(14 * s, -32 * s);
          ctx.lineTo(30 * s, -12 * s);
          ctx.lineTo(26 * s, 22 * s);
          ctx.closePath();
        };
        prism();
        ctx.fillStyle = "rgba(224, 242, 254, 0.72)";
        ctx.fill();
        ctx.save();
        prism();
        ctx.clip();
        ctx.fillStyle = "rgba(56, 189, 248, 0.38)";
        ctx.beginPath();
        ctx.moveTo(4 * s, -34 * s);
        ctx.lineTo(32 * s, -12 * s);
        ctx.lineTo(28 * s, 24 * s);
        ctx.lineTo(0, 24 * s);
        ctx.closePath();
        ctx.fill();
        // Diagonal white specular slash
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-18 * s, -22 * s);
        ctx.lineTo(-6 * s, 12 * s);
        ctx.stroke();
        ctx.restore();

        prism();
        ctx.strokeStyle = SK_PAL.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        this.drawKira(ctx, -18 * s, -26 * s, 7 * s, "#ffffff", SK_PAL.ink);
      }

      ctx.restore();
    },
  };

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  const state = {
    initialized: false,
    screen: "lobby",
    useDemo: false,
    selectedTopicIds: new Set(),
    hasAutoSelectedOnce: false,
    statusFilter: "all",
    bestiaryFilter: "all",
    gameMode: "mixed", // 'mixed' | 'vi-en' | 'en-vi' | 'listen'
    listenSubMode: "listen-mixed", // 'listen-mixed' | 'listen-vi' | 'listen-en'
    timePerQuestion: 25,
    questionCount: "all",
    ignorePunctuation: true,
    autoTts: true,

    // Active round state
    allPoolItems: [],
    queue: [],
    currentChoices: [],
    currentIndex: 0,
    hearts: MAX_HEARTS,
    shieldCount: 0,
    freezeCharges: 1,
    freezeRemainingMs: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    hintLevel: 0,
    lastMatchedWordCount: 0,
    phase: "idle", // 'idle' | 'answering' | 'feedback' | 'advancing'
    results: [],
    timerInterval: null,
    questionStartTime: 0,
    lastFrameTime: 0,
    timeLeftMs: 0,
    lastTickSecond: -1,
    animTimers: [],
  };

  let el = {};

  function cacheDom() {
    el = {
      lobbyScreen: document.getElementById("game-lobby-screen"),
      playScreen: document.getElementById("game-play-screen"),
      resultScreen: document.getElementById("game-result-screen"),

      lobbyHighscore: document.getElementById("game-lobby-highscore"),
      bestiarySection: document.getElementById("game-bestiary-section"),
      bestiaryGrid: document.getElementById("game-bestiary-grid"),
      bestiaryFilter: document.getElementById("game-bestiary-filter"),
      bestiaryJumpBtn: document.getElementById("game-bestiary-jump-btn"),
      bestiaryTotalPill: document.getElementById("game-bestiary-total-pill"),
      lobbySfxToggle: document.getElementById("game-lobby-sfx-toggle"),
      playSfxToggle: document.getElementById("game-play-sfx-toggle"),

      selectAllBtn: document.getElementById("game-select-all-topics"),
      clearTopicsBtn: document.getElementById("game-clear-topics"),
      statusFilterGroup: document.getElementById("game-status-filter"),
      demoBanner: document.getElementById("game-demo-banner"),
      exitDemoBtn: document.getElementById("game-exit-demo-btn"),
      topicGrid: document.getElementById("game-topic-grid"),
      emptyTopics: document.getElementById("game-empty-topics"),
      gotoTopicsBtn: document.getElementById("game-goto-topics-btn"),
      useDemoBtn: document.getElementById("game-use-demo-btn"),

      modePills: document.getElementById("game-mode-pills"),
      listenSubModeGroup: document.getElementById("game-listen-submode-group"),
      listenSubModePills: document.getElementById("game-listen-submode-pills"),
      difficultyPills: document.getElementById("game-difficulty-pills"),
      countPills: document.getElementById("game-count-pills"),
      ignorePunctCheck: document.getElementById("game-ignore-punct"),
      autoTtsCheck: document.getElementById("game-auto-tts"),
      selectedTopicsCount: document.getElementById("game-selected-topics-count"),
      availableSentencesCount: document.getElementById("game-available-sentences-count"),
      availableSentencesLabel: document.getElementById("game-available-sentences-label"),
      startBtn: document.getElementById("game-start-btn"),

      // Gameplay HUD
      quitBtn: document.getElementById("game-quit-btn"),
      progressPill: document.getElementById("game-progress-pill"),
      topicDot: document.getElementById("game-current-topic-dot"),
      topicName: document.getElementById("game-current-topic-name"),
      healthWidget: document.getElementById("game-health-widget"),
      heartsRow: document.getElementById("game-hearts-row"),
      hpBarFill: document.getElementById("game-hp-bar-fill"),
      hpLabel: document.getElementById("game-hp-label"),
      shieldChip: document.getElementById("game-shield-chip"),
      shieldVal: document.getElementById("game-shield-val"),
      streakChip: document.getElementById("game-streak-chip"),
      streakVal: document.getElementById("game-streak-val"),
      scoreVal: document.getElementById("game-score-val"),

      // Canvas Arena
      arena: document.getElementById("game-arena"),
      canvas: document.getElementById("game-canvas"),
      hitFlash: document.getElementById("game-hit-flash"),
      arenaBanner: document.getElementById("game-arena-banner"),
      screenVignette: document.getElementById("game-screen-vignette"),
      monsterName: document.getElementById("canvas-monster-name"),
      weaponBadge: document.getElementById("canvas-weapon-badge"),
      weaponName: document.getElementById("canvas-weapon-name"),

      // Timer
      timerFill: document.getElementById("game-timer-fill"),
      timerReadout: document.getElementById("game-timer-readout"),
      timerText: document.getElementById("game-timer-text"),

      // Prompt & Live Charge
      promptCard: document.getElementById("game-prompt-card"),
      targetCard: document.getElementById("monster-target-card"),
      targetEyebrow: document.getElementById("target-card-eyebrow"),
      cloudListenBtn: document.getElementById("target-cloud-listen-btn"),
      listenPromptBox: document.getElementById("game-listen-prompt"),
      listenPromptBtn: document.getElementById("game-listen-prompt-btn"),
      listenPromptHint: document.getElementById("game-listen-prompt-hint"),
      liveTyped: document.getElementById("monster-live-typed"),
      chargeMeter: document.getElementById("game-charge-meter"),
      chargeLabel: document.getElementById("game-charge-label"),
      chargeFill: document.getElementById("game-charge-fill"),
      viSentence: document.getElementById("game-vi-sentence"),
      quickCorrectBar: document.getElementById("game-quick-correct-bar"),
      quickCorrectText: document.getElementById("game-quick-correct-text"),
      quickCorrectEn: document.getElementById("game-quick-correct-en"),
      hintBox: document.getElementById("game-hint-box"),
      hintText: document.getElementById("game-hint-text"),
      answerForm: document.getElementById("game-answer-form"),
      enInput: document.getElementById("game-en-input"),
      freezeBtn: document.getElementById("game-freeze-btn"),
      freezeCount: document.getElementById("game-freeze-count"),
      hintBtn: document.getElementById("game-hint-btn"),
      skipBtn: document.getElementById("game-skip-btn"),
      submitBtn: document.getElementById("game-submit-btn"),
      choicePanel: document.getElementById("game-choice-panel"),
      choiceGrid: document.getElementById("game-choice-grid"),
      choiceFreezeBtn: document.getElementById("game-choice-freeze-btn"),
      choiceFreezeCount: document.getElementById("game-choice-freeze-count"),
      choiceSkipBtn: document.getElementById("game-choice-skip-btn"),

      // Feedback
      feedbackPanel: document.getElementById("game-feedback-panel"),
      feedbackBanner: document.getElementById("game-feedback-banner"),
      feedbackIconWrap: document.getElementById("game-feedback-icon-wrap"),
      feedbackTitle: document.getElementById("game-feedback-title"),
      feedbackDelta: document.getElementById("game-feedback-delta"),
      diffSection: document.getElementById("game-diff-section"),
      diffOutput: document.getElementById("game-diff-output"),
      correctText: document.getElementById("game-correct-text"),
      correctLinking: document.getElementById("game-correct-linking"),
      listenBtn: document.getElementById("game-listen-btn"),
      nextBtn: document.getElementById("game-next-btn"),
      nextBtnLabel: document.getElementById("game-next-btn-label"),

      // Result screen
      resultHero: document.getElementById("game-result-hero"),
      resultIcon: document.getElementById("game-result-icon"),
      newRecordBadge: document.getElementById("game-new-record-badge"),
      resultTitle: document.getElementById("game-result-title"),
      resultSubtitle: document.getElementById("game-result-subtitle"),
      resScore: document.getElementById("res-score"),
      resAccuracy: document.getElementById("res-accuracy"),
      resHearts: document.getElementById("res-hearts"),
      resStreak: document.getElementById("res-streak"),
      replayBtn: document.getElementById("game-replay-btn"),
      retryMissedBtn: document.getElementById("game-retry-missed-btn"),
      retryMissedLabel: document.getElementById("game-retry-missed-label"),
      backLobbyBtn: document.getElementById("game-back-lobby-btn"),
      reviewList: document.getElementById("game-review-list"),
    };
  }

  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    if (typeof escapeHTMLElements === "function") return escapeHTMLElements(str);
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanEnglish(raw) {
    if (!raw) return "";
    return String(raw)
      .replace(/\|+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeText(str, ignorePunct) {
    let s = cleanEnglish(str)
      .replace(/[’‘`]/g, "'")
      .replace(/[“”]/g, '"')
      .toLowerCase();
    if (ignorePunct) {
      s = s.replace(/[.,?!;:"()\[\]{}\-—–…/\\]/g, " ");
      s = s.replace(/(^|\s)'+|'+(\s|$)/g, " ");
    }
    return s.replace(/\s+/g, " ").trim();
  }

  function tokenizeWords(str, ignorePunct) {
    const norm = normalizeText(str, ignorePunct);
    return norm ? norm.split(" ") : [];
  }

  function buildWordDiffHtml(userRaw, expectedRaw, ignorePunct) {
    const userTokens = tokenizeWords(userRaw, ignorePunct);
    const expTokens = tokenizeWords(expectedRaw, ignorePunct);

    if (userTokens.length === 0) {
      return '<span class="diff-word diff-wrong">(No answer entered)</span>';
    }

    const m = userTokens.length;
    const n = expTokens.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (userTokens[i] === expTokens[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    const parts = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (userTokens[i] === expTokens[j]) {
        parts.push(`<span class="diff-word diff-ok">${escapeHtml(userTokens[i])}</span>`);
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        parts.push(`<span class="diff-word diff-wrong">${escapeHtml(userTokens[i])}</span>`);
        i++;
      } else {
        parts.push(`<span class="diff-word diff-missing">${escapeHtml(expTokens[j])}</span>`);
        j++;
      }
    }
    while (i < m) {
      parts.push(`<span class="diff-word diff-wrong">${escapeHtml(userTokens[i])}</span>`);
      i++;
    }
    while (j < n) {
      parts.push(`<span class="diff-word diff-missing">${escapeHtml(expTokens[j])}</span>`);
      j++;
    }

    return parts.join(" ");
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getHighScore() {
    const val = parseInt(localStorage.getItem(HIGHSCORE_KEY) || "0", 10);
    return Number.isFinite(val) ? val : 0;
  }

  function saveHighScore(score) {
    const prev = getHighScore();
    if (score > prev) {
      localStorage.setItem(HIGHSCORE_KEY, String(score));
      return true;
    }
    return false;
  }

  function getActiveTopicSource() {
    if (state.useDemo) return DEMO_TOPICS;
    if (typeof topics !== "undefined" && Array.isArray(topics)) return topics;
    return [];
  }

  function getFilteredSentencesForTopic(topic) {
    const list = Array.isArray(topic.sentences) ? topic.sentences : [];
    return list.filter((s) => {
      const hasEn = cleanEnglish(s.sentence).length > 0;
      const hasVi = String(s.translation || "").trim().length > 0;
      if (!hasEn || !hasVi) return false;
      if (state.statusFilter === "learned") return Boolean(s.learned);
      if (state.statusFilter === "unlearned") return !s.learned;
      return true;
    });
  }

  function getSelectedSentencePool() {
    const source = getActiveTopicSource();
    const pool = [];
    source.forEach((t) => {
      if (!state.selectedTopicIds.has(String(t.id))) return;
      getFilteredSentencesForTopic(t).forEach((s) => {
        pool.push({
          id: s.id,
          sentence: cleanEnglish(s.sentence),
          rawSentence: s.sentence,
          translation: String(s.translation || "").trim(),
          linkingNote: s.linkingNote || "",
          topicId: String(t.id),
          topicName: t.name || "Untitled Topic",
          topicColor: t.color || "#4f46e5",
        });
      });
    });
    return pool;
  }

  function clearAnimTimers() {
    state.animTimers.forEach((id) => clearTimeout(id));
    state.animTimers = [];
  }

  function scheduleAnim(fn, ms) {
    const id = setTimeout(fn, ms);
    state.animTimers.push(id);
    return id;
  }

  function speakSentenceText(text, btnEl = null) {
    const cleaned = cleanEnglish(text);
    if (!cleaned) return;
    if (typeof speakEnglish === "function") {
      speakEnglish(cleaned, btnEl);
    }
  }

  function pickMonsterTier(index, total) {
    const waveNum = index + 1;
    const bossInterval = Math.floor(total / 3);

    if (bossInterval >= 2) {
      if (waveNum % bossInterval === 0) {
        const bossSlot = Math.floor(waveNum / bossInterval) - 1;
        return BOSS_MONSTER_TIERS[bossSlot % BOSS_MONSTER_TIERS.length];
      }
      const nonBossIndex = index - Math.floor(index / bossInterval);
      return REGULAR_MONSTER_TIERS[nonBossIndex % REGULAR_MONSTER_TIERS.length];
    }

    // Fallback for very short runs (total = 3..5 where floor(total/3) === 1):
    // avoid making every single wave a boss; place 1 boss on the final wave.
    if (total >= 3 && index === total - 1) {
      return BOSS_MONSTER_TIERS[0];
    }
    return REGULAR_MONSTER_TIERS[index % REGULAR_MONSTER_TIERS.length];
  }

  function buildVietnameseChoices(targetItem) {
    const correctText = String(targetItem.translation || "").trim();
    const seen = new Set([correctText.toLowerCase()]);
    const distractors = [];

    const collectFromList = (list) => {
      const shuffled = shuffleArray(list);
      for (const s of shuffled) {
        if (distractors.length >= 2) break;
        const txt = String(s.translation || "").trim();
        if (!txt) continue;
        const key = txt.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          distractors.push(txt);
        }
      }
    };

    // 1. Prefer distractors from the active selected topic pool
    collectFromList(state.allPoolItems);

    // 2. Fallback: pull from all topics in user's Topic Hub
    if (distractors.length < 2) {
      const allSents = [];
      getActiveTopicSource().forEach((t) => {
        if (Array.isArray(t.sentences)) allSents.push(...t.sentences);
      });
      collectFromList(allSents);
    }

    // 3. Final fallback: built-in demo sentences so we always have 3 distinct options
    if (distractors.length < 2) {
      const demoSents = [];
      DEMO_TOPICS.forEach((t) => demoSents.push(...t.sentences));
      collectFromList(demoSents);
    }

    const choices = [
      { text: correctText, isCorrect: true },
      ...distractors.slice(0, 2).map((txt) => ({ text: txt, isCorrect: false })),
    ];
    return shuffleArray(choices);
  }

  function showArenaBanner(text, good = true) {
    if (!el.arenaBanner) return;
    el.arenaBanner.className = "game-arena-banner";
    void el.arenaBanner.offsetWidth;
    el.arenaBanner.textContent = text;
    el.arenaBanner.classList.add(good ? "show-hit-good" : "show-hit-bad");
  }

  // --------------------------------------------------------------------------
  // UI RENDERING: LOBBY
  // --------------------------------------------------------------------------
  function updateSfxButtons() {
    const muted = GameSFX.muted;
    const iconName = muted ? "volume-x" : "volume-2";

    if (el.lobbySfxToggle) {
      el.lobbySfxToggle.classList.toggle("muted", muted);
      el.lobbySfxToggle.innerHTML = `<i data-lucide="${iconName}"></i><span>${muted ? "Muted" : "Sound"}</span>`;
    }
    if (el.playSfxToggle) {
      el.playSfxToggle.innerHTML = `<i data-lucide="${iconName}"></i>`;
      el.playSfxToggle.title = muted ? "Unmute Sound Effects" : "Mute Sound Effects";
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderLobby() {
    if (!el.topicGrid) return;
    if (el.lobbyHighscore) el.lobbyHighscore.textContent = getHighScore();

    const source = getActiveTopicSource();
    const totalRawSentences = source.reduce((acc, t) => {
      const valid = (t.sentences || []).filter(
        (s) => cleanEnglish(s.sentence).length > 0 && String(s.translation || "").trim().length > 0
      );
      return acc + valid.length;
    }, 0);

    if (el.demoBanner) el.demoBanner.style.display = state.useDemo ? "flex" : "none";

    if (totalRawSentences === 0) {
      el.topicGrid.innerHTML = "";
      el.topicGrid.style.display = "none";
      if (el.emptyTopics) el.emptyTopics.style.display = "flex";
      state.selectedTopicIds.clear();
      updateLobbySummary();
      renderMonsterCatalog();
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    if (el.emptyTopics) el.emptyTopics.style.display = "none";
    el.topicGrid.style.display = "grid";

    const validIds = new Set(source.map((t) => String(t.id)));
    for (const id of Array.from(state.selectedTopicIds)) {
      if (!validIds.has(id)) state.selectedTopicIds.delete(id);
    }

    if (!state.hasAutoSelectedOnce && state.selectedTopicIds.size === 0) {
      source.forEach((t) => {
        if (getFilteredSentencesForTopic(t).length > 0) {
          state.selectedTopicIds.add(String(t.id));
        }
      });
      state.hasAutoSelectedOnce = true;
    }

    el.topicGrid.innerHTML = source
      .map((t) => {
        const count = getFilteredSentencesForTopic(t).length;
        const isDisabled = count === 0;
        const isSelected = !isDisabled && state.selectedTopicIds.has(String(t.id));
        if (isDisabled) state.selectedTopicIds.delete(String(t.id));

        const color = escapeHtml(t.color || "#4f46e5");
        const icon = escapeHtml(t.icon || "folder");
        return `
          <div
            class="game-topic-card ${isSelected ? "selected" : ""} ${isDisabled ? "disabled" : ""}"
            data-topic-id="${escapeHtml(t.id)}"
            ${isDisabled ? 'aria-disabled="true"' : ""}
          >
            <div class="game-topic-icon" style="background: ${color}">
              <i data-lucide="${icon}"></i>
            </div>
            <div class="game-topic-info">
              <div class="game-topic-name" title="${escapeHtml(t.name)}">${escapeHtml(t.name)}</div>
              <div class="game-topic-count">${count} ${count === 1 ? "sentence" : "sentences"}</div>
            </div>
            <sakuga-checkbox
              class="game-topic-sakuga-check"
              data-topic-id="${escapeHtml(t.id)}"
              ${isSelected ? "checked" : ""}
              ${isDisabled ? "disabled" : ""}
            ></sakuga-checkbox>
          </div>
        `;
      })
      .join("");

    updateLobbySummary();
    renderMonsterCatalog();
    if (window.lucide) window.lucide.createIcons();
  }

  function renderMonsterCatalog() {
    if (el.bestiaryTotalPill) el.bestiaryTotalPill.textContent = MONSTER_TIERS.length;
    if (!el.bestiaryGrid) return;

    const filter = state.bestiaryFilter || "all";
    const list = MONSTER_TIERS.filter((t) =>
      filter === "boss" ? Boolean(t.isBoss) : filter === "regular" ? !t.isBoss : true
    );

    el.bestiaryGrid.innerHTML = list
      .map((tier) => {
        const orderNum = String(MONSTER_TIERS.indexOf(tier) + 1).padStart(2, "0");
        const cleanName = tier.name.replace(/\s*\(BOSS\)$/i, "");
        const roleLabel = tier.isBoss ? "BOSS" : "YOKAI";
        const metaText = tier.isBoss ? "Boss · Every ⌊Total/3⌋ waves" : `Regular · ${tier.speedMult.toFixed(2)}×`;
        return `
          <article class="bestiary-card ${tier.isBoss ? "is-boss" : ""}">
            <div class="bestiary-preview-wrap">
              <span class="bestiary-order-num">#${orderNum}</span>
              <span class="bestiary-tier-pill">${roleLabel}</span>
              <canvas class="bestiary-canvas" width="136" height="104" data-monster-key="${escapeHtml(tier.key)}" aria-label="${escapeHtml(cleanName)}"></canvas>
            </div>
            <div class="bestiary-card-body">
              <div class="bestiary-name">${escapeHtml(cleanName)}</div>
              <div class="bestiary-desc">${escapeHtml(tier.desc || "")}</div>
              <div class="bestiary-meta">${metaText}</div>
            </div>
          </article>
        `;
      })
      .join("");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.bestiaryGrid.querySelectorAll(".bestiary-canvas").forEach((cvs) => {
      const key = cvs.getAttribute("data-monster-key");
      const tier = MONSTER_TIERS.find((t) => t.key === key);
      if (!tier || !cvs.getContext) return;
      const cssW = 136;
      const cssH = 104;
      cvs.width = Math.round(cssW * dpr);
      cvs.height = Math.round(cssH * dpr);
      const pCtx = cvs.getContext("2d");
      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const previewScale = tier.isBoss ? 1.12 : 1.24;
      const centerX = cssW * 0.5;
      const centerY = 60;
      const groundY = centerY + 23 * previewScale;

      pCtx.fillStyle = "#e8e4ff";
      pCtx.fillRect(0, groundY, cssW, cssH - groundY);
      pCtx.strokeStyle = SK_PAL.ink;
      pCtx.lineWidth = 2;
      pCtx.beginPath();
      pCtx.moveTo(0, groundY);
      pCtx.lineTo(cssW, groundY);
      pCtx.stroke();

      WaveCanvas.drawMonster(pCtx, centerX, centerY, tier, previewScale);
    });
  }

  function updateLobbySummary() {
    const pool = getSelectedSentencePool();
    const isListenMode = state.gameMode === "listen";
    if (el.listenSubModeGroup) {
      el.listenSubModeGroup.style.display = isListenMode ? "flex" : "none";
    }
    const waveMult =
      state.gameMode === "mixed"
        ? 4
        : isListenMode && state.listenSubMode === "listen-mixed"
          ? 2
          : 1;
    const chosenCount =
      state.questionCount === "all" ? pool.length : Math.min(state.questionCount, pool.length);
    const totalWaves = chosenCount * waveMult;
    if (el.selectedTopicsCount) el.selectedTopicsCount.textContent = state.selectedTopicIds.size;
    if (el.availableSentencesCount) el.availableSentencesCount.textContent = totalWaves;
    if (el.availableSentencesLabel) {
      el.availableSentencesLabel.textContent = waveMult > 1 ? `Waves (${waveMult}×)` : "Waves";
    }
    if (el.startBtn) el.startBtn.disabled = pool.length === 0;
  }

  function showScreen(screenName) {
    state.screen = screenName;
    if (el.lobbyScreen) el.lobbyScreen.style.display = screenName === "lobby" ? "flex" : "none";
    if (el.playScreen) el.playScreen.style.display = screenName === "play" ? "flex" : "none";
    if (el.resultScreen) el.resultScreen.style.display = screenName === "result" ? "flex" : "none";
    const mainContent = document.querySelector(".main-content");
    if (mainContent) mainContent.scrollTop = 0;
    if (screenName === "play") {
      WaveCanvas.init(el.canvas);
      WaveCanvas.startLoop();
    } else {
      WaveCanvas.stopLoop();
    }
    if (window.lucide) window.lucide.createIcons();
  }

  // --------------------------------------------------------------------------
  // GAMEPLAY ENGINE
  // --------------------------------------------------------------------------
  function startGame(customPool = null) {
    const pool = Array.isArray(customPool) && customPool.length > 0 ? customPool : getSelectedSentencePool();
    if (pool.length === 0) {
      if (typeof showToastNotification === "function") {
        showToastNotification("Please select at least 1 topic with sentences to start!", "error");
      }
      return;
    }

    stopTimer();
    clearAnimTimers();

    // Deduplicate by sentence id (e.g. if retrying a sentence missed in both directions)
    const uniqueMap = new Map();
    pool.forEach((item) => {
      const key = String(item.id || item.sentence);
      if (!uniqueMap.has(key)) uniqueMap.set(key, item);
    });
    const uniquePool = Array.from(uniqueMap.values());

    const shuffled = shuffleArray(uniquePool);
    const limit = state.questionCount === "all" ? shuffled.length : Math.min(state.questionCount, shuffled.length);
    const chosenSentences = shuffled.slice(0, limit);

    state.allPoolItems = uniquePool.slice();

    // Build wave queue across Mixed (4x), VI->EN, EN->VI, and Audio-only Listen modes
    let builtQueue = [];
    if (state.gameMode === "vi-en") {
      builtQueue = chosenSentences.map((item) => ({ ...item, direction: "vi-en" }));
    } else if (state.gameMode === "en-vi") {
      builtQueue = chosenSentences.map((item) => ({ ...item, direction: "en-vi" }));
    } else if (state.gameMode === "listen") {
      if (state.listenSubMode === "listen-vi") {
        builtQueue = chosenSentences.map((item) => ({ ...item, direction: "listen-vi" }));
      } else if (state.listenSubMode === "listen-en") {
        builtQueue = chosenSentences.map((item) => ({ ...item, direction: "listen-en" }));
      } else {
        chosenSentences.forEach((item) => {
          builtQueue.push({ ...item, direction: "listen-vi" });
          builtQueue.push({ ...item, direction: "listen-en" });
        });
      }
    } else {
      chosenSentences.forEach((item) => {
        builtQueue.push({ ...item, direction: "vi-en" });
        builtQueue.push({ ...item, direction: "en-vi" });
        builtQueue.push({ ...item, direction: "listen-vi" });
        builtQueue.push({ ...item, direction: "listen-en" });
      });
    }

    if (builtQueue.length > chosenSentences.length) {
      builtQueue = shuffleArray(builtQueue);
      // Avoid placing the exact same sentence back-to-back when possible
      for (let i = 1; i < builtQueue.length; i++) {
        if (builtQueue[i].id === builtQueue[i - 1].id) {
          const swapIdx = builtQueue.findIndex(
            (cand, idx) =>
              idx > i &&
              cand.id !== builtQueue[i - 1].id &&
              (idx + 1 >= builtQueue.length || builtQueue[i].id !== builtQueue[idx + 1].id)
          );
          if (swapIdx !== -1) {
            [builtQueue[i], builtQueue[swapIdx]] = [builtQueue[swapIdx], builtQueue[i]];
          }
        }
      }
    }

    state.queue = builtQueue;
    state.currentChoices = [];
    state.currentIndex = 0;
    state.hearts = MAX_HEARTS;
    state.shieldCount = 0;
    state.freezeCharges = 1;
    state.freezeRemainingMs = 0;
    state.score = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.results = [];
    state.phase = "answering";

    showScreen("play");
    resetHeartsUI();
    updateHudStats();
    loadCurrentQuestion();
  }

  function resetHeartsUI() {
    if (!el.heartsRow) return;
    el.heartsRow.querySelectorAll(".game-heart").forEach((heart) => {
      heart.classList.remove("lost", "breaking");
      heart.classList.add("alive");
    });
    if (el.hpBarFill) el.hpBarFill.style.width = "100%";
    if (el.hpLabel) el.hpLabel.textContent = `${MAX_HEARTS} / ${MAX_HEARTS} HP`;
  }

  function updateHudStats() {
    if (el.scoreVal) el.scoreVal.textContent = state.score;
    if (el.streakVal) el.streakVal.textContent = state.streak;
    if (el.shieldVal) el.shieldVal.textContent = state.shieldCount;
    if (el.shieldChip) el.shieldChip.classList.toggle("active", state.shieldCount > 0);
    if (el.freezeCount) el.freezeCount.textContent = state.freezeCharges;
    if (el.choiceFreezeCount) el.choiceFreezeCount.textContent = state.freezeCharges;
    const freezeDisabled = state.phase !== "answering" || state.freezeCharges <= 0 || state.freezeRemainingMs > 0;
    if (el.freezeBtn) {
      el.freezeBtn.disabled = freezeDisabled;
      el.freezeBtn.classList.toggle("is-frozen", state.freezeRemainingMs > 0);
    }
    if (el.choiceFreezeBtn) {
      el.choiceFreezeBtn.disabled = freezeDisabled;
      el.choiceFreezeBtn.classList.toggle("is-frozen", state.freezeRemainingMs > 0);
    }
    if (el.progressPill) {
      el.progressPill.textContent = `Wave ${Math.min(state.currentIndex + 1, state.queue.length)} / ${state.queue.length}`;
    }
    WaveCanvas.hasShield = state.shieldCount > 0;
    const weaponTitle = WaveCanvas.updateWeaponByStreak(state.streak);
    if (el.weaponName) el.weaponName.textContent = weaponTitle;
    if (el.weaponBadge) {
      el.weaponBadge.classList.remove("skill-lv-1", "skill-lv-2", "skill-lv-3", "skill-lv-4", "skill-lv-5");
      el.weaponBadge.classList.add(`skill-lv-${WaveCanvas.weaponLevel || 1}`);
    }
  }

  function updateChargeMeter(ratio) {
    const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
    WaveCanvas.chargeRatio = Math.max(0, Math.min(1, ratio));
    if (el.chargeFill) el.chargeFill.style.width = `${pct}%`;
    if (el.chargeLabel) el.chargeLabel.textContent = `${pct}%`;
    if (el.chargeMeter) {
      el.chargeMeter.classList.toggle("charged", pct > 0 && pct < 100);
      el.chargeMeter.classList.toggle("full", pct >= 100);
    }
    if (el.targetCard) {
      el.targetCard.classList.toggle("is-charged", pct > 0);
    }
  }

  function syncFloatingTargetCard() {
    if (!el.targetCard) return;
    const shouldHide = state.phase !== "answering" || !WaveCanvas.monsterAlive;
    el.targetCard.classList.toggle("is-hidden", shouldHide);
    if (shouldHide) return;

    el.targetCard.classList.toggle("is-danger", WaveCanvas.isDanger && !WaveCanvas.isFrozen);
    el.targetCard.classList.toggle("is-frozen", WaveCanvas.isFrozen);
  }

  function loadCurrentQuestion() {
    const item = state.queue[state.currentIndex];
    if (!item) {
      finishGame(true);
      return;
    }

    state.phase = "answering";
    state.hintLevel = 0;
    state.lastMatchedWordCount = 0;
    state.freezeRemainingMs = 0;
    clearAnimTimers();

    const tier = pickMonsterTier(state.currentIndex, state.queue.length);
    WaveCanvas.resetForWave(tier, state.streak, state.shieldCount > 0);
    if (el.monsterName) el.monsterName.textContent = tier.name;
    if (tier.isBoss && window.SakugaAppFX) {
      scheduleAnim(() => window.SakugaAppFX.gameBossIntro(el.arena), 120);
    }

    if (el.arena) el.arena.classList.remove("arena-shake");
    if (el.hitFlash) el.hitFlash.classList.remove("active");
    if (el.screenVignette) el.screenVignette.classList.remove("active");
    if (el.arenaBanner) {
      el.arenaBanner.className = "game-arena-banner";
      el.arenaBanner.textContent = "";
    }

    updateHudStats();
    updateChargeMeter(0);

    if (el.topicName) el.topicName.textContent = item.topicName;
    if (el.topicDot) el.topicDot.style.background = item.topicColor || "#4f46e5";

    const isChoiceWave = item.direction === "en-vi" || item.direction === "listen-vi";
    const isListenWave = item.direction === "listen-vi" || item.direction === "listen-en";
    if (el.targetEyebrow) {
      el.targetEyebrow.textContent =
        item.direction === "listen-vi"
          ? "LISTEN · EN → VI"
          : item.direction === "listen-en"
            ? "LISTEN · EN → EN"
            : item.direction === "en-vi"
              ? "TARGET · EN → VI"
              : "TARGET · VI → EN";
    }
    if (isListenWave) {
      if (el.viSentence) {
        el.viSentence.style.display = "none";
        el.viSentence.textContent = "";
      }
      if (el.listenPromptBox) el.listenPromptBox.style.display = "flex";
      if (el.listenPromptHint) {
        const isNarrow = typeof window !== "undefined" && window.innerWidth <= 640;
        el.listenPromptHint.textContent = isChoiceWave
          ? isNarrow
            ? "Listen & choose VI"
            : "Listen & choose the right Vietnamese sentence (Press R to replay)"
          : isNarrow
            ? "Listen & type EN"
            : "Listen & type the exact English sentence";
      }
    } else {
      if (el.viSentence) {
        el.viSentence.style.display = "";
        el.viSentence.textContent = isChoiceWave ? item.sentence : item.translation;
      }
      if (el.listenPromptBox) el.listenPromptBox.style.display = "none";
    }

    el.promptCard.classList.remove("state-correct", "state-wrong");
    if (el.quickCorrectBar) el.quickCorrectBar.style.display = "none";
    if (el.liveTyped) el.liveTyped.innerHTML = "";
    el.hintBox.style.display = "none";
    el.hintText.textContent = "";
    el.feedbackPanel.style.display = "none";

    if (isChoiceWave) {
      // EN -> VI or Listen EN -> VI: 3 Vietnamese choices
      if (el.chargeMeter) el.chargeMeter.style.display = "none";
      if (el.cloudListenBtn) el.cloudListenBtn.style.display = isListenWave ? "none" : "inline-flex";
      if (el.answerForm) el.answerForm.style.display = "none";
      if (el.choicePanel) el.choicePanel.style.display = "flex";
      if (el.choiceSkipBtn) el.choiceSkipBtn.disabled = false;

      state.currentChoices = buildVietnameseChoices(item);
      if (el.choiceGrid) {
        el.choiceGrid.innerHTML = state.currentChoices
          .map(
            (ch, idx) => `
              <button type="button" class="glass-choice-btn" data-choice-idx="${idx}">
                <span class="choice-key">${idx + 1}</span>
                <span class="choice-text">${escapeHtml(ch.text)}</span>
              </button>
            `
          )
          .join("");
      }
      if (isListenWave) {
        scheduleAnim(() => speakSentenceText(item.sentence, el.listenPromptBtn), 180);
      } else if (state.autoTts) {
        scheduleAnim(() => speakSentenceText(item.sentence, el.cloudListenBtn), 180);
      }
    } else {
      // VI -> EN or Listen EN -> EN: Type English sentence
      state.currentChoices = [];
      if (el.chargeMeter) el.chargeMeter.style.display = "inline-flex";
      if (el.cloudListenBtn) el.cloudListenBtn.style.display = "none";
      if (el.choicePanel) el.choicePanel.style.display = "none";
      if (el.answerForm) el.answerForm.style.display = "flex";

      el.enInput.value = "";
      el.enInput.setAttribute(
        "placeholder",
        isListenWave
          ? "Type the English sentence you hear... (Press Enter)"
          : "Type the English sentence to fire... (Press Enter)"
      );
      el.enInput.disabled = false;
      el.hintBtn.disabled = false;
      el.skipBtn.disabled = false;
      el.submitBtn.disabled = false;

      if (isListenWave) {
        scheduleAnim(() => speakSentenceText(item.sentence, el.listenPromptBtn), 180);
      }

      setTimeout(() => {
        if (el.enInput && state.phase === "answering") {
          el.enInput.focus({ preventScroll: true });
        }
      }, 40);
    }

    syncFloatingTargetCard();
    updateHudStats();
    if (window.lucide) window.lucide.createIcons();

    const mainContent = document.querySelector(".main-content");
    if (mainContent) mainContent.scrollTop = 0;

    startTimer();
  }

  // --------------------------------------------------------------------------
  // COUNTDOWN TIMER & FREEZE POWER-UP
  // --------------------------------------------------------------------------
  function startTimer() {
    stopTimer();
    const totalMs = state.timePerQuestion * 1000;
    state.timeLeftMs = totalMs;
    state.questionStartTime = Date.now();
    state.lastFrameTime = state.questionStartTime;
    state.lastTickSecond = -1;

    updateTimerBar(totalMs, totalMs);

    state.timerInterval = setInterval(() => {
      const now = Date.now();
      const dtMs = now - state.lastFrameTime;
      state.lastFrameTime = now;

      if (state.freezeRemainingMs > 0) {
        state.freezeRemainingMs = Math.max(0, state.freezeRemainingMs - dtMs);
        WaveCanvas.isFrozen = state.freezeRemainingMs > 0;
        updateTimerBar(state.timeLeftMs, totalMs);
        if (state.freezeRemainingMs <= 0) {
          WaveCanvas.isFrozen = false;
          updateHudStats();
        }
        return;
      }

      state.timeLeftMs = Math.max(0, state.timeLeftMs - dtMs);
      const progress = 1 - state.timeLeftMs / totalMs;
      WaveCanvas.monsterProgress = progress;
      WaveCanvas.isDanger = state.timeLeftMs <= 5000;

      updateTimerBar(state.timeLeftMs, totalMs);

      const secCeil = Math.ceil(state.timeLeftMs / 1000);
      if (state.timeLeftMs > 0 && secCeil <= 5 && secCeil !== state.lastTickSecond) {
        state.lastTickSecond = secCeil;
        GameSFX.playTick();
      }

      if (state.timeLeftMs <= 0) {
        stopTimer();
        handleAnswerResolution("timeout");
      }
    }, 50);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function updateTimerBar(remainingMs, totalMs) {
    const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
    const isFrozen = state.freezeRemainingMs > 0;
    if (el.timerFill) {
      el.timerFill.style.width = `${pct}%`;
      el.timerFill.classList.toggle("frozen", isFrozen);
      el.timerFill.classList.toggle("warn", !isFrozen && pct <= 40 && remainingMs > 5000);
      el.timerFill.classList.toggle("danger", !isFrozen && remainingMs <= 5000);
    }
    if (el.timerText) {
      el.timerText.textContent = isFrozen
        ? `❄️ ${(state.freezeRemainingMs / 1000).toFixed(1)}s`
        : `${(remainingMs / 1000).toFixed(1)}s`;
    }
    if (el.timerReadout) {
      el.timerReadout.classList.toggle("frozen", isFrozen);
      el.timerReadout.classList.toggle("danger", !isFrozen && remainingMs <= 5000);
    }
  }

  function activateFreeze() {
    if (state.phase !== "answering" || state.freezeCharges <= 0 || state.freezeRemainingMs > 0) return;
    state.freezeCharges -= 1;
    state.freezeRemainingMs = FREEZE_DURATION_MS;
    WaveCanvas.isFrozen = true;
    GameSFX.playFreeze();
    if (window.SakugaAppFX) window.SakugaAppFX.gameFreeze(el.arena);
    showArenaBanner("FROZEN ❄️ +6s!", true);
    updateHudStats();
    if (el.enInput) el.enInput.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------------------
  // LIVE TYPING CHARGE
  // --------------------------------------------------------------------------
  function handleLiveTyping() {
    if (state.phase !== "answering") return;
    const item = state.queue[state.currentIndex];
    if (!item) return;

    const expTokens = tokenizeWords(item.sentence, state.ignorePunctuation);
    const userTokens = tokenizeWords(el.enInput.value, state.ignorePunctuation);
    if (expTokens.length === 0) return;

    let matched = 0;
    for (let i = 0; i < Math.min(userTokens.length, expTokens.length); i++) {
      if (userTokens[i] === expTokens[i]) {
        matched += 1;
      } else {
        break;
      }
    }

    // Render live color-coded typed words directly inside the floating monster target card
    if (el.liveTyped) {
      if (userTokens.length === 0) {
        el.liveTyped.innerHTML = "";
      } else {
        const trailingSpace = /\s$/.test(el.enInput.value);
        el.liveTyped.innerHTML = userTokens
          .map((tok, idx) => {
            const exp = expTokens[idx];
            let cls = "mismatch";
            if (exp && tok === exp) {
              cls = "match";
            } else if (exp && idx === userTokens.length - 1 && !trailingSpace && exp.startsWith(tok)) {
              cls = "typing";
            }
            return `<span class="live-word ${cls}">${escapeHtml(tok)}</span>`;
          })
          .join("");
      }
    }

    const ratio = matched / expTokens.length;
    updateChargeMeter(ratio);

    if (matched > state.lastMatchedWordCount) {
      state.lastMatchedWordCount = matched;
      GameSFX.playChargeTick(ratio);
      WaveCanvas.fireChipShot();
    } else if (matched < state.lastMatchedWordCount) {
      state.lastMatchedWordCount = matched;
    }
  }

  // --------------------------------------------------------------------------
  // HINT SYSTEM
  // --------------------------------------------------------------------------
  function handleHint() {
    if (state.phase !== "answering" || state.hintLevel >= 1) return;
    const item = state.queue[state.currentIndex];
    if (!item) return;

    state.hintLevel = 1;
    const words = item.sentence.split(/\s+/);

    const masked = words
      .map((w) => {
        if (w.length <= 1) return w;
        return w[0] + "_".repeat(Math.min(w.length - 1, 6));
      })
      .join("  ");

    el.hintText.textContent = masked;
    el.hintBox.style.display = "inline-flex";
    el.hintBtn.disabled = true;
    if (window.SakugaAppFX) window.SakugaAppFX.gameHint(el.targetCard);
    el.enInput.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------------------
  // ANSWER EVALUATION & COMBAT CHOREOGRAPHY
  // --------------------------------------------------------------------------
  function handleChoiceSelect(choiceIdx) {
    if (state.phase !== "answering") return;
    const item = state.queue[state.currentIndex];
    if (!item || (item.direction !== "en-vi" && item.direction !== "listen-vi")) return;
    const chosen = state.currentChoices[choiceIdx];
    if (!chosen) return;

    if (el.choiceGrid) {
      el.choiceGrid.querySelectorAll(".glass-choice-btn").forEach((btn, idx) => {
        btn.disabled = true;
        const opt = state.currentChoices[idx];
        if (opt && opt.isCorrect) {
          btn.classList.add("is-correct");
        } else if (idx === choiceIdx) {
          btn.classList.add("is-wrong");
        } else {
          btn.classList.add("is-dimmed");
        }
      });
    }

    handleAnswerResolution("choice", {
      chosenText: chosen.text,
      isChoiceCorrect: Boolean(chosen.isCorrect),
    });
  }

  function handleAnswerResolution(mode, choicePayload = null) {
    if (state.phase !== "answering") return;
    stopTimer();
    WaveCanvas.isFrozen = false;
    state.freezeRemainingMs = 0;

    const item = state.queue[state.currentIndex];
    const isChoiceWave = item.direction === "en-vi" || item.direction === "listen-vi";
    const isListenWave = item.direction === "listen-vi" || item.direction === "listen-en";
    const userInput =
      mode === "choice" && choicePayload
        ? choicePayload.chosenText
        : mode === "submit"
          ? el.enInput.value.trim()
          : mode === "timeout" && !isChoiceWave
            ? el.enInput.value.trim()
            : "";

    el.enInput.disabled = true;
    el.hintBtn.disabled = true;
    el.skipBtn.disabled = true;
    el.submitBtn.disabled = true;
    if (el.freezeBtn) el.freezeBtn.disabled = true;
    if (el.choiceFreezeBtn) el.choiceFreezeBtn.disabled = true;
    if (el.choiceSkipBtn) el.choiceSkipBtn.disabled = true;

    const elapsedSeconds = Math.max(0.1, (Date.now() - (state.questionStartTime || Date.now())) / 1000);
    let isCorrect = false;
    if (mode === "choice" && choicePayload) {
      isCorrect = Boolean(choicePayload.isChoiceCorrect);
    } else if (mode === "submit") {
      const normUser = normalizeText(userInput, state.ignorePunctuation);
      const normExpected = normalizeText(item.sentence, state.ignorePunctuation);
      isCorrect = normUser.length > 0 && normUser === normExpected;
    }

    if (isCorrect) {
      state.phase = "advancing";
      updateChargeMeter(1);

      const timeRatio = state.timeLeftMs / (state.timePerQuestion * 1000);
      const speedBonus = Math.round(timeRatio * 50);
      const streakBonus = state.hintLevel === 0 ? state.streak * 15 : 0;
      const hintPenalty = state.hintLevel > 0 ? Math.min(40, state.hintLevel * 15) : 0;
      const isCrit = state.streak >= 2 && state.hintLevel === 0;
      const earned = Math.max(50, Math.round((100 + speedBonus + streakBonus - hintPenalty) * (isCrit ? 1.25 : 1)));

      const prevSkillLevel = WaveCanvas.weaponLevel;
      state.score += earned;
      state.streak += 1;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;

      // Combo Power-Up Rewards!
      let rewardText = "";
      let playedPowerUpSfx = false;
      if (state.streak % 3 === 0 && state.shieldCount < 1) {
        state.shieldCount = 1;
        rewardText = " · +1 Shield 🛡️";
        scheduleAnim(() => GameSFX.playPowerUp(), 260);
        playedPowerUpSfx = true;
      } else if (state.streak % 4 === 0 && state.freezeCharges < 3) {
        state.freezeCharges += 1;
        rewardText = " · +1 Freeze ❄️";
        scheduleAnim(() => GameSFX.playPowerUp(), 260);
        playedPowerUpSfx = true;
      }

      state.results.push({ item, direction: item.direction, userAnswer: userInput, status: "correct", points: earned, elapsedSeconds });

      updateHudStats();
      const upgradedSkill = WaveCanvas.weaponLevel > prevSkillLevel;
      if (upgradedSkill) {
        rewardText += ` · ⚡ SKILL UP! Lv.${WaveCanvas.weaponLevel}`;
        WaveCanvas.triggerSkillUpgrade(WaveCanvas.weaponSkill);
        if (!playedPowerUpSfx) scheduleAnim(() => GameSFX.playPowerUp(), 200);
        if (window.SakugaAppFX && window.SakugaAppFX.gameSkillUp) {
          window.SakugaAppFX.gameSkillUp(el.arena);
        }
        if (el.weaponBadge) {
          el.weaponBadge.classList.remove("skill-up-pop");
          void el.weaponBadge.offsetWidth;
          el.weaponBadge.classList.add("skill-up-pop");
        }
      }
      if (el.streakChip) {
        el.streakChip.classList.remove("on-fire");
        void el.streakChip.offsetWidth;
        el.streakChip.classList.add("on-fire");
      }

      GameSFX.playLaserKill(isCrit || WaveCanvas.weaponLevel >= 4);
      WaveCanvas.fireKillShot(earned, isCrit);
      if (window.SakugaAppFX) window.SakugaAppFX.gameHit(el.arena, state.streak, isCrit, WaveCanvas.weaponLevel);
      showArenaBanner(
        rewardText
          ? `COMBO x${state.streak}!${rewardText}`
          : isCrit
            ? `CRITICAL x${state.streak}! +${earned}`
            : `DEFEATED! +${earned}`,
        true
      );

      // Show sleek inline quick-correct bar & auto-advance!
      el.promptCard.classList.add("state-correct");
      if (el.quickCorrectBar) {
        el.quickCorrectText.textContent = `Correct! +${earned} pts${rewardText}`;
        el.quickCorrectEn.textContent =
          item.direction === "listen-vi"
            ? `${item.sentence} — ${item.translation}`
            : isChoiceWave
              ? item.translation
              : item.sentence;
        el.quickCorrectBar.style.display = "flex";
      }

      if (state.autoTts && !isChoiceWave && !isListenWave) {
        scheduleAnim(() => speakSentenceText(item.sentence), 220);
      }

      // Auto-advance smoothly to next monster wave!
      scheduleAnim(() => {
        if (state.screen !== "play" || state.phase !== "advancing") return;
        state.currentIndex += 1;
        if (state.currentIndex >= state.queue.length) {
          finishGame(true);
        } else {
          loadCurrentQuestion();
        }
      }, AUTO_ADVANCE_MS);
    } else {
      state.phase = "feedback";
      const status = mode === "timeout" ? "timeout" : "wrong";
      state.streak = 0;

      const blockedByShield = state.shieldCount > 0;
      let lostHeartIndex = 0;

      if (blockedByShield) {
        state.shieldCount = 0;
      } else {
        lostHeartIndex = state.hearts;
        state.hearts = Math.max(0, state.hearts - 1);
      }

      state.results.push({ item, direction: item.direction, userAnswer: userInput, status, points: 0, elapsedSeconds });
      updateHudStats();

      GameSFX.playGunshot();
      WaveCanvas.fireMonsterAttack(blockedByShield, () => {
        if (blockedByShield) {
          GameSFX.playShieldBlock();
          if (window.SakugaAppFX) window.SakugaAppFX.gameShieldBlock(el.arena);
          showArenaBanner("SHIELD BLOCKED! 0 DAMAGE 🛡️", true);
        } else {
          GameSFX.playHeartBreak();
          if (window.SakugaAppFX) window.SakugaAppFX.gameEnemyHit(el.arena);
          showArenaBanner(state.hearts > 0 ? "DIRECT HIT! -1 ❤️" : "OUT OF HEARTS! GAME OVER", false);

          if (el.hitFlash) {
            el.hitFlash.classList.remove("active");
            void el.hitFlash.offsetWidth;
            el.hitFlash.classList.add("active");
          }
          if (el.screenVignette) {
            el.screenVignette.classList.remove("active");
            void el.screenVignette.offsetWidth;
            el.screenVignette.classList.add("active");
          }
          if (el.arena) {
            el.arena.classList.remove("arena-shake");
            void el.arena.offsetWidth;
            el.arena.classList.add("arena-shake");
          }
          if (el.healthWidget) {
            el.healthWidget.classList.remove("damage-shake");
            void el.healthWidget.offsetWidth;
            el.healthWidget.classList.add("damage-shake");
          }

          const targetHeart = el.heartsRow
            ? el.heartsRow.querySelector(`.game-heart[data-heart="${lostHeartIndex}"]`)
            : null;
          if (targetHeart) {
            targetHeart.classList.remove("alive");
            targetHeart.classList.add("breaking", "lost");
          }

          const hpPct = (state.hearts / MAX_HEARTS) * 100;
          if (el.hpBarFill) el.hpBarFill.style.width = `${hpPct}%`;
          if (el.hpLabel) el.hpLabel.textContent = `${state.hearts} / ${MAX_HEARTS} HP`;
        }
      });

      showFeedbackPanel(status, item, userInput, blockedByShield);

      if (state.autoTts) {
        scheduleAnim(() => speakSentenceText(item.sentence), 550);
      }
    }
  }

  function showFeedbackPanel(status, item, userInput, blockedByShield = false) {
    if (el.answerForm) el.answerForm.style.display = "none";
    if (el.choicePanel) el.choicePanel.style.display = "none";
    if (el.hintBox) el.hintBox.style.display = "none";

    const isChoiceWave = item.direction === "en-vi" || item.direction === "listen-vi";
    const isListenDictation = item.direction === "listen-en";
    el.promptCard.classList.toggle("state-correct", false);
    el.promptCard.classList.toggle("state-wrong", !blockedByShield);

    el.feedbackBanner.className = `game-feedback-banner ${blockedByShield ? "correct" : "wrong"}`;

    let iconName = blockedByShield ? "shield" : status === "timeout" ? "clock" : "shield-alert";
    if (blockedByShield) {
      el.feedbackTitle.textContent = status === "timeout"
        ? "Time's up! Your Shield 🛡️ blocked the attack!"
        : "Wrong answer! Your Shield 🛡️ blocked the attack!";
      el.feedbackDelta.textContent = "Blocked 🛡️";
    } else if (status === "timeout") {
      el.feedbackTitle.textContent = "Monster reached the gate! You took -1 heart!";
      el.feedbackDelta.textContent = "-1 ❤️";
    } else {
      el.feedbackTitle.textContent = "Shot missed! Monster counter-attacked (-1 heart)!";
      el.feedbackDelta.textContent = "-1 ❤️";
    }

    if (isChoiceWave) {
      if (userInput) {
        el.diffSection.style.display = "flex";
        el.diffOutput.innerHTML = `<span class="diff-word diff-wrong">${escapeHtml(userInput)}</span>`;
      } else {
        el.diffSection.style.display = "none";
      }
      el.correctText.textContent = item.translation;
      el.correctLinking.textContent = item.sentence;
      el.correctLinking.style.display = "block";
    } else {
      if (status === "wrong" || (status === "timeout" && userInput)) {
        el.diffSection.style.display = "flex";
        el.diffOutput.innerHTML = buildWordDiffHtml(userInput, item.sentence, state.ignorePunctuation);
      } else {
        el.diffSection.style.display = "none";
      }
      el.correctText.textContent = item.sentence;
      const extraLines = [];
      if (isListenDictation && item.translation) extraLines.push(item.translation);
      if (item.linkingNote && item.linkingNote.trim()) extraLines.push(item.linkingNote.trim());
      if (extraLines.length > 0) {
        el.correctLinking.textContent = extraLines.join("\n");
        el.correctLinking.style.display = "block";
      } else {
        el.correctLinking.style.display = "none";
      }
    }

    if (el.feedbackIconWrap) {
      el.feedbackIconWrap.innerHTML = `<i data-lucide="${iconName}"></i>`;
    }

    const isGameOver = state.hearts <= 0;
    const isLastQuestion = state.currentIndex >= state.queue.length - 1;

    if (isGameOver) {
      el.nextBtnLabel.textContent = "View Results (Game Over)";
    } else if (isLastQuestion) {
      el.nextBtnLabel.textContent = "View Results";
    } else {
      el.nextBtnLabel.textContent = "Next Wave (Enter)";
    }

    el.feedbackPanel.style.display = "flex";
    if (window.lucide) window.lucide.createIcons();

    const mainContent = document.querySelector(".main-content");
    if (mainContent) mainContent.scrollTop = 0;
    el.nextBtn.focus({ preventScroll: true });
  }

  function advanceQuestion() {
    if (state.phase !== "feedback") return;
    if (state.hearts <= 0) {
      finishGame(false);
      return;
    }
    state.currentIndex += 1;
    if (state.currentIndex >= state.queue.length) {
      finishGame(true);
      return;
    }
    loadCurrentQuestion();
  }

  // --------------------------------------------------------------------------
  // RESULT SUMMARY
  // --------------------------------------------------------------------------
  function finishGame(isVictory) {
    stopTimer();
    clearAnimTimers();
    state.phase = "idle";

    const isNewRecord = state.score > 0 && saveHighScore(state.score);
    const totalAnswered = state.results.length;
    const correctCount = state.results.filter((r) => r.status === "correct").length;
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    const missedItems = state.results.filter((r) => r.status !== "correct").map((r) => r.item);

    if (isVictory) {
      GameSFX.playVictory();
      if (window.SakugaAppFX) {
        setTimeout(() => window.SakugaAppFX.gameVictory(el.resultHero), 80);
      }
    } else {
      GameSFX.playGameOver();
      if (window.SakugaAppFX) {
        setTimeout(() => window.SakugaAppFX.gameDefeat(el.resultHero), 80);
      }
    }

    el.resultHero.classList.toggle("gameover", !isVictory);
    el.resultIcon.innerHTML = isVictory ? '<i data-lucide="trophy"></i>' : '<i data-lucide="skull"></i>';
    el.newRecordBadge.style.display = isNewRecord ? "inline-flex" : "none";

    if (isVictory) {
      el.resultTitle.textContent = "Victory!";
      el.resultSubtitle.textContent = `You cleared ${correctCount}/${totalAnswered} waves with ${state.hearts} heart${state.hearts === 1 ? "" : "s"} remaining.`;
    } else {
      el.resultTitle.textContent = "Fortress Fallen!";
      el.resultSubtitle.textContent = `You ran out of hearts after ${totalAnswered} waves (${correctCount} correct). Give it another shot!`;
    }

    el.resScore.textContent = state.score;
    el.resAccuracy.textContent = `${accuracy}%`;
    el.resHearts.textContent = `${state.hearts} / ${MAX_HEARTS} ❤️`;
    el.resStreak.textContent = state.maxStreak;

    if (missedItems.length > 0) {
      el.retryMissedBtn.style.display = "inline-flex";
      el.retryMissedLabel.textContent = `Retry Missed (${missedItems.length})`;
      el.retryMissedBtn._missedPool = missedItems;
    } else {
      el.retryMissedBtn.style.display = "none";
      el.retryMissedBtn._missedPool = [];
    }

    el.reviewList.innerHTML = state.results
      .map((r, idx) => {
        const badgeLabel = r.status === "correct" ? "Cleared" : r.status === "timeout" ? "Timeout" : "Missed";
        const userAnsHtml =
          r.status !== "correct"
            ? `<div class="review-user-ans">Your answer: ${r.userAnswer ? escapeHtml(r.userAnswer) : "<em>(Empty)</em>"}</div>`
            : "";
        const timeText = typeof r.elapsedSeconds === "number" ? `${r.elapsedSeconds.toFixed(1)}s` : "";
        const dirLabel =
          r.direction === "listen-vi"
            ? "🎧 EN → VI"
            : r.direction === "listen-en"
              ? "🎧 EN → EN"
              : r.direction === "en-vi"
                ? "EN → VI"
                : "VI → EN";
        return `
          <div class="game-review-item status-${r.status}">
            <div class="review-item-body">
              <div class="review-item-top">
                <span class="review-badge ${r.status}">${badgeLabel}</span>
                <span class="review-dir-badge">${dirLabel}</span>
                <span class="review-topic-tag">${escapeHtml(r.item.topicName)}</span>
                ${timeText ? `<span class="review-time-pill" title="Completion time"><i data-lucide="clock"></i>${timeText}</span>` : ""}
              </div>
              <div class="review-vi">${escapeHtml(r.item.translation)}</div>
              <div class="review-en">${escapeHtml(r.item.sentence)}</div>
              ${userAnsHtml}
            </div>
            <button type="button" class="game-icon-btn review-tts-btn" data-review-idx="${idx}" title="Listen to pronunciation">
              <i data-lucide="volume-2"></i>
            </button>
          </div>
        `;
      })
      .join("");

    showScreen("result");
  }

  // --------------------------------------------------------------------------
  // EVENT BINDING
  // --------------------------------------------------------------------------
  function bindEvents() {
    const onToggleSfx = () => {
      GameSFX.toggleMute();
      updateSfxButtons();
    };
    if (el.lobbySfxToggle) el.lobbySfxToggle.addEventListener("click", onToggleSfx);
    if (el.playSfxToggle) el.playSfxToggle.addEventListener("click", onToggleSfx);

    if (el.topicGrid) {
      el.topicGrid.addEventListener("click", (e) => {
        if (e.target.closest("sakuga-checkbox")) return;
        const card = e.target.closest(".game-topic-card");
        if (!card || card.classList.contains("disabled")) return;
        const cb = card.querySelector("sakuga-checkbox.game-topic-sakuga-check");
        const innerInput = cb && cb.shadowRoot && cb.shadowRoot.querySelector("input");
        if (innerInput) innerInput.click();
      });

      el.topicGrid.addEventListener("change", (e) => {
        const cb = e.target.closest("sakuga-checkbox.game-topic-sakuga-check");
        if (!cb) return;
        const card = cb.closest(".game-topic-card");
        const id = String(cb.getAttribute("data-topic-id") || card?.getAttribute("data-topic-id") || "");
        if (!id) return;
        if (cb.checked) {
          state.selectedTopicIds.add(id);
        } else {
          state.selectedTopicIds.delete(id);
        }
        if (card) card.classList.toggle("selected", cb.checked);
        updateLobbySummary();
      });
    }

    if (el.selectAllBtn) {
      el.selectAllBtn.addEventListener("click", () => {
        getActiveTopicSource().forEach((t) => {
          if (getFilteredSentencesForTopic(t).length > 0) state.selectedTopicIds.add(String(t.id));
        });
        renderLobby();
      });
    }

    if (el.clearTopicsBtn) {
      el.clearTopicsBtn.addEventListener("click", () => {
        state.selectedTopicIds.clear();
        renderLobby();
      });
    }

    if (el.statusFilterGroup) {
      el.statusFilterGroup.addEventListener("change", (e) => {
        state.statusFilter = e.detail?.value || "all";
        state.hasAutoSelectedOnce = false;
        renderLobby();
      });
    }

    if (el.gotoTopicsBtn) {
      el.gotoTopicsBtn.addEventListener("click", () => {
        runAfterSakuga(el.gotoTopicsBtn, () => {
          if (typeof switchAppViewExtended === "function") switchAppViewExtended("topics");
        });
      });
    }

    if (el.useDemoBtn) {
      el.useDemoBtn.addEventListener("click", () => {
        runAfterSakuga(el.useDemoBtn, () => {
          state.useDemo = true;
          state.selectedTopicIds.clear();
          state.hasAutoSelectedOnce = false;
          renderLobby();
        });
      });
    }

    if (el.exitDemoBtn) {
      el.exitDemoBtn.addEventListener("click", () => {
        state.useDemo = false;
        state.selectedTopicIds.clear();
        state.hasAutoSelectedOnce = false;
        renderLobby();
      });
    }

    if (el.modePills) {
      el.modePills.addEventListener("change", (e) => {
        state.gameMode = e.detail?.value || "mixed";
        updateLobbySummary();
      });
    }

    if (el.bestiaryFilter) {
      el.bestiaryFilter.addEventListener("change", (e) => {
        state.bestiaryFilter = e.detail?.value || "all";
        renderMonsterCatalog();
      });
    }

    if (el.bestiaryJumpBtn && el.bestiarySection) {
      el.bestiaryJumpBtn.addEventListener("click", () => {
        el.bestiarySection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    if (el.listenSubModePills) {
      el.listenSubModePills.addEventListener("change", (e) => {
        state.listenSubMode = e.detail?.value || "listen-mixed";
        updateLobbySummary();
      });
    }

    if (el.difficultyPills) {
      el.difficultyPills.addEventListener("change", (e) => {
        state.timePerQuestion = parseInt(e.detail?.value, 10) || 25;
      });
    }

    if (el.countPills) {
      el.countPills.addEventListener("change", (e) => {
        const val = e.detail?.value;
        state.questionCount = val === "all" ? "all" : parseInt(val, 10) || 10;
        updateLobbySummary();
      });
    }

    if (el.ignorePunctCheck) {
      el.ignorePunctCheck.addEventListener("change", () => {
        state.ignorePunctuation = el.ignorePunctCheck.checked;
      });
    }
    if (el.autoTtsCheck) {
      el.autoTtsCheck.addEventListener("change", () => {
        state.autoTts = el.autoTtsCheck.checked;
      });
    }

    if (el.startBtn) {
      el.startBtn.addEventListener("click", () => runAfterSakuga(el.startBtn, () => startGame()));
    }

    if (el.quitBtn) {
      el.quitBtn.addEventListener("click", () => {
        runAfterSakuga(el.quitBtn, () => {
          stopTimer();
          clearAnimTimers();
          state.phase = "idle";
          showScreen("lobby");
          renderLobby();
        });
      });
    }

    if (el.enInput) {
      el.enInput.addEventListener("input", handleLiveTyping);
      el.enInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (el.answerForm) el.answerForm.requestSubmit();
        }
      });
    }

    if (el.answerForm) {
      el.answerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (state.phase === "answering") handleAnswerResolution("submit");
      });
    }

    if (el.freezeBtn) el.freezeBtn.addEventListener("click", activateFreeze);
    if (el.choiceFreezeBtn) el.choiceFreezeBtn.addEventListener("click", activateFreeze);
    if (el.hintBtn) el.hintBtn.addEventListener("click", handleHint);
    if (el.skipBtn) {
      el.skipBtn.addEventListener("click", () => {
        if (state.phase === "answering") handleAnswerResolution("skip");
      });
    }
    if (el.choiceSkipBtn) {
      el.choiceSkipBtn.addEventListener("click", () => {
        if (state.phase === "answering") handleAnswerResolution("skip");
      });
    }
    if (el.cloudListenBtn) {
      el.cloudListenBtn.addEventListener("click", () => {
        const item = state.queue[state.currentIndex];
        if (item) speakSentenceText(item.sentence, el.cloudListenBtn);
      });
    }
    if (el.listenPromptBtn) {
      el.listenPromptBtn.addEventListener("click", () => {
        const item = state.queue[state.currentIndex];
        if (item) {
          speakSentenceText(item.sentence, el.listenPromptBtn);
          if (item.direction === "listen-en" && el.enInput) {
            el.enInput.focus({ preventScroll: true });
          }
        }
      });
    }
    if (el.choiceGrid) {
      el.choiceGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-choice-idx]");
        if (!btn || btn.disabled) return;
        const idx = parseInt(btn.getAttribute("data-choice-idx"), 10);
        if (Number.isFinite(idx)) handleChoiceSelect(idx);
      });
    }

    if (el.listenBtn) {
      el.listenBtn.addEventListener("click", () => {
        const item = state.queue[state.currentIndex];
        if (item) speakSentenceText(item.sentence, el.listenBtn);
      });
    }
    if (el.nextBtn) el.nextBtn.addEventListener("click", () => runAfterSakuga(el.nextBtn, advanceQuestion));

    document.addEventListener("keydown", (e) => {
      const gameView = document.getElementById("game-view-container");
      if (!gameView || gameView.style.display === "none") return;
      if (state.screen === "play" && state.phase === "answering") {
        const cur = state.queue[state.currentIndex];
        if (cur && (cur.direction === "en-vi" || cur.direction === "listen-vi")) {
          if (e.key === "1" || e.key === "2" || e.key === "3") {
            e.preventDefault();
            handleChoiceSelect(parseInt(e.key, 10) - 1);
            return;
          }
          if (
            cur.direction === "listen-vi" &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            (e.key === "r" || e.key === "R") &&
            !e.target.closest("input, textarea, sakuga-input")
          ) {
            e.preventDefault();
            speakSentenceText(cur.sentence, el.listenPromptBtn);
            return;
          }
        }
      }
      if (e.key === "Enter" && state.screen === "play" && state.phase === "feedback") {
        if (document.activeElement !== el.nextBtn) {
          e.preventDefault();
          advanceQuestion();
        }
      }
    });

    if (el.replayBtn) el.replayBtn.addEventListener("click", () => runAfterSakuga(el.replayBtn, () => startGame()));
    if (el.retryMissedBtn) {
      el.retryMissedBtn.addEventListener("click", () => {
        runAfterSakuga(el.retryMissedBtn, () => {
          const missed = el.retryMissedBtn._missedPool || [];
          if (missed.length > 0) startGame(missed);
        });
      });
    }
    if (el.backLobbyBtn) {
      el.backLobbyBtn.addEventListener("click", () => {
        runAfterSakuga(el.backLobbyBtn, () => {
          showScreen("lobby");
          renderLobby();
        });
      });
    }

    if (el.reviewList) {
      el.reviewList.addEventListener("click", (e) => {
        const btn = e.target.closest(".review-tts-btn");
        if (!btn) return;
        const idx = parseInt(btn.getAttribute("data-review-idx"), 10);
        const rec = state.results[idx];
        if (rec && rec.item) speakSentenceText(rec.item.sentence, btn);
      });
    }
  }

  function init() {
    if (state.initialized) return;
    cacheDom();
    bindEvents();
    updateSfxButtons();
    state.initialized = true;
  }

  window.SentenceGame = {
    onEnterView() {
      init();
      if (state.useDemo && typeof topics !== "undefined" && Array.isArray(topics)) {
        const hasReal = topics.some((t) => Array.isArray(t.sentences) && t.sentences.length > 0);
        if (hasReal) {
          state.useDemo = false;
          state.selectedTopicIds.clear();
          state.hasAutoSelectedOnce = false;
        }
      }
      if (state.screen !== "play" || state.phase === "idle") {
        showScreen("lobby");
        renderLobby();
      }
    },

    onLeaveView() {
      WaveCanvas.stopLoop();
      if (state.screen === "play" && (state.phase === "answering" || state.phase === "advancing")) {
        stopTimer();
        clearAnimTimers();
        state.phase = "idle";
        showScreen("lobby");
      }
    },

    refreshTopics() {
      if (!state.initialized) return;
      if (state.screen === "lobby") renderLobby();
    },
  };
})();
