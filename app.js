// Central SPA App controller for Max Foundation Coaching
// Coordinates views, routing, form submittals, and dashboard rendering.

class MaxFoundationApp {
  constructor() {
    this.currentUser = null; // Stores currently logged-in user profile
    this.currentRole = ''; // 'student', 'teacher', 'admin'
    this.activeTabs = { student: 'overview', teacher: 'schedule', admin: 'dashboard' };
    this.currentFeedbackSlide = 0;
    
    // Bind event handlers
    window.addEventListener('DOMContentLoaded', () => this.init());
  }

  init() {
    // Renders the first fee card content on load
    this.switchFeeCourse('jee');
    
    // Start Chatbot simulator with initial greeting
    this.resetChatbot();

    // Populate signup batch choices on page load
    const signupBatch = document.getElementById('signup-batch');
    if (signupBatch) {
      const batches = window.db.getBatches();
      signupBatch.innerHTML = batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    }

    // Check if user is already logged in (sessionStorage check)
    const storedUser = sessionStorage.getItem('max_logged_user');
    const storedRole = sessionStorage.getItem('max_logged_role');
    if (storedUser && storedRole) {
      try {
        const parsed = JSON.parse(storedUser);
        // Sync currentUser with latest database state to prevent refresh using stale accounts
        if (storedRole === 'student') {
          const fresh = window.db.getStudents().find(s => s.id === parsed.id);
          this.currentUser = fresh || parsed;
        } else if (storedRole === 'teacher') {
          const fresh = window.db.getTeachers().find(t => t.id === parsed.id);
          this.currentUser = fresh || parsed;
        } else {
          this.currentUser = parsed;
        }
        this.currentRole = storedRole;
        this.showView(storedRole);
      } catch (e) {
        console.error("Session parse error: ", e);
        this.logout();
      }
    } else {
      this.showView('landing');
    }
  }

  // ================= AUTOFILL DEMO ACCOUNTS =================
  autoFillDemo(role) {
    if (role === 'student') {
      document.getElementById('student-email').value = 'rahul@gmail.com';
      document.getElementById('student-password').value = 'student';
    } else if (role === 'teacher') {
      document.getElementById('teacher-email').value = 'ramesh.sharma@max.com';
      document.getElementById('teacher-password').value = 'teacher';
    } else if (role === 'admin') {
      document.getElementById('admin-username').value = 'admin';
      document.getElementById('admin-password').value = 'admin';
    }
  }

  // Toggle student login card to sign-up layout
  toggleSignUp(showSignUp) {
    const loginForm = document.getElementById('form-login-student');
    const signupForm = document.getElementById('form-signup-student');
    if (showSignUp) {
      loginForm.style.display = 'none';
      signupForm.style.display = 'block';
    } else {
      loginForm.style.display = 'block';
      signupForm.style.display = 'none';
    }
  }

  // Handle new student registration form submission
  handleSignUp(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const batchId = document.getElementById('signup-batch').value;
    const password = document.getElementById('signup-password').value;
    const confirmPass = document.getElementById('signup-confirm-password').value;

    if (password !== confirmPass) {
      alert("Passwords do not match. Please verify.");
      return;
    }

    const students = window.db.getStudents();
    const matchedEmail = students.find(s => s.email.toLowerCase() === email.toLowerCase());
    if (matchedEmail) {
      alert("An account with this email address already exists. Please login instead.");
      return;
    }

    const newId = 'S' + String(students.length + 1).padStart(3, '0');
    const teachers = window.db.getTeachers();
    const teacherId = teachers.length > 0 ? teachers[0].id : '';

    const newStudent = { id: newId, name, email, phone, batchId, teacherId, password };
    window.db.addStudent(newStudent);
    
    alert(`Welcome, ${name}! Your Student ID is ${newId}.`);

    // Authenticate immediately
    this.currentUser = newStudent;
    this.currentRole = 'student';
    this.saveSession();
    this.showView('student');

    // Reset forms
    document.getElementById('form-signup-student').reset();
    this.toggleSignUp(false);
  }

  // ================= VIEW MANAGER (SPA Routing) =================
  showView(viewId) {
    // Hide all views
    document.querySelectorAll('.app-view').forEach(view => {
      view.style.display = 'none';
    });

    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.style.display = 'block';
    }

    // Toggle Landing Navigation bar presence
    const mainNav = document.getElementById('main-navigation-bar');
    if (viewId === 'landing' || viewId === 'login') {
      mainNav.style.display = 'block';
    } else {
      mainNav.style.display = 'none';
    }

    // Load corresponding dashboard data if logged in
    if (viewId === 'student') {
      this.renderStudentDashboard();
    } else if (viewId === 'teacher') {
      this.renderTeacherDashboard();
    } else if (viewId === 'admin') {
      this.renderAdminDashboard();
    }

