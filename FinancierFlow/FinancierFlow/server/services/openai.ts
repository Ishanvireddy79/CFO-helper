import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export async function getFinancialAdvice(
  question: string,
  financialData: {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    expensesByCategory: Array<{category: string, amount: number}>;
  }
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a professional financial advisor AI assistant. Provide helpful, practical financial advice based on the user's financial data. 
          Current financial situation:
          - Total Balance: $${financialData.totalBalance}
          - Monthly Income: $${financialData.monthlyIncome}
          - Monthly Expenses: $${financialData.monthlyExpenses}
          - Expense breakdown: ${financialData.expensesByCategory.map(c => `${c.category}: $${c.amount}`).join(', ')}
          
          Provide personalized advice that is actionable and specific to their situation.`
        },
        {
          role: "user",
          content: question
        }
      ]
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't generate advice at this time.";
  } catch (error) {
    throw new Error("Failed to get AI financial advice: " + (error instanceof Error ? error.message : String(error)));
  }
}

export async function parseVoiceTransaction(transcription: string): Promise<{
  amount: number;
  description: string;
  type: 'income' | 'expense';
  suggestedCategory: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Parse the following voice transcription into a financial transaction. Extract the amount, description, type (income or expense), and suggest an appropriate category. Common categories include: Food & Dining, Transportation, Entertainment, Shopping, Salary, Freelance, Bills, Healthcare, etc. Respond with JSON in this format: { "amount": number, "description": "string", "type": "income|expense", "suggestedCategory": "string" }`
        },
        {
          role: "user", 
          content: transcription
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content!);
  } catch (error) {
    throw new Error("Failed to parse voice transaction: " + (error instanceof Error ? error.message : String(error)));
  }
}

export async function analyzeReceiptOCR(ocrText: string): Promise<{
  amount: number;
  merchant: string;
  date: string;
  suggestedCategory: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Analyze the following OCR text from a receipt and extract key transaction information. Extract the total amount, merchant name, date, and suggest an appropriate expense category. Respond with JSON in this format: { "amount": number, "merchant": "string", "date": "YYYY-MM-DD", "suggestedCategory": "string" }`
        },
        {
          role: "user",
          content: ocrText
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content!);
  } catch (error) {
    throw new Error("Failed to analyze receipt: " + (error instanceof Error ? error.message : String(error)));
  }
}
