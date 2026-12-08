// ============================================================================
// OMNILEX — SUPABASE AUTH & CLOUD SYNC MODULE
// ============================================================================
const SUPABASE_URL = "https://anngrfoywhvcqvimxrdo.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_K4h7N3IfZ4uQbhdmdjPKYQ_JQbXefl4";

let supabaseClient = null;
let currentCloudUser = null;
let authMode = "signin"; // 'signin' | 'signup'

function initSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseClient;
}

function isCloudLoggedIn() {
  return Boolean(supabaseClient && currentCloudUser && currentCloudUser.id);
}

function setCloudStatusUI(state, label) {
  const dot = document.getElementById("cloud-status-dot");
  const text = document.getElementById("cloud-status-text");
  if (dot) {
    dot.classList.remove("syncing", "error");
    if (state === "syncing") dot.classList.add("syncing");
    if (state === "error") dot.classList.add("error");
  }
  if (text && label) {
    text.textContent = label;
  }
}

function updateCloudAccountStatsUI() {
  const sentEl = document.getElementById("cloud-stat-sentences");
  const wordEl = document.getElementById("cloud-stat-words");
  if (!sentEl && !wordEl) return;

  const list = Array.isArray(topics) ? topics : [];
  let totalSent = 0;
  let totalWords = 0;
  list.forEach((t) => {
    totalSent += (t.sentences || []).length;
    totalWords += (t.words || []).length;
  });

  if (sentEl) sentEl.textContent = `${totalSent} sentence${totalSent === 1 ? "" : "s"}`;
  if (wordEl) wordEl.textContent = `${totalWords} word${totalWords === 1 ? "" : "s"}`;
}

function updateCloudAccountUI(user) {
  currentCloudUser = user || null;
  const authGate = document.getElementById("auth-gate-screen");
  const appContainer = document.getElementById("app-container");
  const userCard = document.getElementById("cloud-user-card");
  const emailEl = document.getElementById("cloud-user-email");

  if (currentCloudUser) {
    if (authGate) authGate.style.display = "none";
    if (appContainer) appContainer.style.display = "flex";
    if (userCard) userCard.style.display = "flex";
    if (emailEl) {
      emailEl.textContent = currentCloudUser.email || "Signed in";
      emailEl.title = currentCloudUser.email || "";
    }
    setCloudStatusUI("synced", "Cloud Synced");
    updateCloudAccountStatsUI();
  } else {
    if (appContainer) appContainer.style.display = "none";
    if (authGate) authGate.style.display = "flex";
  }

  if (window.lucide) window.lucide.createIcons();
}

function topicToCloudRow(topic, userId) {
  return {
    user_id: userId,
    id: String(topic.id),
    name: topic.name || "Untitled Topic",
    description: topic.description || "",
    icon: topic.icon || "folder",
    color: topic.color || "#4f46e5",
    sentences: Array.isArray(topic.sentences) ? topic.sentences : [],
    words: Array.isArray(topic.words) ? topic.words : [],
    updated_at: new Date().toISOString(),
  };
}

function cloudRowToTopic(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || "",
    icon: row.icon || "folder",
    color: row.color || "#4f46e5",
    sentences: Array.isArray(row.sentences) ? row.sentences : [],
    words: Array.isArray(row.words) ? row.words : [],
  };
}

async function pullTopicsFromCloud(silent = false) {
  if (!isCloudLoggedIn()) return false;
  setCloudStatusUI("syncing", "Syncing...");

  try {
    const { data, error } = await supabaseClient
      .from("user_topics")
      .select("*")
      .eq("user_id", currentCloudUser.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Supabase pull error:", error);
      setCloudStatusUI("error", "Sync error");
      if (!silent && typeof showToastNotification === "function") {
        showToastNotification("Cloud sync failed: " + error.message, "error");
      }
      return false;
    }

    // Strictly isolate each account's own Cloud data (never leak another user's local topics)
    topics = Array.isArray(data) ? data.map(cloudRowToTopic) : [];
    if (typeof syncGlobalWordsAndSentences === "function") syncGlobalWordsAndSentences();
    if (typeof updateTopicStats === "function") updateTopicStats();
    if (typeof populateTopicSelectors === "function") populateTopicSelectors();
    if (typeof renderTopics === "function") renderTopics();
    if (typeof isTopicDetailActive === "function" && isTopicDetailActive()) {
      const stillExists = topics.some((t) => t.id === activeTopicId);
      if (stillExists && typeof renderTopicDetail === "function") {
        renderTopicDetail();
      } else if (typeof closeTopicDetail === "function") {
        closeTopicDetail();
      }
    }
    updateCloudAccountStatsUI();
    setCloudStatusUI("synced", "Cloud Synced");

    if (!silent && typeof showToastNotification === "function") {
      if (topics.length > 0) {
        showToastNotification(`Loaded ${topics.length} topic(s) from your Cloud account!`, "success");
      } else {
        showToastNotification("Signed in! Your Cloud vault is ready — create your first topic.", "success");
      }
    }
    return true;
  } catch (err) {
    console.error("Supabase pull exception:", err);
    setCloudStatusUI("error", "Sync error");
    return false;
  }
}

