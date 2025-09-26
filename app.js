document.addEventListener('DOMContentLoaded', () => {
  // Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyBknXovXmhG4hYSuWR0BkK-lwPJV8BGzTw",
    authDomain: "innovoult.firebaseapp.com",
    projectId: "innovoult",
    storageBucket: "innovoult.firebasestorage.app",
    messagingSenderId: "301857931103",
    appId: "1:301857931103:web:98316e5b6112714f81c0ea",
    measurementId: "G-8HHB8H47SQ"
  };

  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  const storage = firebase.storage();
  const db = firebase.firestore();
  const googleProvider = new firebase.auth.GoogleAuthProvider();

  // Google Apps Script URL for email reminders
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbygb8L3UErH_PqsatArTz9ijEJ-dgI2vUduiuDEGE8wAS-n4RNNZPNeb-I8BiwLjbNR/exec';

  // DOM Elements
  const authContainer = document.getElementById('auth-container');
  const appContainer = document.getElementById('app-container');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const loginBtn = document.getElementById('login-btn');
  const googleLoginBtn = document.getElementById('google-login-btn');
  const loginEmailInput = document.getElementById('login-email');
  const loginPasswordInput = document.getElementById('login-password');
  const loginError = document.getElementById('login-error');
  const signupBtn = document.getElementById('signup-btn');
  const signupUsernameInput = document.getElementById('signup-username');
  const signupEmailInput = document.getElementById('signup-email');
  const signupPasswordInput = document.getElementById('signup-password');
  const profilePicUpload = document.getElementById('profile-pic-upload');
  const profilePicPreview = document.getElementById('profile-pic-preview');
  const signupError = document.getElementById('signup-error');
  const logoutBtn = document.getElementById('logout-btn');
  const headerProfilePic = document.getElementById('header-profile-pic');
  const menuUsername = document.getElementById('menu-username');
  const menuProfilePic = document.getElementById('menu-profile-pic');
  const homeScreen = document.getElementById('home-screen');
  const detailScreen = document.getElementById('detail-screen');
  const profileScreen = document.getElementById('profile-screen');
  const notificationsScreen = document.getElementById('notifications-screen');
  const assetsGrid = document.getElementById('assets-grid');
  const addAssetBtn = document.getElementById('add-asset-btn');
  const backToHomeBtn = document.getElementById('back-to-home-btn');
  const assetDetailContent = document.getElementById('asset-detail-content');
  const addAssetModal = document.getElementById('add-asset-modal');
  const documentViewerModal = document.getElementById('document-viewer-modal');
  const saveAssetBtn = document.getElementById('save-asset-btn');
  const cancelAssetBtn = document.getElementById('cancel-asset-btn');
  const newAssetNameInput = document.getElementById('new-asset-name');
  const newAssetCategorySelect = document.getElementById('new-asset-category');
  const searchInput = document.getElementById('search-assets');
  const authTabs = document.querySelectorAll('.auth-tab');
  const closeModalBtns = document.querySelectorAll('.close-modal');
  const navItems = document.querySelectorAll('.nav-item');
  const changeProfilePicBtn = document.getElementById('change-profile-pic');
  const profilePictureInput = document.getElementById('profile-picture-input');
  const profilePicture = document.getElementById('profile-picture');
  const profileDisplayName = document.getElementById('profile-display-name');
  const profileEmail = document.getElementById('profile-email');
  const memberSince = document.getElementById('member-since');
  const editDisplayName = document.getElementById('edit-display-name');
  const editEmail = document.getElementById('edit-email');
  const editPhone = document.getElementById('edit-phone');
  const profileEditForm = document.getElementById('profile-edit-form');
  const cancelEditBtn = document.getElementById('cancel-edit');
  const documentFrame = document.getElementById('document-frame');
  const downloadDocumentBtn = document.getElementById('download-document');
  const closeViewerBtn = document.getElementById('close-viewer');
  const documentViewerTitle = document.getElementById('document-viewer-title');

  // Reminder System DOM Elements
  const addReminderBtn = document.getElementById('add-reminder-btn');
  const addReminderModal = document.getElementById('add-reminder-modal');
  const saveReminderBtn = document.getElementById('save-reminder-btn');
  const cancelReminderBtn = document.getElementById('cancel-reminder-btn');
  const reminderForm = document.getElementById('reminder-form');
  const isRecurringCheckbox = document.getElementById('is-recurring');
  const recurringOptions = document.getElementById('recurring-options');
  const remindersList = document.getElementById('reminders-list');

  // Notifications System DOM Elements
  const notificationIcon = document.getElementById('notification-icon');
  const notificationBadge = document.getElementById('notification-badge');
  const notificationsDropdown = document.getElementById('notifications-dropdown');
  const notificationsList = document.getElementById('notifications-list');
  const allNotificationsList = document.getElementById('all-notifications-list');
  const markAllReadBtn = document.getElementById('mark-all-read');
  const viewAllNotificationsBtn = document.getElementById('view-all-notifications');
  const markAllNotificationsReadBtn = document.getElementById('mark-all-notifications-read');
  const clearAllNotificationsBtn = document.getElementById('clear-all-notifications');

  let assets = [];
  let currentAssetId = null;
  let currentDocument = null;
  let notifications = [];
  let reminderCheckInterval = null;

  // Helper function to safely format Firestore dates
  function formatAssetDate(dateField) {
    try {
      if (dateField && typeof dateField.toDate === 'function') {
        // It's a Firestore Timestamp
        return new Date(dateField.toDate()).toLocaleDateString();
      } else if (dateField) {
        // It's already a Date object or string
        return new Date(dateField).toLocaleDateString();
      }
      return 'Unknown';
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Unknown';
    }
  }

  // Auth state listener
  auth.onAuthStateChanged(user => {
    if (user) {
      authContainer.style.display = 'none';
      appContainer.style.display = 'block';
      updateUserInfo(user);
      loadAssets();
      loadUserProfile(user);
      loadNotifications();
      startReminderChecker();
    } else {
      authContainer.style.display = 'flex';
      appContainer.style.display = 'none';
      stopReminderChecker();
    }
  });

  // Update user info in header and sidebar
  function updateUserInfo(user) {
    const photoURL = user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'User')}&background=4361ee&color=fff`;
    headerProfilePic.src = photoURL;
    menuProfilePic.src = photoURL;
    menuUsername.textContent = user.displayName || 'User';
  }

  // Load user profile data
  function loadUserProfile(user) {
    profileDisplayName.textContent = user.displayName || 'User';
    profileEmail.textContent = user.email || 'No email';
    editDisplayName.value = user.displayName || '';
    editEmail.value = user.email || '';
    
    if (user.metadata && user.metadata.creationTime) {
      const createdDate = new Date(user.metadata.creationTime);
      memberSince.textContent = createdDate.getFullYear();
    }
    
    if (user.photoURL) {
      profilePicture.src = user.photoURL;
    }
    
    db.collection("users").doc(user.uid).get().then(doc => {
      if (doc.exists) {
        const userData = doc.data();
        editPhone.value = userData.phoneNumber || '';
      }
    }).catch(error => {
      console.error("Error loading user profile:", error);
    });
  }

  // Firestore functions for assets
  async function loadAssets() {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      const snapshot = await db.collection("users").doc(user.uid).collection("assets").get();
      assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      console.log('Loaded assets:', assets);
      
      for (let asset of assets) {
        try {
          const docsSnapshot = await db.collection("users").doc(user.uid)
            .collection("assets").doc(asset.id)
            .collection("documents").get();
          asset.documentCount = docsSnapshot.size;

          const remindersSnapshot = await db.collection("users").doc(user.uid)
            .collection("assets").doc(asset.id)
            .collection("reminders").where("isActive", "==", true).get();
          asset.reminderCount = remindersSnapshot.size;
        } catch (error) {
          console.error(`Error loading data for asset ${asset.id}:`, error);
          asset.documentCount = 0;
          asset.reminderCount = 0;
        }
      }
      
      renderAssets();
    } catch (error) {
      console.error("Error loading assets:", error);
    }
  }

  async function saveAsset(asset) {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      // Ensure createdAt is a Firestore Timestamp
      const assetData = {
        ...asset,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      
      await db.collection("users").doc(user.uid).collection("assets").doc(asset.id).set(assetData);
    } catch (error) {
      console.error("Error saving asset:", error);
      throw error;
    }
  }

  async function uploadDocument(assetId, docName, docFile) {
    const user = auth.currentUser;
    if (!user) return;

    const filePath = `documents/${user.uid}/${assetId}/${Date.now()}_${docFile.name}`;
    const storageRef = storage.ref(filePath);
    const snapshot = await storageRef.put(docFile);
    const url = await snapshot.ref.getDownloadURL();

    const docData = { 
      id: Date.now().toString(), 
      name: docName, 
      fileName: docFile.name, 
      url, 
      uploadedAt: new Date().toISOString() 
    };
    
    await db.collection("users").doc(user.uid)
      .collection("assets").doc(assetId)
      .collection("documents").doc(docData.id).set(docData);

    return docData;
  }

  async function getDocuments(assetId) {
    const user = auth.currentUser;
    if (!user) return [];
    
    try {
      const snapshot = await db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("documents").get();
      return snapshot.docs.map(d => d.data());
    } catch (error) {
      console.error("Error getting documents:", error);
      return [];
    }
  }

  async function deleteDocument(assetId, docId) {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      await db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("documents").doc(docId).delete();
    } catch (error) {
      console.error("Error deleting document:", error);
      throw error;
    }
  }

  // REMINDER SYSTEM FUNCTIONS
  async function createReminder(assetId, assetName, reminderData) {
    const user = auth.currentUser;
    if (!user) {
      alert('Please sign in to create reminders');
      return;
    }

    try {
      const reminderId = Date.now().toString();
      const reminder = {
        id: reminderId,
        assetId,
        assetName,
        title: reminderData.title,
        type: reminderData.type,
        dueDate: reminderData.dueDate,
        notes: reminderData.notes || '',
        isRecurring: reminderData.isRecurring || false,
        recurringInterval: reminderData.recurringInterval || 'none',
        isActive: true,
        userId: user.uid,
        userEmail: user.email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        lastNotified: null,
        notificationCount: 0
      };

      await db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("reminders").doc(reminderId).set(reminder);

      // Create initial notification
      await createNotification(
        `Reminder Created: ${reminderData.title}`,
        `A reminder has been set for ${assetName}. Due: ${new Date(reminderData.dueDate.toDate()).toLocaleDateString()}`,
        'reminder',
        assetId,
        assetName
      );

      // Send confirmation email
      sendReminderEmail(reminder, user.email, 'created');

      return reminder;
    } catch (error) {
      console.error("Error creating reminder:", error);
      throw error;
    }
  }

  async function getReminders(assetId) {
    const user = auth.currentUser;
    if (!user) return [];
    
    try {
      let query = db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("reminders")
        .where("isActive", "==", true);

      // Try with ordering first, fallback without ordering if it fails
      try {
        const snapshot = await query.orderBy("dueDate", "asc").get();
        return snapshot.docs.map(d => d.data());
      } catch (orderError) {
        console.log('Ordering not available, fetching without order:', orderError);
        const snapshot = await query.get();
        return snapshot.docs.map(d => d.data()).sort((a, b) => {
          const dateA = a.dueDate?.toDate?.() || new Date(0);
          const dateB = b.dueDate?.toDate?.() || new Date(0);
          return dateA - dateB;
        });
      }
    } catch (error) {
      console.error("Error getting reminders:", error);
      
      // If permission denied, try to create the reminder first
      if (error.code === 'permission-denied') {
        console.log('Permission denied for reminders. Please update Firestore rules.');
      }
      
      return [];
    }
  }

  async function updateReminder(assetId, reminderId, updates) {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      await db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("reminders").doc(reminderId).update(updates);
    } catch (error) {
      console.error("Error updating reminder:", error);
      throw error;
    }
  }

  async function deleteReminder(assetId, reminderId) {
    const user = auth.currentUser;
    if (!user) return;
    
    try {
      await db.collection("users").doc(user.uid)
        .collection("assets").doc(assetId)
        .collection("reminders").doc(reminderId).delete();
    } catch (error) {
      console.error("Error deleting reminder:", error);
      throw error;
    }
  }

  // NOTIFICATION SYSTEM FUNCTIONS
  async function createNotification(title, message, type, assetId, assetName) {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const notificationId = Date.now().toString();
      const notification = {
        id: notificationId,
        title,
        message,
        type,
        assetId: assetId || '',
        assetName: assetName || '',
        isRead: false,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        userId: user.uid
      };

      await db.collection("users").doc(user.uid)
        .collection("notifications").doc(notificationId).set(notification);

      // Update notification badge
      loadNotifications();

      return notification;
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  }

  async function loadNotifications() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const snapshot = await db.collection("users").doc(user.uid)
        .collection("notifications")
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();
      
      notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      renderNotifications();
      updateNotificationBadge();
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  }

  async function markNotificationAsRead(notificationId) {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await db.collection("users").doc(user.uid)
        .collection("notifications").doc(notificationId).update({
          isRead: true
        });
      
      loadNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  }

  async function markAllNotificationsAsRead() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const batch = db.batch();
      const snapshot = await db.collection("users").doc(user.uid)
        .collection("notifications")
        .where("isRead", "==", false)
        .get();

      snapshot.docs.forEach(doc => {
        const ref = db.collection("users").doc(user.uid)
          .collection("notifications").doc(doc.id);
        batch.update(ref, { isRead: true });
      });

      await batch.commit();
      loadNotifications();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  }

  async function clearAllNotifications() {
    const user = auth.currentUser;
    if (!user) return;

    if (!confirm("Are you sure you want to clear all notifications?")) return;

    try {
      const batch = db.batch();
      const snapshot = await db.collection("users").doc(user.uid)
        .collection("notifications").get();

      snapshot.docs.forEach(doc => {
        const ref = db.collection("users").doc(user.uid)
          .collection("notifications").doc(doc.id);
        batch.delete(ref);
      });

      await batch.commit();
      loadNotifications();
    } catch (error) {
      console.error("Error clearing notifications:", error);
    }
  }

  function renderNotifications() {
    // Update dropdown notifications
    const recentNotifications = notifications.slice(0, 5);
    notificationsList.innerHTML = '';

    if (recentNotifications.length === 0) {
      notificationsList.innerHTML = `
        <div class="notification-item text-center">
          <p>No notifications</p>
        </div>
      `;
    } else {
      recentNotifications.forEach(notification => {
        const notificationElement = document.createElement('div');
        notificationElement.className = `notification-item ${notification.isRead ? '' : 'unread'}`;
        notificationElement.innerHTML = `
          <div class="notification-title">
            <span>${notification.title}</span>
            ${!notification.isRead ? '<span class="badge">New</span>' : ''}
          </div>
          <div class="notification-message">${notification.message}</div>
          <div class="notification-time">${formatTimeAgo(notification.createdAt?.toDate?.() || new Date())}</div>
          <div class="notification-actions">
            ${!notification.isRead ? 
              `<button class="btn-link mark-as-read" data-id="${notification.id}">Mark as read</button>` : ''}
            ${notification.assetId ? 
              `<button class="btn-link view-asset" data-id="${notification.assetId}">View Asset</button>` : ''}
          </div>
        `;
        notificationsList.appendChild(notificationElement);
      });
    }

    // Update full notifications list
    allNotificationsList.innerHTML = '';
    if (notifications.length === 0) {
      allNotificationsList.innerHTML = `
        <div class="notification-full-item text-center">
          <p>No notifications yet</p>
        </div>
      `;
    } else {
      notifications.forEach(notification => {
        const notificationElement = document.createElement('div');
        notificationElement.className = `notification-full-item ${notification.isRead ? '' : 'unread'}`;
        notificationElement.innerHTML = `
          <div class="notification-meta">
            <div>
              <strong>${notification.title}</strong>
              ${notification.assetName ? `<span class="notification-asset"> • ${notification.assetName}</span>` : ''}
            </div>
            <span class="notification-time">${formatTimeAgo(notification.createdAt?.toDate?.() || new Date())}</span>
          </div>
          <div class="notification-message">${notification.message}</div>
          <div class="notification-actions">
            ${!notification.isRead ? 
              `<button class="btn-link mark-as-read" data-id="${notification.id}">Mark as read</button>` : ''}
            ${notification.assetId ? 
              `<button class="btn-link view-asset" data-id="${notification.assetId}">View Asset</button>` : ''}
            <button class="btn-link delete-notification" data-id="${notification.id}">Delete</button>
          </div>
        `;
        allNotificationsList.appendChild(notificationElement);
      });
    }

    // Add event listeners to new elements
    document.querySelectorAll('.mark-as-read').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const notificationId = e.target.dataset.id;
        markNotificationAsRead(notificationId);
      });
    });

    document.querySelectorAll('.view-asset').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const assetId = e.target.dataset.id;
        showDetail(assetId);
        showScreen('detail-screen');
        notificationsDropdown.classList.add('hidden');
      });
    });

    document.querySelectorAll('.delete-notification').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const notificationId = e.target.dataset.id;
        const user = auth.currentUser;
        if (user) {
          await db.collection("users").doc(user.uid)
            .collection("notifications").doc(notificationId).delete();
          loadNotifications();
        }
      });
    });
  }

  function updateNotificationBadge() {
    const unreadCount = notifications.filter(n => !n.isRead).length;
    if (unreadCount > 0) {
      notificationBadge.textContent = unreadCount > 99 ? '99+' : unreadCount;
      notificationBadge.classList.remove('hidden');
    } else {
      notificationBadge.classList.add('hidden');
    }
  }

  function formatTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  // EMAIL REMINDER FUNCTIONS
  async function sendReminderEmail(reminder, userEmail, action = 'reminder') {
    try {
      let subject, message;
      
      if (action === 'created') {
        subject = `✅ Reminder Created: ${reminder.title}`;
        message = `You've successfully created a reminder for ${reminder.assetName}.`;
      } else {
        subject = `🔔 Reminder: ${reminder.title}`;
        message = `This is a reminder for ${reminder.title} on ${reminder.assetName}.`;
      }

      const emailData = {
        to: userEmail,
        subject: subject,
        message: message,
        assetName: reminder.assetName,
        dueDate: new Date(reminder.dueDate?.toDate?.() || reminder.dueDate).toLocaleDateString(),
        assetId: reminder.assetId,
        appUrl: window.location.origin
      };

      // Use no-cors mode for Google Apps Script
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      console.log('Email sent successfully');
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't throw error - email failure shouldn't break the app
      return false;
    }
  }

  // REMINDER CHECKER SYSTEM
  function startReminderChecker() {
    // Check immediately on load
    checkDueReminders();
    
    // Then check every hour
    reminderCheckInterval = setInterval(checkDueReminders, 60 * 60 * 1000);
  }

  function stopReminderChecker() {
    if (reminderCheckInterval) {
      clearInterval(reminderCheckInterval);
    }
  }

  async function checkDueReminders() {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const now = new Date();
      const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Check reminders for each asset individually instead of collectionGroup
      for (const asset of assets) {
        const remindersSnapshot = await db.collection("users").doc(user.uid)
          .collection("assets").doc(asset.id)
          .collection("reminders")
          .where("isActive", "==", true)
          .get();

        for (const doc of remindersSnapshot.docs) {
          const reminder = doc.data();
          const dueDate = reminder.dueDate?.toDate?.() || new Date(reminder.dueDate);
          
          // Check if reminder is due within 7 days
          if (dueDate <= oneWeekFromNow) {
            const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
            
            // Send notification if due soon and not notified today
            const shouldNotify = !reminder.lastNotified || 
              (now - (reminder.lastNotified?.toDate?.() || new Date(reminder.lastNotified))) > 24 * 60 * 60 * 1000;

            if (shouldNotify && daysUntilDue <= 7) {
              let urgency = 'info';
              if (daysUntilDue <= 0) urgency = 'urgent';
              else if (daysUntilDue <= 3) urgency = 'warning';

              // Create in-app notification
              await createNotification(
                `Reminder: ${reminder.title}`,
                `${reminder.assetName} - ${reminder.title} is due in ${daysUntilDue <= 0 ? 'today' : daysUntilDue + ' days'}`,
                'reminder',
                reminder.assetId,
                reminder.assetName
              );

              // Send email reminder
              await sendReminderEmail(reminder, user.email);

              // Update reminder record
              await doc.ref.update({
                lastNotified: firebase.firestore.FieldValue.serverTimestamp(),
                notificationCount: (reminder.notificationCount || 0) + 1
              });

              console.log(`Sent reminder for: ${reminder.title}`);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error checking reminders:", error);
    }
  }

  // UI RENDER FUNCTIONS
  function renderAssets(filteredAssets = null) {
    const assetsToRender = filteredAssets || assets;
    
    if (assetsToRender.length === 0) {
      assetsGrid.innerHTML = `
        <div class="text-center" style="grid-column: 1 / -1; padding: 40px;">
          <i class="fas fa-box-open" style="font-size: 48px; color: #ccc; margin-bottom: 15px;"></i>
          <h3>No assets found</h3>
          <p>Add your first asset to get started</p>
        </div>
      `;
      return;
    }
    
    assetsGrid.innerHTML = '';
    
    assetsToRender.forEach(asset => {
      const card = document.createElement("div");
      card.className = "asset-card";
      card.setAttribute('data-asset-id', asset.id);
      
      const docCount = asset.documentCount || 0;
      const reminderCount = asset.reminderCount || 0;
      
      card.innerHTML = `
        <div class="asset-header">
          <div class="asset-icon">
            <i class="fas fa-${getAssetIcon(asset.category)}"></i>
          </div>
          <div class="asset-actions">
            <button class="btn-icon delete-asset-btn" data-id="${asset.id}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="asset-name">${asset.name}</div>
        <div class="asset-category">
          <i class="fas fa-tag"></i> ${asset.category}
        </div>
        <div class="asset-stats">
          <div class="stat">
            <div class="stat-value">${docCount}</div>
            <div class="stat-label">Documents</div>
          </div>
          <div class="stat">
            <div class="stat-value">${reminderCount}</div>
            <div class="stat-label">Reminders</div>
          </div>
          <div class="stat">
            <div class="stat-value">-</div>
            <div class="stat-label">Insured</div>
          </div>
        </div>
      `;
      
      // Use event delegation instead of direct onclick
      card.addEventListener('click', (e) => {
        // Don't trigger if delete button was clicked
        if (e.target.closest('.delete-asset-btn')) {
          return;
        }
        console.log('Showing detail for asset:', asset.id);
        showDetail(asset.id);
      });
      
      // Delete button event
      card.querySelector(".delete-asset-btn").addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm("Are you sure you want to delete this asset?")) {
          const user = auth.currentUser;
          try {
            await db.collection("users").doc(user.uid).collection("assets").doc(asset.id).delete();
            assets = assets.filter(a => a.id !== asset.id);
            renderAssets();
          } catch (error) {
            console.error("Error deleting asset:", error);
            alert("Failed to delete asset: " + error.message);
          }
        }
      });
      
      assetsGrid.appendChild(card);
    });
  }

  function getAssetIcon(category) {
    const icons = {
      'Electronics': 'laptop',
      'Vehicles': 'car',
      'Properties': 'home',
      'Investments': 'chart-line',
      'Education': 'graduation-cap',
      'Other': 'cube'
    };
    return icons[category] || 'cube';
  }

  async function showDetail(assetId) {
    console.log('showDetail called with assetId:', assetId);
    
    currentAssetId = assetId;
    const asset = assets.find(a => a.id === assetId);
    
    if (!asset) {
      console.error('Asset not found:', assetId);
      alert('Asset not found!');
      return;
    }

    console.log('Found asset:', asset);

    // Get documents and reminders for this asset
    const documents = await getDocuments(assetId);
    const reminders = await getReminders(assetId);
    
    console.log('Documents found:', documents);
    console.log('Reminders found:', reminders);
    
    // Fixed: Using safe date formatting
    assetDetailContent.innerHTML = `
      <div class="asset-info">
        <div class="asset-header">
          <div class="asset-icon large">
            <i class="fas fa-${getAssetIcon(asset.category)}"></i>
          </div>
          <div>
            <h3>${asset.name}</h3>
            <p class="asset-category">
              <i class="fas fa-tag"></i> ${asset.category}
            </p>
            <p><small>Created: ${formatAssetDate(asset.createdAt)}</small></p>
          </div>
        </div>
      </div>
    `;

    // Render documents
    const docList = document.getElementById("document-list");
    if (docList) {
      renderDocs(documents, docList, assetId);
    } else {
      console.error('Document list element not found!');
    }

    // Render reminders
    const remindersListElem = document.getElementById("reminders-list");
    if (remindersListElem) {
      renderReminders(reminders, assetId);
    } else {
      console.error('Reminders list element not found!');
    }

    // Setup upload form
    const uploadForm = document.getElementById("upload-form");
    if (uploadForm) {
      const newUploadForm = uploadForm.cloneNode(true);
      uploadForm.parentNode.replaceChild(newUploadForm, uploadForm);
      
      newUploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const docName = document.getElementById("new-doc-name").value;
        const docFileInput = document.getElementById("new-doc-file");
        const docFile = docFileInput.files[0];
        
        if (!docName || !docFile) {
          alert("Please provide both a document name and file");
          return;
        }
        
        try {
          await uploadDocument(assetId, docName, docFile);
          document.getElementById("new-doc-name").value = "";
          docFileInput.value = "";
          
          const updatedDocs = await getDocuments(assetId);
          renderDocs(updatedDocs, docList, assetId);
          
          const assetIndex = assets.findIndex(a => a.id === assetId);
          if (assetIndex !== -1) {
            assets[assetIndex].documentCount = updatedDocs.length;
            renderAssets();
          }
          
          alert("Document uploaded successfully!");
        } catch (error) {
          console.error("Error uploading document:", error);
          alert("Failed to upload document: " + error.message);
        }
      });
    }

    showScreen('detail-screen');
  }

  function renderReminders(reminders, assetId) {
    if (reminders.length === 0) {
      remindersList.innerHTML = `
        <div class="text-center" style="padding: 30px;">
          <i class="fas fa-bell-slash" style="font-size: 48px; color: #ccc; margin-bottom: 15px;"></i>
          <h4>No reminders yet</h4>
          <p>Add your first reminder to get notified</p>
        </div>
      `;
      return;
    }
    
    remindersList.innerHTML = '';
    
    reminders.forEach(reminder => {
      const dueDate = reminder.dueDate?.toDate?.() || new Date(reminder.dueDate);
      const now = new Date();
      const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
      
      let urgencyClass = '';
      if (daysUntilDue <= 0) urgencyClass = 'urgent';
      else if (daysUntilDue <= 3) urgencyClass = 'warning';
      
      const reminderCard = document.createElement("div");
      reminderCard.className = `reminder-card ${urgencyClass}`;
      
      reminderCard.innerHTML = `
        <div class="reminder-header">
          <div>
            <div class="reminder-title">${reminder.title}</div>
            <span class="reminder-type">${reminder.type}</span>
          </div>
          <div class="reminder-actions">
            <button class="btn-icon delete-reminder-btn" data-id="${reminder.id}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="reminder-due">
          <i class="fas fa-clock"></i> Due: ${dueDate.toLocaleString()}
          ${daysUntilDue <= 7 ? `<span style="color: ${daysUntilDue <= 0 ? '#f72585' : daysUntilDue <= 3 ? '#f8961e' : '#4361ee'}; margin-left: 10px;">
            (${daysUntilDue <= 0 ? 'Overdue' : daysUntilDue + ' days'})
          </span>` : ''}
        </div>
        ${reminder.notes ? `<div class="reminder-notes">${reminder.notes}</div>` : ''}
      `;
      
      // Delete reminder
      reminderCard.querySelector(".delete-reminder-btn").addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm("Are you sure you want to delete this reminder?")) {
          try {
            await deleteReminder(assetId, reminder.id);
            const updatedReminders = await getReminders(assetId);
            renderReminders(updatedReminders, assetId);
            
            // Update asset count
            const assetIndex = assets.findIndex(a => a.id === assetId);
            if (assetIndex !== -1) {
              assets[assetIndex].reminderCount = updatedReminders.length;
              renderAssets();
            }
          } catch (error) {
            console.error("Error deleting reminder:", error);
            alert("Failed to delete reminder: " + error.message);
          }
        }
      });
      
      remindersList.appendChild(reminderCard);
    });
  }

  function renderDocs(documents, container, assetId) {
    if (documents.length === 0) {
      container.innerHTML = `
        <div class="text-center" style="padding: 30px;">
          <i class="fas fa-file-alt" style="font-size: 48px; color: #ccc; margin-bottom: 15px;"></i>
          <h4>No documents yet</h4>
          <p>Upload your first document to get started</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = '';
    
    documents.forEach(doc => {
      const docCard = document.createElement("div");
      docCard.className = "document-card";
      
      const fileExt = doc.fileName.split('.').pop().toLowerCase();
      const fileIcon = getFileIcon(fileExt);
      
      docCard.innerHTML = `
        <div class="document-info">
          <div class="document-icon">
            <i class="fas fa-${fileIcon}"></i>
          </div>
          <div class="document-details">
            <h4>${doc.name}</h4>
            <p>${doc.fileName} • ${new Date(doc.uploadedAt).toLocaleDateString()}</p>
          </div>
        </div>
        <div class="document-actions">
          <button class="btn btn-primary view-doc-btn" data-id="${doc.id}">
            <i class="fas fa-eye"></i> View
          </button>
          <button class="btn btn-danger delete-doc-btn" data-id="${doc.id}">
            <i class="fas fa-trash"></i> Remove
          </button>
        </div>
      `;
      
      docCard.querySelector(".view-doc-btn").addEventListener('click', (e) => {
        e.stopPropagation();
        currentDocument = doc;
        openDocumentViewer(doc);
      });
      
      docCard.querySelector(".delete-doc-btn").addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm("Are you sure you want to delete this document?")) {
          try {
            await deleteDocument(assetId, doc.id);
            const updatedDocs = await getDocuments(assetId);
            renderDocs(updatedDocs, container, assetId);
            
            const assetIndex = assets.findIndex(a => a.id === assetId);
            if (assetIndex !== -1) {
              assets[assetIndex].documentCount = updatedDocs.length;
              renderAssets();
            }
          } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document: " + error.message);
          }
        }
      });
      
      container.appendChild(docCard);
    });
  }

  function getFileIcon(extension) {
    const iconMap = {
      'pdf': 'file-pdf',
      'doc': 'file-word',
      'docx': 'file-word',
      'xls': 'file-excel',
      'xlsx': 'file-excel',
      'ppt': 'file-powerpoint',
      'pptx': 'file-powerpoint',
      'jpg': 'file-image',
      'jpeg': 'file-image',
      'png': 'file-image',
      'gif': 'file-image',
      'txt': 'file-alt',
      'zip': 'file-archive',
      'rar': 'file-archive'
    };
    return iconMap[extension] || 'file';
  }

  function openDocumentViewer(doc) {
    documentViewerTitle.textContent = doc.name;
    documentFrame.src = doc.url;
    downloadDocumentBtn.href = doc.url;
    downloadDocumentBtn.download = doc.fileName;
    documentViewerModal.classList.add('active');
  }

  function showScreen(screenId) {
    console.log('Switching to screen:', screenId);
    
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
      screen.style.display = 'none';
    });
    
    // Show the target screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
      targetScreen.classList.add('active');
      targetScreen.style.display = 'block';
      console.log('Screen displayed:', screenId);
    } else {
      console.error('Screen not found:', screenId);
    }
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    
    const navItem = document.querySelector(`[data-screen="${screenId.replace('-screen', '')}"]`);
    if (navItem) {
      navItem.classList.add('active');
    }
  }

  // EVENT LISTENERS

  // Auth tabs
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      loginForm.classList.toggle('active', tab.dataset.tab === 'login');
      signupForm.classList.toggle('active', tab.dataset.tab === 'signup');
    });
  });

  // Navigation
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const screen = item.dataset.screen;
      if (screen) {
        showScreen(screen + '-screen');
      }
    });
  });

  // Authentication
  loginBtn.addEventListener('click', async () => {
    const email = loginEmailInput.value;
    const password = loginPasswordInput.value;
    
    try {
      await auth.signInWithEmailAndPassword(email, password);
      loginError.textContent = "";
    } catch (error) {
      loginError.textContent = error.message;
    }
  });

  googleLoginBtn.addEventListener('click', async () => {
    try {
      await auth.signInWithPopup(googleProvider);
    } catch (error) {
      loginError.textContent = error.message;
    }
  });

  signupBtn.addEventListener('click', async () => {
    const username = signupUsernameInput.value;
    const email = signupEmailInput.value;
    const password = signupPasswordInput.value;
    
    try {
      const { user } = await auth.createUserWithEmailAndPassword(email, password);
      await user.updateProfile({ displayName: username });
      
      if (profilePicUpload.files[0]) {
        const file = profilePicUpload.files[0];
        try {
          const storageRef = storage.ref(`profile_pictures/${user.uid}/profile.jpg`);
          const snapshot = await storageRef.put(file);
          const photoURL = await snapshot.ref.getDownloadURL();
          await user.updateProfile({ photoURL });
        } catch (error) {
          console.error("Error uploading profile picture during signup:", error);
        }
      }
      
      try {
        await db.collection("users").doc(user.uid).set({
          displayName: username,
          email: email,
          phoneNumber: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      } catch (error) {
        console.error("Error saving user data to Firestore:", error);
      }
      
      signupError.textContent = "";
      alert("Account created successfully!");
    } catch (error) {
      console.error("Error during signup:", error);
      signupError.textContent = error.message;
    }
  });

  // Profile picture handling
  profilePicPreview.addEventListener('click', () => {
    profilePicUpload.click();
  });

  profilePicUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        profilePicPreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });

  changeProfilePicBtn.addEventListener('click', () => {
    profilePictureInput.click();
  });

  profilePictureInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
      const user = auth.currentUser;
      if (!user) {
        alert("Please sign in to update your profile picture.");
        return;
      }
      
      try {
        changeProfilePicBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        changeProfilePicBtn.disabled = true;
        
        const storageRef = storage.ref(`profile_pictures/${user.uid}/profile.jpg`);
        const snapshot = await storageRef.put(file);
        const photoURL = await snapshot.ref.getDownloadURL();
        
        await user.updateProfile({ photoURL });
        
        profilePicture.src = photoURL;
        headerProfilePic.src = photoURL;
        menuProfilePic.src = photoURL;
        
        changeProfilePicBtn.innerHTML = '<i class="fas fa-camera"></i> Change Photo';
        changeProfilePicBtn.disabled = false;
        
        alert("Profile picture updated successfully!");
      } catch (error) {
        console.error("Error updating profile picture:", error);
        
        changeProfilePicBtn.innerHTML = '<i class="fas fa-camera"></i> Change Photo';
        changeProfilePicBtn.disabled = false;
        
        if (error.code === 'storage/unauthorized') {
          alert("Permission denied. Please check your Firebase Storage security rules.");
        } else {
          alert("Failed to update profile picture: " + error.message);
        }
      }
    }
  });

  // Profile editing
  profileEditForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      alert("Please sign in to update your profile.");
      return;
    }
    
    const newDisplayName = editDisplayName.value;
    const phoneNumber = editPhone.value;
    
    try {
      const submitBtn = profileEditForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
      submitBtn.disabled = true;
      
      await user.updateProfile({ displayName: newDisplayName });
      
      await db.collection("users").doc(user.uid).set({
        displayName: newDisplayName,
        phoneNumber: phoneNumber,
        email: user.email,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      updateUserInfo(user);
      profileDisplayName.textContent = newDisplayName;
      loadUserProfile(user);
      
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      
      const submitBtn = profileEditForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = 'Save Changes';
      submitBtn.disabled = false;
      
      if (error.code === 'permission-denied') {
        alert("Permission denied. Please check your Firestore security rules.");
      } else {
        alert("Failed to update profile: " + error.message);
      }
    }
  });

  cancelEditBtn.addEventListener('click', () => {
    const user = auth.currentUser;
    if (user) {
      editDisplayName.value = user.displayName || '';
      editPhone.value = '';
      
      db.collection("users").doc(user.uid).get().then(doc => {
        if (doc.exists) {
          const userData = doc.data();
          editPhone.value = userData.phoneNumber || '';
        }
      });
    }
  });

  logoutBtn.addEventListener('click', () => {
    auth.signOut();
  });

  // Asset management
  addAssetBtn.addEventListener('click', () => {
    addAssetModal.classList.add('active');
  });

  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      addAssetModal.classList.remove('active');
      documentViewerModal.classList.remove('active');
      addReminderModal.classList.remove('active');
    });
  });

  cancelAssetBtn.addEventListener('click', () => {
    addAssetModal.classList.remove('active');
  });

  saveAssetBtn.addEventListener('click', async () => {
    const name = newAssetNameInput.value.trim();
    const category = newAssetCategorySelect.value;
    
    if (!name) {
      alert("Please enter an asset name");
      return;
    }
    
    const asset = {
      id: Date.now().toString(),
      name,
      category,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      documentCount: 0,
      reminderCount: 0
    };
    
    try {
      await saveAsset(asset);
      assets.push(asset);
      renderAssets();
      addAssetModal.classList.remove('active');
      newAssetNameInput.value = "";
    } catch (error) {
      console.error("Error saving asset:", error);
      alert("Failed to save asset: " + error.message);
    }
  });

  backToHomeBtn.addEventListener('click', () => {
    showScreen('home-screen');
  });

  closeViewerBtn.addEventListener('click', () => {
    documentViewerModal.classList.remove('active');
  });

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    if (query.trim() === '') {
      renderAssets();
      return;
    }
    
    const filtered = assets.filter(asset => 
      asset.name.toLowerCase().includes(query) || 
      asset.category.toLowerCase().includes(query)
    );
    renderAssets(filtered);
  });

  // REMINDER SYSTEM EVENT LISTENERS
  addReminderBtn.addEventListener('click', () => {
    addReminderModal.classList.add('active');
  });

  isRecurringCheckbox.addEventListener('change', () => {
    recurringOptions.classList.toggle('hidden', !isRecurringCheckbox.checked);
  });

  saveReminderBtn.addEventListener('click', async () => {
    const asset = assets.find(a => a.id === currentAssetId);
    if (!asset) return;

    const reminderData = {
      title: document.getElementById('reminder-title').value,
      type: document.getElementById('reminder-type').value,
      dueDate: firebase.firestore.Timestamp.fromDate(new Date(document.getElementById('reminder-due-date').value)),
      notes: document.getElementById('reminder-notes').value,
      isRecurring: isRecurringCheckbox.checked,
      recurringInterval: isRecurringCheckbox.checked ? document.getElementById('recurring-interval').value : 'none'
    };

    if (!reminderData.title || !reminderData.dueDate) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      await createReminder(currentAssetId, asset.name, reminderData);
      addReminderModal.classList.remove('active');
      reminderForm.reset();
      recurringOptions.classList.add('hidden');
      isRecurringCheckbox.checked = false;

      // Refresh reminders list
      const updatedReminders = await getReminders(currentAssetId);
      renderReminders(updatedReminders, currentAssetId);

      // Update asset count
      const assetIndex = assets.findIndex(a => a.id === currentAssetId);
      if (assetIndex !== -1) {
        assets[assetIndex].reminderCount = updatedReminders.length;
        renderAssets();
      }

      alert('Reminder created successfully!');
    } catch (error) {
      alert('Error creating reminder: ' + error.message);
    }
  });

  cancelReminderBtn.addEventListener('click', () => {
    addReminderModal.classList.remove('active');
    reminderForm.reset();
    recurringOptions.classList.add('hidden');
    isRecurringCheckbox.checked = false;
  });

  // NOTIFICATIONS SYSTEM EVENT LISTENERS
  notificationIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    notificationsDropdown.classList.toggle('hidden');
  });

  markAllReadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    markAllNotificationsAsRead();
  });

  viewAllNotificationsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen('notifications-screen');
    notificationsDropdown.classList.add('hidden');
  });

  markAllNotificationsReadBtn.addEventListener('click', () => {
    markAllNotificationsAsRead();
  });

  clearAllNotificationsBtn.addEventListener('click', () => {
    clearAllNotifications();
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!notificationsDropdown.contains(e.target) && !notificationIcon.contains(e.target)) {
      notificationsDropdown.classList.add('hidden');
    }
  });

  // Close modals when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === addAssetModal) {
      addAssetModal.classList.remove('active');
    }
    if (e.target === documentViewerModal) {
      documentViewerModal.classList.remove('active');
    }
    if (e.target === addReminderModal) {
      addReminderModal.classList.remove('active');
    }
  });

  // Test function for email system (remove in production)
  window.testEmailSystem = async function() {
    const user = auth.currentUser;
    if (!user) {
      alert('Please sign in first');
      return;
    }

    const testReminder = {
      title: 'Test Reminder',
      type: 'warranty',
      dueDate: firebase.firestore.Timestamp.fromDate(new Date()),
      assetName: 'Test Asset',
      assetId: 'test123'
    };

    await sendReminderEmail(testReminder, user.email, 'created');
    alert('Test email sent! Check your inbox.');
  };

  // Add debug button
  function addDebugButton() {
    const debugBtn = document.createElement('button');
    debugBtn.textContent = '🐛 Debug';
    debugBtn.style.cssText = 'position: fixed; bottom: 20px; left: 20px; z-index: 10000; padding: 10px; background: #f72585; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;';
    debugBtn.onclick = () => {
      console.log('=== DEBUG INFO ===');
      console.log('Assets:', assets);
      console.log('Current Asset ID:', currentAssetId);
      console.log('Asset Cards:', document.querySelectorAll('.asset-card').length);
      console.log('Notifications:', notifications);
      
      if (assets.length > 0) {
        alert(`Found ${assets.length} assets. Check console for details.`);
      } else {
        alert('No assets found. Please create an asset first.');
      }
    };
    document.body.appendChild(debugBtn);
  }

  // Add debug button after auth
  auth.onAuthStateChanged(user => {
    if (user) {
      setTimeout(addDebugButton, 2000);
    }
  });
});