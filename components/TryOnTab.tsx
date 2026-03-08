
import React, { useState, useEffect } from 'react';
import { User, ClothingItem, Outfit, Category, Product } from '../types';
import { Button } from './UI';
import { tryOnRenderService, intelligentAutoSelectService } from '../services/ai';

interface Props {
  user: User;
  wardrobe: ClothingItem[];
  initialOutfit: Outfit | null;
  onSave: (outfit: Outfit) => void;
  onNavigateProfile: (subTab: string | null) => void;
  onAddToWishlist: (item: ClothingItem | Product) => void;
  allowShopping: boolean;
  setAllowShopping: (val: boolean) => void;
  tryOnState: {
    isGenerating: boolean;
    genStep: number;
    previewImage: string | null;
    prompt: string;
    selectedItems: Record<string, ClothingItem | ClothingItem[] | null>;
    recommendations: Record<string, Product | null>;
    autoSelectSlots: Record<string, boolean>;
  };
  setTryOnState: React.Dispatch<React.SetStateAction<{
    isGenerating: boolean;
    genStep: number;
    previewImage: string | null;
    prompt: string;
    selectedItems: Record<string, ClothingItem | ClothingItem[] | null>;
    recommendations: Record<string, Product | null>;
    autoSelectSlots: Record<string, boolean>;
  }>>;
}