async function pushAllTopicsToCloud(topicsList) {
  if (!isCloudLoggedIn() || !Array.isArray(topicsList)) return false;
  setCloudStatusUI("syncing", "Saving...");

  try {
    const rows = topicsList.map((t) => topicToCloudRow(t, currentCloudUser.id));
    if (rows.length === 0) {
      setCloudStatusUI("synced", "Cloud Synced");
      return true;
    }

    const { error } = await supabaseClient
      .from("user_topics")
      .upsert(rows, { onConflict: "user_id,id" });

    if (error) {
      console.error("Supabase bulk upsert error:", error);
      setCloudStatusUI("error", "Sync error");
      return false;
    }

    setCloudStatusUI("synced", "Cloud Synced");
    return true;
  } catch (err) {
    console.error("Supabase bulk upsert exception:", err);
    setCloudStatusUI("error", "Sync error");
    return false;
  }
}

async function pushSingleTopicToCloud(topicObj) {
  if (!isCloudLoggedIn() || !topicObj) return false;
  setCloudStatusUI("syncing", "Saving...");

  try {
    const row = topicToCloudRow(topicObj, currentCloudUser.id);
    const { error } = await supabaseClient
      .from("user_topics")
      .upsert(row, { onConflict: "user_id,id" });

    if (error) {
      console.error("Supabase upsert topic error:", error);
      setCloudStatusUI("error", "Sync error");
      return false;
    }

    setCloudStatusUI("synced", "Cloud Synced");
    return true;
  } catch (err) {
    console.error("Supabase upsert topic exception:", err);
    setCloudStatusUI("error", "Sync error");
    return false;
  }
}

async function deleteTopicFromCloud(topicId) {
  if (!isCloudLoggedIn() || !topicId) return false;
  setCloudStatusUI("syncing", "Saving...");

  try {
    const { error } = await supabaseClient
      .from("user_topics")
      .delete()
      .eq("user_id", currentCloudUser.id)
      .eq("id", String(topicId));

    if (error) {
      console.error("Supabase delete topic error:", error);
      setCloudStatusUI("error", "Sync error");
      return false;
    }

    setCloudStatusUI("synced", "Cloud Synced");
    return true;
  } catch (err) {
    console.error("Supabase delete topic exception:", err);
    setCloudStatusUI("error", "Sync error");
    return false;
  }
}

// ============================================================================
// FULL-SCREEN AUTH GATE & SESSION LIFECYCLE
// ============================================================================
function showAuthAlert(message, type = "error") {
  const alertEl = document.getElementById("auth-alert");
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.className = `auth-alert ${type}`;
  alertEl.style.display = "block";
}

function hideAuthAlert() {
  const alertEl = document.getElementById("auth-alert");
  if (alertEl) alertEl.style.display = "none";
}

function updatePasswordMatchHint() {
  const hint = document.getElementById("auth-match-hint");
  const pw = document.getElementById("auth-password")?.value || "";
  const confirmPw = document.getElementById("auth-confirm-password")?.value || "";
  if (!hint) return;
  if (authMode !== "signup" || !confirmPw) {
    hint.textContent = "";
    hint.className = "auth-match-hint";
    return;
  }
  if (pw === confirmPw) {
    hint.textContent = "Passwords match";
    hint.className = "auth-match-hint match";
  } else {
    hint.textContent = "Doesn't match";
    hint.className = "auth-match-hint mismatch";
  }
}

