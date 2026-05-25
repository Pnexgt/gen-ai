import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { AgentSettings } from "@/types/settings";
import { BrainCircuit, Zap, ShieldCheck } from "lucide-react";

interface ReasoningSectionProps {
    settings: AgentSettings;
    onUpdate: (updates: Partial<AgentSettings>) => void;
}

export const ReasoningSection = ({ settings, onUpdate }: ReasoningSectionProps) => {
    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-purple-500/10">
                        <BrainCircuit className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                        <CardTitle>Reasoning & Generation</CardTitle>
                        <CardDescription>Fine-tune how the AI thinks and responds.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">

                {/* Temperature */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label>Temperature (Creativity)</Label>
                        <div className="text-sm font-mono text-muted-foreground">{settings.temperature}</div>
                    </div>
                    <Slider
                        min={0} max={1} step={0.1}
                        value={[settings.temperature]}
                        onValueChange={(vals) => onUpdate({ temperature: vals[0] })}
                        className="py-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground px-1">
                        <span>Deterministic (0.0)</span>
                        <span>Balanced (0.5)</span>
                        <span>Creative (1.0)</span>
                    </div>
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                    <Label htmlFor="maxTokens">Max Response Tokens</Label>
                    <div className="flex items-center gap-4">
                        <Input
                            id="maxTokens"
                            type="number"
                            value={settings.maxTokens}
                            onChange={(e) => onUpdate({ maxTokens: parseInt(e.target.value) })}
                            className="w-32 bg-background/50"
                        />
                        <p className="text-xs text-muted-foreground">
                            Controls maximum length of AI responses.
                        </p>
                    </div>
                </div>

                {/* Toggles */}
                <div className="grid md:grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border/40 bg-background/40">
                        <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            <Label htmlFor="streaming">Streaming Responses</Label>
                        </div>
                        <Switch
                            id="streaming"
                            checked={settings.enableStreaming}
                            onCheckedChange={(c) => onUpdate({ enableStreaming: c })}
                        />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border/40 bg-background/40">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-green-500" />
                            <Label htmlFor="guardrails">Validation Guardrails</Label>
                        </div>
                        <Switch
                            id="guardrails"
                            checked={settings.validationGuardrails}
                            onCheckedChange={(c) => onUpdate({ validationGuardrails: c })}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
