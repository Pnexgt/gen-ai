
import { User, Cpu, BarChart3, BrainCircuit, Gauge, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface SidebarProps {
    activeSection: string;
    onSelect: (section: string) => void;
}

export const SettingsSidebar = ({ activeSection, onSelect }: SidebarProps) => {
    const items = [
        { id: 'identity', label: 'Identity & Behavior', icon: User },
        { id: 'model', label: 'Model Configuration', icon: Cpu },
        { id: 'analysis', label: 'Data Analysis', icon: BarChart3 },
        { id: 'reasoning', label: 'Reasoning & GenAI', icon: BrainCircuit },
        { id: 'performance', label: 'Performance', icon: Gauge },
    ];

    return (
        <div className="w-64 border-r border-border/40 min-h-screen bg-card/30 backdrop-blur-sm p-4 flex flex-col">
            <div className="mb-8 px-2">
                <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6 text-sm">
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </Link>
                <h1 className="text-xl font-bold tracking-tight px-2">Settings</h1>
                <p className="text-sm text-muted-foreground px-2">Control Center</p>
            </div>

            <nav className="space-y-1">
                {items.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onSelect(item.id)}
                        className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                            activeSection === item.id
                                ? "bg-primary/10 text-primary hover:bg-primary/15"
                                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                        )}
                    >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                    </button>
                ))}
            </nav>
        </div>
    );
};
