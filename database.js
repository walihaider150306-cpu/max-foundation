// Database Layer for Max Foundation Website
// Uses localStorage for persistent simulations across portals.

const DEFAULT_TEACHERS = [
  { id: 'T001', name: 'Dr. Ramesh Sharma', email: 'ramesh.sharma@max.com', subject: 'Physics', phone: '+91 98765 43210' },
  { id: 'T002', name: 'Prof. Sunita Verma', email: 'sunita.verma@max.com', subject: 'Chemistry', phone: '+91 98765 43211' },
  { id: 'T003', name: 'Mr. Amit Gupta', email: 'amit.gupta@max.com', subject: 'Mathematics', phone: '+91 98765 43212' },
  { id: 'T004', name: 'Dr. Neha Joshi', email: 'neha.joshi@max.com', subject: 'Biology', phone: '+91 98765 43213' }
];

const DEFAULT_BATCHES = [
  { id: 'B001', name: 'JEE Elite (Class 12)' },
  { id: 'B002', name: 'NEET Achievers (Class 12)' },
  { id: 'B003', name: 'Foundation Edge (Class 10)' }
];

const DEFAULT_STUDENTS = [
  { id: 'S001', name: 'Rahul Kumar', email: 'rahul@gmail.com', phone: '+91 91234 56780', batchId: 'B001', teacherId: 'T003', password: 'student' },
  { id: 'S002', name: 'Priya Singh', email: 'priya@gmail.com', phone: '+91 91234 56781', batchId: 'B002', teacherId: 'T004', password: 'student' },
  { id: 'S003', name: 'Rohan Mehta', email: 'rohan@gmail.com', phone: '+91 91234 56782', batchId: 'B001', teacherId: 'T001', password: 'student' },
  { id: 'S004', name: 'Ananya Roy', email: 'ananya@gmail.com', phone: '+91 91234 56783', batchId: 'B003', teacherId: 'T003', password: 'student' }
];

const DEFAULT_SCHEDULE = [
  { id: 'SCH001', batchId: 'B001', subject: 'Mathematics', date: '2026-06-03', time: '14:30 - 16:00', teacherName: 'Mr. Amit Gupta' },
  { id: 'SCH002', batchId: 'B001', subject: 'Physics', date: '2026-06-04', time: '10:00 - 11:30', teacherName: 'Dr. Ramesh Sharma' },
  { id: 'SCH003', batchId: 'B002', subject: 'Biology', date: '2026-06-03', time: '11:00 - 12:30', teacherName: 'Dr. Neha Joshi' },
  { id: 'SCH004', batchId: 'B002', subject: 'Chemistry', date: '2026-06-04', time: '14:30 - 16:00', teacherName: 'Prof. Sunita Verma' },
  { id: 'SCH005', batchId: 'B003', subject: 'Mathematics', date: '2026-06-03', time: '09:00 - 10:30', teacherName: 'Mr. Amit Gupta' }
];

const DEFAULT_BOOKS = [
  { id: 'BK001', name: 'Concepts of Physics - Volume 1 (H.C. Verma)', subject: 'Physics', type: 'Book', batchId: 'B001', filename: 'hcv_physics_vol1.pdf' },
  { id: 'BK002', name: 'Organic Chemistry (Morrison & Boyd)', subject: 'Chemistry', type: 'Book', batchId: 'B001', filename: 'organic_chemistry_mb.pdf' },
  { id: 'BK003', name: 'Objective Mathematics for JEE (R.D. Sharma)', subject: 'Mathematics', type: 'Book', batchId: 'B001', filename: 'rd_sharma_jee_maths.pdf' },
  { id: 'BK004', name: 'JEE Advanced Physics 2025 Past Year Paper with Solutions', subject: 'Physics', type: 'PYQ', batchId: 'B001', filename: 'jee_adv_physics_2025.pdf' },
  { id: 'BK005', name: 'NEET Biology Guide - NCERT Solutions & PYQ', subject: 'Biology', type: 'Book', batchId: 'B002', filename: 'ncert_biology_guide.pdf' },
  { id: 'BK006', name: 'NEET 2025 Biology PYQ Solved Paper', subject: 'Biology', type: 'PYQ', batchId: 'B002', filename: 'neet_biology_2025.pdf' }
];

