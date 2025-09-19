import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import StatsCards from "@/components/dashboard/stats-cards";
import ExpenseChart from "@/components/dashboard/expense-chart";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import BudgetProgress from "@/components/dashboard/budget-progress";
import QuickAddModal from "@/components/modals/quick-add-modal";
import ReceiptScannerModal from "@/components/modals/receipt-scanner-modal";
import VoiceInputModal from "@/components/modals/voice-input-modal";
import AIAssistantModal from "@/components/modals/ai-assistant-modal";
import SettingsModal from "@/components/modals/settings-modal";
import HelpCenterModal from "@/components/modals/help-center-modal";

export default function Dashboard() {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const openModal = (modal: string) => setActiveModal(modal);
  const closeModal = () => setActiveModal(null);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar onNavigate={openModal} />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header onQuickAdd={() => openModal("quickAdd")} />
        
        <div className="flex-1 overflow-auto p-6">
          <StatsCards />
          
          {/* Budget Alert */}
          <div className="mb-8">
            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 bg-warning rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="fas fa-exclamation text-white text-xs"></i>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-warning mb-1">Budget Alert</h3>
                  <p className="text-sm text-muted-foreground">You've spent 85% of your monthly food budget. Consider reducing spending in this category.</p>
                </div>
                <button className="text-warning hover:text-warning/80 transition-colors" data-testid="button-close-alert">
                  <i className="fas fa-times w-4"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <ExpenseChart />
            <RecentTransactions />
          </div>

          <BudgetProgress />

          {/* AI Assistant Widget */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border border-border p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-robot text-primary-foreground"></i>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">AI Financial Assistant</h3>
                <p className="text-sm text-muted-foreground">Get personalized insights and suggestions for your finances.</p>
              </div>
              <button 
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                onClick={() => openModal("aiAssistant")}
                data-testid="button-open-ai-chat"
              >
                Chat Now
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {activeModal === "quickAdd" && <QuickAddModal onClose={closeModal} onOpenScanner={() => openModal("receiptScanner")} onOpenVoice={() => openModal("voiceInput")} />}
      {activeModal === "receiptScanner" && <ReceiptScannerModal onClose={closeModal} />}
      {activeModal === "voiceInput" && <VoiceInputModal onClose={closeModal} />}
      {activeModal === "aiAssistant" && <AIAssistantModal onClose={closeModal} />}
      {activeModal === "settings" && <SettingsModal onClose={closeModal} />}
      {activeModal === "help" && <HelpCenterModal onClose={closeModal} />}
    </div>
  );
}
