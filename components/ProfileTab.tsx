
import React, { useState } from 'react';
import { User, ClothingItem, Tab, Outfit } from '../types';
import { SectionHeader, Card } from './UI';

interface Props {
  user: User;
  wardrobe: ClothingItem[];
  initialSubTab?: string | null;
  onLoadOutfit: (outfit: Outfit) => void;
  onDeleteOutfit: (id: string) => void;
  onRemoveFromWishlist: (id: string) => void;
  onNavigateCommunity: (sub: string) => void;
  onNavigateProfile: (sub: string | null) => void;
}

type ProfileMenuKey = 'Profile Info' | 'My Outfits' | 'Wishlist' | 'Settings' | 'Account' | 'Logout';

const MENU_ITEMS: { key: ProfileMenuKey; icon: React.ReactNode }[] = [
  { key: 'Profile Info', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
  { key: 'Settings', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
  { key: 'Account', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg> },
];

export const ProfileTab: React.FC<Props> = ({ user, wardrobe, initialSubTab, onLoadOutfit, onDeleteOutfit, onRemoveFromWishlist, onNavigateCommunity, onNavigateProfile }) => {
  const [outfitSearch, setOutfitSearch] = useState("");
  const [wishlistCat, setWishlistCat] = useState("All");

  const categories = ["All", "Top", "Bottom", "One-piece", "Outerwear", "Shoes", "Accessory", "Bag", "Recommended"];

  const stats = [
    { label: 'Outfits', value: user.savedOutfits.length, key: 'My Outfits' },
    { label: 'Wishlist', value: user.wishlist.length, key: 'Wishlist' },
    { label: 'Following', value: user.followingIds.length, key: 'Following' }
  ];

  const handleStatClick = (key: string) => {
    if (key === 'Following') {
      onNavigateCommunity('Following');
    } else {
      onNavigateProfile(key);
    }
  };

  if (initialSubTab) {
    return (
      <div className="animate-in slide-in-from-right duration-300 min-h-full bg-white flex flex-col">
        <header className="p-6 border-b flex items-center gap-4 sticky top-0 bg-white z-20">
          <button onClick={() => onNavigateProfile(null)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-black uppercase tracking-widest">{initialSubTab}</h2>
        </header>

        <div className="flex-1 p-6 overflow-y-auto no-scrollbar pb-24">
          {initialSubTab === 'Profile Info' && (
            <div className="space-y-4">
              <SectionHeader title="Account Details" />
              <div className="space-y-3">
                <DetailItem label="Display Name" value={user.displayName} />
                <DetailItem label="Email" value="alex.chen@example.com" />
                <DetailItem label="Location" value="Milan, Italy" />
                <DetailItem label="Style Profile" value="Minimalist, Contemporary" />
              </div>
            </div>
          )}

          {initialSubTab === 'My Outfits' && (
            <div className="space-y-6">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search outfits..." 
                  className="w-full bg-slate-50 border-0 rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-indigo-600"
                  value={outfitSearch}
                  onChange={e => setOutfitSearch(e.target.value)}
                />
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {user.savedOutfits.filter(o => o.name?.toLowerCase().includes(outfitSearch.toLowerCase())).map(o => (
                  <div key={o.id} className="group relative aspect-[3/4] rounded-3xl overflow-hidden shadow-md border border-slate-100">
                    <img src={o.previewImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 gap-2">
                      <button onClick={() => onLoadOutfit(o)} className="w-full py-2 bg-white text-black text-[10px] font-black uppercase rounded-xl">Try On</button>
                      <button onClick={() => onDeleteOutfit(o.id)} className="w-full py-2 bg-red-500 text-white text-[10px] font-black uppercase rounded-xl">Delete</button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
                      <p className="text-white text-[10px] font-black uppercase tracking-widest truncate">{o.name}</p>
                    </div>
                  </div>
                ))}
                {user.savedOutfits.length === 0 && (
                  <div className="col-span-2 py-24 text-center text-slate-300 italic">No outfits saved yet.</div>
                )}
              </div>
            </div>
          )}

          {initialSubTab === 'Wishlist' && (
            <div className="space-y-6">
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {categories.map(cat => (
                  <button 
                    key={cat} 
                    onClick={() => setWishlistCat(cat)}
                    className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${wishlistCat === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {user.wishlist.map(item => {
                  const category = item.category || 'Recommended';
                  const name = 'tags' in item ? item.tags[0] : item.shortDesc;
                  const image = 'primaryImage' in item ? item.primaryImage : item.thumbnail;
                  const link = 'metadata' in item ? item.metadata.link : item.externalLink;
                  
                  if (wishlistCat !== 'All' && category !== wishlistCat) return null;

                  return (
                    <div key={item.id} className="flex gap-4 p-4 bg-slate-50 rounded-[2rem] border border-slate-100 group">
                      <div className="w-20 h-24 rounded-2xl overflow-hidden shrink-0">
                        <img src={image} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{category}</p>
                        <p className="text-sm font-bold text-slate-900 mt-1">{name || 'Wishlist Item'}</p>
                        <div className="flex gap-3 mt-3">
                          <a href={link || "https://www.google.com"} target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase tracking-widest text-indigo-600 underline">Shop Now</a>
                          <button onClick={() => onRemoveFromWishlist(item.id)} className="text-[10px] font-black uppercase tracking-widest text-red-500 underline">Remove</button>
                        </div>
                      </div>
                    </div>
                  );
                }).filter(Boolean)}
                {user.wishlist.length === 0 && (
                  <div className="py-24 text-center text-slate-300 italic">Your wishlist is empty.</div>
                )}
              </div>
            </div>
          )}

          {['Settings', 'Account', 'Logout'].includes(initialSubTab) && (
            <div className="py-24 text-center text-slate-300 italic font-medium">
              Section content for {initialSubTab} coming soon in prototype.
              {initialSubTab === 'Logout' && (
                <div className="mt-8">
                  <button className="px-8 py-3 bg-red-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-red-100 active:scale-95 transition-all">Log Out</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const MENU_ITEMS_WITH_LOGOUT: { key: ProfileMenuKey; icon: React.ReactNode; color?: string }[] = [
    ...MENU_ITEMS,
    { key: 'Logout', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>, color: 'text-red-500' }
  ];

  return (
    <div className="animate-in fade-in duration-700 pb-24">
      <header className="bg-gradient-to-br from-indigo-600 to-indigo-900 px-6 pt-12 pb-16 text-white text-center">
        <div className="relative inline-block mb-4">
          <div className="w-24 h-24 rounded-[2.5rem] overflow-hidden border-4 border-white/20 shadow-2xl mx-auto">
            <img src={user.avatar} className="w-full h-full object-cover" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-indigo-600/10">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          </div>
        </div>
        <h2 className="text-2xl font-black serif italic">{user.displayName}</h2>
        <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-1">Fashion Enthusiast · Milan</p>
      </header>

      <div className="px-6 -mt-8 relative z-10 space-y-6">
        <Card className="p-6 grid grid-cols-3 gap-4 text-center border-0 shadow-xl shadow-indigo-900/5">
          {stats.map(s => (
            <button 
              key={s.label} 
              onClick={() => handleStatClick(s.key)}
              className="hover:bg-slate-50 rounded-xl p-2 transition-colors"
            >
              <p className="text-lg font-black text-slate-900 leading-tight">{s.value}</p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{s.label}</p>
            </button>
          ))}
        </Card>

        <div className="space-y-2">
          {MENU_ITEMS_WITH_LOGOUT.map(item => (
            <button 
              key={item.key}
              onClick={() => onNavigateProfile(item.key)}
              className="w-full flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 ${item.color ? 'bg-red-50 ' + item.color : 'bg-indigo-50 text-indigo-600'} rounded-xl flex items-center justify-center`}>
                  {item.icon}
                </div>
                <span className={`text-sm font-black uppercase tracking-widest ${item.color ? item.color : 'text-slate-700'}`}>{item.key}</span>
              </div>
              <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center border border-slate-100">
    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</span>
    <span className="text-sm font-bold text-slate-900">{value}</span>
  </div>
);