function setAuthMode(mode, animate = true) {
  const nextMode = mode === "signup" ? "signup" : "signin";
  const changed = nextMode !== authMode;
  authMode = nextMode;

  const card = document.getElementById("auth-gate-card");
  if (card) card.setAttribute("data-mode", authMode);

  const authTabsEl = document.getElementById("auth-tabs");
  if (authTabsEl) {
    if ("selected" in authTabsEl) {
      authTabsEl.selected = authMode === "signup" ? 1 : 0;
    } else {
      authTabsEl.setAttribute("selected", authMode === "signup" ? "1" : "0");
    }
  }

  const headerCopy = document.getElementById("auth-header-copy");
  const modeBadge = document.getElementById("auth-mode-badge");
  const titleEl = document.getElementById("auth-gate-title");
  const subEl = document.getElementById("auth-gate-subtitle");
  const confirmCollapse = document.getElementById("auth-confirm-collapse");
  const confirmInput = document.getElementById("auth-confirm-password");
  const submitBtn = document.getElementById("auth-submit-btn");
  const passwordInput = document.getElementById("auth-password");
  const switchText = document.getElementById("auth-switch-text");
  const switchBtn = document.getElementById("auth-switch-btn");

  if (animate && changed && headerCopy) {
    headerCopy.classList.remove("slide-from-right", "slide-from-left");
    void headerCopy.offsetWidth; // trigger reflow for smooth replay
    headerCopy.classList.add(authMode === "signup" ? "slide-from-right" : "slide-from-left");
  }

  if (modeBadge) {
    if (animate && changed) {
      modeBadge.classList.add("pop");
      setTimeout(() => modeBadge.classList.remove("pop"), 160);
    }
    modeBadge.innerHTML = `<i data-lucide="${authMode === "signup" ? "user-plus" : "log-in"}"></i>`;
  }

  if (authMode === "signup") {
    if (titleEl) titleEl.textContent = "Create your account";
    if (subEl) subEl.textContent = "Start building your private English cloud vault.";
    if (confirmCollapse) confirmCollapse.setAttribute("aria-hidden", "false");
    if (confirmInput) {
      confirmInput.required = true;
      confirmInput.tabIndex = 0;
    }
    if (submitBtn) submitBtn.innerHTML = '<span>Create Account</span><i data-lucide="arrow-right"></i>';
    if (passwordInput) passwordInput.autocomplete = "new-password";
    if (switchText) switchText.textContent = "Already have an account?";
    if (switchBtn) switchBtn.textContent = "Sign in";
  } else {
    if (titleEl) titleEl.textContent = "Welcome back";
    if (subEl) subEl.textContent = "Sign in to open your OmniLex workspace.";
    if (confirmCollapse) confirmCollapse.setAttribute("aria-hidden", "true");
    if (confirmInput) {
      confirmInput.required = false;
      confirmInput.tabIndex = -1;
      confirmInput.value = "";
    }
    if (submitBtn) submitBtn.innerHTML = '<span>Sign In</span><i data-lucide="arrow-right"></i>';
    if (passwordInput) passwordInput.autocomplete = "current-password";
    if (switchText) switchText.textContent = "Don't have an account yet?";
    if (switchBtn) switchBtn.textContent = "Create one";
  }

  updatePasswordMatchHint();
  hideAuthAlert();
  if (window.lucide) window.lucide.createIcons();
}

