
import React, { useState, useEffect } from 'react';
import { Transaction, Owner, TransactionType } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import { Icons } from './constants';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  
  const [activeView, setActiveView] = useState<Owner | 'Add'>(Owner.GLOBAL);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Nouveau mot de passe défini par l'utilisateur
  const ACCESS_CODE = "FM33"; 

  useEffect(() => {
    try {
      const saved = localStorage.getItem('finance_v3_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setTransactions(parsed);
      }
      
      // Vérifier si une session est déjà active
      const session = sessionStorage.getItem('finance_auth_session');
      if (session === 'true') setIsAuthenticated(true);
      
    } catch (e) {
      console.error("Storage error", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('finance_v3_data', JSON.stringify(transactions));
  }, [transactions]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.toUpperCase() === ACCESS_CODE) {
      setIsAuthenticated(true);
      setAuthError(false);
      sessionStorage.setItem('finance_auth_session', 'true');
    } else {
      setAuthError(true);
      setPasswordInput('');
      // Animation de vibration via timeout
      setTimeout(() => setAuthError(false), 500);
    }
  };

  const addTransaction = (data: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...data,
      id: Math.random().toString(36).substr(2, 9)
    };
    setTransactions(prev => [...prev, newTx]);
    setActiveView(data.owner);
  };

  const updateTransaction = (id: string, updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === id ? updatedTx : t));
    setEditingTransaction(null);
    setActiveView(updatedTx.owner);
  };

  const confirmSale = (txId: string) => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    const updatedTransactions = transactions.map(t => 
      t.id === txId ? { ...t, isSold: true } : t
    );

    const profit = tx.expectedProfit || 0;
    const totalReturn = tx.amount + profit;

    const incomeTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      amount: totalReturn,
      category: tx.category,
      type: TransactionType.INCOME,
      account: tx.account,
      owner: tx.owner,
      note: `Encaissement définitif de : ${tx.projectName || tx.clientName}`,
      projectName: tx.projectName,
      clientName: tx.clientName,
      isForecast: false,
      isSold: true
    };

    setTransactions([...updatedTransactions, incomeTx]);
  };

  const deleteTransaction = (id: string) => {
    if (window.confirm('Es-tu sûr de vouloir effacer cette trace de ton empire ?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleNavigate = (view: Owner | 'Add') => {
    setEditingTransaction(null);
    setActiveView(view);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden text-slate-900">
        {/* Background Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse transition-all duration-[3000ms]"></div>

        <div className={`max-w-md w-full bg-white/5 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/10 shadow-2xl relative z-10 transition-all duration-300 ${authError ? 'translate-x-2 ring-2 ring-rose-500/50' : ''}`}>
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter mb-2">FinanceFlow <span className="text-indigo-500 italic">Vault</span></h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Accès restreint • Larbi & Yassine</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <input
                type="password"
                placeholder="Entrez votre code d'accès"
                className="w-full bg-white/10 border border-white/10 rounded-2xl py-5 px-6 text-center text-2xl font-black text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all tracking-[0.5em]"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoFocus
              />
              {authError && <p className="text-rose-500 text-[10px] font-black uppercase text-center animate-bounce">Code incorrect</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
            >
              Déverrouiller
            </button>
          </form>

          <p className="mt-10 text-center text-xs font-black text-indigo-400 uppercase tracking-widest animate-pulse">
            MILLIONAIRE EN 2027
          </p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (activeView === 'Add') return (
      <TransactionForm 
        onAdd={addTransaction} 
        onUpdate={updateTransaction}
        initialData={editingTransaction}
        onCancel={() => setActiveView(Owner.GLOBAL)}
      />
    );

    const filteredTransactions = (activeView === Owner.GLOBAL 
      ? transactions 
      : transactions.filter(t => t.owner === activeView)
    )
    .filter(t => 
      (t.clientName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.projectName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.category?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.note?.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
      <div className="space-y-16 animate-in fade-in duration-500">
        <Dashboard 
          transactions={transactions} 
          ownerFilter={activeView as Owner}
          onConfirmSale={confirmSale}
        />
        
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 px-4">
            <div>
              <h4 className="text-4xl font-black text-slate-900 tracking-tighter">Flux Historiques</h4>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mt-2">Journal des transactions {activeView === Owner.GLOBAL ? 'partagées' : `de ${activeView}`}</p>
            </div>
            
            <div className="relative w-full md:w-96">
              <input 
                type="text" 
                placeholder="Rechercher une vente, un client..."
                className="w-full pl-12 pr-6 py-5 bg-white border border-slate-100 rounded-[2rem] text-sm font-bold shadow-sm focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="absolute left-5 top-1/2 -translate-y-1/2 opacity-20"><Icons.Dashboard /></div>
            </div>
          </div>
          
          <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                    <th className="px-10 py-8">Date</th>
                    <th className="px-10 py-8">Propriétaire</th>
                    <th className="px-10 py-8">Actif / Projet</th>
                    <th className="px-10 py-8 text-right">Mouvement (€)</th>
                    <th className="px-10 py-8 text-center">Gestion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTransactions.map((t) => {
                    const isPositive = t.type === TransactionType.INCOME || t.type === TransactionType.INITIAL_BALANCE;
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-all group">
                        <td className="px-10 py-7">
                          <span className="text-xs font-black text-slate-500">{new Date(t.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}</span>
                        </td>
                        <td className="px-10 py-7">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                            t.owner === Owner.LARBI ? 'bg-indigo-100 text-indigo-600' : 'bg-purple-100 text-purple-600'
                          }`}>
                            {t.owner}
                          </span>
                        </td>
                        <td className="px-10 py-7">
                          <div className="flex flex-col">
                            <span className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{t.projectName || 'Flux Direct'}</span>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-[10px] text-slate-400 font-bold uppercase">{t.category}</span>
                               <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                               <span className="text-[10px] text-slate-400 font-bold uppercase">{t.account}</span>
                            </div>
                          </div>
                        </td>
                        <td className={`px-10 py-7 text-xl font-black text-right tabular-nums ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {isPositive ? '+' : '-'}{t.amount.toLocaleString()} €
                        </td>
                        <td className="px-10 py-7">
                          <div className="flex justify-center items-center gap-3">
                            <button 
                              onClick={() => {setEditingTransaction(t); setActiveView('Add');}}
                              className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                            >
                              <Icons.Pencil />
                            </button>
                            <button 
                              onClick={() => deleteTransaction(t.id)}
                              className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                            >
                              <Icons.Trash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredTransactions.length === 0 && (
                <div className="py-24 text-center">
                  <div className="text-6xl mb-6 grayscale opacity-20">📊</div>
                  <p className="text-slate-400 font-black uppercase tracking-widest text-sm italic">Silence radio dans l'historique...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout activeView={activeView} onNavigate={handleNavigate}>
      {renderContent()}
    </Layout>
  );
};

export default App;
