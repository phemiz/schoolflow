import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export enum UserRole {
    ADMIN = 'admin',
    TEACHER = 'teacher',
    STUDENT = 'student',
    PARENT = 'parent',
}

export interface IUser extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    studentClass?: mongoose.Types.ObjectId;
    teacherSubject?: mongoose.Types.ObjectId[];
    metadata: Record<string, any>; // Role-specific data
    createdAt: Date;
    updatedAt: Date;
    comparePassword(password: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
    {
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true },
        role: { type: String, enum: Object.values(UserRole), required: true },
        isActive: { type: Boolean, default: true },
        studentClass: { type: Schema.Types.ObjectId, ref: 'Class' },
        teacherSubject: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],
        metadata: {
            type: Map,
            of: Schema.Types.Mixed,
            default: {},
        },
    },
    { timestamps: true }
);

// Password hashing before saving
UserSchema.pre<IUser>('save', async function (next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err: any) {
        next(err);
    }
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