    // Smooth scroll back to top of screen
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ================= DYNAMIC FEE MODULE =================
  switchFeeCourse(program) {
    const cardContent = document.getElementById('fee-card-content');
    if (!cardContent) return;

    // Reset tabs active status
    document.querySelectorAll('.pricing-tab-btn').forEach(btn => btn.classList.remove('active'));
    
    let contentHtml = '';
    
    if (program === 'jee') {
      document.getElementById('tab-btn-jee').classList.add('active');
      contentHtml = `
        <div class="fee-card-header">
          <span class="fee-badge">IIT-JEE Prep</span>
          <h3 class="fee-course-title">JEE Target Elite</h3>
          <p>Complete Class 11 & 12 Syllabus coverage for JEE Main & Advanced</p>
          <div class="fee-price">₹1,20,000 <span>/ year</span></div>
        </div>
        <div class="fee-card-body">
          <ul class="fee-feature-list">
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> 15 Hours of Classroom Lectures per week</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Doubt resolution counters by IIT alumni</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Comprehensive printed study material & rank sheets</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Weekly CBT (Computer Based Test) mock series</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Personal AI chatbot mentor support 24/7</li>
          </ul>
          <button class="fee-btn-action" onclick="app.showView('login')">Register / Login to Enroll</button>
        </div>
      `;
    } else if (program === 'neet') {
      document.getElementById('tab-btn-neet').classList.add('active');
      contentHtml = `
        <div class="fee-card-header" style="background: linear-gradient(135deg, var(--color-red-primary), #b91c1c);">
          <span class="fee-badge" style="background-color:var(--color-blue-primary); color:#fff;">Pre-Medical</span>
          <h3 class="fee-course-title">NEET Medical Achievers</h3>
          <p>Syllabus coverage focusing on Physics, Chemistry, and NCERT-centric Biology</p>
          <div class="fee-price">₹1,30,000 <span>/ year</span></div>
        </div>
        <div class="fee-card-body">
          <ul class="fee-feature-list">
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Interactive Biology smart classes & anatomy slides</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Direct mentorship from MD / medical experts</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> NCERT line-by-line decoding and test booklets</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Regular NEET simulator mock exams with OMR analytics</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Fully updated PYQ database</li>
          </ul>
          <button class="fee-btn-action" style="background-color:var(--color-blue-primary);" onclick="app.showView('login')">Register / Login to Enroll</button>
        </div>
      `;
    } else if (program === 'foundation') {
      document.getElementById('tab-btn-foundation').classList.add('active');
      contentHtml = `
        <div class="fee-card-header" style="background: linear-gradient(135deg, var(--color-yellow-hint), #d97706);">
          <span class="fee-badge" style="background-color:var(--color-red-primary); color:#fff;">Secondary Foundation</span>
          <h3 class="fee-course-title">Foundation Edge</h3>
          <p>Conceptual excellence in Mathematics & Science for Class 9 & 10 students</p>
          <div class="fee-price">₹60,000 <span>/ year</span></div>
        </div>
        <div class="fee-card-body">
          <ul class="fee-feature-list">
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Analytical maths problem-solving sessions</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> NTSE, Olympiad, and Board exam custom syllabus prep</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Laboratory sessions & practical demonstrations</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Interactive logic building and coding puzzles</li>
            <li class="fee-feature-item"><span class="fee-icon-check">✓</span> Regular feedback cards for parents</li>
          </ul>
          <button class="fee-btn-action" style="background-color:var(--color-yellow-hint);" onclick="app.showView('login')">Register / Login to Enroll</button>
        </div>
      `;
    }
    
    cardContent.innerHTML = contentHtml;
  }

  // ================= LANDING TESTIMONIAL CAROUSEL =================
  slideFeedback(slideIndex) {
    const slider = document.getElementById('feedback-slider-inner');
    if (!slider) return;

    slider.style.transform = `translateX(-${slideIndex * 100}%)`;
    
    const dots = document.querySelectorAll('.feedback-dot');
    dots.forEach((dot, index) => {
      if (index === slideIndex) dot.classList.add('active');
      else dot.classList.remove('active');
    });
    this.currentFeedbackSlide = slideIndex;
  }

