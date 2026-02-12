
import React, { useState, useMemo } from 'react';
import { Recipe, WeeklyPlan, MealTime, MealPlanEntry } from '../types';

interface PlanViewProps {
  recipes: Recipe[];
  weeklyPlan: WeeklyPlan;
  onUpdatePlan: (dateKey: string, mealTime: MealTime, entry?: MealPlanEntry) => void;
  onRecipeClick: (recipe: Recipe) => void;
  onBack: () => void;
}

const FULL_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const SHORT_DAYS = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];
const MEAL_TYPES: { type: MealTime; label: string; icon: string; color: string; bgColor: string }[] = [
  { type: 'breakfast', label: 'Desayuno', icon: 'wb_twilight', color: 'text-secondary', bgColor: 'bg-secondary/10' },
  { type: 'lunch', label: 'Almuerzo', icon: 'sunny', color: 'text-primary', bgColor: 'bg-primary/10' },
  { type: 'dinner', label: 'Cena', icon: 'dark_mode', color: 'text-blue-400', bgColor: 'bg-blue-400/10' }
];

const PlanView: React.FC<PlanViewProps> = ({ recipes, weeklyPlan, onUpdatePlan, onRecipeClick, onBack }) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const now = new Date();
    // Si estamos antes de 2026, empezar en enero 2026 como contexto solicitado
    const targetStart = new Date(2026, 0, 1);
    const baseDate = now < targetStart ? targetStart : now;
    
    const dayOfWeek = baseDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);
    return monday;
  });

  const [focusedDateKey, setFocusedDateKey] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState<{ open: boolean; dateKey?: string; mealTime?: MealTime }>({ open: false });
  const [pickerTab, setPickerTab] = useState<'recipes' | 'manual'>('recipes');
  const [manualText, setManualText] = useState('');

  const dateData = useMemo(() => {
    const weekDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(currentWeekStart);
      d.setDate(currentWeekStart.getDate() + i);
      return {
        key: d.toISOString().split('T')[0],
        dayNum: d.getDate(),
        dayName: FULL_DAYS[i],
        shortName: SHORT_DAYS[i],
        monthName: d.toLocaleDateString('es-ES', { month: 'long' }),
        fullDate: d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
      };
    });

    const yearStart = new Date(currentWeekStart.getFullYear(), 0, 1);
    const weekNum = Math.ceil((((currentWeekStart.getTime() - yearStart.getTime()) / 86400000) + yearStart.getDay() + 1) / 7);

    return {
      weekDates,
      weekNum,
      monthYear: currentWeekStart.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase(),
      currentDayKey: new Date().toISOString().split('T')[0]
    };
  }, [currentWeekStart]);

  const navigateWeek = (weeks: number) => {
    const next = new Date(currentWeekStart);
    next.setDate(currentWeekStart.getDate() + (weeks * 7));
    setCurrentWeekStart(next);
  };

  const resetToToday = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);
    setCurrentWeekStart(monday);
  };

  const handleSelectRecipe = (recipeId: string) => {
    if (showPicker.dateKey && showPicker.mealTime) {
      onUpdatePlan(showPicker.dateKey, showPicker.mealTime, { recipeId });
      setShowPicker({ open: false });
      setManualText('');
    }
  };

  const handleSaveManual = () => {
    if (showPicker.dateKey && showPicker.mealTime && manualText.trim()) {
      onUpdatePlan(showPicker.dateKey, showPicker.mealTime, { customText: manualText });
      setShowPicker({ open: false });
      setManualText('');
    }
  };

  const calculateKcalForDate = (dateKey: string) => {
    const plan = weeklyPlan[dateKey] || {};
    const br = recipes.find(r => r.id === plan.breakfast?.recipeId);
    const lu = recipes.find(r => r.id === plan.lunch?.recipeId);
    const di = recipes.find(r => r.id === plan.dinner?.recipeId);
    return (br?.nutritionalInfo?.kcal || 0) + (lu?.nutritionalInfo?.kcal || 0) + (di?.nutritionalInfo?.kcal || 0);
  };

  if (focusedDateKey !== null) {
    const dayPlan = weeklyPlan[focusedDateKey] || {};
    const dateInfo = dateData.weekDates.find(d => d.key === focusedDateKey)!;
    const totalKcal = calculateKcalForDate(focusedDateKey);

    return (
      <div className="fixed inset-0 z-[60] bg-background-light dark:bg-background-dark animate-in fade-in slide-in-from-bottom-10 duration-300 flex flex-col">
        <header className="px-6 pt-12 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setFocusedDateKey(null)}
              className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center active:scale-90 transition-transform"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div>
              <h1 className="text-2xl font-black">{dateInfo.dayName}</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{dateInfo.fullDate}</p>
            </div>
          </div>
          {totalKcal > 0 && (
            <div className="bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
              <span className="text-xs font-black text-primary">{totalKcal} kcal</span>
            </div>
          )}
        </header>

        <div className="flex-1 px-6 space-y-8 overflow-y-auto pb-10 no-scrollbar">
          {MEAL_TYPES.map((meal) => {
            const entry = dayPlan[meal.type];
            const recipe = entry?.recipeId ? recipes.find(r => r.id === entry.recipeId) : null;
            const customText = entry?.customText;

            return (
              <div key={meal.type} className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <span className={`material-symbols-outlined text-xl ${meal.color}`}>{meal.icon}</span>
                  <h3 className="font-extrabold text-sm uppercase tracking-widest opacity-60">{meal.label}</h3>
                </div>

                {recipe || customText ? (
                  <div 
                    onClick={() => recipe ? onRecipeClick(recipe) : setShowPicker({ open: true, dateKey: focusedDateKey, mealTime: meal.type })}
                    className="relative bg-white dark:bg-slate-800 rounded-[2.5rem] p-5 flex items-center gap-5 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <div className="size-24 rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-900 shrink-0">
                        {recipe ? (
                          <img src={recipe.image} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                             <span className="material-symbols-outlined text-4xl">edit_note</span>
                          </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xl truncate mb-1">{recipe?.name || customText}</h4>
                      {recipe ? (
                        <div className="flex items-center gap-3 text-slate-400">
                          <div className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">schedule</span>
                            <span className="text-xs font-bold">{recipe.time}</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs font-black uppercase text-primary tracking-widest">Manual</p>
                      )}
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onUpdatePlan(focusedDateKey, meal.type, undefined); }}
                      className="size-10 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-danger active:bg-danger/10 transition-colors"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowPicker({ open: true, dateKey: focusedDateKey, mealTime: meal.type })}
                    className="w-full h-28 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2.5rem] flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-primary hover:text-primary transition-all active:bg-primary/5 group"
                  >
                    <span className="material-symbols-outlined text-3xl group-hover:scale-110 transition-transform">add_circle</span>
                    <span className="text-xs font-bold uppercase tracking-tighter">Planificar {meal.label}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
        
        {showPicker.open && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end animate-in fade-in duration-300">
            <div className="w-full max-w-[480px] bg-background-light dark:bg-slate-900 rounded-t-[3rem] p-8 max-h-[85vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-300 mx-auto shadow-2xl border-t border-white/20">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-black">Planificar {MEAL_TYPES.find(m => m.type === showPicker.mealTime)?.label}</h3>
                  <p className="text-sm text-slate-500">{dateInfo.dayName}, {dateInfo.dayNum} {dateInfo.monthName}</p>
                </div>
                <button onClick={() => { setShowPicker({ open: false }); setManualText(''); }} className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="flex p-1 bg-slate-200 dark:bg-slate-800 rounded-2xl mb-6">
                <button 
                  onClick={() => setPickerTab('recipes')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${pickerTab === 'recipes' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary' : 'text-slate-400'}`}
                >
                  Mis Recetas
                </button>
                <button 
                  onClick={() => setPickerTab('manual')}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${pickerTab === 'manual' ? 'bg-white dark:bg-slate-700 shadow-sm text-primary' : 'text-slate-400'}`}
                >
                  Texto Manual
                </button>
              </div>

              {pickerTab === 'recipes' ? (
                <div className="space-y-4">
                  {recipes.length > 0 ? recipes.map(recipe => (
                    <div key={recipe.id} onClick={() => handleSelectRecipe(recipe.id)} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 active:bg-primary/5 cursor-pointer shadow-sm group">
                      <img src={recipe.image} className="size-16 rounded-2xl object-cover" alt="" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold truncate group-hover:text-primary transition-colors">{recipe.name}</h4>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{recipe.time} • {recipe.difficulty}</p>
                      </div>
                      <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">add_circle</span>
                    </div>
                  )) : (
                    <div className="py-12 text-center">
                      <p className="text-slate-400 mb-6 text-sm">No tienes recetas guardadas aún.</p>
                      <button onClick={onBack} className="bg-primary text-background-dark px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest shadow-lg">Crear una Receta</button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase text-slate-500 ml-1">¿Qué vas a comer?</p>
                    <input 
                      type="text" 
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveManual()}
                      autoFocus
                      placeholder="Ej: Ensalada César o Pizza casera..."
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl py-4 px-6 text-lg font-bold focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <button 
                    onClick={handleSaveManual}
                    disabled={!manualText.trim()}
                    className="w-full h-16 bg-primary text-background-dark rounded-[2rem] font-black text-lg shadow-xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-[0.98] transition-all disabled:opacity-30"
                  >
                    <span className="material-symbols-outlined font-black">save</span> Guardar en el Plan
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen -mx-6 bg-background-light dark:bg-background-dark overflow-hidden">
      <header className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="size-10 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center border border-slate-100 dark:border-slate-700 active:scale-90 transition-transform">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h1 className="text-2xl font-black tracking-tighter">Planificación</h1>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{dateData.monthYear}</p>
            </div>
          </div>
          <button 
            onClick={resetToToday}
            className="px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
          >
            Hoy
          </button>
        </div>

        {/* Week Navigator */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-2xl p-2 border border-slate-100 dark:border-slate-700 shadow-sm">
          <button onClick={() => navigateWeek(-1)} className="size-10 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 active:scale-90 transition-all">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <div className="text-center">
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none mb-1">Semana {dateData.weekNum}</p>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {dateData.weekDates[0].dayNum} {dateData.weekDates[0].monthName.slice(0,3)} - {dateData.weekDates[6].dayNum} {dateData.weekDates[6].monthName.slice(0,3)}
            </p>
          </div>
          <button onClick={() => navigateWeek(1)} className="size-10 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 active:scale-90 transition-all">
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex items-center overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 gap-6 pb-20 mt-4">
        {dateData.weekDates.map((dateInfo) => {
          const dayPlan = weeklyPlan[dateInfo.key] || {};
          const totalKcal = calculateKcalForDate(dateInfo.key);
          const isToday = dateInfo.key === dateData.currentDayKey;

          return (
            <div 
              key={dateInfo.key}
              onClick={() => setFocusedDateKey(dateInfo.key)}
              className={`min-w-[280px] h-[450px] snap-center bg-white dark:bg-slate-800 rounded-[3.5rem] shadow-xl ${isToday ? 'shadow-primary/20 ring-2 ring-primary/20' : 'shadow-slate-200/60'} dark:shadow-none border border-slate-100 dark:border-slate-700 p-8 flex flex-col cursor-pointer active:scale-[0.98] transition-all relative overflow-hidden group`}
            >
              <div className="absolute -top-10 -right-10 size-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all"></div>
              
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-3xl font-black tracking-tight">{dateInfo.shortName}</h2>
                    {isToday && <span className="size-2 rounded-full bg-primary animate-pulse"></span>}
                  </div>
                  <p className="text-sm font-bold text-slate-400">{dateInfo.dayNum} {dateInfo.monthName.slice(0, 3)}</p>
                </div>
                {totalKcal > 0 && (
                  <div className="text-right">
                    <p className="text-lg font-black text-primary leading-none">{totalKcal}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">kcal</p>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-5 relative z-10">
                {MEAL_TYPES.map(m => {
                  const entry = dayPlan[m.type];
                  const recipe = entry?.recipeId ? recipes.find(r => r.id === entry.recipeId) : null;
                  const title = recipe?.name || entry?.customText;

                  return (
                    <div key={m.type} className="flex items-center gap-4">
                      <div className={`size-10 rounded-xl ${m.bgColor} ${m.color} flex items-center justify-center shrink-0 shadow-sm`}>
                        <span className="material-symbols-outlined text-sm">{m.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{m.label}</p>
                        <h3 className={`font-bold text-xs truncate ${title ? 'text-slate-700 dark:text-slate-200' : 'text-slate-200 dark:text-slate-600'}`}>
                          {title || 'Vacío'}
                        </h3>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex -space-x-3 relative z-10">
                {[dayPlan.breakfast, dayPlan.lunch, dayPlan.dinner].map((entry, i) => {
                  const recipe = entry?.recipeId ? recipes.find(r => r.id === entry.recipeId) : null;
                  if (!recipe) return null;
                  return (
                    <img key={i} src={recipe.image} className="size-10 rounded-xl object-cover border-2 border-white dark:border-slate-800 shadow-md transition-transform hover:-translate-y-1" alt="" />
                  );
                })}
              </div>

              <button className="absolute bottom-8 right-8 size-12 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-background-dark transition-all shadow-sm">
                <span className="material-symbols-outlined">edit_calendar</span>
              </button>
            </div>
          );
        })}
        <div className="min-w-[40px]"></div>
      </div>

      <div className="px-10 pb-12 text-center">
        <div className="flex justify-center gap-1.5 mb-4">
          {SHORT_DAYS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${dateData.weekDates[i].key === dateData.currentDayKey ? 'w-6 bg-primary' : 'w-1.5 bg-slate-200 dark:bg-slate-700'}`}></div>
          ))}
        </div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Planifica tu semana gourmet</p>
      </div>
    </div>
  );
};

export default PlanView;
