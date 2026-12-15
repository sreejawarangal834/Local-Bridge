'use client';

import { useState } from 'react';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  useWorkerProfile,
  useAddPortfolioItem,
  useDeletePortfolioItem,
  useUploadImage,
  toErrorMessage,
} from '@/lib/auth';
import type { PortfolioItem } from '@/lib/types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export default function PortfolioPage() {
  const { data: profileData } = useWorkerProfile();
  const addItem = useAddPortfolioItem();
  const deleteItem = useDeletePortfolioItem();
  const uploadImage = useUploadImage();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [completedAt, setCompletedAt] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const items: PortfolioItem[] = profileData?.portfolioItems ?? [];

  const handleImageFile = async (file: File) => {
    const result = await uploadImage.mutateAsync(file);
    setUploadedUrl(result.url);
    setUploadNote(result.storage === 'local-dev' ? result.note : null);
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!title.trim()) { setFormError('Enter a title for this portfolio item.'); return; }
    try {
      await addItem.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        category: category.trim() || undefined,
        completedAt: completedAt || undefined,
        imageUrl: uploadedUrl ?? undefined,
      });
      setTitle(''); setDescription(''); setCategory(''); setCompletedAt(''); setUploadedUrl(null); setUploadNote(null);
      setShowForm(false);
    } catch (error) {
      setFormError(toErrorMessage(error, 'Could not add portfolio item.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-navy">Portfolio</h1>
        <Button size="sm" onClick={() => setShowForm((p) => !p)}>
          <Plus className="h-4 w-4" aria-hidden />
          Add item
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle>Add portfolio item</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="pf-title" className="sm:col-span-2">
              <Input id="pf-title" placeholder="e.g. 3BHK full wiring" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Category" htmlFor="pf-category" optional>
              <Input id="pf-category" placeholder="e.g. Residential electrical installation" value={category} onChange={(e) => setCategory(e.target.value)} />
            </Field>
            <Field label="Completed date" htmlFor="pf-date" optional>
              <Input id="pf-date" type="date" value={completedAt} onChange={(e) => setCompletedAt(e.target.value)} />
            </Field>
            <Field label="Description" htmlFor="pf-desc" optional className="sm:col-span-2">
              <textarea id="pf-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the work you completed…" className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25" />
            </Field>
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-sm font-medium text-navy">
                Work photo <span className="text-xs font-normal text-ink-muted">(optional)</span>
              </label>
              <label htmlFor="pf-image" className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-navy-faint">
                <ImageIcon className="h-4 w-4" aria-hidden />
                {uploadImage.isPending ? 'Uploading…' : 'Choose photo'}
              </label>
              <input id="pf-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageFile(f); }} />
              {uploadedUrl && (
                <div className="space-y-1">
                  <img src={`${API_BASE}${uploadedUrl}`} alt="Preview" className="h-24 w-24 rounded-xl border border-line object-cover" />
                  {uploadNote && <p className="text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl">{uploadNote}</p>}
                </div>
              )}
            </div>
            {formError && <p className="sm:col-span-2 text-sm text-red-600" role="alert">{formError}</p>}
            <div className="sm:col-span-2 flex gap-2">
              <Button onClick={() => void handleSubmit()} loading={addItem.isPending}>Save item</Button>
              <Button variant="ghost" type="button" onClick={() => { setShowForm(false); setFormError(null); }}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {items.length === 0 && !showForm ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-ink-muted/50" aria-hidden />
          <p className="mt-3 text-sm font-medium text-navy">No portfolio items yet</p>
          <p className="mt-1 text-sm text-ink-muted">Add photos of your completed work to showcase your skills to employers.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id}>
              {item.imageUrl && (
                <div className="h-40 overflow-hidden rounded-t-2xl bg-navy-faint">
                  <img src={`${API_BASE}${item.imageUrl}`} alt={item.title} className="h-full w-full object-cover" />
                </div>
              )}
              <CardContent className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-navy">{item.title}</p>
                  <button type="button" onClick={() => void deleteItem.mutateAsync(item.id)} className="shrink-0 rounded-lg p-1 text-ink-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {item.category && <Badge tone="neutral">{item.category}</Badge>}
                {item.description && <p className="text-xs text-ink-muted leading-relaxed">{item.description}</p>}
                {item.completedAt && <p className="text-xs text-ink-muted">{new Date(item.completedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
