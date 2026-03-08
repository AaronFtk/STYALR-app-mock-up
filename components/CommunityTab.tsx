
import React, { useState } from 'react';
import { SectionHeader, Card } from './UI';
import { Product, User } from '../types';

interface Post {
  id: string;
  user: {
    name: string;
    handle: string;
    avatar: string;
    isFollowing: boolean;
  };
  image: string;
  caption: string;
  likes: number;
  isLiked: boolean;
  isSaved: boolean;
  products: {
    id: string;
    name: string;
    image: string;
    link: string;
    x: number;
    y: number;
  }[];
}

const DEMO_POSTS: Post[] = [
  {
    id: 'p1',
    user: { name: 'Sarah J.', handle: 'sarah_styles', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop', isFollowing: false },
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
    caption: 'Fall layers in the city. 🍂 #StylarAI #OOTD',
    likes: 124,
    isLiked: false,
    isSaved: false,
    products: [
      { id: 'pr1', name: 'Wool Blend Coat', image: 'https://picsum.photos/seed/coat/200/300', link: 'https://www.google.com', x: 50, y: 40 }
    ]
  },
  {
    id: 'p2',
    user: { name: 'Marcus L.', handle: 'marcus_fits', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop', isFollowing: true },
    image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=800&auto=format&fit=crop',
    caption: 'Minimalist weekend vibes.',
    likes: 89,
    isLiked: true,
    isSaved: true,
    products: [
      { id: 'pr2', name: 'Canvas Sneakers', image: 'https://picsum.photos/seed/shoes/200/300', link: 'https://www.google.com', x: 45, y: 85 }
    ]
  },
  {
    id: 'p3',
    user: { name: 'Elena R.', handle: 'elena_chic', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', isFollowing: false },
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop',
    caption: 'Testing the new Parisian Chic generator. Love the results!',
    likes: 210,
    isLiked: false,
    isSaved: false,
    products: [
      { id: 'pr3', name: 'Silk Scarf', image: 'https://picsum.photos/seed/scarf/200/300', link: 'https://www.google.com', x: 60, y: 30 }
    ]
  }
];

interface Props {
  user: User;
  onAddToWishlist: (item: any) => void;
  onToggleFollow: (handle: string) => void;
  initialSubPage: 'Liked' | 'Saved' | 'Following' | null;
}

export const CommunityTab: React.FC<Props> = ({ user, onAddToWishlist, onToggleFollow, initialSubPage }) => {
  const [posts, setPosts] = useState(DEMO_POSTS);
  const [activeSubPage, setActiveSubPage] = useState<'Liked' | 'Saved' | 'Following' | null>(initialSubPage);
  const [activeProduct, setActiveProduct] = useState<{ postId: string; productId: string } | null>(null);

  React.useEffect(() => {
    if (initialSubPage) {
      setActiveSubPage(initialSubPage);
    }
  }, [initialSubPage]);

  const toggleLike = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p));
  };

  const toggleSave = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, isSaved: !p.isSaved } : p));
  };

  if (activeSubPage) {
    if (activeSubPage === 'Following') {
      return (
        <div className="animate-in slide-in-from-right duration-300 min-h-full bg-white flex flex-col">
          <header className="p-6 border-b flex items-center gap-4 sticky top-0 bg-white z-20">
            <button onClick={() => setActiveSubPage(null)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="text-xl font-black uppercase tracking-widest">Following</h2>
          </header>
          <div className="flex-1 p-6 space-y-4 overflow-y-auto no-scrollbar pb-24">
            {posts.filter(p => user.followingIds.includes(p.user.handle)).map(post => (
              <div key={post.user.handle} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <img src={post.user.avatar} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{post.user.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium tracking-wide">@{post.user.handle}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onToggleFollow(post.user.handle)}
                  className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-white text-slate-400 rounded-full border border-slate-200 hover:bg-slate-50 transition-all"
                >
                  Unfollow
                </button>
              </div>
            ))}
            {posts.filter(p => user.followingIds.includes(p.user.handle)).length === 0 && (
              <div className="py-24 text-center text-slate-300 italic">You are not following anyone yet.</div>
            )}
          </div>
        </div>
      );
    }

    const filteredPosts = activeSubPage === 'Liked' ? posts.filter(p => p.isLiked) : 
                         posts.filter(p => p.isSaved);

    return (
      <div className="animate-in slide-in-from-right duration-300 min-h-full bg-white flex flex-col">
        <header className="p-6 border-b flex items-center gap-4 sticky top-0 bg-white z-20">
          <button onClick={() => setActiveSubPage(null)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-black uppercase tracking-widest">{activeSubPage}</h2>
        </header>
        <div className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar pb-24">
          {filteredPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              user={user}
              onLike={() => toggleLike(post.id)} 
              onSave={() => toggleSave(post.id)} 
              onFollow={() => onToggleFollow(post.user.handle)}
              onAddToWishlist={onAddToWishlist}
              activeProduct={activeProduct}
              setActiveProduct={setActiveProduct}
            />
          ))}
          {filteredPosts.length === 0 && (
            <div className="py-24 text-center text-slate-300 italic">No posts found here.</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700">
      <SectionHeader title="Community" subtitle="Inspiration from Stylar creators" />
      
      {/* Top Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {['Liked', 'Saved', 'Following'].map(filter => (
          <button 
            key={filter}
            onClick={() => setActiveSubPage(filter as any)}
            className="px-6 py-2 bg-slate-50 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 hover:text-indigo-600 transition-all"
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {posts.map(post => (
          <PostCard 
            key={post.id} 
            post={post} 
            user={user}
            onLike={() => toggleLike(post.id)} 
            onSave={() => toggleSave(post.id)} 
            onFollow={() => onToggleFollow(post.user.handle)}
            onAddToWishlist={onAddToWishlist}
            activeProduct={activeProduct}
            setActiveProduct={setActiveProduct}
          />
        ))}
      </div>
      
      <div className="pb-8 text-center">
        <button className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-colors">Load More Posts</button>
      </div>
    </div>
  );
};

const PostCard: React.FC<{ 
  post: Post; 
  user: User;
  onLike: () => void; 
  onSave: () => void; 
  onFollow: () => void;
  onAddToWishlist: (item: any) => void;
  activeProduct: { postId: string; productId: string } | null;
  setActiveProduct: (val: { postId: string; productId: string } | null) => void;
}> = ({ post, user, onLike, onSave, onFollow, onAddToWishlist, activeProduct, setActiveProduct }) => {
  const isFollowing = user.followingIds.includes(post.user.handle);

  return (
    <Card className="overflow-hidden border-0 shadow-lg shadow-slate-200/50">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={post.user.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-indigo-50" />
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">{post.user.name}</p>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">@{post.user.handle}</p>
          </div>
        </div>
        <button 
          onClick={onFollow}
          className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full transition-colors ${isFollowing ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </button>
      </div>
      
      <div className="aspect-[4/5] relative overflow-hidden">
        <img src={post.image} className="w-full h-full object-cover" />
        
        {/* Hotspots */}
        {post.products.map(prod => {
          const isInWishlist = user.wishlistIds.includes(prod.id);
          
          return (
            <div 
              key={prod.id} 
              className="absolute" 
              style={{ left: `${prod.x}%`, top: `${prod.y}%` }}
            >
              <button 
                onClick={() => setActiveProduct(activeProduct?.productId === prod.id ? null : { postId: post.id, productId: prod.id })}
                className="w-6 h-6 bg-white/80 backdrop-blur-md rounded-full shadow-xl flex items-center justify-center group animate-pulse"
              >
                <div className="w-2 h-2 bg-indigo-600 rounded-full group-hover:scale-150 transition-transform"></div>
              </button>

              {/* Product Card Overlay */}
              {activeProduct?.postId === post.id && activeProduct?.productId === prod.id && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-48 bg-white rounded-2xl shadow-2xl p-3 animate-in fade-in slide-in-from-bottom-2 duration-300 z-10">
                  <div className="aspect-square rounded-xl overflow-hidden mb-2">
                    <img src={prod.image} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 truncate">{prod.name}</p>
                  <div className="flex gap-2 mt-2">
                    <a href={prod.link} target="_blank" rel="noreferrer" className="flex-1 py-1.5 bg-slate-50 text-slate-900 text-[8px] font-black uppercase text-center rounded-lg border border-slate-100">Shop</a>
                    <button 
                      onClick={() => onAddToWishlist({ id: prod.id, primaryImage: prod.image, tags: [prod.name], category: 'Recommended', metadata: { brand: 'Community', price: null, link: prod.link } })}
                      className={`flex-1 py-1.5 text-[8px] font-black uppercase text-center rounded-lg transition-all ${isInWishlist ? 'bg-slate-100 text-slate-400' : 'bg-indigo-600 text-white'}`}
                    >
                      {isInWishlist ? 'Wishlist ✓' : 'Wishlist'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onLike} className={`flex items-center gap-1.5 transition-colors ${post.isLiked ? 'text-rose-500' : 'text-slate-400'}`}>
              <svg className={`w-6 h-6 ${post.isLiked ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              <span className="text-xs font-bold">{post.likes}</span>
            </button>
            <button className="text-slate-400 hover:text-indigo-600 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </button>
          </div>
          <button onClick={onSave} className={`transition-colors ${post.isSaved ? 'text-indigo-600' : 'text-slate-400'}`}>
            <svg className={`w-6 h-6 ${post.isSaved ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
          </button>
        </div>
        <p className="text-xs text-slate-600"><span className="font-bold text-slate-900 mr-2">@{post.user.handle}</span>{post.caption}</p>
      </div>
    </Card>
  );
};
