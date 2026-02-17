import mongoose, { Schema, Document } from 'mongoose';

export enum ExamType {
    QUIZ = 'Quiz',
    MIDTERM = 'Midterm',
    FINAL = 'Final',
}

export interface IQuestion {
    question: string;
    type: 'MCQ' | 'SHORT_ANSWER';
    options?: string[];
    correctAnswer: string;
    marks: number;
}

export interface IExam extends Document {
    title: string;
    subject: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    teacher: mongoose.Types.ObjectId;
    type: ExamType;
    questions: IQuestion[];
    totalMarks: number;
    duration: number; // in minutes
    dueDate?: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const QuestionSchema = new Schema({
    question: { type: String, required: true },
    type: { type: String, enum: ['MCQ', 'SHORT_ANSWER'], default: 'MCQ' },
    options: [{ type: String }],
    correctAnswer: { type: String, required: true },
    marks: { type: Number, default: 1 },
});

const ExamSchema: Schema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        subject: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
        class: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
        teacher: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: String, enum: Object.values(ExamType), default: ExamType.QUIZ },
        questions: [QuestionSchema],
        totalMarks: { type: Number, required: true },
        duration: { type: Number, required: true },
        dueDate: { type: Date },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model<IExam>('Exam', ExamSchema);
