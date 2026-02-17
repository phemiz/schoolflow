import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

interface TimetableRequest {
    classId: string;
    subjects: string[];
    timeSlots: string[]; // e.g. ["09:00-10:00", "10:00-11:00"]
}

interface ExamRequest {
    topic: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    subject: string;
}

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
    marks: number;
}

export const generateTimetable = async (data: TimetableRequest) => {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
    Create an optimized weekly school timetable for class ${data.classId}.
    Subjects: ${data.subjects.join(', ')}.
    Time Slots per day: ${data.timeSlots.join(', ')}.
    Constraint: Ensure subjects are distributed evenly across Monday to Friday.
    Return ONLY a valid JSON array of objects with fields: day (Monday-Friday), startTime, endTime, subject.
    No other text.
  `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    try {
        // Clean markdown if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error('Gemini JSON Parse Error (Timetable):', text);
        throw new Error('Failed to generate valid JSON timetable');
    }
};

export const generateExamQuestions = async (data: ExamRequest): Promise<Question[]> => {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
    Generate 10 multiple choice questions (MCQs) for the subject "${data.subject}" on the topic "${data.topic}".
    Difficulty Level: ${data.difficulty}.
    Format: Return ONLY a valid JSON array of objects with fields: question, options (array of 4 strings), correctAnswer (string matching one option), marks (default 1).
    No other text.
  `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    try {
        // Clean markdown if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (error) {
        console.error('Gemini JSON Parse Error (Exam):', text);
        throw new Error('Failed to generate valid JSON exam questions');
    }
};
