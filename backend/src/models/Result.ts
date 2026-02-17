import mongoose, { Schema, Document } from 'mongoose';

export enum Status {
    PENDING = 'Pending',
    GRADED = 'Graded',
}

export interface IResult extends Document {
    student: mongoose.Types.ObjectId;
    exam: mongoose.Types.ObjectId;
    score: number;
    totalMarks: number;
    grade: string; // e.g. "A", "B", "F"
    answers: Record<string, string>; // Mapping of question index/id back to answer
    status: Status;
    feedback?: string;
    createdAt: Date;
    updatedAt: Date;
}

const ResultSchema: Schema = new Schema(
    {
        student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        exam: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
        score: { type: Number, default: 0 },
        totalMarks: { type: Number, required: true },
        grade: { type: String, default: 'N/A' },
        answers: { type: Map, of: String }, // Stores submitted answers
        status: { type: String, enum: Object.values(Status), default: Status.PENDING },
        feedback: { type: String },
    },
    { timestamps: true }
);

export default mongoose.model<IResult>('Result', ResultSchema);
