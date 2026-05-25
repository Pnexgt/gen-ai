import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    BarChart2,
    Settings,
    Database,
    Menu,
    X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const sidebarItems = [
    { icon: BarChart2, label: "Analysis", href: "/analysis" },
    { icon: Settings, label: "Settings", href: "/settings" },
];

export const Sidebar = () => {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(true); // Default open on desktop
    const [mobileOpen, setMobileOpen] = useState(false);

    const toggleSidebar = () => setIsOpen(!isOpen);
    const toggleMobile = () => setMobileOpen(!mobileOpen);

    return (
        <>
            {/* Mobile Trigger */}
            <div className="lg:hidden fixed top-4 left-4 z-50">
                <Button variant="outline" size="icon" onClick={toggleMobile}>
                    {mobileOpen ? <X /> : <Menu />}
                </Button>
            </div>

            {/* Mobile Overlay */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setMobileOpen(false)}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar Container */}
            <motion.aside
                className={cn(
                    "fixed top-0 left-0 z-40 h-screen bg-card/80 backdrop-blur-xl border-r border-border transition-all duration-300",
                    isOpen ? "w-64" : "w-20",
                    "hidden lg:flex flex-col"
                )}
                animate={{ width: isOpen ? 256 : 80 }}
            >
                {/* Logo Section */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-border/50">
                    <div className={cn("flex items-center gap-3 overflow-hidden", !isOpen && "justify-center w-full")}>
                        <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                        </div>
                        {isOpen && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="font-bold text-lg whitespace-nowrap gradient-text"
                            >
                                Agent AI
                            </motion.span>
                        )}
                    </div>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 py-6 px-3 space-y-2">
                    {sidebarItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                    !isOpen && "justify-center"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-colors", isActive && "text-primary")} />

                                {isOpen && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="font-medium whitespace-nowrap"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}

                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute inset-0 border-l-4 border-primary bg-primary/5 rounded-r-xl"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer / Toggle */}
                <div className="p-4 border-t border-border/50">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-center"
                        onClick={toggleSidebar}
                    >
                        {isOpen ? "Collapse" : <Menu className="w-4 h-4" />}
                    </Button>
                </div>
            </motion.aside>

            {/* Mobile Sidebar Content (Drawer) */}
            <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: mobileOpen ? 0 : "-100%" }}
                transition={{ type: "spring", damping: 20 }}
                className="fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r border-border lg:hidden"
            >
                <div className="h-16 flex items-center px-6 border-b border-border">
                    <span className="font-bold text-lg">Agent AI</span>
                </div>
                <nav className="p-4 space-y-2">
                    {sidebarItems.map((item) => (
                        <Link
                            key={item.href}
                            to={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                                location.pathname === item.href
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-muted"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </motion.aside>
        </>
    );
};