async function setupSupabaseAuthAndSync() {
  const client = initSupabaseClient();
  if (!client) {
    // Fallback if CDN failed to load
    const appContainer = document.getElementById("app-container");
    if (appContainer) appContainer.style.display = "flex";
    return false;
  }

  const authForm = document.getElementById("auth-form");
  const authTabs = document.getElementById("auth-tabs");
  const switchBtn = document.getElementById("auth-switch-btn");
  const pwToggleBtn = document.getElementById("auth-pw-toggle");
  const signOutBtn = document.getElementById("cloud-signout-btn");
  const syncNowBtn = document.getElementById("cloud-sync-now-btn");

  if (authTabs) {
    authTabs.addEventListener("change", (e) => {
      const mode = e.detail?.value;
      if (mode) setAuthMode(mode);
    });
  }

  if (switchBtn) {
    switchBtn.addEventListener("click", () => {
      setAuthMode(authMode === "signin" ? "signup" : "signin");
    });
  }

  if (pwToggleBtn) {
    pwToggleBtn.addEventListener("click", () => {
      const pwInput = document.getElementById("auth-password");
      const confirmPwInput = document.getElementById("auth-confirm-password");
      if (!pwInput) return;
      const showing = pwInput.type === "text";
      pwInput.type = showing ? "password" : "text";
      if (confirmPwInput) confirmPwInput.type = showing ? "password" : "text";
      pwToggleBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      pwToggleBtn.innerHTML = `<i data-lucide="${showing ? "eye" : "eye-off"}"></i>`;
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Live password match hint while typing in Register mode
  const pwInputEl = document.getElementById("auth-password");
  const confirmPwInputEl = document.getElementById("auth-confirm-password");
  if (pwInputEl) pwInputEl.addEventListener("input", updatePasswordMatchHint);
  if (confirmPwInputEl) confirmPwInputEl.addEventListener("input", updatePasswordMatchHint);

  if (authForm) {
    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAuthAlert();
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;
      const confirmPw = document.getElementById("auth-confirm-password")?.value || "";
      const submitBtn = document.getElementById("auth-submit-btn");

      if (!email || !password) return;

      if (authMode === "signup" && password !== confirmPw) {
        showAuthAlert("Passwords do not match. Please re-enter your password.", "error");
        return;
      }

      const startedAt = performance.now();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>${authMode === "signup" ? "Creating account..." : "Signing in..."}</span>`;
      }

      try {
        if (authMode === "signup") {
          const redirectUrl = window.location.origin + window.location.pathname;
          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: redirectUrl },
          });
          if (error) {
            showAuthAlert(error.message, "error");
          } else if (data && data.session && data.user) {
            if (submitBtn && typeof submitBtn.done === "function") submitBtn.done();
            if (typeof window.waitRemainingSakuga === "function") await window.waitRemainingSakuga(submitBtn, startedAt);
            updateCloudAccountUI(data.user);
            await pullTopicsFromCloud(false);
            if (typeof switchAppViewExtended === "function") switchAppViewExtended("topics");
          } else {
            setAuthMode("signin");
            showAuthAlert(
              "Account created! Please check your email to confirm, then sign in below.",
              "success"
            );
          }
        } else {
          const { data, error } = await client.auth.signInWithPassword({ email, password });
          if (error) {
            showAuthAlert(error.message, "error");
          } else if (data && data.user) {
            if (submitBtn && typeof submitBtn.done === "function") submitBtn.done();
            if (typeof window.waitRemainingSakuga === "function") await window.waitRemainingSakuga(submitBtn, startedAt);
            updateCloudAccountUI(data.user);
            await pullTopicsFromCloud(false);
            if (typeof switchAppViewExtended === "function") switchAppViewExtended("topics");
          }
        }
      } catch (err) {
        showAuthAlert(err.message || "Authentication failed.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>${authMode === "signup" ? "Create Account" : "Sign In"}</span><i data-lucide="arrow-right"></i>`;
          if (window.lucide) window.lucide.createIcons();
        }
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await client.auth.signOut();
      topics = [];
      if (typeof closeTopicDetail === "function") closeTopicDetail();
      if (typeof syncGlobalWordsAndSentences === "function") syncGlobalWordsAndSentences();
      if (typeof updateTopicStats === "function") updateTopicStats();
      if (typeof populateTopicSelectors === "function") populateTopicSelectors();
      if (typeof renderTopics === "function") renderTopics();
      setAuthMode("signin");
      const pwInput = document.getElementById("auth-password");
      if (pwInput) pwInput.value = "";
      updateCloudAccountUI(null);
      if (typeof showToastNotification === "function") {
        showToastNotification("Signed out successfully.", "info");
      }
    });
  }

  if (syncNowBtn) {
    syncNowBtn.addEventListener("click", async () => {
      await pullTopicsFromCloud(false);
    });
  }

  // Check existing session on load (also picks up #access_token from email confirmation link)
  const { data: sessionData } = await client.auth.getSession();
  if (sessionData && sessionData.session && sessionData.session.user) {
    if (window.location.hash && window.location.hash.includes("access_token=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    updateCloudAccountUI(sessionData.session.user);
    await pullTopicsFromCloud(true);
    return true;
  } else {
    setAuthMode("signin");
    updateCloudAccountUI(null);
    return false;
  }
}

// Expose helpers globally for app.js CRUD hooks
window.setupSupabaseAuthAndSync = setupSupabaseAuthAndSync;
window.isCloudLoggedIn = isCloudLoggedIn;
window.pushSingleTopicToCloud = pushSingleTopicToCloud;
window.pushAllTopicsToCloud = pushAllTopicsToCloud;
window.deleteTopicFromCloud = deleteTopicFromCloud;
window.updateCloudAccountStatsUI = updateCloudAccountStatsUI;
