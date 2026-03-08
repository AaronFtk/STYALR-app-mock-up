
import React, { useState } from 'react';
import { ClothingItem } from '../types';
import { Button, Card } from './UI';
import { segmentAndTagImage } from '../services/geminiService';

interface Props {
  onConfirm: (items: ClothingItem[]) => void;
  onCancel: () => void;
}

export const UploadFlow: React.FC<Props> = ({ onConfirm, onCancel }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [items, setItems] = useState<Partial<ClothingItem>[]>([]);
  const [loadingStep, setLoadingStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const steps = ["Scanning Image", "Identifying Fabric", "Categorizing", "Auto-tagging Details"];

  const processFile = async (file: File) => {
    setIsProcessing(true);
    // Simulation of progress steps
    for (let i = 0; i < steps.length; i++) {
        setLoadingStep(i);
        await new Promise(r => setTimeout(r, 600));
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result as string;
      const segmented = await segmentAndTagImage(base64);
      setItems(prev => [...prev, ...segmented]);
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleConfirmAll = () => {
    onConfirm(items as ClothingItem[]);
    setShowSuccess(true);
    setItems([]);
    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col">
      <div className="p-6 border-b flex justify-between items-center bg-white sticky top-0">
        <h2 className="text-xl font-bold">Add to Wardrobe</h2>
        <button onClick={onCancel} className="text-gray-400">
           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {showSuccess && (
          <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            Items are added to your Virtual Wardrobe
          </div>
        )}

        {isProcessing ? (
          <div className="flex flex-col items-center justify-center h-full space-y-8">
            <div className="relative w-24 h-24">
               <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
               <div className="absolute inset-0 border-4 border-black rounded-full border-t-transparent animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-tighter">AI</div>
            </div>
            <div className="text-center">
                <p className="text-lg font-bold mb-2">{steps[loadingStep]}...</p>
                <p className="text-sm text-gray-500">Stylar AI is digitizing your item.</p>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
             <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-6 text-gray-300">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
             </div>
             <p className="font-medium text-gray-900 mb-2">Ready to digitize?</p>
             <p className="text-sm text-gray-500 text-center mb-8 px-8">Upload a photo of your clothes. We'll automatically remove the background and tag it for you.</p>
             <div className="flex gap-3">
               <Button className="relative">
                  Choose Photo
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
               </Button>
               <Button variant="outline" className="relative flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Camera
                  <input type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
               </Button>
             </div>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-sm text-gray-500 bg-black/5 p-4 rounded-xl">
               <span className="font-bold">✨ AI Insight:</span> We've segmented these items. Double check the tags before adding to your wardrobe.
            </p>
            <div className="grid grid-cols-1 gap-4">
              {items.map((item, idx) => (
                <Card key={item.id || idx} className="p-4 flex gap-4 items-center">
                  <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                    <img src={item.primaryImage} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold uppercase text-gray-400">{item.category}</span>
                      <button onClick={() => removeItem(item.id!)} className="text-gray-300 hover:text-red-500">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.tags?.map(t => (
                        <span key={t} className="px-2 py-0.5 bg-gray-100 text-[10px] font-bold rounded-md uppercase">{t}</span>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            <div className="pt-4 flex flex-col gap-3">
              <Button onClick={handleConfirmAll}>Confirm All</Button>
              <div className="flex gap-3">
                <Button variant="ghost" className="relative flex-1">
                  Upload More
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                </Button>
                <Button variant="outline" className="relative flex-1 flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Camera
                  <input type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
