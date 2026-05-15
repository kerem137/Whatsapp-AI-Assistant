'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Search,
    Plus,
    Edit2,
    Trash2,
    Filter,
    CheckCircle,
    XCircle,
    HelpCircle,
    Tag,
    Loader2
} from 'lucide-react';

interface FAQ {
    id: string;
    question: string;
    answer: string;
    category: string;
    keywords: string[];
    usage_count: number;
    is_active: boolean;
}

const categories = [
    { value: 'general', label: 'Genel', color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' },
    { value: 'shipping', label: 'Kargo & Teslimat', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { value: 'payment', label: 'Ödeme', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { value: 'return', label: 'İade & Değişim', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
    { value: 'product', label: 'Ürün Bilgisi', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
];

export default function FAQsPage() {
    const { business, accessToken } = useAuth();
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [error, setError] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        question: '',
        answer: '',
        category: 'general',
        keywords: '',
    });

    const fetchFaqs = useCallback(async () => {
        if (!business?.id) return;

        try {
            const response = await fetch(`/api/faqs?businessId=${business.id}`, {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            });

            if (response.ok) {
                const data = await response.json();
                setFaqs(data.data || []);
            }
        } catch (err) {
            console.error('Failed to fetch FAQs:', err);
        } finally {
            setIsLoading(false);
        }
    }, [business?.id, accessToken]);

    useEffect(() => {
        fetchFaqs();
        // Fallback safety timeout
        const timeout = setTimeout(() => setIsLoading(false), 5000);
        return () => clearTimeout(timeout);
    }, [fetchFaqs]);

    const filteredFaqs = faqs.filter(faq => {
        const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = !selectedCategory || faq.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleOpenModal = (faq?: FAQ) => {
        setError('');
        if (faq) {
            setEditingFaq(faq);
            setFormData({
                question: faq.question,
                answer: faq.answer,
                category: faq.category,
                keywords: faq.keywords.join(', '),
            });
        } else {
            setEditingFaq(null);
            setFormData({ question: '', answer: '', category: 'general', keywords: '' });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingFaq(null);
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!business?.id) return;

        setIsSubmitting(true);
        setError('');

        const keywords = formData.keywords.split(',').map(k => k.trim()).filter(k => k);

        try {
            const endpoint = '/api/faqs';
            const method = editingFaq ? 'PUT' : 'POST';
            const body = editingFaq
                ? { id: editingFaq.id, ...formData, keywords }
                : { businessId: business.id, ...formData, keywords };

            const response = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error?.message || 'İşlem başarısız');
            }

            await fetchFaqs();
            handleCloseModal();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Bir hata oluştu');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleActive = async (faq: FAQ) => {
        // Optimistic update
        const oldFaqs = [...faqs];
        setFaqs(faqs.map(f => f.id === faq.id ? { ...f, is_active: !f.is_active } : f));

        try {
            const response = await fetch('/api/faqs', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ id: faq.id, isActive: !faq.is_active }),
            });

            if (!response.ok) throw new Error();
        } catch (err) {
            console.error('Failed to toggle FAQ:', err);
            setFaqs(oldFaqs); // Revert
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bu SSS\'yi silmek istediğinizden emin misiniz?')) return;

        const oldFaqs = [...faqs];
        setFaqs(faqs.filter(f => f.id !== id));

        try {
            const response = await fetch(`/api/faqs?id=${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${accessToken}` },
            });

            if (!response.ok) throw new Error();
        } catch (err) {
            console.error('Failed to delete FAQ:', err);
            setFaqs(oldFaqs);
        }
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <Skeleton key={i} className="h-48 rounded-xl bg-zinc-900/50" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                        <HelpCircle className="w-8 h-8 text-emerald-500" />
                        Otomatik Yanıtlar (SSS)
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm max-w-xl">
                        Yapay zekanın müşterilerinize otomatik yanıt verebilmesi için sık sorulan soruları buraya ekleyin.
                    </p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Yeni Soru Ekle
                </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col lg:flex-row gap-4 items-center bg-zinc-900/40 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Sorularda veya cevaplarda ara..."
                        className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-800 rounded-lg text-white placeholder-zinc-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                    />
                </div>
                <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                    <Filter className="w-4 h-4 text-zinc-500 mr-1 hidden sm:block" />
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={cn("px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border",
                            !selectedCategory
                                ? "bg-white text-zinc-950 border-white"
                                : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white"
                        )}
                    >
                        Tümü
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.value}
                            onClick={() => setSelectedCategory(cat.value)}
                            className={cn("px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border",
                                selectedCategory === cat.value
                                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                    : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white"
                            )}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Filters Info */}
            <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
                <span>Toplam <strong className="text-white">{filteredFaqs.length}</strong> kayıt gösteriliyor</span>
                <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    Aktif sorular AI tarafından kullanılır
                </span>
            </div>

            {/* Grid Layout */}
            {filteredFaqs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredFaqs.map((faq) => {
                        const category = categories.find(c => c.value === faq.category);
                        return (
                            <div
                                key={faq.id}
                                className={cn("group flex flex-col justify-between bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/60 rounded-xl p-5 hover:border-zinc-700 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-900/5",
                                    !faq.is_active && "opacity-60 grayscale-[0.5]"
                                )}
                            >
                                <div>
                                    <div className="flex items-start justify-between mb-3">
                                        <span className={cn("text-[10px] font-medium px-2 py-1 rounded border", category?.color || "text-zinc-400 border-zinc-800")}>
                                            {category?.label}
                                        </span>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleOpenModal(faq)}
                                                className="p-1.5 text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                                                title="Düzenle"
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(faq.id)}
                                                className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                                title="Sil"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="font-semibold text-white mb-2 line-clamp-2 leading-relaxed h-[3.2em]">
                                        {faq.question}
                                    </h3>

                                    <div className="relative mb-4">
                                        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-zinc-800 rounded-full"></div>
                                        <p className="text-sm text-zinc-400 pl-3 line-clamp-3 leading-relaxed">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-white/5 mt-auto">
                                    {faq.keywords.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 h-[28px] overflow-hidden">
                                            {faq.keywords.slice(0, 3).map((k, i) => (
                                                <span key={i} className="text-[10px] bg-zinc-950 border border-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                    <Tag className="w-2.5 h-2.5 opacity-50" /> {k}
                                                </span>
                                            ))}
                                            {faq.keywords.length > 3 && (
                                                <span className="text-[10px] text-zinc-600 px-1">+{faq.keywords.length - 3}</span>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-zinc-500 font-medium">
                                            {faq.usage_count} kullanım
                                        </span>
                                        <button
                                            onClick={() => handleToggleActive(faq)}
                                            className={cn("flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border",
                                                faq.is_active
                                                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20"
                                                    : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-700"
                                            )}
                                        >
                                            {faq.is_active ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                            {faq.is_active ? 'Aktif' : 'Pasif'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <EmptyState onAdd={() => handleOpenModal()} hasSearch={!!searchQuery} />
            )}

            {/* Enhanced Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-zinc-900 w-full max-w-lg rounded-2xl border border-zinc-800 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 rounded-t-2xl">
                            <div>
                                <h2 className="text-lg font-semibold text-white">
                                    {editingFaq ? 'Soru Düzenle' : 'Yeni Soru Ekle'}
                                </h2>
                                <p className="text-xs text-zinc-500 mt-1">
                                    Müşterilerinizin sık sorduğu bir soruyu yapay zekaya öğretin.
                                </p>
                            </div>
                            <button onClick={handleCloseModal} className="text-zinc-500 hover:text-white bg-zinc-800 hover:bg-zinc-700 p-2 rounded-full transition-colors">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center gap-2">
                                    <XCircle className="w-4 h-4" /> {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-zinc-300 mb-2">Müşteri Ne Sorar?</label>
                                <input
                                    type="text"
                                    value={formData.question}
                                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                    required
                                    placeholder="Örn: Kargo kaç günde gelir?"
                                    className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-zinc-300 mb-2">Yapay Zeka Ne Cevap Vermeli?</label>
                                <textarea
                                    value={formData.answer}
                                    onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                                    required
                                    rows={4}
                                    placeholder="Örn: Siparişleriniz 1-3 iş günü içinde kargoya verilir..."
                                    className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-2">Kategori</label>
                                    <div className="relative">
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white appearance-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all cursor-pointer"
                                        >
                                            {categories.map(cat => (
                                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                                            ▼
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-2">Anahtar Kelimeler</label>
                                    <input
                                        type="text"
                                        value={formData.keywords}
                                        onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                                        placeholder="kargo, süre, teslimat"
                                        className="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all"
                                    />
                                </div>
                            </div>
                        </form>

                        <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 rounded-b-2xl flex gap-3">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-xl transition-colors text-sm"
                            >
                                Vazgeç
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                            >
                                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                {isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function EmptyState({ onAdd, hasSearch }: { onAdd: () => void, hasSearch: boolean }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-4 shadow-inner ring-1 ring-zinc-800">
                <Search className="w-8 h-8 text-zinc-600" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">
                {hasSearch ? 'Sonuç bulunamadı' : 'Listeniz henüz boş'}
            </h3>
            <p className="text-zinc-500 max-w-sm mb-6">
                {hasSearch
                    ? 'Aradığınız kriterlere uygun bir kayıt bulamadık. Lütfen farklı kelimeler deneyin.'
                    : 'Yapay zekanın müşterilerinize otomatik yanıt verebilmesi için ilk sık sorulan sorunuzu ekleyin.'}
            </p>
            {!hasSearch && (
                <button
                    onClick={onAdd}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-black font-semibold rounded-xl hover:bg-emerald-500 hover:text-white transition-all duration-300 shadow-xl"
                >
                    <Plus className="w-5 h-5" />
                    Hemen Başla
                </button>
            )}
        </div>
    );
}
