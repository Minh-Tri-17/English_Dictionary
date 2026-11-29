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
const detailTopicIcon = document.getElementById("detail-topic-icon");
const detailTopicTitle = document.getElementById("detail-topic-title");
const detailTopicDesc = document.getElementById("detail-topic-desc");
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
const btnAddSentenceTab = document.getElementById("btn-add-sentence-tab");
const btnAddWordTab = document.getElementById("btn-add-word-tab");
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
const panelIpaCategories = document.getElementById("panel-ipa-categories");
const ipaSearchInput = document.getElementById("ipa-search-input");
const ipaClearSearchBtn = document.getElementById("ipa-clear-search");
const ipaGrid = document.getElementById("ipa-grid");
const ipaSectionHeading = document.getElementById("ipa-section-heading");
const ipaResultsCount = document.getElementById("ipa-results-count");
const ipaStatTotal = document.getElementById("ipa-stat-total");
const ipaStatVowels = document.getElementById("ipa-stat-vowels");
const ipaStatConsonants = document.getElementById("ipa-stat-consonants");
const ipaStatDiphthongs = document.getElementById("ipa-stat-diphthongs");
const ipaStatItems = document.querySelectorAll("#panel-ipa-categories .stat-item");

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
      localStorage.setItem("lexikeep_tts_accent", ttsAccent);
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
let ttsAccent = localStorage.getItem("lexikeep_tts_accent") === "uk" ? "uk" : "us";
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
      const stored = localStorage.getItem("lexikeep_topics");
      if (stored) {
        topics = JSON.parse(stored);
      } else {
        const res = await fetch("./topics.json");
        if (res.ok) {
          topics = await res.json();
          localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
        }
      }
    } else {
      const res = await fetch("/api/topics");
      if (res.ok) {
        topics = await res.json();
      } else {
        const fallbackRes = await fetch("./topics.json");
        if (fallbackRes.ok) topics = await fallbackRes.json();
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
  const breadcrumbEl = document.getElementById("breadcrumb-topic-name");
  if (breadcrumbEl) breadcrumbEl.textContent = topic.name;

  if (detailTopicDesc) detailTopicDesc.textContent = topic.description || "Study topic";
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
function parseNoteItems(rawText, isLinking = false) {
  if (!rawText) return [];
  const normalized = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  const rawLines = normalized.split("\n");
  const items = [];

  for (const line of rawLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (isLinking) {
      // Split if multiple notes exist on one line, e.g.:
      // "having a": ... "just a": ...
      // or • item1 • item2
      const splitPattern = /(?<=[^\s])\s+(?=(?:["“'‘][^"”'’\n\r]{1,45}["”'’]\s*:|[•]\s+))/;
      const parts = trimmed.split(splitPattern);
      for (const p of parts) {
        const pTrimmed = p.trim().replace(/^;\s*/, "");
        if (pTrimmed) items.push(pTrimmed);
      }
    } else {
      const parts = trimmed.split(/(?<=[^\s])\s+(?=[•]\s+)/);
      for (const p of parts) {
        const pTrimmed = p.trim().replace(/^;\s*/, "");
        if (pTrimmed) items.push(pTrimmed);
      }
    }
  }

  return items;
}

function normalizeLinkingNoteForTextarea(rawText) {
  if (!rawText) return "";
  const items = parseNoteItems(rawText, true);
  return items.join("\n");
}

function formatLinkingNoteHTML(val) {
  if (!val || !val.trim()) return "";
  const items = parseNoteItems(val, true);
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
      } else if (activeLearnedFilter === "unlearned") {
        if (emptyTitle) emptyTitle.textContent = "Tuyệt vời! Bạn đã thuộc tất cả các câu";
        if (emptyDesc) emptyDesc.textContent = "Không còn câu nào chưa học trong chủ đề này. Hãy chuyển sang mục 'Đã học' để xem lại nhé!";
      } else if (query.length > 0) {
        if (emptyTitle) emptyTitle.textContent = "Không tìm thấy câu phù hợp";
        if (emptyDesc) emptyDesc.textContent = "Thử tìm kiếm với từ khóa khác hoặc thêm câu mới.";
      } else {
        if (emptyTitle) emptyTitle.textContent = "No Sentences in This Topic Yet";
        if (emptyDesc) emptyDesc.textContent = "Add common example sentences with usage context and connected speech notes to practice easily!";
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
      } else if (activeLearnedFilter === "unlearned") {
        if (emptyTitle) emptyTitle.textContent = "Tuyệt vời! Bạn đã thuộc tất cả từ vựng";
        if (emptyDesc) emptyDesc.textContent = "Không còn từ nào chưa học trong chủ đề này. Hãy chuyển sang mục 'Đã học' để xem lại nhé!";
      } else if (query.length > 0) {
        if (emptyTitle) emptyTitle.textContent = "Không tìm thấy từ phù hợp";
        if (emptyDesc) emptyDesc.textContent = "Thử tìm kiếm với từ khóa khác hoặc thêm từ mới.";
      } else {
        if (emptyTitle) emptyTitle.textContent = "No Vocabulary in This Topic Yet";
        if (emptyDesc) emptyDesc.textContent = "Add new vocabulary related to this topic to learn systematically!";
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
      if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
      if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
    if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
    if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
    if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
    if (!useCloudOnly) localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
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
  if (btnAddSentenceTab) {
    btnAddSentenceTab.addEventListener("click", () => openSentenceModal(null, activeTopicId));
  }
  if (emptyAddSentenceTabBtn) {
    emptyAddSentenceTabBtn.addEventListener("click", () => openSentenceModal(null, activeTopicId));
  }
  if (btnAddWordTab) {
    btnAddWordTab.addEventListener("click", () => openWordModal(null, activeTopicId));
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
      localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
      localStorage.setItem("lexikeep_words", JSON.stringify(words));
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
const sentNoteInput = document.getElementById("input-sent-note");
const sentUsageInput = document.getElementById("input-sent-usage");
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
  if (panelIpaCategories) panelIpaCategories.style.display = "none";
  if (navIpaBtn) navIpaBtn.classList.remove("active");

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
    if (sentUsageInput) sentUsageInput.value = "";
    if (sentLinkingInput) sentLinkingInput.value = normalizeLinkingNoteForTextarea(linkingVal);
  } else {
    sentModalTitle.textContent = "Add New Sentence";
    sentenceForm.reset();
    sentIdInput.value = "";
    if (sentLearnedInput) sentLearnedInput.checked = false;
    if (sentUsageInput) sentUsageInput.value = "";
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
      localStorage.setItem("lexikeep_topics", JSON.stringify(topics));
      localStorage.setItem("lexikeep_sentences", JSON.stringify(sentences));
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

// Expose playVideo globally
window.playVideo = playVideo;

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
        (s.name && s.name.toLowerCase().includes(query)) ||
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
