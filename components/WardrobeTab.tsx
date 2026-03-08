
import React, { useState } from 'react';
import { ClothingItem, User } from '../types';
import { SectionHeader } from './UI';

interface Props {
  wardrobe: ClothingItem[];
  user: User;
  onDelete: (id: string) => void;
  onUpdateItem: (item: ClothingItem) => void;
  onAddToWishlist: (item: ClothingItem) => void;
  onToggleFavourite: (id: string) => void;
}

const ItemDetailModal: React.FC<{ 
  item: ClothingItem; 
  user: User;
  onClose: () => void; 
  onDelete: (id: string) => void;
  onUpdate: (item: ClothingItem) => void;
  onAddToWishlist: (item: any) => void;
  onToggleFavourite: (id: string) => void;
}> = ({ item, user, onClose, onDelete, onUpdate, onAddToWishlist, onToggleFavourite }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [category, setCategory] = useState(item.category);
  const [tags, setTags] = useState(item.tags.join(', '));
  const [isSearching, setIsSearching] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const handleSave = () => {
    onUpdate({
      ...item,
      category: category as any,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean)
    });
    setIsEditing(false);
  };

  const handleSearchSimilar = async () => {
    setIsSearching(true);
    await new Promise(r => setTimeout(r, 1500));
    setRecommendations([
      { id: `rec_${item.id}_1`, name: "Premium Cotton Piece", img: "https://picsum.photos/seed/sim1/200/300", category: item.category, link: 'https://www.google.com' },
      { id: `rec_${item.id}_2`, name: "Designer Alternative", img: "https://picsum.photos/seed/sim2/200/300", category: item.category, link: 'https://www.google.com' },
      { id: `rec_${item.id}_3`, name: "Sustainable Choice", img: "https://picsum.photos/seed/sim3/200/300", category: item.category, link: 'https://www.google.com' },
    ]);
    setIsSearching(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="relative aspect-[3/4] bg-slate-100 overflow-hidden">
          <img src={item.primaryImage} className="w-full h-full object-cover scale-125 origin-center" />
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/40 transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto no-scrollbar">
          {!isEditing ? (
            <>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{item.category}</span>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {item.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-500 uppercase">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onToggleFavourite(item.id)} className={`p-2 rounded-full transition-all ${item.isFavourite ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400 hover:text-rose-500'}`}>
                    <svg className={`w-5 h-5 ${item.isFavourite ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </button>
                  <button onClick={() => setIsEditing(true)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-indigo-600 transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => onDelete(item.id)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-red-500 transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>

              <button 
                onClick={handleSearchSimilar}
                disabled={isSearching}
                className="w-full py-3 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isSearching ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    Similar Recommendations
                  </>
                )}
              </button>

              {recommendations.length > 0 && (
                <div className="space-y-3 pt-2 animate-in fade-in slide-in-from-top-4 duration-500">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recommended for you</p>
                  <div className="space-y-3">
                    {recommendations.map(rec => {
                      const isInWishlist = user.wishlistIds.includes(rec.id);
                      return (
                        <div key={rec.id} className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 group">
                          <img src={rec.img} className="w-16 h-20 rounded-xl object-cover" />
                          <div className="flex-1 flex flex-col justify-center">
                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">{rec.category}</p>
                            <p className="text-[11px] font-bold text-slate-900 truncate">{rec.name}</p>
                            <div className="flex gap-2 mt-2">
                              <a href={rec.link} target="_blank" rel="noreferrer" className="flex-1 py-1.5 bg-white text-slate-900 text-[8px] font-black uppercase text-center rounded-lg border border-slate-100">Shop</a>
                              <button 
                                onClick={() => onAddToWishlist({ id: rec.id, primaryImage: rec.img, tags: [rec.name], category: rec.category, metadata: { brand: 'Recommended', price: null, link: rec.link } })}
                                className={`flex-1 py-1.5 text-[8px] font-black uppercase text-center rounded-lg transition-all ${isInWishlist ? 'bg-slate-200 text-slate-400' : 'bg-indigo-600 text-white'}`}
                              >
                                {isInWishlist ? 'Wishlist ✓' : 'Wishlist'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category</label>
                <select 
                  value={category} 
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border-0 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-600"
                >
                  {["Top", "Bottom", "One-piece", "Outerwear", "Shoes", "Accessory", "Bag"].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  className="w-full bg-slate-50 border-0 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-indigo-600"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setIsEditing(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest">Cancel</button>
                <button onClick={handleSave} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest">Save</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const WardrobeTab: React.FC<Props> = ({ wardrobe, user, onDelete, onUpdateItem, onAddToWishlist, onToggleFavourite }) => {
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null);

  const categories = ["Favourite", "All", "Top", "Bottom", "One-piece", "Outerwear", "Shoes", "Accessory", "Bag"];
  const colors = [
    { name: 'Black', hex: '#000000' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Navy', hex: '#1E3A8A' },
    { name: 'Red', hex: '#B91C1C' },
    { name: 'Green', hex: '#15803D' },
    { name: 'Yellow', hex: '#F59E0B' },
    { name: 'Multi', hex: 'rainbow' }
  ];

  const filtered = wardrobe.filter(i => {
    const matchCat = activeCat === "All" ? true : (activeCat === "Favourite" ? i.isFavourite : i.category === activeCat);
    const matchSearch = i.tags.some(t => t?.toLowerCase().includes(search.toLowerCase())) || i.category?.toLowerCase().includes(search.toLowerCase());
    const matchColor = !activeColor ? true : (activeColor === 'rainbow' ? (i.colors?.length || 0) > 2 : i.colors?.some(c => c?.toLowerCase() === activeColor.toLowerCase()));
    return matchCat && matchSearch && matchColor;
  });

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <SectionHeader title="Wardrobe" />

      {/* Search & Filters */}
      <div className="space-y-6">
        <div className="relative">
            <input 
                type="text" 
                placeholder="Search tags, fabrics, colors..." 
                className="w-full bg-slate-50 border-0 rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-indigo-600"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {categories.map(cat => (
                <button 
                    key={cat} 
                    onClick={() => setActiveCat(cat)}
                    className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeCat === cat ? (cat === 'Favourite' ? 'bg-rose-500 text-white shadow-lg' : 'bg-indigo-600 text-white shadow-lg') : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                >
                    {cat}
                </button>
            ))}
        </div>

        <div className="flex gap-3 justify-center">
            {colors.map(c => (
                <button 
                  key={c.name} 
                  onClick={() => setActiveColor(activeColor === c.hex ? null : c.hex)}
                  className={`w-8 h-8 rounded-full border-2 shadow-md transition-all active:scale-90 ${activeColor === c.hex ? 'ring-2 ring-indigo-600 ring-offset-2' : 'border-white'}`} 
                  style={{ 
                    background: c.hex === 'rainbow' ? 'linear-gradient(to right, red, orange, yellow, green, blue, indigo, violet)' : c.hex,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                  title={c.name}
                ></button>
            ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4">
          {filtered.map(item => (
              <div 
                key={item.id} 
                onClick={() => setSelectedItem(item)}
                className="aspect-[3/4] bg-slate-50 rounded-[2rem] overflow-hidden relative group border border-slate-100 active:scale-95 transition-all cursor-pointer"
              >
                  <img src={item.primaryImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-4 left-4">
                      <span className="bg-white/80 backdrop-blur-md px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest text-slate-900 shadow-sm">{item.category}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-1">
                      {item.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md text-[7px] font-bold uppercase text-white">{tag}</span>
                      ))}
                      {item.tags.length > 2 && <span className="bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md text-[7px] font-bold uppercase text-white">+{item.tags.length - 2}</span>}
                  </div>
                  <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onToggleFavourite(item.id); }}
                      className={`p-2 backdrop-blur-md rounded-full transition-all ${item.isFavourite ? 'bg-rose-500 text-white' : 'bg-white/20 text-white hover:bg-rose-500'}`}
                    >
                      <svg className={`w-4 h-4 ${item.isFavourite ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                      className="p-2 bg-white/20 hover:bg-red-500 hover:text-white backdrop-blur-md rounded-full text-white transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
              </div>
          ))}
      </div>

      {selectedItem && (
        <ItemDetailModal 
          item={selectedItem} 
          user={user}
          onClose={() => setSelectedItem(null)} 
          onDelete={(id) => { onDelete(id); setSelectedItem(null); }}
          onUpdate={onUpdateItem}
          onAddToWishlist={onAddToWishlist}
          onToggleFavourite={onToggleFavourite}
        />
      )}

      {filtered.length === 0 && (
          <div className="py-24 text-center">
              <p className="text-slate-300 italic font-medium">No items found in your closet.</p>
          </div>
      )}
    </div>
  );
};
