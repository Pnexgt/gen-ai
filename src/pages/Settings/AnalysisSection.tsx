import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AgentSettings } from "@/types/settings";
import { BarChart3, Search, AlertTriangle, FileSearch } from "lucide-react";

interface AnalysisSectionProps {
    settings: AgentSettings;
    onUpdate: (updates: Partial<AgentSettings>) => void;
}

export const AnalysisSection = ({ settings, onUpdate }: AnalysisSectionProps) => {
    const toggles = [
        { key: 'detectMissingValues', label: 'Detect Missing Values', icon: Search },
        { key: 'detectDuplicates', label: 'Detect Duplicates', icon: FileSearch },
        { key: 'detectOutliers', label: 'Detect Outliers', icon: AlertTriangle },
        { key: 'generateStatistics', label: 'Generate Statistics', icon: BarChart3 },
        { key: 'computeHealthScore', label: 'Compute Health Score', icon: BarChart3 },
    ] as const;

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-orange-500/10">
                        <BarChart3 className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                        <CardTitle>Data Analysis Capabilities</CardTitle>
                        <CardDescription>Control what the agent scans for in your datasets.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                    {toggles.map((toggle) => (
                        <div key={toggle.key} className="flex items-center justify-between p-3 rounded-lg border border-border/40 hover:border-border/80 transition-colors bg-background/40">
                            <div className="flex items-center gap-3">
                                <toggle.icon className="w-4 h-4 text-muted-foreground" />
                                <Label className="cursor-pointer" htmlFor={toggle.key}>{toggle.label}</Label>
                            </div>
                            <Switch
                                id={toggle.key}
                                checked={settings[toggle.key]}
                                onCheckedChange={(checked) => onUpdate({ [toggle.key]: checked })}
                            />
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