  // ================= AUTHENTICATION SERVICES =================
  switchAuthTab(role) {
    // Reset active tab button styles
    document.querySelectorAll('.auth-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-tab-${role}`).classList.add('active');

    // Show selected login form
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    document.getElementById(`form-login-${role}`).classList.add('active');
  }

  handleLogin(event, role) {
    if (event) event.preventDefault();
    
    // Ignore background browser auto-submits on refresh if we are already logged in/not on the login view
    const loginView = document.getElementById('view-login');
    if (loginView && loginView.style.display === 'none') {
      console.warn("Blocked background login form submit while active portal session is running.");
      return;
    }
    
    if (role === 'student') {
      const email = document.getElementById('student-email').value;
      const pass = document.getElementById('student-password').value;
      
      // Verification logic: match email in database
      const students = window.db.getStudents();
      const matched = students.find(s => s.email.toLowerCase() === email.toLowerCase());
      
      const expectedPassword = matched ? (matched.password || 'student') : '';
      
      if (matched && pass === expectedPassword) {
        this.currentUser = matched;
        this.currentRole = 'student';
        this.saveSession();
        this.showView('student');
      } else {
        alert('Invalid student credentials. Hint: use rahul@gmail.com and password "student"');
      }
    } else if (role === 'teacher') {
      const email = document.getElementById('teacher-email').value;
      const pass = document.getElementById('teacher-password').value;
      
      const teachers = window.db.getTeachers();
      const matched = teachers.find(t => t.email.toLowerCase() === email.toLowerCase());
      
      if (matched && pass === 'teacher') {
        this.currentUser = matched;
        this.currentRole = 'teacher';
        this.saveSession();
        this.showView('teacher');
      } else {
        alert('Invalid teacher credentials. Hint: use ramesh.sharma@max.com and password "teacher"');
      }
    } else if (role === 'admin') {
      const user = document.getElementById('admin-username').value;
      const pass = document.getElementById('admin-password').value;
      
      if (user === 'admin' && pass === 'admin') {
        this.currentUser = { name: 'Super Admin', email: 'admin@max.com' };
        this.currentRole = 'admin';
        this.saveSession();
        this.showView('admin');
      } else {
        alert('Invalid admin credentials. Hint: username "admin", password "admin"');
      }
    }
  }

  saveSession() {
    sessionStorage.setItem('max_logged_user', JSON.stringify(this.currentUser));
    sessionStorage.setItem('max_logged_role', this.currentRole);
  }

  logout() {
    sessionStorage.removeItem('max_logged_user');
    sessionStorage.removeItem('max_logged_role');
    this.currentUser = null;
    this.currentRole = '';
    this.showView('landing');
  }

  // ================= STUDENT TAB SWITCHING =================
  switchStudentTab(tabId) {
    document.querySelectorAll('#view-student .sidebar-link').forEach(link => link.classList.remove('active'));
    document.getElementById(`student-link-${tabId}`).classList.add('active');

    document.querySelectorAll('#view-student .db-tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`student-tab-${tabId}`).classList.add('active');

    const headerTitle = document.getElementById('student-header-title');
    if (tabId === 'overview') headerTitle.innerText = 'Student Dashboard Overview';
    else if (tabId === 'schedule') headerTitle.innerText = 'My Academic Class Schedule';
    else if (tabId === 'books') headerTitle.innerText = 'Class Books & PYQs Library';
    else if (tabId === 'chatbot') headerTitle.innerText = 'MaxBot AI Study Companion';
    else if (tabId === 'attendance') headerTitle.innerText = 'My Attendance Analyzer';
  }

  // ================= STUDENT DASHBOARD RENDERING =================
  renderStudentDashboard() {
    if (!this.currentUser) return;

    const student = this.currentUser;
    const batch = window.db.getBatches().find(b => b.id === student.batchId);
    
    // Set Profile UI Elements
    document.getElementById('student-profile-name').innerText = student.name;
    document.getElementById('student-profile-batch').innerText = batch ? batch.name : 'Unassigned Batch';
    document.getElementById('student-avatar').innerText = student.name.split(' ').map(n => n[0]).join('');

    // Fetch Stats
    const schedules = window.db.getScheduleForBatch(student.batchId);
    const books = window.db.getBooksForBatch(student.batchId);
    const attendancePercentage = window.db.getAttendancePercentage(student.id);

    // Update Overview Stats Cards
    document.getElementById('student-stat-classes').innerText = `${schedules.length} Lectures`;
    document.getElementById('student-stat-books').innerText = `${books.length} Resources`;
    document.getElementById('student-stat-attendance').innerText = `${attendancePercentage}%`;

    // Draw Radial Attendance
    const radialText = document.getElementById('student-radial-text');
    const radialFill = document.getElementById('student-radial-fill');
    radialText.innerText = `${attendancePercentage}%`;
    const offset = 440 * (1 - attendancePercentage / 100);
    radialFill.style.strokeDashoffset = offset;
    
    // Set counts in overview attendance box
    const logs = window.db.getAttendanceForStudent(student.id);
    const presents = logs.filter(l => l.status === 'Present').length;
    const absents = logs.length - presents;
    document.getElementById('student-count-present').innerText = presents;
    document.getElementById('student-count-absent').innerText = absents;

    // Load Today's Class List (Overview panel)
    const todayList = document.getElementById('student-today-schedule');
    let todayHtml = '';
    
    if (schedules.length === 0) {
      todayHtml = `<p style="padding:1.5rem; text-align:center; color:var(--color-text-muted);">No classes scheduled for your batch.</p>`;
    } else {
      schedules.forEach(item => {
        const dateObj = new Date(item.date);
        const day = dateObj.getDate();
        const mon = dateObj.toLocaleDateString('en-US', { month: 'short' });
        todayHtml += `
          <div class="schedule-item-card">
            <div class="schedule-date-badge">
              <div class="day">${day}</div>
              <div class="mon">${mon}</div>
            </div>
            <div class="schedule-details">
              <div class="schedule-subject">${item.subject}</div>
              <div class="schedule-teacher">Teacher: ${item.teacherName}</div>
              <div class="schedule-time">⏱ ${item.time}</div>
            </div>
            <span class="schedule-status-badge">Live soon</span>
          </div>
        `;
      });
    }
    todayList.innerHTML = todayHtml;

    // Load Full Calendar list
    const calendarList = document.getElementById('student-full-schedule');
    calendarList.innerHTML = todayHtml; // Sharing similar layouts in tabs

    // Load Books Grid
    const booksGrid = document.getElementById('student-books-grid');
    let booksHtml = '';
    if (books.length === 0) {
      booksHtml = `<p style="grid-column: 1/-1; padding: 2rem; text-align:center; color:var(--color-text-muted)">No study resources available for your batch yet.</p>`;
    } else {
      books.forEach(b => {
        const isBook = b.type === 'Book';
        booksHtml += `
          <div class="book-card ${isBook ? 'book-theme' : 'pyq-theme'}">
            <span class="book-type-tag">${b.type}</span>
            <div class="book-icon-wrapper">${isBook ? '📘' : '📝'}</div>
            <div>
              <div class="book-name">${b.name}</div>
              <div class="book-sub">Subject: ${b.subject}</div>
            </div>
            <div class="book-actions">
              <span style="font-size:0.75rem; color:var(--color-text-muted);">PDF file</span>
              <a href="#" class="book-dl-btn" onclick="alert('Downloading: ${b.filename}'); return false;">⇩ Get Book</a>
            </div>
          </div>
        `;
      });
    }
    booksGrid.innerHTML = booksHtml;

    // Load Detailed Attendance Logs Table
    const tableBody = document.getElementById('student-attendance-table-body');
    let tableHtml = '';
    if (logs.length === 0) {
      tableHtml = `<tr><td colspan="3" style="text-align:center; color:var(--color-text-muted);">No attendance records found yet.</td></tr>`;
    } else {
      // Sort logs by date descending
      const sortedLogs = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
      sortedLogs.forEach(log => {
        const isPresent = log.status === 'Present';
        tableHtml += `
          <tr>
            <td><strong>${log.date}</strong></td>
            <td><span class="badge-tag ${isPresent ? 'green' : 'red'}">${log.status}</span></td>
            <td>Regular batch session lecture</td>
          </tr>
        `;
      });
    }
    tableBody.innerHTML = tableHtml;
  }

  // ================= STUDENT PORTAL CHATBOT =================
  resetChatbot() {
    const chatContainer = document.getElementById('chat-messages-container');
    if (!chatContainer) return;

    chatContainer.innerHTML = `
      <div class="chat-bubble bot">
        Hello! I'm MaxBot, your coaching AI study companion. Ask me anything about your schedules, attendance percentage, study books, or standard academic queries like Newton's laws.
      </div>
    `;

    this.renderChatSuggestions();
  }

  renderChatSuggestions() {
    const chipContainer = document.getElementById('chat-suggestions-container');
    if (!chipContainer) return;

    const suggestions = [
      'My schedule today',
      'What is my attendance rate?',
      'Suggest books for chemistry',
      'Explain Newton\'s laws',
      'Quadratic formula details'
    ];

    chipContainer.innerHTML = suggestions.map(s => `
      <button class="chat-suggestion-chip" onclick="app.clickChatSuggestion('${s.replace(/'/g, "\\'")}')">${s}</button>
    `).join('');
  }

  clickChatSuggestion(text) {
    document.getElementById('chat-user-input').value = text;
    this.sendChatMessage(new Event('submit'));
  }

  sendChatMessage(event) {
    if (event) event.preventDefault();

    const input = document.getElementById('chat-user-input');
    const container = document.getElementById('chat-messages-container');
    const text = input.value.trim();
    if (!text) return;

    // Append User message
    container.innerHTML += `<div class="chat-bubble user">${text}</div>`;
    input.value = '';
    
    // Scroll to bottom
    container.scrollTop = container.scrollHeight;

    // Append Typing indicator
    const typingId = 'chat-typing-' + Date.now();
    container.innerHTML += `<div class="chat-bubble bot" id="${typingId}"><i>Typing response...</i></div>`;
    container.scrollTop = container.scrollHeight;

    // Simulated delay for smart response
    setTimeout(() => {
      const element = document.getElementById(typingId);
      if (element) {
        const studentId = this.currentUser ? this.currentUser.id : 'S001';
        const reply = window.chatbot.getSystemReply(text, studentId);
        
        // Convert linebreaks to HTML
        element.innerHTML = reply.replace(/\n/g, '<br>').replace(/•/g, '&bull;');
        container.scrollTop = container.scrollHeight;
      }
    }, 800);
  }

  // ================= TEACHER PORTAL TAB SWITCHES =================
  switchTeacherTab(tabId) {
    document.querySelectorAll('#view-teacher .sidebar-link').forEach(link => link.classList.remove('active'));
    document.getElementById(`teacher-link-${tabId}`).classList.add('active');

    document.querySelectorAll('#view-teacher .db-tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`teacher-tab-${tabId}`).classList.add('active');

    const titleArea = document.getElementById('teacher-header-title');
    if (tabId === 'schedule') titleArea.innerText = 'Lecture Scheduling System';
    else if (tabId === 'attendance') titleArea.innerText = 'Student Attendance Marking';
    else if (tabId === 'upload') titleArea.innerText = 'Upload Center';
    else if (tabId === 'students') titleArea.innerText = 'Teacher Student Database';
  }

  // ================= TEACHER DASHBOARD RENDERING =================
  renderTeacherDashboard() {
    if (!this.currentUser) return;
    
    const teacher = this.currentUser;
    document.getElementById('teacher-profile-name').innerText = teacher.name;
    document.getElementById('teacher-avatar').innerText = teacher.name.split(' ').map(n => n[0]).join('');

    // Load Scheduled lectures table
    const schedTable = document.getElementById('teacher-schedule-table-body');
    const schedules = window.db.getSchedules();
    const batches = window.db.getBatches();
    
    let schedHtml = '';
    schedules.forEach(item => {
      const targetBatch = batches.find(b => b.id === item.batchId);
      schedHtml += `
        <tr>
          <td><strong>${targetBatch ? targetBatch.name : 'Unknown'}</strong></td>
          <td>${item.subject}</td>
          <td>${item.date}</td>
          <td>⏱ ${item.time}</td>
          <td>
            <div class="table-actions">
              <button class="table-btn delete" onclick="app.deleteTeacherSchedule('${item.id}')">Cancel Class</button>
            </div>
          </td>
        </tr>
      `;
    });
    schedTable.innerHTML = schedHtml;

    // Load Attendance Class choices
    const attClassSelect = document.getElementById('teacher-attendance-class-select');
    if (attClassSelect) {
      let classHtml = '<option value="">-- Select a Scheduled Lecture --</option>';
      schedules.forEach(item => {
        const targetBatch = batches.find(b => b.id === item.batchId);
        classHtml += `<option value="${item.id}">${targetBatch ? targetBatch.name : 'Unknown'} - ${item.subject} (${item.date})</option>`;
      });
      attClassSelect.innerHTML = classHtml;
    }

    // Populate materials list table
    const matTable = document.getElementById('teacher-materials-table-body');
    const books = window.db.getBooks();
    let matHtml = '';
    books.forEach(b => {
      const targetBatch = batches.find(ba => ba.id === b.batchId);
      matHtml += `
        <tr>
          <td>📘 <strong>${b.name}</strong></td>
          <td>${b.subject}</td>
          <td><span class="badge-tag ${b.type === 'Book' ? 'blue' : 'red'}">${b.type}</span></td>
          <td>${targetBatch ? targetBatch.name : 'All Batches'}</td>
          <td><code>${b.filename}</code></td>
        </tr>
      `;
    });
    matTable.innerHTML = matHtml;

    // Populate students list tab
    const studTable = document.getElementById('teacher-students-table-body');
    const students = window.db.getStudents();
    let studHtml = '';
    students.forEach(s => {
      const targetBatch = batches.find(b => b.id === s.batchId);
      const attRate = window.db.getAttendancePercentage(s.id);
      studHtml += `
        <tr>
          <td><code>${s.id}</code></td>
          <td><strong>${s.name}</strong></td>
          <td>${s.email}</td>
          <td><span class="badge-tag blue">${targetBatch ? targetBatch.name : 'Unassigned'}</span></td>
          <td><span class="badge-tag ${attRate >= 75 ? 'green' : 'red'}">${attRate}% Rate</span></td>
        </tr>
      `;
    });
    studTable.innerHTML = studHtml;
  }

  deleteTeacherSchedule(id) {
    if (confirm('Are you sure you want to cancel and remove this class?')) {
      window.db.deleteSchedule(id);
      this.renderTeacherDashboard();
    }
  }

  loadTeacherAttendanceList() {
    const scheduleId = document.getElementById('teacher-attendance-class-select').value;
    const tableBody = document.getElementById('teacher-attendance-table-body');
    const infoPanel = document.getElementById('teacher-attendance-class-info');

    if (!scheduleId) {
      if (infoPanel) infoPanel.style.display = 'none';
      tableBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--color-text-muted);">Please select a scheduled lecture from the menu above.</td></tr>`;
      return;
    }

    // Retrieve schedule details
    const schedules = window.db.getSchedules();
    const item = schedules.find(s => s.id === scheduleId);
    if (!item) {
      if (infoPanel) infoPanel.style.display = 'none';
      tableBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--color-text-muted);">Selected lecture record not found.</td></tr>`;
      return;
    }

    const batches = window.db.getBatches();
    const targetBatch = batches.find(b => b.id === item.batchId);
    
    // Display Class details in info panel
    if (infoPanel) {
      infoPanel.innerHTML = `
        <strong>Topic:</strong> ${item.subject} &nbsp;|&nbsp; 
        <strong>Batch:</strong> ${targetBatch ? targetBatch.name : 'Unknown'} &nbsp;|&nbsp; 
        <strong>Date:</strong> ${item.date} &nbsp;|&nbsp; 
        <strong>Timings:</strong> ${item.time}
      `;
      infoPanel.style.display = 'block';
    }

    // Filter students by batch target
    const students = window.db.getStudents().filter(s => s.batchId === item.batchId);
    if (students.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--color-text-muted);">No students registered in this batch (${targetBatch ? targetBatch.name : 'Unknown'}).</td></tr>`;
      return;
    }

    // Fetch attendance logs
    const logs = window.db.getAttendanceLogs();
    const targetDate = item.date;

    let html = '';
    students.forEach(s => {
      const isLoggedPresent = logs.some(l => l.studentId === s.id && l.date === targetDate && l.status === 'Present');
      const isLoggedAbsent = logs.some(l => l.studentId === s.id && l.date === targetDate && l.status === 'Absent');
      
      // Default to checked (Present) if no status logged
      const isChecked = isLoggedAbsent ? '' : 'checked';

      html += `
        <tr>
          <td><code>${s.id}</code></td>
          <td><strong>${s.name}</strong></td>
          <td>
            <label style="display:inline-flex; align-items:center; gap:0.5rem; cursor:pointer;">
              <input type="checkbox" class="attendance-check-box" data-student-id="${s.id}" ${isChecked} style="width:18px; height:18px;">
              Mark as Present (Uncheck for Absent)
            </label>
          </td>
        </tr>
      `;
    });
    tableBody.innerHTML = html;
  }

