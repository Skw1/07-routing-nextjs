'use client';

import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api';
import { useParams } from 'next/navigation';

import NoteList from '@/components/NoteList/NoteList';
import NoteModal from '@/components/Modal/Modal';
import NoteForm from '@/components/NoteForm/NoteForm';
import SearchBox from '@/components/SearchBox/SearchBox';
import Pagination from '@/components/Pagination/Pagination';

import css from './NotesPage.module.css';

export default function NotesClient() {
  const params = useParams<{ slug: string[] }>();

  const selectedTag =
    params.slug?.[0] === 'all' ? '' : params.slug?.[0] ?? '';

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['notes', page, debouncedSearchTerm, selectedTag],
    queryFn: () => fetchNotes(debouncedSearchTerm, page, selectedTag),
    placeholderData: keepPreviousData,
    staleTime: 5000,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          searchQuery={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            setCurrentPage={setPage}
          />
        )}

        <button className={css.button} onClick={() => setIsModalOpen(true)}>
          Create note +
        </button>
      </header>

      <main>
        {isLoading ? (
          <p className={css.text}>Loading, please wait...</p>
        ) : isError ? (
          <p className={css.text}>Could not fetch the list of notes.</p>
        ) : notes.length === 0 ? (
          <p className={css.empty}>No notes found for this tag.</p>
        ) : (
          <NoteList notes={notes} />
        )}
      </main>

      {isModalOpen && (
        <NoteModal onClose={() => setIsModalOpen(false)}>
          <NoteForm onClose={() => setIsModalOpen(false)} />
        </NoteModal>
      )}
    </div>
  );
}
