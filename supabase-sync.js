// ============================================================================
// LEXIKEEP — SUPABASE AUTH & CLOUD SYNC MODULE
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
  const signInBtn = document.getElementById("open-auth-modal-btn");
  const userCard = document.getElementById("cloud-user-card");
  const emailEl = document.getElementById("cloud-user-email");

  if (currentCloudUser) {
    if (signInBtn) signInBtn.style.display = "none";
    if (userCard) userCard.style.display = "flex";
    if (emailEl) {
      emailEl.textContent = currentCloudUser.email || "Signed in";
      emailEl.title = currentCloudUser.email || "";
    }
    setCloudStatusUI("synced", "Cloud Synced");
    updateCloudAccountStatsUI();
  } else {
    if (signInBtn) signInBtn.style.display = "flex";
    if (userCard) userCard.style.display = "none";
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
// AUTH MODAL & SESSION LIFECYCLE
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

function openAuthModal(mode = "signin") {
  const modal = document.getElementById("auth-modal");
  if (!modal) return;
  setAuthMode(mode);
  hideAuthAlert();
  modal.style.display = "flex";
  const emailInput = document.getElementById("auth-email");
  if (emailInput) setTimeout(() => emailInput.focus(), 50);
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.style.display = "none";
  hideAuthAlert();
}

function setAuthMode(mode) {
  authMode = mode === "signup" ? "signup" : "signin";
  const tabs = document.querySelectorAll("#auth-tabs .auth-tab-btn");
  tabs.forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-auth-mode") === authMode);
  });
  const submitBtn = document.getElementById("auth-submit-btn");
  const passwordInput = document.getElementById("auth-password");
  if (submitBtn) {
    submitBtn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
  }
  if (passwordInput) {
    passwordInput.autocomplete = authMode === "signup" ? "new-password" : "current-password";
  }
  hideAuthAlert();
}

async function setupSupabaseAuthAndSync() {
  const client = initSupabaseClient();
  if (!client) return;

  // Bind UI buttons
  const openBtn = document.getElementById("open-auth-modal-btn");
  const closeBtn = document.getElementById("auth-modal-close-btn");
  const cancelBtn = document.getElementById("auth-modal-cancel-btn");
  const modal = document.getElementById("auth-modal");
  const authForm = document.getElementById("auth-form");
  const authTabs = document.getElementById("auth-tabs");
  const signOutBtn = document.getElementById("cloud-signout-btn");
  const syncNowBtn = document.getElementById("cloud-sync-now-btn");

  if (openBtn) openBtn.addEventListener("click", () => openAuthModal("signin"));
  if (closeBtn) closeBtn.addEventListener("click", closeAuthModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeAuthModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAuthModal();
    });
  }
  if (authTabs) {
    authTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".auth-tab-btn");
      if (btn) setAuthMode(btn.getAttribute("data-auth-mode"));
    });
  }

  if (authForm) {
    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAuthAlert();
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;
      const submitBtn = document.getElementById("auth-submit-btn");

      if (!email || !password) return;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = authMode === "signup" ? "Creating..." : "Signing in...";
      }

      try {
        if (authMode === "signup") {
          const { data, error } = await client.auth.signUp({ email, password });
          if (error) {
            showAuthAlert(error.message, "error");
          } else if (data && data.session && data.user) {
            updateCloudAccountUI(data.user);
            closeAuthModal();
            await pullTopicsFromCloud(false);
          } else {
            showAuthAlert(
              "Account created! Please check your email inbox to confirm, then sign in.",
              "success"
            );
          }
        } else {
          const { data, error } = await client.auth.signInWithPassword({ email, password });
          if (error) {
            showAuthAlert(error.message, "error");
          } else if (data && data.user) {
            updateCloudAccountUI(data.user);
            closeAuthModal();
            await pullTopicsFromCloud(false);
          }
        }
      } catch (err) {
        showAuthAlert(err.message || "Authentication failed.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
        }
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await client.auth.signOut();
      updateCloudAccountUI(null);
      // Clear previous account's data from memory so next user starts completely isolated
      topics = [];
      if (typeof closeTopicDetail === "function") closeTopicDetail();
      if (typeof syncGlobalWordsAndSentences === "function") syncGlobalWordsAndSentences();
      if (typeof updateTopicStats === "function") updateTopicStats();
      if (typeof populateTopicSelectors === "function") populateTopicSelectors();
      if (typeof renderTopics === "function") renderTopics();
      if (typeof showToastNotification === "function") {
        showToastNotification("Signed out. Sign in with another account anytime.", "info");
      }
    });
  }

  if (syncNowBtn) {
    syncNowBtn.addEventListener("click", async () => {
      await pullTopicsFromCloud(false);
    });
  }

  // Restore existing session on load
  const { data: sessionData } = await client.auth.getSession();
  if (sessionData && sessionData.session && sessionData.session.user) {
    updateCloudAccountUI(sessionData.session.user);
    await pullTopicsFromCloud(true);
  } else {
    updateCloudAccountUI(null);
  }

  // Listen for auth state changes across tabs
  client.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      updateCloudAccountUI(null);
    } else if (event === "TOKEN_REFRESHED" && session && session.user) {
      updateCloudAccountUI(session.user);
    }
  });
}

// Expose helpers globally for app.js CRUD hooks
window.setupSupabaseAuthAndSync = setupSupabaseAuthAndSync;
window.isCloudLoggedIn = isCloudLoggedIn;
window.pushSingleTopicToCloud = pushSingleTopicToCloud;
window.pushAllTopicsToCloud = pushAllTopicsToCloud;
window.deleteTopicFromCloud = deleteTopicFromCloud;
window.pullTopicsFromCloud = pullTopicsFromCloud;
window.updateCloudAccountStatsUI = updateCloudAccountStatsUI;
