import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceRecognition } from "@/lib/voice";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VoiceInputModalProps {
  onClose: () => void;
}

export default function VoiceInputModal({ onClose }: VoiceInputModalProps) {
  const [step, setStep] = useState<"ready" | "recording" | "processing" | "review">("ready");
  const [transcription, setTranscription] = useState("");
  const [parsedData, setParsedData] = useState<any>(null);
  const [voiceRecognition] = useState(() => new VoiceRecognition());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const parseVoiceMutation = useMutation({
    mutationFn: async (transcription: string) => {
      const res = await apiRequest("POST", "/api/voice/parse", { transcription });
      return res.json();
    },
    onSuccess: (data) => {
      setParsedData(data);
      setStep("review");
    },
    onError: (error: Error) => {
      toast({
        title: "Parsing failed",
        description: error.message,
        variant: "destructive",
      });
      setStep("ready");
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/transactions", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/dashboard"] });
      toast({
        title: "Transaction saved",
        description: "Voice input has been successfully recorded.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const startRecording = async () => {
    if (!voiceRecognition.isAvailable()) {
      toast({
        title: "Voice recognition unavailable",
        description: "Your browser doesn't support voice recognition",
        variant: "destructive",
      });
      return;
    }

    setStep("recording");
    
    try {
      const result = await voiceRecognition.startRecording();
      setTranscription(result.transcript);
      setStep("processing");
      parseVoiceMutation.mutate(result.transcript);
    } catch (error) {
      toast({
        title: "Recording failed",
        description: "Failed to record voice input",
        variant: "destructive",
      });
      setStep("ready");
    }
  };

  const stopRecording = () => {
    voiceRecognition.stopRecording();
    setStep("ready");
  };

  const handleSave = () => {
    if (!parsedData) return;

    const categoryId = categories?.find((cat: any) => 
      cat.name.toLowerCase().includes(parsedData.suggestedCategory.toLowerCase())
    )?.id || categories?.[0]?.id;

    createTransactionMutation.mutate({
      amount: parsedData.amount,
      description: parsedData.description,
      type: parsedData.type,
      categoryId,
      date: new Date().toISOString(),
    });
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <DialogTitle>Voice Input</DialogTitle>
        </DialogHeader>

        <div className="p-6 text-center">
          {step === "ready" && (
            <>
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-microphone text-3xl text-primary"></i>
              </div>
              <p className="text-lg font-medium mb-2">Speak your transaction</p>
              <p className="text-sm text-muted-foreground mb-6">
                Say something like: "Spent 25 dollars on Starbucks coffee"
              </p>
              <Button
                onClick={startRecording}
                className="w-full"
                data-testid="button-start-recording"
              >
                <i className="fas fa-microphone mr-2"></i>
                Start Recording
              </Button>
            </>
          )}

          {step === "recording" && (
            <>
              <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-microphone text-3xl text-destructive animate-pulse"></i>
              </div>
              <p className="text-lg font-medium mb-2">Listening...</p>
              <p className="text-sm text-muted-foreground mb-6">
                Speak clearly about your transaction
              </p>
              <Button
                onClick={stopRecording}
                variant="destructive"
                className="w-full"
                data-testid="button-stop-recording"
              >
                <i className="fas fa-stop mr-2"></i>
                Stop Recording
              </Button>
            </>
          )}

          {step === "processing" && (
            <>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-spinner fa-spin text-primary text-xl"></i>
              </div>
              <p className="text-lg font-medium mb-2">Processing</p>
              <p className="text-sm text-muted-foreground">
                Analyzing your voice input...
              </p>
              {transcription && (
                <div className="p-4 bg-muted rounded-md text-left mt-4">
                  <p className="text-sm font-medium mb-2">Transcribed:</p>
                  <p className="text-sm" data-testid="text-transcription">{transcription}</p>
                </div>
              )}
            </>
          )}

          {step === "review" && parsedData && (
            <div className="space-y-4 text-left">
              {transcription && (
                <div className="p-4 bg-muted rounded-md">
                  <p className="text-sm font-medium mb-2">Transcribed:</p>
                  <p className="text-sm">{transcription}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="voice-amount">Amount</Label>
                  <Input
                    id="voice-amount"
                    value={parsedData.amount}
                    onChange={(e) => setParsedData({
                      ...parsedData,
                      amount: parseFloat(e.target.value) || 0
                    })}
                    data-testid="input-voice-amount"
                  />
                </div>
                <div>
                  <Label htmlFor="voice-type">Type</Label>
                  <Select
                    value={parsedData.type}
                    onValueChange={(value) => setParsedData({
                      ...parsedData,
                      type: value
                    })}
                  >
                    <SelectTrigger data-testid="select-voice-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="voice-description">Description</Label>
                <Input
                  id="voice-description"
                  value={parsedData.description}
                  onChange={(e) => setParsedData({
                    ...parsedData,
                    description: e.target.value
                  })}
                  data-testid="input-voice-description"
                />
              </div>
              
              <div>
                <Label htmlFor="voice-category">Category</Label>
                <Select
                  value={parsedData.suggestedCategory}
                  onValueChange={(value) => setParsedData({
                    ...parsedData,
                    suggestedCategory: value
                  })}
                >
                  <SelectTrigger data-testid="select-voice-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.filter((cat: any) => cat.type === parsedData.type).map((category: any) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                onClick={handleSave}
                className="w-full"
                disabled={createTransactionMutation.isPending}
                data-testid="button-save-voice-transaction"
              >
                {createTransactionMutation.isPending ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : null}
                Save Transaction
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
