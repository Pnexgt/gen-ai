import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AgentSettings, ModelProvider } from "@/types/settings";
import { Cpu, Server, Key, Link } from "lucide-react";

interface ModelSectionProps {
    settings: AgentSettings;
    onUpdate: (updates: Partial<AgentSettings>) => void;
}

export const ModelSection = ({ settings, onUpdate }: ModelSectionProps) => {

    const handleProviderChange = (provider: ModelProvider) => {
        let updates: Partial<AgentSettings> = { provider };

        // Auto-set defaults
        if (provider === 'OpenAI') {
            updates.baseUrl = 'https://api.openai.com/v1';
            updates.model = 'gpt-4o';
        } else if (provider === 'Ollama') {
            updates.baseUrl = 'http://localhost:11434/v1';
            updates.model = 'llama3';
        } else if (provider === 'Anthropic') {
            updates.baseUrl = 'https://api.anthropic.com/v1';
            updates.model = 'claude-3-opus';
        }

        onUpdate(updates);
    };

    return (
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                        <Cpu className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                        <CardTitle>Model Configuration</CardTitle>
                        <CardDescription>Select the AI brain powering your assistant.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">

                {/* Provider Selection */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="provider">AI Provider</Label>
                        <Select
                            value={settings.provider}
                            onValueChange={(val) => handleProviderChange(val as ModelProvider)}
                        >
                            <SelectTrigger id="provider" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="OpenAI">OpenAI (Cloud)</SelectItem>
                                <SelectItem value="Ollama">Ollama (Local)</SelectItem>
                                <SelectItem value="Anthropic" disabled>Anthropic (Coming Soon)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="model">Model</Label>
                        <Select
                            value={settings.model}
                            onValueChange={(val) => onUpdate({ model: val })}
                        >
                            <SelectTrigger id="model" className="bg-background/50">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {settings.provider === 'OpenAI' && (
                                    <>
                                        <SelectItem value="gpt-4o">GPT-4o (Recommended)</SelectItem>
                                        <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                                    </>
                                )}
                                {settings.provider === 'Ollama' && (
                                    <>
                                        <SelectItem value="llama3">Llama 3</SelectItem>
                                        <SelectItem value="mistral">Mistral</SelectItem>
                                        <SelectItem value="gemma">Gemma</SelectItem>
                                        <SelectItem value="codellama">CodeLlama</SelectItem>
                                    </>
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Connection Details */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="baseUrl" className="flex items-center gap-2">
                                <Link className="w-3 h-3" /> API Base URL
                            </Label>
                            <Input
                                id="baseUrl"
                                value={settings.baseUrl}
                                onChange={(e) => onUpdate({ baseUrl: e.target.value })}
                                className="font-mono text-xs bg-background/50"
                            />
                        </div>

                        {settings.provider !== 'Ollama' && (
                            <div className="space-y-2">
                                <Label htmlFor="apiKey" className="flex items-center gap-2">
                                    <Key className="w-3 h-3" /> API Key
                                </Label>
                                <Input
                                    id="apiKey"
                                    type="password"
                                    value={settings.apiKey || ''}
                                    onChange={(e) => onUpdate({ apiKey: e.target.value })}
                                    placeholder="sk-..."
                                    className="bg-background/50"
                                />
                            </div>
                        )}
                    </div>

                    {/* Connection Status Mockup */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 p-2 rounded">
                        <div className={`w-2 h-2 rounded-full ${settings.provider === 'Ollama' ? 'bg-green-500' : 'bg-emerald-500'}`} />
                        {settings.provider === 'Ollama' ? 'Assuming Ollama is running at localhost:11434' : 'Ready to connect'}
                    </div>
                </div>

            </CardContent>
        </Card>
    );
};
