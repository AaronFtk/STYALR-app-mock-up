
import React, { useState } from 'react';
import { User, ClothingItem, Outfit, Tab } from '../types';
import { Button, Card, SectionHeader } from './UI';
import { UploadModal } from './UploadModal';
import { BodyDNAModal } from './BodyDNAModal';
import { Logo } from './Logo';

interface Props {
  user: User;
  wardrobe: ClothingItem[];
  onLoadOutfit: (outfit: Outfit) => void;
  onItemsAdded: (items: ClothingItem[]) => void;
  onUpdateUser: (user: User) => void;
  onNavigate: (tab: Tab) => void;
  onNavigateProfile: (subTab: string) => void;
}

export const HomeTab: React.FC<Props> = ({ user, wardrobe, onLoadOutfit, onItemsAdded, onUpdateUser, onNavigate, onNavigateProfile }) => {
  const [showUpload, setShowUpload] = useState(false);
  const [showDNA, setShowDNA] = useState(false);

  const getDNAStatus = () => {
    const l1 = !!user.bodyDNA.level1;
    const l2 = !!user.bodyDNA.level2;
    const l3 = !!user.bodyDNA.level3;
    
    if (!l1 && !l2 && !l3) {
      return {
        title: "Incomplete",
        subtitle: "Complete customised body DNA for photorealistic try-on results."
      };
    }

    const completedLevels = [];
    if (l1) completedLevels.push("1");
    if (l2) completedLevels.push("2");
    if (l3) completedLevels.push("3");

    const missingLevels = [];
    if (!l1) missingLevels.push("1");
    if (!l2) missingLevels.push("2");
    if (!l3) missingLevels.push("3");

    if (completedLevels.length === 3) {
      return {
        title: "Body DNA Complete",
        subtitle: "Your profile is optimized for high-fidelity rendering."
      };
    }

    const title = `Level ${completedLevels.join(' & ')} Complete`;
    const subtitle = missingLevels.length > 0 
      ? `Complete Level ${missingLevels.join(' & ')} for photorealistic try-on results.`
      : "Your profile is optimized for high-fidelity rendering.";

    return { title, subtitle };
  };

  const dnaStatus = getDNAStatus();

  return (
    <div className="animate-in fade-in duration-700">
      {/* Header */}
      <header className="bg-white px-6 pt-12 pb-24 text-slate-900 relative rounded-b-[3rem] shadow-sm mb-4">
        <div className="flex justify-between items-start mb-8">
          <div className="flex flex-col gap-6">
            <Logo className="w-28 h-auto" />
            <div>
              <h1 className="text-3xl font-black serif italic tracking-tighter">Bonjour, {user.displayName.split(' ')[0]}</h1>
              <p className="text-slate-500 text-sm">Paris, 18°C · Mixed Cloud</p>
            </div>
          </div>
          <button className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-100 shadow-md">
            <img src={user.avatar} className="w-full h-full object-cover" />
          </button>
        </div>

        {/* Search Icon Placeholder */}
        <div className="absolute top-12 right-20">
            <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
      </header>

      <main className="px-6 -mt-16 space-y-8 relative z-10">
        {/* Large Upload Entry */}
        <div 
          onClick={() => setShowUpload(true)}
          className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-indigo-900/10 flex flex-col items-center justify-center space-y-4 border border-indigo-50 active:scale-95 transition-all cursor-pointer"
        >
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-black uppercase tracking-widest">Upload Clothes</h3>
            <p className="text-xs text-slate-400 mt-1">AI-powered wardrobe digitization</p>
          </div>
        </div>

        {/* Recent Creations -> My Outfits */}
        <section>
          <SectionHeader 
            title="My Outfits" 
            action={<button onClick={() => onNavigateProfile('My Outfits')} className="text-[10px] font-black uppercase tracking-widest text-indigo-600">View All</button>} 
          />
          <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-6 px-6">
            {user.savedOutfits.map(outfit => (
              <div 
                key={outfit.id} 
                onClick={() => onLoadOutfit(outfit)}
                className="min-w-[180px] aspect-[3/4] rounded-[2rem] overflow-hidden relative shadow-lg active:scale-95 transition-transform"
              >
                <img src={outfit.previewImage} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
                  <p className="text-white text-xs font-bold leading-tight">{outfit.name || outfit.notes || 'Modern Look'}</p>
                </div>
              </div>
            ))}
            {user.savedOutfits.length === 0 && (
              <div className="w-full h-32 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 italic text-sm">
                No saved looks yet.
              </div>
            )}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="grid grid-cols-3 gap-3">
          <QuickActionBtn label="Outfit Ideas" icon="✨" onClick={() => onNavigate(Tab.TRYON)} />
          <QuickActionBtn label="Community" icon="🌎" onClick={() => onNavigate(Tab.COMMUNITY)} />
          <QuickActionBtn label="Wardrobe" icon="👔" onClick={() => onNavigate(Tab.WARDROBE)} />
        </section>

        {/* Body DNA Progress */}
        <section>
           <SectionHeader title="Your Body DNA" />
           <Card className="p-6 bg-slate-900 text-white relative overflow-hidden">
             <div className="relative z-10 flex justify-between items-center">
                <div>
                   <p className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-1">{dnaStatus.title}</p>
                   <h4 className="text-lg font-black serif italic">Analysis Required</h4>
                   <p className="text-[10px] text-slate-400 mt-1 max-w-[150px]">{dnaStatus.subtitle}</p>
                </div>
                <Button 
                  onClick={() => setShowDNA(true)} 
                  className="bg-black hover:bg-black border-white/20 text-white py-2 px-4 text-xs"
                >
                  Change
                </Button>
             </div>
             <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
           </Card>
        </section>
      </main>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onConfirm={onItemsAdded} />}
      {showDNA && <BodyDNAModal dna={user.bodyDNA} onClose={() => setShowDNA(false)} onSave={dna => onUpdateUser({...user, bodyDNA: dna})} />}
    </div>
  );
};

const QuickActionBtn: React.FC<{ label: string; icon: string; onClick?: () => void }> = ({ label, icon, onClick }) => (
  <button onClick={onClick} className="bg-slate-50 p-4 rounded-3xl flex flex-col items-center justify-center gap-2 border border-slate-100 active:bg-indigo-50 active:scale-95 transition-all">
    <span className="text-xl">{icon}</span>
    <span className="text-[9px] font-black uppercase tracking-tighter text-slate-500">{label}</span>
  </button>
);
