
import React, { useState, useMemo, useEffect } from 'react';
import { PANTRY_ITEMS as MOCK_PANTRY } from '../mockData';
import { Screen, PantryItem } from '../types';

interface PantryViewProps {
  onNavigate: (screen: Screen) => void;
}

const PantryView: React.FC<PantryViewProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todo');
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('pantry_items');
    if (saved) {
      setPantryItems(JSON.parse(saved));
    } else {
      // Si no hay nada, cargamos los mock data para que no se vea vacío la primera vez
      setPantryItems(MOCK_PANTRY);
      localStorage.setItem('pantry_items', JSON.stringify(MOCK_PANTRY));
    }
  }, []);

  const categories = useMemo(() => {
    const cats = ['Todo', ...new Set(pantryItems.map(item => item.category))];
    return cats;
  }, [pantryItems]);

  const filteredItems = useMemo(() => {
    return pantryItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'Todo' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory, pantryItems]);

  const deleteItem = (id: string) => {
    const updated = pantryItems.filter(i => i.id !== id);
    setPantryItems(updated);
    localStorage.setItem('pantry_items', JSON.stringify(updated));
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <div className="relative group">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">search</span>
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar en mi despensa..."
          className="w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-md border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary shadow-lg shadow-black/5 transition-all"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-[10px] font-black whitespace-nowrap transition-all border ${
              activeCategory === cat 
                ? 'bg-primary text-white border-primary shadow-lg scale-105' 
                : 'bg-white/30 dark:bg-slate-800/30 text-slate-500 border-white/20 hover:bg-white/50'
            } uppercase tracking-widest`}
          >
            {cat}
          </button>
        ))}
      </div>

      <section className="flex-1 pb-10">
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg font-black tracking-tight text-slate-800 dark:text-white">
            Inventario Real
            <span className="ml-2 text-xs font-bold text-slate-400">({filteredItems.length})</span>
          </h2>
        </div>

        <div className="space-y-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item: PantryItem) => (
              <div key={item.id} className={`group bg-white/40 dark:bg-slate-800/40 backdrop-blur-md border-l-4 ${
                item.status === 'critical' ? 'border-danger' : 
                item.status === 'warning' ? 'border-warning' : 'border-primary'
              } rounded-2xl p-4 flex items-center justify-between shadow-sm border border-white/10 transition-all`}>
                <div className="flex items-center gap-4">
                  <div className="size-11 rounded-xl bg-white/50 dark:bg-slate-900/50 flex items-center justify-center text-xl shadow-inner group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{item.name}</h4>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Expira: {item.expiryDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase ${
                      item.status === 'critical' ? 'bg-danger/10 text-danger border-danger/20' : 
                      item.status === 'warning' ? 'bg-warning/10 text-warning border-warning/20' : 
                      'bg-primary/10 text-primary border-primary/20'
                    }`}>
                      {item.status === 'critical' ? 'Urgente' : item.status === 'warning' ? 'Pronto' : 'OK'}
                    </span>
                    <p className="text-[10px] font-black text-slate-400 mt-1">{item.quantity}</p>
                  </div>
                  <button 
                    onClick={() => deleteItem(item.id)}
                    className="size-8 rounded-lg text-slate-300 hover:text-danger hover:bg-danger/5 transition-all flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-20 text-center flex flex-col items-center">
              <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">inventory_2</span>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No hay existencias</p>
            </div>
          )}
        </div>
      </section>
      
      <div className="fixed bottom-24 right-6 z-30">
        <button 
          onClick={() => onNavigate('scanner')}
          className="size-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all border-4 border-white/30"
        >
          <span className="material-symbols-outlined text-3xl font-bold">add_shopping_cart</span>
        </button>
      </div>
    </div>
  );
};

export default PantryView;
