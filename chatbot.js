// AI Chatbot Logic for Max Foundation Coaching Center
// Provides dynamic responses based on database state and key educational terms.

window.chatbot = {
  getSystemReply: function(userMessage, studentId) {
    const msg = userMessage.toLowerCase().trim();
    const students = window.db.getStudents();
    const student = students.find(s => s.id === studentId) || students[0];
    const studentBatch = window.db.getBatches().find(b => b.id === student.batchId);
    const teachers = window.db.getTeachers();

    // 1. Greet / General
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return `Hello ${student.name}! 👋 I am your Max Foundation AI Assistant. How can I help you today with your study, schedule, or attendance?`;
    }
    
    if (msg.includes('thank') || msg.includes('thanks')) {
      return `You're very welcome! If you have any other questions, just ask. Keep learning! 🚀`;
    }

    if (msg.includes('who are you') || msg.includes('what is your name')) {
      return `I am MaxBot, the dedicated AI Study & Support Assistant for Max Foundation. I can pull up your schedule, calculate your attendance, suggest books, or explain scientific concepts!`;
    }

    // 2. Dynamic Schedule queries
    if (msg.includes('schedule') || msg.includes('class') || msg.includes('time') || msg.includes('lecture')) {
      const schedule = window.db.getScheduleForBatch(student.batchId);
      if (schedule.length === 0) {
        return `I checked your batch (**${studentBatch ? studentBatch.name : 'Unassigned'}**) and there are no classes scheduled currently. If you think this is a mistake, please check with the coordinator.`;
      }
      
      let reply = `Here is your upcoming class schedule for **${studentBatch.name}**:\n\n`;
      schedule.forEach(s => {
        const dateObj = new Date(s.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        reply += `• **${s.subject}** with *${s.teacherName}* on ${formattedDate} at ${s.time}\n`;
      });
      return reply;
    }

    // 3. Dynamic Attendance queries
    if (msg.includes('attendance') || msg.includes('present') || msg.includes('absent')) {
      const percentage = window.db.getAttendancePercentage(student.id);
      const logs = window.db.getAttendanceForStudent(student.id);
      const total = logs.length;
      const presents = logs.filter(l => l.status === 'Present').length;
      const absents = total - presents;

      let reply = `Your attendance status:\n`;
      reply += `• **Attendance Rate**: ${percentage}%\n`;
      reply += `• **Total Sessions tracked**: ${total}\n`;
      reply += `• **Present**: ${presents} days\n`;
      reply += `• **Absent**: ${absents} days\n\n`;

      if (percentage >= 75) {
        reply += `Good job! You satisfy the 75% attendance criteria. Keep attending regularly! 🌟`;
      } else {
        reply += `⚠️ Warning: Your attendance is below 75%. Please make sure to attend the upcoming sessions to avoid academic penalties.`;
      }
      return reply;
    }

    // 4. Books and Library Queries
    if (msg.includes('book') || msg.includes('pdf') || msg.includes('pyq') || msg.includes('paper') || msg.includes('material')) {
      const books = window.db.getBooksForBatch(student.batchId);
      let reply = `In your library, you have access to the following books and PYQs:\n\n`;
      books.forEach(b => {
        reply += `• [${b.type}] **${b.name}** (${b.subject})\n`;
      });
      reply += `\nYou can view and download them in the **Books** tab of your portal!`;
      return reply;
    }

    // 5. Teacher queries
    if (msg.includes('teacher') || msg.includes('faculty') || msg.includes('tutor') || msg.includes('professor')) {
      const assignedTeacher = teachers.find(t => t.id === student.teacherId);
      let reply = `Your primary mentor is **${assignedTeacher ? assignedTeacher.name : 'Not yet assigned'}** (${assignedTeacher ? assignedTeacher.subject : ''}).\n\n`;
      reply += `Other expert faculty at Max Foundation:\n`;
      teachers.forEach(t => {
        reply += `• **${t.name}** - ${t.subject}\n`;
      });
      return reply;
    }

    // 6. Educational & Academic Help (General Science/Math Questions)
    if (msg.includes('newton') || msg.includes('laws of motion')) {
      return `### Newton's Three Laws of Motion:\n\n1. **First Law (Inertia)**: An object remains at rest, or in uniform motion in a straight line, unless acted upon by a net external force.\n2. **Second Law (F=ma)**: The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass.\n3. **Third Law (Action-Reaction)**: For every action, there is an equal and opposite reaction.`;
    }

    if (msg.includes('quadratic') || msg.includes('formula')) {
      return `The quadratic formula to solve equations of the form $ax^2 + bx + c = 0$ is:\n\n$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nWhere **$b^2 - 4ac$** is the discriminant ($D$). If $D > 0$, roots are real and distinct. If $D = 0$, roots are real and equal. If $D < 0$, roots are complex.`;
    }

    if (msg.includes('photosynthesis')) {
      return `**Photosynthesis** is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy.\n\n**Chemical Equation:**\n$$6CO_2 + 6H_2O \\xrightarrow{\\text{light}} C_6H_{12}O_6 + 6O_2$$\n\nIt takes place in the chloroplasts using the green pigment chlorophyll.`;
    }

    if (msg.includes('calculus') || msg.includes('derivative')) {
      return `In calculus, the **derivative** represents the instantaneous rate of change of a function. Geometrically, it is the slope of the tangent line to the curve at a given point.\n\n**Common Derivatives:**\n• $\\frac{d}{dx}(x^n) = n x^{n-1}$\n• $\\frac{d}{dx}(\\sin x) = \\cos x$\n• $\\frac{d}{dx}(e^x) = e^x$`;
    }

    // 7. General Coaching Center Info
    if (msg.includes('fee') || msg.includes('cost') || msg.includes('price') || msg.includes('fee structure')) {
      return `Max Foundation offers elite coaching with a flexible fee structure:\n\n` +
             `• **JEE Comprehensive (2 Year)**: ₹1,20,000 per year\n` +
             `• **NEET Target (2 Year)**: ₹1,30,000 per year\n` +
             `• **Foundation Edge (Class 9-10)**: ₹60,000 per year\n\n` +
             `*Scholarships of up to 100% are available based on the Max scholarship test (MST).*`;
    }

    if (msg.includes('facility') || msg.includes('classroom') || msg.includes('lab') || msg.includes('library')) {
      return `Max Foundation provides top-tier learning facilities:\n\n` +
             `1. **Smart Classrooms**: Smart boards, spatial audio, and air-conditioning.\n` +
             `2. **Hybrid Library**: 24/7 access to physical text reference books and digital tabs.\n` +
             `3. **Doubt Resolution Counters**: Dedicated desk staffed by tutors from 8 AM to 8 PM.\n` +
             `4. **Computer Labs**: High-speed internet enabled workstations for Online Test Series practice.`;
    }

    if (msg.includes('director') || msg.includes('founder') || msg.includes('leader')) {
      return `Max Foundation was founded by **Dr. Alok Sen**, an IIT Alumnus and veteran physicist with over 22 years of experience in shaping top JEE/NEET ranks. His philosophy is: *"We do not teach subjects; we inspire analytical minds."*`;
    }

    // 8. Default fallback
    return `Interesting question! 💡 As an AI tutor, I am still building my knowledge. I recommend discussing this with your mentor **${teachers[0].name}** or searching in the uploaded library books in your **Books** tab. If you need help with your schedules or attendance, please ask!`;
  }
};
