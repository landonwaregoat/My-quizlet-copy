import { useState, useCallback, useEffect } from 'react';
import { Flashcard, MatchTile } from '@/types';
import { generateId } from '@/lib/generateId';

interface MatchSessionState {
  tiles: MatchTile[];
  selected: string | null;
  matched: Set<string>;
  mistakes: number;
  startTime: number;
  endTime: number | null;
}

function buildTiles(cards: Flashcard[]): MatchTile[] {
  const tiles: MatchTile[] = [];
  for (const card of cards) {
    tiles.push({ id: generateId(), cardId: card.id, type: 'term', content: card.term, status: 'idle' });
    tiles.push({ id: generateId(), cardId: card.id, type: 'definition', content: card.definition, status: 'idle' });
  }
  return tiles.sort(() => Math.random() - 0.5);
}

export function useMatchSession(cards: Flashcard[]) {
  const capped = cards.slice(0, 6);

  const [state, setState] = useState<MatchSessionState>(() => ({
    tiles: buildTiles(capped),
    selected: null,
    matched: new Set<string>(),
    mistakes: 0,
    startTime: Date.now(),
    endTime: null,
  }));

  const finished = state.endTime !== null;
  const elapsed = state.endTime !== null ? Math.round((state.endTime - state.startTime) / 1000) : null;

  const selectTile = useCallback((tileId: string) => {
    if (state.endTime !== null) return;

    setState((s) => {
      const tile = s.tiles.find((t) => t.id === tileId);
      if (!tile || tile.status === 'matched') return s;

      // Deselect if clicking selected tile
      if (s.selected === tileId) {
        return {
          ...s,
          selected: null,
          tiles: s.tiles.map((t) => (t.id === tileId ? { ...t, status: 'idle' } : t)),
        };
      }

      // First selection
      if (s.selected === null) {
        return {
          ...s,
          selected: tileId,
          tiles: s.tiles.map((t) => (t.id === tileId ? { ...t, status: 'selected' } : t)),
        };
      }

      // Second selection — check match
      const firstTile = s.tiles.find((t) => t.id === s.selected)!;
      const isMatch = firstTile.cardId === tile.cardId && firstTile.type !== tile.type;

      if (isMatch) {
        const newMatched = new Set(s.matched);
        newMatched.add(firstTile.id);
        newMatched.add(tile.id);
        const isComplete = newMatched.size === s.tiles.length;
        return {
          ...s,
          selected: null,
          matched: newMatched,
          tiles: s.tiles.map((t) =>
            t.id === firstTile.id || t.id === tile.id ? { ...t, status: 'matched' } : t
          ),
          endTime: isComplete ? Date.now() : null,
        };
      } else {
        // No match — flash error
        return {
          ...s,
          selected: null,
          mistakes: s.mistakes + 1,
          tiles: s.tiles.map((t) =>
            t.id === firstTile.id || t.id === tile.id ? { ...t, status: 'error' } : t
          ),
        };
      }
    });
  }, [state.endTime]);

  // Reset error tiles after 600ms
  useEffect(() => {
    const hasError = state.tiles.some((t) => t.status === 'error');
    if (!hasError) return;
    const timer = setTimeout(() => {
      setState((s) => ({
        ...s,
        tiles: s.tiles.map((t) => (t.status === 'error' ? { ...t, status: 'idle' } : t)),
      }));
    }, 600);
    return () => clearTimeout(timer);
  }, [state.tiles]);

  const restart = useCallback(() => {
    setState({
      tiles: buildTiles(capped),
      selected: null,
      matched: new Set<string>(),
      mistakes: 0,
      startTime: Date.now(),
      endTime: null,
    });
  }, [capped]);

  return { tiles: state.tiles, mistakes: state.mistakes, finished, elapsed, selectTile, restart };
}
