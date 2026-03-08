
import React, { useState, useEffect } from 'react';
import { ClothingItem, Product, Category, BodyDNA, Outfit } from '../types';
import { Button, Card } from './UI';
import { CATEGORIES, ECOMMERCE_PRODUCTS } from '../constants';
import { generateOutfitRecommendation } from '../services/geminiService';

interface Props {
  wardrobe: ClothingItem[];
  bodyDNA: BodyDNA;
  onSaveOutfit: (outfit: Outfit) => void;
  initialOutfit?: Outfit;
}

export const TryOnCore: React.FC<Props> = ({ wardrobe, bodyDNA, onSaveOutfit, initialOutfit }) => {
  const [prompt, setPrompt] = useState(initialOutfit ? initialOutfit.name || '' : '');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, ClothingItem | Product | null>>({});
  const [allowShopping, setAllowShopping] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [resultImage, setResultImage] = useState<string | null>(initialOutfit ? initialOutfit.previewImage : null);
  const [outfitName, setOutfitName] = useState('');
  const [showPicker, setShowPicker] = useState<Category | null>(null);

  const genSteps = ["Analyzing wardrobe", "Understanding request", "Synthesizing outfit", "Rendering preview"];

  useEffect(() => {
    if (initialOutfit && initialOutfit.selectedItems) {
      const slots: any = {};
      initialOutfit.selectedItems.forEach(item => {
        if (item.category) {
          slots[item.category] = item;
        }
      });
      setSelectedSlots(slots);
    }
  }, [initialOutfit]);

  const handleGenerate = async () => {
    if (!prompt && !selectedSlots.Top && !selectedSlots.Bottom && !selectedSlots['One-piece']) {
        alert("Please describe an outfit or select items.");
        return;
    }

    setIsGenerating(true);
    for (let i = 0; i < genSteps.length; i++) {
        setGenStep(i);
        await new Promise(r => setTimeout(r, 1000));
    }

    // In prototype, we just "complete" the outfit randomly or use ecommerce if enabled
    const finalItems = { ...selectedSlots };
    if (allowShopping) {
        if (!finalItems.Top && !finalItems['One-piece']) finalItems.Top = ECOMMERCE_PRODUCTS[0];
        if (!finalItems.Bottom && !finalItems['One-piece']) finalItems.Bottom = ECOMMERCE_PRODUCTS[1];
    }
    
    setSelectedSlots(finalItems);
    setResultImage(`https://picsum.photos/seed/${Math.random()}/800/1200`);
    setOutfitName("Modern Look #" + Math.floor(Math.random() * 1000));
    setIsGenerating(false);
  };

  const selectItemForSlot = (item: ClothingItem | Product) => {
    const newSlots = { ...selectedSlots };
    const category = item.category as Category;
    if (category === 'One-piece') {
        newSlots.Top = null;
        newSlots.Bottom = null;
    } else if (category === 'Top' || category === 'Bottom') {
        newSlots['One-piece'] = null;
    }
    if (category) {
      newSlots[category] = item;
    }
    setShowPicker(null);
  };

  const handleSave = () => {
    const items = Object.values(selectedSlots).filter(Boolean) as (ClothingItem | Product)[];
    onSaveOutfit({
        id: Math.random().toString(),
        name: outfitName || "My Outfit",
        selectedItems: items,
        previewImage: resultImage!,
        date: new Date().toISOString(),
        itemIds: items.map(i => i.id),
        occasion: prompt,
        notes: ""
    });
    setResultImage(null);
    setOutfitName('');
    setSelectedSlots({});
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Top Controls */}
      <div className="p-4 space-y-3 bg-white border-b sticky top-0 z-20">
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="What's the vibe? (e.g. 'Date night in Paris')" 
            className="flex-1 bg-gray-50 border-0 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-black"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
          />
          <Button onClick={handleGenerate} className="px-5">Generate</Button>
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={allowShopping} onChange={e => setAllowShopping(e.target.checked)} className="rounded text-black focus:ring-black" />
            <span className="text-xs font-bold text-gray-500 uppercase">Allow Shopping Recommendations</span>
          </label>
          <button className="text-[10px] font-bold uppercase tracking-widest text-black/40 hover:text-black">Recent Creations</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32">
        {/* Preview Area */}
        <div className="relative aspect-[3/4] bg-gray-50 rounded-[2.5rem] overflow-hidden shadow-inner border border-gray-100">
          {resultImage ? (
            <img src={resultImage} className="w-full h-full object-cover" />
          ) : bodyDNA.level3?.basePhoto ? (
            <img src={bodyDNA.level3.basePhoto} className="w-full h-full object-cover opacity-60 grayscale-[0.5]" />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center text-gray-400">
               <svg className="w-12 h-12 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               <p className="text-sm font-medium">Add a Base Photo in Body DNA for realistic rendering.</p>
            </div>
          )}

          {isGenerating && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-10 flex flex-col items-center justify-center animate-in fade-in duration-500">
               <div className="relative mb-8">
                  <div className="w-20 h-20 border-t-2 border-black rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                     <span className="text-[10px] font-black italic tracking-tighter">STYLAR</span>
                  </div>
               </div>
               <div className="text-center">
                  <p className="text-xl font-bold mb-1">{genSteps[genStep]}</p>
                  <p className="text-sm text-gray-400">Our AI is stitching your style together...</p>
               </div>
            </div>
          )}
        </div>

        {/* Slot System */}
        <div className="grid grid-cols-5 gap-2">
          {CATEGORIES.map(cat => {
            const item = selectedSlots[cat.id];
            const imgSrc = item ? ('primaryImage' in item ? item.primaryImage : item.thumbnail) : '';
            return (
              <div 
                key={cat.id} 
                className={`relative aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer group flex flex-col items-center justify-center ${item ? 'border-black' : 'border-gray-100 bg-gray-50 hover:bg-gray-100'}`}
                onClick={() => setShowPicker(cat.id as Category)}
              >
                {item ? (
                  <>
                    <img src={imgSrc} className="w-full h-full object-cover" />
                    <div className="absolute top-1 right-1">
                      <button 
                        className="bg-black/50 text-white rounded-full p-0.5" 
                        onClick={(e) => { e.stopPropagation(); setSelectedSlots({ ...selectedSlots, [cat.id]: null }); }}
                      >
                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-gray-300 font-bold text-xl group-hover:scale-125 transition-transform">+</span>
                    <span className="text-[8px] font-bold uppercase text-gray-400 mt-1">{cat.label}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* After Generate Controls */}
        {resultImage && (
          <div className="bg-gray-50 p-6 rounded-[2rem] space-y-4 animate-in slide-in-from-bottom-4 duration-500">
             <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-gray-400 ml-1">Outfit Name</label>
                <input 
                   type="text" 
                   value={outfitName} 
                   onChange={e => setOutfitName(e.target.value)}
                   className="w-full bg-white border-0 rounded-2xl p-4 focus:ring-2 focus:ring-black shadow-sm"
                   placeholder="Name your creation"
                />
             </div>
             
             {/* Tagged Items from Ecommerce */}
             <div className="space-y-3">
                <label className="text-xs font-bold uppercase text-gray-400 ml-1">Featured Items</label>
                {/* Fixed TypeScript error: property 'source' does not exist on type 'unknown' by casting Object.values */}
                {(Object.values(selectedSlots) as (ClothingItem | Product | null)[])
                  .filter((item): item is Product => item !== null && item.source === 'shopping')
                  .map(item => (
                    <div key={item.id} className="flex gap-4 p-3 bg-white rounded-2xl shadow-sm items-center">
                        <img src={item.thumbnail} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1">
                            <p className="text-sm font-bold">{item.brand}</p>
                            <p className="text-xs text-gray-500">{item.currency} {item.price}</p>
                        </div>
                        <Button variant="secondary" className="px-3 py-1.5 text-xs h-fit">Buy</Button>
                        <button className="text-gray-300 hover:text-black">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                        </button>
                    </div>
                ))}
             </div>

             <Button onClick={handleSave} className="w-full shadow-lg shadow-black/10">Save to My Outfits</Button>
          </div>
        )}
      </div>

      {/* Floating Picker */}
      {showPicker && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end">
           <div className="bg-white w-full rounded-t-[2.5rem] max-h-[80vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-full duration-300">
              <div className="p-6 border-b flex justify-between items-center">
                 <h3 className="text-xl font-bold capitalize">Select {showPicker}</h3>
                 <button onClick={() => setShowPicker(null)} className="p-2 bg-gray-50 rounded-full">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              <div className="p-6 overflow-y-auto grid grid-cols-3 gap-3">
                 {wardrobe.filter(i => i.category === showPicker).map(item => (
                    <div 
                        key={item.id} 
                        className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden cursor-pointer hover:ring-2 ring-black transition-all"
                        onClick={() => selectItemForSlot(item)}
                    >
                        <img src={item.primaryImage} className="w-full h-full object-cover" />
                    </div>
                 ))}
                 {wardrobe.filter(i => i.category === showPicker).length === 0 && (
                     <div className="col-span-3 py-12 text-center text-gray-400">
                        <p>No items in this category yet.</p>
                     </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
