
import React, { useState, useEffect } from 'react';
import { ScannedTicket } from '../types';

interface TicketHistoryViewProps {
  onBack: () => void;
}

const TicketHistoryView: React.FC<TicketHistoryViewProps> = ({ onBack }) => {
  const [tickets, setTickets] = useState<ScannedTicket[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('scanned_tickets');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ordenar por fecha descendente
      setTickets(parsed.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    }
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  const deleteTicket = (id: string) => {
    const updated = tickets.filter(t => t.id !== id);
    setTickets(updated);
    localStorage.setItem('scanned_tickets', JSON.stringify(updated));
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="size-10 rounded-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-md flex items-center justify-center border border-white/20 active:scale-90 transition-transform">
          <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">arrow_back</span>
        </button>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Registro de Compras</h1>
      </div>

      <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-[2rem] border border-white/20 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-500/5 border-b border-white/10">
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Tienda</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Items</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
                <th className="p-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {tickets.length > 0 ? tickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-primary/5 transition-colors group">
                  <td className="p-4 whitespace-nowrap">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{formatDate(ticket.date)}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="size-6 rounded bg-white p-0.5 shrink-0 shadow-sm border border-slate-100">
                         <img 
                          src={ticket.store === 'Mercadona' ? 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Logo_Mercadona.svg/1024px-Logo_Mercadona.svg.png' : 
                               ticket.store === 'Carrefour' ? 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Carrefour_logo.svg/1024px-Carrefour_logo.svg.png' :
                               'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Lidl-Logo.svg/1024px-Lidl-Logo.svg.png'} 
                          className="w-full h-full object-contain" 
                          alt="" 
                        />
                      </div>
                      <span className="text-xs font-black text-slate-800 dark:text-white truncate max-w-[80px]">{ticket.store}</span>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full text-slate-500">{ticket.itemsCount}</span>
                  </td>
                  <td className="p-4 text-right">
                    <span className="text-xs font-black text-primary">{ticket.total.toFixed(2)}€</span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => deleteTicket(ticket.id)}
                      className="size-7 rounded-lg text-slate-300 hover:text-danger hover:bg-danger/5 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">receipt_long</span>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No hay tickets registrados</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {tickets.length > 0 && (
        <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20 flex justify-between items-center">
          <div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gasto Total Acumulado</p>
            <p className="text-xl font-black text-primary">
              {tickets.reduce((acc, t) => acc + t.total, 0).toFixed(2)}€
            </p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Promedio por Compra</p>
             <p className="text-lg font-bold text-slate-800 dark:text-white">
              {(tickets.reduce((acc, t) => acc + t.total, 0) / tickets.length).toFixed(2)}€
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketHistoryView;
