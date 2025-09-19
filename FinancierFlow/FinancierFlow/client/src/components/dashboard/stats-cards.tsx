import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardAnalytics } from "@shared/schema";

export default function StatsCards() {
  const { data: analytics, isLoading } = useQuery<DashboardAnalytics>({
    queryKey: ["/api/analytics/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-4 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const {
    totalBalance = 0,
    monthlyIncome = 0,
    monthlyExpenses = 0,
  } = analytics || {};

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Total Balance Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Balance</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-total-balance">
                {formatCurrency(totalBalance)}
              </p>
              <p className="text-sm text-success flex items-center gap-1 mt-1">
                <i className="fas fa-arrow-up w-3"></i>
                <span>+12.5%</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <i className="fas fa-wallet text-primary"></i>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Monthly Income Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monthly Income</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-monthly-income">
                {formatCurrency(monthlyIncome)}
              </p>
              <p className="text-sm text-success flex items-center gap-1 mt-1">
                <i className="fas fa-arrow-up w-3"></i>
                <span>+8.2%</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
              <i className="fas fa-arrow-trend-up text-success"></i>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Monthly Expenses Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monthly Expenses</p>
              <p className="text-3xl font-bold text-foreground" data-testid="text-monthly-expenses">
                {formatCurrency(monthlyExpenses)}
              </p>
              <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                <i className="fas fa-arrow-up w-3"></i>
                <span>+15.3%</span>
              </p>
            </div>
            <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
              <i className="fas fa-arrow-trend-down text-destructive"></i>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
