import { motion } from "framer-motion";
import { ArrowRight, BarChart2, Zap, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export const DashboardHome = () => {
    return (
        <div className="space-y-8">
            {/* Hero / Welcome */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-border p-8 md:p-12"
            >
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 gradient-text">
                        Welcome to Agent AI
                    </h1>
                    <p className="text-lg text-muted-foreground mb-8">
                        Your intelligent assistant for data analysis. Upload datasets, detect anomalies, and get actionable insights in seconds.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Link to="/analysis">
                            <Button size="lg" className="rounded-full px-8 shadow-lg shadow-primary/20">
                                Start Analysis <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                        <Button variant="outline" size="lg" className="rounded-full px-8 bg-background/50 backdrop-blur-sm">
                            View Documentation
                        </Button>
                    </div>
                </div>

                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full opacity-50 pointer-events-none" />
                <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-64 h-64 bg-blue-500/20 blur-[100px] rounded-full opacity-50 pointer-events-none" />
            </motion.div>

            {/* Quick Stats / Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                {[
                    {
                        title: "Analysis History",
                        value: "12 Files",
                        desc: "Analyzed this week",
                        icon: FileText,
                        color: "text-blue-500",
                        bg: "bg-blue-500/10"
                    },
                    {
                        title: "System Status",
                        value: "Operational",
                        desc: "All systems normal",
                        icon: CheckCircle2,
                        color: "text-green-500",
                        bg: "bg-green-500/10"
                    },
                    {
                        title: "AI Usage",
                        value: "2.4k Tokens",
                        desc: "Used today",
                        icon: Zap,
                        color: "text-amber-500",
                        bg: "bg-amber-500/10"
                    },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.1 }}
                        className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow group"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-muted-foreground font-medium text-sm">{stat.title}</h3>
                        <p className="text-2xl font-bold mt-1 mb-1">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.desc}</p>
                    </motion.div>
                ))}
            </div>

            {/* Recent Activity Section */}
            <div>
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="p-8 text-center text-muted-foreground">
                        <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>No recent analysis history found.</p>
                        <Button variant="link" asChild className="mt-2">
                            <Link to="/analysis">Start your first analysis</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
