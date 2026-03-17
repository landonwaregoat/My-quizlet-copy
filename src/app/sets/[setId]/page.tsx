'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStudySets } from '@/hooks/useStudySets';
import { ModeNav } from '@/components/layout/ModeNav';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Flashcard, CardProgress } from '@/types';

function CardDot({ prog }: { prog: CardProgress | undefined }) {
  if (!prog || prog.correct + prog.incorrect === 0)
    return <span className="w-2 h-2 rounded-full bg-gray-300 inline-block" />;
  const isGood = prog.correct >= prog.incorrect;
  return <span className={`w-2 h-2 rounded-full inline-block ${isGood ? 'bg-green-500' : 'bg-red-400'}`} />;
}

interface CardRowProps {
  card: Flashcard;
  prog: CardProgress | undefined;
  setId: string;
  onUpdate: (field: 'term' | 'definition', value: string) => void;
  onDelete: () => void;
}

function CardRow({ card, prog, onUpdate, onDelete }: CardRowProps) {
  const [editing, setEditing] = useState(false);
  const [term, setTerm] = useState(card.term);
  const [definition, setDefinition] = useState(card.definition);

  function save() {
    if (term.trim() && definition.trim()) {
      onUpdate('term', term.trim());
      onUpdate('definition', definition.trim());
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="bg-white border border-indigo-300 rounded-xl p-4">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <Input placeholder="Term" value={term} onChange={(e) => setTerm(e.target.value)} />
          <Input placeholder="Definition" value={definition} onChange={(e) => setDefinition(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={save}>Save</Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 group hover:border-gray-300 transition-colors">
      <CardDot prog={prog} />
      <div className="flex-1 grid grid-cols-2 gap-4 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{card.term}</p>
        <p className="text-sm text-gray-600 truncate">{card.definition}</p>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-indigo-600 text-sm px-2 py-1">✎</button>
        <button onClick={onDelete} className="text-gray-400 hover:text-red-500 text-sm px-2 py-1">×</button>
      </div>
    </div>
  );
}

export default function SetDetailPage() {
  const { setId } = useParams<{ setId: string }>();
  const router = useRouter();
  const { sets, progress, updateSet, deleteSet, addCard, updateCard, deleteCard } = useStudySets();
  const set = sets.find((s) => s.id === setId);
  const prog = progress[setId];

  const [editingHeader, setEditingHeader] = useState(false);
  const [title, setTitle] = useState(set?.title ?? '');
  const [description, setDescription] = useState(set?.description ?? '');
  const [newTerm, setNewTerm] = useState('');
  const [newDefinition, setNewDefinition] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!set) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 mb-4">Set not found.</p>
        <Link href="/"><Button variant="secondary">Go home</Button></Link>
      </div>
    );
  }

  function saveHeader() {
    if (title.trim()) {
      updateSet(setId, { title: title.trim(), description: description.trim() });
    }
    setEditingHeader(false);
  }

  function handleDeleteSet() {
    deleteSet(setId);
    router.push('/');
  }

  function handleAddCard(e: React.FormEvent) {
    e.preventDefault();
    if (newTerm.trim() && newDefinition.trim()) {
      addCard(setId, newTerm.trim(), newDefinition.trim());
      setNewTerm('');
      setNewDefinition('');
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        {editingHeader ? (
          <div className="flex flex-col gap-3 mb-3">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={2} />
            <div className="flex gap-2">
              <Button size="sm" onClick={saveHeader}>Save</Button>
              <Button size="sm" variant="ghost" onClick={() => setEditingHeader(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{set.title}</h1>
              {set.description && <p className="text-gray-500 mt-1">{set.description}</p>}
              <p className="text-sm text-gray-400 mt-1">{set.cards.length} {set.cards.length === 1 ? 'term' : 'terms'}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="secondary" onClick={() => { setTitle(set.title); setDescription(set.description); setEditingHeader(true); }}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => setShowDeleteConfirm(true)}>Delete</Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete &quot;{set.title}&quot;?</h2>
            <p className="text-gray-500 text-sm mb-5">This will permanently delete the set and all its cards. This cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleDeleteSet}>Delete</Button>
              <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      <ModeNav setId={setId} />

      {/* Cards list */}
      <div className="flex flex-col gap-3">
        {set.cards.map((card) => (
          <CardRow
            key={card.id}
            card={card}
            prog={prog?.cards[card.id]}
            setId={setId}
            onUpdate={(field, value) => updateCard(setId, card.id, { [field]: value })}
            onDelete={() => deleteCard(setId, card.id)}
          />
        ))}

        {/* Add card form */}
        <form onSubmit={handleAddCard} className="bg-white border border-dashed border-gray-300 rounded-xl p-4">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Input
              placeholder="New term"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
            />
            <Input
              placeholder="New definition"
              value={newDefinition}
              onChange={(e) => setNewDefinition(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" disabled={!newTerm.trim() || !newDefinition.trim()}>
            + Add Card
          </Button>
        </form>
      </div>

      {/* Mode quick links */}
      {set.cards.length > 0 && (
        <div className="mt-8 flex gap-3 flex-wrap">
          <Link href={`/sets/${setId}/study`}><Button size="lg">Study Flashcards</Button></Link>
          {set.cards.length >= 4 && (
            <Link href={`/sets/${setId}/quiz`}><Button size="lg" variant="secondary">Take Quiz</Button></Link>
          )}
          {set.cards.length >= 2 && (
            <Link href={`/sets/${setId}/match`}><Button size="lg" variant="secondary">Match</Button></Link>
          )}
        </div>
      )}
    </div>
  );
}