  submitAttendanceMarking() {
    const scheduleId = document.getElementById('teacher-attendance-class-select').value;
    if (!scheduleId) {
      alert('Please select a scheduled lecture first.');
      return;
    }

    const schedules = window.db.getSchedules();
    const item = schedules.find(s => s.id === scheduleId);
    if (!item) {
      alert('Lecture details not found.');
      return;
    }

    const checkboxes = document.querySelectorAll('.attendance-check-box');
    if (checkboxes.length === 0) {
      alert('No student records found to mark.');
      return;
    }

    const targetDate = item.date;

    checkboxes.forEach(cb => {
      const studentId = cb.getAttribute('data-student-id');
      const status = cb.checked ? 'Present' : 'Absent';
      window.db.saveAttendance(studentId, targetDate, status);
    });

    alert('Attendance logs stored in database successfully.');
    this.renderTeacherDashboard();
    
    // Refresh student list view
    this.loadTeacherAttendanceList();
  }

  // ================= ADMIN DASHBOARD SYSTEMS =================
  switchAdminTab(tabId) {
    document.querySelectorAll('#view-admin .sidebar-link').forEach(link => link.classList.remove('active'));
    document.getElementById(`admin-link-${tabId}`).classList.add('active');

    document.querySelectorAll('#view-admin .db-tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`admin-tab-${tabId}`).classList.add('active');

    const titleArea = document.getElementById('admin-header-title');
    if (tabId === 'dashboard') titleArea.innerText = 'Admin Core Statistics';
    else if (tabId === 'students') titleArea.innerText = 'Manage Students Registry';
    else if (tabId === 'teachers') titleArea.innerText = 'Manage Teachers Registry';
    else if (tabId === 'allocations') titleArea.innerText = 'Mentorship & Batch Allocations';
    else if (tabId === 'enquiries') titleArea.innerText = 'Manage Customer Enquiries';
  }

  renderAdminDashboard() {
    const students = window.db.getStudents();
    const teachers = window.db.getTeachers();
    const batches = window.db.getBatches();

    // Summary Counter statistics
    document.getElementById('admin-stat-students-count').innerText = students.length;
    document.getElementById('admin-stat-teachers-count').innerText = teachers.length;
    document.getElementById('admin-stat-batches-count').innerText = batches.length;

    // Load Batches in overview widget
    const batchList = document.getElementById('admin-batches-list');
    let batchHtml = '';
    batches.forEach(b => {
      const count = students.filter(s => s.batchId === b.id).length;
      batchHtml += `
        <li class="schedule-item-card" style="border-left-color:var(--color-red-primary);">
          <div class="schedule-details">
            <div class="schedule-subject">${b.name}</div>
            <div class="schedule-time">${count} Students Enrolled</div>
          </div>
          <span class="schedule-status-badge" style="background-color:var(--color-blue-light); color:var(--color-blue-primary);">Batch ID: ${b.id}</span>
        </li>
      `;
    });
    batchList.innerHTML = batchHtml;

    // Get search value
    const searchInput = document.getElementById('admin-student-search');
    const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';

    // Load Students Registry table
    const stdBody = document.getElementById('admin-students-table-body');
    let stdHtml = '';
    const filteredStudents = students.filter(s => s.name.toLowerCase().includes(searchVal));
    
    if (filteredStudents.length === 0) {
      stdHtml = `<tr><td colspan="7" style="text-align:center; color:var(--color-text-muted);">No student records match search.</td></tr>`;
    } else {
      filteredStudents.forEach(s => {
        const matchedBatch = batches.find(b => b.id === s.batchId);
        stdHtml += `
          <tr>
            <td><code>${s.id}</code></td>
            <td><strong>${s.name}</strong></td>
            <td>${s.email}</td>
            <td>${s.phone}</td>
            <td><code>${s.password || 'student'}</code></td>
            <td><span class="badge-tag blue">${matchedBatch ? matchedBatch.name : 'None Allocated'}</span></td>
            <td>
              <div class="table-actions">
                <button class="table-btn edit" onclick="app.editStudent('${s.id}')">Edit</button>
                <button class="table-btn delete" onclick="app.deleteStudent('${s.id}')">Delete</button>
              </div>
            </td>
          </tr>
        `;
      });
    }
    stdBody.innerHTML = stdHtml;

    // Load Teachers Registry table
    const tchBody = document.getElementById('admin-teachers-table-body');
    let tchHtml = '';
    teachers.forEach(t => {
      tchHtml += `
        <tr>
          <td><code>${t.id}</code></td>
          <td><strong>${t.name}</strong></td>
          <td>${t.email}</td>
          <td><span class="badge-tag red">${t.subject}</span></td>
          <td>${t.phone}</td>
          <td>
            <div class="table-actions">
              <button class="table-btn edit" onclick="app.editTeacher('${t.id}')">Edit</button>
              <button class="table-btn delete" onclick="app.deleteTeacher('${t.id}')">Delete</button>
            </div>
          </td>
        </tr>
      `;
    });
    tchBody.innerHTML = tchHtml;

    // Render Tabular Allocations (Linked Mentorship & Batch Table)
    const allocBody = document.getElementById('admin-allocations-table-body');
    if (allocBody) {
      let allocHtml = '';
      if (students.length === 0) {
        allocHtml = `<tr><td colspan="5" style="text-align:center; color:var(--color-text-muted);">No students available to assign.</td></tr>`;
      } else {
        students.forEach(s => {
          const batchOptions = batches.map(b => `
            <option value="${b.id}" ${s.batchId === b.id ? 'selected' : ''}>${b.name}</option>
          `).join('');
          
          const teacherOptions = teachers.map(t => `
            <option value="${t.id}" ${s.teacherId === t.id ? 'selected' : ''}>${t.name} (${t.subject})</option>
          `).join('');

          allocHtml += `
            <tr>
              <td><code>${s.id}</code></td>
              <td><strong>${s.name}</strong></td>
              <td>
                <select class="form-input" style="padding:0.4rem; font-size:0.85rem;" onchange="app.inlineAssignBatch('${s.id}', this.value)">
                  <option value="">-- Unassigned --</option>
                  ${batchOptions}
                </select>
              </td>
              <td>
                <select class="form-input" style="padding:0.4rem; font-size:0.85rem;" onchange="app.inlineAssignTeacher('${s.id}', this.value)">
                  <option value="">-- Unassigned --</option>
                  ${teacherOptions}
                </select>
              </td>
              <td style="width: 80px;">
                <span id="alloc-status-${s.id}" class="badge-tag green" style="display:none; opacity:0; transition: opacity 0.3s ease;">Saved ✓</span>
              </td>
            </tr>
          `;
        });
      }
      allocBody.innerHTML = allocHtml;
    }

    // Load Enquiries Table
    const enquiriesBody = document.getElementById('admin-enquiries-table-body');
    if (enquiriesBody) {
      const enquiries = window.db.getEnquiries();
      
      // Update pending badge on sidebar
      const pendingCount = enquiries.filter(e => e.status === 'Pending').length;
      const badgeEl = document.getElementById('admin-enq-badge');
      if (badgeEl) {
        if (pendingCount > 0) {
          badgeEl.innerText = pendingCount;
          badgeEl.style.display = 'inline-block';
        } else {
          badgeEl.style.display = 'none';
        }
      }

      let enqHtml = '';
      if (enquiries.length === 0) {
        enqHtml = `<tr><td colspan="7" style="text-align:center; color:var(--color-text-muted);">No enquiries submitted yet.</td></tr>`;
      } else {
        // Sort by date descending
        const sortedEnquiries = [...enquiries].sort((a, b) => new Date(b.date) - new Date(a.date));
        sortedEnquiries.forEach(e => {
          let statusClass = 'yellow';
          if (e.status === 'Contacted') statusClass = 'blue';
          if (e.status === 'Resolved') statusClass = 'green';
          
          enqHtml += `
            <tr>
              <td><strong>${e.date}</strong></td>
              <td>
                <div style="font-weight:700; color:var(--color-text-dark);">${e.studentName}</div>
                <div style="font-size:0.75rem; color:var(--color-text-muted);">Parent: ${e.parentName}</div>
              </td>
              <td>
                <div>📞 ${e.phone}</div>
                <div style="font-size:0.75rem; color:var(--color-text-muted);">✉ ${e.email}</div>
              </td>
              <td>
                <span class="badge-tag blue" style="margin-right:0.25rem;">${e.grade}</span>
                <span class="badge-tag red">${e.stream}</span>
              </td>
              <td style="max-width:250px; white-space:normal; font-size:0.85rem; color:var(--color-text-dark);">${e.message}</td>
              <td><span class="badge-tag ${statusClass}">${e.status}</span></td>
              <td>
                <div class="table-actions">
                  ${e.status !== 'Contacted' ? `<button class="table-btn edit" onclick="app.changeEnquiryStatus('${e.id}', 'Contacted')">Contacted</button>` : ''}
                  ${e.status !== 'Resolved' ? `<button class="table-btn edit" style="background-color:var(--color-green-light); color:var(--color-green-primary);" onclick="app.changeEnquiryStatus('${e.id}', 'Resolved')">Resolve</button>` : ''}
                  <button class="table-btn delete" onclick="app.deleteEnquiry('${e.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `;
        });
      }
      enquiriesBody.innerHTML = enqHtml;
    }
  }

  // Inline Assignment Handlers
  inlineAssignBatch(studentId, batchId) {
    window.db.assignStudentToBatch(studentId, batchId);
    this.flashAllocStatus(studentId);
  }

  inlineAssignTeacher(studentId, teacherId) {
    window.db.assignTeacherToStudent(studentId, teacherId);
    this.flashAllocStatus(studentId);
  }

  flashAllocStatus(studentId) {
    const el = document.getElementById(`alloc-status-${studentId}`);
    if (el) {
      el.style.display = 'inline-block';
      el.style.opacity = '1';
      setTimeout(() => {
        el.style.opacity = '0';
        setTimeout(() => {
          el.style.display = 'none';
        }, 300);
      }, 1500);
    }
  }

  // ================= MODAL DIALOG POPUPS =================
  openModal(modalId, recordId = '') {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.add('active');

    // Populate dropdown selection targets dynamically inside modals
    const batches = window.db.getBatches();
    const teachers = window.db.getTeachers();

    const batchSelects = modal.querySelectorAll('select[id$="batch"]');
    batchSelects.forEach(sel => {
      sel.innerHTML = batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    });

    const teacherSelects = modal.querySelectorAll('select[id$="teacher"]');
    teacherSelects.forEach(sel => {
      sel.innerHTML = teachers.map(t => `<option value="${t.id}">${t.name} (${t.subject})</option>`).join('');
    });

    // Handle Teacher schedule dropdowns
    const schedSelect = document.getElementById('sched-batch-select');
    if (schedSelect) {
      schedSelect.innerHTML = batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    }

    // Handle resource uploads dropdown
    const uplSelect = document.getElementById('upl-batch');
    if (uplSelect) {
      uplSelect.innerHTML = `<option value="">All Batches</option>` + batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    }
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // CRUD actions helper triggers
  submitStudentForm(event) {
    event.preventDefault();
    const id = document.getElementById('modal-student-id').value;
    const name = document.getElementById('m-student-name').value;
    const email = document.getElementById('m-student-email').value;
    const phone = document.getElementById('m-student-phone').value;
    const password = document.getElementById('m-student-password').value;
    const batchId = document.getElementById('m-student-batch').value;
    const teacherId = document.getElementById('m-student-teacher').value;

    if (id) {
      // Edit mode
      window.db.updateStudent({ id, name, email, phone, password, batchId, teacherId });
      alert('Student profile changes updated.');
    } else {
      // Create mode
      const newId = 'S' + String(window.db.getStudents().length + 1).padStart(3, '0');
      window.db.addStudent({ id: newId, name, email, phone, password, batchId, teacherId });
      alert('New student account registered in registry.');
    }

    this.closeModal('modal-student');
    document.getElementById('form-modal-student').reset();
    document.getElementById('modal-student-id').value = '';
    this.renderAdminDashboard();
  }

  editStudent(id) {
    const student = window.db.getStudents().find(s => s.id === id);
    if (!student) return;

    document.getElementById('modal-student-title').innerText = 'Edit Student Profile';
    document.getElementById('modal-student-id').value = student.id;
    document.getElementById('m-student-name').value = student.name;
    document.getElementById('m-student-email').value = student.email;
    document.getElementById('m-student-phone').value = student.phone;
    document.getElementById('m-student-password').value = student.password || 'student';

    this.openModal('modal-student');
    
    // Ensure correct dropdown options selected
    document.getElementById('m-student-batch').value = student.batchId;
    document.getElementById('m-student-teacher').value = student.teacherId;
  }

  deleteStudent(id) {
    if (confirm('Are you sure you want to completely remove this student profile?')) {
      window.db.deleteStudent(id);
      this.renderAdminDashboard();
    }
  }

  submitTeacherForm(event) {
    event.preventDefault();
    const id = document.getElementById('modal-teacher-id').value;
    const name = document.getElementById('m-teacher-name').value;
    const email = document.getElementById('m-teacher-email').value;
    const subject = document.getElementById('m-teacher-subject').value;
    const phone = document.getElementById('m-teacher-phone').value;

    if (id) {
      window.db.updateTeacher({ id, name, email, subject, phone });
      alert('Teacher profile changes updated.');
    } else {
      const newId = 'T' + String(window.db.getTeachers().length + 1).padStart(3, '0');
      window.db.addTeacher({ id: newId, name, email, subject, phone });
      alert('New teacher account registered in registry.');
    }

    this.closeModal('modal-teacher');
    document.getElementById('form-modal-teacher').reset();
    document.getElementById('modal-teacher-id').value = '';
    this.renderAdminDashboard();
  }

  editTeacher(id) {
    const teacher = window.db.getTeachers().find(t => t.id === id);
    if (!teacher) return;

    document.getElementById('modal-teacher-title').innerText = 'Edit Teacher Profile';
    document.getElementById('modal-teacher-id').value = teacher.id;
    document.getElementById('m-teacher-name').value = teacher.name;
    document.getElementById('m-teacher-email').value = teacher.email;
    document.getElementById('m-teacher-subject').value = teacher.subject;
    document.getElementById('m-teacher-phone').value = teacher.phone;

    this.openModal('modal-teacher');
  }

  deleteTeacher(id) {
    if (confirm('Are you sure you want to remove this teacher from registry?')) {
      window.db.deleteTeacher(id);
      this.renderAdminDashboard();
    }
  }

  // Teacher Schedule creation form
  submitScheduleForm(event) {
    event.preventDefault();
    const batchId = document.getElementById('sched-batch-select').value;
    const subject = document.getElementById('sched-subject').value;
    const date = document.getElementById('sched-date').value;
    const time = document.getElementById('sched-time').value;

    const teacherName = this.currentUser ? this.currentUser.name : 'Dr. Ramesh Sharma';
    const newId = 'SCH' + Date.now();

    window.db.addSchedule({ id: newId, batchId, subject, date, time, teacherName });
    alert('Class lecture successfully scheduled.');
    this.closeModal('modal-schedule');
    this.renderTeacherDashboard();
  }

  // Teacher upload notes form
  submitUploadForm(event) {
    event.preventDefault();
    const name = document.getElementById('upl-name').value;
    const subject = document.getElementById('upl-subject').value;
    const type = document.getElementById('upl-type').value;
    const batchId = document.getElementById('upl-batch').value;
    const filename = document.getElementById('upl-file').value;

    const newId = 'BK' + Date.now();
    window.db.addBook({ id: newId, name, subject, type, batchId, filename });

    alert('Resource notes successfully added to the digital catalog.');
    this.closeModal('modal-upload');
    this.renderTeacherDashboard();
  }

  // ================= LANDING ENQUIRY SYSTEM =================
  submitEnquiryForm(event) {
    event.preventDefault();
    const studentName = document.getElementById('enq-student-name').value.trim();
    const parentName = document.getElementById('enq-parent-name').value.trim();
    const phone = document.getElementById('enq-phone').value.trim();
    const email = document.getElementById('enq-email').value.trim();
    const grade = document.getElementById('enq-grade').value;
    const stream = document.getElementById('enq-stream').value;
    const message = document.getElementById('enq-message').value.trim();

    const newEnquiry = {
      id: 'ENQ' + Date.now(),
      studentName,
      parentName,
      phone,
      email,
      grade,
      stream,
      message,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };

    window.db.addEnquiry(newEnquiry);
    
    alert(`Thank you, ${studentName}! Your enquiry has been submitted successfully. Our academic team will contact you soon.`);
    
    document.getElementById('landing-enquiry-form').reset();
  }

  changeEnquiryStatus(id, status) {
    window.db.updateEnquiryStatus(id, status);
    this.renderAdminDashboard();
  }

  deleteEnquiry(id) {
    if (confirm('Are you sure you want to delete this enquiry?')) {
      window.db.deleteEnquiry(id);
      this.renderAdminDashboard();
    }
  }
}

// Global App instantiation
window.app = new MaxFoundationApp();
console.log('App logic initialized successfully.');
