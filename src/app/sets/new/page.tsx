'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStudySets } from '@/hooks/useStudySets';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

interface CardRow {
  id: string;
  term: string;
  definition: string;
}

export default function NewSetPage() {
  const router = useRouter();
  const { createSet } = useStudySets();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cards, setCards] = useState<CardRow[]>([
    { id: '1', term: '', definition: '' },
    { id: '2', term: '', definition: '' },
  ]);

  function addCard() {
    setCards((prev) => [...prev, { id: Date.now().toString(), term: '', definition: '' }]);
  }

  function updateCard(id: string, field: 'term' | 'definition', value: string) {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  }

  function removeCard(id: string) {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const validCards = cards.filter((c) => c.term.trim() && c.definition.trim());
    const newSet = createSet(title.trim(), description.trim(), validCards);
    router.push(`/sets/${newSet.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create a new set</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          id="title"
          label="Title"
          placeholder="e.g. Spanish Vocabulary Chapter 1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <Textarea
          id="description"
          label="Description (optional)"
          placeholder="What is this set about?"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-gray-700">Cards</h2>
          {cards.map((card, idx) => (
            <div key={card.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-400">{idx + 1}</span>
                {cards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCard(card.id)}
                    className="text-gray-400 hover:text-red-500 text-lg leading-none"
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Term"
                  value={card.term}
                  onChange={(e) => updateCard(card.id, 'term', e.target.value)}
                />
                <Input
                  placeholder="Definition"
                  value={card.definition}
                  onChange={(e) => updateCard(card.id, 'definition', e.target.value)}
                />
              </div>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={addCard}>
            + Add Card
          </Button>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" size="lg" disabled={!title.trim()}>
            Create Set
          </Button>
          <Button type="button" variant="secondary" size="lg" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
