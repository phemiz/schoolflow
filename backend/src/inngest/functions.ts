import { inngest } from '../config/inngest';
import { NonRetriableError } from 'inngest';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import Class from '../models/Class';
import User, { UserRole } from '../models/User';
import Timetable from '../models/Timetable';
import Exam from '../models/Exam';
import Submission from '../models/Submission';
import { sendEmail, getExamTemplate } from '../services/emailService';

// Initialize Google AI
const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

interface GenSettings {
    startTime: string;
    endTime: string;
    periods: number;
}

// --- Generate Timetable ---
export const generateTimeTable = inngest.createFunction(
    { id: 'Generate-Timetable' },
    { event: 'generate/timetable' },
    async ({ event, step }: { event: any; step: any }) => {
        const { classId, academicYearId, settings } = event.data as {
            classId: string;
            academicYearId: string;
            settings: GenSettings;
        };

        const contextData = await step.run('fetch-class-context', async () => {
            // fetch class
            const classData = await Class.findById(classId).populate('subjects');
            if (!classData) throw new NonRetriableError('Class not found');

            // fetch teachers with role 'Teacher' (SchoolFlow uses 'Teacher' not 'teacher')
            const allTeacher = await User.find({ role: UserRole.TEACHER });

            // filter qualified teachers for class subjects
            const classSubjectsIds = classData.subjects.map((sub: any) => sub._id.toString());

            const qualifiedTeachers = allTeacher
                .filter((teacher) => {
                    if (!teacher.teacherSubject) return false;
                    return teacher.teacherSubject.some((subId: any) =>
                        classSubjectsIds.includes(subId.toString())
                    );
                })
                .map((tea: any) => ({
                    id: tea._id,
                    name: `${tea.firstName} ${tea.lastName}`,
                    subjects: tea.teacherSubject,
                }));

            const subjectsPayload = classData.subjects.map((sub: any) => ({
                id: sub._id,
                name: sub.name,
                code: sub.code,
            }));

            // Check if we have teachers and subjects
            if (subjectsPayload.length === 0 || qualifiedTeachers.length === 0)
                throw new NonRetriableError('No Subjects or Teachers assigned to this class');

            return {
                className: classData.name,
                subjects: subjectsPayload,
                teachers: qualifiedTeachers,
            };
        });

        // Generate timetable logic
        const aiSchedule = await step.run('generate-timetable-logic', async () => {
            const allTimetables = await Timetable.find({
                academicYear: academicYearId,
            });

            const prompt = `
        You are a school scheduler. Generate a weekly timetable (Monday to Friday).

        CONTEXT:
        - Class: ${contextData.className}
        - Hours: ${settings.startTime} to ${settings.endTime} (${settings.periods} periods/day).

        RESOURCES:
        - Subjects: ${JSON.stringify(contextData.subjects)}
        - Teachers: ${JSON.stringify(contextData.teachers)}
        - Other Timetables: ${JSON.stringify(allTimetables)}

        STRICT RULES:
        1. Assign a Teacher to every Subject period.
        2. Teacher MUST have the subject ID in their list.
        3. Break Time/Free Period after every 2 periods(10 minutes), Lunch Time after 5 periods(at 12:00)(30 minutes).
        4. Avoid clashes with other classes(teacher can't be in two classes at the same time).
        5. Output strict JSON only. Schema:
           {
             "schedule": [
               {
                 "day": "Monday",
                 "periods": [
                   { "subject": "SUBJECT_ID", "teacher": "TEACHER_ID", "startTime": "HH:MM", "endTime": "HH:MM" }
                 ]
               }
             ]
           }
      `;

            const activeModel = google('gemini-1.5-flash');

            const { text } = await generateText({
                prompt,
                model: activeModel,
            });

            const cleanJSON = text.replace(/```json/g, '').replace(/```/g, '');
            return JSON.parse(cleanJSON);
        });

        // Save timetable
        await step.run('save-timetable', async () => {
            // Delete existing
            await Timetable.findOneAndDelete({
                class: classId,
                academicYear: academicYearId,
            });
            await Timetable.create({
                class: classId,
                academicYear: academicYearId,
                schedule: aiSchedule.schedule,
            });

            return { success: true, classId };
        });

        return { message: 'Timetable generated successfully' };
    }
);

// --- Generate Exam ---
export const generateExam = inngest.createFunction(
    { id: 'Generate-Exam' },
    { event: 'exam/generate' },
    async ({ event, step }: { event: any; step: any }) => {
        const { examId, topic, subjectName, difficulty, count } = event.data;

        const aiExam = await step.run('generate-exam-logic', async () => {
            const prompt = `
        You are a strict teacher. Create a JSON array of ${count} multiple-choice questions for a high school exam.

        CONTEXT:
        - Subject: ${subjectName}
        - Topic: ${topic}
        - Difficulty: ${difficulty}

        STRICT JSON SCHEMA (Array of Objects):
        [
          {
            "question": "Question string",
            "type": "MCQ",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "The exact string of the correct option",
            "marks": 1
          }
        ]

        RULES:
        1. Output ONLY raw JSON. No Markdown.
        2. Ensure correct answer matches one of the options exactly.
      `;

            const activeModel = google('gemini-1.5-flash');

            const { text } = await generateText({
                prompt,
                model: activeModel,
            });

            const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);
        });

        await step.run('save-exam', async () => {
            const exam = await Exam.findById(examId);

            if (!exam) {
                throw new NonRetriableError(`Exam ${examId} not found`);
            }

            exam.questions = aiExam;
            exam.isActive = false; // Keep inactive until review
            await exam.save();

            return { success: true, count: aiExam.length };
        });

        return { message: 'Exam generated successfully' };
    }
);

