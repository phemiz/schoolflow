import mongoose, { Schema, Document } from 'mongoose';

export interface IClass extends Document {
    name: string; // e.g., "Grade 10A"
    academicYear: mongoose.Types.ObjectId;
    classTeacher: mongoose.Types.ObjectId;
    subjects: mongoose.Types.ObjectId[];
    students: mongoose.Types.ObjectId[];
    capacity: number;
    createdAt: Date;
    updatedAt: Date;
}

const ClassSchema: Schema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        academicYear: { type: Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
        classTeacher: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        subjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
        students: [{ type: Schema.Types.ObjectId, ref: 'User' }],
        capacity: { type: Number, default: 40 },
    },
    { timestamps: true }
);

// Prevent duplicate classes in the same academic year
ClassSchema.index({ name: 1, academicYear: 1 }, { unique: true });

export default mongoose.model<IClass>('Class', ClassSchema);
