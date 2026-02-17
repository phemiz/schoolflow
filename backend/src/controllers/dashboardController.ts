import { Request, Response } from 'express';
import User, { UserRole } from '../models/User';
import Class from '../models/Class';
import Exam from '../models/Exam';
import Submission from '../models/Submission';
import AuditLog from '../models/AuditLog';
import Timetable from '../models/Timetable';

// Helper to get day name (e.g., "Monday")
const getTodayName = () => new Date().toLocaleDateString('en-US', { weekday: 'long' });

// @desc    Get Dashboard Statistics (Role Based)
// @route   GET /api/dashboard/stats
export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        let stats = {};

        // Get last 5 activities system-wide (Admin) or personal (Others)
        const activityQuery = user.role === UserRole.ADMIN ? {} : { user: user._id };
        const recentActivities = await AuditLog.find(activityQuery)
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'firstName lastName');

        const formattedActivity = recentActivities.map((log: any) => {
            const userName = log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Unknown';
            return `${userName}: ${log.action} (${new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
        });

        if (user.role === UserRole.ADMIN) {
            const totalStudents = await User.countDocuments({ role: UserRole.STUDENT });
            const totalTeachers = await User.countDocuments({ role: UserRole.TEACHER });
            const activeExams = await Exam.countDocuments({ isActive: true });

            // Mocking Attendance (You'd need an Attendance model for real data)
            const avgAttendance = '94.5%';

            stats = {
                totalStudents,
                totalTeachers,
                activeExams,
                avgAttendance,
                recentActivity: formattedActivity,
            };
        } else if (user.role === UserRole.TEACHER) {
            const myClassesCount = await Class.countDocuments({
                classTeacher: user._id,
            });

            const myExams = await Exam.find({ teacher: user._id }).select('_id');
            const myExamIds = myExams.map((exam) => exam._id);
            const pendingGrading = await Submission.countDocuments({
                exam: { $in: myExamIds },
                score: 0,
            });

            const nextClass = 'Mathematics - Grade 10';
            const nextClassTime = '10:00 AM';

            stats = {
                myClassesCount,
                pendingGrading,
                nextClass,
                nextClassTime,
                recentActivity: formattedActivity,
            };
        } else if (user.role === UserRole.STUDENT) {
            const nextExam = await Exam.findOne({
                class: user.studentClass,
                dueDate: { $gte: new Date() },
            }).sort({ dueDate: 1 });

            const pendingAssignments = await Exam.countDocuments({
                class: user.studentClass,
                isActive: true,
                dueDate: { $gte: new Date() },
            });

            // Most recent report card info (Mocked or from Result)
            const recentReportCard = {
                gpa: '3.8',
                status: 'Published',
                date: 'Fall 2025'
            };

            const myAttendance = '98%';

            stats = {
                myAttendance,
                pendingAssignments,
                nextExam: nextExam?.title || 'No upcoming exams',
                nextExamDate: nextExam && nextExam.dueDate ? new Date(nextExam.dueDate).toLocaleDateString() : '',
                recentReportCard,
                recentActivity: formattedActivity,
            };
        } else if (user.role === UserRole.PARENT) {
            // Find children linked to this parent (Assuming student.metadata.parentId == user._id)
            const children = await User.find({
                role: UserRole.STUDENT,
                'metadata.parentId': user._id.toString()
            }).select('firstName lastName studentClass');

            stats = {
                totalChildren: children.length,
                children: children.map(child => ({
                    id: child._id,
                    name: `${child.firstName} ${child.lastName}`,
                    class: child.studentClass
                })),
                recentActivity: formattedActivity,
            };
        }
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error });
    }
};

// @desc    Get Paginated Audit Logs (Admin only)
// @route   GET /api/dashboard/audit-logs
export const getAuditLogs = async (req: Request, res: Response) => {
    try {
        const { page = '1', limit = '20', search = '' } = req.query;
        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        const query: any = {};
        if (search) {
            query.$or = [
                { resource: { $regex: search, $options: 'i' } },
                { action: { $regex: search, $options: 'i' } },
            ];
        }

        const [logs, total] = await Promise.all([
            AuditLog.find(query)
                .populate('user', 'firstName lastName email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            AuditLog.countDocuments(query),
        ]);

        res.json({
            data: logs,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error });
    }
};
