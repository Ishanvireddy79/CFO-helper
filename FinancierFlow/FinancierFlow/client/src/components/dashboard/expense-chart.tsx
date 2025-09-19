import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardAnalytics } from "@shared/schema";

export default function ExpenseChart() {
  const { data: analytics, isLoading } = useQuery<DashboardAnalytics>({
    queryKey: ["/api/analytics/dashboard"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Expense Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-48 w-48 rounded-full mx-auto mb-6" />
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const { expensesByCategory = [], monthlyExpenses = 0 } = analytics || {};

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const total = expensesByCategory.reduce((sum: number, expense: any) => sum + expense.total, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Expense Breakdown</CardTitle>
          <Select defaultValue="this-month">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="chart-container flex items-center justify-center">
          <div className="w-48 h-48 rounded-full border-8 border-muted relative flex items-center justify-center">
            <div 
              className="absolute inset-0 rounded-full" 
              style={{
                background: expensesByCategory.length > 0 ? 
                  `conic-gradient(${expensesByCategory.map((expense: any, index: number) => {
                    const percentage = (expense.total / total) * 360;
                    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
                    return `${colors[index % colors.length]} 0deg ${percentage}deg`;
                  }).join(', ')})` : 
                  '#f3f4f6'
              }}
            />
            <div className="w-32 h-32 bg-card rounded-full z-10 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold" data-testid="text-total-expenses">
                  {formatCurrency(total)}
                </p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 space-y-3">
          {expensesByCategory.length > 0 ? (
            expensesByCategory.map((expense: any, index: number) => {
              const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
              return (
                <div key={expense.categoryId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: colors[index % colors.length] }}
                    />
                    <span className="text-sm">{expense.categoryName}</span>
                  </div>
                  <span className="text-sm font-medium">{formatCurrency(expense.total)}</span>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No expenses this month</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
