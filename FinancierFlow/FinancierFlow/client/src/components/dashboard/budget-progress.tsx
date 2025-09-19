import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { Budget, DashboardAnalytics } from "@shared/schema";

export default function BudgetProgress() {
  const { data: budgets, isLoading: budgetsLoading } = useQuery<Budget[]>({
    queryKey: ["/api/budgets"],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<DashboardAnalytics>({
    queryKey: ["/api/analytics/dashboard"],
  });

  if (budgetsLoading || analyticsLoading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Budget Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return "bg-destructive";
    if (percentage >= 75) return "bg-warning";
    return "bg-primary";
  };

  const budgetProgress = budgets?.map((budget: any) => {
    const categoryExpenses = analytics?.expensesByCategory?.find(
      (expense: any) => expense.categoryId === budget.categoryId
    );
    const spent = categoryExpenses?.total || 0;
    const budgetAmount = Number(budget.amount);
    const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;

    return {
      ...budget,
      spent,
      percentage: Math.min(percentage, 100),
    };
  }) || [];

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Budget Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {budgetProgress.length > 0 ? (
            budgetProgress.map((budget: any) => (
              <div key={budget.id} className="space-y-2" data-testid={`budget-${budget.categoryId}`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{budget.category?.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(budget.spent)} / {formatCurrency(Number(budget.amount))}
                  </span>
                </div>
                <Progress 
                  value={budget.percentage} 
                  className="w-full h-2"
                />
                {budget.percentage >= 75 && (
                  <p className="text-xs text-warning">
                    {budget.percentage >= 90 ? 'Budget exceeded!' : 'Approaching budget limit'}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-piggy-bank text-muted-foreground text-xl"></i>
              </div>
              <p className="text-sm text-muted-foreground">No budgets set up</p>
              <p className="text-xs text-muted-foreground mt-1">Create budgets to track your spending</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
