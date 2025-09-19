import { useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { processReceiptImage, validateReceiptImage } from "@/lib/ocr";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ReceiptScannerModalProps {
  onClose: () => void;
}

export default function ReceiptScannerModal({ onClose }: ReceiptScannerModalProps) {
  const [step, setStep] = useState<"upload" | "processing" | "review">("upload");
  const [extractedData, setExtractedData] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const analyzeOCRMutation = useMutation({
    mutationFn: async (ocrText: string) => {
      const res = await apiRequest("POST", "/api/ocr/analyze", { ocrText });
      return res.json();
    },
    onSuccess: (data) => {
      setExtractedData(data);
      setStep("review");
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive",
      });
      setStep("upload");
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
        description: "Receipt data has been successfully recorded.",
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

  const handleFileSelect = async (file: File) => {
    const validation = validateReceiptImage(file);
    if (validation) {
      toast({
        title: "Invalid file",
        description: validation,
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setStep("processing");

    try {
      const ocrText = await processReceiptImage(file);
      analyzeOCRMutation.mutate(ocrText);
    } catch (error) {
      toast({
        title: "OCR failed",
        description: "Failed to extract text from image",
        variant: "destructive",
      });
      setStep("upload");
    }
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSave = () => {
    if (!extractedData) return;

    const categoryId = categories?.find((cat: any) => 
      cat.name.toLowerCase().includes(extractedData.suggestedCategory.toLowerCase())
    )?.id || categories?.[0]?.id;

    createTransactionMutation.mutate({
      amount: extractedData.amount,
      description: extractedData.merchant,
      type: "expense",
      categoryId,
      date: new Date(extractedData.date).toISOString(),
    });
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="w-full max-w-lg">
        <DialogHeader>
          <DialogTitle>Receipt Scanner</DialogTitle>
        </DialogHeader>

        {step === "upload" && (
          <div className="p-6">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center mb-6">
              <i className="fas fa-camera text-4xl text-muted-foreground mb-4"></i>
              <p className="text-lg font-medium mb-2">Scan Your Receipt</p>
              <p className="text-sm text-muted-foreground mb-4">
                Upload an image of your receipt to automatically extract transaction details
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={handleUpload} data-testid="button-upload-receipt">
                  <i className="fas fa-upload mr-2"></i>
                  Upload Image
                </Button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />
          </div>
        )}

        {step === "processing" && (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-spinner fa-spin text-primary text-xl"></i>
            </div>
            <p className="text-lg font-medium mb-2">Processing Receipt</p>
            <p className="text-sm text-muted-foreground">
              Extracting information from your receipt...
            </p>
          </div>
        )}

        {step === "review" && extractedData && (
          <div className="p-6">
            <h4 className="font-medium mb-4">Extracted Information:</h4>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    value={extractedData.amount}
                    onChange={(e) => setExtractedData({
                      ...extractedData,
                      amount: parseFloat(e.target.value) || 0
                    })}
                    data-testid="input-extracted-amount"
                  />
                </div>
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={extractedData.date}
                    onChange={(e) => setExtractedData({
                      ...extractedData,
                      date: e.target.value
                    })}
                    data-testid="input-extracted-date"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="merchant">Merchant</Label>
                <Input
                  id="merchant"
                  value={extractedData.merchant}
                  onChange={(e) => setExtractedData({
                    ...extractedData,
                    merchant: e.target.value
                  })}
                  data-testid="input-extracted-merchant"
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={extractedData.suggestedCategory}
                  onValueChange={(value) => setExtractedData({
                    ...extractedData,
                    suggestedCategory: value
                  })}
                >
                  <SelectTrigger data-testid="select-extracted-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.filter((cat: any) => cat.type === "expense").map((category: any) => (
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
                data-testid="button-save-receipt-transaction"
              >
                {createTransactionMutation.isPending ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : null}
                Save Transaction
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
