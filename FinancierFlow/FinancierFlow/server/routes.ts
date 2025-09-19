import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertTransactionSchema, insertCategorySchema, insertBudgetSchema } from "@shared/schema";
import { getFinancialAdvice, parseVoiceTransaction, analyzeReceiptOCR } from "./services/openai";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Transaction routes
  app.get("/api/transactions", requireAuth, async (req: any, res) => {
    try {
      const transactions = await storage.getTransactions(req.user.id);
      const categories = await storage.getCategories(req.user.id);
      
      const transactionsWithCategories = transactions.map(transaction => {
        const category = categories.find(c => c.id === transaction.categoryId);
        return { ...transaction, category };
      });
      
      res.json(transactionsWithCategories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction({
        ...validatedData,
        userId: req.user.id,
      });
      res.status(201).json(transaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  // Category routes
  app.get("/api/categories", requireAuth, async (req: any, res) => {
    try {
      const categories = await storage.getCategories(req.user.id);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory({
        ...validatedData,
        userId: req.user.id,
      });
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data" });
    }
  });

  // Budget routes
  app.get("/api/budgets", requireAuth, async (req: any, res) => {
    try {
      const budgets = await storage.getBudgets(req.user.id);
      const categories = await storage.getCategories(req.user.id);
      
      const budgetsWithCategories = budgets.map(budget => {
        const category = categories.find(c => c.id === budget.categoryId);
        return { ...budget, category };
      });
      
      res.json(budgetsWithCategories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch budgets" });
    }
  });

  app.post("/api/budgets", requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertBudgetSchema.parse(req.body);
      const budget = await storage.createBudget({
        ...validatedData,
        userId: req.user.id,
      });
      res.status(201).json(budget);
    } catch (error) {
      res.status(400).json({ message: "Invalid budget data" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/dashboard", requireAuth, async (req: any, res) => {
    try {
      const [totalBalance, monthlyIncome, monthlyExpenses, expensesByCategory] = await Promise.all([
        storage.getTotalBalance(req.user.id),
        storage.getMonthlyIncome(req.user.id),
        storage.getMonthlyExpenses(req.user.id),
        storage.getExpensesByCategory(req.user.id),
      ]);

      const categories = await storage.getCategories(req.user.id);
      const expensesWithCategoryNames = expensesByCategory.map(expense => {
        const category = categories.find(c => c.id === expense.categoryId);
        return {
          ...expense,
          categoryName: category?.name || "Unknown",
          categoryColor: category?.color || "#6B7280",
        };
      });

      res.json({
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        expensesByCategory: expensesWithCategoryNames,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // AI Assistant routes
  app.post("/api/ai/advice", requireAuth, async (req: any, res) => {
    try {
      const { question } = req.body;
      
      const [totalBalance, monthlyIncome, monthlyExpenses, expensesByCategory] = await Promise.all([
        storage.getTotalBalance(req.user.id),
        storage.getMonthlyIncome(req.user.id),
        storage.getMonthlyExpenses(req.user.id),
        storage.getExpensesByCategory(req.user.id),
      ]);

      const categories = await storage.getCategories(req.user.id);
      const expensesWithNames = expensesByCategory.map(expense => {
        const category = categories.find(c => c.id === expense.categoryId);
        return {
          category: category?.name || "Unknown",
          amount: expense.total,
        };
      });

      const advice = await getFinancialAdvice(question, {
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        expensesByCategory: expensesWithNames,
      });

      res.json({ advice });
    } catch (error) {
      res.status(500).json({ message: "Failed to get AI advice" });
    }
  });

  // Voice input route
  app.post("/api/voice/parse", requireAuth, async (req: any, res) => {
    try {
      const { transcription } = req.body;
      const parsed = await parseVoiceTransaction(transcription);
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ message: "Failed to parse voice input" });
    }
  });

  // OCR receipt processing
  app.post("/api/ocr/receipt", requireAuth, upload.single('receipt'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // For now, return a placeholder response - OCR will be handled on the frontend
      res.json({ 
        message: "Receipt uploaded successfully. Please use the frontend OCR processing." 
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process receipt" });
    }
  });

  app.post("/api/ocr/analyze", requireAuth, async (req: any, res) => {
    try {
      const { ocrText } = req.body;
      const analyzed = await analyzeReceiptOCR(ocrText);
      res.json(analyzed);
    } catch (error) {
      res.status(500).json({ message: "Failed to analyze OCR text" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
