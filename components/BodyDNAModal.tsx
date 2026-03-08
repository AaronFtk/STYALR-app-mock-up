
import React, { useState } from 'react';
import { BodyDNA } from '../types';
import { Button } from './UI';

interface Props {
  dna: BodyDNA;
  onSave: (dna: BodyDNA) => void;
  onClose: () => void;
}

export const BodyDNAModal: React.FC<Props> = ({ dna, onSave, onClose }) => {
  const [step, setStep] = useState(1);
  const [localDNA, setLocalDNA] = useState<BodyDNA>(dna);

  // Correctly reference the shape type from the nested level1 interface
  const shapes: { id: NonNullable<BodyDNA['level1']>['shape']; label: string; icon: string }[] = [
    { id: 'hourglass', label: 'Hourglass', icon: '⏳' },
    { id: 'pear', label: 'Pear', icon: '🍐' },
    { id: 'rectangle', label: 'Rectangle', icon: '📏' },
    { id: 'apple', label: 'Apple', icon: '🍎' },
    { id: 'inverted-triangle', label: 'Inverted Triangle', icon: '▽' },
  ];

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      onSave(localDNA);
      onClose();
    }
  };

  const handleSkip = () => {
    if (step < 3) setStep(step + 1);
    else onClose();
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setLocalDNA({ 
          ...localDNA, 
          level3: { basePhoto: ev.target?.result as string } 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Body DNA <span className="text-gray-400 font-normal">({step}/3)</span></h2>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  if (step === 1) setLocalDNA({ ...localDNA, level1: undefined });
                  if (step === 2) setLocalDNA({ ...localDNA, level2: undefined });
                  if (step === 3) setLocalDNA({ ...localDNA, level3: undefined });
                }}
                className="text-xs font-bold uppercase tracking-widest text-red-500 hover:underline"
              >
                Clear
              </button>
              <button onClick={onClose} className="text-gray-400 hover:text-black">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>

          <div className="min-h-[320px]">
            {step === 1 && (
              <div className="space-y-6">
                <p className="text-gray-600">Basics for better sizing and fit estimation.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-gray-500">Height (cm)</label>
                    <input 
                      type="number" 
                      className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-black"
                      placeholder="170"
                      value={localDNA.level1?.heightCm || ''}
                      onChange={e => setLocalDNA({
                        ...localDNA, 
                        level1: { ...localDNA.level1!, heightCm: Number(e.target.value) }
                      })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-gray-500">Weight (kg)</label>
                    <input 
                      type="number" 
                      className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-black"
                      placeholder="65"
                      value={localDNA.level1?.weightKg || ''}
                      onChange={e => setLocalDNA({
                        ...localDNA, 
                        level1: { ...localDNA.level1!, weightKg: Number(e.target.value) }
                      })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Gender</label>
                    <div className="flex gap-2">
                        {(['male', 'female', 'non-binary'] as const).map(g => (
                            <button
                                key={g}
                                onClick={() => setLocalDNA({
                                  ...localDNA, 
                                  level1: { ...localDNA.level1!, gender: g }
                                })}
                                className={`flex-1 py-2 px-3 rounded-xl border-2 text-[10px] font-bold uppercase tracking-widest transition-all ${localDNA.level1?.gender === g ? 'border-black bg-gray-50' : 'border-transparent bg-gray-50 text-gray-400'}`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-gray-500">Body Shape</label>
                    <div className="grid grid-cols-5 gap-2">
                        {shapes.map(s => (
                            <button
                                key={s.id}
                                onClick={() => setLocalDNA({
                                  ...localDNA, 
                                  level1: { ...localDNA.level1!, shape: s.id }
                                })}
                                className={`flex flex-col items-center p-2 rounded-xl border-2 transition-all ${localDNA.level1?.shape === s.id ? 'border-black bg-gray-50' : 'border-transparent bg-gray-50'}`}
                            >
                                <span className="text-2xl">{s.icon}</span>
                                <span className="text-[10px] mt-1 text-center font-medium leading-tight">{s.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <p className="text-gray-600">Fine-tune measurements for precision.</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                    <span className="text-gray-500 font-medium">Preferred Size:</span>
                    <div className="flex gap-2">
                      {['XS', 'S', 'M', 'L', 'XL'].map(sz => (
                        <button 
                          key={sz}
                          onClick={() => setLocalDNA({
                            ...localDNA, 
                            level2: { ...localDNA.level2!, preferredSize: sz }
                          })}
                          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm transition-all ${localDNA.level2?.preferredSize === sz ? 'bg-black text-white' : 'bg-white text-gray-400 shadow-sm'}`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {(['bust', 'waist', 'hip'] as const).map((m) => (
                      <div key={m} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                        <span className="capitalize text-gray-700 font-medium">{m}</span>
                        <input 
                          type="number" 
                          placeholder="cm"
                          className="w-20 bg-white border-0 rounded-lg p-2 text-right focus:ring-1 focus:ring-black shadow-sm"
                          value={localDNA.level2?.[m] || ''}
                          onChange={e => setLocalDNA({
                            ...localDNA, 
                            level2: { ...localDNA.level2!, [m]: Number(e.target.value) }
                          })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <p className="text-gray-600">Upload a full-body photo for realistic virtual try-on.</p>
                <div className="aspect-[3/4] bg-gray-100 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer border-2 border-dashed border-gray-300">
                  {localDNA.level3?.basePhoto ? (
                    <>
                      <img src={localDNA.level3.basePhoto} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white font-medium">Change Photo</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md text-gray-400">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                      </div>
                      <p className="text-sm text-gray-500">Front view, simple background, fitted clothing recommended.</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-3">
            {step < 3 && <Button variant="ghost" className="flex-1" onClick={handleSkip}>Skip</Button>}
            <Button className={step < 3 ? "flex-[2]" : "w-full"} onClick={handleNext}>{step === 3 ? 'Save Profile' : 'Continue'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