const DEFAULT_ATTENDANCE = [
  // Student S001 (Rahul Kumar) Attendance (JEE Elite)
  { studentId: 'S001', date: '2026-05-25', status: 'Present' },
  { studentId: 'S001', date: '2026-05-26', status: 'Present' },
  { studentId: 'S001', date: '2026-05-27', status: 'Absent' },
  { studentId: 'S001', date: '2026-05-28', status: 'Present' },
  { studentId: 'S001', date: '2026-05-29', status: 'Present' },
  { studentId: 'S001', date: '2026-06-01', status: 'Present' },
  { studentId: 'S001', date: '2026-06-02', status: 'Present' },
  
  // Student S002 (Priya Singh) Attendance (NEET)
  { studentId: 'S002', date: '2026-05-25', status: 'Present' },
  { studentId: 'S002', date: '2026-05-26', status: 'Absent' },
  { studentId: 'S002', date: '2026-05-27', status: 'Absent' },
  { studentId: 'S002', date: '2026-05-28', status: 'Present' },
  { studentId: 'S002', date: '2026-05-29', status: 'Present' },
  { studentId: 'S002', date: '2026-06-01', status: 'Present' },
  { studentId: 'S002', date: '2026-06-02', status: 'Present' }
];

const DEFAULT_ENQUIRIES = [
  { id: 'ENQ001', studentName: 'Vikas Patel', parentName: 'Suresh Patel', phone: '+91 98989 12345', email: 'vikas.patel@gmail.com', grade: 'Class 11', stream: 'JEE', message: 'I want to know the timings of the new Class 11 JEE Elite batch and whether online doubt support is included.', date: '2026-06-27', status: 'Pending' },
  { id: 'ENQ002', studentName: 'Riya Sharma', parentName: 'Karan Sharma', phone: '+91 98989 54321', email: 'riya.sharma@yahoo.com', grade: 'Class 12', stream: 'NEET', message: 'Is there any scholarship discount available based on Class 10 Board exam percentages?', date: '2026-06-28', status: 'Contacted' }
];

class MaxFoundationDB {
  constructor() {
    this.initDatabase();
  }

  initDatabase() {
    if (!localStorage.getItem('max_teachers')) {
      localStorage.setItem('max_teachers', JSON.stringify(DEFAULT_TEACHERS));
    }
    if (!localStorage.getItem('max_batches')) {
      localStorage.setItem('max_batches', JSON.stringify(DEFAULT_BATCHES));
    }
    if (!localStorage.getItem('max_students')) {
      localStorage.setItem('max_students', JSON.stringify(DEFAULT_STUDENTS));
    }
    if (!localStorage.getItem('max_schedule')) {
      localStorage.setItem('max_schedule', JSON.stringify(DEFAULT_SCHEDULE));
    }
    if (!localStorage.getItem('max_books')) {
      localStorage.setItem('max_books', JSON.stringify(DEFAULT_BOOKS));
    }
    if (!localStorage.getItem('max_attendance')) {
      localStorage.setItem('max_attendance', JSON.stringify(DEFAULT_ATTENDANCE));
    }
    if (!localStorage.getItem('max_enquiries')) {
      localStorage.setItem('max_enquiries', JSON.stringify(DEFAULT_ENQUIRIES));
    }
  }

