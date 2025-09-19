import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertCategorySchema, insertBudgetSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { z } from "zod";

const categoryFormSchema = insertCategorySchema.extend({
  color: z.string().min(1, "Color is required"),
});

const budgetFormSchema = insertBudgetSchema.extend({
  amount: z.string().min(1, "Amount is required"),
});

type CategoryFormData = z.infer<typeof categoryFormSchema>;
type BudgetFormData = z.infer<typeof budgetFormSchema>;

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState("profile");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: budgets } = useQuery({
    queryKey: ["/api/budgets"],
  });

  const categoryForm = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      icon: "fas fa-circle",
      color: "#3B82F6",
      type: "expense",
    },
  });

  const budgetForm = useForm<BudgetFormData>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      categoryId: "",
      amount: "",
      period: "monthly",
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      const res = await apiRequest("POST", "/api/categories", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({
        title: "Category created",
        description: "New category has been added successfully.",
      });
      categoryForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createBudgetMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/budgets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({
        title: "Budget created",
        description: "Budget has been set successfully.",
      });
      budgetForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCreateCategory = (data: CategoryFormData) => {
    createCategoryMutation.mutate(data);
  };

  const handleCreateBudget = (data: BudgetFormData) => {
    createBudgetMutation.mutate({
      ...data,
      amount: parseFloat(data.amount),
    });
  };

  const iconOptions = [
    "fas fa-utensils", "fas fa-car", "fas fa-film", "fas fa-shopping-bag",
    "fas fa-briefcase", "fas fa-laptop", "fas fa-home", "fas fa-plane",
    "fas fa-heart", "fas fa-gamepad", "fas fa-book", "fas fa-coffee",
    "fas fa-gift", "fas fa-phone", "fas fa-music", "fas fa-dumbbell"
  ];

  const colorOptions = [
    "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4",
    "#84CC16", "#F97316", "#EC4899", "#6366F1", "#14B8A6", "#F59E0B"
  ];

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">Categories</TabsTrigger>
            <TabsTrigger value="budgets" data-testid="tab-budgets">Budgets</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-auto mt-6">
            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                      <i className="fas fa-user text-muted-foreground text-xl"></i>
                    </div>
                    <div>
                      <p className="font-medium" data-testid="text-profile-name">
                        {user?.firstName && user?.lastName 
                          ? `${user.firstName} ${user.lastName}` 
                          : user?.username || "User"}
                      </p>
                      <p className="text-sm text-muted-foreground" data-testid="text-profile-email">
                        {user?.email || ""}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Username</Label>
                      <Input value={user?.username || ""} disabled />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={user?.email || ""} disabled />
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground">
                    Profile information cannot be modified at this time. Contact support if you need to update your details.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Currency</Label>
                    <Select defaultValue="USD">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Date Format</Label>
                    <Select defaultValue="MM/DD/YYYY">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="categories" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Create New Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={categoryForm.handleSubmit(handleCreateCategory)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category-name">Category Name</Label>
                        <Input
                          id="category-name"
                          {...categoryForm.register("name")}
                          data-testid="input-category-name"
                        />
                        {categoryForm.formState.errors.name && (
                          <p className="text-sm text-destructive mt-1">
                            {categoryForm.formState.errors.name.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="category-type">Type</Label>
                        <Select
                          value={categoryForm.watch("type")}
                          onValueChange={(value) => categoryForm.setValue("type", value as "income" | "expense")}
                        >
                          <SelectTrigger data-testid="select-category-type">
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
                      <Label>Icon</Label>
                      <div className="grid grid-cols-8 gap-2 mt-2">
                        {iconOptions.map((icon) => (
                          <Button
                            key={icon}
                            type="button"
                            variant={categoryForm.watch("icon") === icon ? "default" : "outline"}
                            size="sm"
                            onClick={() => categoryForm.setValue("icon", icon)}
                            className="p-2"
                            data-testid={`button-icon-${icon.replace(/\s+/g, '-')}`}
                          >
                            <i className={icon}></i>
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Color</Label>
                      <div className="grid grid-cols-6 gap-2 mt-2">
                        {colorOptions.map((color) => (
                          <Button
                            key={color}
                            type="button"
                            className="w-8 h-8 rounded-full p-0 border-2"
                            style={{ 
                              backgroundColor: color,
                              borderColor: categoryForm.watch("color") === color ? "#000" : "transparent"
                            }}
                            onClick={() => categoryForm.setValue("color", color)}
                            data-testid={`button-color-${color.replace('#', '')}`}
                          />
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={createCategoryMutation.isPending}
                      data-testid="button-create-category"
                    >
                      {createCategoryMutation.isPending ? (
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                      ) : null}
                      Create Category
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Existing Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {categories?.map((category: any) => (
                      <div 
                        key={category.id} 
                        className="flex items-center justify-between p-3 border rounded-lg"
                        data-testid={`category-${category.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <i className={category.icon} style={{ color: category.color }}></i>
                          <span>{category.name}</span>
                          <Badge variant={category.type === "income" ? "default" : "secondary"}>
                            {category.type}
                          </Badge>
                          {category.isDefault && (
                            <Badge variant="outline">Default</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="budgets" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Set Budget</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={budgetForm.handleSubmit(handleCreateBudget)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="budget-category">Category</Label>
                        <Select
                          value={budgetForm.watch("categoryId")}
                          onValueChange={(value) => budgetForm.setValue("categoryId", value)}
                        >
                          <SelectTrigger data-testid="select-budget-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.filter((cat: any) => cat.type === "expense").map((category: any) => (
                              <SelectItem key={category.id} value={category.id}>
                                <div className="flex items-center gap-2">
                                  <i className={category.icon} style={{ color: category.color }}></i>
                                  {category.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="budget-amount">Amount</Label>
                        <Input
                          id="budget-amount"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...budgetForm.register("amount")}
                          data-testid="input-budget-amount"
                        />
                        {budgetForm.formState.errors.amount && (
                          <p className="text-sm text-destructive mt-1">
                            {budgetForm.formState.errors.amount.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="budget-period">Period</Label>
                      <Select
                        value={budgetForm.watch("period")}
                        onValueChange={(value) => budgetForm.setValue("period", value)}
                      >
                        <SelectTrigger data-testid="select-budget-period">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      type="submit"
                      disabled={createBudgetMutation.isPending}
                      data-testid="button-create-budget"
                    >
                      {createBudgetMutation.isPending ? (
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                      ) : null}
                      Set Budget
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Budgets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {budgets && budgets.length > 0 ? (
                      budgets.map((budget: any) => (
                        <div 
                          key={budget.id} 
                          className="flex items-center justify-between p-3 border rounded-lg"
                          data-testid={`budget-${budget.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <i className={budget.category?.icon} style={{ color: budget.category?.color }}></i>
                            <span>{budget.category?.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              ${Number(budget.amount).toFixed(2)} / {budget.period}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No budgets set up yet
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
