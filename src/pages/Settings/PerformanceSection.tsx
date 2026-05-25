import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { AgentSettings } from "@/types/settings";
import { Gauge, RotateCcw } from "lucide-react";

interface PerformanceSectionProps {
    settings: AgentSettings;
    onUpdate: (updates: Partial<AgentSettings>) => void;
}

export const PerformanceSection = ({ settings, onUpdate }: PerformanceSectionProps) => {
    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-red-500/10">
                        <Gauge className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                        <CardTitle>Performance & Reliability</CardTitle>
                        <CardDescription>Manage timeouts and fallback mechanisms.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="timeout">Request Timeout (seconds)</Label>
                        <Input
                            id="timeout"
                            type="number"
                            value={settings.requestTimeout}
                            onChange={(e) => onUpdate({ requestTimeout: parseInt(e.target.value) })}
                            className="bg-background/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="retries">Retry Attempts</Label>
                        <Input
                            id="retries"
                            type="number"
                            value={settings.retryAttempts}
                            onChange={(e) => onUpdate({ retryAttempts: parseInt(e.target.value) })}
                            className="bg-background/50"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                            <Label className="text-base">Deterministic Fallback</Label>
                            <RotateCcw className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            If AI fails, try to answer using static data analysis rules.
                        </p>
                    </div>
                    <Switch
                        checked={settings.fallbackToDeterministic}
                        onCheckedChange={(c) => onUpdate({ fallbackToDeterministic: c })}
                    />
                </div>

            </CardContent>
        </Card>
    );
};