export const TryOnTab: React.FC<Props> = ({ user, wardrobe, initialOutfit, onSave, onNavigateProfile, onAddToWishlist, allowShopping, setAllowShopping, tryOnState, setTryOnState }) => {
  const [outfitName, setOutfitName] = useState("");
  const [showCategorySelector, setShowCategorySelector] = useState<Category | null>(null);

  const steps = ["Analyzing fabrics...", "Matching proportions...", "Synthesizing preview...", "Polishing render..."];

  const row1Categories: Category[] = ['Top', 'Bottom', 'One-piece'];
  const row2Categories: Category[] = ['Outerwear', 'Shoes', 'Accessory', 'Bag'];
  const allSlotCategories = [...row1Categories, ...row2Categories];

  const generateAutoName = (items: ClothingItem[], prompt: string) => {
    if (prompt) {
      const words = prompt.split(' ');
      if (words.length > 0) return words.slice(0, 2).join(' ') + " Look";
    }
    if (items.length > 0) {
      const categories = items.map(i => i.category);
      if (categories.includes('Top') && categories.includes('Bottom')) return "Classic Combo";
      return items[0].category + " Style";
    }
    return "Modern Look";
  };

  const handleGenerate = async () => {
    if (!tryOnState.prompt && !Object.values(tryOnState.selectedItems).some(Boolean)) {
        alert("Please provide requirements or select items.");
        return;
    }

    setTryOnState(prev => ({ ...prev, isGenerating: true }));
    for (let i = 0; i < steps.length; i++) {
        setTryOnState(prev => ({ ...prev, genStep: i }));
        await new Promise(r => setTimeout(r, 1200));
    }

    const items: ClothingItem[] = [];
    const autoPickedItems: Record<string, ClothingItem> = {};
    const newAutoSelectSlots = { ...tryOnState.autoSelectSlots };
    
    // Identify which categories need auto-selection
    const categoriesToAutoSelect = allSlotCategories.filter(cat => 
      !tryOnState.selectedItems[cat] && tryOnState.autoSelectSlots[cat]
    );

    if (categoriesToAutoSelect.length > 0) {
      const intelligentSelection = await intelligentAutoSelectService(
        wardrobe,
        tryOnState.prompt,
        categoriesToAutoSelect
      );

      categoriesToAutoSelect.forEach(cat => {
        const itemId = intelligentSelection[cat];
        if (itemId) {
          const item = wardrobe.find(w => w.id === itemId);
          if (item) {
            autoPickedItems[cat] = item;
            newAutoSelectSlots[cat] = false; // Turn off auto-select so it renders as a normal selected item
          }
        }
      });
    }

    allSlotCategories.forEach(cat => {
      const selected = tryOnState.selectedItems[cat];
      if (selected) {
        if (Array.isArray(selected)) items.push(...selected);
        else items.push(selected);
      } else if (autoPickedItems[cat]) {
        items.push(autoPickedItems[cat]);
      }
    });

    const result = await tryOnRenderService(user.bodyDNA.level3?.basePhoto!, user.bodyDNA, items, tryOnState.prompt);
    
    const autoName = generateAutoName(items, tryOnState.prompt);
    setOutfitName(autoName);

    // E-commerce recommendations
    const newRecs: Record<string, Product | null> = {};
    if (allowShopping) {
      allSlotCategories.forEach(cat => {
        if (!tryOnState.selectedItems[cat] && !autoPickedItems[cat]) {
          newRecs[cat] = {
            id: `rec_${cat}_${Math.random()}`,
            thumbnail: `https://picsum.photos/seed/${cat}/400/600`,
            brand: "Stylar Choice",
            price: 49.99,
            currency: "USD",
            shortDesc: `Recommended ${cat}`,
            externalLink: "https://www.google.com",
            category: cat,
            source: "shopping"
          };
        }
      });
    }

    setTryOnState(prev => ({ 
      ...prev, 
      previewImage: result, 
      isGenerating: false, 
      recommendations: newRecs,
      selectedItems: {
        ...prev.selectedItems,
        ...autoPickedItems
      },
      autoSelectSlots: newAutoSelectSlots
    }));
  };

  const toggleAutoSelect = (cat: Category) => {
    setTryOnState(prev => ({
      ...prev,
      autoSelectSlots: {
        ...prev.autoSelectSlots,
        [cat]: !prev.autoSelectSlots[cat]
      }
    }));
  };

  const setItemForSlot = (item: ClothingItem) => {
    setTryOnState(prev => {
      const current = prev.selectedItems[item.category];
      if (item.category === 'Accessory') {
        const existing = Array.isArray(current) ? current : (current ? [current as ClothingItem] : []);
        if (existing.find(i => i.id === item.id)) return prev;
        return {
          ...prev,
          selectedItems: { ...prev.selectedItems, Accessory: [...existing, item] }
        };
      }
      return {
        ...prev,
        selectedItems: { ...prev.selectedItems, [item.category]: item }
      };
    });
    setShowCategorySelector(null);
  };

  const clearSlot = (cat: string, itemId?: string) => {
    setTryOnState(prev => {
      if (cat === 'Accessory' && itemId) {
        const current = prev.selectedItems[cat];
        const existing = Array.isArray(current) ? current : (current ? [current as ClothingItem] : []);
        return {
          ...prev,
          selectedItems: { ...prev.selectedItems, Accessory: existing.filter(i => i.id !== itemId) }
        };
      }
      return {
        ...prev,
        selectedItems: { ...prev.selectedItems, [cat]: null }
      };
    });
  };

  const clearAllSlots = () => {
    setTryOnState(prev => ({
      ...prev,
      selectedItems: {},
      recommendations: {}
    }));
  };

  const handleCancelPreview = () => {
    setTryOnState(prev => ({
      ...prev,
      previewImage: null,
      recommendations: {}
    }));
    setOutfitName("");
  };

  const isWishlisted = (id: string) => user.wishlistIds.includes(id);

  const renderSlot = (cat: Category) => {
    const selected = tryOnState.selectedItems[cat];
    const hasSelected = Array.isArray(selected) ? selected.length > 0 : !!selected;
    const rec = tryOnState.recommendations[cat];
    const isAutoSelect = tryOnState.autoSelectSlots[cat];
    
    return (
      <div key={cat} className="space-y-2">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 text-center">{cat}</p>
          <div className={`aspect-[3/4] rounded-2xl overflow-hidden border-2 flex items-center justify-center relative ${hasSelected ? 'border-indigo-600' : isAutoSelect ? 'border-indigo-400 bg-indigo-50/30' : rec ? 'border-amber-400' : 'border-dashed border-slate-200 bg-slate-50'}`}>
              {cat === 'Accessory' && Array.isArray(selected) && selected.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1 p-1 w-full h-full">
                    {selected.map(item => (
                      <div key={item.id} className="relative rounded-lg overflow-hidden">
                        <img src={item.primaryImage} className="w-full h-full object-cover" />
                        <button 
                          onClick={() => clearSlot(cat, item.id)}
                          className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
                        >
                          <svg className="w-2 h-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
              ) : hasSelected && !Array.isArray(selected) ? (
                  <>
                    <img src={(selected as ClothingItem).primaryImage} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => clearSlot(cat)}
                      className="absolute top-1 right-1 w-6 h-6 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </>
              ) : isAutoSelect ? (
                  <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
                    <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center animate-pulse">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-indigo-600">AI Auto-Selecting</span>
                    <button 
                      onClick={() => toggleAutoSelect(cat)}
                      className="absolute top-1 right-1 w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
              ) : rec ? (
                  <div className="relative w-full h-full group">
                    <img src={rec.thumbnail} className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 gap-2">
                      <a href={rec.externalLink} target="_blank" rel="noreferrer" className="w-full py-1 bg-white text-black text-[8px] font-black uppercase text-center rounded-md">Shop</a>
                      <button 
                        onClick={() => onAddToWishlist({ id: rec.id, thumbnail: rec.thumbnail, brand: rec.brand, price: rec.price, currency: rec.currency, shortDesc: rec.shortDesc, externalLink: rec.externalLink, category: rec.category, source: 'shopping' })} 
                        className={`w-full py-1 text-[8px] font-black uppercase text-center rounded-md transition-colors ${isWishlisted(rec.id) ? 'bg-slate-200 text-slate-400' : 'bg-indigo-600 text-white'}`}
                      >
                        {isWishlisted(rec.id) ? 'Wishlist ✓' : 'Wishlist'}
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-amber-400 text-black text-[7px] font-black uppercase py-0.5 text-center">Recommended</div>
                  </div>
              ) : (
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="text-[10px] font-bold text-slate-300 uppercase">{cat}</span>
                    <button 
                      onClick={() => toggleAutoSelect(cat)}
                      className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors group"
                      title="AI Auto-Select"
                    >
                      <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </button>
                  </div>
              )}
          </div>
          {/* Horizontal Mini Scroll of recent wardrobe items */}
          <div className="flex gap-1 items-center">
             <div className="flex-1 flex gap-1 overflow-x-auto no-scrollbar">
                {wardrobe.filter(w => w.category === cat).slice(0, 3).map(w => (
                    <button key={w.id} onClick={() => setItemForSlot(w)} className="w-8 h-10 shrink-0 rounded-md overflow-hidden opacity-50 hover:opacity-100 transition-opacity relative">
                        <img src={w.primaryImage} className="w-full h-full object-cover" />
                        {w.isFavourite && <div className="absolute top-0.5 right-0.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></div>}
                    </button>
                ))}
             </div>
             <button 
               onClick={() => setShowCategorySelector(cat)}
               className="w-8 h-10 shrink-0 bg-slate-50 border border-slate-100 rounded-md flex items-center justify-center text-slate-400 hover:text-indigo-600"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
             </button>
          </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-700">
      {/* Controls Row */}
      <div className="p-4 bg-white border-b space-y-4">
        <div className="flex gap-2">
            <input 
                type="text" 
                placeholder="Describe the look (occasion, style, colours...)" 
                className="flex-1 bg-slate-50 border-0 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-600"
                value={tryOnState.prompt}
                onChange={e => setTryOnState(prev => ({ ...prev, prompt: e.target.value }))}
            />
            <Button onClick={handleGenerate} className="px-6 py-3 h-fit text-sm">Generate</Button>
        </div>
        <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={allowShopping} 
                    onChange={e => setAllowShopping(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-600"
                />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Allow E-commerce Recommendations</span>
            </label>
            <button onClick={() => onNavigateProfile('My Outfits')} className="text-[10px] font-black uppercase tracking-widest text-indigo-600 underline">My Outfits</button>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-8 overflow-y-auto no-scrollbar pb-24">
        {/* Central Avatar Area */}
        <div className="relative aspect-[3/4] bg-slate-50 rounded-[3rem] overflow-hidden shadow-inner group border border-slate-100">
            {tryOnState.previewImage ? (
                <img src={tryOnState.previewImage} className="w-full h-full object-cover animate-in fade-in zoom-in-95 duration-700" />
            ) : user.bodyDNA.level3?.basePhoto ? (
                <img src={user.bodyDNA.level3.basePhoto} className="w-full h-full object-cover opacity-60 grayscale-[0.2]" />
            ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center text-slate-300">
                    <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <p className="text-sm font-medium italic">Base Photo missing from DNA. Using generic mannequin.</p>
                </div>
            )}

            {/* AI Progress Mask */}
            {tryOnState.isGenerating && (
                <div 
                    className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center transition-opacity duration-500 z-30"
                    style={{ opacity: 0.5 + (tryOnState.genStep / steps.length) * 0.5 }}
                >
                    <div className="w-16 h-16 border-t-2 border-indigo-600 rounded-full animate-spin mb-6"></div>
                    <p className="text-lg font-black italic serif text-slate-900">{steps[tryOnState.genStep]}</p>
                </div>
            )}
        </div>

        {/* Slot System */}
        <div className="space-y-4">
            <div className="flex justify-between items-center ml-1">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Current Slots</h4>
              <button 
                onClick={clearAllSlots}
                className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:underline"
              >
                Clear All
              </button>
            </div>
            
            {/* Row 1: Top, Bottom, One-piece */}
            <div className="grid grid-cols-3 gap-4">
                {row1Categories.map(cat => renderSlot(cat))}
            </div>

            {/* Row 2: Outerwear, Shoes, Accessory, Bag */}
            <div className="grid grid-cols-4 gap-4">
                {row2Categories.map(cat => renderSlot(cat))}
            </div>
        </div>

        {/* Save Flow */}
        {tryOnState.previewImage && !tryOnState.isGenerating && (
            <div className="bg-indigo-50 p-6 rounded-[2.5rem] space-y-4 animate-in slide-in-from-bottom-10 duration-700">
                <input 
                    type="text" 
                    placeholder={outfitName || "Name this look"} 
                    className="w-full bg-white border-0 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-600 shadow-sm"
                    value={outfitName}
                    onChange={e => setOutfitName(e.target.value)}
                />
                <div className="flex gap-3">
                  <Button onClick={() => {
                    const items: ClothingItem[] = [];
                    Object.values(tryOnState.selectedItems).forEach(val => {
                      if (Array.isArray(val)) items.push(...(val as ClothingItem[]));
                      else if (val) items.push(val as ClothingItem);
                    });
                    onSave({ 
                      id: Math.random().toString(), 
                      itemIds: items.map(i => i.id), 
                      previewImage: tryOnState.previewImage!, 
                      occasion: tryOnState.prompt, 
                      notes: tryOnState.prompt,
                      name: outfitName || "Modern Look"
                    });
                  }} className="flex-[3]">Save Look</Button>
                  <Button onClick={handleCancelPreview} variant="outline" className="flex-1 text-red-500 border-red-100 hover:bg-red-50">Cancel</Button>
                </div>
            </div>
        )}
      </div>

      {/* Category Selector Modal */}
      {showCategorySelector && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-t-[2.5rem] p-6 space-y-6 animate-in slide-in-from-bottom-full duration-500">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black uppercase tracking-widest">Select {showCategorySelector}</h3>
              <button onClick={() => setShowCategorySelector(null)} className="text-slate-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 max-h-[50vh] overflow-y-auto no-scrollbar pb-12">
              {wardrobe
                .filter(w => w.category === showCategorySelector)
                .sort((a, b) => (b.isFavourite ? 1 : 0) - (a.isFavourite ? 1 : 0))
                .map(item => (
                <div 
                  key={item.id} 
                  onClick={() => setItemForSlot(item)}
                  className={`aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer relative ${item.isFavourite ? 'border-rose-500 shadow-md' : 'border-transparent hover:border-indigo-600'}`}
                >
                  <img src={item.primaryImage} className="w-full h-full object-cover" />
                  {item.isFavourite && (
                    <div className="absolute top-2 right-2 bg-rose-500 text-white p-1 rounded-full shadow-sm">
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1">
                    {item.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-bold uppercase text-white truncate max-w-full">{tag}</span>
                    ))}
                  </div>
                </div>
              ))}
              {wardrobe.filter(w => w.category === showCategorySelector).length === 0 && (
                <div className="col-span-3 py-12 text-center text-slate-300 italic">No items in this category.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
