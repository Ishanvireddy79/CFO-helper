import { 
  users, categories, transactions, budgets,
  type User, type InsertUser, type Category, type InsertCategory,
  type Transaction, type InsertTransaction, type Budget, type InsertBudget
} from "@shared/schema";
import { db, pool } from "./db";
import { eq, and, desc, sum, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Category operations
  getCategories(userId: string): Promise<Category[]>;
  createCategory(category: InsertCategory & { userId: string }): Promise<Category>;
  getCategoryById(id: string): Promise<Category | undefined>;
  
  // Transaction operations
  getTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction & { userId: string }): Promise<Transaction>;
  getTransactionsByCategory(userId: string, categoryId: string): Promise<Transaction[]>;
  
  // Budget operations
  getBudgets(userId: string): Promise<Budget[]>;
  createBudget(budget: InsertBudget & { userId: string }): Promise<Budget>;
  getBudgetByCategory(userId: string, categoryId: string): Promise<Budget | undefined>;
  
  // Analytics
  getMonthlyIncome(userId: string): Promise<number>;
  getMonthlyExpenses(userId: string): Promise<number>;
  getTotalBalance(userId: string): Promise<number>;
  getExpensesByCategory(userId: string): Promise<{categoryId: string, total: number}[]>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool: pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    
    // Create default categories for new user
    await this.createDefaultCategories(user.id);
    
    return user;
  }

  private async createDefaultCategories(userId: string) {
    const defaultCategories = [
      { name: "Food & Dining", icon: "fas fa-utensils", color: "#3B82F6", type: "expense" },
      { name: "Transportation", icon: "fas fa-car", color: "#10B981", type: "expense" },
      { name: "Entertainment", icon: "fas fa-film", color: "#F59E0B", type: "expense" },
      { name: "Shopping", icon: "fas fa-shopping-bag", color: "#EF4444", type: "expense" },
      { name: "Salary", icon: "fas fa-briefcase", color: "#8B5CF6", type: "income" },
      { name: "Freelance", icon: "fas fa-laptop", color: "#06B6D4", type: "income" },
    ];

    for (const category of defaultCategories) {
      await db.insert(categories).values({
        ...category,
        userId,
        isDefault: true,
      });
    }
  }

  async getCategories(userId: string): Promise<Category[]> {
    return await db.select().from(categories).where(eq(categories.userId, userId));
  }

  async createCategory(category: InsertCategory & { userId: string }): Promise<Category> {
    const [newCategory] = await db
      .insert(categories)
      .values(category)
      .returning();
    return newCategory;
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getTransactions(userId: string, limit = 50): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.date))
      .limit(limit);
  }

  async createTransaction(transaction: InsertTransaction & { userId: string }): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getTransactionsByCategory(userId: string, categoryId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(and(eq(transactions.userId, userId), eq(transactions.categoryId, categoryId)))
      .orderBy(desc(transactions.date));
  }

  async getBudgets(userId: string): Promise<Budget[]> {
    return await db.select().from(budgets).where(eq(budgets.userId, userId));
  }

  async createBudget(budget: InsertBudget & { userId: string }): Promise<Budget> {
    const [newBudget] = await db
      .insert(budgets)
      .values(budget)
      .returning();
    return newBudget;
  }

  async getBudgetByCategory(userId: string, categoryId: string): Promise<Budget | undefined> {
    const [budget] = await db
      .select()
      .from(budgets)
      .where(and(eq(budgets.userId, userId), eq(budgets.categoryId, categoryId)));
    return budget;
  }

  async getMonthlyIncome(userId: string): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const result = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "income"),
          sql`${transactions.date} >= ${startOfMonth}`
        )
      );

    return Number(result[0]?.total || 0);
  }

  async getMonthlyExpenses(userId: string): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const result = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "expense"),
          sql`${transactions.date} >= ${startOfMonth}`
        )
      );

    return Number(result[0]?.total || 0);
  }

  async getTotalBalance(userId: string): Promise<number> {
    const incomeResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(and(eq(transactions.userId, userId), eq(transactions.type, "income")));

    const expenseResult = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(and(eq(transactions.userId, userId), eq(transactions.type, "expense")));

    const totalIncome = Number(incomeResult[0]?.total || 0);
    const totalExpenses = Number(expenseResult[0]?.total || 0);

    return totalIncome - totalExpenses;
  }

  async getExpensesByCategory(userId: string): Promise<{categoryId: string, total: number}[]> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const result = await db
      .select({
        categoryId: transactions.categoryId,
        total: sum(transactions.amount)
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "expense"),
          sql`${transactions.date} >= ${startOfMonth}`
        )
      )
      .groupBy(transactions.categoryId);

    return result.map(r => ({ categoryId: r.categoryId, total: Number(r.total) }));
  }
}

export const storage = new DatabaseStorage();
