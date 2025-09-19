import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface HelpCenterModalProps {
  onClose: () => void;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export default function HelpCenterModal({ onClose }: HelpCenterModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openItems, setOpenItems] = useState<string[]>([]);

  const faqItems: FAQItem[] = [
    {
      id: "1",
      question: "How do I add a new transaction?",
      answer: "You can add a new transaction by clicking the 'Quick Add' button in the header, or by using the voice input or receipt scanner features. Fill in the amount, description, category, and date, then click 'Add Transaction'.",
      category: "Transactions"
    },
    {
      id: "2", 
      question: "How does the AI assistant work?",
      answer: "The AI assistant analyzes your financial data to provide personalized advice and insights. It can help with budgeting, expense analysis, and financial planning. Simply ask it questions about your finances and it will provide tailored recommendations.",
      category: "AI Features"
    },
    {
      id: "3",
      question: "How do I scan receipts with OCR?",
      answer: "Click the 'Receipt Scanner' in the sidebar or the scan button when adding a transaction. Take a clear photo of your receipt or upload an image. The system will automatically extract the amount, merchant, date, and suggest a category.",
      category: "OCR"
    },
    {
      id: "4",
      question: "How does voice input work?",
      answer: "Click the 'Voice Entry' option and allow microphone access. Speak clearly about your transaction, like 'Spent 25 dollars on Starbucks coffee'. The system will transcribe and parse your speech into transaction details.",
      category: "Voice Input"
    },
    {
      id: "5",
      question: "How do I create custom categories?",
      answer: "Go to Settings > Categories tab. Enter a category name, choose whether it's for income or expense, select an icon and color, then click 'Create Category'. Your new category will be available when adding transactions.",
      category: "Categories"
    },
    {
      id: "6",
      question: "How do I set up budgets?",
      answer: "Navigate to Settings > Budgets tab. Select a category, enter the budget amount, choose the period (weekly, monthly, or yearly), and click 'Set Budget'. You'll see budget progress on your dashboard.",
      category: "Budgets"
    },
    {
      id: "7",
      question: "Why am I getting budget alerts?",
      answer: "Budget alerts appear when you've spent a significant portion of your budget (typically 75% or more). These help you stay on track with your financial goals and avoid overspending.",
      category: "Budgets"
    },
    {
      id: "8",
      question: "How is my total balance calculated?",
      answer: "Your total balance is calculated as: Total Income - Total Expenses across all time. This gives you a comprehensive view of your overall financial position.",
      category: "Analytics"
    },
    {
      id: "9",
      question: "Can I edit or delete transactions?",
      answer: "Currently, transactions cannot be edited or deleted through the interface for data integrity. If you need to make changes, please contact support with the transaction details.",
      category: "Transactions"
    },
    {
      id: "10",
      question: "Is my financial data secure?",
      answer: "Yes, your data is encrypted and securely stored. We use industry-standard security practices and never share your personal financial information with third parties.",
      category: "Security"
    },
    {
      id: "11",
      question: "How do I change my password?",
      answer: "Password changes are not currently available through the interface. Please contact support if you need to update your password for security reasons.",
      category: "Account"
    },
    {
      id: "12",
      question: "What browsers are supported?",
      answer: "Finance Builder works best on modern browsers including Chrome, Firefox, Safari, and Edge. For voice input and camera features, please ensure you grant the necessary permissions.",
      category: "Technical"
    }
  ];

  const categories = Array.from(new Set(faqItems.map(item => item.category)));

  const filteredItems = faqItems.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleItem = (itemId: string) => {
    setOpenItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <i className="fas fa-question-circle text-primary"></i>
            Help Center
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6 flex-1 overflow-hidden">
          {/* Search */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search for help topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                data-testid="input-help-search"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
              }}
              data-testid="button-clear-search"
            >
              Clear
            </Button>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              data-testid="button-category-all"
            >
              All Topics
            </Button>
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {category}
              </Button>
            ))}
          </div>

          {/* FAQ Items */}
          <div className="flex-1 overflow-auto">
            <div className="space-y-4">
              {filteredItems.length > 0 ? (
                filteredItems.map(item => (
                  <Card key={item.id}>
                    <Collapsible
                      open={openItems.includes(item.id)}
                      onOpenChange={() => toggleItem(item.id)}
                    >
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <CardTitle className="text-base">{item.question}</CardTitle>
                              <Badge variant="outline">{item.category}</Badge>
                            </div>
                            <i className={`fas ${openItems.includes(item.id) ? 'fa-chevron-up' : 'fa-chevron-down'} text-muted-foreground`}></i>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          <p className="text-muted-foreground">{item.answer}</p>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <i className="fas fa-search text-4xl text-muted-foreground mb-4"></i>
                    <p className="text-lg font-medium mb-2">No results found</p>
                    <p className="text-muted-foreground">
                      Try adjusting your search terms or browse different categories.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Contact Support */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-headset text-primary text-xl"></i>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">Still need help?</h3>
                  <p className="text-sm text-muted-foreground">
                    Can't find what you're looking for? Our support team is here to help you with any technical questions or issues.
                  </p>
                </div>
                <Button data-testid="button-contact-support">
                  <i className="fas fa-envelope mr-2"></i>
                  Contact Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
