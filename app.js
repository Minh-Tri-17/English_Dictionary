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
  if (modalCancelBtn) modalCancelBtn.addEventListener("click", closeWordModal);
  if (wordModal) {
    wordModal.addEventListener("click", (e) => {
      if (e.target === wordModal) closeWordModal();
    });
  }
  if (wordForm) wordForm.addEventListener("submit", handleWordFormSubmit);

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
      activeVideoId = null;
      if (mainYoutubePlayer) mainYoutubePlayer.src = "";
      if (activeVideoPlayer) activeVideoPlayer.style.display = "none";
      const splitLayout = document.getElementById("video-split-layout");
      if (splitLayout) splitLayout.classList.remove("has-player");
      if (videoGrid) {
        videoGrid.querySelectorAll(".video-card.is-playing").forEach((c) => c.classList.remove("is-playing"));
      }
    });
  }

  // IPA Mode Toggle (Interactive Grid vs Reference Chart)
  const ipaModeToggle = document.getElementById("ipa-mode-toggle");
  const ipaInteractivePane = document.getElementById("ipa-interactive-pane");
  const ipaChartPane = document.getElementById("ipa-chart-pane");
  const ipaToolbar = document.getElementById("ipa-toolbar");
  if (ipaModeToggle) {
    ipaModeToggle.addEventListener("click", (e) => {
      const btn = e.target.closest(".ipa-mode-btn");
      if (!btn) return;
      const mode = btn.getAttribute("data-ipa-mode");
      ipaModeToggle.querySelectorAll(".ipa-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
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
    const syncAccentBtns = () => {
      voiceAccentToggle.querySelectorAll(".voice-accent-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-accent") === ttsAccent);
      });
    };
    syncAccentBtns();
    voiceAccentToggle.addEventListener("click", (e) => {
      const btn = e.target.closest(".voice-accent-btn");
      if (!btn) return;
      ttsAccent = btn.getAttribute("data-accent") === "uk" ? "uk" : "us";
      localStorage.setItem("omnilex_tts_accent", ttsAccent);
      syncAccentBtns();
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
              <div class="topic-icon-chip" style="background: ${color}; box-shadow: 0 8px 18px -4px ${color}88, inset 0 1px 1px rgba(255, 255, 255, 0.45);">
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
        if (emptyTitle) emptyTitle.textContent = "Chưa có câu nào được đánh dấu đã học";
        if (emptyDesc) emptyDesc.textContent = "Hãy nhấn vào biểu tượng bookmark trên card để lưu các câu bạn đã thuộc vào đây nhé!";
      } else {
        if (emptyTitle) emptyTitle.textContent = "Tuyệt vời! Bạn đã thuộc tất cả các câu";
        if (emptyDesc) emptyDesc.textContent = "Không còn câu nào chưa học trong chủ đề này. Hãy chuyển sang mục 'Đã học' để xem lại nhé!";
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
        if (emptyTitle) emptyTitle.textContent = "Chưa có từ nào được đánh dấu đã học";
        if (emptyDesc) emptyDesc.textContent = "Hãy nhấn vào biểu tượng bookmark trên card để lưu các từ bạn đã thuộc vào đây nhé!";
      } else {
        if (emptyTitle) emptyTitle.textContent = "Tuyệt vời! Bạn đã thuộc tất cả từ vựng";
        if (emptyDesc) emptyDesc.textContent = "Không còn từ nào chưa học trong chủ đề này. Hãy chuyển sang mục 'Đã học' để xem lại nhé!";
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
  setButtonLoading(confirmBtn, true, "Deleting...");
  try {
    if (useCloudOnly || isStaticMode) {
      topics = topics.filter((t) => t.id !== id);
      if (!useCloudOnly) localStorage.setItem("omnilex_topics", JSON.stringify(topics));
      if (window.deleteTopicFromCloud) await window.deleteTopicFromCloud(id);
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
      sent.learned ? "Đã đánh dấu đã thuộc câu!" : "Đã bỏ đánh dấu thuộc câu.",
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
        sent.learned ? "Đã đánh dấu đã thuộc câu!" : "Đã bỏ đánh dấu thuộc câu.",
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
      word.learned ? "Đã đánh dấu đã thuộc từ!" : "Đã bỏ đánh dấu thuộc từ.",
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
        word.learned ? "Đã đánh dấu đã thuộc từ!" : "Đã bỏ đánh dấu thuộc từ.",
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
    addTopicBtn.addEventListener("click", () => openTopicModal());
  }
  if (emptyAddTopicBtn) {
    emptyAddTopicBtn.addEventListener("click", () => openTopicModal());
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
      if (activeTopicTab === "sentences") openSentenceModal(null, activeTopicId);
      else openWordModal(null, activeTopicId);
    });
  }
  if (emptyAddSentenceTabBtn) {
    emptyAddSentenceTabBtn.addEventListener("click", () => openSentenceModal(null, activeTopicId));
  }
  if (emptyAddWordTabBtn) {
    emptyAddWordTabBtn.addEventListener("click", () => openWordModal(null, activeTopicId));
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
  if (topicModalCancelBtn) topicModalCancelBtn.addEventListener("click", closeTopicModal);
  if (topicModal) {
    topicModal.addEventListener("click", (e) => {
      if (e.target === topicModal) closeTopicModal();
    });
  }
  if (topicForm) topicForm.addEventListener("submit", handleTopicFormSubmit);

  // Topic Delete events
  if (topicDeleteCancelBtn) topicDeleteCancelBtn.addEventListener("click", closeTopicDeleteDialog);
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
  toastMessage.textContent = message;

  if (type === "error") {
    toastIcon.setAttribute("data-lucide", "alert-circle");
    toast.style.borderLeft = "4px solid var(--danger-text)";
  } else {
    toastIcon.setAttribute("data-lucide", "check-circle");
    toast.style.borderLeft = "none";
  }

  lucide.createIcons();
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
  const tenseFilters = tenseFilterContainer.querySelectorAll(".filter-pill");
  tenseFilters.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      tenseFilters.forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      const group = e.target.getAttribute("data-group");
      renderGrammarTenses(group);
    });
  });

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

  // Color mapping based on theme
  const backgroundColors = labels.map((label) => {
    if (label.includes("Present")) return "rgba(16, 185, 129, 0.22)"; // emerald
    if (label.includes("Past")) return "rgba(245, 158, 11, 0.22)"; // amber
    return "rgba(99, 102, 241, 0.22)"; // indigo
  });

  const borderColors = labels.map((label) => {
    if (label.includes("Present")) return "#059669";
    if (label.includes("Past")) return "#d97706";
    return "#4f46e5";
  });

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
          borderWidth: 1.5,
          borderRadius: 6,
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
          backgroundColor: "#2d3139",
          titleFont: { family: "Plus Jakarta Sans", size: 13, weight: "700" },
          bodyFont: { family: "Plus Jakarta Sans", size: 12 },
          padding: 12,
          cornerRadius: 8,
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
              family: "Plus Jakarta Sans",
              size: 10,
              weight: "600",
            },
            color: "#626875",
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: "#e2e8f0",
          },
          ticks: {
            stepSize: 1,
            font: {
              family: "Plus Jakarta Sans",
              size: 11,
            },
            color: "#949ca8",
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
if (sentModalCancelBtn) sentModalCancelBtn.addEventListener("click", closeSentenceModal);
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
            <img class="video-thumbnail" src="${thumbnailUri}" alt="${escapedTitle}" loading="lazy" />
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
    { key: "slime", name: "Neon Slime", body: "#10b981", glow: "#34d399", eye: "#fef08a", scale: 0.92 },
    { key: "goblin", name: "Shadow Goblin", body: "#8b5cf6", glow: "#c084fc", eye: "#f43f5e", scale: 1.0 },
    { key: "gargoyle", name: "Cyber Gargoyle", body: "#ef4444", glow: "#fb7185", eye: "#fde047", scale: 1.08 },
    { key: "boss", name: "Crimson Overlord", body: "#dc2626", glow: "#f97316", eye: "#fef08a", scale: 1.24 },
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
  const WaveCanvas = {
    canvas: null,
    ctx: null,
    rafId: null,
    running: false,
    width: 960,
    height: 210,
    time: 0,
    stars: [],
    snowflakes: [],
    particles: [],
    projectiles: [],
    shockwaves: [],
    floatTexts: [],

    // Dynamic battle state
    monsterTier: MONSTER_TIERS[0],
    monsterProgress: 0, // 0 (right edge) -> 1 (fortress gate)
    monsterAlive: true,
    monsterRecoil: 0,
    monsterHitFlash: 0,
    defenderRecoil: 0,
    defenderHitFlash: 0,
    chargeRatio: 0,
    weaponColor: "#38bdf8",
    weaponGlow: "rgba(56, 189, 248, 0.7)",
    hasShield: false,
    isFrozen: false,
    isDanger: false,
    shakePower: 0,
    sizeK: 1.3,
    dustTimer: 0,

    init(canvasEl) {
      if (!canvasEl) return;
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext ? canvasEl.getContext("2d") : null;
      if (!this.ctx) return;

      this.stars = Array.from({ length: 42 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.62,
        r: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      }));
      this.snowflakes = Array.from({ length: 34 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.2,
        speed: 0.002 + Math.random() * 0.004,
        drift: (Math.random() - 0.5) * 0.0015,
      }));
      this.resize();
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
      // Scale all actors to the stage height so heroes & monsters feel big and impactful
      this.sizeK = Math.max(1.15, Math.min(1.75, this.height / 255));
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
      this.chargeRatio = 0;
      this.hasShield = hasShield;
      this.isFrozen = false;
      this.isDanger = false;
      this.updateWeaponByStreak(streak);
    },

    updateWeaponByStreak(streak) {
      if (streak >= 4) {
        this.weaponColor = "#facc15";
        this.weaponGlow = "rgba(250, 204, 21, 0.85)";
        return "Solar Nova";
      }
      if (streak >= 2) {
        this.weaponColor = "#c084fc";
        this.weaponGlow = "rgba(192, 132, 252, 0.85)";
        return "Plasma Beam";
      }
      this.weaponColor = "#38bdf8";
      this.weaponGlow = "rgba(56, 189, 248, 0.85)";
      return "Energy Bolt";
    },

    getDefenderPos() {
      const groundY = this.height * 0.70;
      const k = this.sizeK;
      const towerX = this.width * 0.045;
      return { x: towerX + (this.width * 0.145 + 4 - towerX) * k, y: groundY - 104 * k };
    },

    getMonsterScale() {
      return this.monsterTier.scale * this.sizeK * 1.18;
    },

    getMonsterPos() {
      const startX = this.width * 0.86;
      const endX = this.width * 0.24;
      const clamped = Math.max(0, Math.min(1, this.monsterProgress));
      const x = startX - (startX - endX) * clamped + this.monsterRecoil;
      const groundY = this.height * 0.70;
      const s = this.getMonsterScale();
      const bob = this.isFrozen || !this.monsterAlive ? 0 : Math.abs(Math.sin(this.time * 6.5)) * 6 * this.sizeK;
      return { x, y: groundY - 23 * s - bob };
    },

    spawnParticles(x, y, color, count = 18, speed = 170) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.9) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 35,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          r: 2 + Math.random() * 3.5,
          color,
        });
      }
    },

    spawnShockwave(x, y, color, maxR = 64) {
      this.shockwaves.push({ x, y, r: 8, maxR, color, life: 0.38, maxLife: 0.38 });
    },

    spawnFloatText(x, y, text, color) {
      this.floatTexts.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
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
        radius: 4,
        speed: 1050,
        kind: "chip",
      });
    },

    // Full kill shot on correct answer
    fireKillShot(points, isCrit = false) {
      if (!this.ctx) return;
      const def = this.getDefenderPos();
      const mon = this.getMonsterPos();
      this.defenderRecoil = -10;
      this.projectiles.push({
        x: def.x + 24,
        y: def.y - 6,
        tx: mon.x,
        ty: mon.y,
        color: isCrit ? "#facc15" : this.weaponColor,
        radius: isCrit ? 10 : 7,
        speed: 1250,
        kind: "kill",
        points,
        isCrit,
      });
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
        color: "#ef4444",
        radius: 9,
        speed: 980,
        kind: blockedByShield ? "shield-block" : "enemy-hit",
        onImpact,
      });
    },

    update(dt) {
      this.time += dt;
      this.resize();

      this.monsterRecoil *= Math.pow(0.05, dt);
      this.defenderRecoil *= Math.pow(0.03, dt);
      if (this.monsterHitFlash > 0) this.monsterHitFlash = Math.max(0, this.monsterHitFlash - dt * 4);
      if (this.defenderHitFlash > 0) this.defenderHitFlash = Math.max(0, this.defenderHitFlash - dt * 3);
      if (this.shakePower > 0) this.shakePower = Math.max(0, this.shakePower - dt * 28);

      // Update projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        const dist = Math.hypot(dx, dy);
        const step = p.speed * dt;

        // Trail spark
        if (Math.random() < 0.7) {
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 30,
            life: 0.16,
            maxLife: 0.16,
            r: p.radius * 0.55,
            color: p.color,
          });
        }

        if (dist <= step + 6) {
          if (p.kind === "chip") {
            this.monsterRecoil = 10;
            this.monsterHitFlash = 0.7;
            this.spawnParticles(p.tx, p.ty, p.color, 7, 110);
          } else if (p.kind === "kill") {
            this.monsterAlive = false;
            this.shakePower = p.isCrit ? 8 : 5;
            this.spawnParticles(p.tx, p.ty, this.monsterTier.glow, 28, 220);
            this.spawnParticles(p.tx, p.ty, "#ffffff", 10, 160);
            this.spawnShockwave(p.tx, p.ty, p.color, p.isCrit ? 84 : 62);
            this.spawnFloatText(
              p.tx,
              p.ty - 20,
              p.isCrit ? `CRIT +${p.points}!` : `+${p.points}`,
              p.isCrit ? "#fde047" : "#6ee7b7"
            );
          } else if (p.kind === "shield-block") {
            this.hasShield = false;
            this.monsterRecoil = 28;
            this.shakePower = 6;
            this.spawnParticles(p.tx, p.ty, "#38bdf8", 26, 200);
            this.spawnShockwave(p.tx, p.ty, "#38bdf8", 72);
            this.spawnFloatText(p.tx + 10, p.ty - 24, "SHIELD BLOCKED! 🛡️", "#7dd3fc");
            if (p.onImpact) p.onImpact();
          } else if (p.kind === "enemy-hit") {
            this.defenderHitFlash = 1;
            this.defenderRecoil = -12;
            this.shakePower = 10;
            this.spawnParticles(p.tx, p.ty, "#ef4444", 26, 210);
            this.spawnParticles(p.tx, p.ty, "#fde047", 10, 150);
            this.spawnShockwave(p.tx, p.ty, "#ef4444", 72);
            this.spawnFloatText(p.tx + 12, p.ty - 26, "-1 ❤️", "#fca5a5");
            if (p.onImpact) p.onImpact();
          }
          this.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * step;
          p.y += (dy / dist) * step;
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 260 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Update shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const t = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.r = 8 + (sw.maxR - 8) * t;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      // Update floating texts
      for (let i = this.floatTexts.length - 1; i >= 0; i--) {
        const ft = this.floatTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatTexts.splice(i, 1);
      }

      // Snowflakes when frozen
      if (this.isFrozen) {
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

    draw() {
      const ctx = this.ctx;
      if (!ctx) return;
      const W = this.width;
      const H = this.height;
      const groundY = H * 0.70;

      // Keep floating target card locked smoothly above the moving monster
      syncFloatingTargetCard();

      ctx.save();
      if (this.shakePower > 0.2) {
        const sx = (Math.random() - 0.5) * this.shakePower;
        const sy = (Math.random() - 0.5) * this.shakePower;
        ctx.translate(sx, sy);
      }

      // 1. Rich Twilight-Indigo Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      if (this.isFrozen) {
        skyGrad.addColorStop(0, "#041226");
        skyGrad.addColorStop(0.5, "#0c2d4d");
        skyGrad.addColorStop(1, "#164e63");
      } else {
        skyGrad.addColorStop(0, "#050816");
        skyGrad.addColorStop(0.45, "#111638");
        skyGrad.addColorStop(0.82, "#1e1b4b");
        skyGrad.addColorStop(1, "#2a2359");
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // 1b. Flowing Aurora Borealis Ribbon
      ctx.save();
      const auroraGrad = ctx.createLinearGradient(W * 0.1, 0, W * 0.9, groundY * 0.65);
      if (this.isFrozen) {
        auroraGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        auroraGrad.addColorStop(0.35, "rgba(56, 189, 248, 0.18)");
        auroraGrad.addColorStop(0.65, "rgba(186, 230, 253, 0.16)");
        auroraGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      } else {
        auroraGrad.addColorStop(0, "rgba(99, 102, 241, 0)");
        auroraGrad.addColorStop(0.3, "rgba(139, 92, 246, 0.16)");
        auroraGrad.addColorStop(0.6, "rgba(45, 212, 191, 0.14)");
        auroraGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
      }
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, groundY * 0.36);
      for (let ax = 0; ax <= W; ax += 48) {
        const wave = Math.sin(ax * 0.008 + this.time * 0.65) * 18 + Math.cos(ax * 0.015 - this.time * 0.4) * 9;
        ctx.lineTo(ax, groundY * 0.28 + wave);
      }
      ctx.lineTo(W, groundY * 0.56);
      for (let ax = W; ax >= 0; ax -= 48) {
        const wave = Math.sin(ax * 0.008 + this.time * 0.65 + 1.2) * 16;
        ctx.lineTo(ax, groundY * 0.48 + wave);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2. Twinkling Stars + Luminous Full Moon with Atmospheric Halo
      this.stars.forEach((s) => {
        const alpha = 0.25 + 0.65 * Math.abs(Math.sin(this.time * 1.6 + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const moonX = W * 0.82;
      const moonY = H * 0.19;
      ctx.save();
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 68);
      moonHalo.addColorStop(0, "rgba(254, 249, 195, 0.32)");
      moonHalo.addColorStop(0.45, "rgba(165, 180, 252, 0.12)");
      moonHalo.addColorStop(1, "rgba(165, 180, 252, 0)");
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fef9c3";
      ctx.shadowColor = "rgba(254, 249, 195, 0.65)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
      ctx.fill();
      // Subtle moon craters
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(217, 199, 138, 0.35)";
      ctx.beginPath();
      ctx.arc(moonX - 5, moonY - 4, 4, 0, Math.PI * 2);
      ctx.arc(moonX + 6, moonY + 3, 3, 0, Math.PI * 2);
      ctx.arc(moonX - 1, moonY + 7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2b. Shooting Star streak (every ~7s)
      const ssCycle = (this.time % 7) / 7;
      if (ssCycle < 0.12) {
        const t = ssCycle / 0.12;
        const sx = W * (0.25 + 0.5 * t);
        const sy = H * (0.06 + 0.16 * t);
        ctx.save();
        const ssGrad = ctx.createLinearGradient(sx - 70, sy - 22, sx, sy);
        ssGrad.addColorStop(0, "rgba(255,255,255,0)");
        ssGrad.addColorStop(1, `rgba(255,255,255,${(0.9 * (1 - t)).toFixed(2)})`);
        ctx.strokeStyle = ssGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 70, sy - 22);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.restore();
      }

      // 2c. Drifting soft night clouds
      for (let c = 0; c < 4; c++) {
        const cx = ((c * 0.29 + this.time * (0.006 + c * 0.002)) % 1.3) * W - W * 0.15;
        const cy = H * (0.12 + c * 0.07);
        const cr = 26 + c * 7;
        ctx.save();
        ctx.fillStyle = this.isFrozen ? "rgba(186, 230, 253, 0.07)" : "rgba(165, 180, 252, 0.07)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, cr * 2.4, cr * 0.55, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cr * 0.9, cy - cr * 0.3, cr * 1.3, cr * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Multi-Layer Parallax Mountain Silhouettes + Horizon Mist
      // Layer A: Far misty peaks
      ctx.fillStyle = "rgba(30, 27, 75, 0.62)";
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W * 0.08, groundY - 62);
      ctx.lineTo(W * 0.2, groundY - 30);
      ctx.lineTo(W * 0.36, groundY - 78);
      ctx.lineTo(W * 0.52, groundY - 36);
      ctx.lineTo(W * 0.68, groundY - 84);
      ctx.lineTo(W * 0.84, groundY - 40);
      ctx.lineTo(W * 0.94, groundY - 68);
      ctx.lineTo(W, groundY - 32);
      ctx.lineTo(W, groundY);
      ctx.closePath();
      ctx.fill();

      // Layer B: Mid-ground dark ridge
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.quadraticCurveTo(W * 0.18, groundY - 44, W * 0.38, groundY - 18);
      ctx.quadraticCurveTo(W * 0.62, groundY - 52, W * 0.82, groundY - 22);
      ctx.quadraticCurveTo(W * 0.92, groundY - 34, W, groundY - 14);
      ctx.lineTo(W, groundY);
      ctx.closePath();
      ctx.fill();

      // Layer C: Pine forest silhouettes along the horizon
      ctx.fillStyle = "rgba(8, 12, 28, 0.92)";
      for (let tx = W * 0.2; tx < W * 0.98; tx += 26) {
        const seed = Math.sin(tx * 12.9898) * 43758.5453;
        const rnd = seed - Math.floor(seed);
        const th = (18 + rnd * 26) * Math.min(1.4, this.sizeK);
        const tw = th * 0.42;
        ctx.beginPath();
        ctx.moveTo(tx, groundY - th);
        ctx.lineTo(tx + tw, groundY);
        ctx.lineTo(tx - tw, groundY);
        ctx.closePath();
        ctx.fill();
      }

      // Horizon Atmospheric Mist Glow
      const mistGrad = ctx.createLinearGradient(0, groundY - 52, 0, groundY);
      mistGrad.addColorStop(0, "rgba(99, 102, 241, 0)");
      mistGrad.addColorStop(1, this.isFrozen ? "rgba(56, 189, 248, 0.22)" : "rgba(129, 140, 248, 0.16)");
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, groundY - 52, W, 52);

      // Floating Ambient Fireflies
      for (let f = 0; f < 10; f++) {
        const fx = ((f * 0.11 + this.time * 0.012) % 1) * W;
        const fy = groundY - 24 - Math.abs(Math.sin(this.time * 0.9 + f * 1.7)) * 76;
        const fa = 0.25 + 0.5 * Math.abs(Math.sin(this.time * 2.2 + f));
        ctx.fillStyle = this.isFrozen ? `rgba(186, 230, 253, ${fa.toFixed(2)})` : `rgba(167, 243, 208, ${fa.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Sculpted Stone Ground & Glowing Arcane Battle Lane
      const gGrad = ctx.createLinearGradient(0, groundY, 0, H);
      gGrad.addColorStop(0, "#172038");
      gGrad.addColorStop(0.35, "#0f172a");
      gGrad.addColorStop(1, "#070b14");
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, groundY, W, H - groundY);

      // Glowing Horizon Edge Line
      const edgeGrad = ctx.createLinearGradient(0, groundY, W, groundY);
      edgeGrad.addColorStop(0, this.isDanger ? "rgba(239, 68, 68, 0.85)" : "rgba(99, 102, 241, 0.7)");
      edgeGrad.addColorStop(0.35, "rgba(56, 189, 248, 0.5)");
      edgeGrad.addColorStop(1, "rgba(99, 102, 241, 0.25)");
      ctx.strokeStyle = this.isFrozen ? "rgba(125, 211, 252, 0.85)" : edgeGrad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      // Grass tufts & pebbles along the battle lane edge
      ctx.strokeStyle = this.isFrozen ? "rgba(186, 230, 253, 0.45)" : "rgba(52, 211, 153, 0.32)";
      ctx.lineWidth = 1.4;
      for (let gx = 10; gx < W; gx += 17) {
        const seed = Math.sin(gx * 78.233) * 12345.678;
        const rnd = seed - Math.floor(seed);
        const sway = Math.sin(this.time * 2 + gx * 0.05) * 1.5;
        const gh = 4 + rnd * 6;
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 2 + sway, groundY - gh);
        ctx.moveTo(gx + 3, groundY);
        ctx.lineTo(gx + 4 + sway, groundY - gh * 0.7);
        ctx.stroke();
      }

      // Glowing arcane runes along the lane, lighting up where the monster walks
      const monXForLane = this.monsterAlive ? this.getMonsterPos().x : -999;
      for (let gx = W * 0.22; gx < W * 0.9; gx += 54) {
        const near = Math.max(0, 1 - Math.abs(gx - monXForLane) / 140);
        const a = 0.08 + near * 0.55;
        ctx.fillStyle = this.isDanger ? `rgba(248, 113, 113, ${a.toFixed(2)})` : `rgba(129, 140, 248, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(gx, groundY + 12, 12, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4b. Glowing Monster Spawn Portal (Right edge)
      this.drawSpawnPortal(ctx, W * 0.93, groundY);

      // 5. Detailed Torchlit Arcane Citadel Watchtower (Left) — scaled up as one group
      const towerX = W * 0.045;
      ctx.save();
      ctx.translate(towerX, groundY);
      ctx.scale(this.sizeK, this.sizeK);
      ctx.translate(-towerX, -groundY);
      const towerW = Math.max(76, W * 0.115);
      const towerH = 82;
      const towerTop = groundY - towerH;

      // Tower main body with stone gradient
      const tGrad = ctx.createLinearGradient(towerX, towerTop, towerX + towerW, towerTop);
      if (this.defenderHitFlash > 0.1) {
        tGrad.addColorStop(0, "#7f1d1d");
        tGrad.addColorStop(1, "#991b1b");
      } else {
        tGrad.addColorStop(0, "#1e293b");
        tGrad.addColorStop(0.65, "#28354d");
        tGrad.addColorStop(1, "#162033");
      }
      ctx.fillStyle = tGrad;
      ctx.strokeStyle = this.defenderHitFlash > 0.1 ? "#f87171" : "rgba(148, 163, 184, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(towerX, towerTop, towerW, towerH, [4, 4, 0, 0]);
      ctx.fill();
      ctx.stroke();

      // Subtle stone brick courses
      ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
      ctx.lineWidth = 1;
      for (let row = 1; row <= 4; row++) {
        const ry = towerTop + row * 16;
        ctx.beginPath();
        ctx.moveTo(towerX + 2, ry);
        ctx.lineTo(towerX + towerW - 2, ry);
        ctx.stroke();
      }

      // Crenellations / Battlements with highlight cap
      const merlonCount = 4;
      const merlonW = (towerW - 10) / merlonCount;
      for (let b = 0; b < merlonCount; b++) {
        const bx = towerX + 3 + b * merlonW;
        ctx.fillStyle = "#28354d";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
        ctx.fillRect(bx, towerTop - 11, merlonW - 4, 11);
        ctx.strokeRect(bx, towerTop - 11, merlonW - 4, 11);
      }

      // Fluttering Royal Indigo Banner on left edge of tower
      const poleX = towerX + 8;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(poleX, towerTop - 10);
      ctx.lineTo(poleX, towerTop - 44);
      ctx.stroke();
      const flagWave = Math.sin(this.time * 5.2) * 3;
      ctx.fillStyle = "#6366f1";
      ctx.beginPath();
      ctx.moveTo(poleX + 1, towerTop - 43);
      ctx.quadraticCurveTo(poleX + 14, towerTop - 46 + flagWave, poleX + 24, towerTop - 38 - flagWave);
      ctx.lineTo(poleX + 19, towerTop - 34);
      ctx.lineTo(poleX + 24, towerTop - 29 - flagWave);
      ctx.quadraticCurveTo(poleX + 13, towerTop - 31 + flagWave, poleX + 1, towerTop - 29);
      ctx.closePath();
      ctx.fill();

      // Warm Glowing Arched Citadel Windows
      const winY = towerTop + 20;
      [towerX + towerW * 0.28, towerX + towerW * 0.72].forEach((wx) => {
        ctx.save();
        ctx.fillStyle = "#fbbf24";
        ctx.shadowColor = "rgba(251, 191, 36, 0.8)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(wx, winY, 4.5, Math.PI, 0);
        ctx.lineTo(wx + 4.5, winY + 9);
        ctx.lineTo(wx - 4.5, winY + 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Flickering Torch Brazier on right parapet corner
      const torchX = towerX + towerW - 6;
      const torchY = towerTop - 12;
      const flicker = 0.85 + Math.sin(this.time * 17) * 0.15;
      ctx.save();
      const torchGlow = ctx.createRadialGradient(torchX, torchY - 4, 2, torchX, torchY - 4, 28 * flicker);
      torchGlow.addColorStop(0, "rgba(251, 146, 60, 0.55)");
      torchGlow.addColorStop(0.5, "rgba(249, 115, 22, 0.18)");
      torchGlow.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = torchGlow;
      ctx.beginPath();
      ctx.arc(torchX, torchY - 4, 28 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(torchX, torchY - 3, 3.2 * flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Glowing Arcane Portal Gate Arch
      ctx.save();
      const gateX = towerX + towerW * 0.5;
      const gateGrad = ctx.createLinearGradient(gateX, groundY - 30, gateX, groundY);
      gateGrad.addColorStop(0, "rgba(99, 102, 241, 0.55)");
      gateGrad.addColorStop(1, "#090d1a");
      ctx.fillStyle = gateGrad;
      ctx.strokeStyle = "rgba(129, 140, 248, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(gateX, groundY - 18, 15, Math.PI, 0);
      ctx.lineTo(gateX + 15, groundY);
      ctx.lineTo(gateX - 15, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 6. Detailed Arcane Ranger Hero on Watchtower
      const dx = W * 0.145 + this.defenderRecoil;
      const dy = towerTop - 11;

      // Animated Flowing Cloak
      ctx.save();
      const capeGrad = ctx.createLinearGradient(dx - 24, dy - 22, dx, dy);
      capeGrad.addColorStop(0, "#4338ca");
      capeGrad.addColorStop(1, "#818cf8");
      ctx.fillStyle = capeGrad;
      const cw = Math.sin(this.time * 6.5) * 4;
      ctx.beginPath();
      ctx.moveTo(dx - 3, dy - 22);
      ctx.quadraticCurveTo(dx - 16, dy - 14 + cw, dx - 24, dy - 1 + cw * 0.8);
      ctx.lineTo(dx - 8, dy - 2);
      ctx.closePath();
      ctx.fill();

      // Armored Torso & Legs
      ctx.fillStyle = "#334155";
      ctx.fillRect(dx - 5, dy - 10, 4, 10);
      ctx.fillRect(dx + 1, dy - 10, 4, 10);

      const armorGrad = ctx.createLinearGradient(dx - 7, dy - 24, dx + 7, dy - 8);
      armorGrad.addColorStop(0, "#f1f5f9");
      armorGrad.addColorStop(1, "#94a3b8");
      ctx.fillStyle = armorGrad;
      ctx.beginPath();
      ctx.roundRect(dx - 7, dy - 24, 14, 16, 4);
      ctx.fill();

      // Hooded Helmet + Glowing Visor
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(dx, dy - 31, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.weaponColor;
      ctx.shadowColor = this.weaponColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(dx + 1, dy - 33, 7.5, 4, 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Sleek Arcane Rail-Cannon / Energy Bow
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(dx + 3, dy - 16);
      ctx.lineTo(dx + 25, dy - 16);
      ctx.stroke();
      ctx.strokeStyle = this.weaponColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx + 10, dy - 16);
      ctx.lineTo(dx + 24, dy - 16);
      ctx.stroke();
      ctx.restore();

      // Live Typing Charge Orb at weapon tip!
      if (this.chargeRatio > 0.01 && this.monsterAlive) {
        const orbR = 4 + this.chargeRatio * 10 + Math.sin(this.time * 18) * 1.5;
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = this.weaponColor;
        ctx.shadowBlur = 16 + this.chargeRatio * 18;
        ctx.beginPath();
        ctx.arc(dx + 27, dy - 16, orbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = this.weaponColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(dx + 27, dy - 16, orbR + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shield Dome around Fortress if active
      if (this.hasShield) {
        ctx.save();
        const pulse = 0.32 + 0.14 * Math.sin(this.time * 4.5);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(pulse + 0.45).toFixed(2)})`;
        ctx.fillStyle = `rgba(56, 189, 248, ${(pulse * 0.3).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(towerX + towerW * 0.55, groundY - 40, 72, -Math.PI * 0.55, Math.PI * 0.52);
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore(); // end scaled citadel group

      // 7. Tether String from Fixed Sky Cloud -> Approaching Monster + Monster itself
      if (this.monsterAlive) {
        const mon = this.getMonsterPos();
        if (state.phase === "answering") {
          this.drawCloudTether(ctx, W, mon);
        }
        this.drawMonster(ctx, mon.x, mon.y, this.monsterTier);
      }

      // 8. Projectiles
      this.projectiles.forEach((p) => {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 9. Shockwaves
      this.shockwaves.forEach((sw) => {
        const alpha = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 10. Particles
      this.particles.forEach((pt) => {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 11. Frozen Snowflakes Overlay
      if (this.isFrozen) {
        ctx.fillStyle = "rgba(224, 242, 254, 0.82)";
        this.snowflakes.forEach((sf) => {
          ctx.beginPath();
          ctx.arc(sf.x * W, sf.y * H, sf.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 11b. Danger red vignette inside the stage when the monster is close
      if (this.isDanger && !this.isFrozen) {
        const pulse = 0.18 + 0.12 * Math.abs(Math.sin(this.time * 5));
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
        vg.addColorStop(0, "rgba(220, 38, 38, 0)");
        vg.addColorStop(1, `rgba(220, 38, 38, ${pulse.toFixed(2)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }
      // Boss wave: crimson sky tint
      if (this.monsterTier.key === "boss" && this.monsterAlive) {
        ctx.fillStyle = "rgba(127, 29, 29, 0.12)";
        ctx.fillRect(0, 0, W, groundY);
      }

      // 12. Floating Combat Texts
      this.floatTexts.forEach((ft) => {
        const alpha = Math.max(0, ft.life / ft.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "800 16px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = ft.color;
        ctx.shadowColor = "rgba(0,0,0,0.75)";
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      ctx.restore();
    },

    drawSpawnPortal(ctx, px, groundY) {
      const k = this.sizeK;
      const py = groundY - 34 * k;
      const rx = 20 * k;
      const ry = 34 * k;
      const portalColor = this.monsterTier.glow || "#a855f7";
      ctx.save();
      // Outer aura
      const aura = ctx.createRadialGradient(px, py, 4, px, py, ry * 1.6);
      aura.addColorStop(0, "rgba(168, 85, 247, 0.45)");
      aura.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, ry * 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Swirling vortex core
      const core = ctx.createRadialGradient(px, py, 2, px, py, ry);
      core.addColorStop(0, "#0b0420");
      core.addColorStop(0.6, "#3b0764");
      core.addColorStop(1, "rgba(168, 85, 247, 0.85)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rotating rings
      ctx.strokeStyle = portalColor;
      ctx.lineWidth = 2;
      ctx.shadowColor = portalColor;
      ctx.shadowBlur = 14;
      for (let r = 0; r < 3; r++) {
        const rot = this.time * (1.4 + r * 0.6) + r * 2;
        ctx.beginPath();
        ctx.ellipse(px, py, rx * (1 - r * 0.22), ry * (1 - r * 0.22), 0, rot, rot + Math.PI * 1.2);
        ctx.stroke();
      }
      // Stone frame pillars
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(px - rx - 8 * k, groundY - 74 * k, 7 * k, 74 * k);
      ctx.fillRect(px + rx + 1 * k, groundY - 74 * k, 7 * k, 74 * k);
      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.arc(px - rx - 4.5 * k, groundY - 78 * k, 3.5 * k, 0, Math.PI * 2);
      ctx.arc(px + rx + 4.5 * k, groundY - 78 * k, 3.5 * k, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawCloudTether(ctx, W, mon) {
      const cardH = el.targetCard ? el.targetCard.offsetHeight || 86 : 86;
      const startX = W * 0.5;
      const startY = 48 + cardH - 2;
      const endX = mon.x;
      const endY = mon.y - 26 * this.getMonsterScale();

      const midX = (startX + endX) * 0.5;
      const midY = Math.max(startY + 20, (startY + endY) * 0.5 + 18);

      let strokeColor = "rgba(165, 180, 252, 0.52)";
      let dotColor = "#a5b4fc";
      if (this.isFrozen) {
        strokeColor = "rgba(125, 211, 252, 0.85)";
        dotColor = "#bae6fd";
      } else if (this.isDanger) {
        strokeColor = "rgba(248, 113, 113, 0.9)";
        dotColor = "#fca5a5";
      } else if (this.chargeRatio > 0) {
        strokeColor = "rgba(56, 189, 248, 0.85)";
        dotColor = "#7dd3fc";
      }

      ctx.save();
      // Soft outer glow tether
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -this.time * 26;
      ctx.shadowColor = dotColor;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Anchor nodes + subtle target reticle ring on monster head
      ctx.setLineDash([]);
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(startX, startY, 3.5, 0, Math.PI * 2);
      ctx.arc(endX, endY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(endX, endY, 7 + Math.sin(this.time * 6) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },

    drawMonster(ctx, x, y, tier) {
      const s = this.getMonsterScale();
      const isHit = this.monsterHitFlash > 0.15;

      ctx.save();
      ctx.translate(x, y);

      // Soft Ground Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(0, 23 * s, 25 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Danger Red Aura when timer <= 5s
      if (this.isDanger && !this.isFrozen) {
        const pulseR = 34 * s + Math.sin(this.time * 16) * 4;
        ctx.strokeStyle = "rgba(239, 68, 68, 0.8)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.shadowColor = tier.glow;
      ctx.shadowBlur = this.isDanger ? 24 : 16;

      if (tier.key === "slime") {
        // Richly Shaded Translucent Neon Slime with Squash & Stretch + Glossy Highlight
        const squash = this.isFrozen ? 0 : Math.sin(this.time * 6.5) * 0.08;
        ctx.scale(1 + squash, 1 - squash);

        const slimeGrad = ctx.createRadialGradient(-6 * s, -6 * s, 3 * s, 0, 6 * s, 26 * s);
        if (isHit) {
          slimeGrad.addColorStop(0, "#ffffff");
          slimeGrad.addColorStop(1, "#a7f3d0");
        } else {
          slimeGrad.addColorStop(0, "#6ee7b7");
          slimeGrad.addColorStop(0.55, "#10b981");
          slimeGrad.addColorStop(1, "#065f46");
        }
        ctx.fillStyle = slimeGrad;
        ctx.beginPath();
        ctx.arc(0, 3 * s, 22 * s, Math.PI, 0);
        ctx.lineTo(24 * s, 19 * s);
        ctx.quadraticCurveTo(0, 26 * s, -24 * s, 19 * s);
        ctx.closePath();
        ctx.fill();

        // Glossy specular shine + inner jelly bubbles
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
        ctx.beginPath();
        ctx.ellipse(-8 * s, -8 * s, 6 * s, 3 * s, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(167, 243, 208, 0.35)";
        ctx.beginPath();
        ctx.arc(9 * s, 10 * s, 3.2 * s, 0, Math.PI * 2);
        ctx.arc(-11 * s, 13 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (tier.key === "goblin") {
        // Detailed Hooded Shadow Goblin Rogue
        const stride = this.isFrozen ? 0 : Math.sin(this.time * 10) * 4 * s;
        ctx.fillStyle = "#3b0764";
        ctx.fillRect(-9 * s + stride, 14 * s, 5 * s, 9 * s);
        ctx.fillRect(4 * s - stride, 14 * s, 5 * s, 9 * s);

        // Tattered cloak body
        const gobGrad = ctx.createLinearGradient(0, -18 * s, 0, 20 * s);
        gobGrad.addColorStop(0, isHit ? "#ffffff" : "#a855f7");
        gobGrad.addColorStop(1, isHit ? "#e9d5ff" : "#4c1d95");
        ctx.fillStyle = gobGrad;
        ctx.beginPath();
        ctx.moveTo(-16 * s, 18 * s);
        ctx.lineTo(-14 * s, -12 * s);
        ctx.quadraticCurveTo(0, -24 * s, 14 * s, -12 * s);
        ctx.lineTo(18 * s, 18 * s);
        ctx.lineTo(8 * s, 14 * s);
        ctx.lineTo(0, 19 * s);
        ctx.lineTo(-8 * s, 14 * s);
        ctx.closePath();
        ctx.fill();

        // Pointed Horns / Ears
        ctx.fillStyle = isHit ? "#ffffff" : "#c084fc";
        ctx.beginPath();
        ctx.moveTo(-12 * s, -12 * s);
        ctx.lineTo(-22 * s, -24 * s);
        ctx.lineTo(-5 * s, -16 * s);
        ctx.moveTo(12 * s, -12 * s);
        ctx.lineTo(22 * s, -24 * s);
        ctx.lineTo(5 * s, -16 * s);
        ctx.fill();

        // Glowing Arcane Dagger pointing left
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-14 * s, 4 * s);
        ctx.lineTo(-27 * s, -2 * s);
        ctx.stroke();
      } else {
        // Cyber Gargoyle / Crimson Overlord Boss with Layered Wings & Armor Core
        const wingFlap = this.isFrozen ? 0 : Math.sin(this.time * 9) * 10 * s;
        const wingGrad = ctx.createLinearGradient(0, -26 * s, 0, 12 * s);
        wingGrad.addColorStop(0, "#991b1b");
        wingGrad.addColorStop(1, "#450a0a");
        ctx.fillStyle = wingGrad;
        ctx.beginPath();
        ctx.moveTo(-8 * s, -6 * s);
        ctx.lineTo(-38 * s, -24 * s + wingFlap);
        ctx.lineTo(-28 * s, -2 * s + wingFlap * 0.4);
        ctx.lineTo(-22 * s, 9 * s);
        ctx.moveTo(8 * s, -6 * s);
        ctx.lineTo(38 * s, -24 * s + wingFlap);
        ctx.lineTo(28 * s, -2 * s + wingFlap * 0.4);
        ctx.lineTo(22 * s, 9 * s);
        ctx.fill();

        // Armored Body
        const bossGrad = ctx.createLinearGradient(0, -22 * s, 0, 22 * s);
        bossGrad.addColorStop(0, isHit ? "#ffffff" : "#ef4444");
        bossGrad.addColorStop(1, isHit ? "#fecaca" : "#7f1d1d");
        ctx.fillStyle = bossGrad;
        ctx.beginPath();
        ctx.roundRect(-19 * s, -20 * s, 38 * s, 41 * s, 10 * s);
        ctx.fill();

        // Glowing Chest Reactor Core
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(-2 * s, 7 * s, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();

        if (tier.key === "boss") {
          // Floating Golden Crown
          ctx.fillStyle = "#facc15";
          ctx.shadowColor = "#facc15";
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(-13 * s, -22 * s);
          ctx.lineTo(-11 * s, -35 * s);
          ctx.lineTo(-4 * s, -26 * s);
          ctx.lineTo(0, -37 * s);
          ctx.lineTo(4 * s, -26 * s);
          ctx.lineTo(11 * s, -35 * s);
          ctx.lineTo(13 * s, -22 * s);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Expressive Glowing Eyes + Angry Brow facing left (toward Hero)
      ctx.shadowBlur = 10;
      ctx.shadowColor = tier.eye;
      ctx.fillStyle = tier.eye;
      ctx.beginPath();
      ctx.ellipse(-9 * s, -2 * s, 3.6 * s, 4.2 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(2 * s, -2 * s, 3.6 * s, 4.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pupils
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-10.2 * s, -2 * s, 1.5 * s, 0, Math.PI * 2);
      ctx.arc(0.8 * s, -2 * s, 1.5 * s, 0, Math.PI * 2);
      ctx.fill();

      // Ice Crystal Block if Frozen!
      if (this.isFrozen) {
        ctx.shadowBlur = 16;
        ctx.shadowColor = "#38bdf8";
        ctx.fillStyle = "rgba(186, 230, 253, 0.36)";
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-29 * s, -31 * s, 58 * s, 56 * s, 10);
        ctx.fill();
        ctx.stroke();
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
    gameMode: "mixed", // 'mixed' | 'vi-en' | 'en-vi'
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
    if (total > 1 && index === total - 1) return MONSTER_TIERS[3]; // Boss on final question!
    const ratio = total > 1 ? index / (total - 1) : 0;
    if (ratio >= 0.65) return MONSTER_TIERS[2];
    if (ratio >= 0.3) return MONSTER_TIERS[1];
    return MONSTER_TIERS[0];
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
          <button
            type="button"
            class="game-topic-card ${isSelected ? "selected" : ""} ${isDisabled ? "disabled" : ""}"
            data-topic-id="${escapeHtml(t.id)}"
            ${isDisabled ? "disabled" : ""}
          >
            <div class="game-topic-icon" style="background: ${color}">
              <i data-lucide="${icon}"></i>
            </div>
            <div class="game-topic-info">
              <div class="game-topic-name" title="${escapeHtml(t.name)}">${escapeHtml(t.name)}</div>
              <div class="game-topic-count">${count} ${count === 1 ? "sentence" : "sentences"}</div>
            </div>
            <div class="game-topic-check">
              <i data-lucide="check"></i>
            </div>
          </button>
        `;
      })
      .join("");

    updateLobbySummary();
    if (window.lucide) window.lucide.createIcons();
  }

  function updateLobbySummary() {
    const pool = getSelectedSentencePool();
    const isMixed = state.gameMode === "mixed";
    const totalWaves = isMixed ? pool.length * 2 : pool.length;
    if (el.selectedTopicsCount) el.selectedTopicsCount.textContent = state.selectedTopicIds.size;
    if (el.availableSentencesCount) el.availableSentencesCount.textContent = totalWaves;
    if (el.availableSentencesLabel) {
      el.availableSentencesLabel.textContent = isMixed ? "Waves (2×)" : "Waves";
    }
    if (el.startBtn) el.startBtn.disabled = pool.length === 0;
  }

  function showScreen(screenName) {
    state.screen = screenName;
    if (el.lobbyScreen) el.lobbyScreen.style.display = screenName === "lobby" ? "flex" : "none";
    if (el.playScreen) el.playScreen.style.display = screenName === "play" ? "flex" : "none";
    if (el.resultScreen) el.resultScreen.style.display = screenName === "result" ? "flex" : "none";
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

    // Build wave queue: in Mixed (VI <-> EN) mode, EVERY sentence appears in BOTH directions (always 2x!)
    let builtQueue = [];
    if (state.gameMode === "vi-en") {
      builtQueue = chosenSentences.map((item) => ({ ...item, direction: "vi-en" }));
    } else if (state.gameMode === "en-vi") {
      builtQueue = chosenSentences.map((item) => ({ ...item, direction: "en-vi" }));
    } else {
      chosenSentences.forEach((item) => {
        builtQueue.push({ ...item, direction: "vi-en" });
        builtQueue.push({ ...item, direction: "en-vi" });
      });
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

    const isEnToVi = item.direction === "en-vi";
    if (el.targetEyebrow) {
      el.targetEyebrow.textContent = isEnToVi ? "TARGET · EN → VI" : "TARGET · VI → EN";
    }
    if (el.viSentence) {
      el.viSentence.textContent = isEnToVi ? item.sentence : item.translation;
    }

    el.promptCard.classList.remove("state-correct", "state-wrong");
    if (el.quickCorrectBar) el.quickCorrectBar.style.display = "none";
    if (el.liveTyped) el.liveTyped.innerHTML = "";
    el.hintBox.style.display = "none";
    el.hintText.textContent = "";
    el.feedbackPanel.style.display = "none";

    if (isEnToVi) {
      // EN -> VI: 3 Vietnamese choices
      if (el.chargeMeter) el.chargeMeter.style.display = "none";
      if (el.cloudListenBtn) el.cloudListenBtn.style.display = "inline-flex";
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
      if (state.autoTts) {
        scheduleAnim(() => speakSentenceText(item.sentence), 180);
      }
    } else {
      // VI -> EN: Type English sentence
      state.currentChoices = [];
      if (el.chargeMeter) el.chargeMeter.style.display = "inline-flex";
      if (el.cloudListenBtn) el.cloudListenBtn.style.display = "none";
      if (el.choicePanel) el.choicePanel.style.display = "none";
      if (el.answerForm) el.answerForm.style.display = "flex";

      el.enInput.value = "";
      el.enInput.disabled = false;
      el.hintBtn.disabled = false;
      el.skipBtn.disabled = false;
      el.submitBtn.disabled = false;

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
    if (state.phase !== "answering") return;
    const item = state.queue[state.currentIndex];
    if (!item) return;

    state.hintLevel += 1;
    const words = item.sentence.split(/\s+/);
    const revealedCount = Math.max(0, state.hintLevel - 1);

    const masked = words
      .map((w, idx) => {
        if (idx < revealedCount) return w;
        if (w.length <= 1) return w;
        return w[0] + "_".repeat(Math.min(w.length - 1, 6));
      })
      .join("  ");

    el.hintText.textContent = masked;
    el.hintBox.style.display = "inline-flex";
    if (revealedCount >= words.length) el.hintBtn.disabled = true;
    el.enInput.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------------------
  // ANSWER EVALUATION & COMBAT CHOREOGRAPHY
  // --------------------------------------------------------------------------
  function handleChoiceSelect(choiceIdx) {
    if (state.phase !== "answering") return;
    const item = state.queue[state.currentIndex];
    if (!item || item.direction !== "en-vi") return;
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
    const isEnToVi = item.direction === "en-vi";
    const userInput =
      mode === "choice" && choicePayload
        ? choicePayload.chosenText
        : mode === "submit"
          ? el.enInput.value.trim()
          : mode === "timeout" && !isEnToVi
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

      state.score += earned;
      state.streak += 1;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;

      // Combo Power-Up Rewards!
      let rewardText = "";
      if (state.streak % 3 === 0 && state.shieldCount < 1) {
        state.shieldCount = 1;
        rewardText = " · +1 Shield 🛡️";
        scheduleAnim(() => GameSFX.playPowerUp(), 260);
      } else if (state.streak % 4 === 0 && state.freezeCharges < 3) {
        state.freezeCharges += 1;
        rewardText = " · +1 Freeze ❄️";
        scheduleAnim(() => GameSFX.playPowerUp(), 260);
      }

      state.results.push({ item, direction: item.direction, userAnswer: userInput, status: "correct", points: earned, elapsedSeconds });

      updateHudStats();
      if (el.streakChip) {
        el.streakChip.classList.remove("on-fire");
        void el.streakChip.offsetWidth;
        el.streakChip.classList.add("on-fire");
      }

      GameSFX.playLaserKill(isCrit);
      WaveCanvas.fireKillShot(earned, isCrit);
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
        el.quickCorrectEn.textContent = isEnToVi ? item.translation : item.sentence;
        el.quickCorrectBar.style.display = "flex";
      }

      if (state.autoTts && !isEnToVi) {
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
          showArenaBanner("SHIELD BLOCKED! 0 DAMAGE 🛡️", true);
        } else {
          GameSFX.playHeartBreak();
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

    const isEnToVi = item.direction === "en-vi";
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

    if (isEnToVi) {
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
      if (item.linkingNote && item.linkingNote.trim()) {
        el.correctLinking.textContent = item.linkingNote.trim();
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
    } else {
      GameSFX.playGameOver();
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
        const dirLabel = r.direction === "en-vi" ? "EN → VI" : "VI → EN";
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
        const card = e.target.closest(".game-topic-card");
        if (!card || card.disabled) return;
        const id = String(card.getAttribute("data-topic-id"));
        if (state.selectedTopicIds.has(id)) {
          state.selectedTopicIds.delete(id);
          card.classList.remove("selected");
        } else {
          state.selectedTopicIds.add(id);
          card.classList.add("selected");
        }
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
      el.statusFilterGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-game-filter]");
        if (!btn) return;
        state.statusFilter = btn.getAttribute("data-game-filter") || "all";
        el.statusFilterGroup.querySelectorAll("[data-game-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        state.hasAutoSelectedOnce = false;
        renderLobby();
      });
    }

    if (el.gotoTopicsBtn) {
      el.gotoTopicsBtn.addEventListener("click", () => {
        if (typeof switchAppViewExtended === "function") switchAppViewExtended("topics");
      });
    }

    if (el.useDemoBtn) {
      el.useDemoBtn.addEventListener("click", () => {
        state.useDemo = true;
        state.selectedTopicIds.clear();
        state.hasAutoSelectedOnce = false;
        renderLobby();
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
      el.modePills.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-mode]");
        if (!btn) return;
        state.gameMode = btn.getAttribute("data-mode") || "mixed";
        el.modePills.querySelectorAll("[data-mode]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        updateLobbySummary();
      });
    }

    if (el.difficultyPills) {
      el.difficultyPills.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-seconds]");
        if (!btn) return;
        state.timePerQuestion = parseInt(btn.getAttribute("data-seconds"), 10) || 25;
        el.difficultyPills.querySelectorAll("[data-seconds]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
      });
    }

    if (el.countPills) {
      el.countPills.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-count]");
        if (!btn) return;
        const val = btn.getAttribute("data-count");
        state.questionCount = val === "all" ? "all" : parseInt(val, 10) || 10;
        el.countPills.querySelectorAll("[data-count]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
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

    if (el.startBtn) el.startBtn.addEventListener("click", () => startGame());

    if (el.quitBtn) {
      el.quitBtn.addEventListener("click", () => {
        stopTimer();
        clearAnimTimers();
        state.phase = "idle";
        showScreen("lobby");
        renderLobby();
      });
    }

    if (el.enInput) {
      el.enInput.addEventListener("input", handleLiveTyping);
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
    if (el.nextBtn) el.nextBtn.addEventListener("click", advanceQuestion);

    document.addEventListener("keydown", (e) => {
      const gameView = document.getElementById("game-view-container");
      if (!gameView || gameView.style.display === "none") return;
      if (state.screen === "play" && state.phase === "answering") {
        const cur = state.queue[state.currentIndex];
        if (cur && cur.direction === "en-vi" && (e.key === "1" || e.key === "2" || e.key === "3")) {
          e.preventDefault();
          handleChoiceSelect(parseInt(e.key, 10) - 1);
          return;
        }
      }
      if (e.key === "Enter" && state.screen === "play" && state.phase === "feedback") {
        if (document.activeElement !== el.nextBtn) {
          e.preventDefault();
          advanceQuestion();
        }
      }
    });

    if (el.replayBtn) el.replayBtn.addEventListener("click", () => startGame());
    if (el.retryMissedBtn) {
      el.retryMissedBtn.addEventListener("click", () => {
        const missed = el.retryMissedBtn._missedPool || [];
        if (missed.length > 0) startGame(missed);
      });
    }
    if (el.backLobbyBtn) {
      el.backLobbyBtn.addEventListener("click", () => {
        showScreen("lobby");
        renderLobby();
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