  // General retrieval helpers
  getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
  }

  saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Teacher CRUD & Controls
  getTeachers() {
    return this.getData('max_teachers');
  }

  addTeacher(teacher) {
    const teachers = this.getTeachers();
    teachers.push(teacher);
    this.saveData('max_teachers', teachers);
    return teacher;
  }

  updateTeacher(updatedTeacher) {
    let teachers = this.getTeachers();
    teachers = teachers.map(t => t.id === updatedTeacher.id ? updatedTeacher : t);
    this.saveData('max_teachers', teachers);
  }

  deleteTeacher(id) {
    let teachers = this.getTeachers();
    teachers = teachers.filter(t => t.id !== id);
    this.saveData('max_teachers', teachers);
    
    // Unassign this teacher from students
    let students = this.getStudents();
    students = students.map(s => s.teacherId === id ? { ...s, teacherId: '' } : s);
    this.saveData('max_students', students);
  }

  // Student CRUD & Controls
  getStudents() {
    return this.getData('max_students');
  }

  addStudent(student) {
    const students = this.getStudents();
    if (!student.password) {
      student.password = 'student';
    }
    students.push(student);
    this.saveData('max_students', students);
    
    // Seed some initial attendance logs for new students
    const attendance = this.getData('max_attendance');
    const dates = ['2026-06-01', '2026-06-02'];
    dates.forEach(d => {
      attendance.push({ studentId: student.id, date: d, status: 'Present' });
    });
    this.saveData('max_attendance', attendance);
    
    return student;
  }

  updateStudent(updatedStudent) {
    let students = this.getStudents();
    students = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    this.saveData('max_students', students);
  }

  deleteStudent(id) {
    let students = this.getStudents();
    students = students.filter(s => s.id !== id);
    this.saveData('max_students', students);
    
    // Delete attendance records
    let attendance = this.getData('max_attendance');
    attendance = attendance.filter(a => a.studentId !== id);
    this.saveData('max_attendance', attendance);
  }

  // Batch Controls
  getBatches() {
    return this.getData('max_batches');
  }

  addBatch(batch) {
    const batches = this.getBatches();
    batches.push(batch);
    this.saveData('max_batches', batches);
    return batch;
  }

  // Student Assigns
  assignStudentToBatch(studentId, batchId) {
    const students = this.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      student.batchId = batchId;
      this.updateStudent(student);
    }
  }

  assignTeacherToStudent(studentId, teacherId) {
    const students = this.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      student.teacherId = teacherId;
      this.updateStudent(student);
    }
  }

  // Schedule Controls
  getSchedules() {
    return this.getData('max_schedule');
  }

  getScheduleForBatch(batchId) {
    return this.getSchedules().filter(s => s.batchId === batchId);
  }

  addSchedule(scheduleItem) {
    const schedules = this.getSchedules();
    schedules.push(scheduleItem);
    this.saveData('max_schedule', schedules);
    return scheduleItem;
  }

  deleteSchedule(id) {
    let schedules = this.getSchedules();
    schedules = schedules.filter(s => s.id !== id);
    this.saveData('max_schedule', schedules);
  }

  // Books / PYQs Library
  getBooks() {
    return this.getData('max_books');
  }

  getBooksForBatch(batchId) {
    return this.getBooks().filter(b => b.batchId === batchId || !b.batchId);
  }

  addBook(bookItem) {
    const books = this.getBooks();
    books.push(bookItem);
    this.saveData('max_books', books);
    return bookItem;
  }

  // Attendance
  getAttendanceLogs() {
    return this.getData('max_attendance');
  }

  getAttendanceForStudent(studentId) {
    return this.getAttendanceLogs().filter(a => a.studentId === studentId);
  }

  saveAttendance(studentId, date, status) {
    const attendance = this.getAttendanceLogs();
    const existingIndex = attendance.findIndex(a => a.studentId === studentId && a.date === date);
    if (existingIndex > -1) {
      attendance[existingIndex].status = status;
    } else {
      attendance.push({ studentId, date, status });
    }
    this.saveData('max_attendance', attendance);
  }

  getAttendancePercentage(studentId) {
    const logs = this.getAttendanceForStudent(studentId);
    if (logs.length === 0) return 100; // New student, default to 100%
    const presents = logs.filter(l => l.status === 'Present').length;
    return Math.round((presents / logs.length) * 100);
  }

  // Enquiries
  getEnquiries() {
    return this.getData('max_enquiries');
  }

  addEnquiry(enquiry) {
    const enquiries = this.getEnquiries();
    enquiries.push(enquiry);
    this.saveData('max_enquiries', enquiries);
    return enquiry;
  }

  updateEnquiryStatus(id, status) {
    let enquiries = this.getEnquiries();
    enquiries = enquiries.map(e => e.id === id ? { ...e, status } : e);
    this.saveData('max_enquiries', enquiries);
  }

  deleteEnquiry(id) {
    let enquiries = this.getEnquiries();
    enquiries = enquiries.filter(e => e.id !== id);
    this.saveData('max_enquiries', enquiries);
  }
}

// Expose globally
window.db = new MaxFoundationDB();
console.log('Database initialized successfully with mock data.');
