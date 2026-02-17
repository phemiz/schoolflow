import nodemailer from 'nodemailer';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

const transporter = nodemailer.createTransport({
    service: 'gmail', // Or use SMTP server from env
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendEmail = async ({ to, subject, html }: EmailOptions) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn("Skipping email sending: Credentials not found in .env");
        return;
    }

    const mailOptions = {
        from: `"SchoolFlow" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`Email sent: ${info.messageId}`);
    } catch (error) {
        console.error(`Error sending email:`, error);
    }
};

export const getExamTemplate = (studentName: string, examTitle: string, grade: string, score: number) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #4CAF50; text-align: center;">SchoolFlow Exam Results</h2>
      <p>Dear ${studentName},</p>
      <p>Your results for the <strong>${examTitle}</strong> have been published.</p>
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; text-align: center;">
        <h3 style="margin: 0; color: #333;">Grade: <span style="color: #2196F3;">${grade}</span></h3>
        <p style="margin: 5px 0 0; font-size: 14px; color: #666;">Score: ${score}</p>
      </div>
      <p style="margin-top: 20px;">Keep up the good work!</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #999; text-align: center;">© ${new Date().getFullYear()} SchoolFlow. All rights reserved.</p>
    </div>
  `;
};

export const getReportCardTemplate = (studentName: string, gpa: string, totalCredits: number) => {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #673AB7; text-align: center;">SchoolFlow Report Card</h2>
      <p>Dear ${studentName},</p>
      <p>Here is your academic performance summary.</p>
      <div style="background-color: #f3e5f5; padding: 15px; border-radius: 5px; text-align: center;">
        <h3 style="margin: 0; color: #333;">GPA: <span style="color: #9C27B0;">${gpa}</span></h3>
        <p style="margin: 5px 0 0; font-size: 14px; color: #666;">Total Credits: ${totalCredits}</p>
      </div>
      <p style="margin-top: 20px;">Please login to your portal for detailed subject breakdown.</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #999; text-align: center;">© ${new Date().getFullYear()} SchoolFlow. All rights reserved.</p>
    </div>
  `;
};
