import { Brain, Sparkles, Zap, MessageSquare, Bot, LineChart } from "lucide-react";

export default function AiGuide() {
    const features = [
        {
            icon: Zap,
            title: "Automated Timetables",
            description: "Generate conflict-free class schedules in seconds using our advanced genetic algorithms.",
            color: "text-yellow-500",
            bg: "bg-yellow-500/10"
        },
        {
            icon: MessageSquare,
            title: "AI Exam Generator",
            description: "Create comprehensive exams and quizzes tailored to your syllabus with a single click.",
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            icon: LineChart,
            title: "Predictive Analytics",
            description: "Identify at-risk students and academic trends before they become problems.",
            color: "text-purple-500",
            bg: "bg-purple-500/10"
        },
        {
            icon: Bot,
            title: "24/7 Academic Assistant",
            description: "Instant answers for students and parents regarding curriculum and school policies.",
            color: "text-[#3ecf8e]",
            bg: "bg-[#3ecf8e]/10"
        }
    ];

    return (
        <section id="assistant" className="py-24 bg-gray-50 dark:bg-[#0a0a0a] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#3ecf8e]/5 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
                    <div className="inline-flex items-center space-x-2 bg-[#3ecf8e]/10 border border-[#3ecf8e]/20 px-4 py-1.5 rounded-full text-[#3ecf8e] text-sm font-bold uppercase tracking-wider mb-4">
                        <Sparkles className="w-4 h-4" />
                        <span>Intelligence First</span>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white leading-tight">
                        The AI <span className="text-[#3ecf8e]">Advantage</span>
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-gray-400">
                        SchoolFlow isn't just a management system. It's an intelligent partner that automates administrative burdens so you can focus on what matters: <span className="text-gray-900 dark:text-white font-bold">teaching and learning.</span>
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {features.map((feature, index) => (
                        <div 
                            key={index}
                            className="group p-8 bg-white dark:bg-[#161616] border border-gray-200 dark:border-gray-800 rounded-[2rem] hover:border-[#3ecf8e]/40 transition-all duration-500 shadow-sm hover:shadow-2xl hover:-translate-y-2"
                        >
                            <div className="flex items-start space-x-6">
                                <div className={`p-4 rounded-2xl ${feature.bg} ${feature.color} group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                                    <feature.icon className="w-8 h-8" />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-[#3ecf8e] transition-colors">{feature.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* AI Interaction Teaser */}
                <div className="mt-20 p-1 bg-linear-to-r from-transparent via-[#3ecf8e]/20 to-transparent rounded-[3rem]">
                    <div className="bg-white dark:bg-[#121212] rounded-[3rem] p-8 md:p-12 border border-gray-100 dark:border-gray-800 flex flex-col lg:flex-row items-center justify-between gap-12">
                        <div className="space-y-6 flex-1">
                            <h4 className="text-3xl font-bold text-gray-900 dark:text-white">Experience the Future</h4>
                            <p className="text-gray-600 dark:text-gray-400 text-lg">
                                Our platform uses Google Gemini to personalize the learning experience for every student. From custom study plans to instant feedback, the future of education is here.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                    <div className="w-2 h-2 bg-[#3ecf8e] rounded-full"></div>
                                    <span>Real-time Generation</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                    <div className="w-2 h-2 bg-[#3ecf8e] rounded-full"></div>
                                    <span>Syllabus Aligned</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                    <div className="w-2 h-2 bg-[#3ecf8e] rounded-full"></div>
                                    <span>Zero Administrative Latency</span>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full lg:w-[400px] aspect-square bg-[#3ecf8e]/5 rounded-[2rem] border border-dashed border-[#3ecf8e]/30 flex items-center justify-center group overflow-hidden">
                            <Brain className="w-32 h-32 text-[#3ecf8e] opacity-20 group-hover:opacity-40 transition-opacity" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-48 h-48 border border-[#3ecf8e]/20 rounded-full animate-ping"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