// --- Handle Exam Submission ---
export const handleExamSubmission = inngest.createFunction(
    { id: 'Handle-Exam-Submission' },
    { event: 'exam/submit' },
    async ({ event, step }: { event: any; step: any }) => {
        const { examId, studentId, answers } = event.data;

        const result = await step.run('process-exam-submission', async () => {
            // 1. Check if already submitted
            const existingSubmission = await Submission.findOne({
                exam: examId,
                student: studentId,
            });
            if (existingSubmission) {
                throw new NonRetriableError('Exam already submitted');
            }

            // 2. Fetch full exam
            const exam = await Exam.findById(examId);
            if (!exam) {
                throw new NonRetriableError(`Exam ${examId} not found`);
            }

            // 3. Calculate Score
            let score = 0;
            let totalPoints = 0;
            const detailedResults: any[] = [];

            exam.questions.forEach((question: any) => {
                totalPoints += question.marks || 1;
                const studentAns = answers.find(
                    (a: any) => a.questionId === question._id.toString()
                );

                const isCorrect = studentAns && studentAns.answer === question.correctAnswer;
                if (isCorrect) {
                    score += question.marks || 1;
                }

                detailedResults.push({
                    question: question.question,
                    studentAnswer: studentAns ? studentAns.answer : 'Not Answered',
                    correctAnswer: question.correctAnswer,
                    isCorrect,
                    marks: isCorrect ? (question.marks || 1) : 0
                });
            });

            // 4. Save Submission
            await Submission.create({
                exam: examId,
                student: studentId,
                answers,
                score,
            });

            // 5. Calculate Grade
            const percentage = (score / exam.totalMarks) * 100;
            let grade = 'F';
            if (percentage >= 90) grade = 'A';
            else if (percentage >= 80) grade = 'B';
            else if (percentage >= 70) grade = 'C';
            else if (percentage >= 60) grade = 'D';

            return { score, grade, detailedResults, totalPoints };
        });

        // Send Email (Enhanced SchoolFlow feature)
        await step.run('send-result-email', async () => {
            const student = await User.findById(studentId);
            const exam = await Exam.findById(examId);
            if (student && exam) {
                await sendEmail({
                    to: student.email,
                    subject: `Exam Result: ${exam.title}`,
                    html: getExamTemplate(student.firstName, exam.title, result.grade, result.score)
                });
            }
        });

        return { message: 'Exam submitted successfully', result };
    }
);

// --- Generate Report Card ---
export const generateReportCard = inngest.createFunction(
    { id: 'Generate-Report-Card' },
    { event: 'report-card/generate' },
    async ({ event, step }: { event: any; step: any }) => {
        const { classId, academicYearId } = event.data;

        const reportData = await step.run('calculate-averages', async () => {
            const students = await User.find({ studentClass: classId, role: UserRole.STUDENT });
            const exams = await Exam.find({ class: classId, academicYear: academicYearId });
            const examIds = exams.map(e => e._id);

            const studentReports = [];

            for (const student of students) {
                const submissions = await Submission.find({
                    student: student._id,
                    exam: { $in: examIds }
                });

                let totalScore = 0;
                let totalPossible = 0;

                submissions.forEach(sub => {
                    const exam = exams.find(e => e._id.toString() === sub.exam.toString());
                    if (exam) {
                        totalScore += sub.score;
                        totalPossible += exam.totalMarks;
                    }
                });

                const gpa = totalPossible > 0 ? (totalScore / totalPossible) * 4.0 : 0;
                const percentage = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;

                studentReports.push({
                    studentId: student._id,
                    name: `${student.firstName} ${student.lastName}`,
                    email: student.email,
                    gpa: gpa.toFixed(2),
                    percentage: percentage.toFixed(1),
                    totalExams: submissions.length
                });
            }

            return studentReports;
        });

        // Send Emails in chunks
        for (const report of reportData) {
            await step.run(`send-report-email-${report.studentId}`, async () => {
                const { getReportCardTemplate } = await import('../services/emailService');
                await sendEmail({
                    to: report.email,
                    subject: `Academic Report Card: ${report.name}`,
                    html: getReportCardTemplate(report.name, report.gpa, report.totalExams)
                });
            });
        }

        return { message: `Report cards generated and sent for ${reportData.length} students` };
    }
);
