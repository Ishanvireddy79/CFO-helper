import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertTransactionSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const formSchema = insertTransactionSchema.extend({
  amount: z.string().min(1, "Amount is required"),
});

type FormData = z.infer<typeof formSchema>;

interface QuickAddModalProps {
  onClose: () => void;
  onOpenScanner: () => void;
  onOpenVoice: () => void;
}

export default function QuickAddModal({ onClose, onOpenScanner, onOpenVoice }: QuickAddModalProps) {
  const [transactionType, setTransactionType] = useState<"expense" | "income">("expense");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: "",
      description: "",
      type: "expense",
      categoryId: "",
      date: new Date().toISOString(),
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
        title: "Transaction added",
        description: "Your transaction has been successfully recorded.",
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

  const handleSubmit = (data: FormData) => {
    createTransactionMutation.mutate({
      ...data,
      amount: parseFloat(data.amount),
      type: transactionType,
    });
  };

  const filteredCategories = categories?.filter((cat: any) => cat.type === transactionType) || [];

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <DialogTitle>Quick Add Transaction</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Transaction Type */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={transactionType === "expense" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setTransactionType("expense")}
              data-testid="button-expense-type"
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={transactionType === "income" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setTransactionType("income")}
              data-testid="button-income-type"
            >
              Income
            </Button>
          </div>
          
          {/* Amount */}
          <div>
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...form.register("amount")}
              data-testid="input-amount"
            />
            {form.formState.errors.amount && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>
          
          {/* Category */}
          <div>
            <Label htmlFor="category">Category</Label>
            <Select
              value={form.watch("categoryId")}
              onValueChange={(value) => form.setValue("categoryId", value)}
            >
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <i className={category.icon} style={{ color: category.color }}></i>
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.categoryId && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.categoryId.message}
              </p>
            )}
          </div>
          
          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="What was this for?"
              {...form.register("description")}
              data-testid="input-description"
            />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>
          
          {/* Quick Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenScanner();
              }}
              data-testid="button-scan-receipt"
            >
              <i className="fas fa-camera w-4 mr-2"></i>
              Scan Receipt
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenVoice();
              }}
              data-testid="button-voice-input"
            >
              <i className="fas fa-microphone w-4 mr-2"></i>
              Voice Input
            </Button>
          </div>
          
          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full mt-6"
            disabled={createTransactionMutation.isPending}
            data-testid="button-save-transaction"
          >
            {createTransactionMutation.isPending ? (
              <i className="fas fa-spinner fa-spin mr-2"></i>
            ) : null}
            Add Transaction
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
