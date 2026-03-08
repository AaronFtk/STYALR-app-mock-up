
import React, { useState } from 'react';
import { ClothingItem } from '../types';
import { Button, Card } from './UI';
import { recognitionService } from '../services/ai';

interface Props {
  onClose: () => void;
  onConfirm: (items: ClothingItem[]) => void;
}

export const UploadModal: React.FC<Props> = ({ onClose, onConfirm }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [newItems, setNewItems] = useState<Partial<ClothingItem>[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    if (files.length === 0) return;

    setIsProcessing(true);
    
    const processFile = (file: File): Promise<Partial<ClothingItem>[]> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const base64 = ev.target?.result as string;
          const results = await recognitionService(base64);
          resolve(results);
        };
        reader.readAsDataURL(file);
      });
    };

    const allResults = await Promise.all(files.map(processFile));
    setNewItems(prev => [...prev, ...allResults.flat()]);
    setIsProcessing(false);
  };

  const removeItem = (idx: number) => {
    setNewItems(newItems.filter((_, i) => i !== idx));
  };

  const handleConfirm = () => {
    onConfirm(newItems as ClothingItem[]);
    setNewItems([]);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-bottom-full duration-500">
      <header className="p-6 border-b flex justify-between items-center bg-white sticky top-0">
        <h2 className="text-xl font-black serif italic tracking-tighter">Add to Wardrobe</h2>
        <button onClick={onClose} className="p-2 bg-slate-50 rounded-full">
           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {showSuccess && (
          <div className="h-full flex flex-col items-center justify-center space-y-4 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
            </div>
            <p className="text-lg font-black uppercase tracking-widest text-emerald-600">Items Added!</p>
            <p className="text-sm text-slate-400">All items have been added to your wardrobe.</p>
          </div>
        )}

        {!isProcessing && newItems.length === 0 && !showSuccess && (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
                <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <div className="text-center">
                    <p className="text-lg font-black uppercase tracking-widest">Digitize Your Closet</p>
                    <p className="text-sm text-slate-400 mt-2 px-8">Our AI will automatically recognize categories, colors, and textures.</p>
                    <p className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-widest">Upload up to 5 photos at once</p>
                </div>
                <Button className="relative px-8 py-4">
                    Choose Photos
                    <input type="file" multiple accept="image/*" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
                </Button>
            </div>
        )}

        {isProcessing && (
            <div className="flex flex-col items-center justify-center h-full space-y-8">
                <div className="w-16 h-16 border-t-2 border-indigo-600 rounded-full animate-spin"></div>
                <div className="text-center">
                    <p className="text-lg font-bold">Scanning fabrics...</p>
                    <p className="text-xs text-slate-400">Stylar AI is identifying your garment details.</p>
                </div>
            </div>
        )}

        {newItems.length > 0 && !isProcessing && !showSuccess && (
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    {newItems.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 rounded-3xl overflow-hidden relative group border border-slate-100 p-2 animate-in fade-in duration-300">
                            <div className="aspect-[3/4] rounded-2xl overflow-hidden mb-2">
                                <img src={item.primaryImage} className="w-full h-full object-cover" />
                            </div>
                            <div className="px-2 pb-2">
                                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{item.category}</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {item.tags?.slice(0, 2).map(tag => (
                                        <span key={tag} className="text-[8px] bg-white border border-slate-100 px-1.5 py-0.5 rounded-full text-slate-400 uppercase font-bold">{tag}</span>
                                    ))}
                                </div>
                            </div>
                            <button 
                                onClick={() => removeItem(idx)}
                                className="absolute top-4 right-4 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                        </div>
                    ))}
                </div>
                <div className="sticky bottom-6 flex gap-3">
                   <Button variant="secondary" className="flex-1 relative">
                       Add More
                       <input type="file" multiple accept="image/*" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
                   </Button>
                   <Button onClick={handleConfirm} className="flex-[2]">Confirm All</Button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
