import mongoose, { Schema, Document } from 'mongoose';

export interface ISubject extends Document {
    name: string;
    code: string; // e.g., "MATH101"
    description?: string;
    teachers?: mongoose.Types.ObjectId[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const SubjectSchema: Schema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        code: { type: String, required: true, unique: true, uppercase: true, trim: true },
        description: { type: String },
        teachers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model<ISubject>('Subject', SubjectSchema);
