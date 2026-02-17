import mongoose, { Schema, Document } from 'mongoose';

export interface IAcademicYear extends Document {
    name: string; // e.g., "2023-2024"
    startDate: Date;
    endDate: Date;
    isCurrent: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const AcademicYearSchema: Schema = new Schema(
    {
        name: { type: String, required: true, unique: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        isCurrent: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export default mongoose.model<IAcademicYear>('AcademicYear', AcademicYearSchema);
