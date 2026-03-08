
import React, { useState, useEffect } from 'react';
import { Tab, User, ClothingItem, Outfit, Product } from './types';
import { INITIAL_USER, INITIAL_WARDROBE, DEMO_PRODUCTS } from './constants';
import { HomeTab } from './components/HomeTab';
import { WardrobeTab } from './components/WardrobeTab';
import { TryOnTab } from './components/TryOnTab';
import { CommunityTab } from './components/CommunityTab';
import { ProfileTab } from './components/ProfileTab';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [profileSubTab, setProfileSubTab] = useState<string | null>(null);
  const [communitySubPage, setCommunitySubPage] = useState<'Liked' | 'Saved' | 'Following' | null>(null);
  const [allowShopping, setAllowShopping] = useState(true);
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>(INITIAL_WARDROBE);
  const [activeOutfit, setActiveOutfit] = useState<Outfit | null>(null);

  // Lifted Try-On State for Persistence
  const [tryOnState, setTryOnState] = useState<{
    isGenerating: boolean;
    genStep: number;
    previewImage: string | null;
    prompt: string;
    selectedItems: Record<string, ClothingItem | ClothingItem[] | null>;
    recommendations: Record<string, Product | null>;
    autoSelectSlots: Record<string, boolean>;
  }>({
    isGenerating: false,
    genStep: 0,
    previewImage: null,
    prompt: "",
    selectedItems: {},
    recommendations: {},
    autoSelectSlots: {}
  });

  const handleSaveOutfit = (outfit: Outfit) => {
    setUser(prev => ({
      ...prev,
      savedOutfits: [outfit, ...prev.savedOutfits]
    }));
    setActiveTab(Tab.HOME);
  };

  const handleUpdateWardrobe = (items: ClothingItem[]) => {
    setWardrobe(prev => [...prev, ...items]);
  };

  const handleUpdateItem = (updatedItem: ClothingItem) => {
    setWardrobe(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const handleToggleFavourite = (id: string) => {
    setWardrobe(prev => prev.map(item => 
      item.id === id ? { ...item, isFavourite: !item.isFavourite } : item
    ));
  };

  const handleAddToWishlist = (item: ClothingItem | Product) => {
    setUser(prev => {
      const exists = prev.wishlistIds.includes(item.id);
      if (exists) {
        return {
          ...prev,
          wishlist: prev.wishlist.filter(i => i.id !== item.id),
          wishlistIds: prev.wishlistIds.filter(id => id !== item.id)
        };
      }
      return {
        ...prev,
        wishlist: [item, ...prev.wishlist],
        wishlistIds: [...prev.wishlistIds, item.id]
      };
    });
  };

  const handleRemoveFromWishlist = (id: string) => {
    setUser(prev => ({
      ...prev,
      wishlist: prev.wishlist.filter(i => i.id !== id),
      wishlistIds: prev.wishlistIds.filter(itemId => itemId !== id)
    }));
  };

  const handleToggleFollow = (handle: string) => {
    setUser(prev => {
      const isFollowing = prev.followingIds.includes(handle);
      if (isFollowing) {
        return { ...prev, followingIds: prev.followingIds.filter(h => h !== handle) };
      }
      return { ...prev, followingIds: [...prev.followingIds, handle] };
    });
  };

  const handleDeleteOutfit = (id: string) => {
    setUser(prev => ({
      ...prev,
      savedOutfits: prev.savedOutfits.filter(o => o.id !== id)
    }));
  };

  const loadOutfitInTryOn = (outfit: Outfit) => {
    setActiveOutfit(outfit);
    setTryOnState(prev => ({
      ...prev,
      previewImage: outfit.previewImage,
      prompt: outfit.notes
    }));
    setActiveTab(Tab.TRYON);
  };

  const navigateToProfileTab = (subTab: string | null) => {
    setProfileSubTab(subTab);
    setActiveTab(Tab.PROFILE);
  };

  return (
    <div className="max-w-3xl mx-auto min-h-screen bg-white shadow-2xl flex flex-col relative overflow-hidden text-slate-900">
      
      {/* Dynamic Tab Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {activeTab === Tab.HOME && (
          <HomeTab 
            user={user} 
            wardrobe={wardrobe} 
            onLoadOutfit={loadOutfitInTryOn} 
            onItemsAdded={handleUpdateWardrobe}
            onUpdateUser={setUser}
            onNavigate={setActiveTab}
            onNavigateProfile={navigateToProfileTab}
          />
        )}
        {activeTab === Tab.WARDROBE && (
          <WardrobeTab 
            wardrobe={wardrobe} 
            user={user}
            onDelete={(id) => setWardrobe(prev => prev.filter(i => i.id !== id))}
            onUpdateItem={handleUpdateItem}
            onAddToWishlist={handleAddToWishlist}
            onToggleFavourite={handleToggleFavourite}
          />
        )}
        {activeTab === Tab.TRYON && (
          <TryOnTab 
            user={user} 
            wardrobe={wardrobe} 
            initialOutfit={activeOutfit}
            onSave={handleSaveOutfit}
            onNavigateProfile={navigateToProfileTab}
            tryOnState={tryOnState}
            setTryOnState={setTryOnState}
            onAddToWishlist={handleAddToWishlist}
            allowShopping={allowShopping}
            setAllowShopping={setAllowShopping}
          />
        )}
        {activeTab === Tab.COMMUNITY && (
          <CommunityTab 
            user={user}
            onAddToWishlist={handleAddToWishlist} 
            onToggleFollow={handleToggleFollow}
            initialSubPage={communitySubPage}
          />
        )}
        {activeTab === Tab.PROFILE && (
          <ProfileTab 
            user={user} 
            wardrobe={wardrobe} 
            initialSubTab={profileSubTab} 
            onLoadOutfit={loadOutfitInTryOn}
            onDeleteOutfit={handleDeleteOutfit}
            onRemoveFromWishlist={handleRemoveFromWishlist}
            onNavigateCommunity={(sub) => {
              setCommunitySubPage(sub as any);
              setActiveTab(Tab.COMMUNITY);
            }}
            onNavigateProfile={setProfileSubTab}
          />
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-3xl mx-auto z-40 px-6 pb-6 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-xl border border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-full h-16 flex items-center justify-between px-4 pointer-events-auto">
          <NavBtn active={activeTab === Tab.HOME} onClick={() => setActiveTab(Tab.HOME)} icon={<HomeIcon />} label="Home" />
          <NavBtn active={activeTab === Tab.WARDROBE} onClick={() => setActiveTab(Tab.WARDROBE)} icon={<WardrobeIcon />} label="Wardrobe" />
          
          <button 
            onClick={() => { setActiveOutfit(null); setActiveTab(Tab.TRYON); }}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 -mt-8 ${activeTab === Tab.TRYON ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600 border border-slate-100'}`}
          >
            <TryOnIcon />
          </button>

          <NavBtn active={activeTab === Tab.COMMUNITY} onClick={() => { setCommunitySubPage(null); setActiveTab(Tab.COMMUNITY); }} icon={<CommunityIcon />} label="Feed" />
          <NavBtn active={activeTab === Tab.PROFILE} onClick={() => { setProfileSubTab(null); setActiveTab(Tab.PROFILE); }} icon={<ProfileIcon />} label="Me" />
        </div>
      </nav>
    </div>
  );
};

const NavBtn: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 transition-all ${active ? 'text-indigo-600 scale-105' : 'text-slate-400'}`}>
    <span className="w-6 h-6">{icon}</span>
    <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
  </button>
);

// SVG Icons
const HomeIcon = () => <svg fill="currentColor" viewBox="0 0 24 24"><path d="M12,2L4.5,8.4C4.2,8.7,4,9.1,4,9.5V19c0,1.1,0.9,2,2,2h4v-6h4v6h4c1.1,0,2-0.9,2-2V9.5c0-0.4-0.2-0.8-0.5-1.1L12,2z"/></svg>;
const WardrobeIcon = () => <svg fill="currentColor" viewBox="0 0 24 24"><path d="M19,10c-0.6,0-1,0.4-1,1v8c0,0.6-0.4,1-1,1H7c-0.6,0-1-0.4-1-1v-8c0-0.6-0.4-1-1-1s-1,0.4-1,1v8c0,1.7,1.3,3,3,3h10c1.7,0,3-1.3,3-3v-8C20,10.4,19.6,10,19,10z M12,2C8.7,2,6,4.7,6,8c0,0.6,0.4,1,1,1s1-0.4,1-1c0-2.2,1.8-4,4-4s4,1.8,4,4c0,0.6,0.4,1,1,1s1-0.4,1-1C18,4.7,15.3,2,12,2z"/></svg>;
const TryOnIcon = () => <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
const CommunityIcon = () => <svg fill="currentColor" viewBox="0 0 24 24"><path d="M12,2C6.5,2,2,6.5,2,12s4.5,10,10,10s10-4.5,10-10S17.5,2,12,2z M12,20c-4.4,0-8-3.6-8-8s3.6-8,8-8s8,3.6,8,8S16.4,20,12,20z M12,6c-1.7,0-3,1.3-3,3s1.3,3,3,3s3-1.3,3-3S13.7,6,12,6z M12,14c-2.7,0-8,1.3-8,4v1h16v-1C20,15.3,14.7,14,12,14z"/></svg>;
const ProfileIcon = () => <svg fill="currentColor" viewBox="0 0 24 24"><path d="M12,12c2.2,0,4-1.8,4-4s-1.8-4-4-4S8,5.8,8,8S9.8,12,12,12z M12,14c-2.7,0-8,1.3-8,4v2h16v-2C20,15.3,14.7,14,12,14z"/></svg>;

export default App;
